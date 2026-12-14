import type { SacredSiteStratigraphyProfile } from "../source-evaluation";

/**
 * 西日本・豊前国東エリアの独立奥宮・国重文霊場プロファイル（ADR-0030 基準5・基準9 / Issue #78）
 */
export const WESTERN_JAPAN_OKUMIYA_STRATIGRAPHY_PROFILES: readonly SacredSiteStratigraphyProfile[] = [
  {
    id: "stratigraphy-miyajima-miyama-jinja",
    primarySpotIds: ["spot-import-ce8f62f9"],
    primarySpotNames: ["御山神社"],
    targetSpotIds: ["spot-import-ce8f62f9"],
    targetRegion: "広島",
    spotNames: ["御山神社", "厳島神社 奥宮 御山神社"],
    title: "宮島 御山神社（弥山山頂） 巨岩奥宮・旧三鬼堂から明治神仏分離の層構造",
    summary:
      "神体山・弥山の山頂部、大きな巌の上の僅かな平地に本殿三棟が品字形に並ぶ厳島神社の奥宮（境外摂社）。明治初年の神仏分離以前は三鬼大権現を祀る山岳修験・神仏習合の「三鬼堂」がこの地に鎮座していたが、神仏分離後に三鬼堂が弥山本堂近くへ移され、現在地は宗像三女神を一柱ずつ祀る厳島神社奥宮「御山神社」へ再編された。",
    currentDeities:
      "市杵島姫命（中央殿）・田心姫命（左殿）・湍津姫命（右殿）（厳島神社奥宮・例祭2月1日）",
    claimedOrigin: {
      statement:
        "厳島神社の奥宮として弥山山頂部の巨岩（磐座）に鎮座し、古来より神体山信仰の核心を成したと伝えられる。",
      sourceTitle: "嚴島神社公式『摂社・末社（御山神社）』",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "嚴島神社公式由緒",
        targetEra: "鎮座年月不詳（神体山奥宮）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "嚴島神社公式および弥山山岳信仰史によれば、弥山山頂部の巨岩磐座空間は中世〜近世にかけて三鬼大権現を祀る修験・神仏習合の「三鬼堂」として崇敬され、明治初年の神仏分離により三鬼堂が弥山本堂付近へ遷座したのち、宗像三女神の奥宮「御山神社」として再編された。",
      sourceTitle: "嚴島神社公式『摂社・末社』・宮島弥山三鬼堂神仏分離史",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "嚴島神社公式・近代社寺再編記録",
        targetEra: "先史巨岩景観・中近世（三鬼堂）〜明治神仏分離",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "弥山山頂部の大きな巌の上に、一間社流造・丹塗り・檜皮葺の本殿三棟が品字形に並び、例祭（2月1日）が厳島神社境外摂社として継承されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "先史〜古代（基底層）",
        description:
          "弥山山頂部の巨岩・磐座群を神体とする山岳自然崇拝の場。",
        certaintyTier: "A",
      },
      {
        era: "中世〜近世（神仏習合期）",
        description:
          "弥山の守護神・三鬼大権現を祀る山岳修験の「三鬼堂」がこの山頂巨岩区画に鎮座し、平清盛ら武家の崇敬を受けた。",
        certaintyTier: "A",
      },
      {
        era: "明治初年（神仏分離・再編）",
        description:
          "神仏分離令により三鬼堂が弥山本堂近くへ移され、跡地に宗像三女神を祀る厳島神社奥宮「御山神社」が整備された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "弥山山頂部（標高535m付近）に露出する花崗岩巨岩・磐座群の上に本殿三棟が品字形に建つ山岳奥宮景観。",
      features: [
        "弥山山頂巨岩（磐座・神体山）",
        "品字形三棟本殿（厳島神社奥宮）",
        "旧三鬼堂鎮座地（神仏分離の現場）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["厳島神社社家", "大聖院・弥山修験"],
      routeAndPoliticalContext:
        "海浜の厳島神社本殿から弥山原始林を経て登拝する垂直聖域の頂点であり、中世山岳修験と明治神仏分離の転換を体現する奥宮核。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-usa-omoto-jinja",
    primarySpotIds: ["omoto-jinja"],
    primarySpotNames: ["御許山・大元神社"],
    targetSpotIds: ["omoto-jinja"],
    targetRegion: "宇佐",
    spotNames: [
      "御許山・大元神社",
      "御許山 大元神社",
      "宇佐神宮 大元神社",
      "御許山",
    ],
    title: "宇佐神宮奥宮 御許山・大元神社 三巨石磐座・大元六坊から明治維新再編の層構造",
    summary:
      "宇佐神宮の南東約6km・標高647mの御許山（馬城峰）九合目〜山頂に鎮座する宇佐神宮の奥宮。本殿を持たず拝殿背後の禁足地にある三柱の巨石磐座を御神体として比売大神（三女神）を祀る。神仏習合期には山上に「大元六坊」が営まれ国東半島・六郷満山峯入りの起点となったが、明治元年（1868年）の維新動乱で大元六坊が焼失し、現在は拝殿と石垣・霊泉・峯入り準備儀礼が継承されている。",
    currentDeities: "比売大神（多岐津姫命・市杵島姫命・多紀理姫命）（宇佐神宮奥宮）",
    claimedOrigin: {
      statement:
        "神代に比売大神（三女神）が御許山山頂の三巨石へ降臨し、6世紀に八幡神が小倉山へ遷る前の霊行の地となったと伝える宇佐神宮縁起伝承。",
      sourceTitle: "宇佐神宮縁起・『八幡宇佐宮御託宣集』・観光庁多言語解説DB",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "鎌倉後期『八幡宇佐宮御託宣集』・自治体公式解説",
        targetEra: "先史・古代伝承",
      },
    },
    oldestAttestedRecord: {
      statement:
        "宇佐市公式・観光庁多言語解説DBによれば、御許山山頂禁足地の三巨石磐座を本殿とする原初的山岳祭祀を基底に、中世〜近世の神仏習合期には山上に「大元六坊」が置かれて国東・六郷満山峯入りの出発儀礼（護摩・準備祭祀）の拠点となり、明治元年（1868年）の維新動乱に伴う焼失を経て大元神社として再編された。",
      sourceTitle: "国土交通省観光庁『地域観光資源の多言語解説文DB（R3-00244）』・宇佐市公式",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "宇佐市公式・観光庁DB・近代維新記録",
        targetEra: "先史磐座・中世神仏習合（大元六坊）〜明治元年（1868年）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "本殿を設けず三巨石磐座の禁足地を拝する拝殿構造と、旧大元六坊の石垣・霊泉・石造物が山上に現存し、現在も六郷満山峯入りの起点儀礼が行われている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "先史〜古代（基底層）",
        description:
          "御許山（標高647m）山頂の三巨石磐座と山体そのものを御神体・禁足地とする原初的山岳祭祀。",
        certaintyTier: "A",
      },
      {
        era: "中世〜近世（神仏習合・六郷満山）",
        description:
          "山上に「大元六坊」が営まれ、宇佐神宮と国東半島「六郷満山」を結ぶ峯入り修験・護摩儀礼の拠点として機能。",
        certaintyTier: "A",
      },
      {
        era: "明治元年（1868年・維新再編）",
        description:
          "明治維新期の武力衝突（御許山騒動）および神仏分離に伴い大元六坊が焼失・廃絶し、宇佐神宮奥宮・大元神社として再編された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "標高647mの御許山山頂禁足地に鎮座する三巨石の磐座（神体山）および旧大元六坊の石垣・霊泉遺構。",
      features: [
        "山頂禁足地の三巨石磐座（本殿なき拝殿構造）",
        "旧大元六坊の石垣・霊泉遺構",
        "宇佐神宮上宮からの遥拝軸（約6km）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["宇佐氏・宇佐神宮社家", "大元六坊・六郷満山修験"],
      routeAndPoliticalContext:
        "宇佐神宮と国東半島六郷満山を連結する山岳信仰の原点であり、原初磐座・中世修験・明治維新の三層が凝縮する奥宮核。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "composite",
  },
  {
    id: "stratigraphy-kumano-magaibutsu",
    primarySpotIds: ["kumano-magaibutsu"],
    primarySpotNames: ["熊野磨崖仏"],
    targetSpotIds: ["kumano-magaibutsu"],
    targetRegion: "国東",
    spotNames: ["熊野磨崖仏"],
    title: "国東 熊野磨崖仏 平安後期〜鎌倉期の国重文磨崖彫刻と熊野権現社の層構造",
    summary:
      "大分県豊後高田市田染平野・鋸山山懐の熊野権現社境内の凝灰岩岩壁に南面して造顕された国内最大級の磨崖仏（不動明王像現長約8.30m・大日如来像現長約6.80m、頭上に三種の梵字曼荼羅）。平安時代後期〜鎌倉時代の制作とみなされ、昭和30年（1955年）に国指定史跡、昭和39年（1964年）に国指定重要文化財へ指定された。",
    currentDeities: "不動明王像・大日如来像（熊野権現社境内・六郷満山密教霊場）",
    claimedOrigin: {
      statement:
        "鳥居から磨崖仏へ至る自然石の乱積石段は、昔「鬼が一夜にして99段築いた」とする民間伝承（重みC）を伝え、国東「鬼が仏になった里」の象徴とされる。",
      sourceTitle: "豊後高田市公式観光・地域伝承",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世〜現代地域伝承",
        targetEra: "中世伝承（鬼の石段）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文化庁『国指定文化財等データベース』および『文化遺産オンライン』によれば、鋸山山懐の熊野権現社境内の岩壁に彫られた不動明王像（現長約8.30m）と大日如来像（現長約6.80m・頭上三種梵字曼荼羅）は平安時代後期〜鎌倉時代の造顕とされる国内最大級の磨崖仏である。",
      sourceTitle: "文化庁『国指定文化財等データベース（史跡401/2878）』・『文化遺産オンライン（193356）』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "平安時代後期〜鎌倉時代（彫刻実物）",
        targetEra: "平安後期〜鎌倉時代（11〜13世紀）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "不動明王像・大日如来像の磨崖仏実物および乱積石段・熊野権現社が現存し、昭和30年（1955年）2月15日に国指定史跡、昭和39年（1964年）5月26日に国指定重要文化財（彫刻）へ指定されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "平安時代後期〜鎌倉時代（11〜13世紀）",
        description:
          "六郷満山密教・熊野権現信仰の展開の中で、鋸山山懐の岩壁に不動明王像（約8.3m）・大日如来像（約6.8m）および梵字曼荼羅が造顕された。",
        certaintyTier: "A",
      },
      {
        era: "昭和30年（1955年）〜昭和39年（1964年）",
        description:
          "昭和30年に国指定史跡（熊野磨崖仏 附 元宮磨崖仏及び鍋山磨崖仏）、昭和39年に国指定重要文化財（彫刻）へ指定され、平成8年（1996年）に追加指定された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "鋸山山懐の自然岩壁に直彫りされた国内最大級の磨崖仏群と自然石乱積石段。先史考古遺構は未確認であり、平安後期〜鎌倉期の密教磨崖仏と熊野権現空間を確実な中核層とする。",
      features: [
        "不動明王磨崖仏（現長約8.30m・国重文）",
        "大日如来磨崖仏・三種梵字曼荼羅（現長約6.80m・国重文）",
        "自然石乱積石段（鬼の一夜築造伝承）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["六郷満山天台修験", "田染荘在地信仰圏"],
      routeAndPoliticalContext:
        "宇佐神宮荘園「田染荘」と国東半島六郷満山を結ぶ谷奥の密教・熊野権現複合霊場。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
];
