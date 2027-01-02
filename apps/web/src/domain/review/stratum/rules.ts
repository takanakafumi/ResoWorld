import type { Claim } from "../../knowledge/schema";
import type { ReviewAtlasSpot } from "../types";
import {
  BASE_STRATA_DEFINITIONS,
  type StratumCode,
} from "./model";

export const STRATUM_CALENDAR_YEAR_BOUNDS: Readonly<
  Record<StratumCode, { readonly minEndYear?: number; readonly maxStartYear?: number }>
> = {
  animism: { maxStartYear: 350 },
  "ancient-state": { minEndYear: 200, maxStartYear: 850 },
  ritsuryo: { minEndYear: 645, maxStartYear: 1200 },
  syncretism: { minEndYear: 750, maxStartYear: 1603 },
  "modern-reconstruction": { minEndYear: 1550 },
};

/**
 * ADR-0030: 非先史遺構（古墳・古代官衙・歌碑・記念碑・城跡・寺院等）が
 * `spot_kind` の文字列部分一致のみで L1（先史・縄文〜弥生）へ誤流入するのを防ぐ語彙集合。
 */
export const NON_PREHISTORIC_L1_KIND_BLOCK_TOKENS = [
  "古墳",
  "官衙",
  "歌碑",
  "記念碑",
  "文学",
  "城跡",
  "天満宮",
  "寺院",
] as const;

/**
 * 構造化 calendar 年代（startYear / endYear）が指定地層の許容レンジと交差するか判定する。
 */
export function isCalendarTimeWithinStratumBounds(
  startYear: number,
  endYear: number | undefined,
  stratumCode: StratumCode,
): boolean {
  const effectiveEnd = endYear ?? startYear;
  const bounds = STRATUM_CALENDAR_YEAR_BOUNDS[stratumCode];
  if (bounds.maxStartYear !== undefined && startYear > bounds.maxStartYear) {
    return false;
  }
  if (bounds.minEndYear !== undefined && effectiveEnd < bounds.minEndYear) {
    return false;
  }
  return true;
}

/**
 * ADR-0030 基準2: 広域まとめ・複数地点横断 Claim 判定。
 * 1. `claimKind` を問わず 4地点以上を横断する広域総括・対比 Claim は、代表主語への他地点語彙逆流を含め常に隔離する。
 * 2. 3地点以上（または synthesis かつ 2地点以上）を横断し、主語（Place）が評価対象スポットと異なる場合 true。
 */
export function isUmbrellaCrossSpotClaimForSpot(
  claim: Claim,
  spot: Pick<ReviewAtlasSpot, "id" | "name">,
): boolean {
  const placeCount = claim.places?.length ?? 0;
  if (placeCount >= 4) return true;
  const isCrossSpotScope =
    placeCount >= 3 || (claim.claimKind === "synthesis" && placeCount >= 2);
  if (!isCrossSpotScope) return false;
  if (claim.subject.type !== "Place") return false;

  const subjectIdMatch =
    Boolean(claim.subject.id) && spot.id === `spot-${claim.subject.id}`;
  const subjectNameMatch =
    spot.name === claim.subject.name ||
    spot.name.includes(claim.subject.name) ||
    claim.subject.name.includes(spot.name);

  return !subjectIdMatch && !subjectNameMatch;
}

/**
 * ADR-0030 基準3: スポットの名称・種別が非先史遺構（古墳・官衙・歌碑・城跡等）を明示しているか判定する。
 */
export function isNonPrehistoricSpotForL1Kind(
  spot: Pick<ReviewAtlasSpot, "name" | "kind">,
): boolean {
  return NON_PREHISTORIC_L1_KIND_BLOCK_TOKENS.some(
    (token) => spot.name.includes(token) || spot.kind.includes(token),
  );
}

/**
 * Claim の対象時代（historicalTime）が地層（Stratum）の時代区分と整合しているかを判定する（時代レンジ整合原則）。
 * 1. `kind === "calendar"` の場合は構造化数値（startYear / endYear）を最優先で評価する（ADR-0030・原則⑪）。
 * 2. `kind === "named"` の場合は双方向時代整合ルールで評価する。
 * 3. `temporalScope !== "historical_target"` は成立根拠から除外する。
 */
export function isClaimEraAlignedWithStratum(
  claim: Claim,
  stratumCode: StratumCode,
): boolean {
  if (claim.temporalScope !== "historical_target") {
    return false;
  }

  // ADR-0030 基準1: 構造化 calendar 年代がある場合は数値レンジを最優先で評価する
  if (claim.historicalTime?.kind === "calendar") {
    return isCalendarTimeWithinStratumBounds(
      claim.historicalTime.startYear,
      claim.historicalTime.endYear,
      stratumCode,
    );
  }

  const timeLabel = claim.historicalTime?.label ?? "";
  if (!timeLabel) return true; // historical_target かつ時期ラベル未特定（unknown 等）はテキストパターン等で評価

  // 平成・令和・1990年代以降の現代新造・現代事象
  const isPostWarOrModernCreation = /(?:平成|令和|199\d年|20\d\d年|現代新造)/.test(timeLabel);

  if (isPostWarOrModernCreation) {
    // 現代（平成・令和）の観察・新造Claimは、古代（L1/L2/L3）や中世（L4）の成立根拠にはならない
    if (
      stratumCode === "animism" ||
      stratumCode === "ancient-state" ||
      stratumCode === "ritsuryo" ||
      stratumCode === "syncretism"
    ) {
      // ただし、Claimの時代ラベル自体に「古代〜現代」「弥生〜現代」等の通史レンジが含まれる場合を除く
      const isBroadHistoricalRange = /(?:古代|古墳|弥生|縄文|中世|平安|鎌倉).*現代|現代.*(?:古代|中世)/.test(timeLabel);
      if (!isBroadHistoricalRange) {
        return false;
      }
    }
  }

  // 近世・近代の具体的時代指定（江戸・17〜19世紀・安土桃山・明治・大正・昭和）を対象とするClaimの時代整合ガード
  const isSpecificEarlyModernOrLater = /(?:江戸|1[6-9]世紀|1[6-9]\d{2}年|安土桃山|明治|大正|昭和)/.test(timeLabel);
  if (isSpecificEarlyModernOrLater) {
    const hasAncientSpan = /(?:先史|縄文|弥生|古墳|飛鳥|奈良|平安|律令|延喜式|古代|神代|記紀|(?<!\d)[89]\d{2}年)/.test(timeLabel);
    const hasMedievalSpan = /(?:平安|中世|鎌倉|室町|戦国)/.test(timeLabel);

    if (
      (stratumCode === "animism" ||
        stratumCode === "ancient-state" ||
        stratumCode === "ritsuryo") &&
      !hasAncientSpan
    ) {
      return false;
    }

    if (stratumCode === "syncretism" && !hasAncientSpan && !hasMedievalSpan) {
      return false;
    }
  }

  // 古代限定（先史〜奈良・3〜8世紀）を対象とするClaimの逆方向時代整合ガード（L4中世・L5近世近代への誤流入防止）
  const isSpecificAncientEra = /(?:先史|縄文|弥生|古墳|飛鳥|奈良|(?<!\d)[3-8]世紀|(?<!\d)[2-7]\d{2}年|天智\d+年)/.test(timeLabel);
  if (isSpecificAncientEra) {
    const hasMedievalSpan = /(?:平安|中世|鎌倉|室町|戦国)/.test(timeLabel);
    const hasEarlyModernOrLaterSpan = /(?:安土桃山|江戸|近世|明治|大正|昭和|平成|令和|現代|1[6-9]世紀|1[6-9]\d{2}年)/.test(timeLabel);

    if (stratumCode === "syncretism" && !hasMedievalSpan && !hasEarlyModernOrLaterSpan) {
      return false;
    }
    if (stratumCode === "modern-reconstruction" && !hasEarlyModernOrLaterSpan) {
      return false;
    }

    // 古墳・飛鳥・奈良・4〜8世紀限定（先史・縄文・弥生の言及なし）のClaimをL1（先史・縄文〜弥生）へ誤流入させない
    const isKofunToNaraOnly = /(?:古墳|飛鳥|奈良|(?<!\d)[4-8]世紀|(?<!\d)[4-7]\d{2}年|天智\d+年)/.test(timeLabel);
    const hasPrehistoricSpan = /(?:先史|縄文|弥生|原初)/.test(timeLabel);
    if (stratumCode === "animism" && isKofunToNaraOnly && !hasPrehistoricSpan) {
      return false;
    }
  }

  // 中世限定（鎌倉・室町・戦国・中世末期古縁起等）で古代の明示が無いClaimをL2（古墳〜飛鳥・奈良）へ誤流入させない
  const isMedievalEraLabel = /(?:中世|鎌倉|室町|戦国)/.test(timeLabel);
  if (stratumCode === "ancient-state" && isMedievalEraLabel) {
    const hasAncientSpan = /(?:古墳|飛鳥|奈良|古代|神代|記紀|(?<!\d)[2-8]世紀|(?<!\d)[2-7]\d{2}年)/.test(timeLabel);
    if (!hasAncientSpan) {
      return false;
    }
  }

  return true;
}

/**
 * ADR-0030 基準7: L1（原初自然崇拝層）における先史考古遺構・物理的磐座/神体山パターン（重みA）。
 * 裸の「巨石」「巨岩」ではなく、山岳磐座・先史遺構文脈を明示することで、近世末社や無関係な石造遺構の誤流入を防ぐ。
 */
export const L1_ARCHAEOLOGICAL_PATTERNS: readonly RegExp[] = [
  /磐座/,
  /(?:山頂|山岳|磐座|岩盤丘陵|中宮・)[^。]{0,16}(?:巨石|巨岩)|(?:巨石|巨岩)(?:群|祭祀|信仰|の周り|の上|と一体化)/,
  /神体山|遥拝所/,
  /禁足地/,
  /環濠|弥生時代|縄文|甕棺|王墓|水田稲作|水田遺構/,
  /海中の石鳥居|海上の鳥居|満潮時の渡航遮断/,
];

/**
 * ADR-0030 基準7 / ADR-0032: L1（原初自然崇拝層・時代軸）における古典文献パターン（重みB）。
 * 8世紀以前の基礎文献（記紀・古代風土記・万葉集）に明記された自然神・境界祭祀・海神信仰のみを対象とし、
 * 中世以降に確認される自然祭祀実態（綾杉・鎌倉神木・注連縄巨岩・洞穴等）は重みC参考枠および直交軸「祈り層 P1」で扱う。
 */
export const L1_ANCIENT_TEXTUAL_PATTERNS: readonly RegExp[] = [
  /峠の.*神|境の.*神|坂の神|荒ぶる神.*(?:鎮|命)|人の命を尽くす神|境界祭祀/,
  /(?:古事記|日本書紀|(?<!続)風土記|万葉集)[^。]*?(?:綿津見|海神|道中[^。]*?三女神|荒ぶる神|坂の神)/,
];

/**
 * ADR-0030 基準7 / ADR-0032: 民俗習俗・中近世自然祭祀・霊石伝承パターン（重みC・L1層数カウント外・参考枠表示）。
 * お潮井・綾杉・御神木/巨樹・注連縄巨岩・洞穴・霊石（帆柱石・鏡石・刻線の石等）は、
 * 時代軸 L1（先史考古・8世紀古典文献）の層数カウントとは分離して参考表示し、直交する「祈り層 P1（自然・依代）」で正当に評価する。
 * ※ 修験僧坊名「亀石坊」に誤一致しないよう `亀石(?!坊)`、線刻石棺墓に誤一致しないよう `線刻石(?!棺)` で境界保護する。
 */
export const L1_FOLK_NATURE_REFERENCE_PATTERNS: readonly RegExp[] = [
  /お潮井|お汐井/,
  /綾杉|(?:新古今|古今|後撰|拾遺|万葉)[^。]*?(?:御神木|神木|杉|楠|松)/,
  /御神木|神木|巨樹/,
  /注連縄が掛けられた巨岩|巨岩[^。]*?祭祀景観|巨石で組まれた洞穴/,
  /帆柱石|湧出石|鏡石|子安の石|刻線の石|線刻石(?!棺)|亀石(?!坊)|馬蹄石|勢比石/,
];

/**
 * 検出語が重みC（民俗習俗・後世自然伝承のみ）に属するか判定する。
 */
export function isL1FolkNatureOnlyToken(token: string): boolean {
  const matchesFolk = L1_FOLK_NATURE_REFERENCE_PATTERNS.some((pattern) => pattern.test(token));
  const matchesHigher =
    L1_ARCHAEOLOGICAL_PATTERNS.some((pattern) => pattern.test(token)) ||
    L1_ANCIENT_TEXTUAL_PATTERNS.some((pattern) => pattern.test(token));
  return matchesFolk && !matchesHigher;
}

/**
 * L1（animism）成立根拠が重みA（考古・物理的磐座/神体山）か重みB（8世紀以前古典文献）かを決定論的に分類する。
 */
export function classifyAnimismGroundingTier(
  matchedToken: string,
  evidenceQuote: string,
): "A_ARCHAEOLOGICAL" | "B_ANCIENT_TEXTUAL" {
  const isPhysicalOrArchaeologicalToken =
    L1_ARCHAEOLOGICAL_PATTERNS.some((pattern) => pattern.test(matchedToken)) ||
    /磐座|神体山|遥拝所|禁足地|環濠|弥生|縄文|甕棺|王墓|貝塚|墳丘墓|銅戈|自然の聖地|根源層|海中の石鳥居|海上の鳥居|海上鳥居|満潮時の渡航遮断|遺跡|孤島|島嶼|弥山|駒ヶ林|沖ノ島|三輪山|厳島|大嶽山/.test(
      matchedToken,
    );
  const isAncientTextual = L1_ANCIENT_TEXTUAL_PATTERNS.some(
    (pattern) => pattern.test(matchedToken) || pattern.test(evidenceQuote),
  );
  if (isAncientTextual && !isPhysicalOrArchaeologicalToken) {
    return "B_ANCIENT_TEXTUAL";
  }
  return "A_ARCHAEOLOGICAL";
}

/**
 * ADR-0030 基準8: L2（古墳〜飛鳥・奈良層）の重みA（考古遺構・古墳・古代山城・威信財）パターン。
 */
export const L2_ARCHAEOLOGICAL_PATTERNS: readonly RegExp[] = [
  /古墳|前方後円墳|前方後方墳|竪穴式石室|横穴式石室|首長墓|王墓|墳丘墓/,
  /古代山城|怡土城|水城|大野城|基肄城|神籠石/,
  /銅鏡|内行花文鏡|三角縁神獣鏡|副葬品|金印|大型高床式倉庫|大型倉庫群|那津官家|大宰府客館|鴻臚館|奈良三彩|皇朝十二銭|墨書土器/,
];

/**
 * ADR-0030 基準8: L2（古墳〜飛鳥・奈良層）の重みB（8世紀以前の基礎文献：記紀・古代風土記・万葉集・続日本紀）パターン。
 * ※ 江戸時代の『筑前国続風土記』に誤一致しないよう `(?<!続)風土記` で負の後読みを強制する。
 */
export const L2_ANCIENT_TEXTUAL_PATTERNS: readonly RegExp[] = [
  /日本書紀|古事記|(?<!続)風土記|万葉集|万葉歌|続日本紀|大宰府官人|香椎廟|橿日宮|橿日廟/,
];

/**
 * ADR-0030 基準8: L2 の重みC（後世社伝・現行祭神名列挙のみ・L2層数カウント外・参考枠表示）パターン。
 * 神功皇后・応神天皇・武内宿禰伝承や祭神名列挙のみでは古墳〜奈良の時代層を成立させず参考要素として記録する。
 */
export const L2_LATER_LEGEND_REFERENCE_PATTERNS: readonly RegExp[] = [
  /神功皇后|応神天皇|仲哀天皇|武内宿禰/,
  /宗像三女神|市杵島姫|田心姫|湍津姫|綿津見|阿曇|海人|志賀三神|住吉三神|塩土老翁/,
  /大己貴|素[戔盞]嗚|事代主|少彦名|国常立|豊玉姫|斎宮|審神者|中臣烏賊津/,
];

export function isL2LaterLegendOnlyToken(token: string): boolean {
  const matchesLegend = L2_LATER_LEGEND_REFERENCE_PATTERNS.some((pattern) => pattern.test(token));
  const matchesArchOrText =
    L2_ARCHAEOLOGICAL_PATTERNS.some((pattern) => pattern.test(token)) ||
    L2_ANCIENT_TEXTUAL_PATTERNS.some((pattern) => pattern.test(token));
  return matchesLegend && !matchesArchOrText;
}

export function classifyAncientStateGroundingTier(
  matchedToken: string,
  evidenceQuote: string,
): "A_ARCHAEOLOGICAL" | "B_ANCIENT_TEXTUAL" {
  if (
    L2_ARCHAEOLOGICAL_PATTERNS.some((pattern) => pattern.test(matchedToken)) ||
    /古墳|遺跡|沖ノ島|平原|三雲|須玖/.test(matchedToken)
  ) {
    return "A_ARCHAEOLOGICAL";
  }
  if (
    L2_ANCIENT_TEXTUAL_PATTERNS.some(
      (pattern) => pattern.test(matchedToken) || pattern.test(evidenceQuote),
    ) ||
    /宗像大社|博多住吉|住吉大社|宇佐神宮|志賀海神社|香椎宮/.test(matchedToken)
  ) {
    return "B_ANCIENT_TEXTUAL";
  }
  return "A_ARCHAEOLOGICAL";
}

/**
 * 各地層の成立条件（特定の旅程や社名の優遇ではなく、遺構・史料・Claimテキストの根拠パターンで統一判定）
 */
export const STRATUM_EVIDENCE_RULES: Record<
  StratumCode,
  {
    targetKinds: readonly string[];
    archetypePatterns: readonly RegExp[];
    claimEvidencePatterns: readonly RegExp[];
    knownSpotTokens: readonly string[];
  }
> = {
  animism: {
    targetKinds: [
      "遺跡",
      "遺跡・歴史公園",
      "遺跡・古墳",
      "自然景観",
      "山岳祭祀・磐座",
      "海中島嶼聖域",
      "山・地形",
      "海岸・景勝地",
    ],
    archetypePatterns: [/磐座/, /神体山/, /孤島/, /環濠/, /弥生遺跡/, /海[中上](?:聖域|島嶼|鳥居|磐座|の鳥居)/, /島嶼/, /王墓/, /墳墓/, /峠祭祀|境界祭祀|坂の神/],
    claimEvidencePatterns: [
      ...L1_ARCHAEOLOGICAL_PATTERNS,
      ...L1_ANCIENT_TEXTUAL_PATTERNS,
    ],
    knownSpotTokens: ["弥山", "沖ノ島", "三輪山", "平塚川添遺跡", "吉野ヶ里", "大嶽山", "駒ヶ林", "平原遺跡", "三雲南小路遺跡"],
  },
  "ancient-state": {
    targetKinds: [
      "古墳群",
      "遺跡・古墳",
      "遺跡",
      "神社・古墳",
      "海人首長墓・古墳",
    ],
    archetypePatterns: [/古墳/, /古代山城/, /怡土城/, /伊都国/, /王墓/, /奴国/],
    claimEvidencePatterns: [
      ...L2_ARCHAEOLOGICAL_PATTERNS,
      ...L2_ANCIENT_TEXTUAL_PATTERNS,
    ],
    knownSpotTokens: ["宗像大社", "沖ノ島", "博多住吉神社", "住吉大社", "宇佐神宮", "志賀海神社", "香椎宮", "平原遺跡", "三雲南小路遺跡", "須玖岡本遺跡群"],
  },
  ritsuryo: {
    targetKinds: [
      "大社",
      "神宮",
      "神社・阿曇氏総本宮",
    ],
    archetypePatterns: [/式内/, /名神大社/, /一宮/, /官社/, /神名帳/],
    claimEvidencePatterns: [
      /延喜式神名帳|式内社|名神大社|式内大社/,
      /一宮/,
      /六国史|日本三代実録|続日本紀|日本後紀|続日本後紀|文徳実録|日本紀略/,
      /伊勢幣使/,
      /大宰府(?:客館|政庁|条坊)|鴻臚館|府の南館/,
    ],
    knownSpotTokens: ["厳島神社", "博多住吉神社", "住吉大社", "宗像大社", "志賀海神社", "筥崎宮", "宇佐神宮", "大己貴神社", "美奈宜神社", "筑紫神社", "高祖神社", "沼名前神社"],
  },
  syncretism: {
    targetKinds: [
      "寺院",
      "寺院・山岳霊場",
      "山岳霊場",
      "神社・神仏習合",
      "磨崖仏・神社",
      "寺院・史跡",
      "城跡",
      "城跡・史跡",
      "山城",
    ],
    archetypePatterns: [/神宮寺/, /本地垂迹/, /修験/, /密教/, /大聖院/, /満山/, /霊場/, /習合/, /磨崖仏/, /武家/, /祈祷/, /要害/, /(?:^|[・\s（(])山城/, /高祖城/],
    claimEvidencePatterns: [
      /神仏習合|神宮寺|本地垂迹|別当|天台宗/,
      /修験|山伏|宝満派|密教|六郷満山|求聞持|別所|御廟|戒壇/,
      /磨崖仏|仏堂|仏像|阿弥陀堂|毘沙門|観音|文殊菩薩|薬師|不動|権現|八大龍王/,
      /八所御霊|御霊信仰|早良親王|崇道天皇|祇園(?:社|祭|信仰|牛頭天王|御霊|宮)/,
      /室町時代|長禄\d+年|中世山城|戦国時代|落城|(?<!古代)山城遺構|防衛拠点|(?:^|[^一-龥])山城|高祖城|武家|武士|領主|宮座|惣村|八幡大菩薩|祈祷所|要害/,
      /文永の役|弘安の役|蒙古襲来|元寇|中世戦跡/,
      /経塚/,
      /鎌倉(?:時代|前期|中期|後期|末期)|南北朝|室町(?:初期|前期|中期|後期|末期)|(?:応永|文安|長禄|大永|享禄|天文|弘治|永禄|元亀|弘安)\d+年|1[2-4]\d{2}年(?:再建|修復|造営|建立|遷座)|15[0-6]\d年(?:再建|修復|造営|建立)/,
    ],
    knownSpotTokens: ["大聖院", "弥山", "求聞持", "両子寺", "熊野磨崖仏", "千畳閣", "浄心院", "大寧寺"],
  },
  "modern-reconstruction": {
    targetKinds: [
      "城跡",
      "近代建築",
      "神社・史跡",
      "神社・村社合祀",
      "城跡・史跡",
      "旧宅・史跡",
      "史跡・私塾",
      "武家屋敷・史跡",
      "商家・史跡",
      "史跡・対外交易拠点",
      "historic_harbor",
    ],
    archetypePatterns: [/藩政/, /城下町/, /神仏分離/, /近代社格/, /維新/, /反射炉/, /造船所/, /官幣/, /国幣/, /勅祭/, /合祀/, /村社/, /対外交易/],
    claimEvidencePatterns: [
      /福岡藩|黒田光之|黒田綱政|黒田継高|黒田家|萩藩|毛利|福山城|城下町|近世城郭/,
      /唐津藩|佐賀藩|鍋島(?:藩|氏|家|直茂|勝茂)|久留米藩|有馬藩|柳川藩|秋月藩|小倉藩|福山藩|広島藩|浅野(?:氏|家)|長州藩/,
      /藩主[^。]{0,16}(?:再建|建立|造営|新築|奉納|寄進|庇護|崇敬|修復)/,
      /神仏分離|近代社格|官幣|国幣|護国神社|招魂|勅祭社|村社列格|村社指定/,
      /(?:大正|昭和)\d*年?.*合祀|合祀され|村社.*合祀|4社.*合祀|神社合祀|合祀/,
      /昭和初期.*復帰|昭和\d+年.*再編|(?:明治|大正|昭和)\d+年.*(?:移転|再編|建立)|公的社名/,
      /江戸時代.*(?:再建|勧請|創建|再興|築造|遷宮|移転|奉納)|宝永(?:年間|[元\d]+年)|(?:正徳|宝暦|文政)(?:年間|[元\d]+年)[^。]{0,16}(?:再建|建立|造替|造営|新築|奉納|寄進|遷座|祭神建立)|延宝元年|延享\d+年.*移転|慶長|福岡県神社誌/,
      /長崎奉行|出島|オランダ商館|唐絵目利|御用指物師|貿易.*資金|日露戦争|戦利兵器|近代(?:都市|公共事業|インフラ|水道)/,
      /幕末|維新|吉田松陰|高杉晋作|木戸孝允|伊藤博文|松下村塾|明倫館|反射炉|造船所|新選組|明治\d*年[^。]{0,12}(?:県社|招魂|創建|再建|建立|移築|合併)/,
      /海運文化|潮待ち港|鍛冶職人(?!集団)|職人信仰|庚申塚|猿田彦大神.*石塔|石祠|農耕大歳神|供養塔建立|(?:19[0-4]\d年|近代).*供養塔/,
      /漁場利用権|漁業秩序|若者組/,
      /江戸時代の[^。]{0,20}(?:大祭|山伏|修験|比定)|江戸時代の貝原益軒/,
      /寺社分離|修験者の還俗|寺社再編/,
      /大正\d+年[^。]{0,24}(?:復帰|遷座|再建|建立|合祀)/,
      /昭和\d+年[^。]{0,24}(?:記念事業|移転|再編|建立|復興)/,
    ],
    knownSpotTokens: ["白神社", "備後護国神社", "福山城", "萩城跡", "松陰神社", "松下村塾", "明倫館", "高杉晋作誕生地", "高杉晋作墓所", "東行庵・高杉晋作墓所", "木戸孝允旧宅", "伊藤博文旧宅", "吉田松陰幽囚ノ旧宅", "古賀神社", "正一位五社大明神"],
  },
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * クレーム文または史料記述におけるコンテキスト極性（Context Polarity）および除外判定を行う。
 * 例:
 * - 「神仏分離以前」「神仏分離を免れ」「神仏分離を経ず」等の記述は、
 *   第5層（近代再編）の積極的成立要件ではなく、むしろ第4層（神仏習合）の真正な残存物証である。
 *   したがって第5層の判定からは除外し、第4層の確証とする。
 * - 古代・中世地層（L1〜L4）において、「模倣」「〜と称する」「〜と表示」「演出」等の観察記述は、
 *   古代の成立物証ではなく現代の観察記録であるため、古代・中世の判定から除外する。
 */
export function isClaimEvidenceExemptOrNegated(
  statement: string,
  stratumCode: StratumCode,
  matchedToken: string,
): boolean {
  const escaped = escapeRegex(matchedToken);

  if (stratumCode === "animism" || stratumCode === "ancient-state" || stratumCode === "syncretism") {
    // 古代・中世地層において、「模倣」「〜と称する」「〜と表示」「演出」「新造」等の観察語脈がある場合
    const isImitationOrModernContext = new RegExp(
      `(?:模倣|称する|と称し|と表示され|と名付け|演出|新造|後世再構成|集約・配置)[^。]{0,24}${escaped}|${escaped}[^。]{0,24}(?:模倣|称する|と称し|と表示され|と名付け|演出|新造|後世再構成|集約・配置)`,
    ).test(statement);
    if (isImitationOrModernContext) {
      return true; // 古代・中世地層としては除外
    }
  }

  if (stratumCode === "animism") {
    const isNegatedOrNeighborPrehistoricRef =
      new RegExp(
        `${escaped}[^。]{0,24}(?:を証明するものではない|確認されていない|存在しない|ではない|ではなく|のすぐ近くにある)`,
      ).test(statement) || new RegExp(`近隣の[^。]{0,16}${escaped}`).test(statement);
    if (isNegatedOrNeighborPrehistoricRef) {
      return true;
    }
    if (/巨石|巨岩/.test(matchedToken) && statement.includes("神籠石")) {
      return true;
    }
  }

  if (stratumCode === "ancient-state") {
    const isNegatedOrUncertainClassicalRef =
      new RegExp(
        `${escaped}[^。]{0,50}(?:ではなく|ではない|(?:と)?同一神とは断定しない|(?:と)?同一神と確定せず|との比較|比較検討対象|(?:操業)?年代は未照合|未照合のため|今後の検証課題|か近世|別の問題|直接証拠が(?:ない|不足|なく)|直結しない|確認がな(?:い|く)|未確定)`,
      ).test(statement) || new RegExp(`近隣の「?[^。」]{0,16}${escaped}`).test(statement);
    if (isNegatedOrUncertainClassicalRef) {
      return true;
    }
    if (matchedToken === "神籠石" && /(?:結界|古縁起|借宿伝承)/.test(statement)) {
      return true;
    }
  }

  if (stratumCode === "syncretism") {
    const isContrastiveExclusion = new RegExp(
      `${escaped}[^。]{0,12}(?:よりも|とは?一線を画し|ではなく|ではない)`,
    ).test(statement);
    if (isContrastiveExclusion) {
      return true;
    }
    const isUndatedReservation =
      /(?:制作年代|成立年代|成立経緯|年代(?:・由来|由来)?)[^。]{0,20}(?:不明|不詳|未確認|分からな|分かりません)/.test(
        statement,
      );
    if (isUndatedReservation) {
      return true;
    }
  }

  if (stratumCode === "modern-reconstruction") {
    // 「神仏分離以前」「近代社格以前」などの否定・残存表現が含まれる場合
    const isSeparationExempt = /(?:神仏分離|近代社格|廃仏毀釈|明治維新)(?:以前|前|を免れ|を経ず|に先立ち|以前の)/.test(
      statement,
    );
    if (isSeparationExempt) {
      // ただし文中に別途、近代再編を示す積極語（官幣、国幣、招魂、護国神社、福岡藩、黒田、萩藩、毛利、合祀など）が存在しないか検証
      const hasOtherAffirmativeModernToken = /(?:官幣|国幣|招魂|護国神社|福岡藩|黒田|萩藩|毛利|合祀|昭和|大正)/.test(
        statement,
      );
      if (!hasOtherAffirmativeModernToken) {
        return true; // 除外（第5層としてはマッチさせない）
      }
    }
  }

  return false;
}

export function isClaimExclusivelyAlignedToStratum(
  claim: Claim,
  targetCode: StratumCode,
): boolean {
  if (!claim.historicalTime?.label) return false;
  let alignedCount = 0;
  let targetAligned = false;
  for (const def of BASE_STRATA_DEFINITIONS) {
    if (isClaimEraAlignedWithStratum(claim, def.code)) {
      alignedCount += 1;
      if (def.code === targetCode) {
        targetAligned = true;
      }
    }
  }
  return targetAligned && alignedCount === 1;
}
