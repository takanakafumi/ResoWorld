import type { OntologyLayerId } from "./core-ontology";

export type AdrOntologyEntry = {
  adrNumber: string;
  fileName: string;
  layer: OntologyLayerId;
  conceptIds: readonly string[];
  summary: string;
};

/**
 * 全ADR (docs/decisions/00XX-*.md) とコアオントロジー層・概念の対応正本。
 * 新しいADRを追加した際はここへ登録し、CI不変条件テストで孤立ADRゼロを保証する。
 */
export const ADR_ONTOLOGY_INDEX: readonly AdrOntologyEntry[] = [
  {
    adrNumber: "ADR-0001",
    fileName: "0001-local-first-evidence-graph.md",
    layer: "experience-source",
    conceptIds: ["document", "claim", "evidence"],
    summary: "ローカルファーストのEvidence Graphを正本起点とする",
  },
  {
    adrNumber: "ADR-0002",
    fileName: "0002-separate-review-from-epistemic-status.md",
    layer: "epistemic-axes",
    conceptIds: ["claim", "source-evaluation"],
    summary: "掲載確認(reviewStatus)と歴史的検証状態(epistemic)を分離する",
  },
  {
    adrNumber: "ADR-0003",
    fileName: "0003-separate-claim-kind-from-evidence-nature.md",
    layer: "epistemic-axes",
    conceptIds: ["claim", "evidence", "source-evaluation"],
    summary: "Claimの発話種別とEvidenceの情報由来を分離する",
  },
  {
    adrNumber: "ADR-0004",
    fileName: "0004-provider-selectable-data-processing.md",
    layer: "experience-source",
    conceptIds: ["document"],
    summary: "データ処理場所・送信範囲・プライバシー境界を明示選択可能にする",
  },
  {
    adrNumber: "ADR-0005",
    fileName: "0005-separate-knowledge-from-view-projections.md",
    layer: "reference-knowledge",
    conceptIds: ["knowledge-pack", "lens-assertion"],
    summary: "基礎知識正本(Knowledge Pack)と表示Projectionの責務を分離する",
  },
  {
    adrNumber: "ADR-0006",
    fileName: "0006-unify-map-connection-projection.md",
    layer: "frontier-projection",
    conceptIds: ["map-connection"],
    summary: "MAP接続を単一のProjection契約へ統一する",
  },
  {
    adrNumber: "ADR-0007",
    fileName: "0007-accept-progressive-multi-journey-import.md",
    layer: "experience-source",
    conceptIds: ["atlas-spot", "journey"],
    summary: "旅行記追加を段階的なMulti-Journey取込として統合維持する",
  },
  {
    adrNumber: "ADR-0008",
    fileName: "0008-separate-lens-perspective-from-topic.md",
    layer: "horizontal-lens",
    conceptIds: ["lens-topic"],
    summary: "5大LENS観点(perspective)と探索トピック(topic)を分離する",
  },
  {
    adrNumber: "ADR-0009",
    fileName: "0009-route-processing-by-required-intelligence.md",
    layer: "experience-source",
    conceptIds: ["claim", "knowledge-pack"],
    summary: "決定的コード・ローカルLLM・上位推論を必要知能レベルで経路分離する",
  },
  {
    adrNumber: "ADR-0010",
    fileName: "0010-limit-top-level-lenses-and-use-shared-axes.md",
    layer: "horizontal-lens",
    conceptIds: ["lens-topic", "stratum-layer"],
    summary: "トップレベルLENSを5観点に限定し時代を共通軸とする",
  },
  {
    adrNumber: "ADR-0011",
    fileName: "0011-separate-exploration-scope-from-lens.md",
    layer: "experience-source",
    conceptIds: ["journey", "lens-topic"],
    summary: "探索範囲(Journey)と構造化観点(LENS)を二段階操作モデルに分離する",
  },
  {
    adrNumber: "ADR-0012",
    fileName: "0012-separate-map-connection-selection-from-focus.md",
    layer: "frontier-projection",
    conceptIds: ["map-connection"],
    summary: "MAP接続線の固定選択をナビゲーションfocusから分離する",
  },
  {
    adrNumber: "ADR-0013",
    fileName: "0013-project-sacred-landscapes-through-existing-lenses.md",
    layer: "reference-knowledge",
    conceptIds: ["knowledge-pack", "lens-topic"],
    summary: "古層祭祀景観を第三正本にせず既存正本から複数LENSへ投影する",
  },
  {
    adrNumber: "ADR-0014",
    fileName: "0014-knowledge-frontier-connections-and-next-candidates.md",
    layer: "frontier-projection",
    conceptIds: ["lens-entity", "visit-state-binding", "exploration-frontier"],
    summary: "外部知識による探索フロンティア接続と次の訪問候補を可視化する",
  },
  {
    adrNumber: "ADR-0015",
    fileName: "0015-unified-lens-connection-data-model.md",
    layer: "reference-knowledge",
    conceptIds: ["knowledge-pack", "lens-assertion", "map-connection"],
    summary: "LENS・接続データを一級市民化し統一投影モデルへ整備する",
  },
  {
    adrNumber: "ADR-0016",
    fileName: "0016-external-knowledge-ingestion-strategy.md",
    layer: "reference-knowledge",
    conceptIds: ["knowledge-pack"],
    summary: "外部ナレッジの骨格生成・検証・レビュー取り込み方針を定める",
  },
  {
    adrNumber: "ADR-0017",
    fileName: "0017-topic-grounding-and-abstraction-principles.md",
    layer: "horizontal-lens",
    conceptIds: ["lens-topic"],
    summary: "TOPICの抽象度基準と地域性・物語・構造の設計原則を定める",
  },
  {
    adrNumber: "ADR-0018",
    fileName: "0018-evidence-driven-stratum-and-anti-bias-guards.md",
    layer: "vertical-stratum",
    conceptIds: ["stratigraphy-profile", "source-evaluation", "stratum-layer"],
    summary: "根拠駆動の地層評価と先入観・テーマ汚染防止ガードを定める",
  },
  {
    adrNumber: "ADR-0019",
    fileName: "0019-sacred-site-stratigraphy-and-deity-context-architecture.md",
    layer: "reference-knowledge",
    conceptIds: ["stratigraphy-profile", "stratum-layer"],
    summary: "祭祀拠点の7項目重層構造と祭神コンテキスト基盤を定める",
  },
  {
    adrNumber: "ADR-0020",
    fileName: "0020-document-section-scope-claim-inheritance.md",
    layer: "experience-source",
    conceptIds: ["document", "claim"],
    summary: "旅行記の章スコープによるClaim自動継承と文脈保全を定める",
  },
  {
    adrNumber: "ADR-0021",
    fileName: "0021-dual-cognitive-orthogonality-and-fsm-architecture.md",
    layer: "horizontal-lens",
    conceptIds: ["stratum-layer", "lens-topic"],
    summary: "垂直STRATUM×水平LENSの二大認知直交と事前実体化・単一FSMを定める",
  },
  {
    adrNumber: "ADR-0022",
    fileName: "0022-ground-anchor-polyhedral-projection-and-context-invariance.md",
    layer: "frontier-projection",
    conceptIds: ["atlas-spot", "lens-entity", "visit-state-binding", "exploration-frontier"],
    summary: "地上アンカー多面体投影と認知文脈不変性を定める",
  },
  {
    adrNumber: "ADR-0023",
    fileName: "0023-landscape-evolution-and-historical-nature-modeling.md",
    layer: "epistemic-axes",
    conceptIds: ["stratigraphy-profile", "source-evaluation"],
    summary: "宗教景観の意味形成過程・歴史的性格ラベル・現代再構成を直交化する",
  },
  {
    adrNumber: "ADR-0024",
    fileName: "0024-camera-navigation-and-lens-topic-ux-invariants.md",
    layer: "frontier-projection",
    conceptIds: ["lens-topic", "map-connection"],
    summary: "地図カメラナビゲーション階層原則とLENSトピック切替UX不変条件を定める",
  },
  {
    adrNumber: "ADR-0025",
    fileName: "0025-spatial-ui-interaction-policy.md",
    layer: "frontier-projection",
    conceptIds: ["atlas-spot", "map-connection"],
    summary: "空間認知3階層(Macro/Meso/Micro)と単一インスペクター規範を定める",
  },
  {
    adrNumber: "ADR-0026",
    fileName: "0026-objective-stratum-invariants-dual-scale-and-claim-rebinding.md",
    layer: "vertical-stratum",
    conceptIds: ["stratum-layer", "lens-topic", "visit-state-binding", "exploration-frontier"],
    summary: "地層ホワイトリスト撤廃・空間スケール二分法・候補地Claim再バインドを定める",
  },
  {
    adrNumber: "ADR-0027",
    fileName: "0027-spatial-relational-primitives-and-containment-invariants.md",
    layer: "frontier-projection",
    conceptIds: ["lens-entity", "map-connection"],
    summary: "空間関係3大認知プリミティブとマルチパネルGUI物理封じ込めを定める",
  },
  {
    adrNumber: "ADR-0028",
    fileName: "0028-map-line-legitimacy-strict-scoping-and-ui-symmetry.md",
    layer: "frontier-projection",
    conceptIds: ["map-connection", "lens-topic"],
    summary: "地図線分の空間的適格性・厳格トピックスコープ・浮動UI対称性を定める",
  },
  {
    adrNumber: "ADR-0029",
    fileName: "0029-lens-topic-semantic-taxonomy-and-governance.md",
    layer: "horizontal-lens",
    conceptIds: ["knowledge-pack", "lens-topic"],
    summary: "5大LENS意味境界・空間スケール明示宣言・情報密度ガバナンスを定める",
  },
  {
    adrNumber: "ADR-0030",
    fileName: "0030-stratum-classification-governance-and-anti-false-positive-guards.md",
    layer: "vertical-stratum",
    conceptIds: ["stratigraphy-profile", "stratum-layer"],
    summary: "STRATUM時代地層判定の7指標ガバナンス・単一主座規則・史料C遮断を定める",
  },
  {
    adrNumber: "ADR-0031",
    fileName: "0031-coordinate-provenance-and-advisory-audit.md",
    layer: "epistemic-axes",
    conceptIds: ["atlas-spot", "lens-entity"],
    summary: "座標根拠優先（Provenance-First）・ツール都合のオントロジー逆流禁止・オフラインSSOT不変条件C1–C6・sync:checkを定める",
  },
  {
    adrNumber: "ADR-0032",
    fileName: "0032-dual-vertical-stratum-era-and-devotion-orthogonality.md",
    layer: "vertical-stratum",
    conceptIds: ["stratum-layer", "devotion-layer", "stratigraphy-profile"],
    summary: "垂直STRATUM二軸直交（時代層L1–L5 ⇄ 祈り層P1–P5）・L1純化・2トラック分離・引用モチーフ分離を定める",
  },
  {
    adrNumber: "ADR-0033",
    fileName: "0033-field-lens-three-stage-relation-and-one-way-cache-boundary.md",
    layer: "frontier-projection",
    conceptIds: ["atlas-spot", "visit-state-binding", "exploration-frontier"],
    summary: "現地レンズ連携における三段の関係モデル・候補二系統分離・Firestore一方通行キャッシュ境界を定める",
  },
];
