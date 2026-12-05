import { LensKnowledgePackSchema } from "./schema";

export const munakataOkinoshimaSacredLandscapePack = LensKnowledgePackSchema.parse({
  schemaVersion: "0.1.0",
  id: "munakata-okinoshima-sacred-landscape",
  version: "0.1.0",
  label: "宗像・沖ノ島の祭祀景観",
  description: "沖ノ島祭祀の考古学的期間、国家祭祀終焉に関する神社由緒、現在の三宮と遥拝所を、典拠の性質を分けて読む。",
  packCategory: "sacred-landscape-pack",
  regionalComparisons: [
    {
      id: "comparison-munakata-itsukushima",
      title: "宗像・沖ノ島と厳島・弥山の海上三女神・島嶼祭祀比較",
      regions: ["北部九州（宗像・玄界灘）", "安芸・瀬戸内海（厳島・弥山）"],
      commonality:
        "ともに現在の主祭神を宗像三女神（田心姫・湍津姫・市杵島姫）とし、島体・山頂巨岩（沖ノ島巨岩群／弥山山頂巨岩群）を神域の核とする海上交通要衝の聖域である。",
      difference:
        "沖ノ島は4〜9世紀の国家祭祀遺構（約8万点の出土品）が考古学的に実証される絶海の禁足島であるのに対し、厳島は古代史料（『日本後紀』811年）では「伊都岐嶋神」と記され、平安末期の平清盛造営と三鬼大権現・修験道（神仏習合層）が厚く発達した。",
      chronology:
        "沖ノ島祭祀は4世紀後半〜9世紀末（考古物証：確度A）、宗像三女神の文献記載は8世紀初頭（記紀：史料A）。厳島は社伝で推古朝（593年：史料B）を主張し、確実な文献初見は811年（史料A）、海上社殿整備は12世紀後半。",
      contactPossibility:
        "玄界灘から関門海峡を経て瀬戸内海（安芸灘・大野瀬戸）へ至る西日本の主要内海航路で直結しており、海人族・佐伯氏・平氏・宗像氏の海上ネットワーク上で高い接触可能性がある。",
      independence:
        "島嶼・巨岩に対する基層の自然崇拝は各地域の地理的必然性から独立して発生し得る一方、「宗像三女神」としての神名体系・配祀の揃い方は記紀神話や勧請ネットワークによる制度的・思想的波及を含む。",
      alternativeExplanation:
        "厳島の基層祭祀は本来「伊都岐嶋（斎き島）の在地海神・山神」であり、後に海上守護神として著名な宗像三女神（特に市杵島姫）と同定・統合されたとする段階的習合モデルで説明できる。",
    },
  ],
  status: "draft",
  releasedAt: "2026-09-24",
  sources: [
    {
      id: "munakata-archives-okinoshima-ritual-site",
      kind: "modern-reference",
      sourceCategory: "A",
      compilationEra: "現代公的調査整理（対象遺構：4〜9世紀末）",
      title: "沖ノ島祭祀遺跡",
      publisher: "『神宿る島』宗像・沖ノ島と関連遺産群保存活用協議会",
      url: "https://www.munakata-archives.asia/frmSearchBunkazaiDetail.aspx?id=30&langid=",
      retrievedAt: "2026-09-24",
      locator: "4世紀から9世紀末の航海安全に関わる古代祭祀遺跡という説明",
      reviewStatus: "reviewed",
    },
    {
      id: "munakata-archives-clan-and-ritual",
      kind: "modern-reference",
      sourceCategory: "A",
      compilationEra: "現代公的調査整理（対象遺構：4世紀後半〜9世紀）",
      title: "宗像氏と沖ノ島祭祀",
      publisher: "『神宿る島』宗像・沖ノ島と関連遺産群保存活用協議会",
      url: "https://www.munakata-archives.asia/frmSearchBunkazaiDetail.aspx?id=161",
      retrievedAt: "2026-09-24",
      locator: "4世紀後半の祭祀開始、宗像氏、ヤマト王権の対外交流、新原・奴山古墳群",
      reviewStatus: "reviewed",
    },
    {
      id: "munakata-taisha-origin-okinoshima",
      kind: "modern-reference",
      sourceCategory: "B",
      title: "宗像大社 由緒",
      publisher: "宗像大社",
      url: "https://munakata-taisha.or.jp/yuisyo.html",
      retrievedAt: "2026-09-24",
      locator: "三宮と祭神、沖ノ島出土品、勅使差遣、894年以後の国家祭祀",
      reviewStatus: "reviewed",
      note: "三宮の現在祭祀と神社公式の由緒として用いる。由緒が示す因果関係を考古学的確定事項へ拡張しない。",
    },
    {
      id: "munakata-taisha-nakatsumiya",
      kind: "modern-reference",
      sourceCategory: "B",
      title: "宗像大社 中津宮",
      publisher: "宗像大社",
      url: "https://munakata-taisha.or.jp/about_nakatsu.html",
      retrievedAt: "2026-09-24",
      locator: "中津宮祭神と沖津宮遥拝所の所在地・昭和8年再建",
      reviewStatus: "reviewed",
    },
  ],
  viewpoints: [
    { id: "munakata-archaeological-ritual", kind: "source", label: "沖ノ島祭祀の考古学的範囲", description: "祭祀遺跡と出土品から確認できる時期・場所・対外交流の文脈を見る。" },
    { id: "munakata-institutional-history", kind: "source", label: "宗像大社の制度的由緒", description: "神社公式が説明する国家祭祀の終焉と現在の祭祀施設を、考古学的事実と分けて見る。" },
  ],
  entities: [
    { id: "okinoshima", kind: "place", label: "沖ノ島", aliases: ["宗像沖ノ島"], coordinates: { latitude: 34.2439, longitude: 130.1033 }, coordinateSource: { provider: "gsi-geocoder", reference: "GSI逆ジオコード確認 40220 福岡県 宗像市 大島", verifiedAt: "2026-12-05" } },
    { id: "okinoshima-ritual-site", kind: "place", label: "沖ノ島祭祀遺跡", aliases: [], coordinates: { latitude: 34.2439, longitude: 130.1033 }, coordinateSource: { provider: "gsi-geocoder", reference: "GSI逆ジオコード確認 40220 福岡県 宗像市 大島", verifiedAt: "2026-12-05" } },
    { id: "munakata-okitsumiya", kind: "place", label: "沖津宮", aliases: ["宗像大社沖津宮", "宗像大社 沖津宮", "宗像大社 沖津宮（沖ノ島）", "沖ノ島（沖津宮）"], coordinates: { latitude: 34.2439, longitude: 130.1033 }, coordinateSource: { provider: "gsi-geocoder", reference: "GSI逆ジオコード確認 40220 福岡県 宗像市 大島", verifiedAt: "2026-12-05" } },
    { id: "munakata-nakatsumiya", kind: "place", label: "中津宮", aliases: ["宗像大社中津宮", "宗像大社 中津宮", "宗像大社 中津宮（大島）", "大島（中津宮）"], coordinates: { latitude: 33.9004, longitude: 130.4328 }, coordinateSource: { provider: "gsi-geocoder", reference: "GSI逆ジオコード確認 40220 福岡県 宗像市 大島", verifiedAt: "2026-12-05" } },
    { id: "munakata-hetsumiya", kind: "place", label: "辺津宮", aliases: ["宗像大社辺津宮", "宗像大社 辺津宮", "宗像大社"], primarySpotId: "munakata-taisha", coordinates: { latitude: 33.8306, longitude: 130.5142 } },
    { id: "okitsumiya-yohai", kind: "place", label: "沖津宮遥拝所", aliases: ["宗像大社 沖津宮遥拝所", "大島 沖津宮遥拝所"], coordinates: { latitude: 33.9083, longitude: 130.4167 }, coordinateSource: { provider: "gsi-geocoder", reference: "GSI逆ジオコード確認 40220 福岡県 宗像市 大島", verifiedAt: "2026-12-05" } },
    { id: "oshima-munakata", kind: "place", label: "大島", aliases: ["筑前大島"], coordinates: { latitude: 33.9022, longitude: 130.4286 }, coordinateSource: { provider: "gsi-geocoder", reference: "GSI逆ジオコード確認 40220 福岡県 宗像市 大島", verifiedAt: "2026-12-05" } },
    { id: "munakata-clan", kind: "group", label: "宗像氏", aliases: ["胸形氏"] },
    { id: "yamato-polity", kind: "polity", label: "ヤマト王権", aliases: ["大和朝廷"] },
    { id: "tagorihime-munakata", kind: "deity", label: "田心姫神", aliases: ["田心姫命"] },
    { id: "tagitsuhime-munakata", kind: "deity", label: "湍津姫神", aliases: ["湍津姫命"] },
    { id: "ichikishimahime-munakata", kind: "deity", label: "市杵島姫神", aliases: ["市杵島姫命"] },
    { id: "okinoshima-ritual-period", kind: "event", label: "沖ノ島における古代祭祀（4～9世紀末）", aliases: ["沖ノ島祭祀"] },
    { id: "munakata-state-ritual-end-894", kind: "event", label: "大規模な国家祭祀の終焉（894年）", aliases: ["遣唐使廃止後の祭祀再編"] },
    { id: "okitsumiya-yohai-rebuild-1933", kind: "event", label: "沖津宮遥拝所の再建（1933年）", aliases: ["昭和8年の沖津宮遥拝所再建"] },
  ],
  assertions: [
    { id: "munakata-okinoshima-001", subjectId: "okinoshima-ritual-period", predicate: "occurred_at", objectId: "okinoshima-ritual-site", relationFamily: "ritual", nature: "reviewed-reference", viewpointIds: ["munakata-archaeological-ritual"], sourceIds: ["munakata-archives-okinoshima-ritual-site"], sequence: 1, historicalTime: { kind: "calendar", label: "4世紀～9世紀末", startYear: 300, endYear: 899, approximate: true }, evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed", note: "保存活用協議会の文化財解説が示す考古学的期間。毎年継続した祭祀回数や頻度までは示さない。" },
    { id: "munakata-okinoshima-002", subjectId: "munakata-clan", predicate: "participated_in", objectId: "okinoshima-ritual-period", relationFamily: "historical-context", nature: "reviewed-reference", viewpointIds: ["munakata-archaeological-ritual"], sourceIds: ["munakata-archives-clan-and-ritual"], sequence: 1, historicalTime: { kind: "calendar", label: "4世紀後半以降", startYear: 350, endYear: 899, approximate: true }, evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed" },
    { id: "munakata-okinoshima-003", subjectId: "yamato-polity", predicate: "cooperated_with", objectId: "munakata-clan", relationFamily: "historical-context", nature: "reviewed-reference", viewpointIds: ["munakata-archaeological-ritual"], sourceIds: ["munakata-archives-clan-and-ritual"], sequence: 1, historicalTime: { kind: "calendar", label: "古墳時代を中心とする対外交流期", startYear: 350, endYear: 599, approximate: true }, evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed", note: "保存活用協議会の解説に基づく。両者の政治関係全体を単純化する線ではない。" },
    { id: "munakata-okinoshima-004", subjectId: "munakata-state-ritual-end-894", predicate: "changed", objectId: "okinoshima-ritual-period", relationFamily: "historical-context", nature: "reviewed-reference", viewpointIds: ["munakata-institutional-history"], sourceIds: ["munakata-taisha-origin-okinoshima"], sequence: 2, historicalTime: { kind: "calendar", label: "寛平6年", startYear: 894, approximate: false }, evidenceBasis: "institutional-tradition", confidence: "medium", reviewStatus: "reviewed", note: "宗像大社公式が遣唐使廃止により大規模な国家祭祀が終焉したと説明する由緒。考古学資料だけから同年の断絶を確定しない。" },
    { id: "munakata-okinoshima-005", subjectId: "okitsumiya-yohai-rebuild-1933", predicate: "rebuilt", objectId: "okitsumiya-yohai", relationFamily: "historical-context", nature: "reviewed-reference", viewpointIds: ["munakata-institutional-history"], sourceIds: ["munakata-taisha-nakatsumiya"], sequence: 3, historicalTime: { kind: "calendar", label: "昭和8年", startYear: 1933, approximate: false }, evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed" },
    { id: "munakata-okinoshima-006", subjectId: "tagorihime-munakata", predicate: "enshrined_at", objectId: "munakata-okitsumiya", relationFamily: "enshrinement", nature: "reviewed-reference", viewpointIds: ["munakata-institutional-history"], sourceIds: ["munakata-taisha-origin-okinoshima"], evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed" },
    { id: "munakata-okinoshima-007", subjectId: "tagitsuhime-munakata", predicate: "enshrined_at", objectId: "munakata-nakatsumiya", relationFamily: "enshrinement", nature: "reviewed-reference", viewpointIds: ["munakata-institutional-history"], sourceIds: ["munakata-taisha-origin-okinoshima", "munakata-taisha-nakatsumiya"], evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed" },
    { id: "munakata-okinoshima-008", subjectId: "ichikishimahime-munakata", predicate: "enshrined_at", objectId: "munakata-hetsumiya", relationFamily: "enshrinement", nature: "reviewed-reference", viewpointIds: ["munakata-institutional-history"], sourceIds: ["munakata-taisha-origin-okinoshima"], evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed" },
    { id: "munakata-okinoshima-009", subjectId: "okitsumiya-yohai", predicate: "located_on", objectId: "oshima-munakata", relationFamily: "association", nature: "reviewed-reference", viewpointIds: ["munakata-institutional-history"], sourceIds: ["munakata-taisha-nakatsumiya"], evidenceBasis: "modern-documentation", confidence: "high", reviewStatus: "reviewed" },
  ],
  presets: [
    {
      id: "munakata-okinoshima-history",
      label: "沖ノ島祭祀遺跡の変遷と国家祭祀",
      lensType: "timeline",
      description: "考古学的に確認される4～9世紀末の沖ノ島祭祀、894年の終焉に関する神社由緒、1933年の遥拝所再建を典拠別に並べる。",
      rootEntityIds: ["okinoshima-ritual-period", "munakata-state-ritual-end-894", "okitsumiya-yohai-rebuild-1933"],
      relationFamilies: ["ritual", "historical-context"],
      viewpointIds: ["munakata-archaeological-ritual", "munakata-institutional-history"],
      expansionDepth: 3,
    },
    {
      id: "munakata-three-shrines",
      label: "宗像三宮の社殿景観と現在祭祀",
      lensType: "relationship",
      description: "沖津宮・中津宮・辺津宮の現在祭神と、大島の沖津宮遥拝所を古代祭祀の連続性とは分けて見る。",
      rootEntityIds: ["munakata-okitsumiya", "munakata-nakatsumiya", "munakata-hetsumiya", "okitsumiya-yohai"],
      relationFamilies: ["enshrinement", "association"],
      viewpointIds: ["munakata-institutional-history"],
      expansionDepth: 2,
      mapConnections: [
        {
          id: "munakata-three-shrines-landscape",
          label: "宗像三宮と沖津宮遥拝所の社殿景観・海中神域軸",
          description:
            "本土の辺津宮、大島の中津宮と沖津宮遥拝所、絶海の孤島・沖ノ島の沖津宮を結ぶ、現在まで継承される国家祭祀の景観直列軸。",
          displayMode: "focus-only",
          contextEntityIds: ["munakata-clan", "tagorihime-munakata", "tagitsuhime-munakata", "ichikishimahime-munakata", "oshima-munakata"],
          placeEntityIds: ["munakata-hetsumiya", "munakata-nakatsumiya", "okitsumiya-yohai", "munakata-okitsumiya"],
          pointFocusEntityIds: {
            "munakata-hetsumiya": "munakata-hetsumiya",
            "munakata-nakatsumiya": "munakata-nakatsumiya",
            "okitsumiya-yohai": "okitsumiya-yohai",
            "munakata-okitsumiya": "munakata-okitsumiya",
          },
          assertionIds: [
            "munakata-okinoshima-006",
            "munakata-okinoshima-007",
            "munakata-okinoshima-008",
            "munakata-okinoshima-009",
          ],
          appearance: { color: "#d7a6ff", dashArray: [6, 6], legendLabel: "宗像三宮神域軸" },
          explorationQuestions: {
            "munakata-nakatsumiya": {
              question: "大島の中津宮は、本土の辺津宮と絶海の沖津宮を中継する実務的・祭祀的結節点としてどう機能したか？",
              reason: "玄界灘に浮かぶ大島に鎮座し湍津姫神を祀る宗像三宮の第二宮。沖ノ島を望む沖津宮遥拝所も併設。",
            },
            "okitsumiya-yohai": {
              question: "女人禁制かつ渡航が禁じられた沖ノ島に対し、大島の遥拝所はどのような信仰空間・視覚装置として機能したか？",
              reason: "大島北端から沖ノ島を直線上に視認・遥拝する場であり、海を渡らずに絶海の神域と感応する空間装置。",
            },
            "munakata-okitsumiya": {
              question: "遣唐使航路の安全を祈るヤマト王権の国家祭祀において、沖ノ島はなぜ『海の正倉院』と呼ばれるほどの奉納を受けたのか？",
              reason: "島全体が御神体であり、女人禁制が守られた絶海の孤島。4〜9世紀にわたる国宝8万点の古代祭祀遺物が手つかずで出土。",
            },
          },
        },
      ],
      spatialOverlay: {
        "type": "FeatureCollection",
        "features": [
                {
                        "type": "Feature",
                        "properties": {
                                "id": "zone-munakata-core",
                                "label": "宗像・神湊〜大島海域圏",
                                "sublabel": "宗像氏の海上祭祀拠点",
                                "category": "zone-polity",
                                "color": "#fbbf24"
                        },
                        "geometry": {
                                "type": "Polygon",
                                "coordinates": [
                                        [
                                                [
                                                        130.54,
                                                        33.86
                                                ],
                                                [
                                                        130.5385,
                                                        33.87001
                                                ],
                                                [
                                                        130.53406,
                                                        33.87952
                                                ],
                                                [
                                                        130.52691,
                                                        33.88806
                                                ],
                                                [
                                                        130.51741,
                                                        33.89518
                                                ],
                                                [
                                                        130.50603,
                                                        33.90054
                                                ],
                                                [
                                                        130.49335,
                                                        33.90387
                                                ],
                                                [
                                                        130.48,
                                                        33.905
                                                ],
                                                [
                                                        130.46665,
                                                        33.90387
                                                ],
                                                [
                                                        130.45397,
                                                        33.90054
                                                ],
                                                [
                                                        130.44259,
                                                        33.89518
                                                ],
                                                [
                                                        130.43309,
                                                        33.88806
                                                ],
                                                [
                                                        130.42594,
                                                        33.87952
                                                ],
                                                [
                                                        130.4215,
                                                        33.87001
                                                ],
                                                [
                                                        130.42,
                                                        33.86
                                                ],
                                                [
                                                        130.4215,
                                                        33.84999
                                                ],
                                                [
                                                        130.42594,
                                                        33.84048
                                                ],
                                                [
                                                        130.43309,
                                                        33.83194
                                                ],
                                                [
                                                        130.44259,
                                                        33.82482
                                                ],
                                                [
                                                        130.45397,
                                                        33.81946
                                                ],
                                                [
                                                        130.46665,
                                                        33.81613
                                                ],
                                                [
                                                        130.48,
                                                        33.815
                                                ],
                                                [
                                                        130.49335,
                                                        33.81613
                                                ],
                                                [
                                                        130.50603,
                                                        33.81946
                                                ],
                                                [
                                                        130.51741,
                                                        33.82482
                                                ],
                                                [
                                                        130.52691,
                                                        33.83194
                                                ],
                                                [
                                                        130.53406,
                                                        33.84048
                                                ],
                                                [
                                                        130.5385,
                                                        33.84999
                                                ],
                                                [
                                                        130.54,
                                                        33.86
                                                ]
                                        ]
                                ]
                        }
                },
                {
                        "type": "Feature",
                        "properties": {
                                "id": "zone-shikanoshima-hakata",
                                "label": "志賀島・博多湾（那津）海域圏",
                                "sublabel": "阿曇氏・住吉三神・神功皇后伝承海域",
                                "category": "zone-polity",
                                "color": "#38bdf8"
                        },
                        "geometry": {
                                "type": "Polygon",
                                "coordinates": [
                                        [
                                                [
                                                        130.445,
                                                        33.64
                                                ],
                                                [
                                                        130.44312,
                                                        33.65001
                                                ],
                                                [
                                                        130.43757,
                                                        33.65952
                                                ],
                                                [
                                                        130.42864,
                                                        33.66806
                                                ],
                                                [
                                                        130.41676,
                                                        33.67518
                                                ],
                                                [
                                                        130.40254,
                                                        33.68054
                                                ],
                                                [
                                                        130.38669,
                                                        33.68387
                                                ],
                                                [
                                                        130.37,
                                                        33.685
                                                ],
                                                [
                                                        130.35331,
                                                        33.68387
                                                ],
                                                [
                                                        130.33746,
                                                        33.68054
                                                ],
                                                [
                                                        130.32324,
                                                        33.67518
                                                ],
                                                [
                                                        130.31136,
                                                        33.66806
                                                ],
                                                [
                                                        130.30243,
                                                        33.65952
                                                ],
                                                [
                                                        130.29688,
                                                        33.65001
                                                ],
                                                [
                                                        130.295,
                                                        33.64
                                                ],
                                                [
                                                        130.29688,
                                                        33.62999
                                                ],
                                                [
                                                        130.30243,
                                                        33.62048
                                                ],
                                                [
                                                        130.31136,
                                                        33.61194
                                                ],
                                                [
                                                        130.32324,
                                                        33.60482
                                                ],
                                                [
                                                        130.33746,
                                                        33.59946
                                                ],
                                                [
                                                        130.35331,
                                                        33.59613
                                                ],
                                                [
                                                        130.37,
                                                        33.595
                                                ],
                                                [
                                                        130.38669,
                                                        33.59613
                                                ],
                                                [
                                                        130.40254,
                                                        33.59946
                                                ],
                                                [
                                                        130.41676,
                                                        33.60482
                                                ],
                                                [
                                                        130.42864,
                                                        33.61194
                                                ],
                                                [
                                                        130.43757,
                                                        33.62048
                                                ],
                                                [
                                                        130.44312,
                                                        33.62999
                                                ],
                                                [
                                                        130.445,
                                                        33.64
                                                ]
                                        ]
                                ]
                        }
                },
                {
                        "type": "Feature",
                        "properties": {
                                "id": "sightline-munakata-okinoshima",
                                "label": "宗像三宮〜沖ノ島 一直線遥拝視軸（約60km）",
                                "sublabel": "辺津宮〜大島（中津宮・遥拝所）〜絶海の沖ノ島を結ぶ神聖視軸",
                                "category": "sightline",
                                "color": "#f43f5e",
                                "dashed": true
                        },
                        "geometry": {
                                "type": "LineString",
                                "coordinates": [
                                        [
                                                130.5144,
                                                33.8311
                                        ],
                                        [
                                                130.4364,
                                                33.8965
                                        ],
                                        [
                                                130.4226,
                                                33.9088
                                        ],
                                        [
                                                130.1042,
                                                34.2415
                                        ]
                                ]
                        }
                },
                {
                        "type": "Feature",
                        "properties": {
                                "id": "route-genkai-coastal",
                                "label": "博多湾〜志賀島〜福津（宮地嶽）〜宗像 海上回廊",
                                "sublabel": "那津（住吉・筥崎・香椎）から志賀島を経て玄界灘へ出る古代航路",
                                "category": "route-primary",
                                "color": "#38bdf8"
                        },
                        "geometry": {
                                "type": "LineString",
                                "coordinates": [
                                        [
                                                130.4135,
                                                33.5858
                                        ],
                                        [
                                                130.4225,
                                                33.615
                                        ],
                                        [
                                                130.4578,
                                                33.6601
                                        ],
                                        [
                                                130.3129,
                                                33.6664
                                        ],
                                        [
                                                130.4853,
                                                33.7808
                                        ],
                                        [
                                                130.482,
                                                33.852
                                        ],
                                        [
                                                130.4364,
                                                33.8965
                                        ]
                                ]
                        }
                },
                {
                        "type": "Feature",
                        "properties": {
                                "id": "lbl-munakata-sightline",
                                "label": "宗像三宮〜沖ノ島 遥拝視軸",
                                "sublabel": "辺津宮〜大島〜沖ノ島 (約60km)",
                                "category": "sightline",
                                "color": "#f43f5e"
                        },
                        "geometry": {
                                "type": "Point",
                                "coordinates": [
                                        130.32,
                                        34.04
                                ]
                        }
                },
                {
                        "type": "Feature",
                        "properties": {
                                "id": "lbl-hakata-bay",
                                "label": "博多湾・那津海域圏",
                                "sublabel": "志賀海・住吉・筥崎・香椎",
                                "category": "zone-polity",
                                "color": "#38bdf8"
                        },
                        "geometry": {
                                "type": "Point",
                                "coordinates": [
                                        130.37,
                                        33.64
                                ]
                        }
                }
        ],
        "legend": [
                {
                        "label": "宗像三宮〜沖ノ島 遥拝視軸",
                        "color": "#f43f5e",
                        "dashed": true
                },
                {
                        "label": "玄界灘・博多湾 海人族航路",
                        "color": "#38bdf8"
                },
                {
                        "label": "海人族中枢聖域圏",
                        "color": "#fbbf24",
                        "isPolygon": true
                }
        ]
},
    },
  ],
});
