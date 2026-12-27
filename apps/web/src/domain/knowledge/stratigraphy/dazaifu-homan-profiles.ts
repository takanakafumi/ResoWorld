import type { SacredSiteStratigraphyProfile } from "../source-evaluation";

/**
 * 太宰府・宝満山（竈門神社下宮・上宮および山岳祭祀空間）の祭祀史7項目プロファイル。
 * - 若杉山・宝満神宮寺（1994年造成・性格C・構想先行型）との対比軸となる、
 *   律令国家祭祀・考古遺物・中世修験道・明治廃仏毀釈・現代登拝まで確認できる本家・性格A（基盤連続型）の代表聖域。
 */
export const DAZAIFU_HOMAN_STRATIGRAPHY_PROFILES: readonly SacredSiteStratigraphyProfile[] = [
  {
    id: "stratigraphy-kamado-homan",
    primarySpotIds: ["spot-kamado-jinja-jogu"],
    primarySpotNames: ["宝満宮 竈門神社（上宮・宝満山山頂）"],
    targetSpotIds: ["spot-kamado-jinja-jogu"],
    targetRegion: "太宰府・宝満山",
    spotNames: ["宝満宮 竈門神社（上宮・宝満山山頂）"],
    title: "宝満山・竈門神社（上宮・山頂）分水嶺霊峰・国家型山頂祭祀・宝満修験の5層構造",
    summary:
      "博多湾側（御笠川・宇美川）と有明海側（宝満川）を分ける分水嶺の霊峰・宝満山（標高829.6m）山頂を核に、花崗岩巨岩盤・拝礼岩（L1）、8世紀後半〜10世紀前半の「上宮」銘墨書土器・皇朝十二銭45枚・奈良三彩・滑石製有孔円板・銅製儀鏡など国家型神道祭祀遺跡（L2）、『続日本後紀』承和7年（840年）神階授与と『延喜式』名神大社格（L3）、仏像・仏具・修験の山頂到達点（L4）、明治神仏分離・国史跡指定・現代登拝（L5）までを貫く本源の5層聖域。",
    currentDeities: "玉依姫命（主祭神）、神功皇后・応神天皇（相殿）",
    claimedOrigin: {
      statement:
        "天武天皇白鳳2年（673年）に心蓮上人が宝満山で修行中、玉依姫が現れて山の鎮護を告げ金剛神へ変身し九頭の龍馬で飛び去ったとする開山縁起（江戸時代前半成立『竈門山宝満宮伝記』系統）。",
      sourceTitle: "『竈門山宝満宮伝記』・馬蹄石現地案内板（昭和63年・宝満山修験寄贈）",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "江戸時代前半（17世紀）",
        extantManuscriptEra: "近世縁起・現代案内板",
        targetEra: "白鳳2年（673年）伝承",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『続日本後紀』承和7年（840年）条の神階授与、および『延喜式』神名帳（筑前国御笠郡 竈門神社・名神大）。あわせて山頂上宮背後の岩棚・竈門岩周辺の発掘調査で8世紀後半〜10世紀前半の「上宮」銘墨書土器・土師器・須恵器・皇朝十二銭（45枚）・奈良三彩・滑石製有孔円板・銅製儀鏡が出土し、国家型山頂祭祀の実修が考古学的に裏付けられている。",
      sourceTitle: "『続日本後紀』『延喜式』神名帳・九州国立博物館『山岳信仰と宝満山』・国史跡指定資料",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "9〜10世紀（考古遺物は8世紀後半〜10世紀前半）",
        extantManuscriptEra: "六国史・延喜式・発掘調査報告",
        targetEra: "奈良〜平安時代（律令国家祭祀期）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "山頂上宮背後の岩棚・竈門岩周辺での8世紀後半〜10世紀前半の国家型祭祀遺物出土、および応徳2年（1085年）『石清水文書』における社殿存在の初見史料。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "古代（8〜10世紀）",
        description:
          "白村江の戦い後の大宰府防衛ライン（大野城・水城・大宰府政庁）と博多湾を一望する東北の霊峰山頂で国家型神道祭祀が実修され、入唐僧・遣唐使の渡海安全祈願の拠点となる。",
        certaintyTier: "A",
      },
      {
        era: "中世〜近世（神仏習合・宝満山修験）",
        description:
          "山頂にも仏像・仏具が奉納され、中宮大講堂（十一面観音）・馬蹄石・金剛兵衛窟と一体化した立体的な宝満山修験空間の到達点として維持。江戸時代前半には『竈門山宝満宮伝記』等の開山縁起が成立し、心蓮上人・玉依姫の開山伝承が継承された。",
        certaintyTier: "A",
      },
      {
        era: "近代〜現代（明治神仏分離〜国史跡指定・年中行事）",
        description:
          "明治初年の廃仏毀釈で山中の仏教諸堂が破却される一方、官幣小社・別表神社の上宮社殿および平成25年国史跡指定の中核として現代登拝へ継承。年間を通じて宝満山入峰（5月）、採燈大護摩供、夏祭り・茅の輪神事、夏山開き祭（7月25日）、春秋のえんむすび大祭が斎行される。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "標高829.6mの花崗岩露頭・巨岩盤（拝礼岩・舞台石・竈門岩）と玄界灘水系・有明海水系を分ける分水嶺地形。山頂岩棚から8〜10世紀の祭祀遺物が出土。",
      features: [
        "花崗岩巨岩盤・山頂拝礼岩",
        "8〜10世紀祭祀遺物（「上宮」銘墨書土器・奈良三彩・皇朝十二銭45枚・銅製儀鏡）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: [
        "大宰府官人・律令国家祭祀層",
        "入唐僧（最澄・円仁）・遣唐使関係者",
        "宝満山修験（山伏・座主・僧坊群）",
      ],
      routeAndPoliticalContext:
        "大宰府政庁の東北に聳え、大野城・水城・筑紫平野・博多湾・志賀島・糸島までを一望する地政学的要衝。英彦山・若杉山と結ぶ筑前修験峯入りネットワークの山頂中核。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
    formationAnalysis: {
      meaningOrigin:
        "分水嶺・花崗岩巨岩の自然崇拝と、大宰府防衛・対外航路を見渡す律令国家の公的山頂祭祀",
      elementsIntroduction:
        "8〜10世紀の国家型祭祀遺物と名神大社格、中世〜近世の宝満山修験・近世縁起、明治神仏分離と国史跡指定",
      historicalRelation:
        "山頂の自然岩盤と古代国家祭祀の基盤の上に、神仏習合・修験道・近代再編を経て現代まで連続",
      presentationMethod:
        "山頂上宮社殿・拝礼岩・国史跡指定による保存開示",
      ritualPracticeOrigin:
        "8世紀後半の山頂岩棚祭祀・渡海祈願から、宝満山入峰・採燈大護摩供・夏山開き祭・夏祭り茅の輪神事・現代登拝へと多層継承",
      spatialExperience:
        "大野城・大宰府・水城・筑紫平野・博多湾を一望する標高829.6mの山頂空間",
      formationVisibility:
        "発掘調査成果（皇朝十二銭・奈良三彩・墨書土器）と山頂巨岩景観により古代〜現代の5層構造が検証可能",
    },
  },
  {
    id: "stratigraphy-kamado-homan-gegu",
    primarySpotIds: ["spot-kamado-jinja-gegu"],
    primarySpotNames: ["宝満宮 竈門神社（下宮）"],
    targetSpotIds: ["spot-kamado-jinja-gegu"],
    targetRegion: "太宰府・宝満山",
    spotNames: ["宝満宮 竈門神社（下宮）", "宝満宮竈門神社", "竈門神社"],
    title: "宝満宮 竈門神社（下宮・内山／大山寺跡）律令期神宮寺・中世有智山寺・近代方除再編の3層構造",
    summary:
      "宝満山山麓・内山地区（標高175m）に展開する竈門神社下宮および神宮寺「大山寺（のち有智山寺・内山寺）」の中枢空間。奈良時代の神宮寺瓦・平安後期の整地層上礎石群（第37次調査）や円仁『入唐求法巡礼行記』（847年）・『延喜式』名神大社（L3）、平安末〜鎌倉期の5間4面大規模堂宇遺構と『百錬抄』（1218年）博多綱首・張光安を寄人に抱えた中世寺社勢力・修験里宮（L4）、明治神仏分離・官幣小社と現代の方除／八方除・良縁参拝拠点（L5）へと至る3層構造を示す（L1・L2の原初山頂祭祀は上宮側が担う）。",
    currentDeities: "玉依姫命（主祭神）、神功皇后・応神天皇（相殿）",
    claimedOrigin: {
      statement:
        "『竈門山宝満大菩薩記』（鎌倉期）では神亀元年（724年）に上宮・下宮・十所王子社が併せて草創されたと伝え、山麓境内掲示では大宰府鬼門鎮護の方除信仰や神功皇后「再会の木」伝承を掲げる。",
      sourceTitle: "『竈門山宝満大菩薩記』・下宮境内掲示「竈門神社と方除信仰」",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "鎌倉期〜現代",
        extantManuscriptEra: "中世縁起・現代境内掲示",
        targetEra: "神亀元年（724年）伝承",
      },
    },
    oldestAttestedRecord: {
      statement:
        "円仁『入唐求法巡礼行記』承和14年（847年）条にみえる神宮寺「大山寺」での竈門大神転経、『延喜式』神名帳（927年・名神大社）、および下宮周辺（内山地区）出土の奈良時代神宮寺瓦・平安後期整地層上の礎石群（太宰府市第37次発掘調査）。",
      sourceTitle: "『入唐求法巡礼行記』『延喜式』神名帳・太宰府市文化財調査報告書（宝満山遺跡）",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "9〜10世紀（考古遺構は奈良瓦〜平安後期礎石群）",
        extantManuscriptEra: "平安日記・延喜式・発掘調査報告書",
        targetEra: "奈良〜平安時代（律令期神宮寺・式内社）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "下宮地区の平安後期整地層上礎石群（竈門山寺跡想定・第37次調査）および参道南側の平安末〜鎌倉期5間4面＋孫廂の大型堂宇遺構（文化庁国史跡解説）。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "平安時代（律令期式内社・神宮寺大山寺）",
        description:
          "山麓内山地区に神宮寺「大山寺（竈門山寺）」と下宮が整備され、入唐僧円仁の報賽転経（847年）や『延喜式』名神大社（927年）、大宰府府官・国司の参拝拠点となる。",
        certaintyTier: "A",
      },
      {
        era: "中世（有智山寺・博多貿易・修験里宮）",
        description:
          "平安末〜鎌倉期に大規模堂宇が築かれ、『百錬抄』（1218年）の博多綱首・張光安（大山寺寄人）にみられる対外貿易利権と九州各地の荘園経営を背景に370坊の中枢として隆盛。戦国期（1558年）の兵乱で坊中が山上へ移転。",
        certaintyTier: "A",
      },
      {
        era: "近代〜現代（明治神仏分離・方除と良縁の里宮再編）",
        description:
          "明治の神仏分離令により大山寺系仏教施設が廃され、官幣小社・別表神社の里宮として再編。現代は方除・八方除・良縁信仰の参拝拠点および宝満山正面登山道の起点として機能。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "宝満山麓・内山地区（標高175m）の整地遺構。奈良時代神宮寺瓦、平安後期礎石群（第37次調査）、平安末〜鎌倉期5間4面＋孫廂の大型堂宇遺構が確認されている。",
      features: [
        "下宮礎石群（平安後期整地層・竈門山寺跡）",
        "参道南側の平安末〜鎌倉期5間4面大型堂宇遺構",
        "正面登山道石段起点・五穀社・再会の木・招霊の木",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: [
        "大宰府府官・国司",
        "大山寺（有智山寺）僧侶・宝満山修験",
        "博多綱首（華僑貿易商・寄人）",
      ],
      routeAndPoliticalContext:
        "太宰府市街から内山へ至る参拝路の終点かつ宝満山正面登山道の起点。平安〜中世には大宰府・博多と結ぶ寺社経済・修験里宮の政庁中枢。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
    formationAnalysis: {
      meaningOrigin:
        "山頂上宮に対する山麓の里宮・神宮寺（大山寺／有智山寺）として律令〜平安期に整備された祭祀・寺務中枢",
      elementsIntroduction:
        "奈良〜平安期神宮寺瓦・平安後期礎石群・名神大社格、中世5間4面堂宇と博多貿易ネットワーク、明治神仏分離と現代の方除・良縁参拝整備",
      historicalRelation:
        "平安期の神宮寺・里宮基盤の上に中世有智山寺・近世修験里宮・近代神社再編が連続（L1・L2の山頂原初祭祀は上宮と機能分担）",
      presentationMethod:
        "現下宮社殿・境内掲示（方除信仰・八方除年表）・再会の木・招霊の木・愛敬の岩による現代参拝開示",
      ritualPracticeOrigin:
        "律令期の報賽転経・府官参拝から、中世修験の登拝起点、現代の方除・良縁祈願へと再編継承",
      spatialExperience:
        "宝満山正面登山道石段の入口に開かれた山麓境内と、背後の山岳霊場へ連なる空間構成",
      formationVisibility:
        "太宰府市発掘調査（第37次礎石群・堂宇遺構）と境内掲示の対比により、L3〜L5の3層構造が検証可能",
    },
  },
  {
    id: "stratigraphy-tenkai-inari-okunoin",
    primarySpotIds: ["spot-tenkai-inari-okunoin"],
    primarySpotNames: ["天開稲荷社 奥の院"],
    targetSpotIds: ["spot-tenkai-inari-okunoin"],
    targetRegion: "太宰府",
    spotNames: ["天開稲荷社 奥の院", "天開稲荷社"],
    title: "天開稲荷社 奥の院 祭祀景観の層構造",
    summary:
      "鎌倉時代末期に京都伏見稲荷大社より大宰府天満宮境内の東北丘陵へ勧請された九州最古の稲荷社伝承地。奥の院には巨石で組まれた洞穴・石室状の空間が残され、稲荷の食物・商売祈願と岩窟祭祀の景観を伝える。",
    currentDeities: "宇迦之御魂大神",
    claimedOrigin: {
      statement:
        "鎌倉時代末期に京都伏見稲荷大社より勧請され、巨石で組まれた洞穴・石室状の奥の院を御神体空間として祀ったとする由緒伝承。",
      sourceTitle: "天開稲荷社由緒案内",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近代〜現代境内由緒案内",
        targetEra: "鎌倉時代末期",
      },
    },
    oldestAttestedRecord: {
      statement:
        "鎌倉末期勧請（鎌倉時代末期に京都伏見稲荷大社より勧請）と伝えられる中世期以降の天満宮境内鎮護社であり、先史・律令期の独立史料は未確認である。",
      sourceTitle: "太宰府天満宮境内社記録",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世〜近代境内誌",
        targetEra: "鎌倉時代末期〜近現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "天満宮本殿背後の丘陵上に鎮座し、石段上の拝殿背後に巨石を組んだ石室状洞穴の奥の院を保持している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "鎌倉時代末期（勧請伝承）",
        description:
          "伏見稲荷大社より宇迦之御魂大神を勧請し、中世大宰府安楽寺天満宮境内の北東丘陵を鎮護する稲荷社として成立したと伝わる。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "巨石で組まれた洞穴・石室状の特異な空間構造（一般的な木造社殿と異なる岩穴・石積み空間）。発掘遺構は確認されておらず、重みCの自然祭祀参考要素として扱う。",
      features: [
        "巨石で組まれた洞穴・石室状の奥の院空間",
        "太宰府天満宮境内北東丘陵の参道石段",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["大宰府天満宮社家", "伏見稲荷信仰の参詣圏"],
      routeAndPoliticalContext:
        "太宰府天満宮境内の周縁丘陵に位置し、中世以降の天満宮複合信仰圏の中で食物・生業守護の分掌を担った。",
      certaintyTier: "B",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-dazaifu-shiga-sha",
    primarySpotIds: ["spot-dazaifu-shiga-sha"],
    primarySpotNames: ["太宰府天満宮 志賀社"],
    targetSpotIds: ["spot-dazaifu-shiga-sha"],
    targetRegion: "太宰府",
    spotNames: ["太宰府天満宮 志賀社", "志賀社"],
    title: "太宰府天満宮 志賀社 長禄2年（1458年）国重文本殿・県内最古神社建築の層構造",
    summary:
      "太宰府天満宮の心字池を渡る太鼓橋横に鎮座する末社（祭神：綿津見三神）。社伝では長禄2年（1458年・室町時代）建立とされる境内現存最古・福岡県内最古の神社建築であり、近世の修理・改造を経つつ明治40年（1907年）5月27日に国指定重要文化財へ指定された。",
    currentDeities: "綿津見三神（太宰府天満宮末社）",
    claimedOrigin: {
      statement:
        "海の神である綿津見三神を安楽寺天満宮境内の心字池畔に祀る末社で、社伝では長禄2年（1458年）建立と伝える。",
      sourceTitle: "福岡県文化財データベース（ID:159）・太宰府市公式文化財一覧",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "長禄2年（1458年）社伝・明治40年国重文指定",
        targetEra: "室町時代中期（15世紀）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡県文化財データベースおよび太宰府市公式によれば、心字池太鼓橋横に建つ一間社入母屋造（正面千鳥破風・軒唐破風・跳勾欄・彩色痕跡）の本殿は長禄2年（1458年・室町時代）建立と伝えられる福岡県内最古の神社建築で、明治40年（1907年）5月27日に国指定重要文化財（旧特別保護建造物）に指定された。",
      sourceTitle: "福岡県教育庁『福岡県文化財データベース（太宰府天満宮末社志賀社本殿）』・太宰府市公式",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "長禄2年（1458年）本殿建築・明治40年（1907年）重文指定",
        targetEra: "室町時代（15世紀）〜近世修理・近代指定",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "太宰府天満宮境内の現存最古建造物として心字池太鼓橋横に保存され、近世の修理・改造の痕跡を留めつつ常時公開されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "室町時代（長禄2年・1458年）",
        description:
          "中世安楽寺天満宮境内の心字池畔に一間社入母屋造の現本殿が建立されたと伝わる（福岡県内最古の神社建築）。",
        certaintyTier: "A",
      },
      {
        era: "江戸時代〜明治40年（1907年）",
        description:
          "江戸時代に修理・改造を受けながら継承され、明治初年の神仏分離・太宰府天満宮の近代再編を経て、明治40年5月27日に国指定重要文化財（旧特別保護建造物）へ指定された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "太宰府天満宮の心字池・太鼓橋に臨む水辺の末社区画。先史・古代の発掘遺構は未確認であり、15世紀の室町建築実物と近世〜近代の修理・重文指定を確実な層とする。",
      features: [
        "国指定重要文化財本殿（長禄2年・1458年建立伝・県内最古神社建築）",
        "心字池太鼓橋畔の水辺海神祭祀区画",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["太宰府天満宮社家（旧安楽寺）", "博多湾・志賀海神信仰圏"],
      routeAndPoliticalContext:
        "内陸の大宰府・天満宮参道（心字池）に博多湾の海神・綿津見三神が組み込まれた中世末社建築の基準点。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-homan-chugu-ato",
    primarySpotIds: ["spot-homan-chugu-ato"],
    primarySpotNames: ["宝満山 中宮跡"],
    targetSpotIds: ["spot-homan-chugu-ato"],
    targetRegion: "太宰府・宝満山",
    spotNames: ["宝満山 中宮跡", "中宮跡"],
    title: "宝満山 中宮跡（大講堂跡）修験中枢区画と神仏分離廃絶の層構造",
    summary:
      "国指定史跡「宝満山」の標高約725m八合目平坦地に展開した宝満山修験の中枢伽藍区画。大講堂・宝塔・中宮諸堂の遺構が残り、近世には福岡藩（黒田光之ら）の寄進・再興を受けたのち、明治初年の神仏分離により中宮の仏教堂宇が廃絶した。",
    currentDeities: "（神仏習合伽藍跡／旧宝満大菩薩・大講堂区画）",
    claimedOrigin: {
      statement:
        "『扶桑略記』等に延暦22年（803年）最澄が入唐に際し竈門山寺で薬師仏を造立したとする開創伝承が語られるが、中宮跡の現行平場遺構の成立とは史料批判上分離される。",
      sourceTitle: "『扶桑略記』・太宰府市教育委員会解説",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "平安後期編纂伝承〜近世縁起",
        targetEra: "9世紀初頭開創伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "文化庁『国指定文化財等データベース（史跡「宝満山」401/00003822）』および太宰府市・筑紫野市教育委員会の史跡調査によれば、中宮跡は中世〜近世の宝満山修験における大講堂・講堂院中枢の平坦地遺構であり、近世には福岡藩主黒田光之らの保護・堂宇再興を経て、明治神仏分離で堂社が廃絶した。",
      sourceTitle: "文化庁『国指定文化財等データベース（史跡 宝満山）』・太宰府市教育委員会",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "中世〜近世修験遺構・平成25年（2013年）国史跡指定",
        targetEra: "中世修験〜近世福岡藩再興・明治神仏分離",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "八合目の石垣・平坦地遺構と解説板が現存し、平成25年（2013年）10月に国指定史跡「宝満山」の中核構成要素として保護されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "中世（鎌倉〜戦国期）",
        description:
          "天台系宝満山修験の講堂・宝塔・中宮伽藍が八合目平坦地に整備され、山内法会と峯入修行の中枢を担った。",
        certaintyTier: "A",
      },
      {
        era: "近世（福岡藩期）〜明治初年",
        description:
          "福岡藩主黒田光之らによる堂宇再興・保護を経て、明治初年の神仏分離令により中宮諸堂が廃絶・解体された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "宝満山八合目の造成平坦地・石垣遺構群。中世修験伽藍と近世再興・明治廃絶の変遷を現地地形と国史跡調査で確認できる。",
      features: [
        "国指定史跡「宝満山」中宮・大講堂跡平坦地および石垣遺構",
        "明治神仏分離による仏教伽藍廃絶の痕跡",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["宝満山修験二十五坊", "福岡藩黒田家"],
      routeAndPoliticalContext:
        "竈門神社下宮と山頂上宮を結ぶ正面登山道の要衝に位置した、宝満山神仏習合体制の宗教行政・法会中枢。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-homan-saiindani-kameishibo",
    primarySpotIds: ["spot-homan-kameishibo-rock-hotel"],
    primarySpotNames: ["西院谷・亀石坊跡（岩窟ホテル跡）"],
    targetSpotIds: ["spot-homan-kameishibo-rock-hotel"],
    targetRegion: "太宰府・宝満山",
    spotNames: ["西院谷・亀石坊跡（岩窟ホテル跡）", "西院谷・亀石坊跡", "亀石坊跡"],
    title: "宝満山 西院谷・亀石坊跡（岩窟ホテル跡）修験僧坊と近代石造遺構の層構造",
    summary:
      "国指定史跡「宝満山」西院谷地区に展開した中世〜近世の修験僧坊群（亀石坊ほか）の石垣平坦地遺構と、昭和15年（1940年）の紀元2600年記念事業として地元登山者らが築いた近代石造宿泊所「岩窟ホテル」跡が重なる複合史跡区画。",
    currentDeities: "（修験僧坊跡・近代石造遺構）",
    claimedOrigin: {
      statement:
        "宝満山修験の最盛期には西院谷を中心に多数の僧坊（山伏の坊舎群）が軒を連ねたとする山内伝承を背景に持つ。",
      sourceTitle: "太宰府市・筑紫野市史跡案内",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世〜現代史跡案内",
        targetEra: "中世〜近世修験坊舎群",
      },
    },
    oldestAttestedRecord: {
      statement:
        "国指定史跡「宝満山」（文化庁DB・筑紫野市教育委員会資料）の遺構確認調査により、西院谷一帯に中世〜近世の修験僧坊跡の石垣・屋敷壇が確認されている。さらに昭和15年（1940年）に紀元2600年記念事業として石造登山宿「岩窟ホテル」が築造された記録が残る。",
      sourceTitle: "文化庁『国指定文化財等データベース（史跡 宝満山）』・筑紫野市教育委員会資料",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "中世〜近世僧坊遺構・昭和15年（1940年）築造",
        targetEra: "中世〜近世修験僧坊および近代登山文化",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "西院谷の坊舎石垣遺構および石造「岩窟ホテル」跡の建築遺構が登山道沿いに現存し、国指定史跡「宝満山」の構成地区として保存されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "中世〜近世",
        description:
          "宝満山修験の坊舎群が西院谷の谷筋に段状に造成され、山伏の居住・修行拠点として機能した。",
        certaintyTier: "A",
      },
      {
        era: "明治初年〜昭和15年（1940年）",
        description:
          "明治神仏分離で修験僧坊が廃絶したのち、昭和15年の紀元2600年記念事業として登山宿「岩窟ホテル」が築造され、近代登山史の遺構となった。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "宝満山西院谷の段状石垣平坦地群と昭和期石造建築遺構。先史遺構ではなく、中世修験坊舎と近代登山建築の二層で把握される。",
      features: [
        "西院谷の修験僧坊跡石垣・平坦地遺構",
        "昭和15年（1940年）築造の近代石造「岩窟ホテル」跡",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["宝満山修験山伏衆", "近代福岡登山者集団"],
      routeAndPoliticalContext:
        "山岳信仰の僧坊集落が明治に廃絶し、近代には大衆登山の宿泊拠点へと転用された宝満山の空間変容を示す遺構。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kinukake-tenmangu",
    primarySpotIds: ["spot-sugatamii-kinukake-tenmangu"],
    primarySpotNames: ["姿見井・衣掛天満宮"],
    targetSpotIds: ["spot-sugatamii-kinukake-tenmangu"],
    targetRegion: "太宰府",
    spotNames: ["姿見井・衣掛天満宮", "衣掛天満宮", "姿見井"],
    title: "姿見井・衣掛天満宮 近世宝永期の神祠造立と道真配流伝承の層構造",
    summary:
      "福岡県太宰府市国分に鎮座する無格社（『福岡県神社誌 [A00-3012]』「天満宮」）。『筑前国続風土記附録』に宝永年間（1704〜1710年）に村民花田某らが神祠を造立して祀ったと記され、隣接する「姿見井」とともに菅原道真配流の物語景観を伝える近世〜近代の鎮守社。",
    currentDeities: "菅原大神（菅原道真公）",
    claimedOrigin: {
      statement:
        "菅原道真が配流されて来た際、装束を改めるため衣を松または石に掛け、近くの「姿見井」に自らの姿を映して涙した故事を起源とする伝承（重みC分離）。",
      sourceTitle: "衣掛天満宮社頭由緒・地域伝承",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世地誌・社頭由緒",
        targetEra: "10世紀初頭道真配流伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "江戸時代の『筑前国続風土記附録』に「宝永の年（1704〜1710年）、村民花田某、民衆と力をあはせ、此地に神祠を造立し祭れり」と記され、『福岡県神社誌 [A00-3012]』に筑紫郡水城村大字国分字衣掛の天満宮（祭神・菅原大神）として登載される。",
      sourceTitle: "『筑前国続風土記附録』・『福岡県神社誌 [A00-3012]』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "宝永年間（1704〜1710年）造立記録・昭和期『福岡県神社誌』",
        targetEra: "江戸時代中期〜近現代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "太宰府市国分2丁目の丘上に社殿が鎮座し、拝殿内には昭和28年（1953年）に枯死した御神木松を加工した扁額・絵馬を伝えるほか、近傍に姿見井が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸時代中期（宝永年間・1704〜1710年）",
        description:
          "村民花田某らが民衆と力を合わせて神祠を造立し、衣掛の地に菅原道真を祀った（『筑前国続風土記附録』）。",
        certaintyTier: "A",
      },
      {
        era: "近代〜昭和28年（1953年）",
        description:
          "『福岡県神社誌 [A00-3012]』に国分字衣掛の天満宮として記録され、昭和28年の御神木松枯死後も扁額・絵馬として地域記憶を継承している。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "水城大堤の南側・旧官道近傍の小丘と湧水井（姿見井）。古代防衛土塁の直近に位置するが、神社自体の確実な成立は近世宝永年間（1704〜1710年）であり、水城の664年築造層とは独立して評価する。",
      features: [
        "宝永年間（1704〜1710年）造立記録（『筑前国続風土記附録』）",
        "姿見井および昭和28年枯死御神木松の扁額",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["国分村氏子（花田氏ほか）"],
      routeAndPoliticalContext:
        "旧博多〜太宰府往還の関門脇で、近世村民が菅原道真配流伝承を地域聖地として結晶化させた天神信仰社。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
];
