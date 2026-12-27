import { z } from "zod";
import type { SiteCategory } from "../../ontology/site-category";

export const DevotionLayerCodeSchema = z.enum([
  "nature_vessel",
  "folk_ritual",
  "lord_sect",
  "state_public",
  "narrative_memory",
]);

export type DevotionLayerCode = z.infer<typeof DevotionLayerCodeSchema>;

/**
 * STRATUM モードにおける垂直軸の切り替え識別子（ADR-0032）
 * - era: 時代層 (L1 先史〜L5 近現代) — 「いつから物証・史料があるか」
 * - devotion: 祈り層 (P1 自然・依代〜P5 物語・記憶) — 「どのような質の祈りが何種類結晶しているか」
 */
export type StratumAxis = "era" | "devotion";

export type DevotionLayerDefinition = {
  id: string;
  order: number;
  code: DevotionLayerCode;
  icon: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  keyConcepts: readonly string[];
};

export const DEVOTION_LAYERS: readonly DevotionLayerDefinition[] = [
  {
    id: "devotion-nature-vessel",
    order: 1,
    code: "nature_vessel",
    icon: "🌿",
    shortLabel: "自然・依代",
    title: "自然・依代相",
    subtitle: "磐座・神体山・孤島・御神木（綾杉/飛梅/大楠）・お潮井・霊石・霊泉など自然物への祈り",
    description:
      "先史に遡るか否かを問わず、巨岩・神体山・孤島・禁足地・御神木・お潮井の砂・霊石・霊泉など、土地の自然物そのものを依代（よりしろ）として向かい合う祈りの相です。",
    keyConcepts: ["磐座・神体山", "絶海の孤島・禁足地", "綾杉・飛梅・御神木", "お潮井・霊泉", "霊石・子安の石"],
  },
  {
    id: "devotion-folk-ritual",
    order: 2,
    code: "folk_ritual",
    icon: "🎭",
    shortLabel: "暮らし・民俗",
    title: "暮らし・民俗祭祀相",
    subtitle: "みあれ祭・放生会・管絃祭・玉せせり・和布刈神事・安産/石人信仰・宮座など共同体の反復祭礼",
    description:
      "漁業者・農村・職人・市民共同体が、安産・航海安全・除災・五穀豊穣・鎮魂などを願い、季節ごとに身体を動かして反復継承してきた生きた祭礼と民俗信仰の相です。",
    keyConcepts: ["みあれ祭・管絃祭", "放生会・玉せせり・和布刈", "安産・産育信仰", "石人信仰・ふすべ", "宮座・村落共同体"],
  },
  {
    id: "devotion-lord-sect",
    order: 3,
    code: "lord_sect",
    icon: "🏯",
    shortLabel: "領主・教団",
    title: "領主・教団庇護相",
    subtitle: "神仏習合・神宮寺・修験道・石室不動尊・平氏/小早川/黒田/毛利ら領主と仏教教団の庇護",
    description:
      "神宮寺・修験道・密教・本地垂迹などの宗教組織、または平家・大内氏・小早川隆景・黒田家（福岡藩）・毛利氏・鍋島氏ら歴代領主による社殿造営・武家崇敬の相です。",
    keyConcepts: ["神仏習合・神宮寺", "修験道・六郷満山", "石室不動尊・阿弥陀堂", "八幡五社・別宮網", "平氏・戦国/近世藩主庇護"],
  },
  {
    id: "devotion-state-public",
    order: 4,
    code: "state_public",
    icon: "👑",
    shortLabel: "国家・公儀",
    title: "国家・公儀祭祀相",
    subtitle: "勅祭社・勅使・廟号・延喜式名神大社・一宮・官国幣社・敵国降伏祈願など公的秩序の祈り",
    description:
      "延喜式名神大社・諸国一宮・勅祭社・廟号・皇室守護や元寇「敵国降伏」祈願など、朝廷や国家秩序からの公的崇敬を受けた祈りの相です（明治期の一律な「村社」列格のみは除外）。",
    keyConcepts: ["勅祭社・勅使・廟号", "延喜式名神大社・一宮", "官幣大社・国幣社", "敵国降伏・国家鎮護"],
  },
  {
    id: "devotion-narrative-memory",
    order: 5,
    code: "narrative_memory",
    icon: "✍️",
    shortLabel: "物語・記憶",
    title: "物語・鎮魂・文化記憶相",
    subtitle: "記紀・古代風土記（祭祀文脈）・和歌集・古縁起・神功/道真/徐福伝承、および近代の忠魂社・護国神社・出征/戦没慰霊碑",
    description:
      "古事記・日本書紀・古代風土記（祭祀文脈）・和歌集・『平家納経』『高倉院厳島御幸記』・『八幡宇佐宮御託宣集』、神功皇后・菅原道真・徐福などの物語記憶に加え、境内に祀られた忠魂社・護国神社・招魂・出征軍人碑・機雷/戦利兵器奉納など近代の鎮魂と共同体記憶の祈りを扱う相です。",
    keyConcepts: ["記紀・風土記・万葉/新古今", "平家納経・御託宣集・古縁起", "神功皇后・道真・徐福伝承", "忠魂社・護国・出征/慰霊碑"],
  },
] as const;

export type DevotionMatchBasisKind =
  | "claim_observation"
  | "historical_source"
  | "deity_registry"
  | "spot_kind";

export type DevotionMatchBasis = {
  kind: DevotionMatchBasisKind;
  matchedToken: string;
  evidenceQuote: string;
  claimId?: string;
  sourceTitle?: string;
};

export type DeityAnchor = {
  deities: string;
  source: "stratigraphy_profile" | "deity_registry" | "claim";
};

export type BorrowedMotifEvidence = {
  matchedToken: string;
  evidenceQuote: string;
  claimId?: string;
};

export type SpotDevotionLayerDetail = {
  layer: DevotionLayerDefinition;
  matched: boolean;
  basis?: DevotionMatchBasis;
};

export type SpotDevotionMembership = {
  spotId: string;
  eligible: boolean;
  layers: readonly DevotionLayerDefinition[];
  devotionCount: number;
  details: readonly SpotDevotionLayerDetail[]; // P1 -> P5
  borrowedMotifs: readonly BorrowedMotifEvidence[];
  deityAnchor?: DeityAnchor;
  isConceptionDrivenSuppressed: boolean;
  isModernConceptionSignature: boolean;
  isDevotionalArchaeologicalSite: boolean;
  isHistoricalOriginHighDevotion: boolean;
};

/**
 * 祈り層充足数と性格から、直感的かつ矛盾のない深度ラベルを生成する。
 */
export function formatDevotionDepthSummary(
  devotionCount: number,
  options?: {
    isModernConceptionSignature?: boolean;
    eligible?: boolean;
    siteCategory?: SiteCategory;
    hasDeityAnchor?: boolean;
  },
): string {
  if (options?.eligible === false) {
    return "祈り層対象外（施設/地域）";
  }
  if (options?.isModernConceptionSignature) {
    return "現代構想先行（引用モチーフ）";
  }
  if (devotionCount <= 0) {
    if (options?.siteCategory === "shrine" || options?.siteCategory === "temple") {
      return options?.hasDeityAnchor ? "奉斎確認・祭祀相未調査" : "祭祀相・未調査";
    }
    if (
      options?.siteCategory === "archaeological_site" ||
      options?.siteCategory === "historic_site" ||
      options?.siteCategory === "natural_landmark"
    ) {
      return "非祭祀遺構・痕跡なし";
    }
    return "祈り証拠未登録";
  }
  if (devotionCount >= DEVOTION_LAYERS.length) {
    return "5相フル結晶";
  }
  if (devotionCount >= 2) {
    return `${devotionCount}相結晶`;
  }
  return "単相の祈り";
}
