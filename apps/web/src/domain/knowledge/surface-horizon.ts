import { resolveSiteCategory } from "../ontology/site-category";
import { resolveSpotStratigraphyProfile } from "./stratigraphy-profiles";
import type { Claim } from "./schema";
import {
  SURFACE_CONTRAST_PAIRS,
  SURFACE_HORIZON_SPOT_PROFILES,
  type DeclarativeSpotHorizonRule,
  type SurfaceContrastObservationDensity,
  type SurfaceContrastPair,
} from "./surface-horizon-catalog";
import {
  getSpotFieldObservationClaims,
  resolveNonStratumReason,
  type NonStratumReason,
  type StratumResolutionContext,
} from "../review/stratum-types";
import type { ReviewAtlasSpot } from "../review/types";

export {
  SURFACE_CONTRAST_PAIRS,
  SURFACE_HORIZON_SPOT_PROFILES,
  type DeclarativeSpotHorizonRule,
  type SurfaceContrastObservationDensity,
  type SurfaceContrastPair,
};

/**
 * 4象限「表層動態 (Surface Horizon)」:
 * L1〜L5の純粋な歴史地層とは直交する、「現在の地表面でその場所がどう立ち現れているか」の分類。
 * 博物館・資料館（museum_archive）は4象限には混ぜず、学術展示・アーカイブ枠として別管理する。
 */
export type SurfaceHorizonKind =
  | "tourism_world_heritage"
  | "quiet_living_tradition"
  | "urban_regeneration_experiment"
  | "conception_modern_creation";

export type SurfaceHorizonExclusionReason =
  | "museum_archive"
  | "transit_utility"
  | "unobserved";

export type SurfaceHorizonMeta = {
  kind: SurfaceHorizonKind;
  icon: string;
  shortLabel: string;
  label: string;
  subtitle: string;
  cueSummary: string;
};

export const SURFACE_HORIZON_ORDER: readonly SurfaceHorizonKind[] = [
  "tourism_world_heritage",
  "quiet_living_tradition",
  "urban_regeneration_experiment",
  "conception_modern_creation",
] as const;

export const SURFACE_HORIZON_META: Record<SurfaceHorizonKind, SurfaceHorizonMeta> = {
  tourism_world_heritage: {
    kind: "tourism_world_heritage",
    icon: "🏛️",
    shortLabel: "観光・世界遺産表層",
    label: "🏛️ 観光・世界遺産表層",
    subtitle: "主要観光動線・保存公開・観光消費・インバウンドが前面化する現在相",
    cueSummary: "大量の観光客・行列・世界遺産公開・食の観光消費・整備された大社空間",
  },
  quiet_living_tradition: {
    kind: "quiet_living_tradition",
    icon: "🌿",
    shortLabel: "静謐・地域持続相",
    label: "🌿 静謐・地域持続相",
    subtitle: "観光動線から外れ、在地の静謐さ・信仰・生活時間の中で静かに持続する現在相",
    cueSummary: "観光客が乏しい・派手な演出がない・森や山の静寂・在地の鎮守空間",
  },
  urban_regeneration_experiment: {
    kind: "urban_regeneration_experiment",
    icon: "🏙️",
    shortLabel: "都市再編・再生実験相",
    label: "🏙️ 都市再編・再生実験相",
    subtitle: "近代都市開発への埋没露頭、または観光・展示・温泉街のデザイン再生実験の現在相",
    cueSummary: "都市化の谷間の露頭・廃業ホテルとデザイン再生の併存・デジタル展示再設計",
  },
  conception_modern_creation: {
    kind: "conception_modern_creation",
    icon: "✨",
    shortLabel: "構想先行・現代新造相",
    label: "✨ 構想先行・現代新造相",
    subtitle: "近現代の宗教的構想や新造デザインによって意図的に配置・造形された現在相",
    cueSummary: "昭和末〜平成以降の開創・構想先行型配置・現代新造霊場",
  },
};

export type SurfaceHorizonBasisKind =
  | "curated_profile"
  | "formation_model"
  | "field_observation"
  | "heritage_default";

export type SurfaceHorizonResolution =
  | {
      status: "resolved";
      kind: SurfaceHorizonKind;
      basis: SurfaceHorizonBasisKind;
      summary: string;
      observationClaims: readonly Claim[];
      matchedSignals: readonly string[];
      nonStratumReason?: NonStratumReason;
    }
  | {
      status: "excluded";
      exclusionReason: SurfaceHorizonExclusionReason;
      summary: string;
      observationClaims: readonly Claim[];
      nonStratumReason: NonStratumReason;
    };

const SPOT_PROFILE_BY_ID = new Map<string, DeclarativeSpotHorizonRule>();
const SPOT_PROFILE_BY_NAME = new Map<string, DeclarativeSpotHorizonRule>();
for (const rule of SURFACE_HORIZON_SPOT_PROFILES) {
  for (const id of rule.spotIds ?? []) {
    SPOT_PROFILE_BY_ID.set(id, rule);
  }
  for (const name of rule.exactSpotNames) {
    SPOT_PROFILE_BY_NAME.set(name, rule);
  }
}

type SignalRule = {
  kind: SurfaceHorizonKind;
  pattern: RegExp;
  label: string;
};

/** 現地観察 (field_observation) のテキスト語彙から表層動態を推定する宣言的ルール */
const SURFACE_HORIZON_SIGNAL_RULES: readonly SignalRule[] = [
  // 1. 都市再編・再生実験相
  {
    kind: "urban_regeneration_experiment",
    pattern: /再生途中|デザインされて|廃業したホテル|リニューアル|デジタル展示|体験型コンテンツ|現代的である/,
    label: "都市再生・展示実験観察",
  },
  {
    kind: "urban_regeneration_experiment",
    pattern: /都市化|市街地.*埋|路面電車|繁華街/,
    label: "現代都市空間の積層観察",
  },
  // 2. 観光・世界遺産表層
  {
    kind: "tourism_world_heritage",
    pattern: /大量の観光客|長い行列|海外からの観光客|観光客が多|多くの人が集まって|満員|観光消費/,
    label: "観光客集中・観光消費観察",
  },
  {
    kind: "tourism_world_heritage",
    pattern: /世界遺産|撮影する有名な場所|Webチケット|混雑/,
    label: "世界遺産・公開観光動線",
  },
  // 3. 静謐・地域持続相
  {
    kind: "quiet_living_tradition",
    pattern: /観光客が(?:ほぼ|ほとんど)?いな|観光地化されていな|主要動線から外れ|人の気配が薄れ|派手に演出せず|派手な装飾はなかっ/,
    label: "非観光動線・静謐観察",
  },
  {
    kind: "quiet_living_tradition",
    pattern: /質素|地味|厳かな雰囲気|苔と巨岩|山そのものへ入る/,
    label: "質素・自然持続感覚",
  },
];

/**
 * 博物館・資料館（museum_archive）を4象限から別枠除外するかどうかを判定する。
 * 屋外の世界遺産遺構（原爆ドーム: kind "memorial"）は4象限の「観光・世界遺産表層」に属するため除外しない。
 */
export function isSurfaceMuseumArchive(
  spot: ReviewAtlasSpot,
  nonStratumReason: NonStratumReason,
): boolean {
  if (nonStratumReason !== "museum_archive") return false;
  // 記念館・祈念館・資料館・博物館は学術展示/アーカイブとして別枠維持
  if (
    spot.kind === "museum" ||
    /博物館|資料館|記念館|祈念館|展示館|歴史館|体験学習館/.test(spot.name) ||
    /博物館|資料館|記念館|祈念館/.test(spot.kind)
  ) {
    return true;
  }
  // `kind === "memorial"` で名称に「館」を含まない屋外モニュメント（例: 原爆ドーム）は表層動態の対象とする
  return false;
}

const TRANSIT_UTILITY_KINDS = new Set([
  "station",
  "hotel",
  "restaurant",
  "bar",
  "cafe",
  "rest_house",
  "commercial_district",
  "橋・交通インフラ",
]);

function matchesSignalRules(
  obsClaims: readonly Claim[],
): { kind: SurfaceHorizonKind; matchedSignals: string[] } | undefined {
  if (obsClaims.length === 0) return undefined;
  const scoreMap = new Map<SurfaceHorizonKind, { score: number; labels: string[] }>([
    ["urban_regeneration_experiment", { score: 0, labels: [] }],
    ["tourism_world_heritage", { score: 0, labels: [] }],
    ["quiet_living_tradition", { score: 0, labels: [] }],
  ]);

  for (const claim of obsClaims) {
    for (const rule of SURFACE_HORIZON_SIGNAL_RULES) {
      if (rule.pattern.test(claim.statement)) {
        const entry = scoreMap.get(rule.kind);
        if (entry) {
          entry.score += 1;
          if (!entry.labels.includes(rule.label)) {
            entry.labels.push(rule.label);
          }
        }
      }
    }
  }

  // 優先順: 出現数最多（同点時は明示的な再生・静謐観察を優先）
  const ordered = [
    "urban_regeneration_experiment",
    "quiet_living_tradition",
    "tourism_world_heritage",
  ] as const;

  let bestKind: SurfaceHorizonKind | undefined;
  let bestScore = 0;
  let bestLabels: string[] = [];

  for (const kind of ordered) {
    const entry = scoreMap.get(kind)!;
    if (entry.score > bestScore) {
      bestScore = entry.score;
      bestKind = kind;
      bestLabels = entry.labels;
    }
  }

  return bestKind ? { kind: bestKind, matchedSignals: bestLabels } : undefined;
}

const ABANDONED_SANCTUARY_RUIN_PATTERN = /(?:寺院跡|僧坊跡|伽藍跡|本坊跡|中宮跡)/;

/**
 * 1スポットの「表層動態 (Surface Horizon)」を解決する。
 */
export function resolveSpotSurfaceHorizon(
  spot: ReviewAtlasSpot,
  context?: StratumResolutionContext,
): SurfaceHorizonResolution {
  const profile = resolveSpotStratigraphyProfile(spot);
  const nonStratumReason = resolveNonStratumReason(spot, profile);
  const observationClaims = getSpotFieldObservationClaims(spot, context);

  // 1. 博物館・資料館は4象限に混ぜず別枠（museum_archive）として維持（取扱A）
  if (isSurfaceMuseumArchive(spot, nonStratumReason)) {
    return {
      status: "excluded",
      exclusionReason: "museum_archive",
      summary: "現代の学術展示・歴史アーカイブ施設（4象限「表層動態」とは別枠で記録）",
      observationClaims,
      nonStratumReason,
    };
  }

  // 2. 宣言的キュレーション辞書に完全一致する場合
  const curated = SPOT_PROFILE_BY_ID.get(spot.id) ?? SPOT_PROFILE_BY_NAME.get(spot.name);
  if (curated) {
    const sigMatch = matchesSignalRules(observationClaims);
    return {
      status: "resolved",
      kind: curated.kind,
      basis: "curated_profile",
      summary: curated.summary,
      observationClaims,
      matchedSignals: sigMatch?.matchedSignals ?? [],
      nonStratumReason,
    };
  }

  // 3. 構想先行型（性格C・現代新造宗教景観）は「構想先行・現代新造相」
  if (
    nonStratumReason === "modern_conception_religious" ||
    profile?.formationModel === "conception_driven"
  ) {
    return {
      status: "resolved",
      kind: "conception_modern_creation",
      basis: "formation_model",
      summary: "近現代の宗教的構想に基づき設計・配置された現代新造景観。",
      observationClaims,
      matchedSignals: ["構想先行型プロファイル"],
      nonStratumReason,
    };
  }

  // 4. 純粋な移動・飲食インフラや広域地域コンテキスト（キュレーション対象外）は除外
  if (
    TRANSIT_UTILITY_KINDS.has(spot.kind) ||
    nonStratumReason === "modern_infrastructure"
  ) {
    return {
      status: "excluded",
      exclusionReason: "transit_utility",
      summary: "旅程上の交通・宿泊・飲食等のインフラ施設",
      observationClaims,
      nonStratumReason,
    };
  }

  if (nonStratumReason === "area_context") {
    return {
      status: "excluded",
      exclusionReason: "unobserved",
      summary: "広域地域コンテキスト（個別の町並み・拠点単位で表層動態を表示します）",
      observationClaims,
      nonStratumReason,
    };
  }

  // 5. field_observation Claim 内の現代観察語彙による自動解決
  const signalMatch = matchesSignalRules(observationClaims);
  if (signalMatch) {
    const meta = SURFACE_HORIZON_META[signalMatch.kind];
    return {
      status: "resolved",
      kind: signalMatch.kind,
      basis: "field_observation",
      summary: observationClaims[0]?.statement ?? meta.subtitle,
      observationClaims,
      matchedSignals: signalMatch.matchedSignals,
      nonStratumReason,
    };
  }

  // 6. その他・現地訪問記録または一般寺社で観光客集中記載がない地点
  if (observationClaims.length > 0) {
    return {
      status: "resolved",
      kind: "quiet_living_tradition",
      basis: "heritage_default",
      summary:
        observationClaims[0]?.statement ?? SURFACE_HORIZON_META.quiet_living_tradition.subtitle,
      observationClaims,
      matchedSignals: ["現地訪問観察あり（過密観光記載なし）"],
      nonStratumReason,
    };
  }

  // 6b. 現地訪問済みの現役社寺（廃絶遺構を除く）で field_observation 未分割の地点
  const category = resolveSiteCategory(spot);
  if (
    spot.mapRole === "visited-place" &&
    (category === "shrine" || category === "temple") &&
    !ABANDONED_SANCTUARY_RUIN_PATTERN.test(`${spot.name} ${spot.kind}`)
  ) {
    return {
      status: "resolved",
      kind: "quiet_living_tradition",
      basis: "heritage_default",
      summary:
        "現地訪問で確認された現役の社寺空間。静謐な地域鎮守・信仰の場として現代まで維持されている（※詳細な観光動態観察は今後拡充対象）。",
      observationClaims: [],
      matchedSignals: ["現地訪問済みの現役社寺（現在も鎮座・維持）"],
      nonStratumReason,
    };
  }

  return {
    status: "excluded",
    exclusionReason: "unobserved",
    summary: "現代の地表面に関する現地観察（field_observation）が未登録です",
    observationClaims: [],
    nonStratumReason,
  };
}

export type SurfaceHorizonSpotEntry = {
  spot: ReviewAtlasSpot;
  resolution: Extract<SurfaceHorizonResolution, { status: "resolved" }>;
};

export type SurfaceHorizonResolvedPair = {
  pair: SurfaceContrastPair;
  leftSpot?: ReviewAtlasSpot;
  rightSpot?: ReviewAtlasSpot;
  leftResolution?: SurfaceHorizonResolution;
  rightResolution?: SurfaceHorizonResolution;
};

export type SurfaceHorizonIndex = {
  bySpotId: ReadonlyMap<string, SurfaceHorizonResolution>;
  byKind: ReadonlyMap<SurfaceHorizonKind, readonly SurfaceHorizonSpotEntry[]>;
  museumArchiveSpots: readonly ReviewAtlasSpot[];
  contrastPairs: readonly SurfaceHorizonResolvedPair[];
  resolvedCount: number;
};

/**
 * 全スポット・全対比ペアの表層動態を $O(N)$ で事前実体化し、UIから $O(1)$ で参照可能にする。
 */
export function buildSurfaceHorizonIndex(
  spots: readonly ReviewAtlasSpot[],
  context?: StratumResolutionContext,
): SurfaceHorizonIndex {
  const bySpotId = new Map<string, SurfaceHorizonResolution>();
  const byKind = new Map<SurfaceHorizonKind, SurfaceHorizonSpotEntry[]>(
    SURFACE_HORIZON_ORDER.map((kind) => [kind, []]),
  );
  const museumArchiveSpots: ReviewAtlasSpot[] = [];
  const spotByName = new Map<string, ReviewAtlasSpot>();
  let resolvedCount = 0;

  for (const spot of spots) {
    if (!spotByName.has(spot.name)) {
      spotByName.set(spot.name, spot);
    }
    const res = resolveSpotSurfaceHorizon(spot, context);
    bySpotId.set(spot.id, res);
    if (res.status === "resolved") {
      resolvedCount += 1;
      byKind.get(res.kind)?.push({ spot, resolution: res });
    } else if (res.exclusionReason === "museum_archive") {
      museumArchiveSpots.push(spot);
    }
  }

  for (const [, list] of byKind) {
    list.sort((a, b) => {
      const obsDiff = b.resolution.observationClaims.length - a.resolution.observationClaims.length;
      if (obsDiff !== 0) return obsDiff;
      return a.spot.name.localeCompare(b.spot.name, "ja");
    });
  }

  const contrastPairs: SurfaceHorizonResolvedPair[] = SURFACE_CONTRAST_PAIRS.map((pair) => {
    const leftSpot = spotByName.get(pair.leftSpotName);
    const rightSpot = spotByName.get(pair.rightSpotName);
    return {
      pair,
      leftSpot,
      rightSpot,
      leftResolution: leftSpot ? bySpotId.get(leftSpot.id) : undefined,
      rightResolution: rightSpot ? bySpotId.get(rightSpot.id) : undefined,
    };
  });

  return {
    bySpotId,
    byKind,
    museumArchiveSpots,
    contrastPairs,
    resolvedCount,
  };
}
