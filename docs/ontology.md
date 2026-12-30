# ResoWorld コア・オントロジー憲章 (Core Ontology Charter — Lv.1–Lv.3)

> **正本（Executable SSOT）**: [`apps/web/src/domain/ontology/core-ontology.ts`](../apps/web/src/domain/ontology/core-ontology.ts) / [`site-category.ts`](../apps/web/src/domain/ontology/site-category.ts) / [`sanctuary-complex.ts`](../apps/web/src/domain/ontology/sanctuary-complex.ts) / [`adr-index.ts`](../apps/web/src/domain/ontology/adr-index.ts) / [`ontology-audit.ts`](../apps/web/src/domain/ontology/ontology-audit.ts)  
> **CI 検証**: [`apps/web/src/domain/ontology/ontology-invariants.test.ts`](../apps/web/src/domain/ontology/ontology-invariants.test.ts)

本ドキュメントは、ResoWorld のコンセプト・データモデル・直交認識軸・全 ADR（0001–0033）・不変条件を **1 枚の軽量ドメインオントロジー（Lv.1）** として統合する索引・憲章である。RDF/OWL などの重量級セマンティックWeb基盤は採用せず、**TypeScript / Zod スキーマと CI 不変条件テストに直結した実行可能なオントロジー**として運用する。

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
    L5["5. 水平観点投影 (5大LENS × 5アーキタイプ)<br/>神話・信仰・移動・政治・人物の観点網を投影"]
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
| 4. 垂直地層投影 | `stratum-layer` | 垂直時代地層 (L1–L5) | `BASE_STRATA_DEFINITIONS` (`domain/review/stratum/model.ts`) | ADR-0018, 0021, 0026, 0030, 0032 |
| 4. 垂直地層投影 | `devotion-layer` | 垂直祈り層 (P1–P5) | `DEVOTION_LAYERS` (`domain/review/devotion/model.ts`) | ADR-0023, 0032 |
| 5. 水平観点投影 | `lens-topic` | 水平LENSトピック | `canonicalKnowledgePackTopicMappings` (`domain/lens-packs/knowledge-registry.ts`) | ADR-0008, 0010, 0017, 0021, 0029 |
| 6. 空間・フロンティア | `visit-state-binding` | 三空間双射バインド | `resolveEntityVisitState` (`domain/lens-packs/entity-visit-state.ts`) | ADR-0014, 0022, 0026 |
| 6. 空間・フロンティア | `map-connection` | 空間投影接続 | `ReviewAtlasConnection` (`domain/review/types.ts`) | ADR-0006, 0012, 0027, 0028 |
| 6. 空間・フロンティア | `exploration-frontier` | 次の探索候補 (Frontier) | `ReviewExplorationSuggestion` (`domain/review/types.ts`) | ADR-0014, 0022, 0026 |

---

## 3. 禁止される軸の混同（10の直交公理）

ResoWorld の設計品質は「似た概念を混ぜないこと（直交性）」によって支えられている。以下の 10 公理はコードおよび CI で強制される。

| 公理 ID | 軸 A | 軸 B | 不変条件（禁止される混同） | 根拠 ADR |
| :--- | :--- | :--- | :--- | :--- |
| `no-review-as-truth` | `reviewStatus`（掲載確認） | `epistemic` / `CertaintyTier`（確度） | ユーザーが `confirmed` にしても歴史的確証 A へ昇格させない | ADR-0002 |
| `no-claim-kind-as-source-nature` | `ClaimKind`（発話種別） | `SourceNature`（根拠由来） | 伝承の観察記録など発話形式と根拠由来を独立保持する | ADR-0003 |
| `no-candidate-polysemy` | `mapRole` / `positionStatus` | `HistoricalNature` / `Frontier` | 「候補」の多義流用を禁止。`B_BEDROCK_CANDIDATE` の表示は「古層伝承地」に統一 | ADR-0023, 原則⑯ |
| `no-chronology-collapse` | `targetEra`（記述対象年代） | `compilationEra` / `extantManuscriptEra` | 史料 C の主張年代や後世縁起を古代層 (L1/L2) 根拠へ直結させない | ADR-0018, 0023, 0030 |
| `no-journey-as-semantic-relation` | `ReviewJourney`（移動範囲） | `LensAssertion`（意味的歴史関係） | 同一旅行での訪問だけを根拠に歴史的接続線を引かない | ADR-0011, 0028 |
| `no-primary-precinct-bleed` | 主座（Primary Site） | 下宮・境内社・衛星社殿 | 1 プロファイルは複数スポットの主座を兼ねない。下宮等は固有根拠で判定 | ADR-0019, 0026, 0030 |
| `no-nonspatial-map-line` | 物理経路・流通網・仮説ルート | 概念対比・資料館比較・境内連携 | 物理移動を持たない関係を `displayMode: "line"` で結ばない | ADR-0027, 0028 |
| `no-tool-driven-ontology-leak` | `CoordinateSource` | 外部ツール空間判定（陸/海フラグ等） | 逆ジオコーダ都合の属性をドメインエンティティへ逆流させない | ADR-0031 |
| `no-era-as-devotion` | 時代層 (`StratumCode` L1–L5) | 祈り層 (`DevotionLayerCode` P1–P5) | 時代深度と祈りの凝集度・質的結晶を混同・優劣換算しない | ADR-0032 |
| `no-borrowed-motif-as-indigenous-devotion` | 土地固有の祈りの結晶 | 引用・模倣モチーフ（構想先行配置） | 他社・他宗派の引用・模倣要素を土地固有の祈り層 P1–P5 へ算入しない | ADR-0023, 0032 |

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

## 5. 全 ADR（0001–0033）のオントロジー配置

> 以下の網羅性は CI テスト（`Invariant O1`）で `docs/decisions/*.md` と 100% 突合される。新規 ADR 追加時は `apps/web/src/domain/ontology/adr-index.ts` への登録が必須。

- **1. 一次体験正本**: ADR-0001, ADR-0004, ADR-0007, ADR-0009, ADR-0011, ADR-0020
- **2. 基礎知識正本**: ADR-0005, ADR-0013, ADR-0015, ADR-0016, ADR-0019
- **3. 直交認識軸**: ADR-0002, ADR-0003, ADR-0023, ADR-0031
- **4. 垂直地層投影 (STRATUM)**: ADR-0018, ADR-0026, ADR-0030, ADR-0032
- **5. 水平観点投影 (LENS)**: ADR-0008, ADR-0010, ADR-0017, ADR-0021, ADR-0029
- **6. 空間投影・フロンティア**: ADR-0006, ADR-0012, ADR-0014, ADR-0022, ADR-0024, ADR-0025, ADR-0027, ADR-0028, ADR-0033

---

## 6. 段階導入で検証された効果（Lv.1 → Lv.2）と Lv.3 判断基準

### Lv.1 導入時に即時検知・是正された構造不整合
1. **原則⑯の用語ドリフト検知・解消**: `HISTORICAL_NATURE_META.B_BEDROCK_CANDIDATE` に残存していた旧表記「古層候補」を自動検知し、「古層伝承地」へ統一＋CI ガード化。
2. **LENS 関係ラベルの英語フォールバック根絶**: `LensRelationFamily`（13種）と `relation-presentation.ts`（旧6種のみ分岐）の乖離により全 Pack Assertion の **45.9%（275/599件）** が生英語 `snake_case` で表示されていた問題を、オントロジー全射辞書接続により **0%（100% 日本語意味ラベル化）** へ改善。
3. **ADR / 仕様ドキュメントの孤立・陳腐化ゼロ化**: Lv.1導入当時の全 30 ADR とコード参照先ファイルの実在性を CI で機械検証可能化。

### Lv.2 導入（`SiteCategory` 9分類統制語彙）で検知・解消された実不具合
113 種へ分散していた自由文字列 `ReviewAtlasSpot.kind` に対し、機械判定 SSOT として 9 分類の閉じた列挙型 [`SiteCategorySchema`](../apps/web/src/domain/ontology/site-category.ts) を導入し、全 210 スポットへ明示付与（100% カバレッジ・CI `Invariant O7` 強制）＋下流 4 モジュール（`spot-presentation.ts` / `stratum/eligibility.ts` / `entity-visit-state.ts` / `materialize-journey.ts` & `ingest-travelogue.ts`）を全面移行した。

| `SiteCategory` | 地図カテゴリ | 地層適格 | 非地層デフォルト理由 | 役割 |
| :--- | :--- | :---: | :--- | :--- |
| `shrine` | `shrine` (`社`) | ○ | — | 神社・神宮・大社・摂末社・奥宮 |
| `temple` | `temple` (`寺`) | ○ | — | 寺院・山岳霊場・修験僧坊跡・磨崖仏・伽藍跡 |
| `archaeological_site` | `archaeology` (`遺`) | ○ | — | 遺跡・古墳・官衙・古代山城・古代防衛施設 |
| `historic_site` | `historic` (`史`) | ○ | — | 近世城跡・旧宅・私塾・交易港・戦跡・石塔・歌碑 |
| `museum` | `museum` (`館`) | × | `museum_archive` | 博物館・歴史資料館・記念館・祈念館・追悼遺構 |
| `modern_religious` | `temple` (`寺`) | × | `modern_conception_religious` | 現代構想先行型宗教景観（宝満神宮寺等） |
| `natural_landmark` | `nature` (`景`) | ○ | `scenic_landscape`（0層時） | 山頂・海岸・展望地・霊泉・巨岩・岩窟 |
| `infrastructure` | `other` (`・`) | × | `modern_infrastructure` | 駅・港・橋・ホテル・温泉・道の駅・商業地区 |
| `area_region` | `area` (`域`) | × | `area_context` | 市町村・広域地域の地理コンテキスト点 |

**Lv.2 移行で解消された実プロダクション誤分類（代表例）**:
- 名称の「山」部分一致による誤分類: `福山城`（`景 → 史`）、`福山駅`・`福山のカラオケスナック`・`山村別館`（`景 → ・`）、`宝満山 中宮跡`（`景 → 寺`）
- 名称の「ホテル」部分一致による誤分類: `西院谷・亀石坊跡（岩窟ホテル跡）`（中世修験僧坊跡が `modern_infrastructure` 誤分類 → `temple` へ是正）
- 英語 `kind` 未対応による欠落: `いろは丸展示館(museum)`（`・ → 館`）、`正一位五社大明神(shrine)`（`・ → 社`）、`鞆の浦(historic_harbor)`（`・ → 史`）
- 複合名・寺院の誤分類: `宝満神宮寺`（`社 → 寺`）、`大聖院`（`社 → 寺`）、`水城`・`高良山神籠石`（`史 → 遺`）
- 地層除外辞書（`NON_STRATUM_KINDS` vs `INFRASTRUCTURE_KINDS`）の二重管理ズレ: `長門湯本`・`唐戸市場`・`関門橋` の適格性判定を完全統一し、[`eligibility.ts`](../apps/web/src/domain/review/stratum/eligibility.ts) を 246 行 → 94 行へ削減

### Lv.3 導入（`SanctuaryComplex` 複合聖域 `part_of` 階層モデルと双方向共鳴）
上宮・中宮跡・下宮、本宮・奥宮・御旅所・境内摂末社・旧別当寺院・神籠石など、物理的に複数スポットへ分かれる単一聖域群を [`sanctuary-complex.ts`](../apps/web/src/domain/ontology/sanctuary-complex.ts) に宣言登録し、O(1) 静的辞書（`SANCTUARY_COMPLEX_BY_SPOT_ID`）と 3 モード対称インスペクタカード（[`SanctuaryComplexCard`](../apps/web/src/app/review/sanctuary-complex-card.tsx)）、および [`complex-resonance.ts`](../apps/web/src/domain/review/devotion/complex-resonance.ts) による双方向共鳴索引を構築した。

- **登録複合聖域（17聖域群 / `SanctuaryStance` 5位相）**: 宝満山・竈門神社、香椎宮、厳島神社・弥山（宮島5摂末社を含む10地点統合）、高良大社・高良山、伊野・山田邑斎宮、皇石宮・小山田斎宮、志賀海・志賀島、太宰府天満宮、博多住吉神社、宇美八幡宮、宇佐・御許山、国東・六郷満山、筥崎宮・恵光院、名島神社・名島弁財天、鏡山・鏡神社、雷山・雷神社・千如寺、高祖山・高祖神社。各メンバーに `SanctuaryStance`（`primary_hub` 本宮・総合核 / `inner_core` 奥宮・純化核 / `functional_shrine` 分掌小宮 / `ritual_landmark` 祭祀遺構 / `historic_context` 関連史跡）を明示宣言する。
- **地層判定との直交保護・二段可視化**: `part_of` および `SanctuaryComplexResonance` は空間ナビゲーションと聖域全体の立体把握を担い、ADR-0030 基準 5（単一主座規則）による各スポット単体の層数・相数判定の独立性はそのまま厳格に維持したうえで、`historic_context`（神籠石・怡土城・古墳等）を含む聖域圏全体の時代地層和集合（`landscapeEraCount` / `landscapeEraCodes`）と祭祀区画合算（`unionDevotionCount`）を併記する二段可視化を提供する。
- **Lv.3 監査で同時検知・是正された実不具合**:
  - `stratigraphy-sumiyoshi` の主座 ID が旧 ID（`spot-sumiyoshi-jinja-fukuoka`）のまま残存し、`spot-sumiyoshi-hakata`（筑前国一宮 住吉神社）が従属扱いになっていたバグを是正。
  - `AtlasMapInspector` 内の旧ローカル辞書（`B_HISTORICAL_REORGANIZATION` 等の失効キー）を撤去し `HISTORICAL_NATURE_META` 正本へ統一。
  - 最後の `under_investigation`（`spot-import-166598d0` 鞆の浦・正一位五社大明神）を近世城下町鎮守（L5）として史料裏付け分類し、判定保留 **0 件**を達成。
  - 太宰府天満宮プロファイルに同居していた `天開稲荷社 奥の院` および未独立だった `高良山奥の院（水分神社）` をそれぞれ独立7項目プロファイルへ分離し、厳島境外5社を厳島聖域群へ統合した。
