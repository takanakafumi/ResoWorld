export type LensTopicVisualSourceKind = "dem-assisted-ai" | "symbolic-ai";

export type LensTopicVisual = {
  topicId: string;
  imageUrl: string;
  bytes: number;
  alt: string;
  caption: string;
  eraTag: string;
  sourceKind: LensTopicVisualSourceKind;
  demReferenceSpotId?: string;
  disclaimer: string;
};

export const TOPIC_VISUAL_DISCLAIMER =
  "※ トピックの空間構造・時代背景を直感的に掴むための象徴イメージ（生成AI補完）です。一次観察・史料根拠は下の構造図および各地点インスペクタをご確認ください。";

const TOPIC_VISUALS_BY_ID: Readonly<Record<string, LensTopicVisual>> = {
  "dazaifu-defense-preset": {
    topicId: "dazaifu-defense-preset",
    imageUrl: "/maps/topic-visuals/dazaifu-defense-preset.webp",
    bytes: 83830,
    alt: "水城大堤と外濠、背後の大野城稜線から上がる狼煙、盆地奥の大宰府政庁群を俯瞰した象徴イメージ",
    caption:
      "水城大堤・外濠・官道木門が平野の狭隘部を塞ぎ、左稜線の大野城（狼煙）と背後の大宰府政庁群が連動する「軍事防衛×外交統治」の空間二重性。",
    eraTag: "飛鳥後期（664年〜）",
    sourceKind: "dem-assisted-ai",
    demReferenceSpotId: "spot-mizuki-fortification",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "marine-deities-preset": {
    topicId: "marine-deities-preset",
    imageUrl: "/maps/topic-visuals/marine-deities-preset.webp",
    bytes: 83422,
    alt: "玄界灘の黒松と注連縄の磐座を望む岬から、沖ノ島影へ向けて漕ぎ出す3隻の古代準構造船の象徴イメージ",
    caption:
      "玄界灘の潮境と注連縄の磐座から絶海神域・沖ノ島へ漕ぎ出す3隻の準構造船――宗像氏（宗像三女神）・阿曇氏（綿津見三神）・津守氏（住吉三神）の三系統。",
    eraTag: "古墳〜古代（4〜7世紀頃）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "usa-rokugo-syncretism-preset": {
    topicId: "usa-rokugo-syncretism-preset",
    imageUrl: "/maps/topic-visuals/usa-rokugo-syncretism-preset.webp",
    bytes: 139474,
    alt: "国東・六郷満山の霧深い谷間で、岩壁の磨崖仏と注連縄を張った自然磐座、乱積石段上の山岳堂宇が重層する象徴イメージ",
    caption:
      "宇佐八幡・八幡大菩薩を求心核に、国東半島の岩壁磨崖仏（熊野磨崖仏）・自然磐座・乱積石段と山岳寺院（両子寺・富貴寺）がひとつの宇宙観に溶け合う神仏習合景観。",
    eraTag: "奈良〜中世（宇佐・国東六郷満山）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "ancient-chieftains-network": {
    topicId: "ancient-chieftains-network",
    imageUrl: "/maps/topic-visuals/ancient-chieftains-network.webp",
    bytes: 135264,
    alt: "筑後・八女岩戸山古墳の別区儀礼空間に並ぶ武装石人・石馬と円筒埴輪列、背後に前方後円墳と朝霧の丘陵を望む象徴イメージ",
    caption:
      "八女・岩戸山古墳の別区（政庁・裁判儀礼空間）に林立する武装石人・石馬と円筒埴輪列――筑紫君磐井ら北部九州の在地・海人首長層とヤマト王権の対峙と同盟。",
    eraTag: "古墳後期（5〜7世紀）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "prehistoric-supply-chain-preset": {
    topicId: "prehistoric-supply-chain-preset",
    imageUrl: "/maps/topic-visuals/prehistoric-supply-chain-preset.webp",
    bytes: 76718,
    alt: "朝霧の海辺を望む古代木造工房の作業台に並ぶ糸魚川ヒスイ勾玉・水銀朱・伽耶鉄鋌束・出雲碧玉管玉と車輪石の象徴イメージ",
    caption:
      "糸魚川のヒスイ勾玉、阿波若杉山・紀伊丹生の水銀朱、朝鮮半島伽耶の鉄鋌、出雲花仙山の碧玉管玉・車輪石――4大戦略資源を結んだ古代列島の長距離サプライチェーン。",
    eraTag: "弥生〜古墳時代（列島広域交易）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
};

export function resolveTopicVisual(topicId: string): LensTopicVisual | null {
  if (!Object.prototype.hasOwnProperty.call(TOPIC_VISUALS_BY_ID, topicId)) {
    return null;
  }
  return TOPIC_VISUALS_BY_ID[topicId] ?? null;
}

export function hasTopicVisual(topicId: string): boolean {
  return resolveTopicVisual(topicId) !== null;
}

export function listRegisteredTopicVisuals(): readonly LensTopicVisual[] {
  return Object.values(TOPIC_VISUALS_BY_ID);
}
