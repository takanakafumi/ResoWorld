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
    title: "高祖神社・高祖山 国史現在社と中世原田氏・夜神楽の層構造",
    summary:
      "糸島平野南東の要衝・高祖山（標高416m）西麓に鎮座し、『日本三代実録』元慶元年（877年）条に「筑前国高礒比咩神」と見える国史現在社。神功皇后・玉依姫伝承を語る社伝由緒、中世の高祖城主・原田氏による天文10年（1541年）の本殿造営（国重要文化財）や福岡県指定無形民俗文化財「高祖神楽」、近世福岡藩黒田家の社領庇護が累重する。",
    currentDeities: "彦火々出見尊（主祭神）、玉依姫命（左座）、息長足姫命（右座）",
    claimedOrigin: {
      statement:
        "怡土城跡・高祖城跡を頂く高祖山麓に鎮座する怡土郡古社として、彦火々出見尊・玉依姫命・神功皇后を祀る社伝由緒を伝える。",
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
          "高祖山・怡土城を背後に控える地勢のもと、『日本三代実録』に「高礒比咩神」の神階授与が記録される国史現在社として確立。",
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
        "怡土平野と今津湾方面を見渡す高祖山（標高416m）西麓の神体山景観・古層社叢を自然の聖地とする祭祀立地。",
      features: [
        "高祖山神体山・山麓社叢",
        "国重要文化財本殿（天文10年／1541年・原田氏造営）",
        "高祖神楽殿・奉納舞台",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["高祖山麓在地祭祀層", "原田氏（中世怡土庄領主・高祖城主）", "福岡藩黒田家"],
      routeAndPoliticalContext:
        "怡土城跡・高祖城跡の西麓に位置し、糸島平野から室見川・今津湾へ抜ける内陸・沿岸交通路の交点に鎮座。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
    formationAnalysis: {
      meaningOrigin: "高祖山の自然の聖地性を基盤とする怡土地域の古層鎮護社",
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
];
