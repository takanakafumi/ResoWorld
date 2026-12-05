import {
  SACRED_SITE_STRATIGRAPHY_PROFILES,
  resolveSpotStratigraphyProfile,
} from "@/domain/knowledge/stratigraphy-profiles";
import { resolveSiteCategory } from "@/domain/ontology/site-category";
import {
  CHRONOLOGICAL_STRATA,
  isTierCReferenceGrounding,
  type SpotStratumMembership,
  type StratumCode,
  type StratumLayer,
} from "./stratum-types";
import type { ReviewAtlasSpot } from "./types";

/**
 * 時代地層パターン一覧の 2 トラック分類（ADR-0032）
 * - sanctuary: 聖域（神社・寺院・自然祭祀聖域）— 多層・飛び石・単層の比較対象
 * - baseline: 地域の考古・歴史基盤（古墳・弥生遺跡・古代山城・城跡・旧宅・史跡）— 古墳等が「古層単独型」に混在して見えにくくなるのを防ぐ
 */
export type StratumPatternTrack = "sanctuary" | "baseline";

export function classifyStratumTrack(spot: ReviewAtlasSpot): StratumPatternTrack {
  const category = resolveSiteCategory(spot);
  if (category === "shrine" || category === "temple" || category === "natural_landmark") {
    return "sanctuary";
  }
  return "baseline";
}

/**
 * 重層パターン分類ルール（宣言的データ）
 * 地点ごとの分岐は書かず、「満たした地層の並び方」だけで分類する。先頭から順に評価し、最初に合致したルールを採用する。
 * - minCount / maxCount: 満たした地層の数
 * - contiguity: 満たした地層が隣り合っているか（"any" は問わない）
 * - onlyLayerCodes: 指定した場合、満たした地層がすべてこの集合に含まれること
 */
export type StratumPatternRule = {
  id: string;
  label: string;
  /** 読み取りの手がかり（断定を避けた示唆）。ユーザーの気づきの入口として表示する */
  insight: string;
  minCount: number;
  maxCount: number;
  contiguity: "any" | "contiguous" | "gapped";
  onlyLayerCodes?: readonly StratumCode[];
};

export const STRATUM_PATTERN_RULES: readonly StratumPatternRule[] = [
  {
    id: "full-column",
    label: "全層貫通型",
    insight: "先史から近世・近代まで、すべての時代の層が登録されている聖地",
    minCount: CHRONOLOGICAL_STRATA.length,
    maxCount: CHRONOLOGICAL_STRATA.length,
    contiguity: "any",
  },
  {
    id: "continuous",
    label: "連続積層型",
    insight: "隣り合う時代の層が途切れずに積み重なっている地点",
    minCount: 2,
    maxCount: CHRONOLOGICAL_STRATA.length - 1,
    contiguity: "contiguous",
  },
  {
    id: "gapped",
    label: "飛び石型",
    insight:
      "間の時代の層が空いている地点。時代を飛んで再び聖地化された可能性があるが、記録が未登録なだけの場合もある",
    minCount: 2,
    maxCount: CHRONOLOGICAL_STRATA.length - 1,
    contiguity: "gapped",
  },
  {
    id: "ancient-only",
    label: "古層単独型",
    insight: "原初・古代の層だけが登録されている地点。後世の層が未登録（保存された、または未調査）",
    minCount: 1,
    maxCount: 1,
    contiguity: "any",
    onlyLayerCodes: ["animism", "ancient-state"],
  },
  {
    id: "ritsuryo-only",
    label: "律令期単独型",
    insight: "律令神祇・式内社の層だけが登録されている地点",
    minCount: 1,
    maxCount: 1,
    contiguity: "any",
    onlyLayerCodes: ["ritsuryo"],
  },
  {
    id: "later-only",
    label: "後世単独型",
    insight:
      "中世〜近世・近代の層を中心に形成されている地点。古い層が未確認、または近世都市・開港期以降に成立した拠点を含む",
    minCount: 1,
    maxCount: 1,
    contiguity: "any",
    onlyLayerCodes: ["syncretism", "modern-reconstruction"],
  },
];

/** 聖域複合体として並べる条件（宣言的定数） */
export const SANCTUARY_COMPLEX_MIN_SPOTS = 2;
/** 複合体の中で最も層の多い地点（里宮的な中核）がこの層数以上であること */
export const SANCTUARY_COMPLEX_MIN_ANCHOR_DEPTH = 3;

export type StratumPatternSpot = {
  spot: ReviewAtlasSpot;
  membership: SpotStratumMembership;
};

export type StratumPatternGroup = {
  rule: StratumPatternRule;
  members: readonly StratumPatternSpot[];
  /** 地層ごと（CHRONOLOGICAL_STRATA 順）の充足地点数。パターンの「形」の可視化に使う */
  layerHitCounts: readonly number[];
};

export type SanctuaryComplex = {
  profileId: string;
  title: string;
  members: readonly StratumPatternSpot[];
};

export type StratumTierCReferenceSpot = {
  spot: ReviewAtlasSpot;
  membership: SpotStratumMembership;
  matchedToken: string;
  evidenceQuote: string;
  sourceTitle?: string;
};

export type StratumTierCReferenceGroup = {
  stratumCode: "animism" | "ancient-state";
  layerOrder: number;
  label: string;
  insight: string;
  /** 重みC単独（層数カウント外）として分離された地点一覧 */
  members: readonly StratumTierCReferenceSpot[];
  /** 同層が重みA/Bで成立済みかつ重みC要素も併存する地点数 */
  coOccurringCount: number;
};

export type StratumPatternProjection = {
  totalSpots: number;
  groups: readonly StratumPatternGroup[];
  sanctuaryTotalSpots: number;
  sanctuaryGroups: readonly StratumPatternGroup[];
  baselineTotalSpots: number;
  baselineGroups: readonly StratumPatternGroup[];
  complexes: readonly SanctuaryComplex[];
  tierCReferenceGroups: readonly StratumTierCReferenceGroup[];
};

const TIER_C_GROUP_DEFINITIONS: ReadonlyArray<{
  stratumCode: "animism" | "ancient-state";
  layerOrder: number;
  label: string;
  insight: string;
}> = [
  {
    stratumCode: "animism",
    layerOrder: 1,
    label: "L1 自然信仰・民俗要素（重みC・層数外）",
    insight:
      "お潮井・綾杉・御神木・注連縄巨岩・霊石（帆柱石・鏡石・刻線の石等）など自然信仰要素はあるが、先史考古物証・8世紀以前古典文献とは区分し時代軸では層数外に置いた地点（直交軸「祈り層 P1」では結晶として可視化）",
  },
  {
    stratumCode: "ancient-state",
    layerOrder: 2,
    label: "L2 後世社伝・祭神伝承（重みC・層数外）",
    insight:
      "神功皇后・応神天皇などの後世社伝や現行祭神名列挙はあるが、古墳・古代遺構や8世紀以前文献の裏付けが未確認の地点",
  },
];

export function classifyStratumPattern(
  strata: readonly StratumLayer[],
): StratumPatternRule | undefined {
  const count = strata.length;
  if (count === 0) return undefined;
  const orders = strata.map((layer) => layer.order);
  const isContiguous = Math.max(...orders) - Math.min(...orders) + 1 === count;
  return STRATUM_PATTERN_RULES.find((rule) => {
    if (count < rule.minCount || count > rule.maxCount) return false;
    if (rule.contiguity !== "any" && (rule.contiguity === "contiguous") !== isContiguous) {
      return false;
    }
    if (rule.onlyLayerCodes && !strata.every((layer) => rule.onlyLayerCodes!.includes(layer.code))) {
      return false;
    }
    return true;
  });
}

const compareMembers = (a: StratumPatternSpot, b: StratumPatternSpot) =>
  b.membership.strataCount - a.membership.strataCount ||
  (b.spot.claimIds?.length ?? 0) - (a.spot.claimIds?.length ?? 0) ||
  a.spot.name.localeCompare(b.spot.name, "ja");

const compareTierCMembers = (a: StratumTierCReferenceSpot, b: StratumTierCReferenceSpot) =>
  b.membership.strataCount - a.membership.strataCount ||
  (b.spot.claimIds?.length ?? 0) - (a.spot.claimIds?.length ?? 0) ||
  a.spot.name.localeCompare(b.spot.name, "ja");

function materializePatternGroups(
  membersByRuleId: ReadonlyMap<string, StratumPatternSpot[]>,
): StratumPatternGroup[] {
  const groups: StratumPatternGroup[] = [];
  for (const rule of STRATUM_PATTERN_RULES) {
    const members = [...(membersByRuleId.get(rule.id) ?? [])].sort(compareMembers);
    if (members.length === 0) continue;
    groups.push({
      rule,
      members,
      layerHitCounts: CHRONOLOGICAL_STRATA.map(
        (layer) =>
          members.filter((m) => m.membership.strata.some((s) => s.id === layer.id)).length,
      ),
    });
  }
  return groups;
}

/**
 * 全地点の地層所属から「重層パターン（聖域 / 考古・歴史基盤の2トラック）」「聖域複合体の分業」「重みC参考要素の比較一覧」を一括で事前実体化する。
 * UI は結果を描画するだけにして、レンダリング経路で全地点を走査しない（ADR-0021 / ADR-0032）。
 * memberships は地層フィルタで絞らない全層分を渡すこと（パターンは構造全体の性質のため）。
 */
export function buildStratumPatternProjection(
  spots: readonly ReviewAtlasSpot[],
  memberships: ReadonlyMap<string, SpotStratumMembership>,
): StratumPatternProjection {
  const membersByRuleId = new Map<string, StratumPatternSpot[]>();
  const sanctuaryByRuleId = new Map<string, StratumPatternSpot[]>();
  const baselineByRuleId = new Map<string, StratumPatternSpot[]>();
  const spotsByProfileId = new Map<string, StratumPatternSpot[]>();
  const tierCMembersByCode = new Map<"animism" | "ancient-state", StratumTierCReferenceSpot[]>([
    ["animism", []],
    ["ancient-state", []],
  ]);
  const tierCCoOccurringByCode = new Map<"animism" | "ancient-state", number>([
    ["animism", 0],
    ["ancient-state", 0],
  ]);
  let totalSpots = 0;
  let sanctuaryTotalSpots = 0;
  let baselineTotalSpots = 0;

  for (const spot of spots) {
    const membership = memberships.get(spot.id);
    if (!membership) continue;
    const entry: StratumPatternSpot = { spot, membership };

    const rule = classifyStratumPattern(membership.strata);
    if (rule) {
      totalSpots += 1;
      const list = membersByRuleId.get(rule.id) ?? [];
      list.push(entry);
      membersByRuleId.set(rule.id, list);

      const track = classifyStratumTrack(spot);
      if (track === "sanctuary") {
        sanctuaryTotalSpots += 1;
        const sList = sanctuaryByRuleId.get(rule.id) ?? [];
        sList.push(entry);
        sanctuaryByRuleId.set(rule.id, sList);
      } else {
        baselineTotalSpots += 1;
        const bList = baselineByRuleId.get(rule.id) ?? [];
        bList.push(entry);
        baselineByRuleId.set(rule.id, bList);
      }
    }

    const profile = resolveSpotStratigraphyProfile(spot);
    if (profile) {
      const list = spotsByProfileId.get(profile.id) ?? [];
      list.push(entry);
      spotsByProfileId.set(profile.id, list);
    }

    for (const detail of membership.details ?? []) {
      const code = detail.layer.code;
      if (code !== "animism" && code !== "ancient-state") continue;
      if (!detail.referenceBasis) continue;
      if (detail.matched) {
        tierCCoOccurringByCode.set(code, (tierCCoOccurringByCode.get(code) ?? 0) + 1);
      } else if (isTierCReferenceGrounding(detail.groundingTier)) {
        tierCMembersByCode.get(code)!.push({
          spot,
          membership,
          matchedToken: detail.referenceBasis.matchedToken,
          evidenceQuote: detail.referenceBasis.evidenceQuote,
          sourceTitle: detail.referenceBasis.sourceTitle,
        });
      }
    }
  }

  const groups = materializePatternGroups(membersByRuleId);
  const sanctuaryGroups = materializePatternGroups(sanctuaryByRuleId);
  const baselineGroups = materializePatternGroups(baselineByRuleId);

  const complexes: SanctuaryComplex[] = [];
  for (const profile of SACRED_SITE_STRATIGRAPHY_PROFILES) {
    const members = [...(spotsByProfileId.get(profile.id) ?? [])].sort(compareMembers);
    if (members.length < SANCTUARY_COMPLEX_MIN_SPOTS) continue;
    if (members[0].membership.strataCount < SANCTUARY_COMPLEX_MIN_ANCHOR_DEPTH) continue;
    complexes.push({ profileId: profile.id, title: profile.title, members });
  }

  const tierCReferenceGroups: StratumTierCReferenceGroup[] = [];
  for (const def of TIER_C_GROUP_DEFINITIONS) {
    const members = [...(tierCMembersByCode.get(def.stratumCode) ?? [])].sort(compareTierCMembers);
    const coOccurringCount = tierCCoOccurringByCode.get(def.stratumCode) ?? 0;
    if (members.length === 0 && coOccurringCount === 0) continue;
    tierCReferenceGroups.push({
      stratumCode: def.stratumCode,
      layerOrder: def.layerOrder,
      label: def.label,
      insight: def.insight,
      members,
      coOccurringCount,
    });
  }

  return {
    totalSpots,
    groups,
    sanctuaryTotalSpots,
    sanctuaryGroups,
    baselineTotalSpots,
    baselineGroups,
    complexes,
    tierCReferenceGroups,
  };
}
