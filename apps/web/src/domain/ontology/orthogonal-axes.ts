import {
  ClaimKindSchema,
  PlaceRoleSchema,
  SourceNatureSchema,
  TemporalScopeSchema,
} from "@/domain/knowledge/schema";
import {
  CertaintyTierSchema,
  HistoricalNatureLabelSchema,
  KnowledgePackCategorySchema,
  LandscapeFormationModelSchema,
  SourceCategorySchema,
} from "@/domain/knowledge/source-evaluation";
import {
  LensAssertionNatureSchema,
  LensEpistemicRoleSchema,
  LensEvidenceBasisSchema,
  LensSpatialGranularitySchema,
} from "@/domain/lens-packs/schema";
import {
  lensLayoutArchetypeLabels,
  type LensLayoutArchetype,
  type LensPerspectiveId,
  type TopicSpatialScale,
} from "@/domain/lens-packs/registry/types";
import {
  SPOT_EPISTEMIC_NATURE_DEFINITIONS,
  mapSpotCategoryDefinitions,
  type SpotEpistemicNature,
} from "@/domain/map/spot-presentation";
import { BASE_STRATA_DEFINITIONS } from "@/domain/review/stratum/model";
import { DEVOTION_LAYERS } from "@/domain/review/devotion/model";
import { PrecinctRoleSchema } from "./sanctuary-complex";
import { SiteCategorySchema } from "./site-category";

export type OrthogonalAxisSpecification = {
  id: string;
  jaLabel: string;
  enLabel: string;
  question: string;
  values: readonly string[];
  codeSymbol: string;
  sourceFile: string;
  mustNotConflateWith: readonly string[];
};

export const LENS_PERSPECTIVE_IDS: readonly LensPerspectiveId[] = [
  "mythology",
  "religion",
  "route",
  "politics",
  "people",
];

const LENS_PERSPECTIVE_COUNT = LENS_PERSPECTIVE_IDS.length;
const LENS_ARCHETYPE_COUNT = Object.keys(lensLayoutArchetypeLabels).length;

export const TOPIC_SPATIAL_SCALES: readonly TopicSpatialScale[] = ["regional", "national"];

export const ORTHOGONAL_AXIS_SPECIFICATIONS: readonly OrthogonalAxisSpecification[] = [
  {
    id: "source-category",
    jaLabel: "史料の性格分類",
    enLabel: "SourceCategory",
    question: "その情報源は歴史学・考古学的にどのような性質の史料か？",
    values: SourceCategorySchema.options,
    codeSymbol: "SourceCategorySchema",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    mustNotConflateWith: ["certainty-tier", "historical-nature", "review-status"],
  },
  {
    id: "certainty-tier",
    jaLabel: "記述ごとの確度区分",
    enLabel: "CertaintyTier",
    question: "個別の主張はどの程度の独立根拠で裏付けられているか？",
    values: CertaintyTierSchema.options,
    codeSymbol: "CertaintyTierSchema",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    mustNotConflateWith: ["source-category", "review-status"],
  },
  {
    id: "historical-nature",
    jaLabel: "聖域の歴史的性格",
    enLabel: "HistoricalNatureLabel",
    question: "この聖域は古層継承か、古層伝承地か、後世再構成か？",
    values: HistoricalNatureLabelSchema.options,
    codeSymbol: "HistoricalNatureLabelSchema",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    mustNotConflateWith: ["map-role", "position-status", "exploration-frontier"],
  },
  {
    id: "spot-epistemic-nature",
    jaLabel: "地点の認識的性格",
    enLabel: "SpotEpistemicNature",
    question: "地図上の地点は古層・再構成・資料館・インフラ等のどの認識分類に属するか？",
    values: Object.keys(SPOT_EPISTEMIC_NATURE_DEFINITIONS) as SpotEpistemicNature[],
    codeSymbol: "SPOT_EPISTEMIC_NATURE_DEFINITIONS",
    sourceFile: "apps/web/src/domain/map/spot-presentation.ts",
    mustNotConflateWith: ["position-status", "map-spot-category"],
  },
  {
    id: "landscape-formation",
    jaLabel: "景観形成動態モデル",
    enLabel: "LandscapeFormationModel",
    question: "祭祀景観は累積・構想先行・再編・複合のどの動態で形成されたか？",
    values: LandscapeFormationModelSchema.options,
    codeSymbol: "LandscapeFormationModelSchema",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    mustNotConflateWith: ["source-category", "stratum-code"],
  },
  {
    id: "place-role",
    jaLabel: "Claimにおける場所の役割",
    enLabel: "PlaceRole",
    question: "その場所は現地観察した場所か、話題の対象か、探索提案先か？",
    values: PlaceRoleSchema.options,
    codeSymbol: "PlaceRoleSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    mustNotConflateWith: ["historical-nature", "position-status"],
  },
  {
    id: "claim-kind",
    jaLabel: "Claimの発話種別",
    enLabel: "ClaimKind",
    question: "この記録は観察か、主張か、疑問か、仮説か、統合か？",
    values: ClaimKindSchema.options,
    codeSymbol: "ClaimKindSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    mustNotConflateWith: ["source-nature", "review-status"],
  },
  {
    id: "source-nature",
    jaLabel: "Evidenceの情報由来",
    enLabel: "SourceNature",
    question: "根拠の由来は現地観察・文献史料・考古・伝承・仮説・AI示唆のどれか？",
    values: SourceNatureSchema.options,
    codeSymbol: "SourceNatureSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    mustNotConflateWith: ["claim-kind", "review-status"],
  },
  {
    id: "temporal-scope",
    jaLabel: "時間スコープ",
    enLabel: "TemporalScope",
    question: "記録が指す時間は歴史対象年代か、現地観察時点か、無時間か？",
    values: TemporalScopeSchema.options,
    codeSymbol: "TemporalScopeSchema",
    sourceFile: "apps/web/src/domain/knowledge/schema.ts",
    mustNotConflateWith: ["stratum-code"],
  },
  {
    id: "stratum-code",
    jaLabel: "垂直時代地層 (L1–L5)",
    enLabel: "StratumCode",
    question: "その地点に証拠付けられる歴史的堆積はどの時代層か？",
    values: BASE_STRATA_DEFINITIONS.map((layer) => layer.code),
    codeSymbol: "BASE_STRATA_DEFINITIONS",
    sourceFile: "apps/web/src/domain/review/stratum/model.ts",
    mustNotConflateWith: ["devotion-layer-code", "lens-perspective", "map-role"],
  },
  {
    id: "devotion-layer-code",
    jaLabel: "垂直祈り層 (P1–P5)",
    enLabel: "DevotionLayerCode",
    question: "その地点に証拠付けられる信仰・祭祀の質的結晶はどの相か？",
    values: DEVOTION_LAYERS.map((layer) => layer.code),
    codeSymbol: "DEVOTION_LAYERS",
    sourceFile: "apps/web/src/domain/review/devotion/model.ts",
    mustNotConflateWith: ["stratum-code", "lens-perspective", "map-role"],
  },
  {
    id: "lens-perspective",
    jaLabel: `${LENS_PERSPECTIVE_COUNT}大LENS観点`,
    enLabel: "LensPerspectiveId",
    question: "どの意味領域（神話・信仰・移動・政治・人物）の切口で関係を読むか？",
    values: LENS_PERSPECTIVE_IDS,
    codeSymbol: "LensPerspectiveId",
    sourceFile: "apps/web/src/domain/lens-packs/registry/types.ts",
    mustNotConflateWith: ["stratum-code", "topic-spatial-scale"],
  },
  {
    id: "lens-archetype",
    jaLabel: `認知アーキタイプ (${LENS_ARCHETYPE_COUNT}型)`,
    enLabel: "LensLayoutArchetype",
    question: "知識構造をどの認知幾何（回廊・系譜・求心・陣営・対比）で描画するか？",
    values: Object.keys(lensLayoutArchetypeLabels) as LensLayoutArchetype[],
    codeSymbol: "lensLayoutArchetypeLabels",
    sourceFile: "apps/web/src/domain/lens-packs/registry/types.ts",
    mustNotConflateWith: ["lens-perspective"],
  },
  {
    id: "topic-spatial-scale",
    jaLabel: "空間探索スケール",
    enLabel: "TopicSpatialScale",
    question: "トピックは地域巡礼スケール(regional)か列島広域スケール(national)か？",
    values: TOPIC_SPATIAL_SCALES,
    codeSymbol: "TopicSpatialScale",
    sourceFile: "apps/web/src/domain/lens-packs/registry/types.ts",
    mustNotConflateWith: ["lens-perspective"],
  },
  {
    id: "spatial-granularity",
    jaLabel: "エンティティ空間粒度",
    enLabel: "LensSpatialGranularity",
    question: "場所エンティティは単一具体施設(site)か広域比定圏(area)か？",
    values: LensSpatialGranularitySchema.options,
    codeSymbol: "LensSpatialGranularitySchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    mustNotConflateWith: ["map-role"],
  },
  {
    id: "site-category",
    jaLabel: "物理・機能ロケーション統制分類 (Lv.2)",
    enLabel: "SiteCategory",
    question: "その地点は物理的・機能的に何の施設か（機械判定SSOT: 9分類）？",
    values: SiteCategorySchema.options,
    codeSymbol: "SiteCategorySchema",
    sourceFile: "apps/web/src/domain/ontology/site-category.ts",
    mustNotConflateWith: ["map-role", "position-status", "historical-nature", "spot-epistemic-nature"],
  },
  {
    id: "precinct-role",
    jaLabel: "複合聖域内の境内役割 (Lv.3 part_of)",
    enLabel: "PrecinctRole",
    question: "複合聖域の中で、そのスポットは主座・主要区画・摂末社・祭祀遺構・関連遺構のどの役割か？",
    values: PrecinctRoleSchema.options,
    codeSymbol: "PrecinctRoleSchema",
    sourceFile: "apps/web/src/domain/ontology/sanctuary-complex.ts",
    mustNotConflateWith: ["stratum-code", "site-category"],
  },
  {
    id: "map-spot-category",
    jaLabel: "物理施設カテゴリ（地図アイコン）",
    enLabel: "MapSpotCategory",
    question: "地図ピン上の視覚カテゴリ（社・寺・遺・史・館・景・域・他）のどれに対応するか？",
    values: mapSpotCategoryDefinitions.map((d) => d.id),
    codeSymbol: "mapSpotCategoryDefinitions",
    sourceFile: "apps/web/src/domain/map/spot-presentation.ts",
    mustNotConflateWith: ["map-role", "position-status", "spot-epistemic-nature"],
  },
  {
    id: "knowledge-pack-category",
    jaLabel: "知識パック4分類",
    enLabel: "KnowledgePackCategory",
    question: "パックは史料・地域・系譜・祭祀景観のどの知識類型か？",
    values: KnowledgePackCategorySchema.options,
    codeSymbol: "KnowledgePackCategorySchema",
    sourceFile: "apps/web/src/domain/knowledge/source-evaluation.ts",
    mustNotConflateWith: ["lens-perspective"],
  },
  {
    id: "lens-assertion-nature",
    jaLabel: "基礎知識主張の性質",
    enLabel: "LensAssertionNature",
    question: "Assertionは原典記述・検証参照・学術仮説・解釈モデル・ユーザー仮説のどれか？",
    values: LensAssertionNatureSchema.options,
    codeSymbol: "LensAssertionNatureSchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    mustNotConflateWith: ["lens-evidence-basis"],
  },
  {
    id: "lens-evidence-basis",
    jaLabel: "基礎知識根拠の基盤",
    enLabel: "LensEvidenceBasis",
    question: "Assertionを支える証拠は同時代史料・後世記録・社伝・現代資料・研究分析のどれか？",
    values: LensEvidenceBasisSchema.options,
    codeSymbol: "LensEvidenceBasisSchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    mustNotConflateWith: ["lens-assertion-nature"],
  },
  {
    id: "lens-epistemic-role",
    jaLabel: "空間関係プリミティブ",
    enLabel: "LensEpistemicRole",
    question: "地図投影される関係は旅程・仮説延長・証拠群・流通網・同盟メッシュ・領域包のどれか？",
    values: LensEpistemicRoleSchema.options,
    codeSymbol: "LensEpistemicRoleSchema",
    sourceFile: "apps/web/src/domain/lens-packs/schema.ts",
    mustNotConflateWith: ["lens-perspective"],
  },
];
