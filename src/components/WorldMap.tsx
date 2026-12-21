import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import {
  Anchor,
  Compass,
  Crown,
  Eye,
  LocateFixed,
  Minus,
  Plus,
  Radiation,
  Shield,
  Ship,
  Swords,
} from 'lucide-react';
import { City, GameState, MapAnimation } from '../game/types';
import { canDispatchToCity, getCityIntel, getRelation, totalUnits } from '../game/rules';
import { RELIGION_META } from '../game/worldData';
import { getMapGeometry, MAP_HEIGHT, MAP_WIDTH } from '../game/mapGeometry';
import { getProvinceGeometry } from '../game/provinceGeometry';
import { CountryFlag } from './CountryFlag';
import { FortressMarker } from './FortressMarker';

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 16.0;

interface WorldMapProps {
  state: GameState;
  selectedCityId: string | null;
  hoveredTargetId: string | null;
  animations: MapAnimation[];
  onSelectCity: (cityId: string | null) => void;
  onQuickTargetCity?: (targetCityId: string) => void;
  onOpenExpeditions?: () => void;
  focusNationId?: string;
}

export const WorldMap: React.FC<WorldMapProps> = React.memo(({
  state,
  selectedCityId,
  hoveredTargetId,
  animations,
  onSelectCity,
  onQuickTargetCity,
  onOpenExpeditions,
  focusNationId,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const geo = useMemo(() => getMapGeometry(), []);
  const provinceGeo = useMemo(() => getProvinceGeometry(state.cities), [state.cities]);

  // Pre-group all 50m SVG path strings per multi-city country ISO for exact coastline clipPaths
  const countryClipPaths = useMemo(() => {
    const grouped: Record<string, string[]> = {};
    for (const country of geo.countries) {
      if (!provinceGeo.multiCityIsos.has(country.iso)) continue;
      if (!grouped[country.iso]) grouped[country.iso] = [];
      grouped[country.iso].push(country.pathD);
    }
    return grouped;
  }, [geo.countries, provinceGeo.multiCityIsos]);

  // Viewport pixel dimensions for exact 1:1 SVG viewBox projection
  const [vp, setVp] = useState({ width: 1440, height: 900 });
  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const r = containerRef.current.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setVp({ width: r.width, height: r.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Project every city to SVG map coordinates
  const cityCoords = useMemo(() => {
    const map: Record<string, [number, number]> = {};
    for (const city of Object.values(state.cities)) {
      const pt = geo.projection([city.lon, city.lat]);
      if (pt) {
        map[city.id] = [pt[0], pt[1]];
      }
    }
    return map;
  }, [geo.projection, state.cities]);

  // Dynamic country polygon ownership & tinting (for single-city countries & national borders)
  const countryControlMap = useMemo(() => {
    const ownerCounts: Record<string, Record<string, number>> = {};
    const capitalOwner: Record<string, string> = {};

    for (const city of Object.values(state.cities)) {
      if (!city.countryCode || city.ownerId === 'neutral') continue;
      if (!ownerCounts[city.countryCode]) ownerCounts[city.countryCode] = {};
      ownerCounts[city.countryCode][city.ownerId] =
        (ownerCounts[city.countryCode][city.ownerId] ?? 0) + 1;
      if (city.isCapital) {
        capitalOwner[city.countryCode] = city.ownerId;
      }
    }

    const result: Record<string, { ownerId: string; color: string }> = {};
    for (const [iso, counts] of Object.entries(ownerCounts)) {
      let bestOwner = capitalOwner[iso];
      if (!bestOwner) {
        let bestCount = -1;
        for (const [oid, cnt] of Object.entries(counts)) {
          if (cnt > bestCount) {
            bestCount = cnt;
            bestOwner = oid;
          }
        }
      }
      if (bestOwner && state.nations[bestOwner]) {
        result[iso] = { ownerId: bestOwner, color: state.nations[bestOwner].color };
      }
    }
    return result;
  }, [state.cities, state.nations]);

  // True SVG camera state: center (cx, cy) in SVG units + zoom factor (1.0x .. 16.0x)
  const [camera, setCamera] = useState({ cx: 900, cy: 335, zoom: 3.4 });
  const [showAllCities, setShowAllCities] = useState(false);
  const [hoveredProvinceId, setHoveredProvinceId] = useState<string | null>(null);
  const [hoverScreenPos, setHoverScreenPos] = useState<{ x: number; y: number } | null>(null);

  const clampCamera = useCallback((cx: number, cy: number, zoom: number) => {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
    const marginX = MAP_WIDTH * 0.48;
    const marginY = MAP_HEIGHT * 0.45;
    const clampedX = Math.max(MAP_WIDTH / 2 - marginX, Math.min(MAP_WIDTH / 2 + marginX, cx));
    const clampedY = Math.max(MAP_HEIGHT / 2 - marginY, Math.min(MAP_HEIGHT / 2 + marginY, cy));
    return { cx: clampedX, cy: clampedY, zoom: Number(z.toFixed(3)) };
  }, []);

  // Compute exact SVG viewBox matching viewport aspect ratio (zero distortion, zero CSS blur!)
  const viewBox = useMemo(() => {
    const vpAspect = vp.width / Math.max(1, vp.height);
    const mapAspect = MAP_WIDTH / MAP_HEIGHT;
    let vbW: number;
    let vbH: number;
    if (vpAspect >= mapAspect) {
      vbH = MAP_HEIGHT / camera.zoom;
      vbW = vbH * vpAspect;
    } else {
      vbW = MAP_WIDTH / camera.zoom;
      vbH = vbW / vpAspect;
    }
    const vbX = camera.cx - vbW / 2;
    const vbY = camera.cy - vbH / 2;
    return { x: vbX, y: vbY, w: vbW, h: vbH };
  }, [camera, vp.width, vp.height]);

  const centerOnNation = useCallback(
    (nationId: string, targetZoom?: number, offsetRightForTitle = false) => {
      const nation = state.nations[nationId];
      if (!nation) return;
      const geoRec = geo.byIso[nation.iso];
      const capPt = cityCoords[nation.capitalCityId];
      const targetPt = geoRec?.centroid ?? capPt;
      if (!targetPt) return;

      const autoZoom =
        targetZoom ??
        (nation.iso === '792'
          ? 4.6
          : geoRec
            ? geoRec.areaPx > 9000
              ? 2.1
              : geoRec.areaPx > 2400
                ? 3.2
                : geoRec.areaPx > 600
                  ? 4.4
                  : 5.5
            : 3.4);

      const shiftX = offsetRightForTitle ? -(MAP_WIDTH / autoZoom) * 0.16 : 0;
      setCamera(clampCamera(targetPt[0] + shiftX, targetPt[1], autoZoom));
    },
    [state.nations, geo.byIso, cityCoords, clampCamera]
  );

  // Center map on selected country during Title Screen
  useEffect(() => {
    if (state.screen !== 'title') return;
    const targetId = focusNationId ?? state.playerNationId;
    centerOnNation(targetId, 2.8, true);
  }, [focusNationId, state.screen, state.playerNationId, centerOnNation]);

  // Center cleanly on player nation when entering playing state
  const prevScreenRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevScreenRef.current !== 'playing' && state.screen === 'playing') {
      centerOnNation(state.playerNationId, undefined, false);
    }
    prevScreenRef.current = state.screen;
  }, [state.screen, state.playerNationId, centerOnNation]);

  // Pointer drag pan & wheel zoom-to-cursor
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    startCx: number;
    startCy: number;
    moved: boolean;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    startCx: 800,
    startCy: 410,
    moved: false,
  });

  const handleWheel = (e: React.WheelEvent) => {
    if (state.screen !== 'playing' || !containerRef.current) return;
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const fracX = (e.clientX - rect.left) / rect.width;
    const fracY = (e.clientY - rect.top) / rect.height;

    const factor = e.deltaY < 0 ? 1.24 : 1 / 1.24;
    setCamera((prev) => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * factor));
      if (nextZoom === prev.zoom) return prev;

      const vpAspect = rect.width / Math.max(1, rect.height);
      const mapAspect = MAP_WIDTH / MAP_HEIGHT;
      const prevH =
        vpAspect >= mapAspect ? MAP_HEIGHT / prev.zoom : MAP_WIDTH / prev.zoom / vpAspect;
      const prevW = prevH * vpAspect;
      const prevVbX = prev.cx - prevW / 2;
      const prevVbY = prev.cy - prevH / 2;

      const worldX = prevVbX + fracX * prevW;
      const worldY = prevVbY + fracY * prevH;

      const nextH =
        vpAspect >= mapAspect ? MAP_HEIGHT / nextZoom : MAP_WIDTH / nextZoom / vpAspect;
      const nextW = nextH * vpAspect;

      const nextVbX = worldX - fracX * nextW;
      const nextVbY = worldY - fracY * nextH;
      const nextCx = nextVbX + nextW / 2;
      const nextCy = nextVbY + nextH / 2;

      return clampCamera(nextCx, nextCy, nextZoom);
    });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (state.screen !== 'playing' || !containerRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = containerRef.current.getBoundingClientRect();
    const fracX = (e.clientX - rect.left) / rect.width;
    const fracY = (e.clientY - rect.top) / rect.height;
    const worldX = viewBox.x + fracX * viewBox.w;
    const worldY = viewBox.y + fracY * viewBox.h;
    setCamera((prev) => clampCamera(worldX, worldY, Math.min(MAX_ZOOM, prev.zoom * 1.75)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (state.screen !== 'playing') return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startCx: camera.cx,
      startCy: camera.cy,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (containerRef.current && hoveredProvinceId) {
      const rect = containerRef.current.getBoundingClientRect();
      setHoverScreenPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    if (!dragRef.current.dragging || !containerRef.current) return;
    const dxPx = e.clientX - dragRef.current.startX;
    const dyPx = e.clientY - dragRef.current.startY;
    if (Math.abs(dxPx) > 4 || Math.abs(dyPx) > 4) {
      dragRef.current.moved = true;
    }
    const rect = containerRef.current.getBoundingClientRect();
    const svgPerPxX = viewBox.w / Math.max(1, rect.width);
    const svgPerPxY = viewBox.h / Math.max(1, rect.height);
    setCamera((prev) =>
      clampCamera(
        dragRef.current.startCx - dxPx * svgPerPxX,
        dragRef.current.startCy - dyPx * svgPerPxY,
        prev.zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const wasDragging = dragRef.current.dragging;
    const wasMoved = dragRef.current.moved;
    dragRef.current.dragging = false;
    const hitProvince = Boolean((e.target as Element | null)?.closest?.('[data-province-id]'));
    if (wasDragging && !wasMoved && !hitProvince && state.screen === 'playing' && selectedCityId) {
      onSelectCity(null);
    }
  };

  const handlePointerLeave = () => {
    dragRef.current.dragging = false;
    setHoveredProvinceId(null);
    setHoverScreenPos(null);
  };

  // Deduplicated route edges
  const uniqueRoutes = useMemo(() => {
    const seen = new Set<string>();
    const list: {
      from: City;
      to: City;
      type: 'land' | 'sea';
      isBorderCrossing: boolean;
      key: string;
    }[] = [];
    for (const city of Object.values(state.cities)) {
      for (const r of city.routes) {
        const key = city.id < r.targetId ? `${city.id}--${r.targetId}` : `${r.targetId}--${city.id}`;
        if (seen.has(key)) continue;
        const target = state.cities[r.targetId];
        if (!target) continue;
        seen.add(key);
        list.push({
          from: city,
          to: target,
          type: r.type,
          isBorderCrossing: Boolean(r.isBorderCrossing || city.ownerId !== target.ownerId),
          key,
        });
      }
    }
    return list;
  }, [state.cities]);

  const selectedCity = selectedCityId ? state.cities[selectedCityId] : null;
  const reachableTargetIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedCity || selectedCity.ownerId !== state.playerNationId) return set;
    for (const r of selectedCity.routes) {
      const check = canDispatchToCity(state, selectedCity.id, r.targetId);
      if (check.allowed) set.add(r.targetId);
    }
    return set;
  }, [selectedCity, state]);

  // Helper: check if SVG coordinate is inside visible viewBox (+margin)
  const padX = viewBox.w * 0.12;
  const padY = viewBox.h * 0.12;
  const inViewport = (x: number, y: number) =>
    x >= viewBox.x - padX &&
    x <= viewBox.x + viewBox.w + padX &&
    y >= viewBox.y - padY &&
    y <= viewBox.y + viewBox.h + padY;

  // LOD-filtered country name labels
  const visibleCountryLabels = useMemo(() => {
    const list: Array<{
      iso: string;
      name: string;
      x: number;
      y: number;
      color: string;
      isPlayer: boolean;
      isMajor: boolean;
      flag: GameState['nations'][string]['flag'] | null;
      areaPx: number;
    }> = [];

    for (const nation of Object.values(state.nations)) {
      if (nation.eliminated) continue;
      const rec = geo.byIso[nation.iso];
      if (!rec) continue;
      const [x, y] = rec.centroid;
      if (!inViewport(x, y)) continue;

      // Hide country banner once deeply zoomed into dense provinces so province labels breathe cleanly
      if (camera.zoom >= 7.5 && provinceGeo.multiCityIsos.has(nation.iso)) {
        continue;
      }

      const showAtZoom =
        nation.isPlayer ||
        camera.zoom >= 3.2 ||
        (camera.zoom >= 2.0 && (rec.areaPx >= 110 || nation.isMajorPower)) ||
        (camera.zoom < 2.0 && (rec.areaPx >= 420 || nation.isMajorPower));

      if (!showAtZoom) continue;

      list.push({
        iso: nation.iso,
        name: nation.name,
        x,
        y,
        color: nation.color,
        isPlayer: nation.isPlayer,
        isMajor: nation.isMajorPower,
        flag: nation.flag,
        areaPx: rec.areaPx,
      });
    }
    return list;
  }, [
    state.nations,
    geo.byIso,
    provinceGeo.multiCityIsos,
    camera.zoom,
    viewBox.x,
    viewBox.y,
    viewBox.w,
    viewBox.h,
  ]);

  // Smart LOD-filtered city markers across ALL multi-province world nations
  const playerCityCount = useMemo(
    () =>
      Object.values(state.cities).filter((c) => c.ownerId === state.playerNationId).length,
    [state.cities, state.playerNationId]
  );

  const visibleCities = useMemo(() => {
    const list: City[] = [];
    const activeFocusId = focusNationId ?? state.playerNationId;
    for (const city of Object.values(state.cities)) {
      const pt = cityCoords[city.id];
      if (!pt || !inViewport(pt[0], pt[1])) continue;

      if (state.screen === 'title') {
        const owner = state.nations[city.ownerId];
        if (
          (city.ownerId === activeFocusId && (city.isCapital || city.isMajor)) ||
          (city.isCapital && owner?.isMajorPower)
        ) {
          list.push(city);
        }
        continue;
      }

      const isPlayerCity = city.ownerId === state.playerNationId;
      const hasActiveIntel = Boolean(
        state.intel?.[city.id] && state.intel[city.id].expiresTurn >= state.turn
      );
      const isRecentlyNuked = Boolean(city.nukedTurn && state.turn - city.nukedTurn <= 3);
      const isSpecial =
        city.id === selectedCityId ||
        city.id === hoveredTargetId ||
        city.id === hoveredProvinceId ||
        reachableTargetIds.has(city.id) ||
        hasActiveIntel ||
        isRecentlyNuked;

      const owner = state.nations[city.ownerId];
      const isMultiProvCountry = provinceGeo.multiCityIsos.has(city.countryCode);

      let showCity = false;
      if (showAllCities || isSpecial) {
        showCity = true;
      } else if (camera.zoom < 1.95) {
        // World-level overview: hide ALL city markers & names so ONLY clean country names show!
        showCity = false;
      } else if (camera.zoom >= 4.4) {
        showCity = true;
      } else if (camera.zoom >= 3.3) {
        showCity = city.isCapital || city.isMajor || city.population >= 11 || (!isMultiProvCountry && isPlayerCity);
      } else if (camera.zoom >= 2.55) {
        showCity = city.isCapital || city.isMajor || (isPlayerCity && playerCityCount <= 10);
      } else {
        // 1.95 .. 2.55: capitals gradually emerge as user zooms in
        showCity = city.isCapital;
      }

      if (showCity) list.push(city);
    }
    return list;
  }, [
    state.cities,
    state.nations,
    state.intel,
    state.turn,
    state.playerNationId,
    state.screen,
    focusNationId,
    cityCoords,
    provinceGeo.multiCityIsos,
    playerCityCount,
    selectedCityId,
    hoveredTargetId,
    hoveredProvinceId,
    reachableTargetIds,
    showAllCities,
    camera.zoom,
    viewBox.x,
    viewBox.y,
    viewBox.w,
    viewBox.h,
  ]);

  const hoveredProvince = hoveredProvinceId ? state.cities[hoveredProvinceId] : null;
  const hoveredProvinceOwner =
    hoveredProvince && hoveredProvince.ownerId !== 'neutral'
      ? state.nations[hoveredProvince.ownerId]
      : null;
  const hoveredProvinceIntel = hoveredProvince
    ? getCityIntel(state, hoveredProvince.id)
    : null;

  const zoomStep = (mult: number) => {
    setCamera((prev) => clampCamera(prev.cx, prev.cy, prev.zoom * mult));
  };

  return (
    <div
      ref={containerRef}
      data-testid="world-map-viewport"
      onWheel={handleWheel}
      onDoubleClick={handleDoubleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-full overflow-hidden bg-[#0a1622] cursor-grab active:cursor-grabbing select-none"
    >
      {/* True Vector Full-Viewport SVG (re-rasterized at native resolution at any zoom 1x..16x) */}
      <svg
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="oceanGlowV2" cx="50%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#142b41" />
            <stop offset="100%" stopColor="#09131e" />
          </radialGradient>

          {/* Exact 50m Country Coastline ClipPaths for visible multi-city countries (skipped when zoomed out for unified countries) */}
          {Object.entries(countryClipPaths).map(([iso, paths]) => {
            if (camera.zoom < 1.85) {
              const provList = provinceGeo.byCountryIso[iso];
              if (provList && provList.length > 0) {
                const firstOwner = state.cities[provList[0].cityId]?.ownerId;
                const isUniform = provList.every(
                  (p) => state.cities[p.cityId]?.ownerId === firstOwner
                );
                if (isUniform) return null;
              }
            }
            const cGeo = geo.byIso[iso];
            if (cGeo) {
              const [[minX, minY], [maxX, maxY]] = cGeo.bounds;
              const pad = 24;
              if (
                maxX < viewBox.x - pad ||
                minX > viewBox.x + viewBox.w + pad ||
                maxY < viewBox.y - pad ||
                minY > viewBox.y + viewBox.h + pad
              ) {
                return null;
              }
            }
            return (
              <clipPath key={`clip-${iso}`} id={`clip-iso-${iso}`}>
                {paths.map((d, idx) => (
                  <path key={idx} d={d} />
                ))}
              </clipPath>
            );
          })}
        </defs>

        {/* Deep Ocean Base */}
        <rect
          x={viewBox.x - 100}
          y={viewBox.y - 100}
          width={viewBox.w + 200}
          height={viewBox.h + 200}
          fill="url(#oceanGlowV2)"
        />

        {/* Crisp Cartographic Latitude / Longitude Graticule */}
        <path
          d={geo.graticulePath}
          fill="none"
          stroke="rgba(148, 184, 214, 0.09)"
          strokeWidth="0.7"
          vectorEffect="non-scaling-stroke"
        />

        {/* Layer 1: Single-City Countries & Base Land Backing */}
        <g>
          {geo.countries.map((country) => {
            const isMultiCity = provinceGeo.multiCityIsos.has(country.iso);
            const ctrl = countryControlMap[country.iso];
            const isPlayerCountry = ctrl?.ownerId === state.playerNationId;

            if (isMultiCity && camera.zoom >= 1.85) {
              // Dark backing prevents any subpixel ocean bleed between Voronoi cells
              return (
                <path
                  key={`base-${country.iso}-${country.index}`}
                  d={country.pathD}
                  fill="#132230"
                  stroke="none"
                />
              );
            }

            return (
              <path
                key={`single-${country.iso}-${country.index}`}
                d={country.pathD}
                fill={ctrl ? ctrl.color : '#1b2b39'}
                fillOpacity={ctrl ? (isPlayerCountry ? 0.38 : 0.26) : 1}
                stroke="none"
              />
            );
          })}
        </g>

        {/* Layer 2: Real Internal City / Province Polygons (Voronoi clipped to 50m coastlines, viewport-culled) */}
        <g>
          {Object.entries(provinceGeo.byCountryIso).map(([iso, provinces]) => {
            if (camera.zoom < 1.85 && provinces.length > 0) {
              const firstOwner = state.cities[provinces[0].cityId]?.ownerId;
              const isUniform = provinces.every(
                (p) => state.cities[p.cityId]?.ownerId === firstOwner
              );
              if (isUniform) return null;
            }
            const cGeo = geo.byIso[iso];
            if (cGeo) {
              const [[minX, minY], [maxX, maxY]] = cGeo.bounds;
              const pad = 24;
              if (
                maxX < viewBox.x - pad ||
                minX > viewBox.x + viewBox.w + pad ||
                maxY < viewBox.y - pad ||
                minY > viewBox.y + viewBox.h + pad
              ) {
                return null;
              }
            }
            return (
              <g key={`provs-${iso}`} clipPath={`url(#clip-iso-${iso})`}>
                {provinces.map((prov) => {
                const city = state.cities[prov.cityId];
                if (!city) return null;
                const owner = city.ownerId === 'neutral' ? null : state.nations[city.ownerId];
                const isPlayerProv = city.ownerId === state.playerNationId;
                const isSelectedProv = selectedCityId === prov.cityId;
                const isHoveredProv = hoveredProvinceId === prov.cityId;
                const isReachableEnemy =
                  reachableTargetIds.has(prov.cityId) && !isPlayerProv;

                const fillOpacity = isSelectedProv
                  ? 0.56
                  : isHoveredProv
                    ? 0.48
                    : isReachableEnemy
                      ? 0.42
                      : isPlayerProv
                        ? 0.38
                        : 0.26;

                return (
                  <path
                    key={prov.cityId}
                    data-province-id={prov.cityId}
                    d={prov.cellPathD}
                    fill={owner ? owner.color : '#1b2b39'}
                    fillOpacity={fillOpacity}
                    stroke={
                      isSelectedProv
                        ? '#f6d279'
                        : isHoveredProv
                          ? 'rgba(246, 210, 121, 0.8)'
                          : isReachableEnemy
                            ? 'rgba(248, 113, 113, 0.72)'
                            : 'rgba(232, 220, 196, 0.34)'
                    }
                    strokeWidth={isSelectedProv ? 1.5 : isHoveredProv ? 1.15 : 0.65}
                    vectorEffect="non-scaling-stroke"
                    style={{ cursor: state.screen === 'playing' ? 'pointer' : 'default' }}
                    onMouseEnter={() => {
                      if (state.screen === 'playing') {
                        setHoveredProvinceId(prov.cityId);
                      }
                    }}
                    onMouseLeave={() => {
                      setHoveredProvinceId((cur) => (cur === prov.cityId ? null : cur));
                    }}
                    onClick={(e) => {
                      if (state.screen !== 'playing' || dragRef.current.moved) return;
                      e.stopPropagation();
                      if (isReachableEnemy && onQuickTargetCity) {
                        onQuickTargetCity(prov.cityId);
                      } else {
                        onSelectCity(prov.cityId);
                      }
                    }}
                  />
                );
              })}
              </g>
            );
          })}
        </g>

        {/* Layer 3: Crisp Outer International Country Borders & Coastlines */}
        <g pointerEvents="none">
          {geo.countries.map((country) => {
            const ctrl = countryControlMap[country.iso];
            const isPlayerCountry = ctrl?.ownerId === state.playerNationId;
            const rel =
              ctrl && !isPlayerCountry
                ? getRelation(state, state.playerNationId, ctrl.ownerId)
                : null;
            const isWarEnemy = rel?.status === 'war';

            return (
              <path
                key={`border-${country.iso}-${country.index}`}
                d={country.pathD}
                fill="none"
                stroke={
                  isPlayerCountry
                    ? '#f6d279'
                    : isWarEnemy
                      ? '#f87171'
                      : ctrl
                        ? '#5f819e'
                        : '#2f4558'
                }
                strokeOpacity={isPlayerCountry ? 0.9 : isWarEnemy ? 0.88 : 0.72}
                strokeWidth={isPlayerCountry ? 1.55 : isWarEnemy ? 1.4 : 0.9}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>

        {/* Layer 4: Land Border Fronts & Maritime Sea Lanes */}
        <g pointerEvents="none">
          {uniqueRoutes.map((edge) => {
            const p1 = cityCoords[edge.from.id];
            const p2 = cityCoords[edge.to.id];
            if (!p1 || !p2) return null;

            const isConnectedToSelected =
              selectedCityId === edge.from.id || selectedCityId === edge.to.id;
            const isHoveredRoute =
              isConnectedToSelected &&
              (hoveredTargetId === edge.from.id || hoveredTargetId === edge.to.id);

            const isDomesticLand = edge.type === 'land' && !edge.isBorderCrossing;

            // Keep dense 81-province domestic land spiderweb clean unless connected to selected city or deeply zoomed
            if (!isConnectedToSelected && !isHoveredRoute) {
              if (isDomesticLand && camera.zoom < 7.2) {
                return null;
              }
              if (
                edge.type === 'land' &&
                edge.isBorderCrossing &&
                camera.zoom < 2.6 &&
                edge.from.ownerId !== state.playerNationId &&
                edge.to.ownerId !== state.playerNationId
              ) {
                return null;
              }
              if (
                edge.type === 'sea' &&
                camera.zoom < 2.2 &&
                edge.from.ownerId !== state.playerNationId &&
                edge.to.ownerId !== state.playerNationId
              ) {
                return null;
              }
            }

            if (!inViewport(p1[0], p1[1]) && !inViewport(p2[0], p2[1])) return null;

            const mx = (p1[0] + p2[0]) / 2;
            const my = (p1[1] + p2[1]) / 2;
            const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
            const curveOffset = edge.type === 'sea' ? Math.min(34, dist * 0.14) : 0;
            const d =
              edge.type === 'sea'
                ? `M ${p1[0]} ${p1[1]} Q ${mx} ${my - curveOffset} ${p2[0]} ${p2[1]}`
                : `M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`;

            const strokeColor = isHoveredRoute
              ? '#f6d279'
              : isConnectedToSelected
                ? edge.type === 'sea'
                  ? '#60a5fa'
                  : edge.isBorderCrossing
                    ? '#f87171'
                    : '#e5be6b'
                : edge.type === 'sea'
                  ? 'rgba(96, 165, 250, 0.34)'
                  : edge.isBorderCrossing
                    ? 'rgba(248, 113, 113, 0.42)'
                    : 'rgba(218, 198, 156, 0.24)';

            return (
              <path
                key={edge.key}
                d={d}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isHoveredRoute ? 2.8 : isConnectedToSelected ? 2.0 : 1.05}
                strokeDasharray={
                  edge.type === 'sea'
                    ? '5 4'
                    : edge.isBorderCrossing && isConnectedToSelected
                      ? '6 3'
                      : undefined
                }
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>

        {/* Layer 5: Active Multi-Turn Overseas Naval Expedition Sea Lanes */}
        {(state.expeditions?.length ?? 0) > 0 && (
          <g pointerEvents="none">
            {state.expeditions.map((exp) => {
              const p1 = cityCoords[exp.fromCityId];
              const p2 = cityCoords[exp.targetCityId];
              if (!p1 || !p2) return null;
              const mx = (p1[0] + p2[0]) / 2;
              const my = (p1[1] + p2[1]) / 2;
              const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
              const curve = Math.min(72, Math.max(16, dist * 0.18));
              const cx = mx;
              const cy = my - curve;
              const owner = state.nations[exp.ownerNationId];
              const isFriendly = exp.isReinforcement;
              return (
                <path
                  key={`exp-lane-${exp.id}`}
                  d={`M ${p1[0]} ${p1[1]} Q ${cx} ${cy} ${p2[0]} ${p2[1]}`}
                  fill="none"
                  stroke={isFriendly ? '#38bdf8' : owner?.color ?? '#f59e0b'}
                  strokeOpacity="0.82"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </g>
        )}

        {/* Layer 6: Active Battle / March / Nuclear Strike Animations */}
        <g pointerEvents="none">
          {animations.map((anim) => {
            const p1 = cityCoords[anim.fromCityId];
            const p2 = cityCoords[anim.toCityId];
            if (!p1 || !p2) return null;
            if (anim.isNuclear) {
              return (
                <g key={anim.id}>
                  <line
                    x1={p1[0]}
                    y1={p1[1]}
                    x2={p2[0]}
                    y2={p2[1]}
                    stroke="#f59e0b"
                    strokeWidth="2.4"
                    strokeDasharray="8 5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={p2[0]}
                    cy={p2[1]}
                    r={28 / camera.zoom}
                    fill="#f59e0b"
                    fillOpacity="0.24"
                    stroke="#fbbf24"
                    strokeWidth="2.6"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={p2[0]}
                    cy={p2[1]}
                    r={14 / camera.zoom}
                    fill="#ef4444"
                    fillOpacity="0.38"
                    stroke="#fef3c7"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            }
            return (
              <g key={anim.id}>
                <line
                  x1={p1[0]}
                  y1={p1[1]}
                  x2={p2[0]}
                  y2={p2[1]}
                  stroke={anim.color}
                  strokeWidth="3.2"
                  strokeDasharray="7 5"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx={p2[0]}
                  cy={p2[1]}
                  r={14 / camera.zoom}
                  fill="none"
                  stroke={anim.conquered ? '#f6d279' : '#ef4444'}
                  strokeWidth="2.8"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Subtle Edge Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 60%, rgba(6, 12, 19, 0.42) 100%)',
        }}
      />

      {/* 1:1 Native-Pixel Country Name Labels & Flags Layer */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {visibleCountryLabels.map((lbl) => {
          const leftPct = ((lbl.x - viewBox.x) / viewBox.w) * 100;
          const topPct = ((lbl.y - viewBox.y) / viewBox.h) * 100;
          const showFlag = Boolean(
            lbl.flag && (lbl.isPlayer || camera.zoom >= 2.2 || (lbl.isMajor && lbl.areaPx >= 700))
          );

          return (
            <div
              key={`cname-${lbl.iso}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 whitespace-nowrap"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
            >
              {showFlag && lbl.flag && (
                <CountryFlag
                  flag={lbl.flag}
                  size={camera.zoom >= 3.2 ? 15 : 13}
                  className="opacity-90"
                />
              )}
              <span
                className="font-display uppercase tracking-[0.14em] font-bold"
                style={{
                  fontSize: lbl.isPlayer ? '12px' : lbl.isMajor ? '10.5px' : '9.5px',
                  color: lbl.isPlayer
                    ? 'rgba(253, 230, 138, 0.92)'
                    : 'rgba(226, 232, 240, 0.72)',
                  textShadow:
                    '0 1px 3px rgba(5,10,16,0.95), 0 0 8px rgba(5,10,16,0.9)',
                }}
              >
                {lbl.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* 1:1 Native-Pixel Accessible City Markers Layer (Intel-Aware Fog of War) */}
      <div className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
        {visibleCities.map((city) => {
          const pt = cityCoords[city.id];
          if (!pt) return null;

          const leftPct = ((pt[0] - viewBox.x) / viewBox.w) * 100;
          const topPct = ((pt[1] - viewBox.y) / viewBox.h) * 100;

          const owner = city.ownerId === 'neutral' ? null : state.nations[city.ownerId];
          const color = owner?.color ?? '#64748b';
          const isSelected = selectedCityId === city.id;
          const isPlayerCity = city.ownerId === state.playerNationId;
          const isReachable = reachableTargetIds.has(city.id);
          const isEnemyReachable = isReachable && !isPlayerCity;
          const isTargetHover = hoveredTargetId === city.id;

          const intel = getCityIntel(state, city.id);
          // Castle marker displays City Garrison (Şehir Garnizonu); Field Army renders as a separate tactical badge beside the castle!
          const garrisonCount = intel.level === 'full' ? (intel.exactGarrison ?? 0) : 0;
          const fieldArmyCount = intel.level === 'full' ? (intel.exactFieldArmy ?? 0) : 0;
          const badgeText =
            intel.level === 'full'
              ? String(garrisonCount)
              : intel.level === 'range'
                ? `~${intel.minUnits}-${intel.maxUnits}`
                : '?';
          const isRangeBadge = intel.level === 'range';
          const isHiddenBadge = intel.level === 'hidden';
          const hasTimedIntel = Boolean(intel.expiresTurn);

          const rel =
            owner && !isPlayerCity
              ? getRelation(state, state.playerNationId, owner.id)
              : null;
          const isAtWar = rel?.status === 'war';
          const isAllied = rel?.status === 'allied';

          const denseCompact = camera.zoom >= 5.6 && !city.isCapital && !isSelected && !city.isMajor;
          const borderColor = isSelected
            ? '#f6d279'
            : isAtWar
              ? '#f87171'
              : isAllied
                ? '#34d399'
                : isHiddenBadge || isRangeBadge
                  ? color
                  : 'rgba(248, 243, 232, 0.9)';

          // Smooth zoom & population-driven visibility fade:
          // Zooming out smoothly fades BOTH fortress markers AND city names to 0 (leaving only Country Names);
          // zooming in progressively restores Capitals -> Major -> Medium -> Small cities.
          const isPinnedCity =
            showAllCities ||
            isSelected ||
            isTargetHover ||
            isEnemyReachable ||
            hoveredProvinceId === city.id ||
            state.screen === 'title';

          let cityMarkerOpacity = 1;
          let labelOpacity = 1;
          if (!isPinnedCity) {
            const playerBoost = isPlayerCity ? 0.55 : 0;
            const tierStart = city.isCapital
              ? 2.1
              : city.isMajor
                ? Math.max(2.35, 3.15 - playerBoost * 0.6)
                : city.population >= 13
                  ? Math.max(3.6, 4.95 - playerBoost)
                  : Math.max(4.4, 6.0 - playerBoost);
            const tierFull = city.isCapital
              ? 2.95
              : city.isMajor
                ? Math.max(3.4, 4.35 - playerBoost * 0.6)
                : city.population >= 13
                  ? Math.max(4.8, 6.2 - playerBoost)
                  : Math.max(5.8, 7.6 - playerBoost);
            const t = Math.max(
              0,
              Math.min(1, (camera.zoom - tierStart) / Math.max(0.25, tierFull - tierStart))
            );
            cityMarkerOpacity = Number(t.toFixed(2));
            // City names lag slightly behind markers for ultra-clean zoom transitions
            const nameT = Math.max(
              0,
              Math.min(1, (camera.zoom - (tierStart + 0.22)) / Math.max(0.25, tierFull - tierStart))
            );
            labelOpacity = Number(nameT.toFixed(2));
          }

          // Completely unmount invisible city markers when zoomed out so only Country Names render at 60fps
          if (cityMarkerOpacity <= 0.02) {
            return null;
          }

          const markerInteractive = state.screen === 'playing' && cityMarkerOpacity > 0.12;

          const ariaGarrison =
            intel.level === 'full'
              ? `Garnizon ${garrisonCount}, Saha Ordusu ${fieldArmyCount}`
              : intel.level === 'range'
                ? `tahmini ${intel.minUnits} ile ${intel.maxUnits} birlik`
                : 'asker sayısı gizli';

          return (
            <div
              key={city.id}
              data-city-wrapper={city.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                opacity: cityMarkerOpacity,
                pointerEvents: markerInteractive ? undefined : 'none',
                zIndex: isSelected
                  ? 45
                  : isTargetHover || isEnemyReachable
                    ? 38
                    : city.isCapital
                      ? 28
                      : isPlayerCity
                        ? 24
                        : 18,
              }}
            >
              <button
                type="button"
                data-city-id={city.id}
                data-wall-level={city.buildings.walls}
                disabled={!markerInteractive}
                onMouseEnter={() => {
                  if (markerInteractive) setHoveredProvinceId(city.id);
                }}
                onMouseLeave={() => {
                  setHoveredProvinceId((cur) => (cur === city.id ? null : cur));
                }}
                onClick={(e) => {
                  if (!markerInteractive) return;
                  e.stopPropagation();
                  if (isEnemyReachable && onQuickTargetCity) {
                    onQuickTargetCity(city.id);
                  } else {
                    onSelectCity(city.id);
                  }
                }}
                aria-label={`${city.name}, ${owner ? owner.name : 'Bağımsız'}, ${ariaGarrison}, Sur Sv. ${city.buildings.walls}${city.isBorderCity ? ', Sınır Şehri' : ''}`}
                className={`${
                  markerInteractive ? 'pointer-events-auto hover:scale-115 cursor-pointer' : 'pointer-events-none cursor-default'
                } group relative flex items-center justify-center transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-[#f6d279] focus-visible:outline-offset-2`}
              >
                {/* Selected City Outer Halo */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-lg pointer-events-none border-2 border-[#f6d279]/90"
                    style={{
                      boxShadow: '0 0 14px rgba(246, 210, 121, 0.55)',
                    }}
                  />
                )}

                {/* Valid Border Attack / Reinforcement Ring */}
                {(isReachable || isTargetHover) && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1.5 rounded-lg pointer-events-none border-2"
                    style={{
                      borderColor: isTargetHover
                        ? '#f6d279'
                        : isPlayerCity
                          ? '#34d399'
                          : '#f87171',
                    }}
                  />
                )}

                {/* Evolving Castle / Fortress Emblem (scales visually with Walls Lv. 0..8) */}
                <FortressMarker
                  wallLevel={city.buildings.walls}
                  fillColor={color}
                  borderColor={borderColor}
                  badgeText={badgeText}
                  isHidden={isHiddenBadge}
                  isRange={isRangeBadge}
                  isSelected={isSelected}
                  compact={denseCompact}
                />

                {/* Capital Crown */}
                {city.isCapital && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 left-1/2 -translate-x-1/2 text-[#f6d279] drop-shadow"
                  >
                    <Crown className="w-3 h-3 fill-[#f6d279]" />
                  </span>
                )}

                {/* Active Spy / Recon Intel Eye Badge */}
                {hasTimedIntel && !isPlayerCity && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 -left-2 w-4 h-4 rounded-full bg-[#0e2a40] border border-[#38bdf8] flex items-center justify-center text-[#7dd3fc] shadow"
                    title={intel.sourceLabel}
                  >
                    <Eye className="w-2.5 h-2.5" />
                  </span>
                )}

                {/* Nuclear Fallout Radiation Badge */}
                {city.nukedTurn && state.turn - city.nukedTurn <= 3 && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-2.5 rounded-lg pointer-events-none border-2 border-dashed border-[#f59e0b]"
                    style={{
                      boxShadow: '0 0 12px rgba(245, 158, 11, 0.6)',
                    }}
                  />
                )}

                {city.nukedTurn && state.turn - city.nukedTurn <= 3 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 -right-2.5 w-4 h-4 rounded-full bg-[#2e1b08] border border-[#fbbf24] flex items-center justify-center text-[#fbbf24] shadow"
                    title="Nükleer Serpinti Bölgesi"
                  >
                    <Radiation className="w-2.5 h-2.5" />
                  </span>
                )}

                {/* Reachable Enemy Border Target Swords Badge */}
                {isEnemyReachable && !(city.nukedTurn && state.turn - city.nukedTurn <= 3) && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#b91c1c] border border-[#fecaca] flex items-center justify-center text-white shadow"
                    title="Sınır Taarruz Hedefi"
                  >
                    <Swords className="w-2.5 h-2.5" />
                  </span>
                )}

                {/* Port Anchor */}
                {city.buildings.port > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#0d1926] border border-[#60a5fa] flex items-center justify-center text-[#7dd3fc]"
                  >
                    <Anchor className="w-2 h-2" />
                  </span>
                )}

                {/* High Wall Level Pill */}
                {city.buildings.walls >= 3 && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -left-1.5 w-3.5 h-3.5 rounded-full bg-[#0d1926] border border-[#d4a853] flex items-center justify-center text-[#f6d279]"
                  >
                    <Shield className="w-2 h-2" />
                  </span>
                )}

                {/* Separate Mobile Field Army Badge beside the Castle Fortress (Saha Ordusu) */}
                {intel.level === 'full' && fieldArmyCount > 0 && (
                  <span
                    data-field-army-badge={city.id}
                    aria-hidden="true"
                    title={`Saha Ordusu: ${fieldArmyCount} birlik (Kale Garnizonu: ${garrisonCount})`}
                    className="absolute left-full -ml-0.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#0c1a2a]/95 border shadow-md whitespace-nowrap"
                    style={{
                      borderColor: isPlayerCity ? '#38bdf8' : color,
                    }}
                  >
                    <Swords
                      className="w-2.5 h-2.5 shrink-0"
                      style={{ color: isPlayerCity ? '#7dd3fc' : '#fca5a5' }}
                    />
                    <span className="font-mono-num text-[10px] font-extrabold text-[#f6efe1] leading-none">
                      {fieldArmyCount}
                    </span>
                  </span>
                )}

                {/* Zoom & Population-Responsive Sharp City Name Label */}
                {labelOpacity > 0.04 && (
                  <span
                    data-city-label={city.id}
                    className={`pointer-events-none absolute top-full mt-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap flex items-center gap-1 font-semibold tracking-tight transition-opacity duration-200 ${
                      denseCompact ? 'text-[9.5px]' : 'text-[10.5px]'
                    }`}
                    style={{
                      opacity: labelOpacity,
                      color: isSelected
                        ? '#fde68a'
                        : isEnemyReachable
                          ? '#fecaca'
                          : '#f3ede0',
                      textShadow:
                        '0 1px 2px rgba(4,9,15,1), 0 0 5px rgba(4,9,15,0.95), 1px 0 1px rgba(4,9,15,1), -1px 0 1px rgba(4,9,15,1)',
                    }}
                  >
                    {owner && (city.isCapital || isSelected) && (
                      <CountryFlag flag={owner.flag} size={11} />
                    )}
                    <span>{city.name}</span>
                  </span>
                )}
              </button>
            </div>
          );
        })}

        {/* Active Multi-Turn Overseas Naval Expedition Fleet Markers */}
        {state.screen === 'playing' &&
          (state.expeditions ?? []).map((exp) => {
            const p1 = cityCoords[exp.fromCityId];
            const p2 = cityCoords[exp.targetCityId];
            if (!p1 || !p2) return null;
            const mx = (p1[0] + p2[0]) / 2;
            const my = (p1[1] + p2[1]) / 2;
            const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
            const curve = Math.min(72, Math.max(16, dist * 0.18));
            const cx = mx;
            const cy = my - curve;

            // Interpolate current convoy point along quadratic curve based on elapsed turns
            const progress = Math.max(
              0.15,
              Math.min(0.88, (exp.totalTurns - exp.turnsRemaining + 0.45) / (exp.totalTurns + 0.45))
            );
            const inv = 1 - progress;
            const fx = inv * inv * p1[0] + 2 * inv * progress * cx + progress * progress * p2[0];
            const fy = inv * inv * p1[1] + 2 * inv * progress * cy + progress * progress * p2[1];

            if (!inViewport(fx, fy)) return null;
            const leftPct = ((fx - viewBox.x) / viewBox.w) * 100;
            const topPct = ((fy - viewBox.y) / viewBox.h) * 100;
            const owner = state.nations[exp.ownerNationId];
            const targetCity = state.cities[exp.targetCityId];
            const unitCount = totalUnits(exp.units);

            return (
              <button
                key={`fleet-${exp.id}`}
                type="button"
                data-expedition-id={exp.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenExpeditions?.();
                }}
                title={`${owner?.name ?? 'Filo'} Deniz Aşırı Seferi → ${targetCity?.name ?? ''} (${exp.turnsRemaining} tur kaldı · ${unitCount} birlik)`}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 z-40 flex items-center gap-1 px-2 py-1 rounded bg-[#0c2236]/95 border border-[#38bdf8] shadow-lg hover:scale-110 transition-transform cursor-pointer whitespace-nowrap"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                {owner && <CountryFlag flag={owner.flag} size={11} />}
                <Ship className="w-3 h-3 text-[#38bdf8] shrink-0" />
                <span className="font-mono-num text-[10px] font-extrabold text-[#fde68a]">
                  {exp.turnsRemaining}T
                </span>
                <span className="text-[#4a6b86]">·</span>
                <span className="font-mono-num text-[10px] font-bold text-[#f3ede0]">
                  {unitCount}
                </span>
              </button>
            );
          })}
      </div>

      {/* Floating Hover Province Tooltip (surfaces separate Garrison vs Field Army clearly on hover) */}
      {state.screen === 'playing' && hoveredProvince && hoveredProvinceIntel && hoverScreenPos && (
        <div
          className="pointer-events-none absolute z-30 px-2.5 py-2 rounded-md bg-[#0e1b29]/96 border border-[#d4a853]/45 shadow-xl text-xs whitespace-nowrap"
          style={{
            left: `${Math.min(vp.width - 280, Math.max(12, hoverScreenPos.x + 16))}px`,
            top: `${Math.min(vp.height - 96, Math.max(66, hoverScreenPos.y - 12))}px`,
          }}
        >
          <div className="flex items-center gap-1.5 font-bold text-[#f6efe1]">
            {hoveredProvinceOwner && <CountryFlag flag={hoveredProvinceOwner.flag} size={14} />}
            <span>{hoveredProvince.name}</span>
            <span className="text-[10px] font-normal text-[#8fa3b7]">
              ({hoveredProvinceOwner?.name ?? 'Bağımsız'})
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#b8c6d4] font-mono-num">
            <span>
              {hoveredProvinceIntel.level === 'full'
                ? `Garnizon: ${hoveredProvinceIntel.exactGarrison ?? 0} · Saha: ${hoveredProvinceIntel.exactFieldArmy ?? 0}`
                : hoveredProvinceIntel.level === 'range'
                  ? `Tahmini ~${hoveredProvinceIntel.minUnits}-${hoveredProvinceIntel.maxUnits} birlik`
                  : 'Kuvvet: ? (Gizli)'}
            </span>
            <span aria-hidden="true" className="text-[#4a6278]">
              ·
            </span>
            <span>{hoveredProvince.isCoastal ? 'Kıyı' : 'İç'}</span>
            {hoveredProvinceIntel.level === 'full' && (
              <>
                <span aria-hidden="true" className="text-[#4a6278]">
                  ·
                </span>
                <span className="text-[#93c5fd]">Sur Sv.{hoveredProvince.buildings.walls}</span>
                <span aria-hidden="true" className="text-[#4a6278]">
                  ·
                </span>
                <span
                  className={
                    (hoveredProvince.happiness ?? 70) >= 70
                      ? 'text-[#6ee7b7]'
                      : (hoveredProvince.happiness ?? 70) >= 45
                        ? 'text-[#fcd34d]'
                        : 'text-[#f87171]'
                  }
                >
                  Mutluluk %{hoveredProvince.happiness ?? 70}
                </span>
              </>
            )}
            <span aria-hidden="true" className="text-[#4a6278]">
              ·
            </span>
            <span
              style={{ color: RELIGION_META[hoveredProvince.religion ?? 'traditional'].color }}
            >
              {RELIGION_META[hoveredProvince.religion ?? 'traditional'].symbol}{' '}
              {RELIGION_META[hoveredProvince.religion ?? 'traditional'].shortName}
            </span>
            {hoveredProvinceOwner &&
              hoveredProvince.religion &&
              hoveredProvince.religion !== hoveredProvinceOwner.religion && (
                <span className="text-[#f87171] font-semibold">· Dinî Huzursuzluk</span>
              )}
            {hoveredProvince.isBorderCity && (
              <>
                <span aria-hidden="true" className="text-[#4a6278]">
                  ·
                </span>
                <span className="text-[#fca5a5]">Sınır</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bottom-Right Minimal Map Controls (right side stays clean & uncluttered!) */}
      {state.screen === 'playing' && (
        <div
          className="pointer-events-auto absolute right-4 bottom-4 z-20 flex flex-col items-center gap-1.5 bg-[#0f1d2c]/95 border border-[#d4a853]/35 rounded-lg p-1.5 shadow-lg"
        >
          <span
            aria-label={`Yakınlaştırma ${camera.zoom.toFixed(1)} kat`}
            className="font-mono-num text-[10px] font-bold text-[#e5be6b] py-0.5"
          >
            {camera.zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Haritayı yakınlaştır"
            title="Yakınlaştır"
            onClick={(e) => {
              e.currentTarget.blur();
              zoomStep(1.45);
            }}
            className="w-9 h-9 flex items-center justify-center rounded bg-[#182b3e] hover:bg-[#233c54] text-[#f3ede0] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Haritayı uzaklaştır"
            title="Uzaklaştır"
            onClick={(e) => {
              e.currentTarget.blur();
              zoomStep(1 / 1.45);
            }}
            className="w-9 h-9 flex items-center justify-center rounded bg-[#182b3e] hover:bg-[#233c54] text-[#f3ede0] transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Ülkene odaklan"
            title="Ülkene Odaklan"
            onClick={(e) => {
              e.currentTarget.blur();
              centerOnNation(state.playerNationId, state.playerNationId === '792' ? 4.6 : 3.6, false);
            }}
            className="w-9 h-9 flex items-center justify-center rounded bg-[#182b3e] hover:bg-[#233c54] text-[#d4a853] transition-colors cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tüm dünya haritasını göster"
            title="Tüm Dünya (1.0×)"
            onClick={(e) => {
              e.currentTarget.blur();
              setCamera({ cx: MAP_WIDTH / 2, cy: MAP_HEIGHT / 2, zoom: 1.05 });
            }}
            className="w-9 h-9 flex items-center justify-center rounded bg-[#182b3e] hover:bg-[#233c54] text-[#9bb0c4] hover:text-[#f3ede0] transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={
              showAllCities
                ? 'Eyaletleri yakınlaştırmaya göre göster'
                : 'Tüm dünya eyaletlerini göster'
            }
            title={showAllCities ? 'Akıllı Görünüm' : 'Tüm Dünya Eyaletlerini Göster'}
            onClick={(e) => {
              e.currentTarget.blur();
              setShowAllCities((v) => {
                const next = !v;
                if (next) {
                  setCamera((prev) =>
                    prev.zoom < 5.5 ? clampCamera(prev.cx, prev.cy, 5.5) : prev
                  );
                }
                return next;
              });
            }}
            className={`w-9 h-9 flex items-center justify-center rounded border transition-colors cursor-pointer ${
              showAllCities
                ? 'bg-[#223c56] border-[#d4a853] text-[#fde68a]'
                : 'bg-[#182b3e] border-transparent text-[#9bb0c4] hover:text-[#f3ede0]'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
});
