# ResoWorld ドキュメント体系索引 (Spec Hygiene SSOT Index)

本ファイルは [`docs/`](./) 配下の全ドキュメントを **Tier 1（憲法・単一正本）／ Tier 2（現行運用ポリシー）／ Tier 3（歴史的アーカイブ）** へ分類・管理する公式索引である。

> **孤立ドキュメント禁止（CI 強制）**: `docs/` 配下に新規ドキュメントを追加・廃止する際は、必ず本ファイルへ登録・ステータス更新を行うこと（[`ontology-invariants.test.ts`](../apps/web/src/domain/ontology/ontology-invariants.test.ts) `Invariant O9` で検証）。

---

## Tier 1: Executable SSOT & Authoritative Charter（最上位規範）

変更時はコード SSOT・ADR 索引・CI 不変条件を同一ターン内で同期する。

| ドキュメント | 役割 | 関連 SSOT / CI Guard |
| --- | --- | --- |
| [`AGENTS.md`](../AGENTS.md) | ベテランエンジニア開発原則（8本柱）・ガバナンス索引・完了定義（DoD） | 全 CI スイート |
| [`docs/ontology.md`](./ontology.md) | コア・オントロジー憲章（6層構造・直交認識軸・9分類・複合聖域） | [`core-ontology.ts`](../apps/web/src/domain/ontology/core-ontology.ts) / [`ontology-invariants.test.ts`](../apps/web/src/domain/ontology/ontology-invariants.test.ts) |
| [`docs/decisions/`](./decisions/) | Architecture Decision Records（ADR 0001–0032） | [`adr-index.ts`](../apps/web/src/domain/ontology/adr-index.ts) |
| [`docs/decisions/_template.md`](./decisions/_template.md) | 新規 ADR テンプレート（`Retires / Supersedes`・`CI Guard` 必須） | [`ontology-invariants.test.ts`](../apps/web/src/domain/ontology/ontology-invariants.test.ts) `Invariant O9` |

---

## Tier 2: Active Policies & Operational Guides（現行運用・設計ガイド）

現行プロダクト開発・データ取り込み・運用で継続的に参照されるアクティブ文書。

- [コア体験定義 (`core-experience.md`)](./core-experience.md) — プロダクト体験の役割と基本構造
- [正本と外部情報の分離 (`source-of-truth.md`)](./source-of-truth.md) — 一次体験・基礎知識・確定知識・AI分析の分離原則
- [データ・構造設計ポリシー (`data-structure-policy.md`)](./data-structure-policy.md) — 型安全性・決定論的構造設計方針
- [史料分類・確度評価・祭祀史階層ポリシー (`source-evaluation-and-stratigraphy-policy.md`)](./source-evaluation-and-stratigraphy-policy.md) — 史料性格 A–D・STRATUM 階層判定規範
- [TOPIC 抽象度基準と設計運用 (`topic-grounding-and-abstraction-policy.md`)](./topic-grounding-and-abstraction-policy.md) — LENS TOPIC の主題粒度と接地基準
- [次の訪問候補ポリシー (`visit-candidate-policy.md`)](./visit-candidate-policy.md) — Frontier / Suggestion 生成規範
- [LENS 基礎知識パック仕様 (`lens-knowledge-packs.md`)](./lens-knowledge-packs.md) — Knowledge Pack の構造と投影規則
- [旅行記追加と LENS 更新の運用手順 (`adding-travel-journal-and-lens.md`)](./adding-travel-journal-and-lens.md) — 旅行記インポートから LENS 結合までの実務手順
- [ローカル文書取込境界 (`local-import.md`)](./local-import.md) — 非公開旅行記のローカル取込境界設計
- [地図プラットフォーム選定 (`map-platform.md`)](./map-platform.md) — MapLibre GL JS + 静的資産基盤方針
- [AI モデル選択ガイドライン (`ai-model-selection-policy.md`)](./ai-model-selection-policy.md) — 抽出・生成モデルの選定基準
- [古代視界 Plan B 統合仕様 (`specs/paleo-viewshed-integration.md`)](./specs/paleo-viewshed-integration.md) — 事前計算 3D 地形景観ビュー統合仕様

---

## Tier 3: Historical Archive（歴史的アーカイブ・参照専用）

過去の PoC・検証・初期仕様の記録。新規実装の仕様正本としては参照せず、現行規範は Tier 1 / Tier 2（および該当 ADR）を参照する。すべて先頭に `Document Status: Historical Archive` バナーを付与する。

- [PoC 検証戦略 (`poc-validation-strategy.md`)](./poc-validation-strategy.md) — 初期 PoC 計画の記録
- [Evidence Graph レビュー作業場 (`evidence-graph-review.md`)](./evidence-graph-review.md) — Issue #6 初期検証 UI の記録
- [Claim 中心データモデル初期案 (`claim-centered-data-model.md`)](./claim-centered-data-model.md) — 初期データモデル案（現行 SSOT は `ontology.md` / Schema）
- [Claim 抽出・評価初期仕様 (`claim-extraction.md`)](./claim-extraction.md) — Issue #5 抽出パイプライン初期案
- [古層祭祀景観 パイロット仕様案 (`ancient-sacred-landscape-spec.md`)](./ancient-sacred-landscape-spec.md) — 初期パイロット仕様（ADR-0013 / ADR-0019 / ADR-0032 へ発展的統合）
- [Codex CLI 調査メモ (`codex-cli-research.md`)](./codex-cli-research.md) — 外部調査 CLI 運用検証メモ
- [Issue #13 国東 3D Map Spike 不採用記録 (`spikes/issue-13-kunisaki-3d-terrain.md`)](./spikes/issue-13-kunisaki-3d-terrain.md) — 旧 3D Terrain PoC 不採用の経緯記録

---

## ガバナンス規則（Replace-and-Retire）

1. **新設・改定時**: Tier 1 / Tier 2 文書の変更が既存仕様を置き換える場合、旧文書は本索引で Tier 3 へ移管し、先頭に `Historical Archive` バナーを付与する。
2. **ADR 起票時**: [`docs/decisions/_template.md`](./decisions/_template.md) に従い、`Retires / Supersedes` と `CI Guard` を空欄にせず記入する。
