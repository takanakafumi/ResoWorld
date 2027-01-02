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
  {
    id: "stratigraphy-kashii-furumiya-shrine",
    primarySpotIds: ["spot-kashii-furumiya-shrine"],
    primarySpotNames: ["古宮大明神社・訶志比宮址（沙庭斎場・棺掛椎）", "古宮大明神社・訶志比宮址"],
    targetSpotIds: ["spot-kashii-furumiya-shrine"],
    targetRegion: "香椎",
    spotNames: [
      "古宮大明神社・訶志比宮址（沙庭斎場・棺掛椎）",
      "古宮大明神社・訶志比宮址",
      "香椎宮 古宮",
    ],
    title: "香椎宮起源の地 古宮（訶志比宮址） 記紀の橿日宮と大正4年本宮合祀の層構造",
    summary:
      "香椎宮本殿東方約100mに鎮座する香椎宮起源の地。『古事記』『日本書紀』に仲哀天皇の行宮「訶志比宮（橿日宮）」として記される伝承地であり、棺掛椎の神木伝承と沙庭斎場を伝える。仲哀天皇の神霊は長らく古宮に祀られ、香椎宮奉納獅子楽も本宮・古宮・弁財天の3所で舞われていたが、大正4年（1915年）に本殿へ遷座・合祀された。",
    currentDeities: "仲哀天皇（大正4年に本殿へ遷座合祀／古宮旧蹟・棺掛椎）",
    claimedOrigin: {
      statement:
        "仲哀天皇が熊襲征伐の行宮（橿日宮）を営み崩御した際、神功皇后が御棺を椎の木に掛けて香椎の地名が生じたと伝える香椎宮起源伝承。",
      sourceTitle: "香椎宮公式『境内案内（古宮）』・『古事記』『日本書紀』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "8世紀初頭『古事記』『日本書紀』・近世『筑前国続風土記』",
        targetEra: "古代（橿日宮伝承）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『古事記』『日本書紀』に仲哀天皇の「訶志比宮（橿日宮）」が記され、江戸時代の貝原益軒『筑前国続風土記』にも社家伝承の古宮跡として記録される。大正4年（1915年）に摂社古宮から仲哀天皇の神霊が香椎宮本殿へ遷座・合祀された。",
      sourceTitle: "『古事記』『日本書紀』・『筑前国続風土記』・香椎宮公式・福岡市東区歴史ガイド",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "8世紀『記紀』・江戸期『筑前国続風土記』・大正4年（1915年）遷座合祀",
        targetEra: "古代伝承〜近世・近代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "現在も香椎宮東方の森に古宮址・石段・神木「棺掛椎」および「仲哀天皇大本営御旧蹟」碑が保存され、香椎宮起源の空間を可視化している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "古代（8世紀『古事記』『日本書紀』）",
        description:
          "仲哀天皇の行宮「訶志比宮（橿日宮）」および神託の沙庭伝承が記紀に記録される。",
        certaintyTier: "A",
      },
      {
        era: "近世〜大正4年（1915年）",
        description:
          "江戸時代の貝原益軒『筑前国続風土記』に古宮伝承が記され、大正4年（1915年）に仲哀天皇の神霊が古宮から本殿へ遷座・合祀された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "香椎宮本殿東方丘陵上の古宮址・棺掛椎（神木）。先史考古遺構は未確認であり、記紀の橿日宮伝承と近世・大正4年合祀再編を確実な層とする。",
      features: [
        "仲哀天皇橿日宮址（古宮石壇・記念碑）",
        "神木「棺掛椎」（香椎地名起源伝承）",
        "旧香椎宮奉納獅子楽奉納地（本宮・古宮・弁財天）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["香椎宮社家", "仲哀天皇・神功皇后王権祭祀圏"],
      routeAndPoliticalContext:
        "香椎宮本宮（724年伝・728年万葉初見）の起源聖地であり、大正4年の合祀まで仲哀天皇を独立奉斎していた核心区画。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-nata-shikishiki-jinja",
    primarySpotIds: ["spot-nata-shikishiki"],
    primarySpotNames: ["奈多・志式神社", "志式神社"],
    targetSpotIds: ["spot-nata-shikishiki"],
    targetRegion: "奈多",
    spotNames: ["奈多・志式神社", "志式神社", "奈多志式神社"],
    title: "奈多・志式神社 早魚神事・農村舞台「志式座」と元禄〜明治の海辺祭祀層",
    summary:
      "福岡市東区奈多の松林砂丘上に鎮座する農漁業守護社（旧称・志々岐三郎天神、明治に志式神社へ改称）。元禄16年（1703年）大野貞勝による御供米寄進、天明4年（1784年）の疫病・飢饉退散祈願成就に始まる「万年願」奉納芝居、明治28年（1895年）久山町猪野神社から移築した福岡市指定有形民俗文化財「志式座」、昭和36年福岡県指定無形民俗文化財「早魚（はやま）行事」が継承されている。",
    currentDeities: "火明神・火酢芹神・豊玉姫神・十城別神・稚武王・葉山姫神（例祭11月19日）",
    claimedOrigin: {
      statement:
        "神功皇后の奈多浜軍議所伝承や千余年前の創立伝承（早魚神事由来）、および志々岐論社としての伝承を持つが、『福岡県神社誌』に「年月を徴すべきものなし」とある通り創建年代は未確定であり、後世伝承（重みC）として峻別する。",
      sourceTitle: "『福岡県神社誌』［A00-0072］・境内由緒碑",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "正徳5年（1715年）写書・昭和期『福岡県神社誌』",
        targetEra: "創建年代不詳（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌』［A00-0072］および福岡市文化財情報によれば、元禄16年（1703年）に大野貞勝が御供米を寄進、天明4年（1784年）に疫病・飢饉退散の礼として奉納芝居「万年願」が始まり、天保年間に福岡藩主（松平美濃守）の盗難除祈祷が行われた。明治5年（1872年）村社列格、明治28年（1895年）に農村舞台「志式座」（福岡市指定有形民俗文化財）を移築、昭和36年（1961年）に秋季大祭の「早魚行事」が福岡県無形民俗文化財に指定された。",
      sourceTitle: "福岡市教育委員会『福岡市の文化財（志式座・志式神社）』・『福岡県神社誌』［A00-0072］",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "元禄16年（1703年）〜昭和36年（1961年）公的文化財・神社誌記録",
        targetEra: "江戸中期〜近代・現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "奈多浜の松林砂丘に鎮座し、福岡市内唯一の現存農村舞台「志式座」（明治28年移築・市指定有形民俗文化財）、お潮井（奈多浜真砂）の習俗、および11月19日の県指定無形民俗文化財「早魚行事」が現役で継承されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸時代（元禄16年・1703年〜天保年間）",
        description:
          "元禄16年に大野貞勝が御供米を寄進。天明4年（1784年）に疫病・飢饉退散の「万年願」奉納芝居が始まり、天保年間には福岡藩主より盗難除祈祷が行われた。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）〜明治28年（1895年）",
        description:
          "明治期に「志式神社」へ改称・村社列格（明治5年）。明治28年に久山町猪野神社境内より常設農村舞台「志式座」を移築し、初老賀祭・夏季大祭（7月19日・20日）で現在も使用。",
        certaintyTier: "A",
      },
      {
        era: "昭和36年（1961年）",
        description:
          "秋季大祭の献魚包丁式「早魚（はやま）行事」が福岡県無形民俗文化財に指定された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "玄界灘に面する奈多砂丘の松林に鎮座し、奈多浜の真砂を用いるお潮井習俗（重みC）を継承。先史考古遺構は未確認であり、18世紀初頭以降の公的・民俗記録を確実な層とする。",
      features: [
        "福岡市指定有形民俗文化財「志式座」（明治28年移築・市内唯一現存の農村舞台）",
        "福岡県指定無形民俗文化財「早魚（はやま）行事」（毎年11月19日）",
        "奈多浜お潮井（真砂）の清め習俗",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡藩（松平美濃守・大野貞勝）", "和白村大字奈多氏子共同体（約300戸）"],
      routeAndPoliticalContext:
        "海の中道・奈多浜の漁業・農業共同体が育んだ海辺の民俗祭祀と農村舞台文化の拠点。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kasuga-kumano-jinja",
    primarySpotIds: ["spot-entity-a53cfb5c6869c4a342d4"],
    primarySpotNames: ["熊野神社"],
    targetSpotIds: ["spot-entity-a53cfb5c6869c4a342d4"],
    targetRegion: "春日",
    spotNames: ["熊野神社", "岡本 熊野神社", "須玖岡本 熊野神社"],
    title: "春日市岡本 熊野神社 須玖岡本遺跡・国重文銅矛鎔笵と宝徳〜近世権現社の層構造",
    summary:
      "奴国の中枢・須玖岡本遺跡の丘陵上に鎮座する岡本地区の産神（旧称・熊野権現社、境内仏堂併存）。弥生時代の青銅器鋳造遺物である国指定重要文化財「銅矛鎔笵（銅矛の鋳型）」を所蔵（寛政年間出土・『筑前国続風土記拾遺』記録）し、吉村家古文書には室町中期の宝徳年間（1449〜1451年）祖神奉祀・元和年間（1615〜1623年）本殿建立・正徳2年（1712年）再建が伝わる。",
    currentDeities: "伊弉諾尊・伊弉冉尊（旧称・熊野権現社／秋祭10月17日）",
    claimedOrigin: {
      statement:
        "正徳2年（1712年）社殿再建時の萬歳棟記録（吉村家古文書）に、宝徳年間（1449〜1451年）に岡本の先人がこの地を選び祖神を奉祀し、元和年間（1615〜1623年）に本殿を建立したと伝える。",
      sourceTitle: "吉村家古文書（正徳2年萬歳棟記録）・境内由緒碑",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "正徳2年（1712年）棟木記録",
        targetEra: "室町中期（1449〜1451年）〜江戸初期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "春日市公式文化財ガイドおよび『筑前国続風土記拾遺』『筑陽記』によれば、須玖岡本遺跡の弥生時代青銅器鋳造を示す「銅矛鎔笵」（寛政年間・1789〜1801年出土、国指定重要文化財・熊野神社所蔵／春日市奴国の丘歴史資料館寄託）が伝世し、中世末〜近世には旧称「熊野権現社」（境内仏堂併存）として岡本・野添・新村の産神とされ、貞享・元禄・宝永・天明・文化年間の奉納物および明治5〜10年『福岡県地理全誌』の「熊野神社」改称が記録される。",
      sourceTitle: "春日市公式文化財ガイド・『筑陽記』・『筑前国続風土記付録/拾遺』・『福岡県地理全誌』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "弥生時代遺物（寛政出土）・18〜19世紀筑前地誌・明治『福岡県地理全誌』",
        targetEra: "弥生時代遺跡立地・室町〜近世権現社・近代改称",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "須玖岡本遺跡の丘陵上に社殿・境内仏堂・注連掛石を維持し、国指定重要文化財「銅矛鎔笵」を神社所蔵文化財（資料館寄託）として伝え、年7回の祭礼（七夕ドンカン祭・秋祭等）を継続している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "弥生時代（須玖岡本遺跡立地）",
        description:
          "奴国中枢の弥生時代墳墓・青銅器鋳造遺跡上に位置し、寛政年間に境内付近から弥生時代の銅矛鎔笵（国指定重要文化財）が出土した。",
        certaintyTier: "A",
      },
      {
        era: "室町中期（宝徳年間・1449〜1451年）〜近世（旧熊野権現社）",
        description:
          "宝徳年間の祖神奉祀伝承と元和年間本殿建立・正徳2年再建（吉村家古文書）を経て、江戸時代には「熊野権現社」（境内仏堂併存）として岡本の産神となった（『筑陽記』『筑前国続風土記付録/拾遺』）。",
        certaintyTier: "A",
      },
      {
        era: "明治期（神仏分離・改称）",
        description:
          "明治5〜10年『福岡県地理全誌』において「熊野権現」から「熊野神社」への改称が確認される。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "弥生時代の奴国墳墓・青銅器生産拠点である須玖岡本遺跡の丘陵上に鎮座し、国指定重要文化財の銅矛鎔笵を所蔵する考古・信仰重層地点（弥生祭祀と中近世神社の直接連続は断定せず空間的積層として評価）。",
      features: [
        "国指定重要文化財「銅矛鎔笵（銅矛の鋳型）」（熊野神社所蔵・寛政年間出土）",
        "須玖岡本遺跡丘陵上の鎮座地（弥生墳墓上石伝承）",
        "境内仏堂を残す旧熊野権現社の空間構成",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["春日市岡本・須玖氏子共同体", "博多天野氏（近世奉祀）"],
      routeAndPoliticalContext:
        "奴国中枢の弥生考古層の上に、室町〜近世の熊野権現社・村落産神信仰と明治の社号改称が重なる象徴的地点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-mishima-shrine",
    primarySpotIds: ["spot-mishima-shrine"],
    primarySpotNames: ["御島神社（香椎浜海上の鳥居）", "御島神社"],
    targetSpotIds: ["spot-mishima-shrine"],
    targetRegion: "香椎浜",
    spotNames: ["御島神社（香椎浜海上の鳥居）", "御島神社"],
    title: "香椎浜 御島神社 海上岩礁の孤島祭祀と『八幡本紀』近世記録の層構造",
    summary:
      "香椎浜沖合の海上に浮かぶ岩島（御島）に鳥居と小祠を構える香椎宮の境外末社（祭神：綿津見神、例祭は陰暦8月15日）。海上孤島への自然祭祀を基底とし、江戸時代の貝原益軒『八幡本紀』に「岩島にて其の上に御島神社の社あり」と社殿の存在が明記されている。",
    currentDeities: "綿津見神（香椎宮境外末社・陰暦8月15日例祭）",
    claimedOrigin: {
      statement:
        "『日本書紀』神功皇后紀に記された橿日浦で皇后が髪を海水に滌いだ故事に因む聖地と伝えられる（後世の特定比定は重みCとして峻別）。",
      sourceTitle: "香椎宮公式『境内案内』・『日本書紀』引用由緒",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世社記（『八幡本紀』）所引の『日本書紀』伝承",
        targetEra: "神話・伝承（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "江戸時代の貝原益軒『八幡本紀』に「香椎宮の西、浜男と云ふ所の浜、是即ち橿日浦なり。ここより八、九町ばかり沖に大岩あり。是を御島と云ふ…岩島にて其の上に御島神社の社あり」と記され、近世には海上の岩島上に社祠を置く香椎宮末社として確立していたことが確認できる。",
      sourceTitle: "貝原益軒『八幡本紀』・香椎宮公式『境内案内』",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "江戸時代前期（貝原益軒『八幡本紀』）",
        targetEra: "海上孤島祭祀・江戸時代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "埋立・都市化が進んだ現在も博多湾香椎浜の海上に岩礁・鳥居・小祠が残り、陸側の濱男神社と対を成す海上祭祀拠点として香椎宮が管理・例祭を継続している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "原初〜古代（海上岩礁立地）",
        description:
          "香椎潟沖合の海上孤島・岩礁を海神（綿津見神）の依代とする海上祭祀空間。",
        certaintyTier: "A",
      },
      {
        era: "江戸時代（貝原益軒『八幡本紀』）",
        description:
          "江戸時代の貝原益軒『八幡本紀』に浜男沖八九町の岩島上の「御島神社」として明記され、香椎宮境外末社・海上祭祀点として定着。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "香椎浜沖合に浮かぶ海上の岩島（孤島）そのものを鎮座地とする海上祭祀景観。発掘遺構は未確認だが、物理的孤島祭祀立地（重みA）と近世地誌『八幡本紀』の確実な記録を併せ持つ。",
      features: [
        "博多湾香椎浜海上の岩島（孤島）と鳥居・小祠",
        "陸側遥拝拠点・濱男神社との相互補完関係",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["香椎宮社家", "博多湾海人・綿津見信仰圏"],
      routeAndPoliticalContext:
        "志賀海神社・博多住吉神社と連なる博多湾海上祭祀網の一角を成し、香椎宮の海側結節点を担う境外末社。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kashii-tongu",
    primarySpotIds: ["spot-kashii-tongu"],
    primarySpotNames: ["香椎宮 頓宮"],
    targetSpotIds: ["spot-kashii-tongu"],
    targetRegion: "香椎",
    spotNames: ["香椎宮 頓宮", "香椎宮頓宮"],
    title: "香椎宮 頓宮 勅使道・明治万葉歌碑と隔年神幸式御旅所の層構造",
    summary:
      "香椎宮本宮から西へ約1km延びる勅使道の海側起点に位置する御旅所。2年に1度の春季氏子大祭（神幸式・お下り／お上り）で三基の御神輿が一泊する祭祀拠点であり、境内には明治21年（1888年）三条実美筆の香椎潟万葉歌碑が建ち、大正14年（1925年）の勅祭10年毎化に伴う勅使道大改修と大正15年（1926年）の楠165本献木を経て現在の並木参道景観が形成された。",
    currentDeities: "香椎宮御旅所（隔年春季氏子大祭・御神幸式駐輦地）",
    claimedOrigin: {
      statement:
        "香椎宮の旧海岸線（香椎潟）に面する御旅所として神幸式のお下り・お上りの舞台を担うが、頓宮社殿自体の古代創建年代は未詳。",
      sourceTitle: "香椎宮公式『境内案内』『神事・行事』・福岡市東区役所解説板",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "香椎宮公式・福岡市東区役所解説板",
        targetEra: "近世〜近代整備",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡市東区役所解説板および香椎宮公式記録によれば、明治21年（1888年）に三条実美筆の「香椎潟万葉歌碑」（福岡市文化財）が頓宮境内に建立され、大正14年（1925年）の10年毎勅祭開始を機に頓宮〜本宮間の参道が大改修されて「勅使道」と命名、大正15年（1926年）に福岡県各団体により楠165本が献木された。",
      sourceTitle: "福岡市東区役所『香椎宮参道（勅使道）説明板』・福岡市文化財・香椎宮公式",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "明治21年（1888年）歌碑・大正14〜15年（1925〜1926年）勅使道整備",
        targetEra: "近代（明治・大正）〜現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "勅使道の起点に頓宮社殿と香椎潟万葉歌碑を擁し、現在も2年に1度の春季氏子大祭で三基の御神輿行列・踏歌・獅子楽が往復する神幸式の要衝となっている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "明治21年（1888年）",
        description:
          "頓宮境内に三条実美筆の「香椎潟万葉歌碑」が建立され、神亀5年（728年）香椎浦詠歌の顕彰拠点となった。",
        certaintyTier: "A",
      },
      {
        era: "大正14年〜大正15年（1925〜1926年）",
        description:
          "大正14年の10年毎勅祭制度化を機に本宮〜頓宮間参道が大改修されて「勅使道」と命名され、大正15年に楠165本の献木祭が行われた。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "昭和初期まで丘麓へ波が打ち寄せた旧香椎潟海岸線上の御旅所。頓宮自体の古代遺構は未確認であり、明治21年歌碑・大正14〜15年勅使道整備と隔年神幸式の近代〜現代層を誠実に評価する。",
      features: [
        "香椎宮神幸式御旅所（2年に1度のお下り・お上り神事）",
        "明治21年（1888年）建立「香椎潟万葉歌碑」",
        "大正14〜15年整備「勅使道」楠並木起点",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["香椎宮社家・氏子", "勅使参向・福岡県各献木団体"],
      routeAndPoliticalContext:
        "旧香椎潟の浜辺と香椎宮本宮を約1kmの直線参道「勅使道」で繋ぐ近代勅祭・神幸式の海側結節点。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-kashii-makioto-shrine",
    primarySpotIds: ["spot-kashii-makioto-shrine"],
    primarySpotNames: ["巻尾神社"],
    targetSpotIds: ["spot-kashii-makioto-shrine"],
    targetRegion: "香椎",
    spotNames: ["巻尾神社", "香椎宮 摂社 巻尾神社"],
    title: "香椎宮 摂社 巻尾神社 中臣烏賊津大連奉斎と明治11年摂社列格の層構造",
    summary:
      "香椎宮本殿東方玉垣外に鎮座する摂社（例祭7月8日）。祭神は仲哀天皇・神功皇后に仕えた中臣烏賊津大連命と伝え、社家の祖先神伝承を保持する。『福岡県神社誌』の香椎宮摂社欄に記載され、明治11年（1878年）に摂社へ列格した。",
    currentDeities: "中臣烏賊津大連命（香椎宮摂社・例祭7月8日）",
    claimedOrigin: {
      statement:
        "仲哀天皇・神功皇后に仕えて香椎守護を命じられた中臣烏賊津大連命を祀り、宮司家・古代中臣氏の祖先神伝承を伝えるが、独立した古代創建年代の一次史料は未確認であり重みCとして峻別する。",
      sourceTitle: "香椎宮公式『境内案内（巻尾神社）』・社家伝承",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世〜近代香椎宮由緒",
        targetEra: "古代伝承（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌』［A00-0001］香椎宮項および香椎宮公式記録において本殿右側垣外の摂社として記載され、明治11年（1878年）に香椎宮の境内摂社に列格されたことが確認できる。",
      sourceTitle: "『福岡県神社誌』［A00-0001］・香椎宮公式『境内案内』",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "明治11年（1878年）摂社列格・昭和期『福岡県神社誌』",
        targetEra: "近代（明治11年）〜現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "香椎宮本殿東方玉垣外に鎮座し、武内神社と並ぶ香椎宮の二大境内摂社として毎年7月8日の例祭が維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "明治11年（1878年）",
        description:
          "近代の香椎宮境内整備に伴い摂社に列格され、本殿東方玉垣外の摂社として『福岡県神社誌』に登載された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "香椎宮本殿東方玉垣外の境内摂社区画。独立した考古遺構は未確認であり、明治11年摂社列格と『福岡県神社誌』登載を確実な時代層とする。",
      features: ["香椎宮本殿東方玉垣外の摂社社殿", "中臣烏賊津大連・社家祖先神伝承"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["香椎宮社家（木家・中臣氏系伝承）"],
      routeAndPoliticalContext:
        "本宮本殿を挟み武内神社（西）と巻尾神社（東）が対置される香椎宮境内の祭祀職掌空間。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-hakata-sumiyoshi-shiga-sha",
    primarySpotIds: ["spot-sumiyoshi-shiga-sha"],
    primarySpotNames: ["博多住吉神社 境内 志賀神社", "住吉神社 摂社 志賀神社"],
    targetSpotIds: ["spot-sumiyoshi-shiga-sha"],
    targetRegion: "博多",
    spotNames: ["博多住吉神社 境内 志賀神社", "志賀神社（住吉神社境内）"],
    title: "博多住吉神社 摂社 志賀神社 綿津見三神並祀と志賀氏奉納文化の層構造",
    summary:
      "博多住吉神社本殿左手前に船玉・人丸・菅原社と並んで鎮座する境内摂社（祭神：綿津見三神＝志賀大神、例祭6月1日）。『古事記』禊段で住吉三神と並行誕生した海神・綿津見三神を本宮境内へ並祀する構造を示し、豊後国久住の志賀氏が報恩感謝で奉納建立した「志賀神社福分小判」が知られる。独立した古代創建史料は未確認のため、本宮の古代〜中世通史とは分離して境内摂社としての近世〜現代層を独立評価する。",
    currentDeities: "綿津見三神（志賀大神）（博多住吉神社境内摂社・例祭6月1日）",
    claimedOrigin: {
      statement:
        "伊邪那岐命の禊で住吉三神と並行誕生した海洋守護神・綿津見三神を祀る境内摂社。摂社単独の創建年代は不詳であり、本宮の古代史料と峻別する。",
      sourceTitle: "博多住吉神社公式『境内のご案内』",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "博多住吉神社公式境内案内",
        targetEra: "創建年代不詳（境内摂社）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "博多住吉神社公式記録および『福岡県神社誌』所収の住吉神社境内社構成において、船玉・人丸・菅原社と並ぶ境内摂社「志賀神社」（綿津見三神・例祭6月1日）として維持され、豊後国久住の志賀氏による「志賀神社福分小判」奉納など近世〜現代の開運・海上安全信仰を伝えている。",
      sourceTitle: "博多住吉神社公式『境内のご案内』・『福岡県神社誌』",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "近代神社誌・博多住吉神社公式境内案内",
        targetEra: "近世〜現代（境内摂社）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "博多住吉神社本殿左手前の四社並列区画に鎮座し、志賀神社福分小判の奉納碑とともに毎年6月1日の例祭が行われている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近世〜現代（博多住吉神社境内摂社体制）",
        description:
          "博多住吉神社境内において、船玉・人丸・菅原社と並ぶ摂社として海洋守護・開運信仰を担い、豊後久住の志賀氏による「志賀神社福分小判」奉納など現代まで崇敬が継承されている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "博多住吉神社本殿左手前の境内摂社区画。独立した考古遺構は未確認であり、本宮の古代〜中世地層をコピーせず境内摂社の近世〜現代層として誠実に位置づける。",
      features: [
        "住吉三神と綿津見三神の境内並祀構造",
        "豊後国久住・志賀氏奉納「志賀神社福分小判」",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["博多住吉神社社家", "豊後国久住・志賀氏（志賀大神氏子）"],
      routeAndPoliticalContext:
        "博多湾の二大海洋神格（住吉神・志賀綿津見神）が本宮境内で交差する複合聖域の摂社。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-itatuke-ruins",
    primarySpotIds: ["spot-itatuke-ruins"],
    primarySpotNames: ["板付遺跡弥生館"],
    targetSpotIds: ["spot-itatuke-ruins"],
    targetRegion: "福岡市博多区",
    spotNames: ["板付遺跡弥生館", "板付遺跡"],
    title: "板付遺跡 縄文晩期〜弥生前期の初期水田稲作と環濠集落の層構造",
    summary:
      "福岡市博多区板付の低台地および沖積低地に広がる国指定史跡（昭和51年・1976年指定）。縄文時代晩期終末から弥生時代前期にかけての灌漑水路・井堰・畦畔を備えた本格的水田遺構と、台地上の卵形環濠集落・貯蔵穴が一体に発掘され、列島初期農耕社会の成立を示す基準遺跡である。",
    currentDeities: "（縄文晩期〜弥生前期 環濠集落・水田遺跡）",
    claimedOrigin: {
      statement:
        "1951年（昭和26年）以降の学術発掘調査で縄文晩期土器（夜臼式）と弥生前期土器（板付I式）の共伴および水田跡が確認され、日本稲作農耕黎明期の指標遺跡として位置づけられた。",
      sourceTitle: "福岡市教育委員会発掘調査報告書・文化庁『国指定文化財等データベース（板付遺跡）』",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "1951年〜1978年発掘調査・1976年国史跡指定",
        targetEra: "縄文時代晩期〜弥生時代前期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文化庁『国指定文化財等データベース（史跡 板付遺跡）』および福岡市教育委員会の発掘調査により、縄文時代晩期後半の水田跡（畦畔・水路・井堰・足跡・石包丁・炭化米）および弥生時代前期の卵形環濠集落（南北約110m・東西約80m）が実証されている。",
      sourceTitle: "文化庁『国指定文化財等データベース』・福岡市教育委員会",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "縄文時代晩期〜弥生時代前期遺構（1976年国史跡指定）",
        targetEra: "縄文時代晩期〜弥生時代前期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市博多区板付の史跡公園として環濠・竪穴住居・水田遺構が復元整備され、併設の板付遺跡弥生館で発掘断面と出土資料を公開している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "縄文時代晩期〜弥生時代前期",
        description:
          "低湿地に灌漑水路・井堰を備えた水田が開かれ、隣接低台地に環濠集落と貯蔵穴群が営まれた。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "御笠川・諸岡川流域の低台地と後背湿地に展開した初期農耕集落・水田遺構。純粋な先史・弥生基盤層（L1）として位置づけ、隣接する諸岡八幡宮の近代村社層とは厳格に分離する。",
      features: [
        "縄文時代晩期〜弥生時代前期の水田跡（畦畔・水路・井堰・石包丁）",
        "弥生時代前期の卵形環濠集落および貯蔵穴群（国指定史跡）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡平野初期水田農耕集団"],
      routeAndPoliticalContext:
        "玄界灘沿岸（菜畑遺跡等）から博多湾奥・福岡平野へ本格展開した初期稲作社会の基準拠点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-najima-castle-ruins",
    primarySpotIds: ["spot-najima-castle-ruins"],
    primarySpotNames: ["名島城跡"],
    targetSpotIds: ["spot-najima-castle-ruins"],
    targetRegion: "福岡市東区",
    spotNames: ["名島城跡", "名島城"],
    title: "名島城跡 天正小早川隆景修築と慶長福岡城転用（「名島引け」）の層構造",
    summary:
      "福岡市東区名島の博多湾突出半島丘陵に築かれた戦国末〜近世初頭の海城跡。天文年間（1532〜1555年）の立花城出城に始まり、天正15〜16年（1587〜1588年）に豊臣秀吉の命を受けた小早川隆景が筑前居城として大規模修築し九州監察・文禄慶長の中継拠点となった。慶長5年（1600年）黒田長政が入城後、福岡城築城に伴い慶長7年（1602年）頃に廃城（「名島引け」）となった。",
    currentDeities: "（海城跡・史跡／現在城跡丘上に名島神社が鎮座）",
    claimedOrigin: {
      statement:
        "天文年間に立花氏の出城として築かれ、天正15年の九州平定後に筑前国を与えられた小早川隆景が博多湾を制する海城として修築した経緯を伝える。",
      sourceTitle: "福岡市博物館アーカイブズ・福岡市教育委員会案内板",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世古図・自治体解説",
        targetEra: "天文年間〜天正16年（1588年）修築",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡市博物館所蔵史料（『小早川秀秋替地宛行状』慶長5年・『名島城古図』）および福岡市教育委員会の発掘調査により、天正16年（1588年）以降の小早川隆景・秀秋期の本丸・二の丸・三の丸・石垣遺構、および慶長5年（1600年）黒田長政入城から慶長7年（1602年）頃の福岡城移転廃城（市指定有形文化財「名島門」現存）が確認されている。",
      sourceTitle: "福岡市博物館アーカイブズ『小早川氏と筑前国・博多』・福岡市教育委員会発掘調査",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "天正16年（1588年）修築・慶長5〜7年（1600〜1602年）廃城・発掘遺構",
        targetEra: "戦国末（天正・文禄）〜近世初頭（慶長廃城・近代公共転用）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区名島の丘陵に本丸・二の丸跡の地形・石碑・解説板が残り、城門の一部は福岡城下へ移築され福岡市指定有形文化財「名島門」として現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "戦国時代〜文禄・慶長期（1588年〜1600年）",
        description:
          "小早川隆景・秀秋の筑前居城として博多湾の水運を掌握する海城へ修築され、朝鮮出兵時の九州中継拠点として機能した。",
        certaintyTier: "A",
      },
      {
        era: "慶長5〜7年（1600〜1602年）〜近代",
        description:
          "関ヶ原後に黒田長政が入城したのち福岡城築城に伴い廃城・資材転用（「名島引け」）され、近代には周辺海浜へ名島火力発電所・名島水上飛行場等が整備された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "多々良川河口と博多湾に突き出す三方海の半島丘陵。戦国末〜安土桃山期の海城遺構（L4）と慶長廃城・福岡藩転用・近代都市インフラ（L5）の二層で確認される。",
      features: [
        "天正16年（1588年）小早川隆景修築の博多湾海城遺構（発掘確認）",
        "慶長7年（1602年）頃「名島引け」による福岡城への資材転用（名島門現存）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["小早川隆景・秀秋", "福岡藩黒田長政"],
      routeAndPoliticalContext:
        "多々良浜古戦場と博多湾航路を扼する要衝に築かれ、中世戦国城郭から近世福岡城下町への権力移行を画した海城跡。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-tsuya-tenjinsha",
    primarySpotIds: ["spot-tsuya-tenjinsha"],
    primarySpotNames: ["津屋天神社"],
    targetSpotIds: ["spot-tsuya-tenjinsha"],
    targetRegion: "多々良川流域",
    spotNames: ["津屋天神社"],
    title: "津屋天神社（旧無格社・字七清水）近代神社誌登録と由緒未確定の地域小社",
    summary:
      "福岡市東区多の津5丁目（旧糟屋郡多々良村大字津屋字七清水）に鎮座する菅原神奉斎の小社。『福岡県神社誌』[A00-1883]に旧社格・無格社、由緒不詳として登録されており、古代・中世への遡及根拠は未確認のまま近現代の地域祭祀（L5・重みB）として誠実に保持する。",
    currentDeities: "菅原神",
    claimedOrigin: {
      statement:
        "由緒不詳（『福岡県神社誌』[A00-1883]）。旧小字「七清水」と水利用・旧津屋集落祭祀の関係は今後の検証課題として留保する。",
      sourceTitle: "『福岡県神社誌』[A00-1883]（天神社・糟屋郡多々良村大字津屋字七清水）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "由緒不詳",
      },
    },
    oldestAttestedRecord: {
      statement:
        "昭和期『福岡県神社誌』[A00-1883]に、社名「天神社」、所在地「糟屋郡多々良村大字津屋字七清水」、祭神「菅原神」、社格「無格社」、由緒「不詳」と記録される。",
      sourceTitle: "『福岡県神社誌』[A00-1883]",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和期（近代神社誌編纂）",
        targetEra: "近代（無格社登録・由緒不詳）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区多の津5丁目の住宅街に社殿と小祠が現存し、旧津屋集落の地域小社として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近代（『福岡県神社誌』記録）",
        description:
          "『福岡県神社誌』[A00-1883]に無格社・由緒不詳として登載。創建・分祀の年代や多々良老松神社との前後関係は未確認。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "旧小字「七清水」という地名が残るが、現時点で考古学的遺構・湧水祭祀の一次裏付けは未確認。",
      features: ["旧小字「七清水」（湧水裏付け未確認）"],
      certaintyTier: "C",
    },
    clanAndRouteContext: {
      clans: ["旧多々良村大字津屋集落"],
      routeAndPoliticalContext:
        "多々良老松神社（字屋敷）とともに旧津屋集落に並存する天神祭祀。由来・分祀関係は未確定。",
      certaintyTier: "C",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-yusu-tenmangu",
    primarySpotIds: ["spot-yusu-tenmangu"],
    primarySpotNames: ["柚須天満宮"],
    targetSpotIds: ["spot-yusu-tenmangu"],
    targetRegion: "粕屋町",
    spotNames: ["柚須天満宮"],
    title: "柚須天満宮（旧村社・柚須氏子総代会）明治村社列格と未確認石造物の層構造",
    summary:
      "福岡県糟屋郡粕屋町柚須に鎮座する菅原神奉斎の旧村社。『福岡県神社誌』[A00-0120]に「由緒不詳、明治五年（1872）十一月三日村社に定めらる」と記録され、現在も柚須氏子総代会による年間祭事暦が継承されている。境内の三円形彫刻を持つ自然石は地域資料上の「石神」との同一性・彫刻年代ともに未確認として留保し、L5（明治村社列格）のみを成立層とする。",
    currentDeities: "菅原神",
    claimedOrigin: {
      statement:
        "由緒不詳（『福岡県神社誌』[A00-0120]）。境内の三円形彫刻を持つ自然石と地域資料上の「石神」の同一性・制作年代は未確認。",
      sourceTitle: "『福岡県神社誌』[A00-0120]（天満神社・糟屋郡仲原村大字柚須）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "由緒不詳",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌』[A00-0120]に、社名「天満神社」、所在地「糟屋郡仲原村大字柚須」、祭神「菅原神」、由緒「不詳、明治五年（1872）十一月三日村社に定めらる」と記録される。",
      sourceTitle: "『福岡県神社誌』[A00-0120]",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和期（原記録は明治5年村社列格）",
        targetEra: "明治5年（1872年）村社列格・由緒不詳",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "柚須氏子総代会の管理下で歳旦祭・豊作祈願祭・夏祭・天満宮大祭・秋祭（おくんち）・除夜祭の祭事暦が掲示・維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "明治5年（1872年・近代社格制度）",
        description:
          "明治5年11月3日に村社に列格（『福岡県神社誌』[A00-0120]）。以降、柚須区の氏子総代会が年間祭事と境内石造物を管理。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "コンクリート囲い内に紙垂付榊を供えた三円形彫刻の自然石が現存するが、地域資料上の「石神」との同一性・文字・年代は未確定。",
      features: ["三円形彫刻の自然石（石神との同一性・年代未確認）"],
      certaintyTier: "C",
    },
    clanAndRouteContext: {
      clans: ["糟屋郡粕屋町柚須区・氏子総代会"],
      routeAndPoliticalContext:
        "多々良川下流南岸・旧仲原村域の集落鎮守。古代・中世遺構との直接関連は未確認。",
      certaintyTier: "C",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-uchihashi-kumano-jinja",
    primarySpotIds: ["spot-uchihashi-kumano-jinja"],
    primarySpotNames: ["内橋熊野神社"],
    targetSpotIds: ["spot-uchihashi-kumano-jinja"],
    targetRegion: "粕屋町",
    spotNames: ["内橋熊野神社"],
    title: "内橋熊野神社（旧字榊森）天然記念物社叢・放生会榊挿式・近代戦争記憶の層構造",
    summary:
      "福岡県糟屋郡粕屋町内橋（旧大川村大字内橋字榊森）に鎮座する村社（祭神：伊邪那岐神・伊邪那美神・速玉男神）。『福岡県神社誌』[A00-0099]に「由緒不詳、明治5年11月3日村社列格、隔年9月1日筥崎宮放生会榊挿式を執行」と記され、境内には粕屋町指定天然記念物「熊野神社のスダジイ」「熊野神社のフジ」および本殿背面から森を向く鳥居・五穀神・機雷献納碑・出征軍人碑が残る。昭和5年（1930年）「熊野神社御由緒記」の社伝回顧は重みC（claimedOrigin）に厳格分離し、時代層はL5（近代社誌・社格制度）、祈り層はP1（自然・依代）・P2（放生会榊挿式）・P5（近代戦争記憶・鎮魂）として評価する。",
    currentDeities: "伊邪那岐神・伊邪那美神・速玉男神",
    claimedOrigin: {
      statement:
        "昭和5年（1930年）3月銘「熊野神社御由緒記」（筥崎宮宮司・行弘糺謹識）に、往昔より筥崎八幡宮の祓殿として勅使御下向時に祓の儀を修めたと伝える（近代碑文の社伝回顧であり重みCとしてL2〜L4根拠には算入しない）。",
      sourceTitle: "「熊野神社御由緒記」（昭和5年3月碑文・重みC）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "昭和5年（1930年）",
        targetEra: "由緒不詳（古代遡及の一次裏付け未確認）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌』[A00-0099]に、所在地「糟屋郡大川村大字内橋字榊森」、祭神「伊邪那岐神・伊邪那美神・速玉男神」、由緒「不詳、明治五年（1872年）十一月三日村社に定めらる」、祭事に「春季祭・夏季祭・隔年九月一日筥崎宮放生会（仲秋祭）榊挿式を執行す」、昭和10年12月26日神饌幣帛料供進指定と記録される。",
      sourceTitle: "『福岡県神社誌』[A00-0099]・粕屋町指定天然記念物一覧",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和期（近代神社誌編纂）",
        targetEra: "明治5年（1872年）〜昭和前期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糟屋町内橋759に社殿・本殿背後の森を向く鳥居・粕屋町指定天然記念物「熊野神社のスダジイ」「熊野神社のフジ」・五穀神（古墳状の高まり、古墳否か未確定）・機雷献納碑・出征軍人碑が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "明治5年（1872年）〜昭和10年（1935年）",
        description:
          "明治5年11月3日に村社列格、大正11年（1922年）皇后陛下御参拝時の御玉串・御祓串への榊献納、昭和5年（1930年）「熊野神社御由緒記」建立、昭和10年（1935年）神饌幣帛料供進指定（『福岡県神社誌』）。あわせて機雷献納碑・出征軍人碑が境内に建立された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "旧字「榊森」に現存する粕屋町指定天然記念物「熊野神社のスダジイ」「熊野神社のフジ」（御神木・社叢）。なお五穀神下の高まりは粕屋町公開文化財で古墳確認がなく、考古学的裏付けは未確定として留保する。",
      features: [
        "粕屋町指定天然記念物「熊野神社のスダジイ」「熊野神社のフジ」",
        "旧字「榊森」・本殿背面から森を向く鳥居",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["糟屋郡粕屋町内橋氏子共同体"],
      routeAndPoliticalContext:
        "隔年9月1日の筥崎宮放生会（仲秋祭）榊挿式・御神輿清め等の祭祀奉仕を通じて広域祭祀と結ぶが、筥崎宮の末社・制度的従属や古代官道・那津官家との直接関係は未確認。",
      certaintyTier: "B",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kushida-shrine",
    primarySpotNames: ["櫛田神社"],
    primarySpotIds: ["spot-kushida-shrine"],
    targetSpotIds: ["spot-kushida-shrine"],
    targetRegion: "福岡市博多区",
    spotNames: ["櫛田神社"],
    title: "博多総鎮守・櫛田神社 中世祇園祭礼と近世〜近代都市記憶集積の層構造",
    summary:
      "福岡市博多区上川端町に鎮座する博多総鎮守。天平宝字元年（757年）勧請の社伝は重みC（claimedOrigin）として古代層へは算入せず、正慶2年（1333年）『博多日記』初見と中世祇園祭礼（博多祇園山笠）・元寇遺物（蒙古碇石）、天正15年（1587年）豊臣秀吉の太閤町割りに伴う社殿造営・近世黒田家庇護（『筑前国続風土記』）、さらに近代の句碑・演劇人寄進碑・廉売市場・行幸記念殿が集積した都市記憶の器として、時代層はL4（中世）・L5（近世〜近代）、祈り層はP1・P2・P3・P5として評価する。",
    currentDeities: "大幡主命（櫛田宮）・天照皇大神（大神宮）・素盞嗚命（祇園宮）",
    claimedOrigin: {
      statement:
        "天平宝字元年（757年）に伊勢国松坂の櫛田神社を勧請したとする社伝由緒（重みCとして古代L2/L3層には算入しない）。",
      sourceTitle: "櫛田神社社伝由緒（重みC）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世以降の社伝",
        targetEra: "天平宝字元年（757年）伝承（一次裏付け未確認）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "正慶2年（1333年）『博多日記』に「櫛田宮」の記載が確認され、中世博多の祇園祭礼（博多祇園山笠）および元寇（蒙古襲来）関連遺物の蒙古碇石、さらに天正15年（1587年）豊臣秀吉による太閤町割りに伴う社殿造営・近世黒田家庇護（『筑前国続風土記』）へと連なる。",
      sourceTitle: "『博多日記』（1333年）・『筑前国続風土記』・福岡市文化財情報",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "鎌倉末〜近世地誌",
        targetEra: "1333年〜近世",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市博多区上川端町1-41に本殿・博多祇園山笠飾り山・福岡県指定天然記念物「櫛田の銀杏（イチョウ）」（夫婦銀杏・御神木）・霊泉鶴の井戸・博多大水道石蓋・花本大神句碑・川上音二郎寄進碑・博多廉売の碑・大正天皇行幸記念殿が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "天正15年（1587年）〜江戸期",
        description:
          "天正15年（1587年）豊臣秀吉による太閤町割りと社殿造営、および慶長5年（1600年）頃の博多大水道整備・江戸期黒田家庇護を経て博多の総鎮守空間が整えられた。",
        certaintyTier: "A",
      },
      {
        era: "明治〜昭和期",
        description:
          "明治26年（1893年）花本大神句碑建立（題字：聖福寺住職・東瀛老師）、川上音二郎寄進碑、1918年10月博多廉売市場（博多廉売の碑）、1957年11月大正天皇行幸記念殿移築など都市生活・文化の記憶が集積した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "福岡県指定天然記念物「櫛田の銀杏（イチョウ）」・夫婦銀杏（御神木）・霊泉鶴の井戸（P1 自然・依代として評価し、先史L1層数には算入しない）。",
      features: [
        "福岡県指定天然記念物「櫛田の銀杏（イチョウ）」",
        "夫婦銀杏（御神木）・霊泉鶴の井戸",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["博多町人共同体・山笠衆"],
      routeAndPoliticalContext:
        "中世貿易都市博多の祇園祭礼と、近世太閤町割り・黒田家庇護から近代都市活動までを受け止めた地域の記憶を統合する中心空間。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-shitateruhime-shrine",
    primarySpotNames: ["下照姫神社"],
    primarySpotIds: ["spot-shitateruhime-shrine"],
    targetSpotIds: ["spot-shitateruhime-shrine"],
    targetRegion: "福岡市博多区",
    spotNames: ["下照姫神社"],
    title: "博多瓦町・下照姫神社 慶長町割移転・瓦職人守護と住吉頓宮の層構造",
    summary:
      "福岡市博多区祇園町8-21に鎮座する下照姫神社。旧社地「吉聖の森」からの社伝由緒は重みC（claimedOrigin）として分離し、慶長5年（1600年）黒田長政による博多瓦町町割りに伴う移転、備前国瓦職人の町守護神・職人信仰（旧称・吉祥天社、良縁信仰）、住吉神社大祭の御旅所（頓宮）、明治45年（1912年）住吉神社摂社化という近世〜近代の都市再編史に基づき、時代層L5・祈り層P2・P3・P5として評価する。",
    currentDeities: "下照姫・衣通姫・味耜高彦根神",
    claimedOrigin: {
      statement:
        "もと吉聖の森に鎮座し火災で衰退したとの社伝由緒、および住吉神社大祭の御旅所（頓宮）由緒（重みCとして古代・中世層には算入しない）。",
      sourceTitle: "『下照姫神社御略記』（社伝由緒・重みC）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世以降の社伝",
        targetEra: "慶長5年（1600年）以前（一次史料未確認）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "慶長5年（1600年）、黒田長政による博多瓦町の町割りに伴い現在地へ移転し、備前国から移住した瓦職人の町守護神・職人信仰（旧称・吉祥天社、良縁信仰）および住吉神社大祭の御旅所（頓宮）として祀られ、明治45年（1912年）に住吉神社の摂社となった記録（『下照姫神社御略記』・『福岡県神社誌』）。",
      sourceTitle: "『下照姫神社御略記』・『福岡県神社誌』",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世〜昭和期編纂",
        targetEra: "慶長5年（1600年）〜明治45年（1912年）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市博多区祇園町8-21に社殿および「下照姫神社御略記」説明板が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "慶長5年（1600年）",
        description:
          "黒田長政による博多瓦町の町割りに伴い現在地へ移転し、備前瓦職人の町守護神として維持された。",
        certaintyTier: "B",
      },
      {
        era: "明治45年（1912年）",
        description: "住吉神社の摂社に列せられ、大祭御旅所（頓宮）としての連携が制度的に継承された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement: "慶長5年（1600年）町割再編後の博多市街地に位置し、旧社地「吉聖の森」の所在地・遺構は未確認。",
      features: ["旧博多瓦町町割の守護神空間", "住吉神社大祭の御旅所（頓宮）"],
      certaintyTier: "B",
    },
    clanAndRouteContext: {
      clans: ["備前国移住瓦職人集団・博多瓦町氏子"],
      routeAndPoliticalContext:
        "黒田長政の博多町割整備と職人集団移住、ならびに住吉神社大祭の頓宮連携を結節する都市再編社。",
      certaintyTier: "B",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
];
