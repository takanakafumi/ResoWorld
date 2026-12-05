import type { Claim } from "../../knowledge/schema";
import type { ReviewAtlasConnection, ReviewAtlasSpot } from "../types";

export type StratumCode =
  | "animism"
  | "ancient-state"
  | "ritsuryo"
  | "syncretism"
  | "modern-reconstruction";

export type StratumLayer = {
  id: string;
  order: number;
  code: StratumCode;
  eraName: string;
  title: string;
  subtitle: string;
  description: string;
  keyConcepts: readonly string[];
  associatedTopicIds: readonly string[];
  targetSpotKinds: readonly string[];
  spotMatchers: (spot: ReviewAtlasSpot, context?: StratumResolutionContext) => boolean;
};

export type StratumResolutionContext = {
  connections?: readonly ReviewAtlasConnection[];
  topicIdsBySpotId?: Map<string, Set<string>>;
  claimsById?: ReadonlyMap<string, Claim>;
};

export type StratumMatchBasisKind =
  | "claim_observation" // 📖 旅行記の観察・記録Claim（一次根拠）
  | "historical_source" // 📜 聖地プロファイル・由緒史料（二次根拠）
  | "spot_kind" // ⛩️ 遺構・施設種別（形態根拠）
  | "topic_link" // 🏷️ 探索トピック（概念連動）
  | "known_tradition"; // 🏛️ 代表社・公知由緒・地名アーキタイプ

export type StratumMatchBasis = {
  kind: StratumMatchBasisKind;
  matchedToken: string;
  evidenceQuote: string;
  claimId?: string;
  sourceTitle?: string;
};

export type StratumClaimEvidence = {
  claimId: string;
  statement: string;
  historicalTimeLabel?: string;
  matchedToken?: string;
};

export type StratumGroundingTier =
  | "A_ARCHAEOLOGICAL"
  | "B_ANCIENT_TEXTUAL"
  | "C_FOLK_NATURE_TRADITION"
  | "C_LATER_LEGEND_TRADITION";

export const STRATUM_GROUNDING_TIER_META: Readonly<
  Record<
    StratumGroundingTier,
    {
      code: StratumGroundingTier;
      shortLabel: string;
      badgeLabel: string;
      countsTowardLayerTotal: boolean;
      description: string;
    }
  >
> = {
  A_ARCHAEOLOGICAL: {
    code: "A_ARCHAEOLOGICAL",
    shortLabel: "重みA: 考古・遺構",
    badgeLabel: "重みA · 考古/遺構",
    countsTowardLayerTotal: true,
    description:
      "先史〜古代の考古遺構・出土品（弥生遺跡・古墳・古代山城・倉庫群）、または磐座・神体山・孤島など物理的な祭祀場が確認できる根拠。",
  },
  B_ANCIENT_TEXTUAL: {
    code: "B_ANCIENT_TEXTUAL",
    shortLabel: "重みB: 8世紀以前古典文献",
    badgeLabel: "重みB · 記紀/風土記",
    countsTowardLayerTotal: true,
    description:
      "8世紀以前の基礎文献（古事記・日本書紀・古代風土記・万葉集・続日本紀）に明記された根拠。中近世の聖樹・注連縄巨岩・お潮井等の自然信仰は重みC参考枠および直交軸「祈り層 P1（自然・依代）」で評価します。",
  },
  C_FOLK_NATURE_TRADITION: {
    code: "C_FOLK_NATURE_TRADITION",
    shortLabel: "重みC: 民俗・自然祭祀参考",
    badgeLabel: "重みC · 民俗/後世伝承（層数外）",
    countsTowardLayerTotal: false,
    description:
      "お潮井・綾杉・御神木/巨樹・注連縄巨岩・霊石（帆柱石・鏡石・刻線の石等）など自然信仰や民俗習俗は確認できるが、先史考古物証や8世紀以前文献には遡れない参考要素。時代地層の層数カウントからは分離し、直交軸「祈り層 P1」へ接続して記録します。",
  },
  C_LATER_LEGEND_TRADITION: {
    code: "C_LATER_LEGEND_TRADITION",
    shortLabel: "重みC: 後世社伝・祭神伝承（参考）",
    badgeLabel: "重みC · 後世社伝/祭神伝承（層数外）",
    countsTowardLayerTotal: false,
    description:
      "神功皇后・応神天皇等の後世社伝や現行の祭神名列挙は確認できるが、古墳・古代遺構（重みA）や8世紀以前の基礎文献（重みB）による同時代裏付けが未確認の参考要素。時代地層の層数カウントからは分離して記録します。",
  },
};

export function isTierCReferenceGrounding(tier?: StratumGroundingTier): boolean {
  return tier === "C_FOLK_NATURE_TRADITION" || tier === "C_LATER_LEGEND_TRADITION";
}

export type SpotStratumLayerDetail = {
  layer: StratumLayer;
  matched: boolean;
  basis?: StratumMatchBasis;
  /** L1/L2（古層）の根拠重み（A: 考古・遺構 / B: 8世紀古典文献 / C: 民俗・自然祭祀・後世社伝［層数外］） */
  groundingTier?: StratumGroundingTier;
  /** 層数カウント外の民俗・後世社伝（重みC）が観察される場合の参考根拠 */
  referenceBasis?: StratumMatchBasis;
  /** この地層に一致または時期整合する観察Claim一覧（層内の時間的厚み可視化用） */
  layerClaims?: readonly StratumClaimEvidence[];
};

export type SpotStratumDetailReport = {
  spotId: string;
  spotName: string;
  details: readonly SpotStratumLayerDetail[]; // 表層（L5）から基底（L1）の順
  matchedCount: number;
  matchedLayers: readonly StratumLayer[];
  isMultiLayered: boolean;
  /** 層数カウント外の重みC参考要素（L1民俗自然・L2後世社伝）が1つ以上確認されているか */
  hasTierCReference: boolean;
};

/**
 * 地層充足数と観察Claim件数から、直感的かつ矛盾のない深度ラベルを生成する。
 * 単層（1層）を「1層累重」と誤表記しないための単一SSOT。
 */
export function formatStratumDepthSummary(
  layerCount: number,
  claimCount?: number,
  hasTierCReference?: boolean,
): string {
  if (layerCount <= 0) {
    return hasTierCReference ? "参考要素あり（層数外）" : "根拠未登録";
  }
  if (layerCount >= BASE_STRATA_DEFINITIONS.length) return "5層フル累重";
  if (layerCount >= 2) return `${layerCount}層累重`;
  return claimCount && claimCount >= 2 ? `単層 · 記録${claimCount}件` : "単層";
}

export function buildClaimsByIdMap(
  claims: readonly Claim[] | undefined,
): ReadonlyMap<string, Claim> {
  const map = new Map<string, Claim>();
  if (!claims) return map;
  for (const claim of claims) {
    map.set(claim.id, claim);
  }
  return map;
}

export type SpotStratumMembership = {
  spotId: string;
  strata: readonly StratumLayer[];
  strataCount: number;
  isMultiLayered: boolean;
  details?: readonly SpotStratumLayerDetail[];
};

export const BASE_STRATA_DEFINITIONS = [
  {
    id: "stratum-nature-animism",
    order: 1,
    code: "animism" as const,
    eraName: "先史・縄文〜弥生",
    title: "原初自然崇拝・アニミズム層",
    subtitle: "考古・磐座/神体山（重みA）および8世紀以前古典文献の自然神信仰（重みB）",
    description:
      "先史〜弥生の考古物証や磐座・神体山・孤島（重みA）、および記紀・古代風土記・万葉集に明記された自然神・境界祭祀（重みB）を時代軸の基底層として判定します。お潮井・綾杉・御神木・注連縄巨岩・霊石等は重みC参考枠（層数外）とし、直交軸「祈り層 P1」で厚みを可視化します。",
    keyConcepts: ["考古・弥生遺構", "磐座・神体山", "記紀・風土記・万葉", "境界・海神祭祀", "自然依代（祈り層P1）"],
    associatedTopicIds: ["religion-concepts"],
    targetSpotKinds: ["遺跡", "遺跡・古墳", "遺跡・歴史公園", "神社"],
  },
  {
    id: "stratum-ancient-state-ritual",
    order: 2,
    code: "ancient-state" as const,
    eraName: "古墳〜飛鳥・奈良",
    title: "古代国家形成・氏族神祇層",
    subtitle: "古墳・古代山城・倉庫群（重みA）および記紀・古代風土記・万葉集・続日本紀（重みB）の古代王権・海人層",
    description:
      "前方後円墳・古代山城・大型倉庫群・威信財（重みA）、および8世紀以前の基礎文献に明記された古代国家祭祀・海人拠点（重みB）を判定します。後世社伝のみの神功皇后伝承や現行祭神名列挙は重みC（層数外・参考）として分離記録します。",
    keyConcepts: ["古墳・首長墓", "古代山城・那津官家", "記紀・古代風土記", "万葉集・続日本紀", "後世社伝（別枠）"],
    associatedTopicIds: ["religion-history", "marine-deities-preset"],
    targetSpotKinds: ["神社", "大社", "神宮", "遺跡・古墳"],
  },
  {
    id: "stratum-ritsuryo-shinto-network",
    order: 3,
    code: "ritsuryo" as const,
    eraName: "平安初期・延喜式",
    title: "律令神祇・式内社・一宮制度層",
    subtitle: "延喜式神名帳と諸国一宮制による官社ネットワークの確立",
    description:
      "律令国家による神祇官体制の整備に伴い、延喜式神名帳への登載（官社・式内社）や諸国一宮制度を通じて、列島各地の有力神社が公的秩序の中に組み込まれた地層です。",
    keyConcepts: ["延喜式神名帳", "式内名神大社", "諸国一宮", "国司祭祀", "官社制度"],
    associatedTopicIds: ["shikinaisha-network-preset", "ichinomiya-western-preset"],
    targetSpotKinds: ["神社", "大社", "神宮"],
  },
  {
    id: "stratum-syncretism-shugendo",
    order: 4,
    code: "syncretism" as const,
    eraName: "平安末〜中世・戦国",
    title: "中世神仏習合・武家祈祷・地域共同体層",
    subtitle: "本地垂迹説・武士の戦勝祈願と罪障消滅・中世山城要害・村落宮座の重層",
    description:
      "仏教の普及と本地垂迹説の定着に伴い、武士団が殺生の罪障消滅と戦勝祈願のために寺社を庇護。さらに天険の要害（霊山・山城）と神仏信仰、村落共同体（宮座）の自治祭祀が一体となって重層した中世社会の信仰景観です。",
    keyConcepts: ["神宮寺・本地垂迹説", "武家祈祷・八幡大菩薩", "修験道・山岳密教", "中世山城・山岳要害", "村落共同体・宮座"],
    associatedTopicIds: ["religion-syncretism"],
    targetSpotKinds: ["寺院", "神社", "史跡", "城跡", "山城"],
  },
  {
    id: "stratum-early-modern-reconstruction",
    order: 5,
    code: "modern-reconstruction" as const,
    eraName: "近世〜近代",
    title: "近世藩政・近代神社再編層",
    subtitle: "大名庇護・城下町鎮守・明治神仏分離・近代社格の展開",
    description:
      "近世大名（毛利氏・黒田氏等）による社殿修造・城下町鎮守の整備と、明治維新時の神仏分離令・国家神道・近代社格制度（官国幣社・勅祭社・護国神社）によって形作られた近現代の表層景観です。",
    keyConcepts: ["藩主庇護・社殿再建", "近世城下町鎮守", "明治神仏分離", "官幣社・国幣社・勅祭社", "現代参詣・観光景観"],
    associatedTopicIds: ["hagi-domain-politics", "ishin-figures-network"],
    targetSpotKinds: ["神社", "史跡", "城跡"],
  },
] as const;
