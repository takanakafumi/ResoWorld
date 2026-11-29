import type { SacredSiteStratigraphyProfile } from "../source-evaluation";

/**
 * 太宰府・宝満山（竈門神社下宮・上宮および山岳祭祀空間）の祭祀史7項目プロファイル。
 * - 若杉山・宝満神宮寺（1994年造成・性格C・構想先行型）との対比軸となる、
 *   律令国家祭祀・考古遺物・中世修験道・明治廃仏毀釈・現代登拝まで確認できる本家・性格A（基盤連続型）の代表聖域。
 */
export const DAZAIFU_HOMAN_STRATIGRAPHY_PROFILES: readonly SacredSiteStratigraphyProfile[] = [
  {
    id: "stratigraphy-kamado-homan",
    primarySpotIds: ["spot-kamado-jinja-gegu", "spot-kamado-jinja-jogu"],
    primarySpotNames: [
      "宝満宮 竈門神社（下宮）",
      "宝満宮 竈門神社（上宮・宝満山山頂）",
      "竈門神社",
    ],
    targetSpotIds: ["spot-kamado-jinja-gegu", "spot-kamado-jinja-jogu"],
    targetRegion: "太宰府・宝満山",
    spotNames: [
      "宝満宮 竈門神社（下宮）",
      "宝満宮 竈門神社（上宮・宝満山山頂）",
      "宝満宮竈門神社",
      "竈門神社",
    ],
    title: "宝満山・竈門神社（下宮・上宮）分水嶺霊峰・律令国家祭祀・宝満修験の5層構造",
    summary:
      "博多湾側（御笠川・宇美川）と有明海側（宝満川）を分ける分水嶺の霊峰・宝満山（標高829.6m）を核に、花崗岩巨岩群・山頂祭祀（L1）、8〜10世紀の律令国家祭祀遺物と入唐僧の航海安全祈願・『続日本後紀』『延喜式』名神大社（L2〜L3）、十一面観音を本地仏とする中宮大講堂・宝満山修験道・近世縁起『竈門山宝満宮伝記』（L4）、明治初年の廃仏毀釈による中宮破却と近代社格・現代の方除・良縁信仰への再編（L5）までを立体的に示す国史跡の重層聖域。",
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
        "『続日本後紀』承和7年（840年）条の神階授与、および『延喜式』神名帳（筑前国御笠郡 竈門神社・名神大）。あわせて山頂上宮背後の岩棚・竈門岩周辺の発掘調査で8世紀後半〜10世紀を主体とする土師器・須恵器・皇朝十二銭・奈良三彩・滑石製祭祀遺物が出土し、最澄・円仁ら入唐僧の参籠記録が残る。",
      sourceTitle: "『続日本後紀』『延喜式』神名帳・宝満山発掘調査成果（国史跡指定資料）",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "9〜10世紀（考古遺物は8世紀後半〜10世紀）",
        extantManuscriptEra: "六国史・延喜式・発掘調査報告",
        targetEra: "奈良〜平安時代（律令国家祭祀期）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "山頂上宮背後の岩棚・竈門岩周辺での8世紀後半〜10世紀祭祀遺物出土、および応徳2年（1085年）『石清水文書』における社殿存在の初見史料。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "古代（8〜10世紀）",
        description:
          "白村江の戦い後の大宰府防衛ライン（大野城・水城・大宰府政庁）と博多湾を一望する東北の霊峰として律令国家の公的祭祀が実修され、入唐僧・遣唐使の渡海安全祈願の拠点となる。",
        certaintyTier: "A",
      },
      {
        era: "中世〜近世（神仏習合・宝満山修験）",
        description:
          "本地仏・十一面観音を祀る中宮大講堂・法華塔・九重塔や西院谷の亀石坊など多数の僧坊が整備され、黒田光之の鳥居寄進や仙厓和尚「仙竈」揮毫など、福岡藩・町人・修験組織が重層的に維持。",
        certaintyTier: "A",
      },
      {
        era: "近代〜現代（明治初年廃仏毀釈〜国史跡指定）",
        description:
          "明治初年の廃仏毀釈により中宮仏教伽藍が破却され一度「茅野」となる一方、官幣小社・別表神社として再編。昭和63年以降の宝満山修験会再興・平成25年国史跡指定・下宮の方除／良縁信仰へと展開。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "標高829.6mの花崗岩露頭・巨岩群（拝礼岩・竈門岩・馬蹄石・金剛兵衛窟）と七合目霊泉（閼伽の井）、および玄界灘水系と有明海水系を分ける分水嶺地形。山頂岩棚から8〜10世紀の祭祀遺物が出土。",
      features: [
        "花崗岩巨岩群・山頂拝礼岩",
        "8〜10世紀祭祀遺物（土師器・須恵器・奈良三彩・皇朝十二銭）",
        "七合目閼伽の井・中宮跡・馬蹄石・金剛兵衛窟",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: [
        "大宰府官人・律令国家祭祀層",
        "入唐僧（最澄・円仁）・遣唐使関係者",
        "宝満山修験（山伏・座主・僧坊群）",
        "福岡藩黒田氏（黒田光之ほか）",
      ],
      routeAndPoliticalContext:
        "大宰府政庁の東北に聳え、大野城・水城・筑紫平野・博多湾・志賀島・糸島までを一望する地政学的要衝。東門官道から分岐する宇美・宝満山連絡道および英彦山・若杉山と結ぶ筑前修験峯入りネットワークの中核。",
      certaintyTier: "A",
    },
    historicalNature: "A_BEDROCK_CONTINUITY",
    formationModel: "accumulated",
    formationAnalysis: {
      meaningOrigin:
        "分水嶺・花崗岩巨岩の自然崇拝と、大宰府防衛・対外航路を見渡す律令国家の公的祭祀",
      elementsIntroduction:
        "8〜10世紀の律令祭祀遺物と名神大社格、中世〜近世の十一面観音中宮・修験僧坊・『竈門山宝満宮伝記』、明治初年の廃仏毀釈と近代社格再編",
      historicalRelation:
        "自然地形と古代国家祭祀の基盤の上に、神仏習合・修験道・廃仏毀釈による断絶と再構成を経て現代まで連続",
      presentationMethod:
        "下宮社殿・正面登山道石段・中宮跡案内板・馬蹄石碑文・山頂上宮社殿および国史跡指定による保存開示",
      ritualPracticeOrigin:
        "古代の山頂岩棚祭祀・渡海祈願から、中世密教灌頂（閼伽の井）・峯入り修法、現代の登拝・方除祈願へと多層継承",
      spatialExperience:
        "山麓の下宮から七合目水場・僧坊跡・中宮跡・八合目巨岩帯・岩窟を経て山頂上宮へ至る立体的な宗教景観と、大宰府・博多湾一望の眺望",
      formationVisibility:
        "現地案内板・中宮跡の廃仏毀釈痕跡・岩窟ホテル未完遺構・発掘調査成果により、各時代の重層と断絶が客観的に検証可能",
    },
  },
];
