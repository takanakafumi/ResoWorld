import manifestJson from "../../public/maps/viewshed/viewshed-manifest.json";

export type PaleoViewshedProjectedPoint = {
  name: string;
  u: number;
  v: number;
  inFrame: boolean;
};

export type PaleoViewshedLandmark = {
  name: string;
  lat: number;
  lon: number;
  groundZM: number;
  distanceKm: number;
  azimuthDeg: number;
  compass: string;
  elevationAngleDeg: number;
  visible: boolean;
  maxObstructionM: number;
  u: number;
  v: number;
  inFrame: boolean;
  targetSpotId?: string;
};

export type PaleoViewshedScenario = {
  tag: string;
  seaLevelM: number;
  label: string;
  eyeUrl: string;
  dioramaUrl: string;
  eyeBytes?: number;
  dioramaBytes?: number;
};

export type PaleoViewshedConceptImage = {
  seaLevelM: number;
  label: string;
  dioramaUrl: string;
  dioramaBytes?: number;
  eraContext: string;
  ecologyNote: string;
  disclaimer: string;
};

export type PaleoViewshedSpot = {
  spotId: string;
  title: string;
  subtitle: string;
  defaultScenarioTag: string;
  defaultSeaLevelM: number;
  observer: {
    name: string;
    lat: number;
    lon: number;
    eyeOffsetM: number;
    groundZM: number;
    eyeZM: number;
    dioramaProj: PaleoViewshedProjectedPoint;
  };
  eyeCamera: {
    azimuthDeg: number;
    pitchDeg: number;
    fovDeg: number;
    aspectRatio: string;
  };
  dioramaCamera: {
    fovDeg: number;
    zExag: number;
    aspectRatio: string;
  };
  scenarios: PaleoViewshedScenario[];
  paleoConcept?: PaleoViewshedConceptImage;
  eyeLandmarks: PaleoViewshedLandmark[];
  dioramaLandmarks: PaleoViewshedLandmark[];
};

export type PaleoViewshedManifest = {
  schemaVersion: number;
  generatedAt: string;
  source: string;
  sourceUrl: string;
  warning: string;
  spotOrder: string[];
  spotsById: Record<string, PaleoViewshedSpot>;
};

export const PALEO_VIEWSHED_MANIFEST = manifestJson as PaleoViewshedManifest;

export const PALEO_VIEWSHED_SPOT_IDS: ReadonlySet<string> = new Set(
  PALEO_VIEWSHED_MANIFEST.spotOrder,
);

/** O(1) ルックアップ（未登録スポットは null を返し UI を非表示にする / AGENTS.md 原則⑥） */
export function resolveViewshedForSpot(spotId: string): PaleoViewshedSpot | null {
  if (!Object.prototype.hasOwnProperty.call(PALEO_VIEWSHED_MANIFEST.spotsById, spotId)) {
    return null;
  }
  return PALEO_VIEWSHED_MANIFEST.spotsById[spotId] ?? null;
}

/** O(1) 判定：指定スポットに事前生成済み古代視界が存在するか */
export function hasViewshedForSpot(spotId: string): boolean {
  return resolveViewshedForSpot(spotId) !== null;
}

/** 指定スポットに +5m AI古植生イメージが存在するか */
export function hasPaleoConceptForSpot(spot: PaleoViewshedSpot | null | undefined): boolean {
  return Boolean(spot?.paleoConcept?.dioramaUrl);
}

export type PaleoViewshedScenarioPair = {
  baseScenario: PaleoViewshedScenario;
  elevatedScenario: PaleoViewshedScenario;
};

/** 基準海面（最小 seaLevelM）と仮想上昇海面（最大 seaLevelM）のペアを決定論的に返す */
export function resolveViewshedScenarioPair(
  spot: PaleoViewshedSpot,
): PaleoViewshedScenarioPair | null {
  if (spot.scenarios.length === 0) return null;
  const sorted = [...spot.scenarios].sort((a, b) => a.seaLevelM - b.seaLevelM);
  const baseScenario = sorted[0];
  const elevatedScenario = sorted[sorted.length - 1];
  return { baseScenario, elevatedScenario };
}

/** フィルタ条件に応じたランドマーク配列を返す */
export function filterViewshedLandmarks(
  landmarks: readonly PaleoViewshedLandmark[],
  visibleOnly: boolean,
): PaleoViewshedLandmark[] {
  return visibleOnly ? landmarks.filter((lm) => lm.visible) : [...landmarks];
}

export type PaleoViewshedTourItem = {
  spotId: string;
  name: string;
  title: string;
  index: number;
};

export type PaleoViewshedTourNav = {
  currentIndex: number;
  total: number;
  prevSpotId: string;
  prevName: string;
  nextSpotId: string;
  nextName: string;
  items: readonly PaleoViewshedTourItem[];
};

export type PaleoViewshedDefaultMode = "concept" | "diorama";

/** マニフェストの paleoConcept 有無に基づく初期視点モード（古代景観対応地点は concept、未対応地点は diorama） */
export function resolveInitialViewshedViewMode(
  spot: PaleoViewshedSpot | null | undefined,
): PaleoViewshedDefaultMode {
  return hasPaleoConceptForSpot(spot) ? "concept" : "diorama";
}

/** マニフェストの defaultScenarioTag に基づく初期海面ブレンド値 (0..1) */
export function resolveInitialViewshedSeaMix(spot: PaleoViewshedSpot): number {
  const pair = resolveViewshedScenarioPair(spot);
  return pair && spot.defaultScenarioTag === pair.elevatedScenario.tag ? 1 : 0;
}

const PALEO_VIEWSHED_TOUR_ITEMS: readonly PaleoViewshedTourItem[] =
  PALEO_VIEWSHED_MANIFEST.spotOrder
    .map((spotId, index) => {
      const entry = resolveViewshedForSpot(spotId);
      if (!entry) return null;
      return {
        spotId,
        name: entry.observer.name,
        title: entry.title,
        index,
      };
    })
    .filter((item): item is PaleoViewshedTourItem => item !== null);

const PALEO_VIEWSHED_INDEX_BY_ID: ReadonlyMap<string, number> = new Map(
  PALEO_VIEWSHED_TOUR_ITEMS.map((item) => [item.spotId, item.index]),
);

function createTourNav(
  items: readonly PaleoViewshedTourItem[],
  index: number,
): PaleoViewshedTourNav | null {
  const total = items.length;
  if (index < 0 || index >= total || total === 0) return null;

  const prevItem = items[(index - 1 + total) % total]!;
  const nextItem = items[(index + 1) % total]!;

  return {
    currentIndex: index,
    total,
    prevSpotId: prevItem.spotId,
    prevName: prevItem.name,
    nextSpotId: nextItem.spotId,
    nextName: nextItem.name,
    items,
  };
}

/** 任意のスポットID集合（例：TOPIC 内の 3D 地点群）に限定した巡回メタ情報を構築する */
export function buildViewshedTourNavForSpotIds(
  spotIds: readonly string[],
  currentSpotId: string,
): PaleoViewshedTourNav | null {
  const items: PaleoViewshedTourItem[] = [];
  const seen = new Set<string>();
  for (const spotId of spotIds) {
    if (seen.has(spotId)) continue;
    const entry = resolveViewshedForSpot(spotId);
    if (!entry) continue;
    seen.add(spotId);
    items.push({
      spotId,
      name: entry.observer.name,
      title: entry.title,
      index: items.length,
    });
  }
  const index = items.findIndex((item) => item.spotId === currentSpotId);
  return createTourNav(items, index);
}

/** O(1) ルックアップ：3D古代視界対応スポット間の巡回（前へ／次へ／一覧）メタ情報を返す */
export function resolveViewshedTourNav(spotId: string): PaleoViewshedTourNav | null {
  const index = PALEO_VIEWSHED_INDEX_BY_ID.get(spotId);
  if (index === undefined) return null;
  return createTourNav(PALEO_VIEWSHED_TOUR_ITEMS, index);
}
