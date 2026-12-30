import {
  SANCTUARY_COMPLEXES,
  type SanctuaryMemberSpec,
} from "../../ontology/sanctuary-complex";
import type { SpotStratumMembership, StratumCode } from "../stratum/model";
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

export type DualMatrixRegionId =
  | "hakata_bay"
  | "kasuya_chikushi"
  | "chikugo_asakura"
  | "karatsu_itoshima"
  | "munakata_usa_kanmon"
  | "setouchi_sanyo";

export type DualMatrixSpotEntry = {
  spot: ReviewAtlasSpot;
  eraCount: number;
  devotionCount: number;
  eraMembership?: SpotStratumMembership;
  devotionMembership: SpotDevotionMembership;
  sanctuaryResonance?: SpotSanctuaryResonance;
  quadrantId: DualMatrixQuadrantId;
  regionId: DualMatrixRegionId;
  cellKey: string;
};

export type DualMatrixRegionSummary = {
  id: DualMatrixRegionId;
  icon: string;
  label: string;
  shortLabel: string;
  members: readonly DualMatrixSpotEntry[];
  spotCount: number;
  avgEraCount: number;
  avgDevotionCount: number;
  multiLayeredCount: number;
};

export type DualMatrixComplexMember = {
  spec: SanctuaryMemberSpec;
  spot: ReviewAtlasSpot;
  eraCount: number;
  devotionCount: number;
  devotionEligible: boolean;
  entry?: DualMatrixSpotEntry;
};

export type DualMatrixComplexComparison = {
  id: string;
  name: string;
  region: string;
  summary: string;
  primarySpotId: string;
  hasShinbutsuPair: boolean;
  members: readonly DualMatrixComplexMember[];
  spotIds: readonly string[];
  maxEraCount: number;
  maxDevotionCount: number;
  primaryEraCount: number;
  primaryDevotionCount: number;
  landscapeEraCount: number;
  landscapeEraCodes: readonly StratumCode[];
  unionDevotionCount: number;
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
  regions: readonly DualMatrixRegionSummary[];
  regionById: Readonly<Record<DualMatrixRegionId, DualMatrixRegionSummary>>;
  complexes: readonly DualMatrixComplexComparison[];
  complexById: ReadonlyMap<string, DualMatrixComplexComparison>;
  cellsByKey: ReadonlyMap<string, DualMatrixCell>;
  rows: readonly DualMatrixRow[];
};

export type DualMatrixFilter =
  | { kind: "all" }
  | { kind: "quadrant"; id: DualMatrixQuadrantId }
  | { kind: "cell"; key: string }
  | { kind: "region"; id: DualMatrixRegionId }
  | { kind: "complex"; id: string };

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

const REGION_DEFINITIONS: readonly {
  id: DualMatrixRegionId;
  icon: string;
  label: string;
  shortLabel: string;
  pattern: RegExp;
}[] = [
  {
    id: "hakata_bay",
    icon: "🌊",
    label: "博多湾・福岡東区",
    shortLabel: "博多湾・東区",
    pattern: /福岡市東区|福岡市博多区|香椎|志賀島/,
  },
  {
    id: "kasuya_chikushi",
    icon: "⛰️",
    label: "糟屋・筑紫・太宰府",
    shortLabel: "糟屋・太宰府",
    pattern: /糟屋|古賀|太宰府|大野城|春日|筑紫野|宇美|須恵|篠栗|久山|飯塚|嘉穂|宝満山/,
  },
  {
    id: "chikugo_asakura",
    icon: "🏞️",
    label: "筑後・朝倉・佐賀平野",
    shortLabel: "筑後・高良",
    pattern: /久留米|八女|朝倉|佐賀市|吉野ヶ里|神埼/,
  },
  {
    id: "karatsu_itoshima",
    icon: "⚓",
    label: "糸島・唐津・松浦・長崎",
    shortLabel: "糸島・唐津",
    pattern: /唐津|糸島|鏡山|呼子|鎮西|浜玉|久里|養母田|長崎/,
  },
  {
    id: "munakata_usa_kanmon",
    icon: "⛩️",
    label: "宗像・関門・宇佐・国東",
    shortLabel: "宗像・宇佐・関門",
    pattern: /宗像|宇佐|国東|門司|下関|萩|長門/,
  },
  {
    id: "setouchi_sanyo",
    icon: "🌅",
    label: "瀬戸内・宮島・鞆の浦",
    shortLabel: "瀬戸内・宮島",
    pattern: /広島|鞆|福山|宮島|厳島/,
  },
];

const SHINBUTSU_PAIR_MARKER = /別当|仏堂|移築|本坊|寺院|弁財天|愛染院|僧坊|磨崖仏|両子寺/;

function classifyDualMatrixRegion(spot: ReviewAtlasSpot): DualMatrixRegionId {
  const regionText = spot.region ?? "";
  for (const def of REGION_DEFINITIONS) {
    if (def.pattern.test(regionText)) {
      return def.id;
    }
  }
  // 座標フォールバック（行政名「福岡県」等の広域表記を地理帯で決定論的に分類）
  if (spot.longitude >= 132.0) return "setouchi_sanyo";
  if (spot.longitude >= 130.8) return "munakata_usa_kanmon";
  if (spot.longitude < 130.3) return "karatsu_itoshima";
  if (spot.latitude < 33.48 && spot.longitude >= 130.58) return "chikugo_asakura";
  return "kasuya_chikushi";
}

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

  const regionBuckets: Record<DualMatrixRegionId, DualMatrixSpotEntry[]> = {
    hakata_bay: [],
    kasuya_chikushi: [],
    chikugo_asakura: [],
    karatsu_itoshima: [],
    munakata_usa_kanmon: [],
    setouchi_sanyo: [],
  };

  const spotById = new Map<string, ReviewAtlasSpot>();
  const entryBySpotId = new Map<string, DualMatrixSpotEntry>();
  let totalEligibleSpots = 0;
  let excludedCount = 0;

  for (const spot of spots) {
    spotById.set(spot.id, spot);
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
    const regionId = classifyDualMatrixRegion(spot);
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
      regionId,
      cellKey,
    };

    totalEligibleSpots += 1;
    entryBySpotId.set(spot.id, entry);
    cellBuckets.get(cellKey)?.push(entry);
    quadrantBuckets[quadrantId].push(entry);
    regionBuckets[regionId].push(entry);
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

  const regions: DualMatrixRegionSummary[] = REGION_DEFINITIONS.map((def) => {
    const members = [...regionBuckets[def.id]].sort(compareDefaultEntry);
    const spotCount = members.length;
    const sumEra = members.reduce((acc, m) => acc + m.eraCount, 0);
    const sumDev = members.reduce((acc, m) => acc + m.devotionCount, 0);
    const multiLayeredCount = members.filter(
      (m) => m.eraCount >= 2 || m.devotionCount >= 2,
    ).length;
    return {
      id: def.id,
      icon: def.icon,
      label: def.label,
      shortLabel: def.shortLabel,
      members,
      spotCount,
      avgEraCount: spotCount > 0 ? Math.round((sumEra / spotCount) * 10) / 10 : 0,
      avgDevotionCount: spotCount > 0 ? Math.round((sumDev / spotCount) * 10) / 10 : 0,
      multiLayeredCount,
    };
  });

  const regionById = {
    hakata_bay: regions[0]!,
    kasuya_chikushi: regions[1]!,
    chikugo_asakura: regions[2]!,
    karatsu_itoshima: regions[3]!,
    munakata_usa_kanmon: regions[4]!,
    setouchi_sanyo: regions[5]!,
  } satisfies Readonly<Record<DualMatrixRegionId, DualMatrixRegionSummary>>;

  const complexes: DualMatrixComplexComparison[] = [];
  const complexById = new Map<string, DualMatrixComplexComparison>();
  for (const complex of SANCTUARY_COMPLEXES) {
    const members: DualMatrixComplexMember[] = [];
    for (const spec of complex.members) {
      const spot = spotById.get(spec.spotId);
      if (!spot) continue;
      const entry = entryBySpotId.get(spot.id);
      const eraCount = entry?.eraCount ?? clampLayerCount(fullEraMemberships.get(spot.id)?.strataCount ?? 0);
      const devotionCount = entry?.devotionCount ?? 0;
      members.push({
        spec,
        spot,
        eraCount,
        devotionCount,
        devotionEligible: Boolean(entry),
        ...(entry ? { entry } : {}),
      });
    }
    if (members.length < 2) continue;
    const hasShinbutsuPair = members.some(
      (m) =>
        m.spot.siteCategory === "temple" ||
        SHINBUTSU_PAIR_MARKER.test(`${m.spec.roleLabel} ${m.spec.shortName} ${m.spot.kind}`),
    );
    const resonance = resonanceIndex.byComplexId.get(complex.id);
    const comparison: DualMatrixComplexComparison = {
      id: complex.id,
      name: complex.name,
      region: complex.region,
      summary: complex.summary,
      primarySpotId: complex.primarySpotId,
      hasShinbutsuPair,
      members,
      spotIds: members.map((m) => m.spot.id),
      maxEraCount: Math.max(...members.map((m) => m.eraCount)),
      maxDevotionCount: Math.max(...members.map((m) => m.devotionCount)),
      primaryEraCount: resonance?.primaryEraCount ?? 0,
      primaryDevotionCount: resonance?.primaryDevotionCount ?? 0,
      landscapeEraCount: resonance?.landscapeEraCount ?? Math.max(...members.map((m) => m.eraCount)),
      landscapeEraCodes: resonance?.landscapeEraCodes ?? [],
      unionDevotionCount: resonance?.unionDevotionCount ?? Math.max(...members.map((m) => m.devotionCount)),
    };
    complexes.push(comparison);
    complexById.set(comparison.id, comparison);
  }
  // 神仏分離・習合ペアを先頭に、聖域圏全体の層数・祈り相数・区画数順に並べる
  complexes.sort(
    (a, b) =>
      (b.hasShinbutsuPair ? 1 : 0) - (a.hasShinbutsuPair ? 1 : 0) ||
      b.landscapeEraCount - a.landscapeEraCount ||
      b.unionDevotionCount - a.unionDevotionCount ||
      b.members.length - a.members.length ||
      a.name.localeCompare(b.name, "ja"),
  );

  return {
    totalEligibleSpots,
    excludedCount,
    maxCellCount,
    sanctuaryResonanceBySpotId: resonanceIndex.bySpotId,
    quadrants,
    quadrantById,
    regions,
    regionById,
    complexes,
    complexById,
    cellsByKey,
    rows,
  };
}

/**
 * アクティブな2軸マトリクスフィルター（セル・4象限・地域・複合聖域）を地図連動メタデータへ解決する純粋関数。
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
  if (filter.kind === "region") {
    const region = projection.regionById[filter.id];
    if (!region || region.members.length === 0) return undefined;
    const spotIds = region.members.map((entry) => entry.spot.id);
    return {
      filterKey: `region:${region.id}`,
      label: `地域比較: ${region.label}`,
      sublabel: `平均 時${region.avgEraCount.toFixed(1)} · 祈${region.avgDevotionCount.toFixed(1)}（重層 ${region.multiLayeredCount}/${region.spotCount}）`,
      quadrantId: "deep_era_quiet_devotion",
      icon: region.icon,
      accentColor: "#38bdf8",
      spotIds,
      spotIdSet: new Set(spotIds),
    };
  }
  if (filter.kind === "complex") {
    const complex = projection.complexById.get(filter.id);
    if (!complex || complex.spotIds.length === 0) return undefined;
    return {
      filterKey: `complex:${complex.id}`,
      label: complex.name,
      sublabel: complex.hasShinbutsuPair
        ? `神仏分離・習合ペア対比（${complex.members.length}区画）`
        : `複合聖域対比（${complex.members.length}区画）`,
      quadrantId: "bedrock_rich_devotion",
      icon: complex.hasShinbutsuPair ? "⚖️" : "🏛️",
      accentColor: "#f0cf80",
      spotIds: complex.spotIds,
      spotIdSet: new Set(complex.spotIds),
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

