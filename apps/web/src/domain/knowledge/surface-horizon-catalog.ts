import type { SurfaceHorizonKind } from "./surface-horizon";

export type DeclarativeSpotHorizonRule = {
  spotIds?: readonly string[];
  exactSpotNames: readonly string[];
  kind: SurfaceHorizonKind;
  summary: string;
};

/**
 * 代表拠点・対比拠点・訪問済み中核聖域の宣言的表層動態レジストリ（原則 ① Declarative First）
 */
export const SURFACE_HORIZON_SPOT_PROFILES: readonly DeclarativeSpotHorizonRule[] = [
  {
    spotIds: ["spot-import-3048de44"],
    exactSpotNames: ["厳島神社"],
    kind: "tourism_world_heritage",
    summary: "海から大鳥居・本殿へ至る満潮景観の上に、大量の観光客と長い行列が重なる世界的観光表層。",
  },
  {
    spotIds: ["spot-import-ce8f62f9"],
    exactSpotNames: ["御山神社"],
    kind: "quiet_living_tradition",
    summary: "厳島神社の奥宮でありながらロープウェー・山頂観光客の主要動線から外れ、巨岩と森の静謐が残る。",
  },
  {
    spotIds: ["spot-import-93854014"],
    exactSpotNames: ["大元神社"],
    kind: "quiet_living_tradition",
    summary: "宮島の観光喧騒から少し離れた森の入口で、小さく派手な装飾のない空間として静かに持続している。",
  },
  {
    spotIds: ["omoto-jinja"],
    exactSpotNames: ["御許山・大元神社"],
    kind: "quiet_living_tradition",
    summary: "登山によって神社というより山そのものへ入る感覚を残し、立入禁止の磐座神域が保たれている。",
  },
  {
    spotIds: ["usa-jingu"],
    exactSpotNames: ["宇佐神宮"],
    kind: "tourism_world_heritage",
    summary: "全国八幡の総本宮として広大によく整備された、大規模な宗教・公開拠点としての現在相。",
  },
  {
    spotIds: ["spot-dazaifu-tenmangu"],
    exactSpotNames: ["太宰府天満宮"],
    kind: "tourism_world_heritage",
    summary: "参道商店街から境内まで年間多数の参拝者・観光動線が集中し、現代の都市観光信仰中枢として機能する現在相。",
  },
  {
    spotIds: ["munakata-taisha"],
    exactSpotNames: ["宗像大社 辺津宮"],
    kind: "tourism_world_heritage",
    summary: "世界遺産構成資産の中核・神宝館併設の公開拠点として広く参拝動線が整備された現在相。",
  },
  {
    spotIds: ["spot-hakozaki-gu"],
    exactSpotNames: ["筥崎宮"],
    kind: "tourism_world_heritage",
    summary: "福岡県庁・都市幹線至近の広い参道と放生会・玉せせりの大規模祭礼動線を保つ筑前国一宮の公開拠点。",
  },
  {
    spotIds: ["spot-kashii-gu"],
    exactSpotNames: ["香椎宮（香椎廟）"],
    kind: "tourism_world_heritage",
    summary: "勅祭社・国重文「香椎造」本殿を中心に整備された広大な境内で、歴史的格式と参拝公開が調和する現在相。",
  },
  {
    spotIds: ["spot-suwa-shrine-nagasaki"],
    exactSpotNames: ["諏訪神社"],
    kind: "tourism_world_heritage",
    summary: "長崎くんちの主舞台・市街地を望む高台社殿として多数の参拝客・観光客を迎える都市象徴拠点。",
  },
  {
    spotIds: ["spot-karatsu-jinja"],
    exactSpotNames: ["唐津神社"],
    kind: "tourism_world_heritage",
    summary: "唐津くんち曳山展示場と隣接し、城下町中心部の祭礼・観光動線と直結する中心鎮守の現在相。",
  },
  {
    spotIds: ["spot-homan-shinguji"],
    exactSpotNames: ["宝満神宮寺・根本山 宝満堂", "宝満神宮寺"],
    kind: "conception_modern_creation",
    summary: "1989年開教・1994年以降造営の宗教的構想に基づき、三ツ鳥居・八大龍王神池・諸尊を一堂に配置した現代新造景観。",
  },
  {
    spotIds: ["spot-entity-20c6c6a47c1356d70583"],
    exactSpotNames: ["筑紫神社"],
    kind: "quiet_living_tradition",
    summary: "古代峠祭祀と粥占の記憶を保ち、観光地化しすぎない在地の鎮守として持続している（※観光動線の比較観察は今後拡充対象）。",
  },
  {
    spotIds: ["spot-geocode-888466064767"],
    exactSpotNames: ["萩"],
    kind: "quiet_living_tradition",
    summary: "世界遺産群を含みつつも観光資源を派手に演出せず、町の中に近世〜幕末の時間がそのまま残る現在相。",
  },
  {
    spotIds: ["spot-geocode-4c04e938d38a"],
    exactSpotNames: ["長門湯本"],
    kind: "urban_regeneration_experiment",
    summary: "意図的にデザイン再生された中心部と、周辺に残る廃業ホテルが併存する「再生途上の温泉街」の実験空間。",
  },
  {
    spotIds: ["spot-import-825b963f"],
    exactSpotNames: ["白神社"],
    kind: "urban_regeneration_experiment",
    summary: "かつての海中岩礁が近代広島の市街地開発の下に埋め込まれ、ビルの谷間に露頭として偶然発見される都市埋没相。",
  },
  {
    spotIds: ["spot-import-cb883a9c"],
    exactSpotNames: ["福山城"],
    kind: "urban_regeneration_experiment",
    summary: "近世城郭遺構の上で映像・デジタル展示・体験型コンテンツ設計を前面に出す現代的再編拠点。",
  },
  {
    spotIds: ["spot-import-726e7d67"],
    exactSpotNames: ["原爆ドーム"],
    kind: "tourism_world_heritage",
    summary: "1945年の戦争記憶・物証の上に国際的な多数の観光客と平和記念の制度的意味付けが重なる現代世界遺産表層。",
  },
  {
    spotIds: ["spot-geocode-54fce6a9b371"],
    exactSpotNames: ["唐戸市場"],
    kind: "tourism_world_heritage",
    summary: "国内外の観光客が密集して寿司を選ぶ、現代的な食の観光消費そのものが立ち現れる海辺市場拠点。",
  },
  {
    exactSpotNames: ["高祖神社"],
    kind: "quiet_living_tradition",
    summary: "高祖山を背負い観光客がほぼいない、静かで厳かな山裾の古社空間。",
  },
  {
    exactSpotNames: ["細石神社"],
    kind: "quiet_living_tradition",
    summary: "観光演出を抑え、自然物や土地の積層を感じさせる伊都国領域の静謐な在地の社。",
  },
  {
    exactSpotNames: ["大己貴神社"],
    kind: "quiet_living_tradition",
    summary: "観光地化されておらず、神体山遥拝所と延喜式内社の雰囲気を静かに保つ朝倉の古社。",
  },
  {
    exactSpotNames: ["弥山山頂"],
    kind: "tourism_world_heritage",
    summary: "ロープウェーから寺院・展望へ続く宮島の主要観光動線が集中する山頂拠点。",
  },
];

export type SurfaceContrastObservationDensity = "rich" | "partial" | "structural";

export type SurfaceContrastPair = {
  id: string;
  title: string;
  axisLabel: string;
  leftSpotName: string;
  rightSpotName: string;
  leftKind: SurfaceHorizonKind;
  rightKind: SurfaceHorizonKind;
  observationDensity: SurfaceContrastObservationDensity;
  contrastSummary: string;
  caveatNote: string;
};

/**
 * 地域・島・歴史系譜を横断して「現在の立ち現れ方（表層動態）」を比較する対比ペア辞書
 */
export const SURFACE_CONTRAST_PAIRS: readonly SurfaceContrastPair[] = [
  {
    id: "contrast-miyajima-itsukushima-vs-oyama",
    title: "厳島神社 ⇄ 御山神社（同一島内の動線分岐）",
    axisLabel: "世界的観光表層 vs 奥宮の静謐",
    leftSpotName: "厳島神社",
    rightSpotName: "御山神社",
    leftKind: "tourism_world_heritage",
    rightKind: "quiet_living_tradition",
    observationDensity: "rich",
    contrastSummary:
      "同一の「宗像三女神」を祀り同じ宮島に属しながら、海辺の厳島神社は満潮の建築美と大量の観光客・長い行列が前面化する一方、奥宮である御山神社はロープウェー山頂動線から外れ巨岩と森の静寂を保っている。",
    caveatNote:
      "両地点とも10件前後の現地観察 Claim に裏付けられた最もコントラストの明瞭な比較ペアです。",
  },
  {
    id: "contrast-yamaguchi-hagi-vs-nagatoyumoto",
    title: "萩 ⇄ 長門湯本（温存の町 vs 再生実験の町）",
    axisLabel: "過去が残る町 vs 意図的デザイン再生",
    leftSpotName: "萩",
    rightSpotName: "長門湯本",
    leftKind: "quiet_living_tradition",
    rightKind: "urban_regeneration_experiment",
    observationDensity: "rich",
    contrastSummary:
      "萩は明治日本の産業革命遺産を含みながらも派手な観光演出を抑えて生活の中に歴史を残すのに対し、長門湯本は星野リゾート等が関わった現代的デザイン中心部と周辺の廃業ホテルが併存する「再生実験の途上」にある。",
    caveatNote:
      "山口3日間フィールドノートに基づく直接対比であり、同じ県内近接エリアで現在相の設計差が鮮明に現れています。",
  },
  {
    id: "contrast-chikushi-vs-homan-shinguji",
    title: "筑紫神社 ⇄ 宝満神宮寺（累積継承 vs 現代新造構想）",
    axisLabel: "在地鎮守の持続 vs 平成期の構想先行配置",
    leftSpotName: "筑紫神社",
    rightSpotName: "宝満神宮寺・根本山 宝満堂",
    leftKind: "quiet_living_tradition",
    rightKind: "conception_modern_creation",
    observationDensity: "structural",
    contrastSummary:
      "筑紫神社が延喜式内社・峠の荒ぶる神伝承から現在まで連続して在地の鎮守であり続けるのに対し、宝満神宮寺は1994年以降に現代の宗教的構想に基づき三ツ鳥居・八大龍王神池・諸尊を新規配置した現代新造景観である。",
    caveatNote:
      "※ 観光客動態の現地比較データがまだ薄いため、主に景観形成モデル（accumulated vs conception_driven）の対比として提示しています。",
  },
  {
    id: "contrast-usa-jingu-vs-omoto",
    title: "宇佐神宮 ⇄ 御許山・大元神社（整備大社 vs 山岳禁足地）",
    axisLabel: "整備された大規模拠点 vs 山そのものへの参入",
    leftSpotName: "宇佐神宮",
    rightSpotName: "御許山・大元神社",
    leftKind: "tourism_world_heritage",
    rightKind: "quiet_living_tradition",
    observationDensity: "partial",
    contrastSummary:
      "八幡総本宮として広大によく整備された宇佐神宮の現代景観と、宇佐神宮の奥宮（山宮）にあたり急峻な登山を経て立入禁止の三つの磐座へ向き合う御許山・大元神社は、同一信仰圏内で表層の体験質が大きく異なる。",
    caveatNote:
      "※ 現地観察 Claim は各1件とまだ簡潔な記録段階のため、今後の再訪観察で拡充余地があります。",
  },
  {
    id: "contrast-urban-bingo-aki-shirakami-vs-fukuyama",
    title: "白神社 ⇄ 福山城（都市埋没露頭 vs デジタル展示再編）",
    axisLabel: "ビルの谷間の偶然露頭 vs 体験設計された城郭",
    leftSpotName: "白神社",
    rightSpotName: "福山城",
    leftKind: "urban_regeneration_experiment",
    rightKind: "urban_regeneration_experiment",
    observationDensity: "partial",
    contrastSummary:
      "同じ「都市再編・現在相」でも、白神社はかつての海中岩礁が現代広島の市街地ビル群に埋もれて偶然の露頭として立ち現れるのに対し、福山城は城郭史跡の上で映像・デジタル展示などの体験設計を前面化している。",
    caveatNote:
      "同じ象限内部でも「無意図の埋没露頭」と「意図的な現代体験設計」で質的に異なる二相が存在することを示します。",
  },
  {
    id: "contrast-genbaku-vs-karato",
    title: "原爆ドーム ⇄ 唐戸市場（記憶保存表層 vs 現代観光消費）",
    axisLabel: "20世紀記憶の世界遺産 vs 食の観光消費市場",
    leftSpotName: "原爆ドーム",
    rightSpotName: "唐戸市場",
    leftKind: "tourism_world_heritage",
    rightKind: "tourism_world_heritage",
    observationDensity: "rich",
    contrastSummary:
      "どちらも国内外の観光客が密集する現在相でありながら、原爆ドームは1945年の出来事・物証と市民運動が重なる「歴史記憶の世界遺産表層」であるのに対し、唐戸市場は寿司を選ぶ観光客の光景そのものが主役の「純粋観光消費空間」である。",
    caveatNote:
      "STRATUM（L1〜L5）の枠外や近代層において、同系統の人流・国際観光表層でも歴史的厚みの質が大きく異なります。",
  },
];
