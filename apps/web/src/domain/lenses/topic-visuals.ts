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
  "religion-syncretism": {
    topicId: "religion-syncretism",
    imageUrl: "/maps/topic-visuals/religion-syncretism.webp",
    bytes: 139474,
    alt: "霧深い九州の霊山で岩壁の磨崖仏と注連縄を張った自然磐座、石段上の山岳堂宇が並存する象徴イメージ",
    caption:
      "深い霊山の霧の中で自然の磐座（神祇）と岩壁の磨崖仏・修験山岳堂宇（仏教）がひとつの聖域に重層する、神仏習合と本地垂迹の信仰景観。",
    eraTag: "奈良〜中世",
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
