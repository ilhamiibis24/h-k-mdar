import { Delaunay } from 'd3-delaunay';
import type { City } from './types';
import { getMapGeometry, MAP_HEIGHT, MAP_WIDTH } from './mapGeometry';

export interface ProvincePolygonRecord {
  cityId: string;
  countryIso: string;
  cellPathD: string;
}

export interface ProvinceGeometryBundle {
  // Multi-city countries whose provinces are clipped inside their exact 50m country border
  multiCityIsos: Set<string>;
  // Per country ISO -> list of organic geographic province polygons (clipped by <clipPath id="clip-iso-${iso}">)
  byCountryIso: Record<string, ProvincePolygonRecord[]>;
  // Quick lookup by cityId
  byCityId: Record<string, ProvincePolygonRecord>;
}

let cachedProvinceBundle: ProvinceGeometryBundle | null = null;
let cachedCityCount = -1;

// Deterministic hash for symmetric edge perturbation
function hashCoords(a: number, b: number, c: number, d: number, salt: number): number {
  let h = 2166136261 ^ salt;
  const nums = [a, b, c, d];
  for (const n of nums) {
    h ^= Math.round(n * 10);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000; // 0..1
}

/**
 * Watertight canonical symmetric edge subdivision:
 * Subdivides internal straight Voronoi edges into realistic organic geographic border curves
 * (river/mountain-ridge style). Because endpoints are sorted canonically before computing
 * perpendicular offsets, shared edges between adjacent provinces match 100% point-for-point
 * in reverse order — zero subpixel gaps and zero overlaps!
 */
function buildOrganicCellPath(
  poly: Array<[number, number]>,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): string {
  if (!poly || poly.length < 3) return '';
  const n = poly.length;
  // Ignore duplicate closing point if present
  const lastIsFirst =
    Math.abs(poly[0][0] - poly[n - 1][0]) < 1e-4 &&
    Math.abs(poly[0][1] - poly[n - 1][1]) < 1e-4;
  const ring = lastIsFirst ? poly.slice(0, n - 1) : poly;
  if (ring.length < 3) return '';

  const isOnBoxBoundary = (ax: number, ay: number, bx: number, by: number): boolean => {
    const eps = 0.25;
    return (
      (Math.abs(ax - x0) < eps && Math.abs(bx - x0) < eps) ||
      (Math.abs(ax - x1) < eps && Math.abs(bx - x1) < eps) ||
      (Math.abs(ay - y0) < eps && Math.abs(by - y0) < eps) ||
      (Math.abs(ay - y1) < eps && Math.abs(by - y1) < eps)
    );
  };

  const parts: string[] = [];
  parts.push(`M${ring[0][0].toFixed(2)},${ring[0][1].toFixed(2)}`);

  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);

    // Keep tiny segments or outer bounding box segments straight
    if (len < 2.2 || isOnBoxBoundary(a[0], a[1], b[0], b[1])) {
      parts.push(`L${b[0].toFixed(2)},${b[1].toFixed(2)}`);
      continue;
    }

    // Canonical direction ensures A->B and B->A generate exact mirror points
    const reversed = a[0] > b[0] || (Math.abs(a[0] - b[0]) < 1e-4 && a[1] > b[1]);
    const p0 = reversed ? b : a;
    const p1 = reversed ? a : b;

    const cdx = p1[0] - p0[0];
    const cdy = p1[1] - p0[1];
    const clen = Math.max(0.001, Math.hypot(cdx, cdy));
    // Canonical normal vector
    const nx = -cdy / clen;
    const ny = cdx / clen;

    const segs = clen > 55 ? 6 : clen > 26 ? 5 : clen > 11 ? 3 : 2;
    const amp = Math.min(5.2, clen * 0.105);
    const seedA = hashCoords(p0[0], p0[1], p1[0], p1[1], 17);
    const seedB = hashCoords(p0[0], p0[1], p1[0], p1[1], 53);
    const seedC = hashCoords(p0[0], p0[1], p1[0], p1[1], 89);
    const phase1 = seedA * Math.PI * 2;
    const phase2 = seedB * Math.PI * 2;
    const phase3 = seedC * Math.PI * 2;

    const interiorPts: Array<[number, number]> = [];
    for (let s = 1; s < segs; s++) {
      const t = s / segs;
      // Smooth taper to 0 at vertices so triple-junctions stay 100% watertight
      const envelope = Math.sin(t * Math.PI);
      const jitter = (hashCoords(p0[0], p0[1], p1[0], p1[1], 101 + s * 31) - 0.5) * 0.48;
      const wave =
        Math.sin(t * Math.PI * 2 + phase1) * 0.58 +
        Math.sin(t * Math.PI * 4 + phase2) * 0.28 +
        Math.sin(t * Math.PI * 6 + phase3) * 0.14 +
        jitter;
      const offset = wave * amp * envelope;
      interiorPts.push([
        p0[0] + cdx * t + nx * offset,
        p0[1] + cdy * t + ny * offset,
      ]);
    }

    if (reversed) interiorPts.reverse();
    for (const pt of interiorPts) {
      parts.push(`L${pt[0].toFixed(2)},${pt[1].toFixed(2)}`);
    }
    parts.push(`L${b[0].toFixed(2)},${b[1].toFixed(2)}`);
  }

  parts.push('Z');
  return parts.join('');
}

export function getProvinceGeometry(cities: Record<string, City>): ProvinceGeometryBundle {
  const cityList = Object.values(cities);
  if (cachedProvinceBundle && cachedCityCount === cityList.length) {
    return cachedProvinceBundle;
  }

  const geo = getMapGeometry();
  const byIsoCities: Record<string, City[]> = {};

  for (const city of cityList) {
    if (!city.countryCode) continue;
    if (!byIsoCities[city.countryCode]) byIsoCities[city.countryCode] = [];
    byIsoCities[city.countryCode].push(city);
  }

  const multiCityIsos = new Set<string>();
  const byCountryIso: Record<string, ProvincePolygonRecord[]> = {};
  const byCityId: Record<string, ProvincePolygonRecord> = {};

  for (const [iso, list] of Object.entries(byIsoCities)) {
    if (list.length < 2) continue;
    if (!geo.byIso[iso]) continue;

    const coords: Array<[number, number]> = [];
    const validCities: City[] = [];

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const c of list) {
      const pt = geo.projection([c.lon, c.lat]);
      if (!pt) continue;
      coords.push([pt[0], pt[1]]);
      validCities.push(c);
      if (pt[0] < minX) minX = pt[0];
      if (pt[1] < minY) minY = pt[1];
      if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] > maxY) maxY = pt[1];
    }

    if (validCities.length < 2) continue;

    // Pad bounding box generously so clipped cells reach every peninsula/coastline of the 50m country polygon
    const pad = 120;
    const x0 = Math.max(0, minX - pad);
    const y0 = Math.max(0, minY - pad);
    const x1 = Math.min(MAP_WIDTH, maxX + pad);
    const y1 = Math.min(MAP_HEIGHT, maxY + pad);

    const delaunay = Delaunay.from(coords);
    const voronoi = delaunay.voronoi([x0, y0, x1, y1]);

    multiCityIsos.add(iso);
    const records: ProvincePolygonRecord[] = [];

    for (let i = 0; i < validCities.length; i++) {
      const poly = voronoi.cellPolygon(i) as Array<[number, number]> | null;
      const cellPathD = poly
        ? buildOrganicCellPath(poly, x0, y0, x1, y1)
        : voronoi.renderCell(i);
      if (!cellPathD) continue;
      const rec: ProvincePolygonRecord = {
        cityId: validCities[i].id,
        countryIso: iso,
        cellPathD,
      };
      records.push(rec);
      byCityId[validCities[i].id] = rec;
    }

    byCountryIso[iso] = records;
  }

  cachedProvinceBundle = {
    multiCityIsos,
    byCountryIso,
    byCityId,
  };
  cachedCityCount = cityList.length;
  return cachedProvinceBundle;
}
