import type { SpotStratumMembership } from "../stratum/model";
import type { ReviewAtlasSpot } from "../types";
import {
  buildSanctuaryComplexResonanceIndex,
  type SpotSanctuaryResonance,
} from "./complex-resonance";
import { isSpotDevotionEligible } from "./matcher";
import type { SpotDevotionMembership } from "./model";

export type DualMatrixQuadrantId =
  | "bedrock_rich_devotion"
  | "historical_rich_devotion"
  | "deep_era_quiet_devotion"
  | "surface_or_conception";

export type DualMatrixSpotEntry = {
  spot: ReviewAtlasSpot;
  eraCount: number;
  devotionCount: number;
  eraMembership?: SpotStratumMembership;
  devotionMembership: SpotDevotionMembership;
  sanctuaryResonance?: SpotSanctuaryResonance;
  quadrantId: DualMatrixQuadrantId;
  cellKey: string;
};

export type DualMatrixCell = {
  eraCount: number;
  devotionCount: number;
  key: string;
  quadrantId: DualMatrixQuadrantId;
  members: readonly DualMatrixSpotEntry[];
};

export type DualMatrixQuadrant = {
  id: DualMatrixQuadrantId;
  order: 1 | 2 | 3 | 4;
  icon: string;
  title: string;
  shortLabel: string;
  ruleLabel: string;
  insight: string;
  members: readonly DualMatrixSpotEntry[];
};

export type DualMatrixRow = {
  eraCount: number;
  cells: readonly DualMatrixCell[];
};

export type DualStratumMatrixProjection = {
  totalEligibleSpots: number;
  excludedCount: number;
  maxCellCount: number;
  sanctuaryResonanceBySpotId: ReadonlyMap<string, SpotSanctuaryResonance>;
  quadrants: readonly DualMatrixQuadrant[];
  quadrantById: Readonly<Record<DualMatrixQuadrantId, DualMatrixQuadrant>>;
  cellsByKey: ReadonlyMap<string, DualMatrixCell>;
  rows: readonly DualMatrixRow[];
};

export type DualMatrixFilter =
  | { kind: "all" }
  | { kind: "quadrant"; id: DualMatrixQuadrantId }
  | { kind: "cell"; key: string };

export type DualMatrixFilterMeta = {
  filterKey: string;
  label: string;
  sublabel: string;
  quadrantId: DualMatrixQuadrantId;
  icon: string;
  accentColor: string;
  spotIds: readonly string[];
  spotIdSet: ReadonlySet<string>;
};

export const DUAL_MATRIX_QUADRANT_ACCENT_COLORS: Readonly<Record<DualMatrixQuadrantId, string>> = {
  bedrock_rich_devotion: "#f0cf80",
  historical_rich_devotion: "#c084fc",
  deep_era_quiet_devotion: "#68c7bd",
  surface_or_conception: "#f5b971",
};

const QUADRANT_DEFINITIONS: readonly Omit<DualMatrixQuadrant, "members">[] = [
  {
    id: "bedrock_rich_devotion",
    order: 1,
    icon: "🏛️",
    title: "古層 × 厚い祈り",
    shortLabel: "王道重層聖域",
    ruleLabel: "時代 4–5層 × 祈り 3–5相",
    insight: "先史・古代の深い地層と多面的な祈りが重層する王道の重層聖域",
  },
  {
    id: "historical_rich_devotion",
    order: 2,
    icon: "🕯️",
    title: "歴史起点 × 厚い祈り",
    shortLabel: "歴史濃密聖域",
    ruleLabel: "時代 0–3層 × 祈り 3–5相",
    insight: "歴史時代（奈良〜中近世）に起点を持ちつつ、祭礼・物語・庇護が高密度に凝集した聖域",
  },
  {
    id: "deep_era_quiet_devotion",
    order: 3,
    icon: "⛏️",
    title: "時代層優位 × 静かな祈り",
    shortLabel: "考古・史跡基盤",
    ruleLabel: "時代 2–5層 × 祈り 0–2相",
    insight: "考古遺跡・古代防衛線・古墳群・廃寺跡など、時代の厚みが祈りの表出を上回る史跡基盤",
  },
  {
    id: "surface_or_conception",
    order: 4,
    icon: "🧭",
    title: "単層・表層・構想先行",
    shortLabel: "単層・表層型",
    ruleLabel: "時代 0–1層 × 祈り 0–2相",
    insight: "単層の史跡・地域信仰・現代構想先行施設（引用モチーフ検出地点を先頭に識別）",
  },
];

/**
 * 時代層数（0–5）と祈り層数（0–5）のペアをMECE（漏れなく・重複なく）4象限へ写像する純粋関数。
 */
export function classifyDualMatrixQuadrant(
  eraCount: number,
  devotionCount: number,
): DualMatrixQuadrantId {
  if (devotionCount >= 3) {
    return eraCount >= 4 ? "bedrock_rich_devotion" : "historical_rich_devotion";
  }
  return eraCount >= 2 ? "deep_era_quiet_devotion" : "surface_or_conception";
}

function clampLayerCount(value: number): number {
  return Math.max(0, Math.min(5, Math.floor(value)));
}

function compareDefaultEntry(a: DualMatrixSpotEntry, b: DualMatrixSpotEntry): number {
  return (
    b.eraCount + b.devotionCount - (a.eraCount + a.devotionCount) ||
    b.devotionCount - a.devotionCount ||
    b.eraCount - a.eraCount ||
    (b.spot.claimIds?.length ?? 0) - (a.spot.claimIds?.length ?? 0) ||
    a.spot.name.localeCompare(b.spot.name, "ja")
  );
}

function compareSurfaceOrConceptionEntry(
  a: DualMatrixSpotEntry,
  b: DualMatrixSpotEntry,
): number {
  const aSig = a.devotionMembership.isModernConceptionSignature ? 1 : 0;
  const bSig = b.devotionMembership.isModernConceptionSignature ? 1 : 0;
  return (
    bSig - aSig ||
    b.devotionCount - a.devotionCount ||
    b.eraCount - a.eraCount ||
    (b.spot.claimIds?.length ?? 0) - (a.spot.claimIds?.length ?? 0) ||
    a.spot.name.localeCompare(b.spot.name, "ja")
  );
}

/**
 * 時代層（L0–L5）× 祈り層（P0–P5）の 6×6 格子および 4象限プロジェクションを一括事前実体化する（O(1) UI描画）。
 */
export function buildDualStratumMatrixProjection(
  spots: readonly ReviewAtlasSpot[],
  fullEraMemberships: ReadonlyMap<string, SpotStratumMembership>,
  fullDevotionMemberships: ReadonlyMap<string, SpotDevotionMembership>,
): DualStratumMatrixProjection {
  const resonanceIndex = buildSanctuaryComplexResonanceIndex(
    spots,
    fullEraMemberships,
    fullDevotionMemberships,
  );
  const cellBuckets = new Map<string, DualMatrixSpotEntry[]>();
  for (let era = 5; era >= 0; era--) {
    for (let dev = 0; dev <= 5; dev++) {
      cellBuckets.set(`${era}:${dev}`, []);
    }
  }

  const quadrantBuckets: Record<DualMatrixQuadrantId, DualMatrixSpotEntry[]> = {
    bedrock_rich_devotion: [],
    historical_rich_devotion: [],
    deep_era_quiet_devotion: [],
    surface_or_conception: [],
  };

  let totalEligibleSpots = 0;
  let excludedCount = 0;

  for (const spot of spots) {
    if (!isSpotDevotionEligible(spot)) {
      excludedCount += 1;
      continue;
    }
    const devotionMembership = fullDevotionMemberships.get(spot.id);
    if (!devotionMembership) {
      excludedCount += 1;
      continue;
    }
    const eraMembership = fullEraMemberships.get(spot.id);
    const eraCount = clampLayerCount(eraMembership?.strataCount ?? 0);
    const devotionCount = clampLayerCount(devotionMembership.devotionCount);
    const quadrantId = classifyDualMatrixQuadrant(eraCount, devotionCount);
    const cellKey = `${eraCount}:${devotionCount}`;
    const sanctuaryResonance = resonanceIndex.bySpotId.get(spot.id);

    const entry: DualMatrixSpotEntry = {
      spot,
      eraCount,
      devotionCount,
      eraMembership,
      devotionMembership,
      ...(sanctuaryResonance ? { sanctuaryResonance } : {}),
      quadrantId,
      cellKey,
    };

    totalEligibleSpots += 1;
    cellBuckets.get(cellKey)?.push(entry);
    quadrantBuckets[quadrantId].push(entry);
  }

  let maxCellCount = 0;
  const cellsByKey = new Map<string, DualMatrixCell>();
  const rows: DualMatrixRow[] = [];

  for (let era = 5; era >= 0; era--) {
    const cells: DualMatrixCell[] = [];
    for (let dev = 0; dev <= 5; dev++) {
      const key = `${era}:${dev}`;
      const members = [...(cellBuckets.get(key) ?? [])].sort(compareDefaultEntry);
      if (members.length > maxCellCount) {
        maxCellCount = members.length;
      }
      const cell: DualMatrixCell = {
        eraCount: era,
        devotionCount: dev,
        key,
        quadrantId: classifyDualMatrixQuadrant(era, dev),
        members,
      };
      cells.push(cell);
      cellsByKey.set(key, cell);
    }
    rows.push({ eraCount: era, cells });
  }

  const quadrants: DualMatrixQuadrant[] = QUADRANT_DEFINITIONS.map((def) => {
    const comparator =
      def.id === "surface_or_conception"
        ? compareSurfaceOrConceptionEntry
        : compareDefaultEntry;
    return {
      ...def,
      members: [...quadrantBuckets[def.id]].sort(comparator),
    };
  });

  const quadrantById = {
    bedrock_rich_devotion: quadrants[0]!,
    historical_rich_devotion: quadrants[1]!,
    deep_era_quiet_devotion: quadrants[2]!,
    surface_or_conception: quadrants[3]!,
  } satisfies Readonly<Record<DualMatrixQuadrantId, DualMatrixQuadrant>>;

  return {
    totalEligibleSpots,
    excludedCount,
    maxCellCount,
    sanctuaryResonanceBySpotId: resonanceIndex.bySpotId,
    quadrants,
    quadrantById,
    cellsByKey,
    rows,
  };
}

/**
 * アクティブな2軸マトリクスフィルター（セルまたは4象限）を地図連動メタデータへ解決する純粋関数。
 */
export function resolveDualMatrixFilterMeta(
  projection: DualStratumMatrixProjection | undefined,
  filter: DualMatrixFilter,
): DualMatrixFilterMeta | undefined {
  if (!projection || filter.kind === "all") {
    return undefined;
  }
  if (filter.kind === "cell") {
    const cell = projection.cellsByKey.get(filter.key);
    if (!cell || cell.members.length === 0) return undefined;
    const quadrant = projection.quadrantById[cell.quadrantId];
    const spotIds = cell.members.map((entry) => entry.spot.id);
    const eraLabel =
      cell.eraCount === 0 ? "時代L0（現代/未比定）" : `時代L${cell.eraCount}層`;
    return {
      filterKey: `cell:${cell.key}`,
      label: `${eraLabel} × 祈りP${cell.devotionCount}相`,
      sublabel: quadrant.title,
      quadrantId: cell.quadrantId,
      icon: quadrant.icon,
      accentColor: DUAL_MATRIX_QUADRANT_ACCENT_COLORS[cell.quadrantId],
      spotIds,
      spotIdSet: new Set(spotIds),
    };
  }
  const quadrant = projection.quadrantById[filter.id];
  if (!quadrant || quadrant.members.length === 0) return undefined;
  const spotIds = quadrant.members.map((entry) => entry.spot.id);
  return {
    filterKey: `quadrant:${quadrant.id}`,
    label: quadrant.title,
    sublabel: quadrant.ruleLabel,
    quadrantId: quadrant.id,
    icon: quadrant.icon,
    accentColor: DUAL_MATRIX_QUADRANT_ACCENT_COLORS[quadrant.id],
    spotIds,
    spotIdSet: new Set(spotIds),
  };
}

