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
  {
    id: "stratigraphy-korasan-honbo-ato",
    primarySpotIds: ["spot-kora-san-honbo-ato"],
    primarySpotNames: ["高良山本坊跡（蓮台院御井寺跡）"],
    targetSpotIds: ["spot-kora-san-honbo-ato"],
    targetRegion: "久留米市",
    spotNames: ["高良山本坊跡（蓮台院御井寺跡）", "高良山本坊跡", "蓮台院御井寺跡"],
    title: "高良山本坊跡（蓮台院御井寺跡）中世座主院政令中枢と明治神仏分離転用の層構造",
    summary:
      "福岡県久留米市御井町の高良山参道中腹（もみじ谷近傍）に位置する、旧天台宗「高良山蓮台院御井寺」の本坊跡。中世後期以降、高良山二十六ヶ寺と一山政令を統括した座主院・別当本坊であったが、明治2年（1869年）5月1日の神仏分離により「高良山陣屋」・久留米藩知事住居「高良山御殿」・旧宮司邸へ転用され、明治11〜12年（1878〜1879年）に麓へ御井寺が再興された。",
    currentDeities: "（寺院跡／旧高良山蓮台院御井寺本坊・天台宗別当座主院）",
    claimedOrigin: {
      statement:
        "高良山の神宮寺・高隆寺の系譜を継いで中世後期以降に蓮台院御井寺が高良山一山の統括別当座主となったとする山内縁起を背景に持つ。",
      sourceTitle: "『御井町誌』・『久留米市史』",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世山内記・近代市史",
        targetEra: "中世後期高良山座主院成立",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『久留米市史』および『御井町誌』によれば、中世後期以降に高良山二十六ヶ寺の座主・別当本坊として一山政令を司り、江戸初期の元和年間（1615〜1623年）には第50代座主寂源が高良山十景を選定した。明治2年（1869年）5月1日の神仏分離触書で旧御井寺蓮台院は「高良山陣屋」と改められ、のち高良山御殿・旧宮司邸へ転用、明治11〜12年に山麓で御井寺が再興された。",
      sourceTitle: "『久留米市史』・『御井町誌』・高良大社公式",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "中世後期〜元和年間（1615〜1623年）・明治2年（1869年）神仏分離",
        targetEra: "中世・近世天台別当本坊〜明治神仏分離転用",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "高良山中腹の「ひぐらしの門」や旧宮司邸門・石垣区画が本坊跡として現存し、山麓の御井町に再興御井寺が法灯を継いでいる。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "中世後期〜江戸時代",
        description:
          "高良山蓮台院御井寺の本坊・座主院として高良山二十六ヶ寺と山内政令を統括し、近世には座主寂源らの文化活動拠点となった。",
        certaintyTier: "A",
      },
      {
        era: "明治2年（1869年）〜明治12年（1879年）",
        description:
          "明治2年5月1日の神仏分離により「高良山陣屋」へ改組され、久留米藩知事住居「高良山御殿」や旧宮司邸へ転用されたのち、山麓に御井寺が再興された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "高良山中腹の石垣平坦地と旧門遺構。高良大社本宮の古代層とは独立し、中世〜近世天台本坊（L4）と明治神仏分離転用（L5）の二層を固有の層構造とする。",
      features: [
        "中世〜近世高良山一山政令の中枢・蓮台院御井寺本坊跡",
        "明治2年（1869年）神仏分離による高良山陣屋・旧宮司邸転用遺構",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["高良山座主蓮台院御井寺", "久留米藩有馬家"],
      routeAndPoliticalContext:
        "九州最大級の神仏習合山岳拠点であった高良山において、中世座主支配から明治神仏分離への転換を最も直接的に刻む本坊遺構。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-asakura-joshinin",
    primarySpotIds: ["spot-import-43d9c22c"],
    primarySpotNames: ["浄心院"],
    targetSpotIds: ["spot-import-43d9c22c"],
    targetRegion: "福岡県",
    spotNames: ["浄心院", "常住金剛山 浄心院"],
    title: "朝倉・常住金剛山 浄心院 真言密教と稲荷信仰が共存する現代神仏習合寺院の層構造",
    summary:
      "福岡県朝倉市平塚に所在する真言宗大覚寺派の寺院（常住金剛山 浄心院）。開山・浄心法尼が不動明王を感得して創建したと伝え、本堂に不動明王・十一面観音・大日如来・釈迦如来および平塚苦ぬき地蔵菩薩、境内に正一位真登麻丸稲荷大明神を祀り、現代に神仏習合を受け継ぐ霊場（九州八十八ヶ所百八霊場第90番・九州二十四地蔵霊場第8番）。",
    currentDeities: "身代わり不動明王・平塚苦ぬき地蔵菩薩・十一面観音・正一位真登麻丸稲荷大明神（真言宗大覚寺派・神仏習合）",
    claimedOrigin: {
      statement:
        "公式寺伝では開山の浄心法尼が当地で不動明王を感得して創建したと伝え、空海（弘法大師）筑紫巡錫の大根川伝説ゆかりの地とも語られるが、創建年の公的史料は未確認のため伝承枠（重みC）に分離する。",
      sourceTitle: "常住金剛山 浄心院公式（joshinin.jp）",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "公式寺伝",
        targetEra: "開山感得伝承（創建年代不詳）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "常住金剛山 浄心院公式および九州八十八ヶ所百八霊場・九州二十四地蔵霊場案内において、真言宗大覚寺派の寺院として不動明王・平塚苦ぬき地蔵菩薩と正一位真登麻丸稲荷大明神を併せ祀る神仏習合霊場として確認される。中世以前の一次史料は未確認のため過大な年代比定を行わない。",
      sourceTitle: "常住金剛山 浄心院公式・九州二十四地蔵霊場案内",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "現代公式記録・霊場札所案内",
        targetEra: "神仏習合系譜の現代霊場（創建年未確認）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡県朝倉市平塚780-1に本堂・地蔵堂・稲荷社が一体に維持され、護摩・仏祭と神祭の双方を斎行する神仏習合寺院として活動している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "現代霊場継承",
        description:
          "九州八十八ヶ所百八霊場第90番・九州二十四地蔵霊場第8番札所として、不動明王・地蔵菩薩と稲荷大明神の双方を祀る神仏習合形態を現代に保持している。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "筑後川流域・朝倉市平塚の寺院境内。先史・古代遺構や中世一次文書は未確認であり、密教と稲荷祭祀が融合した神仏習合系譜（L4）として誠実に位置づける。",
      features: [
        "真言宗大覚寺派本尊（不動明王・苦ぬき地蔵）と真登麻丸稲荷大明神の習合構成",
        "九州八十八ヶ所百八霊場第90番・九州二十四地蔵霊場第8番",
      ],
      certaintyTier: "B",
    },
    clanAndRouteContext: {
      clans: ["朝倉・平塚地域の信徒・霊場巡礼講"],
      routeAndPoliticalContext:
        "筑後平野北縁・朝倉において仏祭と神祭を分離せず継承する現代神仏習合寺院の参照点。",
      certaintyTier: "B",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-karatsu-kumanohara-jinja",
    primarySpotIds: ["spot-kumanohara-jinja"],
    primarySpotNames: ["熊野原神社"],
    targetSpotIds: ["spot-kumanohara-jinja"],
    targetRegion: "唐津",
    spotNames: ["熊野原神社"],
    title: "唐津・熊野原神社 城下西寺町南端の熊野権現鎮守と疫病除け伝承の層構造",
    summary:
      "佐賀県唐津市西寺町南端（旧塚崎往還沿い）に鎮座する神社（『佐賀県神社誌要』・平凡社『佐賀県の地名』）。熊野三山祭神に大山祇命・応神天皇・猿田彦命・神田五郎霊を併せ祀り、近世唐津城下町では富商中道屋築山家の鳥居献納や明治末年の町内祠奉遷など城下町の疫病消除鎮守として崇敬された。",
    currentDeities: "速玉男命・家津御子大神・夫須美大神・大山祇命・応神天皇・猿田彦命・神田五郎霊",
    claimedOrigin: {
      statement:
        "『佐賀県神社誌要』所収由緒は、不知火の霊光による「不知火神社」創建および天武天皇白鳳5年（676年相当）の疫癘流行時に胸白烏12羽が社頭の古木に飛来して熊野大神の神霊と示現し「熊野原神社」と改称したとする古伝承を記す（重みC分離）。",
      sourceTitle: "『佐賀県神社誌要』所収由緒",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近代『佐賀県神社誌要』",
        targetEra: "白鳳5年（676年相当）疫癘鎮静伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "平凡社『佐賀県の地名』（唐津城下・大石町・熊野原神社条）および『唐津神社社報』によれば、唐津城下町西寺町の南端・旧塚崎往還沿いに鎮座し、近世城下町の富商・中道屋築山家による鳥居献納や、明治末年の中町祠奉遷など唐津城下町の鎮守・熊野権現社として記録される。",
      sourceTitle: "平凡社『佐賀県の地名』・『佐賀県神社誌要』・『唐津神社社報』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "近世唐津城下町記録・明治末年奉遷・『佐賀県神社誌要』",
        targetEra: "熊野権現信仰（L4系譜）〜近世唐津城下町・近代鎮守",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "佐賀県唐津市西寺町1371-1に社殿・鳥居が現存し、唐津市街西寺町周辺の疫病消除・氏神鎮守として崇敬されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近世（唐津城下町期）",
        description:
          "唐津城下の西寺町南端・旧塚崎往還の要衝に鎮座し、大石町の富商・中道屋築山家による鳥居献納など町人社会の厚い信仰を受けた。",
        certaintyTier: "A",
      },
      {
        era: "明治末年〜現代",
        description:
          "明治末年に中町町内祠の奉遷を受け入れるなど近代唐津市街の神社再編に関わり、現代まで熊野権現・疫病消除の社として継承されている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "唐津城下西寺町南端の平坦地社地。近隣に菜畑遺跡・桜馬場遺跡があるが境内単体の発掘連続性は未確認であり、白鳳伝承は重みCに分離し、熊野権現信仰（L4）と近世城下町・近代再編（L5）を確実な層とする。",
      features: [
        "熊野三山権現・神田五郎霊合祀の疫病消除信仰",
        "近世唐津城下町西寺町南端の鎮守・富商鳥居献納記録（『佐賀県の地名』）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["唐津城下町人（西寺町・大石町中道屋築山家）", "唐津神社信仰圏"],
      routeAndPoliticalContext:
        "慶長以降の唐津城下町・西寺町寺院群の南端を画し、旧塚崎往還と城下町を結ぶ境界鎮守。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-karatsu-nishiteramachi",
    primarySpotIds: ["spot-karatsu-nishiteramachi-temples"],
    primarySpotNames: ["唐津・西寺町三寺院・高須熊雄の墓"],
    targetSpotIds: ["spot-karatsu-nishiteramachi-temples"],
    targetRegion: "唐津",
    spotNames: ["唐津・西寺町三寺院・高須熊雄の墓", "西寺町三寺院"],
    title: "唐津・西寺町三寺院（浄土寺・大聖院・長得寺）中世仏像・唐津社本地仏と城下寺院町の層構造",
    summary:
      "慶長7〜13年（1602〜1608年）の唐津城下町整備で防衛目的の寺院町として配置された西寺町の中核三寺院。大聖院には建徳2年（1371年）8月4日銘の唐津社本地堂本尊十一面観音や14世紀高麗仏（佐賀県指定）、長得寺に1300年前後の高麗仏（県指定）、浄土寺に古作木造阿弥陀如来立像（天保8年修復木札）および箱館新選組隊士・高須熊雄（1843〜1915）の墓所が伝存する。",
    currentDeities: "大聖院（十一面観音・高麗銅造如来坐像）／浄土寺（木造阿弥陀如来立像）／長得寺（高麗銅造菩薩坐像）",
    claimedOrigin: {
      statement:
        "寺沢広高による慶長唐津城下建設に際し、上松浦・名護屋・旧松浦党ゆかりの領内諸寺院を防衛外郭の西寺町へ集住配置した経緯を伝える。",
      sourceTitle: "平凡社『佐賀県の地名（唐津城下・唐津神社条）』",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世地誌・『佐賀県の地名』",
        targetEra: "中世末〜慶長城下町集住",
      },
    },
    oldestAttestedRecord: {
      statement:
        "平凡社『佐賀県の地名』所引の大聖院十一面観音胎内銘に「奉造立観世音形像一体、肥前国松浦西郷唐津社本地堂本尊事…建徳2年（1371年・南北朝時代）8月4日 大領主 幸阿」と明記される。また大聖院・長得寺に14世紀前後の高麗銅造仏像（県指定文化財）、浄土寺に天保8年（1837年）修復木札を伴う木造阿弥陀如来立像および幕末・明治の箱館新選組隊士高須熊雄（1843〜1915）の墓が現存する。",
      sourceTitle: "大聖院十一面観音建徳2年（1371年）胎内銘・平凡社『佐賀県の地名』・唐津市／佐賀県指定文化財",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "建徳2年（1371年）胎内銘・14世紀高麗仏・慶長城下町・天保8年木札・大正4年墓碑",
        targetEra: "南北朝・高麗仏伝来期〜近世唐津城下町・近代墓所",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "佐賀県唐津市西寺町に浄土寺・大聖院・長得寺の三寺院と指定文化財仏像群、および浄土寺境内の高須熊雄の墓が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "14世紀（建徳2年・1371年〜高麗仏伝来）",
        description:
          "松浦党一族の崇敬のもと唐津社本地堂本尊十一面観音が造立され、対馬・朝鮮海峡経由の高麗銅造仏像が上松浦の寺院へもたらされた。",
        certaintyTier: "A",
      },
      {
        era: "慶長年間（1602〜1608年）〜近代",
        description:
          "唐津藩主寺沢広高の城下町整備で西寺町に防御的寺院町が形成され、江戸後期（天保8年修復）を経て近代には唐津藩出身・箱館新選組の高須熊雄の墓所が浄土寺に営まれた。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "唐津城下町西郭の寺院集中地区。建徳2年（1371年）唐津社本地仏・高麗仏の中世層（L4）と、慶長城下町配置・天保修復・明治墓所の近世〜近代層（L5）が実物文化財によって裏付けられる。",
      features: [
        "大聖院十一面観音胎内銘（建徳2年・1371年・唐津社本地堂本尊）および14世紀高麗仏",
        "長得寺高麗銅造菩薩形坐像・浄土寺阿弥陀如来立像（天保8年修復木札）",
        "箱館新選組隊士・高須熊雄（1843〜1915）の墓所",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["上松浦党", "唐津藩寺沢氏・歴代譜代藩主"],
      routeAndPoliticalContext:
        "中世松浦党の朝鮮海峡交易と唐津社本地垂迹文化を、近世唐津藩の城下防衛寺院町が収容・伝世した仏教文化結節点。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-kagamiyama-aizenin",
    primarySpotIds: ["spot-aizenin-kagamiyama"],
    primarySpotNames: ["照鏡山 愛染院・奥の院（観音仏像群・岩壁祠）"],
    targetSpotIds: ["spot-aizenin-kagamiyama"],
    targetRegion: "唐津・鏡山",
    spotNames: ["照鏡山 愛染院・奥の院（観音仏像群・岩壁祠）", "照鏡山 愛染院", "愛染院"],
    title: "鏡山 照鏡山 愛染院・奥の院 昭和42年山頂移転と真言密教・岩壁窟祠の層構造",
    summary:
      "佐賀県唐津市鏡山の山頂付近に位置する真言宗醍醐派の寺院（唐津四国八十八ヶ所第30番札所）。郷土誌『末廬國』第128号に昭和42年（1967年）に鏡山山麓の矢作地区から山頂付近へ移転した記録があり、奥の院には自然岩壁を利用した岩壁祠と観音石仏群が安置される。",
    currentDeities: "愛染明王・観音菩薩石仏群（真言宗醍醐派・唐津四国八十八ヶ所第30番）",
    claimedOrigin: {
      statement:
        "鏡山山麓の矢作地区に源流を持ち、奥の院の岩壁祠については詳細な造立年代が未確認のため古代・中世への遡及を控え、密教修験系札所として記録する。",
      sourceTitle: "郷土誌『末廬國』第128号・現地確認",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "郷土誌『末廬國』第128号",
        targetEra: "昭和42年以前矢作地区所在（創建年未確認）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "郷土誌『末廬國』第128号の記録により、真言宗醍醐派・唐津四国八十八ヶ所第30番札所「照鏡山 愛染院」が昭和42年（1967年）に鏡山山麓の矢作地区から山頂付近へ移転したことが確認される。奥の院には自然岩壁を利用した岩壁祠と観音仏像群が存在する。",
      sourceTitle: "郷土誌『末廬國』第128号・現地遺構確認",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和42年（1967年）移転記録",
        targetEra: "真言密教札所系譜（L4）〜昭和42年山頂移転（L5）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "唐津市鏡山の山頂近傍に本堂および奥の院の岩壁祠・観音石仏群が現存し、鏡山山頂の密教信仰区画を形成している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "昭和42年（1967年）",
        description:
          "鏡山山麓の矢作地区から山頂付近の現在地へ移転し、真言宗醍醐派・唐津四国八十八ヶ所第30番札所として整備された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "鏡山山頂部の自然岩壁を利用した奥の院岩壁祠（建造年未確認）。鏡山山頂の先史・古代遺構とは分離し、密教札所系譜（L4）と昭和42年移転（L5）を確実な実層とする。",
      features: [
        "真言宗醍醐派・唐津四国八十八ヶ所第30番札所",
        "昭和42年（1967年）矢作地区からの山頂移転記録（『末廬國』第128号）",
        "奥の院の自然岩壁祠・観音石仏群",
      ],
      certaintyTier: "B",
    },
    clanAndRouteContext: {
      clans: ["真言宗醍醐派・唐津四国八十八ヶ所巡礼講"],
      routeAndPoliticalContext:
        "山麓の鏡神社・旧矢作地区と山頂展望域を結ぶ鏡山複合聖域の密教側山頂拠点。",
      certaintyTier: "B",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-tomonoura-kogarasu-jinja",
    primarySpotIds: ["spot-import-25b5bc32"],
    primarySpotNames: ["小烏神社"],
    targetSpotIds: ["spot-import-25b5bc32"],
    targetRegion: "広島県",
    spotNames: ["小烏神社"],
    title: "鞆の浦 小烏神社 慶長鍛冶屋町形成とふいご祭（鉄鋼祭）の層構造",
    summary:
      "広島県福山市鞆町後地（鞆の浦）に鎮座し「こがらっさん」の愛称で親しまれる鍛冶職人の鎮守社。創建年代は不詳（鍛冶職人氏神起源の口伝あり）だが、慶長年間の福島正則による鞆城下町整備で鍛冶屋町が形成され、現在も12月に例祭「ふいご祭（鉄鋼祭）」が斎行される。",
    currentDeities: "小烏神社祭神（鍛冶・鉄鋼職人の守護神）",
    claimedOrigin: {
      statement:
        "福山観光コンベンション協会公式案内では「創建は不明だが、古く鍛冶を生業とする人々が氏神として祀ったのが起源ではないかと言われ、また古戦場としても知られる」と伝承を紹介する（重みC分離）。",
      sourceTitle: "福山観光コンベンション協会公式案内",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "現代公式観光案内・地域伝承",
        targetEra: "鍛冶氏神起源伝承（創建年代不詳・重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福山観光コンベンション協会公式案内および鞆の浦城下町史によれば、慶長年間の福島正則による鞆城下町整備で周辺に鍛冶屋町が形成され、錨・船釘などを製造する鞆の鍛冶職人の氏神「こがらっさん」として崇敬された。現在も毎年12月に例祭「ふいご祭（鉄鋼祭）」が行われている。",
      sourceTitle: "福山観光コンベンション協会公式（id=107）・鞆の浦地域史",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "慶長年間鞆城下町整備〜現代ふいご祭",
        targetEra: "江戸時代初期（慶長鍛冶屋町）〜現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "広島県福山市鞆町後地1107-16の旧鍛冶屋町界隈に社殿が現存し、鞆の鉄鋼・錨鍛冶文化の象徴として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "慶長年間（17世紀初頭）〜現代",
        description:
          "福島正則による鞆城下町整備の中で鍛冶屋町が形成され、瀬戸内海運を支える船釘・錨鍛冶の鎮守として信仰が定着し、12月のふいご祭（鉄鋼祭）へと受け継がれている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "瀬戸内海潮待ち港・鞆の浦の旧鍛冶屋町社地。中世起源は伝承枠（重みC）に分離し、慶長城下町形成と鍛冶職能祭祀（L5）を確実な実層とする。",
      features: [
        "慶長年間鞆城下町・鍛冶屋町の職能鎮守（「こがらっさん」）",
        "12月例祭「ふいご祭（鉄鋼祭）」の継承",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["鞆の浦鍛冶職人集団", "広島藩福島氏（鞆城下整備）"],
      routeAndPoliticalContext:
        "瀬戸内海航路の要港・鞆の浦で船具・錨鍛冶を支えた近世職人町の氏神聖域。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-nabatake-site",
    primarySpotIds: ["spot-nabatake-matsurokan"],
    primarySpotNames: ["菜畑遺跡・末盧館"],
    targetSpotIds: ["spot-nabatake-matsurokan"],
    targetRegion: "唐津",
    spotNames: ["菜畑遺跡・末盧館", "菜畑遺跡"],
    title: "菜畑遺跡 縄文晩期〜弥生前期の日本最古級水田稲作遺跡の層構造",
    summary:
      "佐賀県唐津市菜畑に所在する国指定史跡（1983年指定）。1980〜1981年の発掘調査により縄文時代晩期後半（山ノ寺式期）から弥生時代前期にかけての畦畔・水路・取水口・炭化米・木製農具・石包丁が出土し、日本列島における最初期水田稲作の実態を実証した基準遺跡。",
    currentDeities: "（縄文晩期〜弥生前期 水田稲作遺跡・末盧館）",
    claimedOrigin: {
      statement:
        "1980〜1981年の唐津市教育委員会による発掘調査で縄文時代晩期後半の水田跡・炭化米・磨製石器群が確認され、朝鮮半島から北部九州への初期稲作伝来の最古級証拠として認定された。",
      sourceTitle: "唐津市教育委員会発掘調査報告書・文化庁『国指定文化財等データベース（菜畑遺跡）』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "1980〜1981年発掘調査・1983年国史跡指定",
        targetEra: "縄文時代晩期後半〜弥生時代前期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文化庁『国指定文化財等データベース（史跡 菜畑遺跡）』および唐津市教育委員会の発掘調査により、縄文時代晩期後半から弥生時代前期にかけての水田跡（矢板列・水路・畦畔）・炭化米・諸手鍬・石包丁・大陸系磨製石器が確認されている。",
      sourceTitle: "文化庁『国指定文化財等データベース（菜畑遺跡）』・唐津市教育委員会",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "縄文時代晩期〜弥生時代前期遺構（1983年国史跡指定）",
        targetEra: "縄文時代晩期後半〜弥生時代前期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "唐津市菜畑の史跡地に復元水田・竪穴住居およびガイダンス施設「末盧館」が整備され、出土農具・炭化米・土器が公開されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "縄文時代晩期後半〜弥生時代前期",
        description:
          "松浦川西岸の谷水田適地に矢板・水路を伴う初期水田が開かれ、大陸系農耕技術と在来縄文文化の接触・定着が展開した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "唐津市街西方の谷地形に広がる縄文晩期〜弥生前期の水田跡。純粋な先史農耕基盤層（L1）として位置づける。",
      features: [
        "縄文時代晩期後半〜弥生時代前期の水田跡（畦畔・矢板・水路）",
        "炭化米・木製農具（諸手鍬等）・石包丁・大陸系磨製石器（国指定史跡）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["唐津湾岸・末盧地域の初期水田農耕集団"],
      routeAndPoliticalContext:
        "朝鮮海峡に面した唐津湾岸において、列島最初期の水田稲作受容を実証する先史考古の原点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-nagoya-castle-ruins",
    primarySpotIds: ["spot-nagoya-castle-ruins"],
    primarySpotNames: ["名護屋城跡・天守台"],
    targetSpotIds: ["spot-nagoya-castle-ruins"],
    targetRegion: "唐津・鎮西",
    spotNames: ["名護屋城跡・天守台", "名護屋城跡", "名護屋城"],
    title: "特別史跡 名護屋城跡 天正19年築城・文禄慶長本営と慶長廃城転用の層構造",
    summary:
      "佐賀県唐津市鎮西町名護屋の玄界灘突出丘陵に築かれた国特別史跡「名護屋城跡並陣跡」（大正15年国史跡・昭和30年特別史跡指定）。天正19年（1591年）豊臣秀吉が諸大名の割普請により数か月で築城し、文禄・慶長の役（1592〜1598年）の出兵本営として半径約3km内に130余の陣屋が並んだ。慶長7年（1602年）以降は寺沢広高による唐津城築城へ資材が転用され、破城石垣遺構が現存する。",
    currentDeities: "（特別史跡・城跡／天正19年築城・文禄慶長の役本営）",
    claimedOrigin: {
      statement:
        "天正19年（1591年）豊臣秀吉の命により加藤清正・黒田孝高らの縄張り・諸大名割普請で築城され、翌文禄元年（1592年）からの朝鮮出兵における全国大名集結本営となった。",
      sourceTitle: "佐賀県立名護屋城博物館・文化庁『国指定文化財等データベース（名護屋城跡並陣跡）』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "天正19年（1591年）〜慶長3年（1598年）・発掘調査",
        targetEra: "戦国末・安土桃山時代（文禄・慶長の役）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "佐賀県立名護屋城博物館および文化庁『国指定文化財等データベース（特別史跡 名護屋城跡並陣跡）』によれば、天正19年（1591年）築城から文禄・慶長の役（1592〜1598年）の在陣を経て、慶長7年（1602年）からの唐津城築城に際し建物資材が移築転用（『松浦要略記』）された。大正15年（1926年）国史跡、昭和30年（1955年）8月22日に国特別史跡へ指定された。",
      sourceTitle: "文化庁『国指定文化財等データベース』・佐賀県立名護屋城博物館・『松浦要略記』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "天正19年（1591年）築城・慶長7年（1602年）資材転用・1955年特別史跡",
        targetEra: "安土桃山時代（1591〜1598年）〜近世初頭廃城・近代特別史跡",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "唐津市鎮西町に本丸天守台・大手口・遊撃丸・三の丸の野面積み石垣・破城痕跡が広大に現存し、隣接地に佐賀県立名護屋城博物館が併設されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "戦国時代末・安土桃山期（天正19年・1591年〜慶長3年・1598年）",
        description:
          "豊臣秀吉の朝鮮出兵本営として築城され、周囲に全国諸大名の130余の陣屋と巨大な城下都市が一時的に出現した。",
        certaintyTier: "A",
      },
      {
        era: "慶長7年（1602年）〜昭和30年（1955年）",
        description:
          "唐津藩主寺沢広高による唐津城築城に資材が移され廃城・破城となったのち、大正15年国史跡・昭和30年特別史跡に指定された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "壱岐・対馬を望む玄界灘東松浦半島の丘陵城郭遺構。戦国末〜安土桃山期の出兵本営（L4）と慶長唐津城転用・近代特別史跡保存（L5）の二層で確認される。",
      features: [
        "本丸天守台・野面積み石垣および破城痕跡（国特別史跡）",
        "半径3kmに展開した130余の大名陣跡群と慶長唐津城への資材転用",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["豊臣政権・全国諸大名", "唐津藩寺沢広高"],
      routeAndPoliticalContext:
        "朝鮮海峡渡海の最前線拠点として戦国期最大の動員が行われ、その廃城資材が近世唐津城下町を生んだ歴史的転換点。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-kuri-sozui-kofun",
    primarySpotIds: ["spot-kuri-sozui-kofun"],
    primarySpotNames: ["久里双水古墳・周辺遺跡群（双水迫・双水柴山古墳群・双水迫経塚）"],
    targetSpotIds: ["spot-kuri-sozui-kofun"],
    targetRegion: "唐津・久里",
    spotNames: ["久里双水古墳・周辺遺跡群（双水迫・双水柴山古墳群・双水迫経塚）", "久里双水古墳"],
    title: "久里双水古墳・双水迫経塚 3世紀末〜4世紀前半の唐津最古級前方後円墳と中世経塚の層構造",
    summary:
      "佐賀県唐津市双水の松浦川右岸丘陵上に築造された唐津最古級・最大級の前方後円墳（全長約108.5m、3世紀末〜4世紀前半、2016年4月唐津市指定史跡）および周辺古墳群・中世経塚群（双水迫経塚）。古墳時代前期の松浦川流域大首長墓と中世仏教埋経遺構が同一丘陵に重層する。",
    currentDeities: "（前方後円墳・古墳群・中世経塚）",
    claimedOrigin: {
      statement:
        "唐津平野・松浦川流域を統括した3世紀末〜4世紀前半の出現期大型前方後円墳（佐賀県内最古級・全長約108.5m）と、同丘陵上に後代営まれた中世経塚群。",
      sourceTitle: "唐津市教育委員会『唐津市の文化財（久里双水古墳）』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "発掘調査・平成28年（2016年）4月28日市史跡指定",
        targetEra: "古墳時代前期（3世紀末〜4世紀前半）および中世経塚期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "唐津市教育委員会の調査・指定記録（平成28年4月28日市指定史跡）によれば、久里双水古墳は全長約108.5m・3世紀末〜4世紀前半の竪穴式石室前方後円墳であり、周辺に双水迫・双水柴山古墳群および中世の双水迫経塚（埋経遺構）が分布する。",
      sourceTitle: "唐津市生涯学習文化財課『史跡（久里双水古墳）』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "3世紀末〜4世紀前半古墳・中世経塚実物",
        targetEra: "古墳時代前期（L2）および中世経塚（L4）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "唐津市双水の丘陵上に前方後円墳墳丘と竪穴式石室復元・案内施設が整備保存されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "古墳時代前期（3世紀末〜4世紀前半）",
        description:
          "松浦川右岸の独立丘陵に全長約108.5mの大型前方後円墳が築造され、前期首長圏の記念碑となった。",
        certaintyTier: "A",
      },
      {
        era: "中世（経塚造営期）",
        description:
          "同丘陵域に双水迫経塚が営まれ、古代首長墳丘の丘陵が中世末法思想・埋経の場として再利用された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "松浦川中流域右岸の展望丘陵。古墳時代前期の前方後円墳（L2）と中世双水迫経塚（L4）の二層が発掘実物で確認される。",
      features: [
        "全長約108.5mの3世紀末〜4世紀前半前方後円墳・竪穴式石室（唐津市指定史跡）",
        "同一丘陵上に分布する中世「双水迫経塚」",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["松浦川流域・旧末盧圏の古墳前期大首長層"],
      routeAndPoliticalContext:
        "鏡山・松浦川水運を見下ろす要衝に築かれ、弥生末盧国から古墳前期首長連合への転換を示す中核墳丘。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-taniguchi-kofun",
    primarySpotIds: ["spot-taniguchi-kofun"],
    primarySpotNames: ["谷口古墳"],
    targetSpotIds: ["spot-taniguchi-kofun"],
    targetRegion: "唐津・浜玉",
    spotNames: ["谷口古墳"],
    title: "国史跡 谷口古墳 4世紀末〜5世紀初頭の長持形石棺・二石室前方後円墳の層構造",
    summary:
      "佐賀県唐津市浜玉町谷口の城山山麓に築造された国指定史跡の前方後円墳（昭和16年・1941年12月13日指定、文化庁DB 401/2716）。4世紀末〜5世紀初頭の築造とされ、後円部に砂岩製長持形石棺を納めた東西2基の竪穴式石室、前方部に舟形石棺を備える北部九州有数の前期末〜中期初頭首長墓。",
    currentDeities: "（前方後円墳・国指定史跡／4世紀末〜5世紀初頭）",
    claimedOrigin: {
      statement:
        "唐津湾東岸（浜玉・玉島川流域）を掌握した4世紀末〜5世紀初頭の有力首長墓（国指定史跡）。",
      sourceTitle: "文化庁『国指定文化財等データベース（401/2716）』・唐津市教育委員会",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和16年（1941年）国史跡指定・発掘調査",
        targetEra: "古墳時代前期末〜中期初頭（4世紀末〜5世紀初頭）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文化庁『国指定文化財等データベース（史跡 谷口古墳 401/2716）』および唐津市教育委員会資料によれば、山麓丘陵を利用した前方後円墳の後円部に砂岩製長持形石棺を安置した東西2石室、前方部に舟形石棺が埋納され、三角縁神獣鏡・玉類・鉄製武器等が出土している（昭和16年12月13日国史跡指定）。",
      sourceTitle: "文化庁『国指定文化財等データベース（401/2716）』・唐津市教育委員会",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "4世紀末〜5世紀初頭古墳実物・昭和16年（1941年）国史跡指定",
        targetEra: "古墳時代前期末〜中期初頭",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "唐津市浜玉町谷口に墳丘および西石室・長持形石棺覆屋が国指定史跡として保存公開されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "古墳時代前期末〜中期初頭（4世紀末〜5世紀初頭）",
        description:
          "唐津湾東岸の丘陵斜面に前方後円墳が築造され、後円部東西2石室に長持形石棺、前方部に舟形石棺が埋納された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "唐津湾・虹の松原東端の城山山麓に立地する前方後円墳。純粋な古墳時代首長墓層（L2）として位置づける。",
      features: [
        "後円部東西2基の竪穴式石室と砂岩製長持形石棺（国指定史跡）",
        "前方部舟形石棺および副葬鏡・玉類・武器群",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["唐津湾東岸・玉島川流域首長層"],
      routeAndPoliticalContext:
        "久里双水古墳に続き鏡山東方の唐津湾口を扼した、ヤマト王権系長持形石棺受容の首長拠点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-tomonoura-harbor",
    primarySpotIds: ["spot-import-dcb38264"],
    primarySpotNames: ["鞆の浦"],
    targetSpotIds: ["spot-import-dcb38264"],
    targetRegion: "広島県",
    spotNames: ["鞆の浦", "鞆港"],
    title: "鞆の浦 『万葉集』古代寄港地・中世鞆幕府と近世瀬戸内潮待ち港の層構造",
    summary:
      "広島県福山市鞆町に位置する瀬戸内海中央の潮待ち港（国の名勝・重要伝統的建造物群保存地区・日本遺産）。天平2年（730年）大伴旅人の『万葉集』詠歌に始まる古代寄港地であり、戦国末には追放された15代将軍足利義昭が「鞆幕府」（1576年〜）を構え、江戸期には安政6年（1859年）常夜燈・雁木・波止・朝鮮通信使迎賓館（福禅寺対潮楼）や幕末いろは丸事件の舞台となった重層海港。",
    currentDeities: "（歴史的港湾・潮待ち港／重要伝統的建造物群保存地区）",
    claimedOrigin: {
      statement:
        "瀬戸内海の東西潮流がぶつかる地理的特性から古来「潮待ちの港」として機能し、『万葉集』に大伴旅人らによる詠歌が収められている。",
      sourceTitle: "『万葉集』巻三（大伴旅人・天平2年）・福山市公式",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "8世紀『万葉集』",
        targetEra: "奈良時代（天平2年・730年）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『万葉集』巻三に天平2年（730年）大伴旅人が大宰帥任期を終えて帰京する途次に詠んだ「吾妹子が見し鞆の浦の室の木は常世にあれど見し人そなき」等の歌群が確かな古代初見として残る。中世には南北朝期の鞆合戦や天正4年（1576年）以降の足利義昭「鞆幕府」の舞台となり、近世には慶長鞆城下整備、朝鮮通信使寄港、安政6年（1859年）常夜燈・雁木・波止・焚場・船番所の五港湾施設が整備された。",
      sourceTitle: "『万葉集』・福山市歴史資料・文化庁（鞆町重要伝統的建造物群保存地区）",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "天平2年（730年）万葉集・天正4年（1576年）鞆幕府・安政6年（1859年）常夜燈",
        targetEra: "奈良時代〜中世室町・戦国〜近世潮待ち港・幕末",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "安政6年（1859年）建造の常夜燈をはじめ、雁木・波止・焚場・船番所跡の近世港湾5施設と伝統的町家群が現存している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "奈良時代（天平2年・730年）",
        description:
          "瀬戸内海官道航路の主要寄港地として大伴旅人らが寄港し、『万葉集』に鞆の浦の室の木が詠まれた。",
        certaintyTier: "A",
      },
      {
        era: "南北朝〜戦国時代（14世紀〜1576年）",
        description:
          "瀬戸内制海権の要衝として南北朝戦乱や足利尊氏院宣受領の舞台となり、天正4年（1576年）には足利義昭が毛利氏の庇護下に「鞆幕府」を開いた。",
        certaintyTier: "A",
      },
      {
        era: "慶長年間〜安政6年（1859年）・幕末",
        description:
          "福島正則・福山藩のもとで鍛冶屋町・保命酒商家・朝鮮通信使客館・常夜燈（1859年）など近世港湾都市が完成し、慶応3年（1867年）いろは丸事件の交渉地ともなった。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "瀬戸内海東西潮流の分水嶺に位置する天然良港。古代万葉集寄港地（L2重みB）、中世鞆幕府・南北朝要衝（L4）、近世常夜燈・潮待ち港湾都市（L5）の三層が連続確認される。",
      features: [
        "『万葉集』天平2年（730年）大伴旅人詠歌の古代航路寄港地",
        "天正4年（1576年）足利義昭「鞆幕府」の戦国政治拠点",
        "安政6年（1859年）常夜燈・雁木・波止・焚場・船番所の近世港湾施設群",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["足利義昭・毛利氏", "福山藩（水野・阿部氏）・鞆商人・鍛冶職人"],
      routeAndPoliticalContext:
        "大宰府・博多と畿内を結ぶ瀬戸内海中央の潮待ち結節点であり、古代官道航路から近世北前船・朝鮮通信使まで貫通する歴史港。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-fukuyama-castle",
    primarySpotIds: ["spot-import-cb883a9c"],
    primarySpotNames: ["福山城"],
    targetSpotIds: ["spot-import-cb883a9c"],
    targetRegion: "広島県",
    spotNames: ["福山城", "福山城跡"],
    title: "国史跡 福山城 元和5〜8年水野勝成築城の西国鎮衛譜代城郭と現代再編の層構造",
    summary:
      "広島県福山市丸之内に築かれた近世譜代大名の平城（国指定史跡）。元和5年（1619年）備後10万石に入封した初代藩主・水野勝成が西国大名への押さえとして着工し元和8年（1622年）に完成、以後水野・松平・阿部氏が治めた。明治6年（1873年）廃城、昭和20年（1945年）戦災焼失を経て、重要文化財の伏見櫓・筋鉄御門が現存し昭和41年（1966年）に天守が復興された。",
    currentDeities: "（近世城郭・国指定史跡／元和8年完成）",
    claimedOrigin: {
      statement:
        "一国一城令後に幕府の特命を受けて元和5年（1619年）から元和8年（1622年）にかけて水野勝成が築いた近世最後期の本格的平城。",
      sourceTitle: "福山市公式（福山城築城400年）・文化庁『国指定文化財等データベース（福山城跡）』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "元和5〜8年（1619〜1622年）築城・国史跡資料",
        targetEra: "江戸時代初期〜近代廃城・戦後復興",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福山市文化財資料および文化庁『国指定文化財等データベース（史跡 福山城跡）』によれば、元和5年（1619年）着工・元和8年（1622年）8月28日完成（初代藩主水野勝成）、伏見城から移築された伏見櫓・筋鉄御門（国指定重要文化財）が現存する。明治6年（1873年）廃城、昭和20年（1945年）8月空襲焼失を経て、昭和41年（1966年）に天守が復興、令和4年（2022年）に築城400年改修が行われた。",
      sourceTitle: "福山市文化財アーカイブズ・文化庁『国指定文化財等データベース（福山城跡）』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "元和5〜8年（1619〜1622年）築城・昭和41年（1966年）復興",
        targetEra: "江戸時代（福山藩政）〜近代廃城・戦後天守復興",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "JR福山駅北側に国重要文化財の伏見櫓・筋鉄御門・石垣・復興天守（福山城博物館）が現存し、近世城郭の体験展示拠点として公開されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "元和5〜8年（1619〜1622年）〜江戸時代",
        description:
          "初代藩主水野勝成が西国鎮衛の拠点として福山城と城下町を築き、水野氏・松平氏・阿部氏（老中阿部正弘ら）が明治まで藩政を担った。",
        certaintyTier: "A",
      },
      {
        era: "明治6年（1873年）〜令和4年（2022年）",
        description:
          "明治廃城・昭和20年戦災焼失を経て、昭和41年に天守復興、令和4年の築城400年事業で北側鉄板張り復元とデジタル展示刷新が行われた。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "芦田川デルタ北縁の独立丘陵（常興寺山）に築かれた近世城郭。一国一城令後に幕府の特命で新設された譜代大名の拠点として、江戸初期から近代廃城・戦後天守復興に至る近世〜現代層（L5）を構成する。",
      features: [
        "元和8年（1622年）水野勝成完成の近世城郭（国指定史跡）",
        "国指定重要文化財「伏見櫓」「筋鉄御門」および北面鉄板張り復興天守",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福山藩水野氏・松平氏・阿部氏"],
      routeAndPoliticalContext:
        "江戸幕府の西国大名統制の要衝として新設された譜代城下町であり、鞆の浦と連動して備後沿岸を支配した拠点。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-dejima-nagasaki",
    primarySpotIds: ["spot-dejima-nagasaki"],
    primarySpotNames: ["出島（出島和蘭商館跡）"],
    targetSpotIds: ["spot-dejima-nagasaki"],
    targetRegion: "長崎市",
    spotNames: ["出島（出島和蘭商館跡）", "出島和蘭商館跡", "出島"],
    title: "国史跡 出島和蘭商館跡 寛永13年築造の対外交易人工島と現代復元整備の層構造",
    summary:
      "長崎県長崎市出島町に所在する国指定史跡（大正11年・1922年指定）。江戸幕府の命により寛永13年（1636年）に扇形の人工島として築造され、寛永18年（1641年）に平戸からオランダ商館が移転、安政の開国まで約220年間日本の西洋交易・蘭学の唯一窓口となった。明治期の港湾改良で陸地化されたのち、1951年以降の復元整備により近世商館街並みが再構成されている。",
    currentDeities: "（国指定史跡・対外交易人工島跡）",
    claimedOrigin: {
      statement:
        "寛永13年（1636年）に江戸幕府の海禁政策のもと長崎町人25人の出資で築造された扇形人工島であり、寛永18年（1641年）にオランダ商館が移設された。",
      sourceTitle: "長崎市公式（出島）・文化庁『国指定文化財等データベース（出島和蘭商館跡）』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "寛永13年（1636年）築造・寛永18年（1641年）商館移転",
        targetEra: "江戸時代（鎖国期対外交易）〜近代埋立・戦後復元",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文化庁『国指定文化財等データベース（史跡 出島和蘭商館跡）』および長崎市発掘・復元事業記録によれば、寛永13年（1636年）築造、寛永18年（1641年）〜安政6年（1859年）のオランダ商館運用、明治37年（1904年）完了の港湾改良埋立、大正11年（1922年）国史跡指定、1951年以降の段階的復元整備が確認される。",
      sourceTitle: "文化庁『国指定文化財等データベース』・長崎市出島復元整備室",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "寛永13年（1636年）〜安政6年（1859年）・1922年国史跡・1951年〜復元",
        targetEra: "江戸時代〜近代埋立・戦後復元",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "長崎市出島町に護岸石垣遺構・カピタン部屋・旧石倉等の復元建造物および表門橋が整備公開されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "寛永13年（1636年）〜安政6年（1859年）",
        description:
          "江戸幕府管理下のオランダ東インド会社商館として約220年間、欧州貿易・蘭学・文化流入の唯一窓口を担った。",
        certaintyTier: "A",
      },
      {
        era: "明治期〜現代（1951年〜）",
        description:
          "明治期の港湾改良で周囲が埋め立てられて陸地化したのち、大正11年国史跡指定・1951年以降の復元事業で江戸後期の商館景観が段階的に再現されている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "長崎港内（中島川河口）に造成された扇形人工島の護岸石垣・商館遺構。純粋な近世〜現代層（L5）として位置づける。",
      features: [
        "寛永13年（1636年）築造の扇形人工島護岸石垣（国指定史跡）",
        "約220年間のオランダ商館遺構および1951年以降の段階的復元街並み",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["江戸幕府長崎奉行所", "オランダ東インド会社・長崎町人"],
      routeAndPoliticalContext:
        "鎖国下の日本と世界を繋いだ長崎対外交易網の核心拠点（諏訪神社・松森天満宮と連動する近世長崎空間）。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
];
