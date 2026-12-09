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
  "jingu-kogo-legend-preset": {
    topicId: "jingu-kogo-legend-preset",
    imageUrl: "/maps/topic-visuals/jingu-kogo-legend-preset.webp",
    bytes: 145346,
    alt: "古式茅葺の橿日宮風木造社殿と綾杉の大樹、白砂の祭祀結界、背後の朝霧の博多湾に浮かぶ古代準構造船の象徴イメージ",
    caption:
      "長門豊浦宮から橿日宮（香椎）の神託・綾杉、久山・宇美・筥崎の降誕伝承を経て玄界灘の海上遠征へと連なる筑紫王権サーガ。",
    eraTag: "古墳前期伝承（4〜5世紀頃）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "hyuga-mythology-preset": {
    topicId: "hyuga-mythology-preset",
    imageUrl: "/maps/topic-visuals/hyuga-mythology-preset.webp",
    bytes: 78562,
    alt: "朝日の雲海の上に連なる霧島・高千穂の火山稜線と、山頂尾根に注連縄を巡らせた自然の溶岩磐座の象徴イメージ",
    caption:
      "雲海を突き抜ける霧島・高千穂の火山峰と尾根の磐座――天孫降臨からニニギ・ホオリ・ウガヤフキアエズへと続く日向三代の神統譜空間。",
    eraTag: "神代伝承（霧島・高千穂〜日向）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "munakata-genealogy": {
    topicId: "munakata-genealogy",
    imageUrl: "/maps/topic-visuals/munakata-genealogy.webp",
    bytes: 159290,
    alt: "古杉の森を流れる清流と注連縄を張った苔むす磐座の傍らに、銅鏡・ヒスイ勾玉連・青銅剣が素木台に置かれた象徴イメージ",
    caption:
      "天安河の清流と磐座に象徴される誓約（うけい）神話――鏡・玉・剣の祭祀宝器から皇祖神（五男神）と宗像三女神が生まれる神統譜の起点。",
    eraTag: "記紀神話・古墳祭祀（宗像〜大和）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "ishin-figures-network": {
    topicId: "ishin-figures-network",
    imageUrl: "/maps/topic-visuals/ishin-figures-network.webp",
    bytes: 69950,
    alt: "萩・松下村塾風の土壁と畳の講義室に置かれた文机・和本・硯・広げられた西国絵図と一振りの刀、縁側奥の朝霧の庭の象徴イメージ",
    caption:
      "萩の小さな土壁の学舎（松下村塾）から吉田松陰の思想が芽吹き、高杉晋作・木戸孝允・坂本龍馬・西郷隆盛らの薩長同盟へと広がった維新志士網。",
    eraTag: "幕末（1857〜1868年）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "wajinden-route-comparison": {
    topicId: "wajinden-route-comparison",
    imageUrl: "/maps/topic-visuals/wajinden-route-comparison.webp",
    bytes: 83474,
    alt: "壱岐・対馬の島影を望む玄界灘の入江へ漕ぎ入る3世紀の準構造船と、松林の砂浜奥に並ぶ弥生高床倉庫群の象徴イメージ",
    caption:
      "対馬・壱岐を経て末盧・伊都・奴・不弥から邪馬台国へ至る『魏志倭人伝』の行程――海路と陸路の記述順と九州説・畿内説の比定比較。",
    eraTag: "弥生後期（3世紀・魏志倭人伝）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "setouchi-maritime-route-preset": {
    topicId: "setouchi-maritime-route-preset",
    imageUrl: "/maps/topic-visuals/setouchi-maritime-route-preset.webp",
    bytes: 108948,
    alt: "潮流が渦巻く瀬戸内海の狭水道と幾重もの島影、入江の石積波止場に帆柱を下ろして潮待ちする二艘の木造和船の象徴イメージ",
    caption:
      "関門海峡・周防灘から厳島・大三島・鞆の浦・吉備・難波へ――狭水道の急潮を読み、石積波止場で潮待ちを重ねて繋いだ瀬戸内海陸結節網。",
    eraTag: "古代〜近世（瀬戸内・周防灘航路）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "miyajima-current-paths": {
    topicId: "miyajima-current-paths",
    imageUrl: "/maps/topic-visuals/miyajima-current-paths.webp",
    bytes: 179386,
    alt: "厳島・弥山の原生林と巨大な花崗岩磐座のあいだを登る苔むした石段参道と、赤松の切れ間から望む朝霧の瀬戸内海の象徴イメージ",
    caption:
      "海辺の社殿から弥山原生林・花崗岩巨石群（磐座）へと続く石段登拝路――実歩行・歴史的参詣路・山岳修験の三層が重なる厳島の縦軸導線。",
    eraTag: "平安〜現代（厳島・弥山登拝路）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "ancient-highways-preset": {
    topicId: "ancient-highways-preset",
    imageUrl: "/maps/topic-visuals/ancient-highways-preset.webp",
    bytes: 98946,
    alt: "朝霧の平野を一直線に貫く側溝付きの古代直線官道と、道沿いの築地塀に囲まれた駅家（うまや）と駅馬の象徴イメージ",
    caption:
      "『延喜式』七道駅路に記された幅広の直線官道と30里ごとの駅家（うまや）――平城京・平安京と大宰府・諸国国府を最速で結んだ律令交通インフラ。",
    eraTag: "奈良〜平安時代（律令七道駅路）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "korasan-sacred-landscape-preset": {
    topicId: "korasan-sacred-landscape-preset",
    imageUrl: "/maps/topic-visuals/korasan-sacred-landscape-preset.webp",
    bytes: 139402,
    alt: "高良山中腹の苔むす7世紀神籠石列石と杉並木の石段、霧の奥の社殿、左眼下に広がる筑後川平野の象徴イメージ",
    caption:
      "7世紀古代山城「神籠石」の切石列石と杉林の石段が山腹の社殿へ連なり、眼下に筑後平野を一望する高良山の重層聖域（古墳・神籠石・高良大社・二十六ヶ寺）。",
    eraTag: "古墳〜近代（高良山・筑後一宮）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "miyajima-sacred-relations": {
    topicId: "miyajima-sacred-relations",
    imageUrl: "/maps/topic-visuals/miyajima-sacred-relations.webp",
    bytes: 63754,
    alt: "朝凪の満潮海面に佇む厳島大鳥居と海上回廊、背後に霧をまとって聳える弥山原生林の象徴イメージ",
    caption:
      "満潮の瀬戸内海面に浮かぶ大鳥居・海上社殿群と、背後に直接立ち上がる弥山の自然神域――海壇と霊峰が一体の軸を成す厳島の聖域景観。",
    eraTag: "平安〜現代（厳島・弥山神域）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "shikinaisha-network-preset": {
    topicId: "shikinaisha-network-preset",
    imageUrl: "/maps/topic-visuals/shikinaisha-network-preset.webp",
    bytes: 159394,
    alt: "古檜の森に鎮座する檜皮葺・千木鰹木付きの素木社殿と苔むす石鳥居、白砂の案上に置かれた幣帛（へいはく）の象徴イメージ",
    caption:
      "『延喜式神名帳』に登載された式内名神大社の威容と朝廷奉幣（幣帛）――古代交通回廊と連動して配置された律令国家の公式祭祀ネットワーク。",
    eraTag: "平安前期（927年・延喜式神名帳）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "archaic-local-shrines": {
    topicId: "archaic-local-shrines",
    imageUrl: "/maps/topic-visuals/archaic-local-shrines.webp",
    bytes: 157130,
    alt: "朝霧の棚田を見下ろす古墳丘上の大楠と注連縄・石積みに守られた素木の小祠、藁筵に置かれた土器群（粥占い）の象徴イメージ",
    caption:
      "記紀神話の主筋外で弥生墳丘墓や集落の鎮守の森に根ざし、素木の祠と土器の粥占い・地域祭礼を今へ繋ぐ共同体固有の古層地祇。",
    eraTag: "弥生〜中世（地域共同体・古層地祇）",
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
