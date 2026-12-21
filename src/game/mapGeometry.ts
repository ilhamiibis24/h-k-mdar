import {
  geoContains,
  geoNaturalEarth1,
  geoPath,
  geoGraticule10,
  type GeoPermissibleObjects,
} from 'd3-geo';
import { feature, neighbors } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas50m from 'world-atlas/countries-50m.json';

export const MAP_WIDTH = 1600;
export const MAP_HEIGHT = 820;

export interface CountryGeoRecord {
  index: number;
  iso: string;
  englishName: string;
  pathD: string;
  centroid: [number, number]; // [x, y] in SVG space
  bounds: [[number, number], [number, number]]; // [[minX, minY], [maxX, maxY]] in SVG space
  lonLat: [number, number]; // [lon, lat]
  areaPx: number;
  geoFeature: GeoPermissibleObjects;
}

export interface MapGeometryBundle {
  projection: ReturnType<typeof geoNaturalEarth1>;
  graticulePath: string;
  countries: CountryGeoRecord[];
  byIso: Record<string, CountryGeoRecord>;
  landNeighborsByIso: Record<string, string[]>;
}

let cachedBundle: MapGeometryBundle | null = null;

// Override visual label centroids for multi-polygon countries where bounding centroid drifts into ocean
const CENTROID_LONLAT_OVERRIDES: Record<string, [number, number]> = {
  '840': [-98.5, 39.5], // USA (contiguous)
  '250': [2.4, 46.6], // France (metropolitan)
  '643': [88.0, 61.5], // Russia
  '124': [-104.0, 58.0], // Canada
  '578': [9.5, 61.5], // Norway
  '208': [9.6, 56.1], // Denmark
  '360': [114.0, -2.0], // Indonesia
  '392': [138.2, 36.4], // Japan
  '826': [-2.0, 54.0], // UK
  '554': [172.5, -41.5], // New Zealand
  '458': [102.2, 4.1], // Malaysia
  '152': [-71.0, -33.5], // Chile
  '036': [134.0, -25.5], // Australia
  '792': [35.2, 39.1], // Turkey
  '380': [12.7, 42.6], // Italy
  '300': [22.2, 39.0], // Greece
};

export function getMapGeometry(): MapGeometryBundle {
  if (cachedBundle) return cachedBundle;

  const projection = geoNaturalEarth1()
    .scale(298)
    .translate([MAP_WIDTH / 2 - 12, MAP_HEIGHT / 2 + 28]);

  const pathGen = geoPath(projection);
  const topology = worldAtlas50m as unknown as Topology<{
    countries: GeometryCollection<{ name?: string }>;
  }>;

  const geometries = topology.objects.countries.geometries;
  const fc = feature(topology, topology.objects.countries) as unknown as {
    features: Array<{
      id?: string | number;
      properties?: { name?: string };
      geometry: GeoJSON.Geometry;
    }>;
  };

  // Exact real-world shared border adjacency computed directly from 50m TopoJSON arcs
  const rawNeighborIndices = neighbors(geometries);

  const countries: CountryGeoRecord[] = [];
  const byIso: Record<string, CountryGeoRecord> = {};
  const indexToIso: Record<number, string> = {};

  fc.features.forEach((f, idx) => {
    const rawId = f.id;
    const engName = f.properties?.name ?? '';
    // Skip Antarctica (010)
    if (String(rawId) === '010' || engName === 'Antarctica') return;

    const iso =
      rawId !== undefined && rawId !== null && String(rawId).trim() !== ''
        ? String(rawId).padStart(3, '0')
        : engName === 'Kosovo'
          ? 'XKX'
          : engName === 'N. Cyprus'
            ? 'XNC'
            : engName === 'Somaliland'
              ? 'XSL'
              : `UNK_${idx}`;

    const geoObj = f as unknown as GeoPermissibleObjects;
    const pathD = pathGen(geoObj) ?? '';
    if (!pathD) return;

    const areaPx = pathGen.area(geoObj);
    const bounds = pathGen.bounds(geoObj) as [[number, number], [number, number]];
    let centroid = pathGen.centroid(geoObj) as [number, number];
    if (!Number.isFinite(centroid[0]) || !Number.isFinite(centroid[1])) {
      centroid = [MAP_WIDTH / 2, MAP_HEIGHT / 2];
    }

    const overrideLonLat = CENTROID_LONLAT_OVERRIDES[iso];
    if (overrideLonLat) {
      const pt = projection(overrideLonLat);
      if (pt) centroid = [pt[0], pt[1]];
    }

    const lonLat = (overrideLonLat ??
      (projection.invert ? projection.invert(centroid) : [0, 0]) ?? [0, 0]) as [
      number,
      number,
    ];

    const record: CountryGeoRecord = {
      index: idx,
      iso,
      englishName: engName,
      pathD,
      centroid,
      bounds,
      lonLat,
      areaPx,
      geoFeature: geoObj,
    };

    countries.push(record);
    indexToIso[idx] = iso;

    // Keep largest polygon per ISO (e.g., mainland Australia over tiny external territory)
    if (!byIso[iso] || areaPx > byIso[iso].areaPx) {
      byIso[iso] = record;
    }
  });

  const landNeighborsByIso: Record<string, Set<string>> = {};
  rawNeighborIndices.forEach((adjList, idx) => {
    const isoA = indexToIso[idx];
    if (!isoA) return;
    if (!landNeighborsByIso[isoA]) landNeighborsByIso[isoA] = new Set<string>();
    for (const nIdx of adjList) {
      const isoB = indexToIso[nIdx];
      if (!isoB || isoB === isoA) continue;
      landNeighborsByIso[isoA].add(isoB);
      if (!landNeighborsByIso[isoB]) landNeighborsByIso[isoB] = new Set<string>();
      landNeighborsByIso[isoB].add(isoA);
    }
  });

  const landNeighborsFinal: Record<string, string[]> = {};
  for (const [k, set] of Object.entries(landNeighborsByIso)) {
    landNeighborsFinal[k] = Array.from(set);
  }

  const graticulePath = pathGen(geoGraticule10()) ?? '';

  cachedBundle = {
    projection,
    graticulePath,
    countries,
    byIso,
    landNeighborsByIso: landNeighborsFinal,
  };
  return cachedBundle;
}

export function isPointInsideCountry(
  record: CountryGeoRecord,
  lonLat: [number, number]
): boolean {
  return geoContains(record.geoFeature, lonLat);
}

export function haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
