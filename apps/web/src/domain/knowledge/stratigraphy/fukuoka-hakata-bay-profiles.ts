import type { SacredSiteStratigraphyProfile } from "../source-evaluation";

/**
 * 福岡平野東部・博多湾岸（筥崎宮・名島神社・那珂八幡古墳・金隈遺跡・今里不動古墳）の祭祀史7項目プロファイル。
 */
export const FUKUOKA_HAKATA_BAY_STRATIGRAPHY_PROFILES: readonly SacredSiteStratigraphyProfile[] = [
  {
    id: "stratigraphy-hakozaki-gu",
    primarySpotIds: ["spot-hakozaki-gu"],
    primarySpotNames: ["筥崎宮"],
    targetSpotIds: ["spot-hakozaki-gu"],
    targetRegion: "福岡",
    spotNames: ["筥崎宮", "筥崎八幡宮"],
    title: "筥崎宮 延喜式官社・元寇防御と神仏習合・放生会の層構造",
    summary:
      "延長元年（923年）に穂波郡大分宮から遷座したと伝える延喜式名神大社・筑前国一宮。720年の隼人鎮圧慰霊系譜に連なる放生会（神仏習合・不殺生思想）や文永の役（1274年）焼失と戦国期再建、明治神仏分離による恵光院との分離・近代顕彰が重層する。",
    currentDeities: "応神天皇・神功皇后・玉依姫命",
    claimedOrigin: {
      statement:
        "応神天皇誕生時の胞衣（えな）を納めた筥を埋めて松を植えた「標の松（筥松）」に由来し、延長元年（923年）に大分宮から遷座したと伝える（記紀の神功皇后・応神天皇伝承を起源に語る社伝）。",
      sourceTitle: "筥崎宮由緒書・中近世縁起",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "中近世社伝",
        targetEra: "神功朝・延長元年（923年）伝承",
      },
    },
    oldestAttestedRecord: {
      statement:
        "延長5年（927年）『延喜式』神名帳に那珂郡の名神大社として記載され、後に筑前国一宮となる。仲秋大祭の放生会は宇佐の720年隼人慰霊由緒と仏教不殺生思想の系譜を継ぎ、文永11年（1274年）の文永の役による焼失を経て天文15年（1546年）大内義隆再建の本殿拝殿・文禄3年（1594年）小早川隆景造営楼門へ連なる。",
      sourceTitle: "『延喜式』神名帳・『八幡宇佐宮御託宣集』・現地建築銘文",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "延長5年（927年）〜16世紀",
        extantManuscriptEra: "九条家本延喜式・現存戦国建築",
        targetEra: "平安中期（10世紀）〜戦国期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "現在の本殿・拝殿は天文15年（1546年・大内義隆再建）、楼門は文禄3年（1594年・小早川隆景造営）、石造一ノ鳥居は慶長14年（1609年・黒田長政建立）。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "平安中期（923〜927年）",
        description:
          "延長元年（923年）遷座伝承および延長5年（927年）『延喜式』名神大社登載により筑前国の律令官社・一宮体制の中枢となる。",
        certaintyTier: "A",
      },
      {
        era: "中世・戦国期（13〜16世紀）",
        description:
          "文永の役（1274年）による社殿焼失、放生会（不殺生思想と隼人慰霊の系譜）・謡曲『唐船』ゆかりの唐船塔や境内燈籠堂を含む神仏習合伽藍の展開、大内義隆・小早川隆景による社殿再建。",
        certaintyTier: "A",
      },
      {
        era: "近世（慶長14年／1609年〜）",
        description:
          "黒田長政による石造一ノ鳥居建立と博多湾側への参道景観整備、箱崎浜の真砂を用いる地域生活習俗の定着。",
        certaintyTier: "A",
      },
      {
        era: "明治〜昭和期（1870〜1981年）",
        description:
          "明治3年（1870年）の神仏分離に伴い境内燈籠堂や仏像・仏具が恵光院へ移管。近代には官幣大社列格と亀山上皇御神像原型・昭和56年元寇歌曲碑など国家的顕彰が重なる（放生会の名称・祭礼自体は現代まで継承）。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "博多湾東岸・箱崎浜へ開かれた参道軸、朝鮮全羅南道天冠山と同種赭色凝灰岩と確認される蒙古軍船碇石、および謡曲『唐船』関連石造物。",
      features: ["蒙古軍船碇石", "唐船塔", "大内義隆再建本殿・小早川隆景造営楼門"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["八幡神人・大宮司家", "大内氏", "小早川氏", "福岡藩黒田氏"],
      routeAndPoliticalContext:
        "博多湾奥から玄界灘へ開く海上門戸および唐津街道・箱崎宿の交通要衝。国家的防備・外交と地域民衆信仰の結節点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-najima-jinja",
    primarySpotIds: ["spot-najima-jinja"],
    primarySpotNames: ["名島神社"],
    targetSpotIds: ["spot-najima-jinja"],
    targetRegion: "福岡",
    spotNames: ["名島神社", "名島弁財天社", "名島帆柱石"],
    title: "名島神社 戦国築城移転・名島弁財天の神仏習合と明治分離の層構造",
    summary:
      "宗像三柱姫大神を祀り、天正16年（1588年）の小早川隆景の名島城築城に伴い神宮ヶ峯から海辺へ移転。中世以降「名島弁財天社」として神仏習合を営み、明治神仏分離で「名島神社」と宗栄寺（明治7年住民運動による弁才天還御）へ分離再編された。",
    currentDeities: "宗像三柱姫大神（田心姫命・湍津姫命・市杵島姫命）",
    claimedOrigin: {
      statement:
        "仲哀天皇9年・神功皇后の三韓遠征に際し当地で宗像三女神を祀り戦勝を祈願したことが起源とされ、『名島神社之圖』には海岸の帆柱石・繫岩・艫ノ石・妙見嶋・皆打濱が遠征伝承として描かれる。",
      sourceTitle: "名島神社由緒・銅版絵図碑『名島神社之圖』",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世・近代社伝絵図",
        targetEra: "仲哀朝・神功皇后伝承",
      },
    },
    oldestAttestedRecord: {
      statement:
        "もと神宮ヶ峯山頂に鎮座していた社が、天正16年（1588年）に小早川隆景の名島城築城に伴い現在地の海辺へ移され、市杵島姫命と弁財天を結びつけた「名島弁財天社」および別当神宮寺体制下で信仰された。",
      sourceTitle: "『筑前国続風土記』・名島神社社伝・宗栄寺解説板",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "江戸時代〜明治以降社伝",
        targetEra: "中世末期〜戦国・近世（1588年以降）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "天正16年（1588年）の名島城築城時に神宮ヶ峯山頂から現社地へ遷座したと伝え、社殿下海岸には国天然記念物「名島帆柱石」（約3,500万年前の珪化木）が露出する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "中世〜戦国時代（〜天正16年／1588年）",
        description:
          "宗像三女神を弁財天と習合した名島弁財天社・別当神宮寺の祭祀が行われ、1588年の小早川隆景による名島城築城に伴い神宮ヶ峯山頂から現海岸へ移転した。",
        certaintyTier: "A",
      },
      {
        era: "近世（江戸時代）",
        description:
          "名島城廃城後も名島弁財天宮（別当神宮寺・末寺宗栄寺）として博多湾東岸の海辺祭祀景観を維持。",
        certaintyTier: "A",
      },
      {
        era: "明治初年〜明治7年（1868〜1874年）",
        description:
          "明治の神仏分離令により神宮寺が廃寺となって社号を「名島神社」へ改称。没収された弁才天尊は明治7年（1874年）1月に名島地区民の運動により還御し隣接する宗栄寺が別当寺となった。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "社殿下海岸に露出する国天然記念物「名島帆柱石」（古第三紀漸新世前期・約3,500万年前の珪化木）および繫岩・艫ノ石などの海浜露岩景観。",
      features: ["名島帆柱石（約3,500万年前珪化木・国天然記念物）", "銅版絵図碑『名島神社之圖』", "海岸露岩群"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["小早川氏", "福岡藩黒田氏", "名島地域住民共同体"],
      routeAndPoliticalContext:
        "多々良川河口と博多湾を扼する突出岬であり、戦国城郭築城による祭祀地移転と明治国家制度改変後の住民による信仰回復を示す場。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-naka-hachiman-kofun",
    primarySpotIds: ["spot-naka-hachiman-kofun"],
    primarySpotNames: ["那珂八幡古墳・那珂八幡宮", "那珂八幡古墳"],
    targetSpotIds: ["spot-naka-hachiman-kofun"],
    targetRegion: "福岡",
    spotNames: ["那珂八幡古墳", "那珂八幡古墳・那珂八幡宮", "那珂八幡宮"],
    title: "那珂八幡古墳・那珂八幡宮 弥生台地・出現期前方後円墳・後世八幡宮の層構造",
    summary:
      "弥生時代中期の銅戈鋳型片が出土した台地上に築かれた4世紀前半（推定全長約85〜86m）の前方後円墳と、後世に墳頂へ勧請された那珂八幡宮が重層する地点。古墳と現在の神社祭祀は時間的に不連続として区別される。",
    currentDeities: "八幡神・神功皇后・玉依姫（縁起上、祭祀開始時期は不明）",
    claimedOrigin: {
      statement:
        "現在の那珂八幡宮は八幡神・神功皇后・玉依姫を祀るが、神社縁起自身が祭祀開始時期を不明としている。",
      sourceTitle: "那珂八幡宮縁起・現地解説板（2026-12-05探索確認）",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "後世縁起・昭和60年調査記録",
        targetEra: "祭祀開始時期不詳（古墳時代以降）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "発掘調査により弥生時代中期の銅戈鋳型片と、4世紀前半頃築造の撥形前方後円墳（推定全長約85〜86m・後円部径約50m・高さ15m）が確認され、主体部北側の別木棺墓から三角縁神獣鏡1面・硬玉製勾玉1・碧玉製管玉2・ガラス小玉1が出土。同一地点から鎌倉時代の土師皿・石鍋も出土している。",
      sourceTitle: "福岡市教育委員会『那珂八幡古墳』発掘調査報告・現地案内板",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "昭和60年（1985年）ほか発掘調査",
        extantManuscriptEra: "出土遺物・墳丘遺構",
        targetEra: "弥生時代中期・古墳時代前期初頭（4世紀前半）・鎌倉時代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡平野最古級の前方後円墳墳丘が現存し、その墳頂社殿下に未発掘の主体部、後世の那珂八幡宮社殿が位置する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "弥生時代中期（紀元前1〜後1世紀）",
        description:
          "銅戈鋳型片が出土し、古墳築造以前から青銅器生産に関わる活動域だった可能性が確認される。",
        certaintyTier: "A",
      },
      {
        era: "古墳時代前期初頭（4世紀前半）",
        description:
          "当時の入り江を望む半島状台地に全長約85〜86mの前方後円墳が築造され、北側木棺墓へ三角縁神獣鏡等が副葬された（被葬者とヤマト王権の政治的従属関係は断定不可）。",
        certaintyTier: "A",
      },
      {
        era: "鎌倉時代〜後世（中近世）",
        description:
          "鎌倉時代の土師皿・石鍋の残存に加え、後世に那珂八幡宮が重層したが古墳時代との祭祀連続性は証明されない。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "那珂・比恵台地上に残る前方後円墳墳丘、主体部北側別木棺墓出土の三角縁五神四獣鏡、および下層の弥生時代中期銅戈鋳型片。",
      features: ["全長約85〜86m前方後円墳", "北側木棺墓出土の三角縁神獣鏡", "弥生中期銅戈鋳型片"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡平野・那珂比恵首長層"],
      routeAndPoliticalContext:
        "御笠川と那珂川に挟まれた台地の要衝に位置し、弥生時代の集積地から出現期前方後円墳の広域ネットワークへ接続した拠点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kanenokuma-ruins",
    primarySpotIds: ["spot-kanenokuma-ruins"],
    primarySpotNames: ["金隈遺跡（カメ棺展示館）", "金隈遺跡"],
    targetSpotIds: ["spot-kanenokuma-ruins"],
    targetRegion: "福岡",
    spotNames: ["金隈遺跡（カメ棺展示館）", "金隈遺跡"],
    title: "金隈遺跡 弥生共同墓地と古墳後期石室の層構造",
    summary:
      "弥生時代前期後半から終末期まで約400年間にわたり利用された甕棺中心の共同墓地（人骨136体・南海産ゴホウラ製貝輪出土）と、同一丘陵上に築かれた古墳時代後期（600〜700年）の横穴式石室古墳が重層する考古遺跡。",
    currentDeities: "（考古墓域遺跡・国指定史跡）",
    claimedOrigin: {
      statement:
        "弥生時代前期後半から終末期にかけて丘陵上に営まれた約400年間の大規模共同墓地。",
      sourceTitle: "福岡市立金隈遺跡甕棺展示館解説・発掘調査報告",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和〜現代発掘調査",
        targetEra: "弥生時代前期後半〜終末期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "弥生時代前期後半から終末期までの土壙墓・木棺墓・石棺墓・甕棺墓（中期最盛期）および人骨136体、成人男性右腕と5〜6歳幼児墓出土の南海産ゴホウラ製貝輪、さらに同一丘陵上の古墳時代後期（600〜700年）横穴式石室古墳（幅2.7m・奥行3m）が発掘調査で確認された。",
      sourceTitle: "金隈遺跡発掘調査報告・カメ棺展示館解説",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "弥生時代〜古墳時代後期（遺構実物）",
        extantManuscriptEra: "現地保存甕棺墓層・発掘報告",
        targetEra: "弥生時代〜古墳時代後期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "現地の覆屋展示館内に弥生時代甕棺墓群の発掘断面が保存公開され、同一丘陵上に古墳時代後期の横穴式石室も遺存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "弥生時代前期後半〜終末期（紀元前2世紀〜3世紀）",
        description:
          "土壙墓・木棺墓から甕棺墓主体（中期最盛）へ移行し、成人と子どもの小集団まとまりや南海ゴホウラ貝輪・磨製石鏃等を伴う約400年間の共同墓地を形成。",
        certaintyTier: "A",
      },
      {
        era: "古墳時代後期（600〜700年）",
        description:
          "同じ丘陵上に横穴式石室古墳（石室幅2.7m・奥行3m）が築造され、弥生墓域とは異なる時期・形態の墓制が重なった。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "月隈丘陵南端の独立小丘上に累重する弥生甕棺墓群（人骨136体・ゴホウラ製貝輪）および古墳時代後期横穴式石室。",
      features: ["弥生甕棺墓群露出展示（136体人骨）", "南海産ゴホウラ製貝輪出土例", "古墳後期横穴式石室"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡平野弥生地域集団", "月隈丘陵後期古墳造営層"],
      routeAndPoliticalContext:
        "上月隈遺跡等の銅剣副葬墓とも近接する月隈丘陵の墓域であり、青銅器王墓（須玖岡本）と異なる地域集団社会の構造と南方海域交流を伝える。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-imazato-fudo-kofun",
    primarySpotIds: ["spot-imazato-fudo-kofun"],
    primarySpotNames: ["今里不動古墳"],
    targetSpotIds: ["spot-imazato-fudo-kofun"],
    targetRegion: "福岡",
    spotNames: ["今里不動古墳"],
    title: "今里不動古墳 6〜7世紀複室横穴式石室と後世不動尊信仰の層構造",
    summary:
      "6世紀末〜7世紀初頭築造の直径約34m円墳（全長約11.2mの複室両袖型横穴式石室）が、後世に奥壁へ不動明王像と石仏を安置して仏教信仰空間へと転用された古墳・信仰重層遺跡。",
    currentDeities: "（古墳時代首長墓／石室内安置：不動明王・石仏群）",
    claimedOrigin: {
      statement:
        "月隈丘陵から延びる丘上に6世紀末〜7世紀初頭に築かれた御笠川中流域有力豪族の円墳。",
      sourceTitle: "福岡市指定史跡 今里不動古墳解説板・発掘記録",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "6世紀末〜7世紀初頭（遺構実物）",
        targetEra: "古墳時代後期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "直径34m・高さ9mの円墳および花崗岩の大型石材を用いた複室両袖型横穴式石室（羨道・前室・玄室、全長11.2m）が福岡平野最大級の規模で現存し、奥壁には後世に不動明王像および複数の石仏が安置されている。",
      sourceTitle: "福岡市教育委員会『福岡市の文化財・今里不動古墳』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "6世紀末〜7世紀初頭遺構＋後世仏教転用",
        extantManuscriptEra: "現存横穴式石室・石仏群",
        targetEra: "古墳時代後期〜中世以後転用",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡平野最大級の複室横穴式石室内部に入室可能であり、現在も奥壁の不動明王像と石仏群に対する信仰が継続している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "古墳時代後期（6世紀末〜7世紀初頭）",
        description:
          "直径約34m円墳・全長11.2m複室横穴式石室として築造。比恵遺跡群の官的倉庫整備期と同時代に併存する御笠川中流域有力豪族の墓と考えられる（直接的支配関係は未確定）。",
        certaintyTier: "A",
      },
      {
        era: "後世（年代未詳の仏教信仰空間への転用）",
        description:
          "古墳の石室内部奥壁に不動明王像・石仏が祀られ、古代の埋葬施設が後世の仏教礼拝空間へ用途転換した。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "月隈丘陵端の円墳（径34m）、花崗岩の大型石材を架構した複室構造の両袖型横穴式石室（全長11.2m）、および石室内不動明王像。",
      features: ["直径34m円墳", "全長11.2m複室両袖型横穴式石室", "奥壁不動明王像・石仏群"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["御笠川中流域有力豪族層"],
      routeAndPoliticalContext:
        "御笠川中流域から月隈丘陵を扼する位置にあり、金隈丘陵小規模石室との地域内階層差や比恵大型倉庫群との同時代関係を示す重要基準点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-wajiro-yonsha-jinja",
    primarySpotIds: ["spot-wajiro-yonsha"],
    primarySpotNames: ["和白四社神社・塩浜"],
    targetSpotIds: ["spot-wajiro-yonsha"],
    targetRegion: "和白・塩浜",
    spotNames: ["和白四社神社・塩浜", "塩浜四社神社", "和白四社神社"],
    title: "和白四社神社・塩浜 元禄16年（1703年）黒田藩塩田開墾と製塩守護の層構造",
    summary:
      "博多湾東岸・塩浜地区に鎮座する製塩守護社。元禄16年（1703年）、福岡藩4代藩主・黒田綱政の命により家臣・大野忠右衛門貞勝が和白・奈多海岸に塩田30町歩を開墾した際、塩土翁神を祀ったことに始まり、明治5年（1872年）に村社列格された。",
    currentDeities: "塩土翁神・志賀三神・住吉三神・神功皇后",
    claimedOrigin: {
      statement:
        "神功皇后や志賀・住吉の海人祭祀と結びつく伝承を併せ持つが、古代文献・先史考古遺構の直接的連続は未確認であり、後世伝承（重みC）として峻別する。",
      sourceTitle: "地域伝承・境内由緒",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世〜近代地域伝承",
        targetEra: "古代伝承（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡市東区公式歴史ガイドマップおよび『福岡県神社誌』によれば、元禄16年（1703年）に福岡藩4代藩主・黒田綱政の命により大野忠右衛門貞勝が塩浜塩田30町歩を開墾した際に塩土翁神を祀ったと伝えられ、明治5年（1872年）11月3日に村社列格された。",
      sourceTitle: "福岡市公式『東区和白地区 歴史ガイドマップ』・『福岡県神社誌』",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "『福岡県神社誌』・福岡市公式ガイド",
        targetEra: "江戸中期（1703年）〜近代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "明治43年（1910年）の塩専売制による塩田廃止後も、「塩浜」の地名と製塩守護の鎮守社として現在地に祀られ続けている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸中期（元禄16年・1703年）",
        description:
          "福岡藩4代藩主・黒田綱政の命を受けた大野忠右衛門貞勝による和白・奈多海岸塩田30町歩開墾に伴い、製塩の守護神として創建。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）〜明治43年（1910年）",
        description:
          "明治5年11月3日に村社列格。明治43年の塩専売制による塩田廃止まで「和白塩」製塩地の鎮守を担った。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "博多湾東岸の旧塩田干拓地（塩浜地区）に鎮座。先史考古遺構は未確認であり、18世紀初頭の藩営塩田開墾を起点とする近世〜近代の産業祭祀層を確実とする。",
      features: ["元禄16年開墾の旧塩浜塩田立地", "製塩守護神・塩土翁神の祭祀"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡藩（黒田綱政・大野忠右衛門貞勝）", "和白・塩浜製塩共同体"],
      routeAndPoliticalContext:
        "福岡藩の近世殖産政策（和白塩田開発）と博多湾東岸の海人・製塩文化が交差する地域鎮守。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-umi-obiegaura-okumiya",
    primarySpotIds: ["spot-umi-obiegaura-okumiya"],
    primarySpotNames: ["宇美八幡宮 奥宮（御胞衣ヶ浦）"],
    targetSpotIds: ["spot-umi-obiegaura-okumiya"],
    targetRegion: "宇美",
    spotNames: ["宇美八幡宮 奥宮（御胞衣ヶ浦）", "御胞衣ヶ浦", "胞衣が浦"],
    title: "宇美八幡宮 奥宮（御胞衣ヶ浦） 産育民俗と福岡県指定文化財の独立層構造",
    summary:
      "宇美川対岸の丘陵上に位置する宇美八幡宮の奥宮。応神天皇誕生時の胞衣を宇美川ですすぎ筥に納め奉安した伝承地（重みC）であり、本宮の平安期『石清水文書』通史とは分離して独立評価する。江戸時代の貝原益軒『筑前国続風土記』に産育信仰の聖地として記録され、昭和30年（1955年）9月に福岡県指定文化財（民俗資料）に指定された。",
    currentDeities: "応神天皇御胞衣（宇美八幡宮奥宮）",
    claimedOrigin: {
      statement:
        "神功皇后が宇美で応神天皇を出産した際、胞衣を宇美川ですすぎ筥に納め奉安したとする産育伝承地（重みC）。古代文献・考古遺構の直接的連続は未確認であり、本宮の平安期通史と峻別して扱う。",
      sourceTitle: "宇美八幡宮公式由緒（応神天皇胞衣伝承）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世社伝・宇美八幡宮公式案内",
        targetEra: "神話・伝承（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "江戸時代の貝原益軒『筑前国続風土記』に宇美宮の産育信仰空間として記録され、昭和30年（1955年）9月に「子安の木」「子安の石」「産湯の水」とともに「胞衣が浦」が福岡県指定文化財（民俗資料）に一括指定された。",
      sourceTitle: "宇美八幡宮公式『由緒』・『筑前国続風土記』・福岡県指定民俗文化財（1955年）",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "江戸時代『筑前国続風土記』・昭和30年（1955年）県指定",
        targetEra: "近世〜現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "宇美川を隔てた丘陵上の静謐な奥宮聖域として整備・保存され、本宮と一体の産育信仰圏の核心区画を成している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近世（江戸時代）",
        description:
          "江戸時代の貝原益軒『筑前国続風土記』等で宇美宮の産育・安産信仰を象徴する聖地として記録された。",
        certaintyTier: "A",
      },
      {
        era: "昭和30年（1955年）9月",
        description:
          "「胞衣が浦」が福岡県指定文化財（民俗資料）に指定され、産育民俗聖域として公的保全が確立した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "宇美川対岸の微高地・丘陵上に設けられた胞衣奉安の奥宮区画。先史・古代の発掘遺構は未確認であり、近世以降の産育民俗記録と県指定文化財を確実な層とする。",
      features: ["宇美川対岸丘陵上の奥宮聖域", "福岡県指定文化財（民俗資料・1955年）"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["宇美八幡宮社家", "筑前・糟屋郡の産育信仰圏"],
      routeAndPoliticalContext:
        "宇美八幡宮本宮（巨樹群・子安の石・産湯の水）と宇美川を挟んで呼応する複合聖域の奥宮核。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-taniyama-hachimangu",
    primarySpotIds: ["spot-taniyama-hachimangu"],
    primarySpotNames: ["谷山八幡宮"],
    targetSpotIds: ["spot-taniyama-hachimangu"],
    targetRegion: "古賀・谷山",
    spotNames: ["谷山八幡宮", "八幡宮（古賀市谷山）"],
    title: "谷山八幡宮 文化13年（1816年）大絵馬奉納と近代村社再編の層構造",
    summary:
      "古賀市谷山（旧糟屋郡小野村大字谷山）の産神。創建年代は不詳（16世紀中葉創立との社伝あり）ながら、『筑前国続風土記拾遺』および『福岡県神社誌』に文化13年（1816年）の郡中による「異国退治の大絵馬」奉納や明治5年（1872年）村社列格、大正15年（1926年）の境内天神社移転合併が記録されている。",
    currentDeities: "息長足姫命（神功皇后）・品陀別天皇（応神天皇）・玉依姫命",
    claimedOrigin: {
      statement:
        "社説に16世紀中葉の創立と伝え、境内天神社に神功皇后神供土器旧跡の社伝を持つが、由緒不詳（『福岡県神社誌』）のため後世社伝（重みC）として峻別する。",
      sourceTitle: "『福岡県神社誌』所引社説・『筑前国続風土記拾遺』",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世地誌・近代神社誌所引社説",
        targetEra: "不詳（社伝・重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌』（糟屋郡小野村大字谷山）所引『筑前国続風土記拾遺』に谷山の産神として記載され、文化13年（1816年）に郡中より本朝三部本書および「異国退治の大絵馬」が奉納され遠方からも社殿寄進を集めた記録と宝物が確認できる。",
      sourceTitle: "『福岡県神社誌』［A00-0089］・『筑前国続風土記拾遺』",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "19世紀（『筑前国続風土記拾遺』）・昭和期『福岡県神社誌』",
        targetEra: "江戸後期（1816年）〜近代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "現在も古賀市谷山の集落鎮守として公民館・境内と共存し、奉納絵馬・扁額文化を伝えている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸後期（文化13年・1816年）",
        description:
          "郡中より本朝三部本書・異国退治の大絵馬が奉納され、遠方からも建物の寄進を受ける地域産神として繁栄した（『筑前国続風土記拾遺』）。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）11月3日",
        description: "近代社格制度において村社に列格（『福岡県神社誌』）。",
        certaintyTier: "A",
      },
      {
        era: "大正15年（1926年）",
        description:
          "境内末社・天神社（享保年間に菅原神を合祀）を字裏の山より現在地へ移転合併。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "古賀市谷山集落の鎮守杜。先史・古代の考古遺構は未確認であり、19世紀初頭の絵馬奉納記録および明治・大正期の制度再編を確実な層とする。",
      features: ["文化13年（1816年）奉納絵馬の伝承・宝物", "集落公民館と共存する鎮守境内"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["旧糟屋郡小野村谷山氏子共同体（60戸）"],
      routeAndPoliticalContext:
        "糟屋郡北部の谷筋集落における産神鎮守であり、享保・文化・大正期の地域奉納と合祀再編を伝える。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
];
