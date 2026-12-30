import type { SacredSiteStratigraphyProfile } from "../source-evaluation";

/**
 * 糸島エリア（高祖神社など）の祭祀史7項目プロファイル。
 */
export const ITOSHIMA_STRATIGRAPHY_PROFILES: readonly SacredSiteStratigraphyProfile[] = [
  {
    id: "stratigraphy-takasu-jinja",
    primarySpotIds: ["spot-entity-c7a88993fa1035fe5cf1"],
    primarySpotNames: ["高祖神社"],
    targetSpotIds: ["spot-entity-c7a88993fa1035fe5cf1"],
    targetRegion: "糸島",
    spotNames: ["高祖神社", "高礒比咩神"],
    title: "高祖神社 国史現在社と中世原田氏・夜神楽の層構造",
    summary:
      "糸島平野南東の要衝・高祖山（標高416m）西麓に鎮座し、『日本三代実録』元慶元年（877年）条に「筑前国高礒比咩神」と見える国史現在社。神功皇后・玉依姫伝承を語る社伝由緒、中世の高祖城主・原田氏による天文10年（1541年）の本殿造営（国重要文化財）や福岡県指定無形民俗文化財「高祖神楽」、近世福岡藩黒田家の社領庇護が累重する。",
    currentDeities: "彦火々出見尊（主祭神）、玉依姫命（左座）、息長足姫命（右座）",
    claimedOrigin: {
      statement:
        "高祖山麓に鎮座する怡土郡古社として、彦火々出見尊・玉依姫命・神功皇后を祀る社伝由緒を伝える（背後の山上城郭遺構は高祖山区画として分離評価）。",
      sourceTitle: "高祖神社社伝・『筑前国続風土記』所収古縁起",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世社伝",
        targetEra: "上古伝承期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『日本三代実録』元慶元年（877年）9月25日条に「筑前国高礒比咩神」へ従五位下を授与した記事が見え、律令期の国史現在社として確実な文献初見を備える。",
      sourceTitle: "『日本三代実録』（901年）元慶元年条",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "延喜元年（901年）",
        extantManuscriptEra: "平安〜近世古写本",
        targetEra: "平安時代前期（9世紀・877年）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "天文10年（1541年）に高祖城主・原田興種・隆種が造営した三間社流造の本殿が現存し、国の重要文化財に指定されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "平安時代前期（877年）",
        description:
          "高祖山を背後に控える地勢のもと、『日本三代実録』に「高礒比咩神」の神階授与が記録される国史現在社として確立。",
        certaintyTier: "A",
      },
      {
        era: "中世・戦国期（原田氏崇敬と高祖神楽）",
        description:
          "高祖城を拠点とした原田氏が氏神・鎮護社として厚く庇護し、天文10年（1541年）に現存本殿を造営。応仁元年（1467年）頃に原田種親が伝えたと伝える夜神楽「高祖神楽」は氏子の奉仕により継承され、福岡県指定無形民俗文化財となっている。",
        certaintyTier: "A",
      },
      {
        era: "近世〜現代（黒田家庇護と地域祭祀）",
        description:
          "江戸期には福岡藩主黒田家から社領寄進を受け社殿を維持。現在も毎年4月26日・10月25日に高祖神楽が奉納される。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "怡土平野と今津湾方面を見渡す高祖山（標高416m）西麓に鎮座し、山そのものを神域として背負う古社叢と戦国期本殿・神楽舞台が一体となる祭祀立地（背後の山体遺構は高祖山区画で独立評価）。",
      features: [
        "高祖山西麓の社叢・山麓神域景観",
        "国重要文化財本殿（天文10年／1541年・原田氏造営）",
        "高祖神楽殿・奉納舞台",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["高祖山麓在地祭祀層", "原田氏（中世怡土庄領主・高祖城主）", "福岡藩黒田家"],
      routeAndPoliticalContext:
        "高祖山西麓に位置し、糸島平野から室見川・今津湾へ抜ける内陸・沿岸交通路の交点に鎮座（背後の高祖山・怡土城跡とは複合聖域群として連関）。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
    formationAnalysis: {
      meaningOrigin: "高祖山西麓の社叢・神域を基盤とする怡土地域の古層鎮護社",
      elementsIntroduction:
        "9世紀国史現在社（「高礒比咩神」）、中世原田氏による本殿造営と高祖神楽、近世黒田家庇護の累重",
      historicalRelation:
        "山麓の自然祭祀から律令期神階社・中世領主の鎮守・氏子奉仕の夜神楽まで途切れず継承",
      presentationMethod: "1541年本殿建築・高祖山社叢・春秋例大祭「高祖神楽」",
      ritualPracticeOrigin: "高祖神楽（福岡県指定無形民俗文化財・毎年4月26日・10月25日夜神楽奉納）",
      spatialExperience: "静謐な高祖山の緑陰と糸島平野の眺望を背負う古社境内",
      formationVisibility: "古代律令史料・戦国期本殿実物・中世由来の民俗神楽が現地で一体的に確認可能",
    },
  },
  {
    id: "stratigraphy-sazareishi-jinja",
    primarySpotIds: ["spot-entity-0c392070234e783c7103"],
    primarySpotNames: ["細石神社"],
    targetSpotIds: ["spot-entity-0c392070234e783c7103"],
    targetRegion: "糸島",
    spotNames: ["細石神社", "佐々禮石神社"],
    title: "糸島 細石神社（旧名・佐々禮石） 弥生墳墓群近接と太閤検地・流鏑馬再興の層構造",
    summary:
      "糸島市三雲（弥生時代の三雲南小路遺跡および鑓溝遺跡の直近）に鎮座し、木花開耶姫命・磐長姫命を祀る旧村社（神体は小石と伝え旧名「佐々禮石」）。元禄8年（1695年）『細石神社御縁起』および『糸島郡誌』『福岡県神社誌』によれば、かつて神田と神人十二家（村内十二棚）を有し流鏑馬神事を行っていたが、天正15年（1587年）豊臣秀吉の太閤検地で神領を没収され衰退、寛永末期に村長・大原金左衛門が流鏑馬を再興した。",
    currentDeities: "木花開耶姫神・磐長姫命（旧名・佐々禮石神社／例祭10月26日）",
    claimedOrigin: {
      statement:
        "『高祖宮縁起』に高祖明神（彦火火出見尊）の御母・木花咲耶姫と姉・磐長姫を高祖社へ東向きに祀ったと伝え、小石を神体とすることから「佐々禮石」と称したという社伝を持つ。天正15年以前の創建年代は不詳。",
      sourceTitle: "元禄8年（1695年）『細石神社御縁起』・『高祖宮縁起』",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "元禄8年（1695年）『御縁起』・『糸島郡誌』所引",
        targetEra: "創建年代不詳（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌』［A00-0633］および『糸島郡誌』［N01-0090］（元禄8年『細石神社御縁起』所引）に、中世末期まで神田と神人十二家（十二棚）による祭祀・流鏑馬を有していたが、天正15年（1587年）の豊臣秀吉による神領没収で衰退し、江戸時代の寛永末期に村長・大原金左衛門が流鏑馬を再興、明治5年（1872年）11月3日に村社列格、大正12年（1923年）に幣帛料供進指定を受けた経緯が記されている。",
      sourceTitle: "『福岡県神社誌』［A00-0633］・『糸島郡誌』［N01-0090］・元禄8年『細石神社御縁起』",
      sourceCategory: "B",
      certaintyTier: "A",
      chronology: {
        compilationEra: "元禄8年（1695年）縁起・昭和期『福岡県神社誌』『糸島郡誌』",
        targetEra: "安土桃山（1587年）〜江戸・近代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "三雲南小路遺跡（紀元前1世紀・弥生時代首長墓）のすぐ北西に鎮座し、高祖山・高祖神社を東に望む立地と本殿・幣殿・拝殿および注連掛石を維持している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "安土桃山期（天正15年・1587年）",
        description:
          "九州平定・太閤検地（豊臣秀吉）により神領を没収され、神人十二家による古来の流鏑馬神事が一時中絶した。",
        certaintyTier: "A",
      },
      {
        era: "江戸時代前期（寛永末期）〜元禄8年（1695年）",
        description:
          "寛永末期に村長・大原金左衛門が社前の圃を馬場として旧例の流鏑馬を再興。元禄8年に『細石神社御縁起』が記された。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）〜大正12年（1923年）",
        description:
          "明治5年11月3日に村社列格（『福岡県神社誌』）、大正12年10月4日に神饌幣帛料供進社指定。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "三雲南小路遺跡および鑓溝遺跡（弥生時代の墓域・集落群）に直近する怡土平野中枢の社叢。弥生遺跡群の空間的重なりと、16世紀末以降の確かな近世社史を峻別して位置づける。",
      features: [
        "三雲南小路遺跡（弥生時代墳墓群）至近の鎮座地",
        "高祖神社を東向に望む空間軸",
        "神人十二家（十二棚）・流鏑馬再興の伝承記録",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["糸島郡怡土村三雲氏子共同体（約160戸）", "旧神人十二家"],
      routeAndPoliticalContext:
        "高祖山麓の高祖神社と三雲の弥生遺跡平野を結ぶ怡土中枢域に位置し、近世初期の検地・村落祭祀再興を伝える地域古社。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-mikumo-ihara-site",
    primarySpotIds: ["spot-entity-872826ac2b5728aa7095"],
    primarySpotNames: ["三雲・井原遺跡"],
    targetSpotIds: ["spot-entity-872826ac2b5728aa7095"],
    targetRegion: "糸島市",
    spotNames: ["三雲・井原遺跡"],
    title: "三雲・井原遺跡 弥生時代伊都国王墓群と漢鏡副葬の層構造",
    summary:
      "福岡県糸島市三雲・井原（川原川と瑞梅寺川に挟まれた微高地）に展開する国指定史跡。弥生時代中期前半の三雲南小路王墓（前漢鏡35面以上・銅剣・銅矛・銅戈・ガラス璧）から弥生時代後期の井原鑓溝王墓（後漢鏡21面以上・巴形銅器）および集落遺構まで連なり、『魏志倭人伝』伊都国の中枢域を実証する。",
    currentDeities: "（弥生時代遺跡・伊都国王墓群）",
    claimedOrigin: {
      statement:
        "『魏志倭人伝』に記される伊都国（世有王・一大率駐在）の中枢王都および歴代王墓に比定される考古遺跡群。",
      sourceTitle: "『魏志倭人伝』・福岡県教育委員会発掘調査報告書",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "3世紀末文献・発掘調査報告",
        targetEra: "弥生時代中期〜後期（紀元前1世紀〜2世紀）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文政5年（1822年）の三雲南小路1号甕棺発見（青柳種信『柳園古器略考』）および1974年以降の福岡県教育委員会・糸島市教育委員会の発掘調査により、一辺約30mの周溝墓（三雲南小路1・2号甕棺、前漢鏡35面以上）と井原鑓溝遺跡（後漢鏡21面以上）を含む弥生時代中期〜後期の伊都国王墓群・集落域が実証されている。",
      sourceTitle: "福岡県文化財調査報告書第69集・文化庁『国指定文化財等データベース（三雲・井原遺跡）』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "弥生時代中期〜後期遺構（1974年以降発掘調査・国史跡指定）",
        targetEra: "弥生時代中期前半〜後期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糸島市三雲・井原の史跡地が現存し、出土した漢鏡・青銅武器・ガラス璧等の重要文化財資料は近隣の伊都国歴史博物館で保存公開されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "弥生時代中期前半〜後期",
        description:
          "三雲南小路王墓（前漢鏡群）から井原鑓溝王墓（後漢鏡群）へと連続する伊都国王墓と周辺集落・祭祀溝が営まれた。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "糸島平野南部の扇状地・微高地（川原川〜瑞梅寺川間）に立地する弥生時代集落・甕棺墓・伊都国王墓群。L1（弥生集落・甕棺）とL2（伊都国王墓・漢鏡威信財）の二層を考古実物で実証する。",
      features: [
        "三雲南小路王墓（一辺約30m周溝墓・前漢鏡35面以上・有柄細形銅剣・ガラス璧）",
        "井原鑓溝王墓（後漢鏡21面以上・巴形銅器）および弥生集落域",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["伊都国歴代王族・糸島平野弥生首長層"],
      routeAndPoliticalContext:
        "楽浪郡・朝鮮半島と列島内陸を結ぶ対外交渉の関門「伊都国」の政治・葬送中枢（三雲南小路・平原遺跡と一体で把握される）。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-misaka-jinja-itoshima",
    primarySpotIds: ["spot-misaka-jinja-itoshima"],
    primarySpotNames: ["三坂神社"],
    targetSpotIds: ["spot-misaka-jinja-itoshima"],
    targetRegion: "糸島市",
    spotNames: ["三坂神社"],
    title: "三坂神社（旧雷山村大字三坂字丸熊）近代村社登録と丘上小祠群の層構造",
    summary:
      "福岡県糸島市三坂902（旧糸島郡雷山村大字三坂字丸熊）の丘上に鎮座する村社。『福岡県神社誌』[A00-0650]に由緒不詳の村社（祭神：埴安彦命・埴安姫命・豊受姫命・級津彦神・級津姫神）として登録される。古代・中世の確証は未確認であり、境内小祠・石碑の来歴や旧称「十六天神」・近世棟札・明治合祀のメモは今後の照合課題として留保する。",
    currentDeities: "埴安彦命・埴安姫命・豊受姫命・級津彦神・級津姫神",
    claimedOrigin: {
      statement:
        "由緒不詳（『福岡県神社誌』[A00-0650]）。事前メモに旧称「十六天神」・近世棟札・明治期合祀の記述があるが現地未照合のため確定根拠としない。",
      sourceTitle: "『福岡県神社誌』[A00-0650]",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "由緒不詳",
      },
    },
    oldestAttestedRecord: {
      statement:
        "昭和期『福岡県神社誌』[A00-0650]に、所在地「糸島郡雷山村大字三坂字丸熊」、旧社格「村社」、祭神「埴安彦命・埴安姫命・豊受姫命・級津彦神・級津姫神」、由緒「不詳」と記録される。",
      sourceTitle: "『福岡県神社誌』[A00-0650]",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和期（近代神社誌編纂）",
        targetEra: "近代（村社登録・由緒不詳）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糸島市三坂902の丘上に社殿と複数の小祠・石碑が現存し、地域社として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近代（『福岡県神社誌』登録）",
        description:
          "『福岡県神社誌』[A00-0650]に村社・由緒不詳として登録。境内の小祠・石碑の個別由緒や合祀経緯は未確認。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "丘上に複数の小祠・石碑が並ぶ境内景観。現時点で古代・中世の発掘遺構や指定文化財は未確認。",
      features: ["丘上立地・境内小祠および石碑群"],
      certaintyTier: "C",
    },
    clanAndRouteContext: {
      clans: ["旧糸島郡雷山村大字三坂集落"],
      routeAndPoliticalContext:
        "雷山北麓の三坂地区に所在する別集落社。雷山中宮・千如寺・上宮との直接的な歴史関係は未確認。",
      certaintyTier: "C",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-raizan-sennyoji-daihioin",
    primarySpotIds: ["spot-raizan-sennyoji-daihioin"],
    primarySpotNames: ["雷山千如寺 大悲王院"],
    targetSpotIds: ["spot-raizan-sennyoji-daihioin"],
    targetRegion: "糸島市雷山",
    spotNames: ["雷山千如寺 大悲王院", "千如寺大悲王院"],
    title: "雷山千如寺 大悲王院 中世仏教彫像群・黒田継高再建・明治神仏分離移設の層構造",
    summary:
      "福岡県糸島市雷山626に位置する真言宗大覚寺派寺院（本尊：千手観音）。平安後期の薬師如来像・不動明王像、鎌倉後期の国指定重要文化財「木造千手観音立像」（像高463.6cm）・「木造清賀上人坐像」、正応4年（1291年）銘の県指定「木造二天王立像」、室町時代作庭「心字庭園」・『大悲王院文書』493書（L4）、宝暦3年（1753年）福岡藩主黒田継高による再建と明治期の神仏分離に伴う雷神社中宮観音堂からの千手観音立像・清賀上人坐像移設（L5）が重層する。",
    currentDeities: "十一面千手千眼観世音菩薩（真言宗大覚寺派）",
    claimedOrigin: {
      statement:
        "成務天皇48年（178年）あるいは聖武天皇勅願の天平年間（725年）にインド僧清賀上人が開山したとする寺伝縁起（古代開創伝承は重みCとして分離し、現存する鎌倉期彫像成立とは峻別する）。",
      sourceTitle: "雷山千如寺大悲王院 寺伝縁起（重みC）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "後世寺伝縁起",
        targetEra: "伝178年／725年開山（一次史料未確認）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "平安後期の木造薬師如来像・不動明王像、鎌倉後期の国指定重要文化財「木造千手観音立像」（像高463.6cm）・「木造清賀上人坐像」、正応4年（1291年）造立銘の福岡県指定有形文化財「木造二天王立像」、南北朝の二十八部衆・阿弥陀如来立像、室町時代作庭「心字庭園」、および中世・元寇期に玄界灘最前線の異国降伏祈祷所として鎌倉幕府から動員された経緯を伝える鎌倉〜江戸期の福岡県指定有形文化財『大悲王院文書』493書（伊都国歴史博物館蔵）。",
      sourceTitle: "福岡県文化財データベース（大悲王院 木造千手観音立像・清賀上人坐像・大悲王院文書）",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "平安後期〜室町時代（正応4年銘等）",
        targetEra: "中世仏教文化・神仏習合期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糸島市雷山626に宝暦3年（1753年）建立の大悲王院諸堂、明治移設の観音堂・開山堂、心字庭園、福岡県指定天然記念物「大悲王院の楓」、五百羅漢が現存し、千日観音祭（例祭）や護摩供養が継続されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "鎌倉〜室町時代（異国降伏祈祷所と中世仏教展開）",
        description:
          "元寇・異国警固期に玄界灘を望む最前線の異国降伏祈祷所として鎌倉幕府（鎮西奉行・鎮西探題）から動員され、正応4年（1291年）銘二天王像や千手観音像・清賀上人坐像の造立、室町期『心字庭園』作庭、および『大悲王院文書』493書の蓄積が進んだ。開山清賀上人を伝える社伝由緒と鎌倉期の彫像制作は区別して記録する。",
        certaintyTier: "A",
      },
      {
        era: "宝暦3年（1753年）〜安永年間（福岡藩再建）",
        description:
          "福岡藩第6代藩主・黒田継高が志摩郡今津村の廃寺を移して千如寺を再建し、安永年間に寺号を大悲王院と改めた。",
        certaintyTier: "A",
      },
      {
        era: "明治期（神仏分離に伴う移設と現代例祭）",
        description:
          "明治期の神仏分離により、雷神社中宮の観音堂に安置されていた木造千手観音立像・清賀上人坐像が観音堂とともに大悲王院へ移設された。現在も千日観音祭（例祭）や五鈷杵・金剛錫杖・卒塔婆供養の法儀が続く。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "福岡県指定天然記念物「大悲王院の楓」（樹齢約400年）・糸島市指定天然記念物「大悲王院のビャクシン」・室町時代作庭「心字庭園」が境内に現存する。",
      features: [
        "福岡県指定天然記念物「大悲王院の楓」",
        "糸島市指定天然記念物「大悲王院のビャクシン」",
        "室町時代作庭「心字庭園」",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["真言宗大覚寺派（雷山千如寺大悲王院）", "福岡藩主黒田継高"],
      routeAndPoliticalContext:
        "雷神社中宮と一体をなした雷山山岳仏教空間の中核法灯を明治神仏分離後に継承する寺院。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-ikazuchi-jinja-chugu",
    primarySpotIds: ["spot-ikazuchi-jinja-chugu"],
    primarySpotNames: ["雷神社 中宮"],
    targetSpotIds: ["spot-ikazuchi-jinja-chugu"],
    targetRegion: "糸島市雷山",
    spotNames: ["雷神社 中宮", "雷神社"],
    title: "雷神社 中宮（旧観音堂・県社）中世雨乞い・神仏習合・黒田藩庇護・明治分離の層構造",
    summary:
      "福岡県糸島市雷山148（旧糸島郡雷山村大字雷山字上西谷）に鎮座する雷山三宮構成の主座（祭神：火雷神／水火雷電神ほか・『福岡県神社誌』[A00-0581]・例祭9月16日）。鎌倉期・元寇時の異国降伏祈祷所（『大悲王院文書』493書・千如寺と一体空間）、観応2年／正平6年（1351年）の九州探題・足利直冬による雨乞い祈願と和歌奉納、および国指定重要文化財「木造千手観音立像」を旧安置した中宮観音堂（L4）を経て、慶長6年（1601年）黒田長政・宝暦3年（1753年）黒田継高の社領寄進・石鳥居建立、明治神仏分離による観音堂移設、明治43年（1910年）旧下宮・笠折神社の合祀、大正8年（1919年）県社昇格（L5）へと至る。",
    currentDeities: "水火雷電神（火雷神）・彦火々出見尊・神功皇后（聖母神）・住吉三神・応神天皇（相殿：笠折神社）",
    claimedOrigin: {
      statement:
        "垂仁天皇の勅命による創祀や、神功皇后が三韓征伐に際し一七日参籠し神楽を奉納したとする『筑陽記』『雷社記略』等の社伝・敵国降伏伝承（重みCとして分離し、L1〜L3・P4の根拠には算入しない）。",
      sourceTitle: "『筑陽記』『雷社記略』（重みC社伝）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世社記・縁起",
        targetEra: "垂仁朝〜神功皇后伝承（重みC）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "明治神仏分離以前は中宮拝殿下の観音堂に鎌倉後期製作の国指定重要文化財「木造千手観音立像」を安置して千如寺と一体の神仏習合空間を構成しており、『大悲王院文書』493書が示す鎌倉期・元寇時の異国降伏祈祷所（雷山一山祈祷空間）の中枢を担った。あわせて観応2年／正平6年（1351年）7月に九州探題・足利直冬が旱魃を受け、雷神社に詣でて祠官・僧侶に雨乞い祈願を命じ和歌を奉納した記録が残る。",
      sourceTitle: "福岡県指定有形文化財『大悲王院文書』493書・観応2年（1351年）足利直冬奉納和歌記録・福岡県文化財データベース",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "鎌倉〜南北朝期（1351年）・鎌倉後期彫像",
        targetEra: "中世神仏習合期",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糸島市雷山148の社殿前に福岡県指定天然記念物「雷山の観音杉」（大杉2本・推定樹齢900年以上）と「雷山神社の公孫樹（イチョウ）」（樹齢約900年）が現存し、宝暦3年石鳥居や境内小祠四社が維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "慶長6年（1601年）〜宝暦3年（1753年）（福岡藩庇護）",
        description:
          "慶長6年に福岡藩初代藩主・黒田長政が11石余の社領を寄進し、宝暦3年に6代藩主・黒田継高が26石余へ加増するとともに石鳥居を建立した。",
        certaintyTier: "A",
      },
      {
        era: "明治神仏分離〜大正8年（1919年）",
        description:
          "明治期の神仏分離に伴い中宮観音堂の木造千手観音立像・清賀上人坐像が大悲王院へ移設された。明治43年（1910年）1月25日に旧下宮・笠折神社（住吉大神・級長戸辺命・志賀大神）を合祀し、大正8年（1919年）県社に昇格（『福岡県神社誌』[A00-0581]・例祭9月16日）。また『筑前国続風土記』に雷山（層増岐岳）の地名由来譚と神功皇后参籠伝承が記録される。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "雷山中腹の境内に福岡県指定天然記念物「雷山の観音杉」（2本の大杉・推定樹齢900年以上）および福岡県指定天然記念物「雷山神社の公孫樹（イチョウ）」（樹齢約900年）が聳える山岳祭祀景観。",
      features: [
        "福岡県指定天然記念物「雷山の観音杉」",
        "福岡県指定天然記念物「雷山神社の公孫樹（イチョウ）」",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡藩主黒田長政・黒田継高", "雷山氏子・旧坊中"],
      routeAndPoliticalContext:
        "明治神仏分離前は中宮観音堂・千如寺と一体の宗教空間を形成し、明治43年に旧下宮・笠折神社を合祀して雷山神社体系の中枢（主座）となった。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-ikazuchi-jinja-jogu",
    primarySpotIds: ["spot-ikazuchi-jinja-jogu"],
    primarySpotNames: ["雷神社 上宮（層増岐神社）"],
    targetSpotIds: ["spot-ikazuchi-jinja-jogu"],
    targetRegion: "糸島市雷山",
    spotNames: ["雷神社 上宮（層増岐神社）", "層増岐神社"],
    title: "雷神社 上宮（層増岐神社・標高約800m）宝暦3年黒田継高建立の3石祠",
    summary:
      "雷山7合目（標高約800m）の杉林中に横一列に並ぶ3基の石祠。現地観察での祭神・配置意味・成立時期は未解決の問いとして保持する一方、近世文献・石祠銘文の記録では宝暦3年（1753年）に第6代福岡藩主・黒田継高が再建・建立したもの（中殿：瓊々杵尊、左殿：天神七代神、右殿：地神五代神）とされ、L5（近世藩主建立）× P3（藩主庇護）として位置づける。",
    currentDeities: "瓊々杵尊（中殿）・天神七代神（左殿）・地神五代神（右殿）",
    claimedOrigin: {
      statement:
        "神功皇后参籠の故事に因み雷山7合目に層増岐神社を創祀したとする後世社伝（重みCとして分離）。",
      sourceTitle: "雷神社社伝（重みC）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世社伝",
        targetEra: "創祀年代不詳",
      },
    },
    oldestAttestedRecord: {
      statement:
        "宝暦3年（1753年）第6代福岡藩主・黒田継高による石祠3基の再建・建立記録、および天保12年（1841年）『太宰管内志』所引『筑前神社誌』に見える雷山上宮の記述（現地石祠の銘文は今後照合予定）。",
      sourceTitle: "『太宰管内志』（1841年）所引『筑前神社誌』・石祠建立記録",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "18〜19世紀（宝暦3年〜天保12年）",
        targetEra: "江戸時代中期〜後期（L5）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "雷山7合目（標高約800m）の杉林中に横一列に並ぶ石造社3基が現存し、そのさらに上の最高峰（955m）へ登山道が続く。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "宝暦3年（1753年・福岡藩主黒田継高）",
        description:
          "福岡藩第6代藩主・黒田継高が上宮の石祠3基を再建・建立したと記録される。現存石祠の配置意図・杉林形成時期・銘文は現地再照合の対象。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "標高約800mの山腹杉林中に横一列に並ぶ3基の石造社。古代の山頂考古遺構は未確認のため、時代層は近世建立記録（L5）のみにとどめる。",
      features: ["標高約800mの石造社3基（横一列配置）"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡藩主黒田継高"],
      routeAndPoliticalContext:
        "中宮（雷山中腹）と対をなす雷山信仰の奥所・上宮区画。",
      certaintyTier: "B",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-raizan-kogoishi",
    primarySpotIds: ["spot-raizan-kogoishi"],
    primarySpotNames: ["雷山神籠石"],
    targetSpotIds: ["spot-raizan-kogoishi"],
    targetRegion: "糸島市雷山",
    spotNames: ["雷山神籠石"],
    title: "雷山神籠石（国指定史跡）7世紀後半古代山城・列石および水門遺構",
    summary:
      "福岡県糸島市雷山の山腹北斜面に展開する国指定史跡・神籠石系古代山城。白村江の戦い前後の7世紀後半に大和王権のもとで築城されたと位置づけられ、谷を横断する北水門・南水門および切石列石遺構が玄界灘・伊都国方面からの侵入に備えた防衛地形を示す（純粋な古代防衛城郭として L2・重みA 単層、祈り層 0/5）。",
    currentDeities: "（7世紀後半古代山城・神籠石系山城）",
    claimedOrigin: {
      statement:
        "7世紀後半の白村江の戦い前後に筑紫防衛網の一翼として築城された神籠石系古代山城（発掘・踏査遺構に基づく考古学的評価）。",
      sourceTitle: "国指定史跡『雷山神籠石』文化財指定解説・糸島市教育委員会",
      sourceCategory: "A",
      certaintyTier: "B",
      chronology: {
        compilationEra: "7世紀後半遺構（近代以降の考古学調査・国史跡指定）",
        targetEra: "飛鳥時代・7世紀後半",
      },
    },
    oldestAttestedRecord: {
      statement:
        "雷山山腹北斜面の谷を囲む全長約2.3km（推定）の列石・版築土塁、および石組の北水門・南水門遺構が確認される7世紀後半の古代山城（国指定史跡）。",
      sourceTitle: "文化庁『国指定文化財等データベース（雷山神籠石）』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "7世紀後半築造遺構",
        targetEra: "飛鳥時代（7世紀後半）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糸島市雷山の山腹に列石遺構および水門跡が残り、国指定史跡として保存されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "7世紀後半（飛鳥時代・筑紫防衛網）",
        description:
          "玄界灘・糸島平野方面から内陸へ至る要衝・雷山山腹に、列石・土塁・水門を備えた古代山城として築造された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "雷山山腹北斜面を巡る7世紀後半の古代山城遺構（切石列石・版築土塁・北水門・南水門）。宗教祭祀遺構ではなく純粋な国防城郭として評価する。",
      features: ["切石列石遺構・版築土塁", "北水門・南水門跡（国指定史跡・7世紀後半）"],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["大和王権（7世紀後半筑紫防衛体制）"],
      routeAndPoliticalContext:
        "高祖山（怡土城跡）・水城・大野城・高良山神籠石と並ぶ西日本古代防衛ラインの結節点。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
  },
];
