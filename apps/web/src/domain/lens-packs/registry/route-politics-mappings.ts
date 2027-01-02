import { hagiBakumatsuPack } from "../bakumatsu-pack";
import { earlyModernPortNetworkPack } from "../early-modern-port-network-pack";
import { fukuokaNakaHiePack } from "../fukuoka-naka-hie-pack";
import { matsuroiKyushuPack } from "../matsuroi-kyushu-pack";
import { nagoyaGenkaiCastleNetworkPack } from "../nagoya-genkai-castle-network-pack";
import {
  ancientDefenseNetworkPack,
  ancientHighwaysNetworkPack,
  yayoiArchaeologyNetworkPack,
} from "../pack-loader";
import { wajindenRoutesPack } from "../seed-packs";
import type { KnowledgePackTopicMapping } from "./types";

export const routePoliticsPackTopicMappings: readonly KnowledgePackTopicMapping[] = [
  // 12. 魏志倭人伝ルート・政治
  {
    pack: wajindenRoutesPack,
    packCategory: "source-pack",
    topics: [
      {
        id: "wajinden-route-comparison",
        presetId: "wajinden-comparison",
        perspectiveId: "route",
        label: "魏志倭人伝の記述順と比定説",
        description: "史料上の順序、現代地名への比定、競合する所在地説を分けて見る",
        focus: "text-identification",
        spatialScale: "national",
        archetype: "sequence",
        features: ["narrative", "structural"],
        scopeClusters: [
          {
            id: "wajinden-northern-kyushu-core",
            label: "記述順・北部九州実地比定（伊都・奴・不弥）",
            description: "帯方郡〜対馬・壱岐・末盧・伊都・奴・不弥の史料記述順と北部九州考古比定群",
            connectionIds: [
              "wajinden-source-route",
              "ito-archaeology-visits",
              "nakoku-archaeology-visits",
              "fumi-koshoji-hypothesis",
            ],
            default: true,
          },
          {
            id: "wajinden-kyushu-hypotheses",
            label: "九州説・朝倉東遷・日向比定仮説",
            description: "九州島内の邪馬台国・投馬国比定（吉野ヶ里・朝倉・日向説）を比較する",
            connectionIds: [
              "wajinden-source-route",
              "wajinden-kyushu-hypothesis",
              "wajinden-asakura-tosei-hypothesis",
              "wajinden-hyuga-hypothesis",
              "toma-location-candidates",
            ],
          },
          {
            id: "wajinden-kinai-wide-hypotheses",
            label: "畿内説・出雲説・列島広域比定",
            description: "畿内大和説・出雲説など日本列島広域へ伸びる所在地仮説を比較する",
            connectionIds: [
              "wajinden-source-route",
              "wajinden-kinai-hypothesis",
              "wajinden-izumo-hypothesis",
              "toma-location-candidates",
            ],
          },
        ],
      },
      {
        id: "yamatai-politics",
        presetId: "wajinden-politics",
        perspectiveId: "politics",
        label: "伊都国一大率と古代倭国の政治構造",
        description: "伊都国一大率の外交・軍事・諸国監察と、卑弥呼共立・奴国・狗奴国の政治力学",
        focus: "diplomacy-structure",
        spatialScale: "regional",
        archetype: "faction",
        features: ["structural"],
        scopeClusters: [
          {
            id: "ittaisotsu-core",
            label: "伊都国・一大率統治中枢",
            description: "伊都国一大率による外交・検察拠点（糸島・平原・奴国工房群）",
            connectionIds: ["wajinden-politics-governance"],
            nodeIds: [
              "himiko",
              "ito-state",
              "ittaisotsu",
              "na-state",
              "ito-history-museum",
              "hirabaru-site",
              "sugu-okamoto-site",
              "nakoku-hill-park",
            ],
            default: true,
          },
          {
            id: "wajinden-politics-wide",
            label: "東アジア外交・狗奴国対峙全体",
            description: "魏への遣使から諸国共立、南方の狗奴国との抗争まで含む倭国政治網全体",
            connectionIds: ["wajinden-politics-governance"],
            nodeIds: [
              "himiko",
              "yamatai-state",
              "wei",
              "nashime",
              "ito-state",
              "ittaisotsu",
              "na-state",
              "wa-polities",
              "kunu-state",
              "ito-history-museum",
              "hirabaru-site",
              "sugu-okamoto-site",
              "nakoku-hill-park",
            ],
          },
        ],
        designatedFactions: [
          {
            id: "yamatai-bloc",
            label: "邪馬台国・親魏倭王同盟",
            color: "#38bdf8",
            anchorId: "yamatai-state",
            memberIds: [
              "himiko",
              "wei",
              "nashime",
              "ito-state",
              "ittaisotsu",
              "na-state",
              "wa-polities",
              "ito-history-museum",
              "hirabaru-site",
              "sugu-okamoto-site",
              "nakoku-hill-park",
            ],
          },
          {
            id: "kunu-bloc",
            label: "狗奴国・対立勢力",
            color: "#f87171",
            anchorId: "kunu-state",
            memberIds: [],
          },
        ],
        boundaryAxis: {
          label: "邪馬台国・狗奴国対立線",
          icon: "⚔️",
        },
      },
    ],
  },
  // 13. 古代官道（交通制度）
  {
    pack: ancientHighwaysNetworkPack,
    packCategory: "source-pack",
    topics: [
      {
        id: "ancient-highways-preset",
        presetId: "ancient-highways-preset",
        perspectiveId: "route",
        label: "古代官道と七道駅路ネットワーク",
        description: "延喜式兵部省諸国駅伝馬条に記録された駅路・官道と交通インフラ網",
        focus: "highways",
        spatialScale: "national",
        archetype: "sequence",
        features: ["structural"],
      },
    ],
  },
  // 14. 弥生考古ネットワーク
  {
    pack: yayoiArchaeologyNetworkPack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "yayoi-archaeology-preset",
        presetId: "yayoi-archaeology-preset",
        perspectiveId: "politics",
        label: "弥生拠点環濠集落と首長王墓ネットワーク",
        description: "吉野ヶ里・朝倉平塚川添の内陸拠点と伊都・奴国沿岸王墓を核に、近畿大規模拠点（唐古・鍵、池上曽根、纒向）との空間構造を比較する",
        focus: "chieftain-network",
        spatialScale: "national",
        archetype: "matrix",
        features: ["structural"],
        scopeClusters: [
          {
            id: "northern-kyushu-yayoi-core",
            label: "北部九州・玄界灘 弥生中枢圏",
            description: "吉野ヶ里・平塚川添・伊都・奴国・一支国（原の辻）の環濠集落と首長王墓ネットワーク",
            connectionIds: [
              "chikugo-ariake-settlement-corridor",
              "ito-na-archaeological-axis",
              "genkai-island-trade-route",
            ],
            default: true,
          },
          {
            id: "archipelago-yayoi-comparison",
            label: "九州 × 近畿 大規模拠点構造比較",
            description: "吉野ヶ里遺跡と近畿の唐古・鍵、池上曽根、纒向遺跡の環濠・内郭・工房・広域拠点構造を対比する",
            connectionIds: [
              "chikugo-ariake-settlement-corridor",
              "ito-na-archaeological-axis",
              "genkai-island-trade-route",
              "yayoi-kyushu-kinai-structural-comparison",
            ],
          },
        ],
      },
    ],
  },
  // 16. 長州・萩幕末
  {
    pack: hagiBakumatsuPack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "hagi-domain-politics",
        presetId: "bakumatsu-structure",
        perspectiveId: "politics",
        label: "幕末長州藩の政治体制と近代化政策",
        description: "萩藩校明倫館の人材形成から、海防危機・西洋技術導入（反射炉・造船所）を経て産業化を試行した藩政改革の構造",
        focus: "domain-reform",
        spatialScale: "regional",
        archetype: "faction",
        features: ["structural"],
      },
    ],
  },
  // 16b. 近世港湾都市と対外管理・都市記憶網（平戸・出島・長崎・鞆の浦）
  {
    pack: earlyModernPortNetworkPack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "early-modern-port-network-preset",
        presetId: "early-modern-port-network-preset",
        perspectiveId: "politics",
        label: "近世港湾都市の対外管理と都市神社アーカイブ",
        description:
          "平戸・出島・長崎奉行所・鞆の浦の近世対外交易・海港網と、諏訪神社・松森天満宮（長崎）および櫛田神社・下照姫神社（博多）に刻まれた職人・町割・近代公共記憶を対比する",
        focus: "maritime-network",
        archetype: "matrix",
        features: ["structural", "narrative"],
        spatialScale: "national",
      },
    ],
  },
  // 16c. 豊臣政権・名護屋城と玄界灘城下町再編網（名島城・名護屋城・唐津城・西寺町・福岡城）
  {
    pack: nagoyaGenkaiCastleNetworkPack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "nagoya-genkai-castle-network-preset",
        presetId: "nagoya-genkai-castle-network-preset",
        perspectiveId: "politics",
        label: "豊臣政権・名護屋城と玄界灘城下町再編網",
        description:
          "天正末の朝鮮出兵海峡動員拠点（名島城・名護屋城・加部島・波戸岬）から、慶長初頭の破城・資材転用を経て近世城下町（唐津城・西寺町・唐津神社／福岡城）へ転換した構造を辿る",
        focus: "domain-reform",
        archetype: "matrix",
        features: ["narrative", "structural"],
        spatialScale: "regional",
        scopeClusters: [
          {
            id: "toyotomi-genkai-mobilization",
            label: "戦国末・朝鮮出兵の玄界灘海峡動員網",
            description: "名島城（九州補給中継）〜名護屋城本営（130余大名陣屋）・名護屋城博物館・加部島田島神社・波戸岬の海峡動員構造",
            connectionIds: ["toyotomi-genkai-mobilization-axis"],
            default: true,
          },
          {
            id: "keicho-castle-town-reorganization",
            label: "慶長破城・資材転用と近世城下町再編",
            description: "名護屋城→唐津城（外堀肥後堀・西寺町防衛帯・唐津神社）と名島城→福岡城（名島引け）の双子再編網",
            connectionIds: ["keicho-castle-town-reorganization-axis"],
          },
        ],
      },
    ],
  },
  // 17. 古代国防・山城
  {
    pack: ancientDefenseNetworkPack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "dazaifu-defense-preset",
        presetId: "dazaifu-defense-preset",
        perspectiveId: "politics",
        label: "白村江後の古代国防・山城",
        description: "天智天皇期に唐・新羅の侵攻に備えて急造された水城・朝鮮式山城群と大宰府防衛体制",
        focus: "ancient-defense",
        spatialScale: "regional",
        archetype: "faction",
        features: ["narrative", "structural"],
        scopeClusters: [
          {
            id: "dazaifu-core",
            label: "大宰府防衛中枢",
            description: "水城土塁・大野城・基肄城・宝満山（竈門神社上宮）による大宰府直轄防衛・東北鎮護ラインと客館・南館の外交都市軸",
            connectionIds: ["dazaifu-core-defense-network", "dazaifu-urban-diplomacy-axis"],
            nodeIds: [
              "polity-dazaifu",
              "place-mizuki",
              "place-ono-jo",
              "place-kii-jo",
              "place-homan-kamado-jogu",
              "place-dazaifu-kyakukan",
              "place-enoki-sha-minamikan",
            ],
            default: true,
          },
          {
            id: "national-defense-line",
            label: "西海道・瀬戸内広域防衛網",
            description: "対馬金田城から怡土城（高祖山）・雷山神籠石・大宰府・宝満山・鞠智城、讃岐屋嶋城・河内高安城に至る広域防衛ライン",
            connectionIds: [
              "dazaifu-core-defense-network",
              "dazaifu-urban-diplomacy-axis",
              "western-maritime-defense-line",
              "setouchi-yamato-defense-corridor",
            ],
            nodeIds: [
              "polity-yamato-court",
              "polity-dazaifu",
              "place-mizuki",
              "place-ono-jo",
              "place-kii-jo",
              "place-homan-kamado-jogu",
              "place-dazaifu-kyakukan",
              "place-enoki-sha-minamikan",
              "place-kaneda-jo",
              "place-ito-jo",
              "place-kikuchi-jo",
              "place-yashima-ji-castle",
              "place-takayasu-jo",
              "place-raizan-shinogoseki",
              "place-kakeuma-kogoishi",
            ],
          },
        ],
        designatedFactions: [
          {
            id: "dazaifu-front",
            label: "西海道・大宰府防衛中枢",
            color: "#38bdf8",
            anchorId: "polity-dazaifu",
            memberIds: [
              "place-mizuki",
              "place-ono-jo",
              "place-kii-jo",
              "place-homan-kamado-jogu",
              "place-dazaifu-kyakukan",
              "place-enoki-sha-minamikan",
              "place-ito-jo",
              "place-raizan-shinogoseki",
              "place-kakeuma-kogoishi",
              "place-kikuchi-jo",
            ],
          },
          {
            id: "yamato-court",
            label: "国家統治中枢 ＆ 本土・畿内防衛網",
            color: "#f87171",
            anchorId: "polity-yamato-court",
            memberIds: [
              "place-kaneda-jo",
              "place-yashima-ji-castle",
              "place-takayasu-jo",
            ],
          },
        ],
        boundaryAxis: {
          label: "663白村江・国家総力防衛ライン",
          icon: "🛡️",
        },
      },
    ],
  },
  // 18. 記紀 vs 風土記『まつろわぬ者』対比（北部・中部九州）
  {
    pack: matsuroiKyushuPack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "matsuroi-kyushu-comparison-preset",
        presetId: "matsuroi-kyushu-comparison-preset",
        perspectiveId: "politics",
        label: "記紀 vs 風土記で読む『まつろわぬ者』（北部・中部九州）",
        description:
          "『日本書紀』と『風土記』・現地伝承の食い違いから、田油津媛・羽白熊鷲・神夏磯媛・筑紫君磐井・健緒組・速津媛・殺されない土蜘蛛群の多層構造を比較する（南九州の熊襲・7〜8世紀の隼人は別枠分離）",
        focus: "chieftain-alliance",
        spatialScale: "regional",
        archetype: "matrix",
        features: ["narrative", "structural"],
        scopeClusters: [
          {
            id: "northern-kyushu-shoki-fudoki",
            label: "北部九州（福岡拠点圏：神功紀×筑後風土記）",
            description:
              "田油津媛（大塚老松神社・蜘蛛塚）、羽白熊鷲（松峡八幡宮の勝者記憶非対称）、神夏磯媛と豊前4首長、筑紫君磐井（書紀斬殺 vs 風土記逃亡の原型）",
            connectionIds: [
              "matrix-matsuroi-jingu-chikugo",
              "matrix-matsuroi-buzen-iwai",
            ],
            default: true,
          },
          {
            id: "hizen-higo-bungo-fudoki",
            label: "肥前・肥後×豊後（風土記対比・殺されない土蜘蛛）",
            description:
              "健緒組の在地代理討伐と「火の国」命名譚の正面対立、肥前国風土記の顕彰・赦免土蜘蛛（與止日女神社連動）、豊後の速津媛・鼠の石窟・網磯野非討伐例",
            connectionIds: [
              "matrix-matsuroi-hizen-higo",
              "matrix-matsuroi-bungo-hayatsuhime",
            ],
          },
        ],
      },
    ],
  },
  // 19. 那珂・比恵地域の海陸結節と東光寺剣塚古墳（弥生〜6世紀再編）
  {
    pack: fukuokaNakaHiePack,
    packCategory: "regional-pack",
    topics: [
      {
        id: "fukuoka-naka-hie-preset",
        presetId: "fukuoka-naka-hie-preset",
        perspectiveId: "politics",
        label: "那珂・比恵地域の海陸結節と東光寺剣塚古墳（弥生〜6世紀再編）",
        description:
          "博多湾岸⇄那珂・比恵台地⇄春日・須玖・筑紫平野を結ぶ福岡平野結節点について、弥生集積・那珂八幡古墳・東光寺剣塚古墳・比恵倉庫群（那津官家仮説）を4段階で比較検証する。",
        focus: "chieftain-network",
        spatialScale: "regional",
        archetype: "matrix",
        features: ["narrative", "structural"],
        scopeClusters: [
          {
            id: "naka-hie-yayoi-early-kofun",
            label: "①② 弥生奴国・海陸結節〜出現期前方後円墳（那珂・比恵×那珂八幡）",
            description:
              "弥生時代の大規模環濠・倉庫群による那珂・比恵と春日・須玖・板付の連携、および3世紀末〜4世紀初頭の那珂八幡古墳（三角縁五神四獣鏡・同笵鏡）による広域ネットワーク接続",
            connectionIds: [
              "matrix-naka-hie-yayoi-hub",
              "matrix-naka-hachiman-emergence",
            ],
            default: true,
          },
          {
            id: "naka-hie-iwai-reorganization",
            label: "③④ 6世紀磐井の乱後再編〜比恵倉庫群・那津官家仮説（剣塚×岩戸山・博多住吉）",
            description:
              "磐井の乱後の東光寺剣塚古墳（三重周溝・石人破片・被葬者未確定）と筑後石人文化・善一田古墳群の対比、および比恵大型倉庫群10棟・三重柵列と536年那津官家仮説",
            connectionIds: [
              "matrix-tsurugizuka-iwai-reorg",
              "matrix-hie-nanotsu-miyake",
            ],
          },
        ],
      },
    ],
  },
];
