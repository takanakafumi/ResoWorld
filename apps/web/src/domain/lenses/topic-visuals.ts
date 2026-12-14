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
  "chikuzen-homan-shugendo-preset": {
    topicId: "chikuzen-homan-shugendo-preset",
    imageUrl: "/maps/topic-visuals/chikuzen-homan-shugendo-preset.webp",
    bytes: 84654,
    alt: "宝満山山頂の巨大な花崗岩磐座の岩頭に佇む素木の上宮社殿と手彫り石段、眼下に雲海と九州修験の連峰を望む象徴イメージ",
    caption:
      "宝満山山頂の巨岩磐座（竈門神社上宮）と急峻な修験石段――中宮跡・下宮大山寺跡から英彦山・求菩提山・若杉山へと連なる九州修験霊山網。",
    eraTag: "飛鳥〜中世（宝満山・九州修験）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "izumo-kunitsukami-corridor": {
    topicId: "izumo-kunitsukami-corridor",
    imageUrl: "/maps/topic-visuals/izumo-kunitsukami-corridor.webp",
    bytes: 128584,
    alt: "朝霧をまとった円錐形の神奈備山の麓に聳える古式大社造の素木社殿と千木・鰹木、古杉の白砂境内の象徴イメージ",
    caption:
      "神奈備の霊峰を背に聳える大社造の威容――出雲大社を中枢に、朝倉の大己貴神社・安芸厳島・大和三輪（大神神社）を結ぶ国津神信仰の西日本回廊。",
    eraTag: "古代（出雲〜筑前朝倉〜大和三輪）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "ichinomiya-western-preset": {
    topicId: "ichinomiya-western-preset",
    imageUrl: "/maps/topic-visuals/ichinomiya-western-preset.webp",
    bytes: 154540,
    alt: "古杉並木の直進参道から苔むす石造太鼓橋と石鳥居を越え、端正な楼門と社殿へ至る西国一宮の象徴イメージ",
    caption:
      "古杉並木の一直線の参道・石橋・楼門が示す公的格式――国司の着任参拝と令制国の地域統合を体現した諸国一宮の広域祭祀ネットワーク。",
    eraTag: "平安後期〜中世（令制国・諸国一宮）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "munakata-three-shrines": {
    topicId: "munakata-three-shrines",
    imageUrl: "/maps/topic-visuals/munakata-three-shrines.webp",
    bytes: 170534,
    alt: "玄界灘を見下ろす絶海孤島の巨大な苔むす岩陰磐座の下に、銅鏡・金銅製指環と馬具金具・瑠璃玉・勾玉が捧げられた象徴イメージ",
    caption:
      "絶海の孤島・沖ノ島の岩上・岩陰磐座に捧げられた銅鏡・金銅馬具・玉類――沖津宮・中津宮・辺津宮の三宮軸で海路を守った古代国家祭祀。",
    eraTag: "古墳〜奈良時代（4〜9世紀・沖ノ島）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "fukuoka-naka-hie-preset": {
    topicId: "fukuoka-naka-hie-preset",
    imageUrl: "/maps/topic-visuals/fukuoka-naka-hie-preset.webp",
    bytes: 88642,
    alt: "博多湾へ蛇行する那珂川沿いの低台地に建つ柵列に囲まれた6世紀高床倉庫群（那津官家）と、左手に鎮座する前方後円墳の象徴イメージ",
    caption:
      "博多湾岸と内陸平野を繋ぐ那珂・比恵台地の結節構造――弥生拠点・那珂八幡古墳・東光寺剣塚古墳から柵列を巡らせた比恵高床倉庫群（那津官家仮説）への再編。",
    eraTag: "弥生〜6世紀（那珂・比恵・那津官家）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "early-modern-port-network-preset": {
    topicId: "early-modern-port-network-preset",
    imageUrl: "/maps/topic-visuals/early-modern-port-network-preset.webp",
    bytes: 116348,
    alt: "高台の都市神社の石鳥居と石灯籠越しに見下ろす、瓦屋根の町家・なまこ壁蔵・石積雁木波止場と和船が並ぶ近世海港の象徴イメージ",
    caption:
      "高台の都市神社（諏訪神社・松森天満宮等）から町家・土蔵・石積波止場の港湾を見下ろす構図――平戸・長崎・鞆の浦を結んだ近世対外管理と都市公共記憶。",
    eraTag: "近世〜近代初頭（平戸・長崎・鞆の浦）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "yamatai-politics": {
    topicId: "yamatai-politics",
    imageUrl: "/maps/topic-visuals/yamatai-politics.webp",
    bytes: 68606,
    alt: "木柵と濠に囲まれた基壇上に建つ弥生大型高床議事殿と望楼、背後に朝霧の平野と海を望む伊都国一大率拠点の象徴イメージ",
    caption:
      "木柵と濠に守られた大型高床庁舎と望楼――『魏志倭人伝』に記された伊都国一大率の外交・監察拠点と、卑弥呼共立・奴国・狗奴国をめぐる3世紀倭国の政治力学。",
    eraTag: "弥生後期（3世紀・伊都国・邪馬台国）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "yayoi-archaeology-preset": {
    topicId: "yayoi-archaeology-preset",
    imageUrl: "/maps/topic-visuals/yayoi-archaeology-preset.webp",
    bytes: 105876,
    alt: "朝霧の平野に広がる二重の環濠と木柵、竪穴住居群・高床倉庫群、隣接地に築かれた方形墳丘墓を一望する弥生拠点集落の象徴イメージ",
    caption:
      "環濠・木柵・竪穴住居・高床倉庫群と首長の方形墳丘墓が一体となった弥生中核都市――吉野ヶ里・平塚川添・伊都・奴国と近畿拠点（唐古・鍵、纒向）の空間構造比較。",
    eraTag: "弥生中期〜後期（紀元前2〜後3世紀）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "sankakubuchi-alliance-preset": {
    topicId: "sankakubuchi-alliance-preset",
    imageUrl: "/maps/topic-visuals/sankakubuchi-alliance-preset.webp",
    bytes: 113462,
    alt: "前期古墳の竪穴式石室の板石上に、水銀朱の痕跡を帯びて並んだ同一鋳型による3面の青緑錆三角縁神獣鏡（同笵鏡）の象徴イメージ",
    caption:
      "同一鋳型から鋳造された3面の三角縁神獣鏡（同笵鏡）と石室の水銀朱――黒塚・椿井大塚山・備前車塚・石塚山を結んだ初期ヤマト王権の威信財分有同盟。",
    eraTag: "古墳前期（3世紀後半〜4世紀）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "miyajima-patronage-and-space": {
    topicId: "miyajima-patronage-and-space",
    imageUrl: "/maps/topic-visuals/miyajima-patronage-and-space.webp",
    bytes: 78872,
    alt: "満潮の海面上に建つ平安寝殿造の朱塗り廻廊・蔀戸と平舞台、水面へ映り込む社殿建築の象徴イメージ",
    caption:
      "平清盛が瀬戸内海上に移植した平安貴族の寝殿造（朱塗り廻廊・蔀戸・平舞台）――日宋貿易と平氏政権の権力基盤としての厳島庇護・造営空間。",
    eraTag: "平安末期（12世紀・平氏政権）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "hagi-domain-politics": {
    topicId: "hagi-domain-politics",
    imageUrl: "/maps/topic-visuals/hagi-domain-politics.webp",
    bytes: 110074,
    alt: "日本海を望む萩の海岸丘陵に立つ玄武岩積みの萩反射炉と、背後の黒松林・瓦屋根の藩営工房の象徴イメージ",
    caption:
      "日本海を望む丘に築かれた安政期の萩反射炉と藩営工房――明倫館の人材育成から海防危機・西洋製鉄・造船技術導入へ踏み出した幕末長州藩の近代化政策。",
    eraTag: "幕末（1856年・長州藩政改革）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "setouchi-polity-integration-preset": {
    topicId: "setouchi-polity-integration-preset",
    imageUrl: "/maps/topic-visuals/setouchi-polity-integration-preset.webp",
    bytes: 92032,
    alt: "広大な周濠を巡らせた5世紀の巨大前方後円墳が沿岸平野を制し、その先の朝霧の瀬戸内海・島嶼水道を古代準構造船が往来する象徴イメージ",
    caption:
      "沿岸平野を制する巨大前方後円墳と瀬戸内海上の島嶼航路――玄界灘海人祭祀提携・筑紫君磐井の対立・豊前の時代区分・吉備巨大勢力再編・難波大和中枢を対比する列島統合構造。",
    eraTag: "古墳時代〜7世紀（北部九州〜吉備〜難波・大和）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "genpei-dannoura-network": {
    topicId: "genpei-dannoura-network",
    imageUrl: "/maps/topic-visuals/genpei-dannoura-network.webp",
    bytes: 124658,
    alt: "急潮が渦巻く関門海峡・壇ノ浦の朝霧の海上に、楯を並べた12世紀の木造軍船と紅白の旗指物が浮かぶ源平合戦の象徴イメージ",
    caption:
      "急潮の関門海峡・壇ノ浦と瀬戸内海壇――平清盛の厳島造営から安徳天皇・平知盛ら平家一門と源義経・緒方惟義ら追討軍が激突した源平合戦の人物相関網。",
    eraTag: "平安末期（1185年・源平合戦・壇ノ浦）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "jinmu-yamato-conquest-preset": {
    topicId: "jinmu-yamato-conquest-preset",
    imageUrl: "/maps/topic-visuals/jinmu-yamato-conquest-preset.webp",
    bytes: 109024,
    alt: "朝霧の美々津・瀬戸内海路へ東進する古代木造船団と、松林の岬から望む幾重もの島嶼海峡の象徴イメージ",
    caption:
      "日向美々津から豊後・筑紫・安芸・吉備の瀬戸内航路を経て、熊野迂回・八咫烏先導・大和橿原即位へ至る王権創始サーガ（神武東征）。",
    eraTag: "神話・伝承（日向美々津〜瀬戸内〜大和橿原）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "hyuga-umiyamasachi-route": {
    topicId: "hyuga-umiyamasachi-route",
    imageUrl: "/maps/topic-visuals/hyuga-umiyamasachi-route.webp",
    bytes: 107574,
    alt: "朝凪の日南海岸に広がる波状岩（鬼の洗濯板）と海食洞の断崖、潮だまり脇の岩棚に置かれた古式釣針の象徴イメージ",
    caption:
      "青島の鬼の洗濯板（綿津見宮帰還）から鵜戸の海食洞産殿、宮崎神宮へ連なる日南海岸――海幸彦・山幸彦神話が地形と結びつく南九州の海辺回廊。",
    eraTag: "神代伝承（日南海岸・青島〜鵜戸〜宮崎）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "izumo-kunitsukami-preset": {
    topicId: "izumo-kunitsukami-preset",
    imageUrl: "/maps/topic-visuals/izumo-kunitsukami-preset.webp",
    bytes: 42570,
    alt: "朝霧の日本海を望む出雲・稲佐の浜の砂浜に屹立する黒松の巨岩島（弁天島）と静かな波打ち際の象徴イメージ",
    caption:
      "稲佐の浜の岩礁と波打ち際を舞台に、建御雷神との国譲り談判とオオクニヌシ・コトシロヌシの幽政が交錯する出雲大社・美保神社・神魂神社の神話空間。",
    eraTag: "記紀・出雲国風土記神話（稲佐の浜・出雲）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "matsuroi-kyushu-comparison-preset": {
    topicId: "matsuroi-kyushu-comparison-preset",
    imageUrl: "/maps/topic-visuals/matsuroi-kyushu-comparison-preset.webp",
    bytes: 159096,
    alt: "朝霧の渓谷と平野を見下ろす九州中北部の火山性岩壁・古樹の森と、苔むす在地首長の岩場拠点の象徴イメージ",
    caption:
      "中央の『日本書紀』と在地記憶を留める『風土記』のあいだで多層的に描かれる九州の在地首長・土蜘蛛伝承（田油津媛・羽白熊鷲・神夏磯媛・筑紫君磐井ら）の比較構造。",
    eraTag: "古代伝承〜6世紀（北部・中部九州『記紀』×『風土記』）",
    sourceKind: "symbolic-ai",
    disclaimer: TOPIC_VISUAL_DISCLAIMER,
  },
  "nagoya-genkai-castle-network-preset": {
    topicId: "nagoya-genkai-castle-network-preset",
    imageUrl: "/maps/topic-visuals/nagoya-genkai-castle-network-preset.webp",
    bytes: 127392,
    alt: "朝日の玄界灘海峡と島々を見下ろす名護屋城風の野面積み石垣と、入江奥に広がる近世城下町・外堀・寺町と海城天守の象徴イメージ",
    caption:
      "玄界灘の朝鮮海峡を見据える名護屋城・名島城の海峡動員拠点から、慶長初頭の破城・資材転用を経て唐津城（外堀・西寺町・唐津神社）と福岡城（名島引け）へ転換した近世城下町再編網。",
    eraTag: "戦国末〜江戸初期（1588〜1608年）",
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

export function listRegisteredTopicVisuals(): readonly LensTopicVisual[] {
  return Object.values(TOPIC_VISUALS_BY_ID);
}
