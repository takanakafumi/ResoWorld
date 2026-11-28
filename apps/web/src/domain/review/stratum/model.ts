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

export type SpotStratumLayerDetail = {
  layer: StratumLayer;
  matched: boolean;
  basis?: StratumMatchBasis;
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
};

/**
 * 地層充足数と観察Claim件数から、直感的かつ矛盾のない深度ラベルを生成する。
 * 単層（1層）を「1層累重」と誤表記しないための単一SSOT。
 */
export function formatStratumDepthSummary(
  layerCount: number,
  claimCount?: number,
): string {
  if (layerCount <= 0) return "根拠未登録";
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
    subtitle: "巨石（磐座）・神体山・沖合孤島・海浜の自然祭祀景観",
    description:
      "社殿建築を持たず、巨石・霊山・孤島・海浜そのものを神聖領域として感得した原初の信仰景観。後世の神社祭祀の基底に眠る最古の地層です。",
    keyConcepts: ["巨石信仰（磐座）", "神体山", "島嶼祭祀", "アニミズム", "海浜清め"],
    associatedTopicIds: ["religion-concepts"],
    targetSpotKinds: ["遺跡", "遺跡・古墳", "遺跡・歴史公園", "神社"],
  },
  {
    id: "stratum-ancient-state-ritual",
    order: 2,
    code: "ancient-state" as const,
    eraName: "古墳〜飛鳥・奈良",
    title: "古代国家形成・氏族神祇層",
    subtitle: "ヤマト王権の拡大、海人族・有力氏族の掌握と首長祭祀・古代防衛網の成立",
    description:
      "ヤマト王権の列島統合と対外交通の掌握に伴い、玄界灘の海人族（宗像・阿曇等）や各地の有力氏族の首長祭祀（古墳・神祇）が編成され、白村江後の古代国家防衛網（水城・古代山城）とともに制度化された地層です。",
    keyConcepts: ["ヤマト王権形成", "古墳・首長祭祀", "海人族・有力氏族神祇", "沖ノ島国家祭祀", "古代国家防衛網（古代山城）"],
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
