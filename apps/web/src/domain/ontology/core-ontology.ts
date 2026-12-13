export {
  CLAIM_ENTITY_TYPE_TO_LENS_KIND,
  HISTORICAL_NATURE_TO_SPOT_EPISTEMIC_NATURE,
  LENS_ENTITY_KIND_TO_CLAIM_TYPE,
  LENS_RELATION_FAMILY_TO_PRESENTATION,
  type LensEntityKind,
  type LensRelationFamily,
  type RelationFamilyCategory,
  type RelationFamilyPresentationDefault,
} from "./crosswalks";
export {
  LENS_PERSPECTIVE_IDS,
  ORTHOGONAL_AXIS_SPECIFICATIONS,
  TOPIC_SPATIAL_SCALES,
  type OrthogonalAxisSpecification,
} from "./orthogonal-axes";
export {
  AREA_KIND_TOKENS,
  SITE_CATEGORY_META,
  SiteCategorySchema,
  inferSiteCategoryFromKindAndName,
  isValidSiteCategory,
  resolveSiteCategory,
  type SiteCategory,
  type SiteCategoryMapBucket,
  type SiteCategoryMeta,
  type SiteCategoryNonStratumReason,
} from "./site-category";
export {
  PRECINCT_ROLE_META,
  PrecinctRoleSchema,
  SANCTUARY_COMPLEXES,
  SANCTUARY_COMPLEX_BY_SPOT_ID,
  SANCTUARY_STANCE_META,
  SanctuaryComplexSchema,
  SanctuaryMemberSpecSchema,
  SanctuaryStanceSchema,
  resolveSanctuaryComplexForSpot,
  type PrecinctRole,
  type SanctuaryComplex,
  type SanctuaryMemberSpec,
  type SanctuaryStance,
  type SpotSanctuaryMembership,
} from "./sanctuary-complex";
import { lensLayoutArchetypeLabels } from "@/domain/lens-packs/registry/types";
import { LENS_PERSPECTIVE_IDS } from "./orthogonal-axes";

const LENS_PERSPECTIVE_COUNT = LENS_PERSPECTIVE_IDS.length;
const LENS_ARCHETYPE_COUNT = Object.keys(lensLayoutArchetypeLabels).length;

export type OntologyLayerId =
  | "experience-source"
  | "reference-knowledge"
  | "epistemic-axes"
  | "vertical-stratum"
  | "horizontal-lens"
  | "frontier-projection";

export type OntologyConceptRole =
  | "source-of-truth"
  | "epistemic-axis"
  | "derived-projection"
  | "governance-rule";

export type OntologyLayerDefinition = {
  id: OntologyLayerId;
  order: number;
  jaLabel: string;
  enLabel: string;
  role: OntologyConceptRole;
  summary: string;
};

export type OntologyConceptDefinition = {
  id: string;
  layer: OntologyLayerId;
  jaLabel: string;
  enLabel: string;
  role: OntologyConceptRole;
  definition: string;
  codeSymbol: string;
  /** Repo-root relative path (verified by CI) */
  sourceFile: string;
  governingAdrs: readonly string[];
};

export type ForbiddenConflationAxiom = {
  id: string;
  axisA: string;
  axisB: string;
  rule: string;
  governingAdrs: readonly string[];
  enforcedBy: string;
};

export const CORE_ONTOLOGY_LAYERS: readonly OntologyLayerDefinition[] = [
  {
    id: "experience-source",
    order: 1,
    jaLabel: "一次体験正本 (Exploration Dataset)",
    enLabel: "Experience Source of Truth",
    role: "source-of-truth",
    summary: "旅行記・現地観察・訪問地点・Evidence付きClaim・Journeyを保持する不変の一次体験正本。",
  },
  {
    id: "reference-knowledge",
    order: 2,
    jaLabel: "基礎知識正本 (Knowledge Pack & Stratigraphy)",
    enLabel: "Reference Knowledge Source of Truth",
    role: "source-of-truth",
    summary: "神話・史料・考古・祭祀史7項目プロファイルを出典・観点付きで保持する静的基礎知識正本。",
  },
  {
    id: "epistemic-axes",
    order: 3,
    jaLabel: "直交認識軸 (Orthogonal Epistemic Axes)",
    enLabel: "Orthogonal Epistemic & Operational Axes",
    role: "epistemic-axis",
    summary: "行動事実・座標精度・史料性格・確度・歴史的性格・レビュー状態・3つの年代を混ぜずに分離する軸群。",
  },
  {
    id: "vertical-stratum",
    order: 4,
    jaLabel: "垂直地層投影 (STRATUM 時代層 L1–L5 ⇄ 祈り層 P1–P5)",
    enLabel: "Vertical Chronological & Devotional Stratigraphy",
    role: "derived-projection",
    summary: "1地点の足元に重なる時代層(L1–L5)、祈り層(P1–P5)、現在の地表面の3直交垂直断面を証拠駆動で投影。",
  },
  {
    id: "horizontal-lens",
    order: 5,
    jaLabel: `水平観点投影 (${LENS_PERSPECTIVE_COUNT}大LENS & ${LENS_ARCHETYPE_COUNT}アーキタイプ)`,
    enLabel: "Horizontal Thematic Lens Projection",
    role: "derived-projection",
    summary: `${LENS_PERSPECTIVE_COUNT}大観点（神話・信仰・移動・政治・人物）×${LENS_ARCHETYPE_COUNT}認知アーキタイプ×空間スケールで地点間の意味網を投影。`,
  },
  {
    id: "frontier-projection",
    order: 6,
    jaLabel: "空間投影・フロンティア (Atlas & Frontier)",
    enLabel: "Spatial Projection & Exploration Frontier",
    role: "derived-projection",
    summary: "体験空間・知識空間・未踏候補の三空間を双射的に同期し、地図接続と次の探索候補を導出する派生ビュー。",
  },
];

export const CORE_ONTOLOGY_CONCEPTS: readonly OntologyConceptDefinition[] = [
  {
    id: "document",
    layer: "experience-source",
    jaLabel: "一次文書",
    enLabel: "Document",
    role: "source-of-truth",
    definition: "旅行記や観察メモの原本メタデータ。SHA-256でEvidenceの引用箇所を不変アンカー化する。",
    codeSymbol: "DocumentSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    governingAdrs: ["ADR-0001", "ADR-0004", "ADR-0020"],
  },
  {
    id: "claim",
    layer: "experience-source",
    jaLabel: "主張・観察記録",
    enLabel: "Claim",
    role: "source-of-truth",
    definition: "主語・述語・目的語・場所役割・時間スコープ・必須Evidenceを持つ知識グラフの最小単位。",
    codeSymbol: "ClaimSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    governingAdrs: ["ADR-0001", "ADR-0002", "ADR-0003", "ADR-0020"],
  },
  {
    id: "evidence",
    layer: "experience-source",
    jaLabel: "根拠アンカー",
    enLabel: "Evidence",
    role: "source-of-truth",
    definition: "Claimを支える原典行範囲・引用文・情報由来（SourceNature）・語り手（DocumentVoice）の組。",
    codeSymbol: "EvidenceSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    governingAdrs: ["ADR-0001", "ADR-0003"],
  },
  {
    id: "atlas-spot",
    layer: "experience-source",
    jaLabel: "地上アンカー地点",
    enLabel: "ReviewAtlasSpot",
    role: "source-of-truth",
    definition: "物理座標と行動事実（mapRole）・座標確定度（positionStatus）・紐づくClaimを持つ実空間ノード。",
    codeSymbol: "ReviewAtlasSpot",
    sourceFile: "apps/web/src/domain/review/types.ts",
    governingAdrs: ["ADR-0007", "ADR-0022", "ADR-0026", "ADR-0031"],
  },
  {
    id: "journey",
    layer: "experience-source",
    jaLabel: "探訪ジャーニー",
    enLabel: "ReviewJourney",
    role: "source-of-truth",
    definition: "Document・Spot・旅程Connectionを束ねる体験スコープ。意味比較ロジックを持たず範囲選択を担う。",
    codeSymbol: "ReviewJourney",
    sourceFile: "apps/web/src/domain/review/types.ts",
    governingAdrs: ["ADR-0007", "ADR-0011"],
  },
  {
    id: "knowledge-pack",
    layer: "reference-knowledge",
    jaLabel: "基礎知識パック",
    enLabel: "LensKnowledgePack",
    role: "source-of-truth",
    definition: "Entity・Source・Viewpoint・Assertion・Presetを一体で検証・版管理する静的基礎知識の正本。",
    codeSymbol: "LensKnowledgePackSchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    governingAdrs: ["ADR-0005", "ADR-0015", "ADR-0016", "ADR-0029"],
  },
  {
    id: "lens-entity",
    layer: "reference-knowledge",
    jaLabel: "知識エンティティ",
    enLabel: "LensEntity",
    role: "source-of-truth",
    definition: "神格・人物・場所・政体・概念等の知識空間ノード。物理地点はprimarySpotId/spatialGranularityで地上と結合する。",
    codeSymbol: "LensEntitySchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    governingAdrs: ["ADR-0014", "ADR-0022", "ADR-0027", "ADR-0031"],
  },
  {
    id: "lens-assertion",
    layer: "reference-knowledge",
    jaLabel: "根拠付き関係主張",
    enLabel: "LensAssertion",
    role: "source-of-truth",
    definition: "2つのLensEntityをrelationFamily・viewpoint・source・historicalTime/sourceTime付きで結ぶ基礎知識の辺。",
    codeSymbol: "LensAssertionSchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    governingAdrs: ["ADR-0005", "ADR-0015", "ADR-0023"],
  },
  {
    id: "stratigraphy-profile",
    layer: "reference-knowledge",
    jaLabel: "祭祀史7項目層序プロファイル",
    enLabel: "SacredSiteStratigraphyProfile",
    role: "source-of-truth",
    definition: "重層聖域の現在祭神・社伝(史料B/C)と考古・古代基礎史料(史料A)を分離し、単一主座規則で適用する構造記録。",
    codeSymbol: "SacredSiteStratigraphyProfileSchema",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    governingAdrs: ["ADR-0018", "ADR-0019", "ADR-0023", "ADR-0030"],
  },
  {
    id: "sanctuary-complex",
    layer: "reference-knowledge",
    jaLabel: "複合聖域階層 (part_of)",
    enLabel: "SanctuaryComplex",
    role: "source-of-truth",
    definition: "上宮・中宮跡・下宮・奥宮・境内摂社など複数スポットに跨る単一聖域群の包含関係と役割をO(1)で保持するLv.3構造。",
    codeSymbol: "SANCTUARY_COMPLEXES",
    sourceFile: "apps/web/src/domain/ontology/sanctuary-complex.ts",
    governingAdrs: ["ADR-0019", "ADR-0026", "ADR-0030"],
  },
  {
    id: "source-evaluation",
    layer: "epistemic-axes",
    jaLabel: "史料批判・歴史的性格軸",
    enLabel: "SourceCategory / CertaintyTier / HistoricalNature",
    role: "epistemic-axis",
    definition: "史料種別(A–D)・記述確度(A–D)・歴史的性格(A/B/C/U)・景観形成モデル・3つの年代を直交管理する認識論体系。",
    codeSymbol: "SOURCE_CATEGORY_META",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    governingAdrs: ["ADR-0002", "ADR-0003", "ADR-0018", "ADR-0023"],
  },
  {
    id: "stratum-layer",
    layer: "vertical-stratum",
    jaLabel: "垂直時代地層 (L1–L5)",
    enLabel: "StratumLayer",
    role: "derived-projection",
    definition: "先史アニミズム(L1)〜近現代再編(L5)の5層。一次観察・主座史料・施設種別・公知由緒から客観判定し、非対象施設やC史料由緒・民俗自然要素を分離する。",
    codeSymbol: "BASE_STRATA_DEFINITIONS",
    sourceFile: "apps/web/src/domain/review/stratum/model.ts",
    governingAdrs: ["ADR-0018", "ADR-0021", "ADR-0026", "ADR-0030", "ADR-0032"],
  },
  {
    id: "devotion-layer",
    layer: "vertical-stratum",
    jaLabel: "垂直祈り層 (P1–P5)",
    enLabel: "DevotionLayer",
    role: "derived-projection",
    definition: "自然依代(P1)・民俗祭礼(P2)・領主/教団(P3)・国家/公儀(P4)・物語記憶(P5)の5相。古墳を含む実態を証拠駆動で評価し、構想先行の引用モチーフを分離する。",
    codeSymbol: "DEVOTION_LAYERS",
    sourceFile: "apps/web/src/domain/review/devotion/model.ts",
    governingAdrs: ["ADR-0023", "ADR-0032"],
  },
  {
    id: "lens-topic",
    layer: "horizontal-lens",
    jaLabel: "水平LENSトピック",
    enLabel: "RegisteredLensTopic",
    role: "derived-projection",
    definition: "5大LENSのいずれか単一主レンズに属し、認知アーキタイプ・焦点・空間スケール(regional/national)を明示宣言する探索投影。",
    codeSymbol: "canonicalKnowledgePackTopicMappings",
    sourceFile: "apps/web/src/domain/lens-packs/knowledge-registry.ts",
    governingAdrs: ["ADR-0008", "ADR-0010", "ADR-0017", "ADR-0021", "ADR-0029"],
  },
  {
    id: "visit-state-binding",
    layer: "frontier-projection",
    jaLabel: "三空間双射バインド",
    enLabel: "EntityVisitResolution",
    role: "governance-rule",
    definition: "体験空間(Spot)・知識空間(LensEntity)・探索候補(Frontier)の訪問状態を単一SSOTで決定論的に一致させる結合規則。",
    codeSymbol: "resolveEntityVisitState",
    sourceFile: "apps/web/src/domain/lens-packs/entity-visit-state.ts",
    governingAdrs: ["ADR-0014", "ADR-0022", "ADR-0026"],
  },
  {
    id: "map-connection",
    layer: "frontier-projection",
    jaLabel: "空間投影接続",
    enLabel: "ReviewAtlasConnection",
    role: "derived-projection",
    definition: "空間的適格性（線・面・発光）と厳格トピックスコープ(lensId, topicId)に従って地図上へ投影される関係表現。",
    codeSymbol: "ReviewAtlasConnection",
    sourceFile: "apps/web/src/domain/review/types.ts",
    governingAdrs: ["ADR-0006", "ADR-0012", "ADR-0027", "ADR-0028"],
  },
  {
    id: "exploration-frontier",
    layer: "frontier-projection",
    jaLabel: "次の探索候補 (Frontier)",
    enLabel: "ReviewExplorationSuggestion",
    role: "derived-projection",
    definition: "未踏の知識ノード・訪問漏れ・再訪検証を問いと不足情報付きで提示し、現地訪問と同時に即時昇格・消滅する探索提案。",
    codeSymbol: "ReviewExplorationSuggestion",
    sourceFile: "apps/web/src/domain/review/types.ts",
    governingAdrs: ["ADR-0014", "ADR-0022", "ADR-0026"],
  },
];

export const FORBIDDEN_CONFLATIONS: readonly ForbiddenConflationAxiom[] = [
  {
    id: "no-review-as-truth",
    axisA: "reviewStatus (掲載確認)",
    axisB: "epistemic / CertaintyTier (歴史的真偽・確度)",
    rule: "ユーザーが記録をconfirmedしても歴史的確証Aへ昇格させず、検証状態と独立に保持する。",
    governingAdrs: ["ADR-0002"],
    enforcedBy: "apps/web/src/domain/knowledge/schema.ts",
  },
  {
    id: "no-claim-kind-as-source-nature",
    axisA: "ClaimKind (発話種別)",
    axisB: "SourceNature (根拠由来)",
    rule: "伝承の観察記録など、発話の形と根拠の由来を直交管理する。",
    governingAdrs: ["ADR-0003"],
    enforcedBy: "apps/web/src/domain/knowledge/schema.ts",
  },
  {
    id: "no-candidate-polysemy",
    axisA: "mapRole (訪問事実) / positionStatus (座標精度)",
    axisB: "HistoricalNature (歴史的性格) / FrontierSuggestion (次の探索候補)",
    rule: "4軸に「候補」を流用しない。B_BEDROCK_CANDIDATEの表示は「古層伝承地」とし、実態kindへ状態語を混ぜない（原則⑨⑩⑪⑯）。",
    governingAdrs: ["ADR-0023"],
    enforcedBy: "apps/web/src/domain/ontology/ontology-invariants.test.ts",
  },
  {
    id: "no-chronology-collapse",
    axisA: "targetEra (記述対象年代)",
    axisB: "compilationEra (成立年代) / extantManuscriptEra (現存写本年代)",
    rule: "後世編纂や史料Cの伝承年代を、当地の古代実在年代（L1/L2）へ直結させない（3年代分離・ADR-0030基準6）。",
    governingAdrs: ["ADR-0018", "ADR-0023", "ADR-0030"],
    enforcedBy: "apps/web/src/domain/review/stratum-governance.ts",
  },
  {
    id: "no-journey-as-semantic-relation",
    axisA: "ReviewJourney (移動・訪問範囲)",
    axisB: "LensAssertion / KnowledgeConnection (意味的歴史関係)",
    rule: "同一旅行で訪れた事実だけを根拠に歴史的接続線を引かず、旅程と意味接続を分離する。",
    governingAdrs: ["ADR-0011", "ADR-0028"],
    enforcedBy: "apps/web/src/domain/lenses/all-lens-topic-integrity.test.ts",
  },
  {
    id: "no-primary-precinct-bleed",
    axisA: "主座 (Primary Sanctuary Site)",
    axisB: "従属境内・下宮・衛星社殿 (Satellite / Sub-Precinct)",
    rule: "1つの層序プロファイルは複数スポットの主座を兼ねず、下宮・境内社は独立プロファイルと固有根拠で層判定する（ADR-0030基準5）。",
    governingAdrs: ["ADR-0019", "ADR-0026", "ADR-0030"],
    enforcedBy: "apps/web/src/domain/review/stratum-governance.ts",
  },
  {
    id: "no-nonspatial-map-line",
    axisA: "物理的経路・流通チェーン・仮説ルート",
    axisB: "概念比較・資料館対比・同一境内連携",
    rule: "移動軌道を持たない概念比較や境内連携を displayMode:'line' で結ばず、focus-only または3地点以上の hull を用いる。",
    governingAdrs: ["ADR-0027", "ADR-0028"],
    enforcedBy: "apps/web/src/domain/lenses/all-lens-topic-integrity.test.ts",
  },
  {
    id: "no-tool-driven-ontology-leak",
    axisA: "CoordinateSource (座標の一次根拠・Provenance)",
    axisB: "外部検査ツール都合の空間分類 (GSIポリゴン内外 = 陸/海フラグ等)",
    rule: "座標の正確性は入口での一次根拠(coordinateSource)で担保し、逆ジオコーダのポリゴン内外をドメイン属性(spatialMedium等)へ逆流させない。",
    governingAdrs: ["ADR-0031"],
    enforcedBy: "apps/web/src/domain/map/coordinate-integrity-invariants.test.ts",
  },
  {
    id: "no-era-as-devotion",
    axisA: "時代層 (StratumCode L1–L5 · 年代深度)",
    axisB: "祈り層 (DevotionLayerCode P1–P5 · 信仰の質的結晶)",
    rule: "時代深度（いつから物証があるか）と祈りの凝集度（どの質の祈りが何種類結晶しているか）を混同・優劣換算しない（ADR-0032）。",
    governingAdrs: ["ADR-0032"],
    enforcedBy: "apps/web/src/domain/review/devotion/governance.ts",
  },
  {
    id: "no-borrowed-motif-as-indigenous-devotion",
    axisA: "土地固有の祈りの結晶 (Indigenous Devotion)",
    axisB: "他社・他宗派要素の引用・模倣モチーフ (Borrowed Conception Motif)",
    rule: "香椎宮綾杉木片・宇佐八幡分霊など構想先行型の引用・模倣モチーフを土地固有の祈り層（P1–P5）へ算入しない（ADR-0023 / ADR-0032）。",
    governingAdrs: ["ADR-0023", "ADR-0032"],
    enforcedBy: "apps/web/src/domain/review/devotion/governance.ts",
  },
];
