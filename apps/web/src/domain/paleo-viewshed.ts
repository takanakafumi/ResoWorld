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
