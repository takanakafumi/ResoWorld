import { z } from "zod";

/**
 * Ontology Lv.3: 複合聖域の階層関係（SanctuaryComplex / part_of モデル）
 *
 * 山頂上宮・中宮跡・山麓下宮、本宮・奥宮・御旅所・境内摂社・旧別当寺院・神籠石など、
 * 物理的に複数スポットへ分かれる単一の聖域群を `part_of`（構成要素）として明示宣言する。
 *
 * 設計不変条件:
 * - 地層判定の独立性（ADR-0030 基準5）は完全に維持し、親聖域の層数を従属スポットへ漏洩させない。
 * - 空間・UI 上では同一聖域群の兄弟スポットを O(1) 静的辞書から提示し、1クリックで往復できる。
 */
export const PrecinctRoleSchema = z.enum([
  "primary_precinct",
  "sub_precinct",
  "auxiliary_shrine",
  "ritual_site",
  "historic_monument",
]);

export type PrecinctRole = z.infer<typeof PrecinctRoleSchema>;

export const PRECINCT_ROLE_META: Readonly<
  Record<PrecinctRole, { id: PrecinctRole; label: string; shortBadge: string }>
> = {
  primary_precinct: { id: "primary_precinct", label: "主座・本宮", shortBadge: "主座" },
  sub_precinct: { id: "sub_precinct", label: "下宮・奥宮・別当区画", shortBadge: "主要区画" },
  auxiliary_shrine: { id: "auxiliary_shrine", label: "境内社・摂末社", shortBadge: "摂末社" },
  ritual_site: { id: "ritual_site", label: "斎場・磐座・霊泉遺構", shortBadge: "祭祀遺構" },
  historic_monument: { id: "historic_monument", label: "聖域圏遺構・史跡", shortBadge: "関連遺構" },
};

export const SanctuaryStanceSchema = z.enum([
  "primary_hub",
  "inner_core",
  "functional_shrine",
  "ritual_landmark",
  "historic_context",
]);

export type SanctuaryStance = z.infer<typeof SanctuaryStanceSchema>;

export const SANCTUARY_STANCE_META: Readonly<
  Record<SanctuaryStance, { id: SanctuaryStance; label: string; shortBadge: string }>
> = {
  primary_hub: { id: "primary_hub", label: "本宮・総合核", shortBadge: "本宮" },
  inner_core: { id: "inner_core", label: "奥宮・純化核", shortBadge: "奥宮核" },
  functional_shrine: { id: "functional_shrine", label: "分掌小宮・関連社寺", shortBadge: "小宮" },
  ritual_landmark: { id: "ritual_landmark", label: "祭祀遺構・霊場", shortBadge: "祭祀遺構" },
  historic_context: { id: "historic_context", label: "聖域圏史跡", shortBadge: "関連史跡" },
};

export const SanctuaryMemberSpecSchema = z.object({
  spotId: z.string().trim().min(1),
  role: PrecinctRoleSchema,
  stance: SanctuaryStanceSchema,
  roleLabel: z.string().trim().min(1),
  shortName: z.string().trim().min(1),
});

export type SanctuaryMemberSpec = z.infer<typeof SanctuaryMemberSpecSchema>;

export const SanctuaryComplexSchema = z
  .object({
    id: z.string().trim().regex(/^complex-[a-z0-9-]+$/),
    name: z.string().trim().min(1),
    region: z.string().trim().min(1),
    primarySpotId: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    members: z.array(SanctuaryMemberSpecSchema).min(2),
  })
  .superRefine((complex, ctx) => {
    const primaryMembers = complex.members.filter((m) => m.role === "primary_precinct");
    if (primaryMembers.length !== 1 || primaryMembers[0]?.spotId !== complex.primarySpotId) {
      ctx.addIssue({
        code: "custom",
        path: ["primarySpotId"],
        message: `Complex "${complex.id}" must have exactly one primary_precinct member matching primarySpotId`,
      });
    }
  });

export type SanctuaryComplex = z.infer<typeof SanctuaryComplexSchema>;

export const SANCTUARY_COMPLEXES: readonly SanctuaryComplex[] = [
  {
    id: "complex-homan-kamado",
    name: "宝満山・竈門神社 聖域群",
    region: "太宰府・宝満山",
    primarySpotId: "spot-kamado-jinja-jogu",
    summary: "山頂上宮を主座とし、中宮大講堂跡・修験僧坊跡・霊泉巨岩を経て山麓下宮へ連なる垂直山岳聖域。",
    members: [
      { spotId: "spot-kamado-jinja-jogu", role: "primary_precinct", stance: "primary_hub", roleLabel: "山頂上宮（主座）", shortName: "上宮（山頂）" },
      { spotId: "spot-homan-chugu-ato", role: "sub_precinct", stance: "functional_shrine", roleLabel: "中宮跡（大講堂跡）", shortName: "中宮跡" },
      { spotId: "spot-kamado-jinja-gegu", role: "sub_precinct", stance: "functional_shrine", roleLabel: "山麓下宮・大山寺跡", shortName: "下宮（山麓）" },
      { spotId: "spot-homan-bateiseki", role: "ritual_site", stance: "ritual_landmark", roleLabel: "八合目巨岩伝承", shortName: "馬蹄石" },
      { spotId: "spot-homan-kongobyoekutsu", role: "ritual_site", stance: "ritual_landmark", roleLabel: "岩窟祭祀遺構", shortName: "金剛兵衛窟" },
      { spotId: "spot-homan-akanoi", role: "ritual_site", stance: "ritual_landmark", roleLabel: "七合目霊泉", shortName: "閼伽の井" },
      { spotId: "spot-homan-kameishibo-rock-hotel", role: "historic_monument", stance: "historic_context", roleLabel: "西院谷・修験僧坊跡", shortName: "西院谷・亀石坊跡" },
    ],
  },
  {
    id: "complex-kashii-gu",
    name: "香椎宮 聖域群",
    region: "福岡市東区・香椎",
    primarySpotId: "spot-kashii-gu",
    summary: "勅祭社香椎宮本宮を中心に、古宮址（沙庭斎場）・御旅所（頓宮）・海上鳥居の御島・境外末社を結ぶ海浜王権聖域。",
    members: [
      { spotId: "spot-kashii-gu", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮（香椎廟）", shortName: "香椎宮 本宮" },
      { spotId: "spot-kashii-furumiya-shrine", role: "ritual_site", stance: "ritual_landmark", roleLabel: "古宮址・沙庭斎場", shortName: "古宮大明神社" },
      { spotId: "spot-kashii-tongu", role: "sub_precinct", stance: "functional_shrine", roleLabel: "御旅所（頓宮）", shortName: "香椎宮 頓宮" },
      { spotId: "spot-mishima-shrine", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "海上祭祀末社", shortName: "御島神社" },
      { spotId: "spot-hamao-shrine", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境外末社", shortName: "濱男神社" },
      { spotId: "spot-kashii-makioto-shrine", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境外末社", shortName: "巻尾神社" },
      { spotId: "spot-kashiigata-manyo-monument", role: "historic_monument", stance: "historic_context", roleLabel: "万葉歌碑（香椎潟）", shortName: "香椎潟 万葉歌碑" },
    ],
  },
  {
    id: "complex-itsukushima-misen",
    name: "厳島神社・弥山 聖域群",
    region: "広島県・宮島",
    primarySpotId: "spot-import-3048de44",
    summary: "海上の厳島神社本社を主座に、弥山奥宮（御山神社・山頂磐座・駒ヶ林）・旧別当大聖院、および大元浦・水源・町衆・祖神を分掌する宮島摂末社5社を含む全10地点の島嶼山岳聖域。",
    members: [
      { spotId: "spot-import-3048de44", role: "primary_precinct", stance: "primary_hub", roleLabel: "海上本社（主座）", shortName: "厳島神社 本社" },
      { spotId: "spot-import-ce8f62f9", role: "sub_precinct", stance: "inner_core", roleLabel: "奥宮（弥山中腹）", shortName: "御山神社" },
      { spotId: "spot-quick-7f78b183ba010594", role: "sub_precinct", stance: "functional_shrine", roleLabel: "旧別当寺院", shortName: "大聖院" },
      { spotId: "spot-import-93854014", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "地主神・海浜古社", shortName: "大元神社" },
      { spotId: "spot-import-fec07e77", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境外摂社（市場・えびす）", shortName: "荒胡子神社" },
      { spotId: "spot-import-d053db18", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境外摂社（水源・水神）", shortName: "滝宮神社" },
      { spotId: "spot-import-d739d15a", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境外末社（医薬・安産）", shortName: "粟島神社" },
      { spotId: "spot-import-368d8f47", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境内摂社（開基祖神・平家鎮魂）", shortName: "三翁神社" },
      { spotId: "spot-import-ce520293", role: "ritual_site", stance: "ritual_landmark", roleLabel: "霊峰山頂・磐座", shortName: "弥山山頂" },
      { spotId: "spot-import-a754a46c", role: "ritual_site", stance: "ritual_landmark", roleLabel: "山岳巨岩・行場", shortName: "駒ヶ林" },
    ],
  },
  {
    id: "complex-kora-taisha",
    name: "高良大社・高良山 聖域群",
    region: "福岡県・久留米市",
    primarySpotId: "spot-kora-taisha",
    summary: "筑後国一宮高良大社を中心に、古代山城（神籠石）・奥の院水分社・中世本坊跡が重層する山岳聖域。",
    members: [
      { spotId: "spot-kora-taisha", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮（筑後一宮）", shortName: "高良大社" },
      { spotId: "spot-kora-san-okunoin", role: "sub_precinct", stance: "inner_core", roleLabel: "奥の院（水分神社）", shortName: "高良山奥の院" },
      { spotId: "spot-kora-san-honbo-ato", role: "sub_precinct", stance: "functional_shrine", roleLabel: "中世本坊跡（御井寺）", shortName: "高良山本坊跡" },
      { spotId: "spot-kora-san-kogoishi", role: "historic_monument", stance: "historic_context", roleLabel: "古代山城遺構", shortName: "高良山神籠石" },
    ],
  },
  {
    id: "complex-ino-yamada",
    name: "伊野天照皇大神宮・山田邑斎宮 聖域群",
    region: "福岡県・糟屋郡久山町",
    primarySpotId: "spot-ino-tenshoko-daijingu",
    summary: "「九州のお伊勢さま」伊野天照皇大神宮と、神功皇后斎宮伝承を伝える山田邑斎宮・審神者社・六所宮跡、および武内宿禰駐屯伝承の黒男神社（久山町山田）の複合聖域。",
    members: [
      { spotId: "spot-ino-tenshoko-daijingu", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮（主座）", shortName: "伊野天照皇大神宮" },
      { spotId: "spot-yamada-saigu", role: "ritual_site", stance: "ritual_landmark", roleLabel: "斎宮伝承地", shortName: "山田邑斎宮" },
      { spotId: "spot-saniwa-jinja", role: "ritual_site", stance: "ritual_landmark", roleLabel: "審神者伝承社", shortName: "審神者神社" },
      { spotId: "spot-kuroo-jinja-hisayama", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "武内宿禰駐屯・阿部氏祭祀社", shortName: "黒男神社（久山町山田）" },
      { spotId: "spot-rokushogu-ato", role: "historic_monument", stance: "historic_context", roleLabel: "旧社地遺構", shortName: "六所宮跡" },
    ],
  },
  {
    id: "complex-koseki-miya",
    name: "皇石宮・小山田斎宮 聖域群",
    region: "福岡県・古賀市",
    primarySpotId: "spot-koseki-miya",
    summary: "巨石磐座を擁する皇石宮を中心に、御饌水井戸（沖の井戸）・小山田斎宮・近接する船原古墳を含む古賀祭祀圏。",
    members: [
      { spotId: "spot-koseki-miya", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮・磐座（主座）", shortName: "皇石宮・皇石神社" },
      { spotId: "spot-koseki-oki-no-ido", role: "ritual_site", stance: "ritual_landmark", roleLabel: "御饌水井戸", shortName: "沖の井戸（御供井）" },
      { spotId: "spot-oyamada-saigu", role: "ritual_site", stance: "ritual_landmark", roleLabel: "斎宮伝承地", shortName: "小山田斎宮" },
      { spotId: "spot-funabaru-kofun", role: "historic_monument", stance: "historic_context", roleLabel: "隣接首長墓（国史跡）", shortName: "船原古墳" },
    ],
  },
  {
    id: "complex-shikaumi",
    name: "志賀海神社・志賀島 聖域群",
    region: "福岡県・福岡市東区",
    primarySpotId: "spot-shikaumi-jinja",
    summary: "阿曇氏総本宮志賀海神社と、玄界灘へ突き出す勝馬沖津宮・島内古墳祭祀の大嶽神社から成る海人族聖域。",
    members: [
      { spotId: "spot-shikaumi-jinja", role: "primary_precinct", stance: "primary_hub", roleLabel: "総本宮（主座）", shortName: "志賀海神社" },
      { spotId: "spot-okitsumiya", role: "sub_precinct", stance: "inner_core", roleLabel: "海中島嶼聖域（沖津宮）", shortName: "勝馬 沖津宮" },
      { spotId: "spot-ohtake-shrine", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "島内丘陵古墳社", shortName: "大嶽神社" },
    ],
  },
  {
    id: "complex-dazaifu-tenmangu",
    name: "太宰府天満宮 聖域群",
    region: "福岡県・太宰府市",
    primarySpotId: "spot-dazaifu-tenmangu",
    summary: "菅原道真墓所上の本殿と、室町期重要文化財の境内摂社志賀社・奥の院天開稲荷社から成る境内複合体。",
    members: [
      { spotId: "spot-dazaifu-tenmangu", role: "primary_precinct", stance: "primary_hub", roleLabel: "本殿（主座）", shortName: "太宰府天満宮" },
      { spotId: "spot-dazaifu-shiga-sha", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境内摂社（国重文）", shortName: "境内 志賀社" },
      { spotId: "spot-tenkai-inari-okunoin", role: "auxiliary_shrine", stance: "inner_core", roleLabel: "奥の院末社", shortName: "天開稲荷社 奥の院" },
    ],
  },
  {
    id: "complex-sumiyoshi-hakata",
    name: "筑前国一宮 住吉神社 聖域群",
    region: "福岡県・福岡市博多区",
    primarySpotId: "spot-sumiyoshi-hakata",
    summary: "筑前国一宮住吉神社本宮と、境内に海神綿津見神を併祀する摂社志賀神社、および境外摂社・住吉大祭頓宮の下照姫神社から成る博多湾航海神聖域。",
    members: [
      { spotId: "spot-sumiyoshi-hakata", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮（筑前一宮）", shortName: "住吉神社 本宮" },
      { spotId: "spot-sumiyoshi-shiga-sha", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境内摂社（海神併祀）", shortName: "境内 志賀神社" },
      { spotId: "spot-shitateruhime-shrine", role: "auxiliary_shrine", stance: "functional_shrine", roleLabel: "境外摂社・住吉大祭頓宮", shortName: "下照姫神社" },
    ],
  },
  {
    id: "complex-umi-hachimangu",
    name: "宇美八幡宮 聖域群",
    region: "福岡県・糟屋郡宇美町",
    primarySpotId: "spot-umi-hachimangu",
    summary: "応神天皇降誕伝承の本宮と、産育伝承に連なる奥宮（御胞衣ヶ浦）の二宮構成。",
    members: [
      { spotId: "spot-umi-hachimangu", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮（主座）", shortName: "宇美八幡宮" },
      { spotId: "spot-umi-obiegaura-okumiya", role: "sub_precinct", stance: "inner_core", roleLabel: "奥宮（御胞衣ヶ浦）", shortName: "宇美八幡宮 奥宮" },
    ],
  },
  {
    id: "complex-usa-omoto",
    name: "宇佐神宮・御許山 聖域群",
    region: "大分県・宇佐",
    primarySpotId: "usa-jingu",
    summary: "八幡総本宮宇佐神宮と、三女神降臨の巨石磐座を擁する奥宮御許山大元神社の本宮―奥宮ペア。",
    members: [
      { spotId: "usa-jingu", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮（八幡総本宮）", shortName: "宇佐神宮" },
      { spotId: "omoto-jinja", role: "sub_precinct", stance: "inner_core", roleLabel: "奥宮・山頂磐座", shortName: "御許山・大元神社" },
    ],
  },
  {
    id: "complex-kunisaki-rokugo",
    name: "国東・六郷満山 聖域群",
    region: "大分県・国東半島",
    primarySpotId: "futagoji",
    summary: "六郷満山総持院の両子寺と、岩壁に刻まれた熊野磨崖仏が構成する宇佐系山岳神仏習合圏。",
    members: [
      { spotId: "futagoji", role: "primary_precinct", stance: "primary_hub", roleLabel: "総持院（主座）", shortName: "両子寺" },
      { spotId: "kumano-magaibutsu", role: "ritual_site", stance: "ritual_landmark", roleLabel: "磨崖仏・岩屋霊場", shortName: "熊野磨崖仏" },
    ],
  },
  {
    id: "complex-hakozaki-gu",
    name: "筥崎宮・恵光院 聖域群",
    region: "福岡県・福岡市東区",
    primarySpotId: "spot-hakozaki-gu",
    summary: "筑前国一宮・筥崎宮を主座とし、明治3年（1870年）の神仏分離に伴い境内から移築され仏像・仏具を保護した恵光院燈籠堂と対をなす神仏習合〜分離の記憶圏。",
    members: [
      { spotId: "spot-hakozaki-gu", role: "primary_precinct", stance: "primary_hub", roleLabel: "本宮・筑前一宮（主座）", shortName: "筥崎宮" },
      { spotId: "spot-ekoin-torodo", role: "sub_precinct", stance: "functional_shrine", roleLabel: "旧境内仏堂（明治移築）", shortName: "恵光院燈籠堂" },
    ],
  },
  {
    id: "complex-najima-jinja",
    name: "名島神社・名島弁財天 聖域群",
    region: "福岡県・福岡市東区",
    primarySpotId: "spot-najima-jinja",
    summary: "天正16年（1588年）の名島城築城に伴い神宮ヶ峯山頂から海辺へ移った旧名島弁財天社（宗像三女神＝弁財天）が、明治神仏分離で名島神社へ復古し、明治7年（1874年）の住民運動により弁才天尊が隣接する宗栄寺へ還御・継承された一体祭祀群。",
    members: [
      { spotId: "spot-najima-jinja", role: "primary_precinct", stance: "primary_hub", roleLabel: "神社側（旧名島弁財天社）", shortName: "名島神社" },
      { spotId: "spot-soei-ji-najima-benzaiten", role: "sub_precinct", stance: "functional_shrine", roleLabel: "仏教側別当（明治7年還御）", shortName: "宗栄寺（名島弁財天）" },
      { spotId: "spot-najima-castle-ruins", role: "historic_monument", stance: "historic_context", roleLabel: "天正16年築城・社地移転因", shortName: "名島城跡" },
    ],
  },
  {
    id: "complex-kagamiyama-kagami-jinja",
    name: "鏡山・鏡神社 聖域群",
    region: "佐賀県・唐津市鏡",
    primarySpotId: "spot-kagami-jinja-karatsu",
    summary:
      "山麓の松浦総鎮守・鏡神社（松浦廟宮）を主座とし、『肥前国風土記』『万葉集』の舞台・鏡山（褶振峯）山頂に展開する鏡山神社・度瓊可久岩、密教寺院愛染院（奥の院岩壁祠）、道祖神・日露戦勝碑、および平成24年建立の佐用姫神社を一望する山麓〜山頂複合聖域。",
    members: [
      { spotId: "spot-kagami-jinja-karatsu", role: "primary_precinct", stance: "primary_hub", roleLabel: "山麓本宮・松浦総鎮守（主座）", shortName: "鏡神社（山麓）" },
      { spotId: "spot-kagamiyama-jinja", role: "sub_precinct", stance: "inner_core", roleLabel: "山頂社・霊岩（褶振峯）", shortName: "鏡山神社・度瓊可久岩" },
      { spotId: "spot-aizenin-kagamiyama", role: "sub_precinct", stance: "inner_core", roleLabel: "山頂密教寺院・奥の院岩壁祠", shortName: "照鏡山 愛染院" },
      { spotId: "spot-kagamiyama-dosojin", role: "ritual_site", stance: "ritual_landmark", roleLabel: "山頂道祖神・日露戦勝碑", shortName: "鏡山道祖神・戦勝碑" },
      { spotId: "spot-sayohime-jinja-kagamiyama", role: "historic_monument", stance: "historic_context", roleLabel: "平成24年建立・佐用姫顕彰社", shortName: "佐用姫神社（山頂）" },
    ],
  },
  {
    id: "complex-raizan",
    name: "雷山・雷神社・千如寺 聖域群",
    region: "福岡県・糸島市雷山",
    primarySpotId: "spot-ikazuchi-jinja-chugu",
    summary:
      "山腹の雷神社中宮（明治43年に旧下宮・笠折神社を合祀）を主座とし、明治神仏分離で千手観音立像・清賀上人坐像を移設した雷山千如寺大悲王院、標高約800mの上宮（層増岐神社）、および山腹を囲む7世紀後半の古代山城・雷山神籠石から成る高良山型の垂直山岳聖域。",
    members: [
      { spotId: "spot-ikazuchi-jinja-chugu", role: "primary_precinct", stance: "primary_hub", roleLabel: "山腹主座（旧下宮合祀）", shortName: "雷神社 中宮" },
      { spotId: "spot-raizan-sennyoji-daihioin", role: "sub_precinct", stance: "functional_shrine", roleLabel: "寺院側（明治神仏分離移設）", shortName: "雷山千如寺 大悲王院" },
      { spotId: "spot-ikazuchi-jinja-jogu", role: "sub_precinct", stance: "inner_core", roleLabel: "奥宮・標高800m三石祠", shortName: "雷神社 上宮" },
      { spotId: "spot-raizan-kogoishi", role: "historic_monument", stance: "historic_context", roleLabel: "古代山城遺構（国史跡）", shortName: "雷山神籠石" },
    ],
  },
  {
    id: "complex-takasu",
    name: "高祖山・高祖神社 聖域群",
    region: "福岡県・糸島市高祖",
    primarySpotId: "spot-entity-c7a88993fa1035fe5cf1",
    summary:
      "西麓の国史現在社・高祖神社（877年『日本三代実録』・1541年原田氏造営本殿・高祖神楽）を主座とし、背後の高祖山（標高416m・8世紀怡土城跡・中世高祖城跡）と一体で怡土平野を俯瞰する山麓〜山城複合聖域。",
    members: [
      { spotId: "spot-entity-c7a88993fa1035fe5cf1", role: "primary_precinct", stance: "primary_hub", roleLabel: "山麓本宮・国史現在社（主座）", shortName: "高祖神社" },
      { spotId: "spot-import-ff7ade7e", role: "historic_monument", stance: "historic_context", roleLabel: "山体・怡土城跡・高祖城跡", shortName: "高祖山（怡土城跡）" },
    ],
  },
];

export type SpotSanctuaryMembership = {
  complex: SanctuaryComplex;
  member: SanctuaryMemberSpec;
};

/**
 * 事前実体化 O(1) ルックアップ辞書（原則⑥: Zero-Runtime Heavy Search）
 */
export const SANCTUARY_COMPLEX_BY_SPOT_ID: ReadonlyMap<string, SpotSanctuaryMembership> = (() => {
  const map = new Map<string, SpotSanctuaryMembership>();
  for (const complex of SANCTUARY_COMPLEXES) {
    for (const member of complex.members) {
      map.set(member.spotId, { complex, member });
    }
  }
  return map;
})();

export function resolveSanctuaryComplexForSpot(
  spotId: string | undefined,
): SpotSanctuaryMembership | undefined {
  if (!spotId) return undefined;
  return SANCTUARY_COMPLEX_BY_SPOT_ID.get(spotId);
}
