# ResoWorld コア・オントロジー憲章 (Core Ontology Charter — Lv.1)

> **正本（Executable SSOT）**: [`apps/web/src/domain/ontology/core-ontology.ts`](../apps/web/src/domain/ontology/core-ontology.ts) / [`adr-index.ts`](../apps/web/src/domain/ontology/adr-index.ts) / [`ontology-audit.ts`](../apps/web/src/domain/ontology/ontology-audit.ts)  
> **CI 検証**: [`apps/web/src/domain/ontology/ontology-invariants.test.ts`](../apps/web/src/domain/ontology/ontology-invariants.test.ts)

本ドキュメントは、ResoWorld のコンセプト・データモデル・直交認識軸・全 ADR（0001–0030）・不変条件を **1 枚の軽量ドメインオントロジー（Lv.1）** として統合する索引・憲章である。RDF/OWL などの重量級セマンティックWeb基盤は採用せず、**TypeScript / Zod スキーマと CI 不変条件テストに直結した実行可能なオントロジー**として運用する。

---

## 1. 全体アーキテクチャ（6層オントロジー）

ResoWorld は **「2つの正本（一次体験 / 基礎知識）」「直交認識軸」「2つの直交投影（垂直 STRATUM / 水平 LENS）」「空間投影・フロンティア」** の 6 層から成る。

```mermaid
flowchart TB
  subgraph SSOT["正本レイヤー（Source of Truth — 2系統のみ）"]
    L1["1. 一次体験正本<br/>Document / Claim / Evidence / ReviewAtlasSpot / Journey"]
    L2["2. 基礎知識正本<br/>LensKnowledgePack / LensEntity / LensAssertion / StratigraphyProfile"]
  end

  L3["3. 直交認識軸（Orthogonal Epistemic Axes）<br/>SourceCategory(A-D) / CertaintyTier(A-D) / HistoricalNature / PlaceRole / 3年代分離"]

  subgraph PROJ["派生投影レイヤー（Derived Projections — 事前実体化）"]
    L4["4. 垂直地層投影 (STRATUM L1–L5)<br/>1地点の足元に重なる時代堆積を証拠駆動で判定"]
    L5["5. 水平観点投影 (5大LENS × 6アーキタイプ)<br/>神話・信仰・移動・政治・人物の観点網を投影"]
  end

  L6["6. 空間投影・フロンティア (Atlas & Frontier)<br/>三空間双射バインド / ReviewAtlasConnection / 次の探索候補"]

  L1 --> L3
  L2 --> L3
  L3 --> L4
  L3 --> L5
  L4 --> L6
  L5 --> L6
```

---

## 2. コア概念一覧（15概念）

| 層 | 概念 ID | 日本語名 | コード正本 | 主管 ADR |
| :--- | :--- | :--- | :--- | :--- |
| 1. 一次体験正本 | `document` | 一次文書 | `DocumentSchema` (`domain/knowledge/schema.ts`) | ADR-0001, 0004, 0020 |
| 1. 一次体験正本 | `claim` | 主張・観察記録 | `ClaimSchema` (`domain/knowledge/schema.ts`) | ADR-0001, 0002, 0003, 0020 |
| 1. 一次体験正本 | `evidence` | 根拠アンカー | `EvidenceSchema` (`domain/knowledge/schema.ts`) | ADR-0001, 0003 |
| 1. 一次体験正本 | `atlas-spot` | 地上アンカー地点 | `ReviewAtlasSpot` (`domain/review/types.ts`) | ADR-0007, 0022, 0026 |
| 1. 一次体験正本 | `journey` | 探訪ジャーニー | `ReviewJourney` (`domain/review/types.ts`) | ADR-0007, 0011 |
| 2. 基礎知識正本 | `knowledge-pack` | 基礎知識パック | `LensKnowledgePackSchema` (`domain/lens-packs/schema.ts`) | ADR-0005, 0015, 0016, 0029 |
| 2. 基礎知識正本 | `lens-entity` | 知識エンティティ | `LensEntitySchema` (`domain/lens-packs/schema.ts`) | ADR-0014, 0022, 0027 |
| 2. 基礎知識正本 | `lens-assertion` | 根拠付き関係主張 | `LensAssertionSchema` (`domain/lens-packs/schema.ts`) | ADR-0005, 0015, 0023 |
| 2. 基礎知識正本 | `stratigraphy-profile` | 祭祀史7項目層序プロファイル | `SacredSiteStratigraphyProfileSchema` (`domain/knowledge/source-evaluation.ts`) | ADR-0018, 0019, 0023, 0030 |
| 3. 直交認識軸 | `source-evaluation` | 史料批判・歴史的性格軸 | `SOURCE_CATEGORY_META` (`domain/knowledge/source-evaluation.ts`) | ADR-0002, 0003, 0018, 0023 |
| 4. 垂直地層投影 | `stratum-layer` | 垂直時代地層 (L1–L5) | `BASE_STRATA_DEFINITIONS` (`domain/review/stratum/model.ts`) | ADR-0018, 0021, 0026, 0030 |
| 5. 水平観点投影 | `lens-topic` | 水平LENSトピック | `canonicalKnowledgePackTopicMappings` (`domain/lens-packs/knowledge-registry.ts`) | ADR-0008, 0010, 0017, 0021, 0029 |
| 6. 空間・フロンティア | `visit-state-binding` | 三空間双射バインド | `resolveEntityVisitState` (`domain/lens-packs/entity-visit-state.ts`) | ADR-0014, 0022, 0026 |
| 6. 空間・フロンティア | `map-connection` | 空間投影接続 | `ReviewAtlasConnection` (`domain/review/types.ts`) | ADR-0006, 0012, 0027, 0028 |
| 6. 空間・フロンティア | `exploration-frontier` | 次の探索候補 (Frontier) | `ReviewExplorationSuggestion` (`domain/review/types.ts`) | ADR-0014, 0022, 0026 |

---

## 3. 禁止される軸の混同（7つの直交公理）

ResoWorld の設計品質は「似た概念を混ぜないこと（直交性）」によって支えられている。以下の 7 公理はコードおよび CI で強制される。

| 公理 ID | 軸 A | 軸 B | 不変条件（禁止される混同） | 根拠 ADR |
| :--- | :--- | :--- | :--- | :--- |
| `no-review-as-truth` | `reviewStatus`（掲載確認） | `epistemic` / `CertaintyTier`（確度） | ユーザーが `confirmed` にしても歴史的確証 A へ昇格させない | ADR-0002 |
| `no-claim-kind-as-source-nature` | `ClaimKind`（発話種別） | `SourceNature`（根拠由来） | 伝承の観察記録など発話形式と根拠由来を独立保持する | ADR-0003 |
| `no-candidate-polysemy` | `mapRole` / `positionStatus` | `HistoricalNature` / `Frontier` | 「候補」の多義流用を禁止。`B_BEDROCK_CANDIDATE` の表示は「古層伝承地」に統一 | ADR-0023, 原則⑯ |
| `no-chronology-collapse` | `targetEra`（記述対象年代） | `compilationEra` / `extantManuscriptEra` | 史料 C の主張年代や後世縁起を古代層 (L1/L2) 根拠へ直結させない | ADR-0018, 0023, 0030 |
| `no-journey-as-semantic-relation` | `ReviewJourney`（移動範囲） | `LensAssertion`（意味的歴史関係） | 同一旅行での訪問だけを根拠に歴史的接続線を引かない | ADR-0011, 0028 |
| `no-primary-precinct-bleed` | 主座（Primary Site） | 下宮・境内社・衛星社殿 | 1 プロファイルは複数スポットの主座を兼ねない。下宮等は固有根拠で判定 | ADR-0019, 0026, 0030 |
| `no-nonspatial-map-line` | 物理経路・流通網・仮説ルート | 概念対比・資料館比較・境内連携 | 物理移動を持たない関係を `displayMode: "line"` で結ばない | ADR-0027, 0028 |

---

## 4. レイヤー間クロスウォーク（型レベルの橋渡し）

### 4.1 体験空間 `EntityType` ↔ 知識空間 `LensEntityKind`
- **完全 1:1 対応（6種）**: `Place ↔ place`, `Person ↔ person`, `Group ↔ group`, `Deity ↔ deity`, `Event ↔ event`, `Concept ↔ concept`
- **層固有の特化（各3種）**:
  - Claim 側固有: `Period`（Pack 側では時間軸/`concept`）、`Belief`（Pack 側 `tradition`）、`Artifact`（Pack 側 `concept`/考古オーバーレイ）
  - Pack 側固有: `polity`（Claim 側 `Group`/`Place`）、`tradition`（Claim 側 `Belief`）、`text`（Claim 側 `Source`/`Concept`）

### 4.2 層序プロファイル `HistoricalNatureLabel` ↔ 地図表示 `SpotEpistemicNature`
- `A_BEDROCK_CONTINUITY`（古層継承） → `ancient_continuity`
- `B_BEDROCK_CANDIDATE`（古層伝承地 ※原則⑯により「古層候補」表記を廃止） → `probable_ancient`
- `C_LATER_RECONSTITUTION`（後世再構成） → `later_reconstitution` / `modern_religious`
- `U_UNDETERMINED`（判定保留） → `unclassified`

### 4.3 `LensRelationFamily` (13種) → UI関係表現 (`RelationPresentation`)
全 13 種の `LensRelationFamily` は `LENS_RELATION_FAMILY_TO_PRESENTATION` によって日本語ラベル・意味色・線種へ全射マッピングされ、`relation-presentation.ts` が単一正本として参照する。

---

## 5. 全 ADR（0001–0030）のオントロジー配置

> 以下の網羅性は CI テスト（`Invariant O1`）で `docs/decisions/*.md` と 100% 突合される。新規 ADR 追加時は `apps/web/src/domain/ontology/adr-index.ts` への登録が必須。

- **1. 一次体験正本**: ADR-0001, ADR-0004, ADR-0007, ADR-0009, ADR-0011, ADR-0020
- **2. 基礎知識正本**: ADR-0005, ADR-0013, ADR-0015, ADR-0016, ADR-0019
- **3. 直交認識軸**: ADR-0002, ADR-0003, ADR-0023
- **4. 垂直地層投影 (STRATUM)**: ADR-0018, ADR-0026, ADR-0030
- **5. 水平観点投影 (LENS)**: ADR-0008, ADR-0010, ADR-0017, ADR-0021, ADR-0029
- **6. 空間投影・フロンティア**: ADR-0006, ADR-0012, ADR-0014, ADR-0022, ADR-0024, ADR-0025, ADR-0027, ADR-0028

---

## 6. Lv.1 導入で検証された効果と Lv.2 / Lv.3 への判断基準

### Lv.1 導入時に即時検知・是正された構造不整合
1. **原則⑯の用語ドリフト検知・解消**: `HISTORICAL_NATURE_META.B_BEDROCK_CANDIDATE` に残存していた旧表記「古層候補」を自動検知し、「古層伝承地」へ統一＋CI ガード化。
2. **LENS 関係ラベルの英語フォールバック根絶**: `LensRelationFamily`（13種）と `relation-presentation.ts`（旧6種のみ分岐）の乖離により全 Pack Assertion の **45.9%（275/599件）** が生英語 `snake_case` で表示されていた問題を、オントロジー全射辞書接続により **0%（100% 日本語意味ラベル化）** へ改善。
3. **ADR / 仕様ドキュメントの孤立・陳腐化ゼロ化**: 全 30 ADR とコード参照先ファイルの実在性を CI で機械検証可能化。

### 今後の段階拡張判断（`auditDomainOntology().telemetry` による定量判断）
- **Lv.2（統制語彙の型昇格）**:
  - `ReviewAtlasSpot.kind` の自由文字列分散（英語混在含む）を `siteCategory`（構造型）へ正規化するか
  - `LensAssertion.predicate`（高頻度述語）の標準語彙カタログ化を進めるか
- **Lv.3（複合聖域の階層関係）**:
  - 複数スポットに跨る聖域群（上宮・中宮跡・下宮、沖津宮・中津宮・辺津宮等）に明示的 `part_of`（`parentComplexId`）を導入するか
