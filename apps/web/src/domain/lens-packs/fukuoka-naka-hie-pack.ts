import { LensKnowledgePackSchema } from "./schema";

/**
 * 那珂・比恵地域と東光寺剣塚古墳 ― 古代福岡平野の海上交通・地域首長・王権による再編 ―
 *
 * 出典：ResoWorld 考察記録『那珂・比恵地域と東光寺剣塚古墳 ― 古代福岡平野の海上交通・地域首長・王権による再編 ―』（2026-12-04）
 * 核心仮説：
 * - 博多湾岸（海上交通）と春日・須玖・筑紫平野（内陸生産・地域勢力）を結ぶ那珂・比恵台地の政治・経済的結節構造
 * - 弥生集積（比恵・那珂）→ 出現期首長墓（那珂八幡古墳）→ 6世紀磐井の乱後の再編（東光寺剣塚古墳）→ 王権拠点転換（比恵倉庫群・那津官家仮説）
 *
 * 史料批判・留保事項（断言の回避）：
 * 1. 那珂八幡古墳の三角縁神獣鏡を卑弥呼からの下賜と断定することはできない。
 * 2. 那珂八幡古墳（3〜4世紀）と東光寺剣塚古墳（6世紀）を直接同じ勢力の系譜と見ることはできない。
 * 3. 東光寺剣塚古墳の被葬者が誰か、磐井とどのような関係だったかは未確定である。
 * 4. 比恵遺跡の倉庫群を那津官家そのものと断定することはできない。
 * 5. 那珂八幡古墳の被葬者を「まつろわぬもの」の系譜に直接分類する根拠はなく、広域ネットワークへの接続・再編として捉えるべきである。
 */
export const fukuokaNakaHiePack = LensKnowledgePackSchema.parse({
  schemaVersion: "0.1.0",
  id: "fukuoka-naka-hie-network",
  version: "0.1.0",
  label: "那珂・比恵地域と東光寺剣塚古墳 ― 福岡平野の海陸結節と王権再編",
  description:
    "博多湾岸の海上交通と春日・須玖・筑紫平野の内陸勢力を結んだ那珂・比恵台地について、弥生集落・青銅器生産、那珂八幡古墳（3〜4世紀）、東光寺剣塚古墳（6世紀）、比恵倉庫群・那津官家仮説（6〜7世紀）への通史的再編を検証する。",
  packCategory: "regional-pack",
  status: "active",
  releasedAt: "2026-12-04",
  sources: [
    {
      id: "fukuoka-city-naka-hachiman",
      kind: "modern-reference",
      sourceCategory: "D",
      title: "那珂八幡古墳｜福岡市埋蔵文化財調査報告書第141集・福岡市の文化財",
      publisher: "福岡市教育委員会",
      url: "https://sitereports.nabunken.go.jp/17159",
      locator: "福岡市博多区那珂1丁目44・全長約75m以上（推定約86m）・撥形前方後円墳・三角縁五神四獣鏡出土",
      reviewStatus: "reviewed",
      note: "【考古物証】弥生銅戈鋳型および古墳出現期の前方後円墳・三角縁神獣鏡・朱を伴う割竹形木棺が確認される。",
    },
    {
      id: "fukuoka-city-tsurugizuka",
      kind: "modern-reference",
      sourceCategory: "D",
      title: "東光寺剣塚古墳｜福岡市の文化財・福岡市埋蔵文化財センター解説",
      publisher: "福岡市経済観光文化局文化財活用部",
      url: "https://bunkazai.city.fukuoka.lg.jp/cultural_properties/detail/73/",
      locator: "福岡市博多区竹下3丁目1-1・6世紀中頃・墳長約75m・三重周溝・複室横穴式石室（阿蘇石製石屋形）・周溝より石人破片出土",
      reviewStatus: "reviewed",
      note: "【考古物証】磐井の乱直後の6世紀前半〜中頃に造営された福岡平野大型前方後円墳。石人破片により筑後石人文化との関連が注目されるが被葬者は未確定。",
    },
    {
      id: "fukuoka-city-hie-naka",
      kind: "modern-reference",
      sourceCategory: "D",
      title: "比恵遺跡群・那珂遺跡群『比恵29』『那珂11』および福岡市博物館「比恵・那珂モノがたり」「『日本書紀』の時代の筑紫」",
      publisher: "福岡市教育委員会・福岡市博物館",
      url: "https://museum.city.fukuoka.jp/sp/exhibition/555/",
      locator: "比恵第8次・第72次調査（柵状遺構2・総柱高床倉庫10棟）・那珂第37次調査（二重環濠）",
      reviewStatus: "reviewed",
      note: "【考古物証】比恵・那珂は標高5〜11mの洪積台地上に連なる一体の複合遺跡群。6〜7世紀の大型倉庫群と三重柵列が那津官家関連施設として推定される（断定は留保）。",
    },
    {
      id: "nihonshoki-senka-keitai",
      kind: "classical-text",
      sourceCategory: "A",
      compilationEra: "720年（奈良時代）",
      title: "日本書紀（巻第十七 継体紀・巻第十八 宣化紀）",
      publisher: "岩波文庫",
      locator: "継体22年12月条（筑紫君葛子の糟屋屯倉献上）、宣化元年5月条（那津之口の官家修造記事・536年）",
      reviewStatus: "reviewed",
      note: "【古代基礎史料】磐井の乱後の528年糟屋屯倉献上および536年那津官家設置の文献記事。",
    },
    {
      id: "research-naka-hie-2026",
      kind: "research-publication",
      sourceCategory: "D",
      title: "那珂・比恵地域と東光寺剣塚古墳 ― 古代福岡平野の海上交通・地域首長・王権による再編 ―",
      publisher: "ResoWorld 考察記録（2026-12-04）",
      publishedAt: "2026-12-04",
      reviewStatus: "reviewed",
      note: "【作業仮説・考察】博多湾岸⇄那珂・比恵台地⇄春日・筑紫平野の3段結節モデル、4つの調査課題、および5つの慎重な史料留保を整理。",
    },
  ],
  viewpoints: [
    {
      id: "naka-hie-yayoi-hub",
      kind: "analytical",
      label: "弥生・奴国の海陸結節と内陸集積（比恵・那珂・板付・須玖）",
      description:
        "海岸そのものではなく洪積台地上の那珂・比恵で、交易・生産・集積・管理が接続された構造を検証する。",
    },
    {
      id: "naka-hachiman-early-kofun",
      kind: "analytical",
      label: "3〜4世紀出現期古墳と広域ネットワーク（那珂八幡古墳）",
      description:
        "那珂八幡古墳の出現を「まつろわぬもの」への単純分類ではなく、弥生首長層が広域ネットワークに接続し独自権力を形成した過程として検証する。",
    },
    {
      id: "tsurugizuka-iwai-reorg",
      kind: "analytical",
      label: "6世紀磐井の乱後の再編と石人文化（東光寺剣塚古墳）",
      description:
        "那珂八幡古墳との150〜200年の空白を踏まえつつ、三重周溝と石人破片を持つ東光寺剣塚古墳を磐井の乱後の福岡平野首長再編の中で位置づける。",
    },
    {
      id: "hie-nanotsu-reorganization",
      kind: "analytical",
      label: "6〜7世紀王権拠点転換（比恵倉庫群・那津官家仮説）",
      description:
        "比恵遺跡の大型倉庫群・三重柵列が、既存の交通・集積機能を利用して王権拠点へ転換・再編された可能性を検証する。",
    },
  ],
  entities: [
    // --- 既訪アンカー地点（7地点: primarySpotId による決定論的バインド） ---
    {
      id: "place-sugu-okamoto",
      kind: "place",
      label: "須玖岡本遺跡群（春日・奴国王墓と青銅器工房）",
      aliases: ["須玖岡本遺跡群", "須玖岡本遺跡", "奴国の丘歴史資料館"],
      description:
        "福岡県春日市。弥生中期の奴国王墓（前漢鏡30面超）と青銅器鋳造工房群を擁する内陸台地拠点。那珂・比恵地域との政治的・経済的中枢の役割分担が調査課題。",
      coordinates: { latitude: 33.537733, longitude: 130.449405 },
      primarySpotId: "spot-entity-4719c69900eeecde2958",
    },
    {
      id: "place-itazuke-ruins",
      kind: "place",
      label: "板付遺跡（御笠川沿いの初期水田環濠集落）",
      aliases: ["板付遺跡弥生館", "板付遺跡"],
      description:
        "福岡市博多区。縄文晩期〜弥生前期の初期水田稲作・環濠集落。那珂・比恵台地の南東側に連なり、御笠川流域の内陸生産・交通圏を構成する。",
      coordinates: { latitude: 33.565445, longitude: 130.451004 },
      primarySpotId: "spot-itatuke-ruins",
    },
    {
      id: "place-hakata-sumiyoshi",
      kind: "place",
      label: "筑前国一宮 住吉神社（旧那珂川河口・冷泉津）",
      aliases: ["筑前国一宮 住吉神社", "博多住吉神社", "住吉神社"],
      description:
        "福岡市博多区住吉。古代の那珂川河口・入海（冷泉津・那津）に臨む海浜聖地。那珂・比恵台地のすぐ北側の海上交通・船着き場側を押さえる要衝。",
      coordinates: { latitude: 33.5861, longitude: 130.4142 },
      primarySpotId: "spot-sumiyoshi-hakata",
    },
    {
      id: "place-fukuoka-city-museum",
      kind: "place",
      label: "福岡市博物館（比恵・那珂・那津官家展示資料）",
      aliases: ["福岡市博物館"],
      description:
        "福岡市早良区。「漢委奴国王」金印と並び、比恵・那珂遺跡群・那津官家・東光寺剣塚古墳周辺の時代背景を総覧できる展示拠点。",
      coordinates: { latitude: 33.5897, longitude: 130.3531 },
      primarySpotId: "spot-fukuoka-city-museum",
    },
    {
      id: "place-iwatoyama-kofun",
      kind: "place",
      label: "岩戸山古墳（筑紫君磐井の墓・石人文化基準点）",
      aliases: ["岩戸山古墳", "八女岩戸山古墳"],
      description:
        "福岡県八女市。6世紀前半、527年磐井の乱の中心・筑紫君磐井の墓に比定。東光寺剣塚古墳周溝出土の石人破片と比較すべき筑後石人文化の本拠。",
      coordinates: { latitude: 33.229848, longitude: 130.552722 },
      primarySpotId: "spot-iwatoyama-kofun",
    },
    {
      id: "place-sekijinsan-kofun",
      kind: "place",
      label: "石人山古墳（武装石人文化の先駆）",
      aliases: ["石人山古墳", "広川石人山古墳"],
      description:
        "福岡県八女郡広川町。磐井前代の筑後有力首長墓で武装石人・横穴式石室を備える。福岡平野の東光寺剣塚古墳における石人受容を測る基準資料。",
      coordinates: { latitude: 33.237224, longitude: 130.517441 },
      primarySpotId: "spot-sekijinsan-kofun",
    },
    {
      id: "place-zenichida-kofun",
      kind: "place",
      label: "善一田古墳群（大野城・6世紀福岡平野近郊首長墓）",
      aliases: ["善一田古墳群", "善一田古墳公園", "大野城 善一田古墳群"],
      description:
        "福岡県大野城市乙金。乙金山麓に展開し、牛頸須恵器窯跡群とも連動しつつ鉄鋏・新羅土器が出土した6世紀後半の首長墓群。東光寺剣塚古墳と同じ福岡平野〜大宰府前夜期の首長層再編を示す。",
      coordinates: { latitude: 33.551833, longitude: 130.496457 },
      primarySpotId: "spot-zenichida-kofun-cluster",
    },

    // --- 未訪問・探索候補（Frontier Suggestions: 5地点） ---
    {
      id: "place-naka-hachiman-kofun",
      kind: "place",
      label: "那珂八幡古墳（3世紀末〜4世紀・三角縁神獣鏡出土）",
      aliases: ["那珂八幡古墳", "那珂八幡宮"],
      description:
        "福岡市博多区那珂1丁目44（福岡市指定史跡）。御笠川と那珂川に挟まれた当時の半島状丘陵上の撥形前方後円墳（全長約75m以上／推定約86m）。三角縁五神四獣鏡（椿井大塚山・湯迫車塚と同笵）が出土。※卑弥呼からの下賜とは断定不可、また剣塚古墳との直接系譜も未証明。",
      coordinates: { latitude: 33.57083, longitude: 130.43583 },
    },
    {
      id: "place-tokoji-tsurugizuka-kofun",
      kind: "place",
      label: "東光寺剣塚古墳（6世紀三重周溝・石人破片）",
      aliases: ["東光寺剣塚古墳", "剣塚古墳", "観音山古墳"],
      description:
        "福岡市博多区竹下3丁目（那珂遺跡群内）。6世紀前半〜中頃、墳長約75m・三重周溝（総長約126m）・複室横穴式石室（阿蘇石製石屋形）。周溝から石人破片が出土し磐井の乱後再編との関係が注目されるが被葬者は未確定（※令和6年現在、見学中止中）。",
      coordinates: { latitude: 33.573568, longitude: 130.432594 },
    },
    {
      id: "place-hie-warehouse-site",
      kind: "place",
      label: "比恵遺跡（6〜7世紀大型倉庫群・三重柵列／那津官家候補）",
      aliases: ["比恵遺跡", "比恵遺跡群", "比恵大型倉庫群"],
      description:
        "福岡市博多区博多駅南5丁目（国史跡）。標高5〜7mの台地上に10棟の総柱高床倉庫と柵状遺構（6世紀後半〜7世紀後半）が計画配置され、536年設置伝承の那津官家関連施設と推定される（※那津官家そのものとは断定不可）。",
      coordinates: { latitude: 33.577806, longitude: 130.426306 },
    },
    {
      id: "place-naka-moated-site",
      kind: "place",
      label: "那珂遺跡（縄文晩期〜弥生二重環濠・青銅器生産）",
      aliases: ["那珂遺跡", "那珂遺跡群", "比恵・那珂遺跡群"],
      description:
        "福岡市博多区那珂6丁目（福岡市指定史跡）。比恵遺跡群と一体の南北約2km台地遺跡群を構成し、最古級二重環濠や銅戈鋳型・土器交流資料を出土。海岸から少し内陸の台地で集積・生産・交通接続を担った核。",
      coordinates: { latitude: 33.565639, longitude: 130.435806 },
    },
    {
      id: "place-ae-kanga-site",
      kind: "place",
      label: "阿恵官衙遺跡（糟屋屯倉比定地）",
      aliases: ["阿恵官衙遺跡", "阿恵遺跡", "糟屋屯倉比定地"],
      description:
        "福岡県糟屋郡粕屋町。528年（継体22年）に筑紫君葛子が死罪を免れるため献上したと『日本書紀』に記される糟屋屯倉の最有力比定地。比恵遺跡（那津官家候補）と並ぶ磐井の乱後の博多湾周辺王権拠点。",
      coordinates: { latitude: 33.6067, longitude: 130.4721 },
    },

    // --- 非地点エンティティ（概念・勢力・人物：Plan A 厳守＝座標・primarySpotId を持たない） ---
    {
      id: "concept-naka-hie-sea-inland-hinge",
      kind: "concept",
      label: "台地結節点モデル（博多湾岸⇄那珂・比恵⇄内陸平野）",
      aliases: ["那珂・比恵結節モデル", "海と内陸の結節点"],
      description:
        "【作業仮説】海岸そのものではなく、沖積低地の洪水を避けつつ那珂川・御笠川水運と博多湾にアクセスできる微高地（標高5〜11m）に集積・管理・政治統率の中枢が形成されたという空間構造モデル。※古代海岸線は時代ごとに変化するため単純復元は不可。",
    },
    {
      id: "polity-nakoku-fukuoka-plain",
      kind: "polity",
      label: "奴国と弥生福岡平野地域勢力",
      aliases: ["奴国", "福岡平野弥生勢力"],
      description:
        "春日・須玖（王墓・工房）、板付（農耕環濠）、那珂・比恵（集積・生産・対外交流）を含む福岡平野の弥生社会基盤。政治的中心と流通・生産機能の分担が課題。",
    },
    {
      id: "concept-naka-hachiman-early-network",
      kind: "concept",
      label: "出現期首長墓と広域ネットワーク接続（3〜4世紀）",
      aliases: ["那珂八幡段階", "出現期前方後円墳ネットワーク"],
      description:
        "弥生勢力から古墳時代首長制への移行期。那珂八幡古墳を「まつろわぬもの」へ直接分類する根拠はなく、九州的前方後円墳特徴と三角縁神獣鏡（畿内含む広域網・卑弥呼下賜断定不可）を併せ持つ地域首長成立と捉える。",
    },
    {
      id: "concept-tsurugizuka-post-iwai-reorg",
      kind: "concept",
      label: "磐井の乱後の福岡平野首長層再編（6世紀）",
      aliases: ["剣塚古墳段階", "福岡平野首長層再編"],
      description:
        "527年磐井の乱を単なる反乱鎮圧ではなく、既存地域ネットワークの王権による再編と捉える視点。東光寺剣塚古墳（三重周溝・石人破片・被葬者未確定）はその再編構造を考える鍵だが、那珂八幡古墳と直接同一系譜に見ることはできない。",
    },
    {
      id: "polity-nanotsu-miyake",
      kind: "polity",
      label: "那津官家（536年）と既存拠点の王権転換仮説",
      aliases: ["那津官家", "那津之口官家"],
      description:
        "『日本書紀』宣化元年（536）設置伝承の那津官家。王権が白紙の土地に新設するより、既に交通・集積機能を持っていた那珂・比恵の基盤を利用した合理的転換仮説（※比恵倉庫群＝那津官家と断定は不可）。",
    },
    {
      id: "person-tsukushi-no-iwai",
      kind: "person",
      label: "筑紫君磐井（筑後石人文化・527年磐井の乱）",
      aliases: ["筑紫君磐井", "磐井"],
      description:
        "6世紀前半の北部九州最大級首長。東光寺剣塚古墳の周溝から出土した石人破片が、磐井の岩戸山古墳に代表される筑後石人文化との比較材料になる。",
    },
    {
      id: "person-tsukushi-kuzuko",
      kind: "person",
      label: "筑紫君葛子（528年糟屋屯倉献上）",
      aliases: ["筑紫君葛子", "葛子"],
      description:
        "磐井の子。『日本書紀』継体22年条に糟屋屯倉（阿恵官衙遺跡比定地）を献上し死罪を免れたと記され、乱後の博多湾周辺再編と連動する。",
    },
  ],
  assertions: [
    // --- ① 弥生・奴国の海陸結節と内陸集積 ---
    {
      id: "nh-001",
      subjectId: "polity-nakoku-fukuoka-plain",
      predicate: "anchored_hub_at",
      objectId: "concept-naka-hie-sea-inland-hinge",
      relationFamily: "historical-context",
      nature: "scholarly-hypothesis",
      viewpointIds: ["naka-hie-yayoi-hub"],
      sourceIds: ["fukuoka-city-hie-naka", "research-naka-hie-2026"],
      historicalTime: { kind: "calendar", label: "弥生時代〜古墳時代", startYear: -100, endYear: 600, approximate: true },
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "C",
      confidence: "high",
      reviewStatus: "reviewed",
      alternativeExplanation:
        "古代の海岸線や御笠川・那珂川の水運経路は時代によって大きく変化しているため、現在の市街地地図から単純に復元してはならず、時代別地層復元と照合する必要がある。",
      note: "【作業仮説】海岸そのものではなく、洪水・湿地を避けつつ海運・河川・内陸（春日・筑紫平野）を見渡せる少し内陸の微高地に政治・経済結節点が形成された可能性。",
    },
    {
      id: "nh-002",
      subjectId: "place-naka-moated-site",
      predicate: "forms_continuous_plateau_complex_with",
      objectId: "place-hie-warehouse-site",
      relationFamily: "association",
      nature: "reviewed-reference",
      viewpointIds: ["naka-hie-yayoi-hub"],
      sourceIds: ["fukuoka-city-hie-naka"],
      historicalTime: { kind: "calendar", label: "縄文晩期〜古代", startYear: -400, endYear: 700, approximate: true },
      evidenceBasis: "modern-documentation",
      certaintyTier: "A",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "【考古物証】行政名は那珂遺跡群・比恵遺跡群に分かれるが、那珂川と御笠川に挟まれた標高5〜11m台地上で南北約2kmに連なる一体の複合遺跡群であり、青銅器生産や朝鮮半島・列島各地との交流土器が確認される。",
    },
    {
      id: "nh-003",
      subjectId: "place-sugu-okamoto",
      predicate: "linked_in_nakoku_network_with",
      objectId: "place-naka-moated-site",
      relationFamily: "association",
      nature: "scholarly-hypothesis",
      viewpointIds: ["naka-hie-yayoi-hub"],
      sourceIds: ["fukuoka-city-hie-naka", "research-naka-hie-2026"],
      historicalTime: { kind: "calendar", label: "弥生時代中期〜後期", startYear: -100, endYear: 250, approximate: true },
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "C",
      confidence: "medium",
      reviewStatus: "reviewed",
      note: "【今後の調査課題】春日・須玖の王墓・工房群と、那珂・比恵の集落・交易・集積拠点のどちらが奴国の政治・経済中心か、両者の機能分担を継続検証する。",
    },
    {
      id: "nh-004",
      subjectId: "place-itazuke-ruins",
      predicate: "connects_alluvial_basin_to",
      objectId: "concept-naka-hie-sea-inland-hinge",
      relationFamily: "historical-context",
      nature: "reviewed-reference",
      viewpointIds: ["naka-hie-yayoi-hub"],
      sourceIds: ["fukuoka-city-hie-naka", "research-naka-hie-2026"],
      evidenceBasis: "modern-documentation",
      certaintyTier: "B",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "板付遺跡は御笠川・那珂川周辺の初期水田農耕・環濠拠点であり、那珂・比恵台地の水運・集積機能と内陸平野を結ぶ位置関係にある。",
    },

    // --- ② 3〜4世紀出現期古墳と広域ネットワーク（那珂八幡古墳） ---
    {
      id: "nh-005",
      subjectId: "place-naka-hachiman-kofun",
      predicate: "demonstrates_early_kofun_tie_in",
      objectId: "concept-naka-hachiman-early-network",
      relationFamily: "historical-context",
      nature: "reviewed-reference",
      viewpointIds: ["naka-hachiman-early-kofun"],
      sourceIds: ["fukuoka-city-naka-hachiman", "research-naka-hie-2026"],
      historicalTime: { kind: "calendar", label: "3世紀末〜4世紀頃", startYear: 270, endYear: 350, approximate: true },
      evidenceBasis: "modern-documentation",
      certaintyTier: "A",
      confidence: "high",
      reviewStatus: "reviewed",
      alternativeExplanation:
        "①出土した三角縁神獣鏡（椿井大塚山・湯迫車塚と同笵）は畿内を含む広域ネットワークとの接続を示す材料だが、卑弥呼から下賜された鏡と断定することはできない。②那珂八幡古墳の被葬者を「まつろわぬもの」の系譜に直接分類する根拠はなく、広域王権ネットワークへの接続・首長成立として捉えるべきである。",
      note: "【考古物証と解釈留保】全長約75m以上（推定約86m）の出現期前方後円墳。北部九州の古墳出現期の特徴を保ちつつ三角縁神獣鏡・玉類を副葬した地域首長の墓。",
    },
    {
      id: "nh-006",
      subjectId: "concept-naka-hachiman-early-network",
      predicate: "emerged_from_plateau_hinge_of",
      objectId: "concept-naka-hie-sea-inland-hinge",
      relationFamily: "succession",
      nature: "scholarly-hypothesis",
      viewpointIds: ["naka-hachiman-early-kofun"],
      sourceIds: ["fukuoka-city-naka-hachiman", "research-naka-hie-2026"],
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "C",
      confidence: "medium",
      reviewStatus: "reviewed",
      note: "弥生時代の地域勢力（奴国圏）から古墳時代の首長制へと移行する際、当時の入り江に半島状に突き出した那珂・比恵の要衝性が引き継がれたと考えられる。",
    },
    {
      id: "nh-007",
      subjectId: "place-naka-hachiman-kofun",
      predicate: "succeeds_regional_chieftain_center_after",
      objectId: "place-sugu-okamoto",
      relationFamily: "succession",
      nature: "scholarly-hypothesis",
      viewpointIds: ["naka-hachiman-early-kofun", "naka-hie-yayoi-hub"],
      sourceIds: ["fukuoka-city-naka-hachiman", "research-naka-hie-2026"],
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "C",
      confidence: "medium",
      reviewStatus: "reviewed",
      note: "春日丘陵の弥生王墓段階（須玖岡本）から、古墳出現期の中央台地（那珂八幡古墳）への首長権力と拠点配置の推移比較。",
    },

    // --- ③ 6世紀磐井の乱後の再編と石人文化（東光寺剣塚古墳） ---
    {
      id: "nh-008",
      subjectId: "place-tokoji-tsurugizuka-kofun",
      predicate: "represents_post_iwai_phase_in",
      objectId: "concept-tsurugizuka-post-iwai-reorg",
      relationFamily: "historical-context",
      nature: "reviewed-reference",
      viewpointIds: ["tsurugizuka-iwai-reorg"],
      sourceIds: ["fukuoka-city-tsurugizuka", "research-naka-hie-2026"],
      historicalTime: { kind: "calendar", label: "6世紀前半〜中頃（550年前後）", startYear: 530, endYear: 560, approximate: true },
      evidenceBasis: "modern-documentation",
      certaintyTier: "A",
      confidence: "high",
      reviewStatus: "reviewed",
      alternativeExplanation:
        "剣塚古墳の被葬者が具体的に誰だったのか（磐井の対立側首長か、独自の立場を持つ地域首長か、那津官家管掌首長か）、および磐井との具体的関係は未確定であり、単なる「敗者の墓」とも「王権役人」とも断定できない。",
      note: "【考古物証と解釈留保】墳長約75m・三重周溝・阿蘇石製石屋形を持つ複室横穴式石室。周溝から石人破片が出土し、福岡市埋蔵文化財センターも磐井の乱との関連がうかがわれる重要資料として紹介。",
    },
    {
      id: "nh-009",
      subjectId: "place-tokoji-tsurugizuka-kofun",
      predicate: "shares_sekijin_culture_with",
      objectId: "place-iwatoyama-kofun",
      relationFamily: "conceptual-comparison",
      nature: "reviewed-reference",
      viewpointIds: ["tsurugizuka-iwai-reorg"],
      sourceIds: ["fukuoka-city-tsurugizuka", "research-naka-hie-2026"],
      evidenceBasis: "modern-documentation",
      certaintyTier: "B",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "東光寺剣塚古墳の周溝出土石人破片と複室横穴式石室＋阿蘇石製石屋形は、筑後の岩戸山古墳に代表される石人・有明海文化圏とのつながりを考える最重要の手掛かり。",
    },
    {
      id: "nh-010",
      subjectId: "person-tsukushi-no-iwai",
      predicate: "preceded_sekijin_tradition_at",
      objectId: "place-sekijinsan-kofun",
      relationFamily: "historical-context",
      nature: "reviewed-reference",
      viewpointIds: ["tsurugizuka-iwai-reorg"],
      sourceIds: ["nihonshoki-senka-keitai", "research-naka-hie-2026"],
      evidenceBasis: "modern-documentation",
      certaintyTier: "B",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "八女・広川の石人山古墳〜岩戸山古墳へ連なる筑後の石人首長墓と、磐井の乱後の福岡平野大型古墳（剣塚古墳）を比較することで北部九州全体の政治再編が見えてくる。",
    },
    {
      id: "nh-011",
      subjectId: "place-tokoji-tsurugizuka-kofun",
      predicate: "separated_by_chronological_gap_from",
      objectId: "place-naka-hachiman-kofun",
      relationFamily: "conceptual-comparison",
      nature: "scholarly-hypothesis",
      viewpointIds: ["tsurugizuka-iwai-reorg", "naka-hachiman-early-kofun"],
      sourceIds: ["fukuoka-city-naka-hachiman", "fukuoka-city-tsurugizuka", "research-naka-hie-2026"],
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "B",
      confidence: "high",
      reviewStatus: "reviewed",
      alternativeExplanation:
        "那珂八幡古墳（3世紀末〜4世紀）と東光寺剣塚古墳（6世紀中頃）を直接同じ勢力の連続した系譜と見ることはできない。両者の間の約150〜200年間の首長墓空白を埋める古墳と交代過程の検証が今後の課題。",
      note: "【比較不変条件】直接系譜ではなく、同一台地上の異なる時代段階（出現期 vs 磐井の乱後）における首長勢力の変遷比較。",
    },
    {
      id: "nh-012",
      subjectId: "place-tokoji-tsurugizuka-kofun",
      predicate: "compares_6c_fukuoka_chiefs_with",
      objectId: "place-zenichida-kofun",
      relationFamily: "conceptual-comparison",
      nature: "scholarly-hypothesis",
      viewpointIds: ["tsurugizuka-iwai-reorg"],
      sourceIds: ["research-naka-hie-2026"],
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "C",
      confidence: "medium",
      reviewStatus: "reviewed",
      note: "福岡平野最後の大型前方後円墳・剣塚古墳と、牛頸窯業・鉄器鍛冶と結んだ6世紀後半の善一田古墳群の比較から、乱後の首長層再編のグラデーションを捉える。",
    },

    // --- ④ 6〜7世紀王権拠点転換（比恵遺跡と那津官家仮説） ---
    {
      id: "nh-013",
      subjectId: "place-hie-warehouse-site",
      predicate: "hypothesized_as_nanotsu_facility",
      objectId: "polity-nanotsu-miyake",
      relationFamily: "identification",
      nature: "scholarly-hypothesis",
      viewpointIds: ["hie-nanotsu-reorganization"],
      sourceIds: ["fukuoka-city-hie-naka", "nihonshoki-senka-keitai", "research-naka-hie-2026"],
      historicalTime: { kind: "calendar", label: "6世紀後半〜7世紀後半（宣化元年536年設置伝承以後）", startYear: 536, endYear: 680, approximate: true },
      evidenceBasis: "modern-documentation",
      certaintyTier: "C",
      confidence: "high",
      reviewStatus: "reviewed",
      alternativeExplanation:
        "比恵遺跡第8次・第72次調査の総柱高床倉庫10棟と三重（南北2列）の柵状遺構は通常の集落とは異なる公的施設を示唆するが、比恵の倉庫群を『日本書紀』の那津官家そのものと断定することはできない（倉庫群・柵列の厳密な年代精査および王権施設と地域首長施設の区別が今後の課題）。",
      note: "【史料・考古照合】官田・三宅田地名の残存や大型総柱倉庫群の計画配置から那津官家関連施設と推定される国史跡。",
    },
    {
      id: "nh-014",
      subjectId: "polity-nanotsu-miyake",
      predicate: "reorganized_regional_hinge_of",
      objectId: "concept-tsurugizuka-post-iwai-reorg",
      relationFamily: "historical-context",
      nature: "interpretive-model",
      viewpointIds: ["hie-nanotsu-reorganization", "tsurugizuka-iwai-reorg"],
      sourceIds: ["fukuoka-city-hie-naka", "nihonshoki-senka-keitai", "research-naka-hie-2026"],
      evidenceBasis: "scholarly-analysis",
      certaintyTier: "C",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "【核心仮説】王権が白紙の土地に一から施設を造るより、既に弥生以来の交通・交易・物資集積機能を持つ那珂・比恵基盤を利用・転換し、行政・軍事拠点（那津官家）へ再編した合理性。",
    },
    {
      id: "nh-015",
      subjectId: "person-tsukushi-kuzuko",
      predicate: "surrendered_kasuya_domain_at",
      objectId: "place-ae-kanga-site",
      relationFamily: "historical-context",
      nature: "source-statement",
      viewpointIds: ["hie-nanotsu-reorganization"],
      sourceIds: ["nihonshoki-senka-keitai", "research-naka-hie-2026"],
      historicalTime: { kind: "calendar", label: "528年（継体22年）", startYear: 528, endYear: 528, approximate: false },
      evidenceBasis: "reported-historical-record",
      certaintyTier: "B",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "【文献根拠】磐井の子・葛子が糟屋屯倉（阿恵官衙遺跡比定）を献上した継体紀記事と、536年那津官家修造記事の連続が、磐井の乱後の博多湾岸再編を裏づける。",
    },
    {
      id: "nh-016",
      subjectId: "place-hakata-sumiyoshi",
      predicate: "guarded_maritime_port_for",
      objectId: "polity-nanotsu-miyake",
      relationFamily: "association",
      nature: "reviewed-reference",
      viewpointIds: ["hie-nanotsu-reorganization", "naka-hie-yayoi-hub"],
      sourceIds: ["fukuoka-city-hie-naka", "research-naka-hie-2026"],
      evidenceBasis: "modern-documentation",
      certaintyTier: "B",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "那珂川河口（冷泉津）を扼する博多住吉神社（筑前国一宮・古代海岸線側）と、そのすぐ南東の内陸台地（比恵・那珂）が海港と倉庫・集積の両輪をなす空間配置。",
    },
    {
      id: "nh-017",
      subjectId: "place-fukuoka-city-museum",
      predicate: "exhibits_evidence_for",
      objectId: "place-hie-warehouse-site",
      relationFamily: "association",
      nature: "reviewed-reference",
      viewpointIds: ["hie-nanotsu-reorganization"],
      sourceIds: ["fukuoka-city-hie-naka"],
      evidenceBasis: "modern-documentation",
      certaintyTier: "A",
      confidence: "high",
      reviewStatus: "reviewed",
      note: "福岡市博物館（既訪）の常設・企画展示（「比恵・那珂モノがたり」「『日本書紀』の時代の筑紫」）を通じて出土遺物・倉庫群復元を現地確認できる。",
    },
  ],
  presets: [
    {
      id: "fukuoka-naka-hie-preset",
      label: "那珂・比恵地域の海陸結節と東光寺剣塚古墳（弥生〜6世紀再編）",
      lensType: "relationship",
      description:
        "博多湾岸⇄那珂・比恵台地⇄春日・須玖・筑紫平野を結ぶ福岡平野結節点について、弥生集積・那珂八幡古墳・東光寺剣塚古墳・比恵倉庫群（那津官家仮説）を4段階で比較検証する。",
      rootEntityIds: [
        "concept-naka-hie-sea-inland-hinge",
        "place-naka-moated-site",
        "place-naka-hachiman-kofun",
        "place-tokoji-tsurugizuka-kofun",
        "place-hie-warehouse-site",
        "place-sugu-okamoto",
        "place-hakata-sumiyoshi",
        "place-iwatoyama-kofun",
      ],
      relationFamilies: [
        "historical-context",
        "association",
        "succession",
        "conceptual-comparison",
        "identification",
      ],
      viewpointIds: [
        "naka-hie-yayoi-hub",
        "naka-hachiman-early-kofun",
        "tsurugizuka-iwai-reorg",
        "hie-nanotsu-reorganization",
      ],
      expansionDepth: 4,
      visibleEntityKinds: ["person", "polity", "concept", "place"],
      mapConnections: [
        {
          id: "matrix-naka-hie-yayoi-hub",
          label: "① 弥生・奴国の海陸結節と内陸集積（比恵・那珂×板付・須玖）",
          description:
            "沖積低地の洪水を避けつつ那珂川・御笠川水運と博多湾にアクセスできる洪積台地（那珂・比恵）が、春日・須玖の王墓・工房や板付の農耕環濠と連携した弥生結節モデル。",
          displayMode: "focus-only",
          epistemicRole: "evidence_cluster",
          anchorEntityId: "concept-naka-hie-sea-inland-hinge",
          contextEntityIds: ["polity-nakoku-fukuoka-plain"],
          placeEntityIds: [
            "place-naka-moated-site",
            "place-hie-warehouse-site",
            "place-itazuke-ruins",
            "place-sugu-okamoto",
          ],
          assertionIds: ["nh-001", "nh-002", "nh-003", "nh-004"],
          appearance: {
            color: "#10b981",
            legendLabel: "① 弥生・奴国台地結節",
          },
          explorationQuestions: {
            "place-naka-moated-site": {
              question:
                "那珂・比恵と春日・須玖の間で弥生奴国の政治・経済中心はどう分担され、博多湾の古代海岸線と御笠川・那珂川水運はどこまで台地直下へ届いていたか？",
              reason:
                "今後の調査課題②（那珂・比恵と春日・須玖の関係）および課題③（古代海岸線・水運・船着き場と内陸集積の接続）を現地地形と仮想海面（古地形+3m/+5m）で検証するため。",
            },
          },
        },
        {
          id: "matrix-naka-hachiman-emergence",
          label: "② 3〜4世紀出現期古墳と広域ネットワーク（那珂八幡古墳）",
          description:
            "弥生末〜古墳初頭の撥形前方後円墳・那珂八幡古墳。北部九州の地域的特徴を保ちつつ三角縁五神四獣鏡を副葬した首長墓を、単純な「まつろわぬもの」ではなく広域ネットワークへの接続として読み解く。",
          displayMode: "focus-only",
          epistemicRole: "evidence_cluster",
          anchorEntityId: "place-naka-hachiman-kofun",
          contextEntityIds: [
            "concept-naka-hachiman-early-network",
            "concept-naka-hie-sea-inland-hinge",
          ],
          placeEntityIds: [
            "place-naka-hachiman-kofun",
            "place-naka-moated-site",
            "place-sugu-okamoto",
          ],
          assertionIds: ["nh-005", "nh-006", "nh-007"],
          appearance: {
            color: "#8b5cf6",
            legendLabel: "② 3〜4c出現期古墳・那珂八幡",
          },
          explorationQuestions: {
            "place-naka-hachiman-kofun": {
              question:
                "那珂八幡古墳（3世紀末〜4世紀）から東光寺剣塚古墳（6世紀中頃）までの約150〜200年間の首長墓空白を埋める古墳や、地域首長の交代・系譜変化はどう確認できるか？",
              reason:
                "今後の調査課題①（那珂八幡〜剣塚の空白150〜200年の検証）を軸に、当時の入り江へ突き出た半島状独立丘陵の立地を現地観察するため（※卑弥呼下賜の断定や剣塚との直接系譜視は不可）。",
            },
          },
        },
        {
          id: "matrix-tsurugizuka-iwai-reorg",
          label: "③ 6世紀磐井の乱後再編と石人文化（東光寺剣塚×岩戸山・石人山）",
          description:
            "527年磐井の乱直後の福岡平野大型前方後円墳・東光寺剣塚古墳（三重周溝・石人破片）。筑後の岩戸山・石人山や大野城善一田古墳群と対比し、福岡平野首長層の再編を考える（※被葬者・磐井との関係は未確定）。",
          displayMode: "focus-only",
          epistemicRole: "evidence_cluster",
          anchorEntityId: "place-tokoji-tsurugizuka-kofun",
          contextEntityIds: [
            "concept-tsurugizuka-post-iwai-reorg",
            "person-tsukushi-no-iwai",
            "concept-naka-hachiman-early-network",
          ],
          placeEntityIds: [
            "place-tokoji-tsurugizuka-kofun",
            "place-naka-hachiman-kofun",
            "place-iwatoyama-kofun",
            "place-sekijinsan-kofun",
            "place-zenichida-kofun",
          ],
          assertionIds: ["nh-008", "nh-009", "nh-010", "nh-011", "nh-012"],
          appearance: {
            color: "#ec4899",
            legendLabel: "③ 6c磐井の乱後・東光寺剣塚",
          },
          explorationQuestions: {
            "place-tokoji-tsurugizuka-kofun": {
              question:
                "三重周溝から石人破片が出土した東光寺剣塚古墳（6世紀中頃）は、磐井と対立した側か独自首長か、磐井の乱後の福岡平野再編をどう物語るか？",
              reason:
                "築後石人文化（岩戸山・石人山）との接点と那珂八幡からの非連続を踏まえて被葬者の性格を検証するため（※被葬者未確定／令和6年現在アサヒビール博多工場敷地内の見学は中止中）。",
            },
          },
        },
        {
          id: "matrix-hie-nanotsu-miyake",
          label: "④ 6〜7世紀王権拠点転換（比恵倉庫群・那津官家仮説×博多住吉）",
          description:
            "比恵遺跡の大型総柱高床倉庫10棟と三重柵列。536年那津官家修造記事・528年糟屋屯倉献上・博多住吉の海港祭祀と結び、既存の交通・集積基盤が王権の行政・軍事拠点へ再編された構造を検証する（※那津官家断定は留保）。",
          displayMode: "focus-only",
          epistemicRole: "evidence_cluster",
          anchorEntityId: "place-hie-warehouse-site",
          contextEntityIds: [
            "polity-nanotsu-miyake",
            "person-tsukushi-kuzuko",
            "concept-tsurugizuka-post-iwai-reorg",
          ],
          placeEntityIds: [
            "place-hie-warehouse-site",
            "place-tokoji-tsurugizuka-kofun",
            "place-hakata-sumiyoshi",
            "place-ae-kanga-site",
            "place-fukuoka-city-museum",
          ],
          assertionIds: ["nh-013", "nh-014", "nh-015", "nh-016", "nh-017"],
          appearance: {
            color: "#f59e0b",
            legendLabel: "④ 比恵倉庫群・那津官家仮説",
          },
          explorationQuestions: {
            "place-hie-warehouse-site": {
              question:
                "比恵遺跡第8次・第72次調査の大型倉庫群10棟と柵列について、その正確な年代・王権の施設（那津官家）と地域首長施設の区別、および磐井の乱後の再編の考古学的根拠をどう読み解くか？",
              reason:
                "今後の調査課題④（那津官家と比恵遺跡の関係）に基づき、既存の台地拠点が王権拠点へ転換した過程を検証するため（※比恵＝那津官家そのものと断定しない）。",
            },
          },
        },
      ],
    },
  ],
});
