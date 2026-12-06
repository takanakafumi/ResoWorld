import { z } from "zod";

/**
 * Ontology Lv.2: 物理・機能的ロケーションの統制語彙（SiteCategory 9分類）
 *
 * 原則⑨・⑩・⑪（実態と状態の分離・文字列パース禁止）に基づき、
 * 113種へ分散していた自由文字列 `ReviewAtlasSpot.kind` の機械判定責務を
 * 単一の閉じた型安全列挙体（SSOT）へ集約する。
 *
 * - `spot.kind`: 人間向けの豊かな記述サブタイトル（例:「神社・阿曇氏総本宮」「古代防衛施設・関門・古代官道」）
 * - `spot.siteCategory`: 地図アイコン・地層適格性・認識的性格・エリア判定の機械判定 SSOT
 */
export const SiteCategorySchema = z.enum([
  "shrine",
  "temple",
  "archaeological_site",
  "historic_site",
  "museum",
  "modern_religious",
  "natural_landmark",
  "infrastructure",
  "area_region",
]);

export type SiteCategory = z.infer<typeof SiteCategorySchema>;

export type SiteCategoryMapBucket =
  | "museum"
  | "archaeology"
  | "shrine"
  | "temple"
  | "historic"
  | "nature"
  | "area"
  | "other";

export type SiteCategoryNonStratumReason =
  | "museum_archive"
  | "modern_conception_religious"
  | "modern_infrastructure"
  | "scenic_landscape"
  | "area_context";

export type SiteCategoryMeta = {
  id: SiteCategory;
  jaLabel: string;
  enLabel: string;
  description: string;
  /** 地図マーカーの視覚カテゴリ（1対1対応） */
  mapCategory: SiteCategoryMapBucket;
  /** STRATUM 時代地層（L1–L5）の判定対象として適格か */
  stratumEligible: boolean;
  /** 地層対象外または0層時に決定論的に付与される非地層理由 */
  nonStratumDefaultReason?: SiteCategoryNonStratumReason;
};

export const SITE_CATEGORY_META: Readonly<Record<SiteCategory, SiteCategoryMeta>> = {
  shrine: {
    id: "shrine",
    jaLabel: "神社・祭祀聖域",
    enLabel: "Shrine / Sacred Sanctuary",
    description: "神社・神宮・大社・摂末社・奥宮・御旅所・山岳/島嶼祭祀聖域",
    mapCategory: "shrine",
    stratumEligible: true,
  },
  temple: {
    id: "temple",
    jaLabel: "寺院・修験霊場",
    enLabel: "Temple / Shugendo Precinct",
    description: "仏教寺院・山岳霊場・修験僧坊跡・磨崖仏・神仏習合伽藍跡",
    mapCategory: "temple",
    stratumEligible: true,
  },
  archaeological_site: {
    id: "archaeological_site",
    jaLabel: "遺跡・古墳・古代遺構",
    enLabel: "Archaeological Site",
    description: "縄文/弥生集落遺跡・古墳・王墓・官衙遺跡・古代山城・古代防衛施設",
    mapCategory: "archaeology",
    stratumEligible: true,
  },
  historic_site: {
    id: "historic_site",
    jaLabel: "史跡・城跡・歴史建築",
    enLabel: "Historic Site / Architecture",
    description: "近世城跡・旧宅・私塾・藩校・商家・武家屋敷・産業遺構・墓所・交易港・戦跡・石塔・歌碑",
    mapCategory: "historic",
    stratumEligible: true,
  },
  museum: {
    id: "museum",
    jaLabel: "博物館・資料館・祈念施設",
    enLabel: "Museum / Archive / Memorial",
    description: "博物館・歴史資料館・民俗資料館・記念館・祈念館・展示室・平和追悼遺構",
    mapCategory: "museum",
    stratumEligible: false,
    nonStratumDefaultReason: "museum_archive",
  },
  modern_religious: {
    id: "modern_religious",
    jaLabel: "現代宗教景観（構想先行型）",
    enLabel: "Modern Conception-Driven Religious Site",
    description: "戦後〜現代に特定構想で新設された単立宗教景観（歴史的古層と分離して評価）",
    mapCategory: "temple",
    stratumEligible: false,
    nonStratumDefaultReason: "modern_conception_religious",
  },
  natural_landmark: {
    id: "natural_landmark",
    jaLabel: "自然地形・山岳・景勝地",
    enLabel: "Natural Landmark",
    description: "山頂・海岸・展望地・霊泉・巨岩・岩窟などの自然地形（祭祀物証があれば地層判定対象）",
    mapCategory: "nature",
    stratumEligible: true,
    nonStratumDefaultReason: "scenic_landscape",
  },
  infrastructure: {
    id: "infrastructure",
    jaLabel: "生活・交通・観光インフラ",
    enLabel: "Transport & Lifestyle Infrastructure",
    description: "駅・港・橋・ホテル・温泉・道の駅・市場・商業地区・飲食/休憩施設",
    mapCategory: "other",
    stratumEligible: false,
    nonStratumDefaultReason: "modern_infrastructure",
  },
  area_region: {
    id: "area_region",
    jaLabel: "広域地域・行政区域",
    enLabel: "Administrative / Regional Area",
    description: "個別施設ではなく市町村・地方・広域空間を代表する地理コンテキスト点",
    mapCategory: "area",
    stratumEligible: false,
    nonStratumDefaultReason: "area_context",
  },
};

export const AREA_KIND_TOKENS: ReadonlySet<string> = new Set([
  "地域",
  "地域（行政区域）",
  "地域・行政区域",
  "広域地域",
  "行政区域",
]);

const INFRASTRUCTURE_KIND_TOKENS: ReadonlySet<string> = new Set([
  "station",
  "hotel",
  "restaurant",
  "bar",
  "cafe",
  "rest_house",
  "commercial_district",
  "地域市場・道の駅",
  "地域市場・観光拠点",
  "地域交流・道の駅",
  "生活圏・温泉",
  "温泉・入浴施設",
  "温泉街・観光拠点",
  "宿泊・温泉",
  "橋・交通インフラ",
]);

/**
 * 既存・インポート直後・テスト用スポットのように `siteCategory` が未付与の入力に対して、
 * `kind`（物理種別）を最優先し、汎用種別時のみ `name` へフォールバックして決定論的に
 * `SiteCategory` を推論する単一正本関数。
 *
 * `kind` を `name` より常に優先するため、
 * 「福山城(castle) → 山(nature)」や「西院谷・亀石坊跡（岩窟ホテル跡）→ ホテル(infrastructure)」
 * といった名称部分一致による誤分類を構造的に遮断する。
 */
export function inferSiteCategoryFromKindAndName(
  kind: string,
  name: string,
): SiteCategory {
  const trimmedKind = kind.trim();
  const trimmedName = name.trim();

  // 1. Explicit kind-first classification (eliminates name-substring collisions like 福山城 / 山村別館 / 岩窟ホテル跡)
  if (AREA_KIND_TOKENS.has(trimmedKind)) {
    return "area_region";
  }
  if (/現代宗教景観|新宗教|民間霊場/.test(trimmedKind)) {
    return "modern_religious";
  }
  if (
    trimmedKind === "museum" ||
    trimmedKind === "memorial" ||
    /博物館|資料館|記念館|祈念館|展示室|展示館|歴史館|体験学習館/.test(trimmedKind)
  ) {
    return "museum";
  }
  if (INFRASTRUCTURE_KIND_TOKENS.has(trimmedKind)) {
    return "infrastructure";
  }
  if (/記念碑|文学遺跡/.test(trimmedKind)) {
    return "historic_site";
  }
  if (
    !(trimmedKind.startsWith("神社") && !/古墳/.test(trimmedKind)) &&
    /遺跡|古墳|墳墓|王墓|貝塚|窯跡|官衙|古代防衛|古代山城|神籠石/.test(trimmedKind)
  ) {
    return "archaeological_site";
  }
  if (
    trimmedKind === "temple" ||
    /寺院|霊場|修験僧坊|磨崖仏|伽藍/.test(trimmedKind)
  ) {
    // ただし「神社・山岳霊場」のように神社が主体のものは shrine とする
    if (!trimmedKind.startsWith("神社")) {
      return "temple";
    }
  }
  if (
    trimmedKind === "shrine" ||
    /神社|大社|神宮|奥宮|元宮|海中島嶼聖域|山岳祭祀/.test(trimmedKind)
  ) {
    return "shrine";
  }
  if (
    trimmedKind === "castle" ||
    trimmedKind === "historic_harbor" ||
    /史跡|城跡|城址|旧宅|私塾|藩校|屋敷|商家|造船所跡|産業遺構|墓所|戦跡|記念碑|石塔|対外交易|文学遺跡/.test(
      trimmedKind,
    )
  ) {
    return "historic_site";
  }
  if (/山・地形|海岸|景勝地|展望地|自然|霊泉|巨岩|岩窟/.test(trimmedKind)) {
    return "natural_landmark";
  }

  // 2. Fallback to name ONLY when `kind` is generic or empty (e.g., "訪問地点" / "")
  if (/博物館|資料館|記念館|祈念館|展示室|展示館|歴史館|体験学習館|ミュージアム/.test(trimmedName)) {
    return "museum";
  }
  if (trimmedName.endsWith("周辺")) {
    return "area_region";
  }
  if (/遺跡|古墳|墳墓|王墓|貝塚|窯跡|官衙/.test(trimmedName)) {
    return "archaeological_site";
  }
  if (/神社|大社|神宮|沖津宮|中津宮|辺津宮|奥宮|元宮|大明神/.test(trimmedName)) {
    return "shrine";
  }
  if (/寺院|寺$|院$|磨崖仏|仏閣/.test(trimmedName)) {
    return "temple";
  }
  if (/史跡|城跡|城址|城$|屋敷|生家|旧宅|塾|反射炉|造船所跡|墓所|墓$/.test(trimmedName)) {
    return "historic_site";
  }
  if (/駅$|空港|バスターミナル|ホテル|カフェ|道の駅|大橋$|市場$|サービスエリア|パーキングエリア/.test(trimmedName)) {
    return "infrastructure";
  }
  if (/海岸|浜$|山$|滝$|洞窟|千畳敷|島嶼|沖ノ島|絶海/.test(trimmedName)) {
    return "natural_landmark";
  }

  return "historic_site";
}

/**
 * スポットの `SiteCategory` を解決する単一 SSOT。
 * 1. 明示属性 `spot.siteCategory` が定義されていれば `===` で即座に返す（ゼロ正規表現）。
 * 2. 未定義（テストフィクスチャ・未移行データ）の場合のみ `inferSiteCategoryFromKindAndName` にフォールバックする。
 */
export function resolveSiteCategory(spot: {
  siteCategory?: SiteCategory;
  kind: string;
  name: string;
}): SiteCategory {
  if (spot.siteCategory && spot.siteCategory in SITE_CATEGORY_META) {
    return spot.siteCategory;
  }
  return inferSiteCategoryFromKindAndName(spot.kind, spot.name);
}

export function isValidSiteCategory(value: unknown): value is SiteCategory {
  return typeof value === "string" && value in SITE_CATEGORY_META;
}
