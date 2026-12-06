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
];
