# ADR-0032: 垂直 STRATUM 二軸直交アーキテクチャ（時代層 L1–L5 ⇄ 祈り層 P1–P5）と構成的分離規範

- Status: Accepted
- Date: 2026-12-06
- Related ADRs:
  - [`0021-dual-cognitive-orthogonality-and-fsm-architecture.md`](./0021-dual-cognitive-orthogonality-and-fsm-architecture.md)（垂直 STRATUM × 水平 LENS の認知直交）
  - [`0023-landscape-evolution-and-historical-nature-modeling.md`](./0023-landscape-evolution-and-historical-nature-modeling.md)（宗教景観の歴史的性格・構想先行型モデル）
  - [`0030-stratum-classification-governance-and-anti-false-positive-guards.md`](./0030-stratum-classification-governance-and-anti-false-positive-guards.md)（STRATUM 時代地層判定の9項目ガバナンス）

---

## 1. Context (背景と構造課題)

ResoWorld の垂直軸（STRATUM）は従来、時代堆積のみを測る 5 段階（L1 先史〜L5 近現代）を唯一のモノサシとして運用してきた。しかし現地探索と聖域データの蓄積に伴い、以下の**3つの構造的緊張**が顕在化した。

1. **時代深度と「祈りの凝集度」の混同**:
   - 香椎宮・筥崎宮・太宰府天満宮・宇美八幡宮など、時代起源は古墳〜平安期であっても、自然依代（綾杉・お潮井・飛梅・湯蓋の森）・民俗祭礼・領主庇護・国家祭祀・文化記憶のすべてが高密度に結晶している聖域が、時代層数だけでは他地点との比較上の厚みを表現できなかった。
2. **L1 時代純度と中世自然祭祀例外の衝突**:
   - 自然崇拝を取りこぼさないために中世文書初見の自然要素（綾杉・鎌倉神木等）を L1（先史・縄文〜弥生）へ特例算入（旧案 B）すると、「いつから物証・史料があるか」という時代軸の年代的厳密性が濁る問題があった。
3. **古墳・遺跡の混在と現代構想先行施設の論理的識別**:
   - 時代パターン一覧において、純粋な古墳・弥生遺跡等が神社と同じ「古層単独型」に混在して見づらくなっていた。また、`宝満神宮寺・根本山 宝満堂` のような現代新造の構想先行型宗教施設を、個別地点名のハードコードではなく構造的シグネチャとして論理的に炙り出す仕組みが必要となった。

---

## 2. Decision (決定内容)

### 2.1 垂直投影（Layer 4 `vertical-stratum`）の 3 直交軸化

垂直軸を単一モノサシから解放し、役割の異なる 3 つの直交次元で記述する：

1. **① 時代層 (`StratumCode`, L1–L5)**: 「いつから確かな考古物証・同時代史料が存在するか」を測る純粋な歴史深度。
2. **② 祈り層 (`DevotionLayerCode`, P1–P5)**: 「どのような質の祈り・祭祀・庇護が何種類その地に結晶しているか」を測る 5 相の宗教的凝集度（各相 0/1 の独立根拠判定とし、観察 Claim 件数による観察バイアスを排除する）。
3. **③ 現在の地表面 (`SurfaceHorizonKind`)**: 現代の現地歩行で触れる表層動態（変更なし）。

### 2.2 時代層 L1 の純化と 2 トラック分離

- **L1（先史・縄文〜弥生）の純化**: [`L1_ANCIENT_TEXTUAL_PATTERNS`](../../apps/web/src/domain/review/stratum/rules.ts) は 8 世紀以前の古典基礎文献（記紀・古代風土記・万葉集）のみに限定する。中近世の聖樹（綾杉・鎌倉期神木記録）・注連縄巨岩・洞穴・お潮井等は時代層 L1 から外して重み C 参考枠へ戻し、**直交軸「祈り層 P1（自然・依代）」で正当に顕在化**させる。
- **時代パターン一覧の 2 トラック分離**: [`classifyStratumTrack`](../../apps/web/src/domain/review/stratum-patterns.ts) が [`resolveSiteCategory`](../../apps/web/src/domain/ontology/site-category.ts) を用いて「**① 聖域の時代重層**（`shrine` / `temple` / `natural_landmark`）」と「**② 地域の考古・歴史基盤**（`archaeological_site` / `historic_site` 等）」へ決定論的に分離する。

### 2.3 祈り層（P1〜P5）の 5 相定義と古墳・構想先行施設の扱い

| Code | 相名 | 判定対象となる証拠実態 | 主な除外・境界ガード |
| :--- | :--- | :--- | :--- |
| **P1 `nature_vessel`** | 🌿 自然・依代 | 磐座・神体山・孤島・禁足地・御神木（綾杉/飛梅/湯蓋の森/榊の森等）・自治体指定天然記念物の境内樹（スダジイ/クスノキ/フジ/楓/観音杉/公孫樹/社叢等）・お潮井・霊石・霊泉 | `線刻石(?!棺)`、`亀石(?!坊)`、一般表現「鎮守の森」「境内社叢」や社名の裸「松」は除外 |
| **P2 `folk_ritual`** | 🎭 暮らし・民俗 | みあれ祭・放生会・蜷放生・管絃祭・玉せせり・和布刈神事・安産祈願・石人信仰・ふすべ・宮座等 | 広域まとめ Claim 隔離 |
| **P3 `lord_sect`** | 🏯 領主・教団 | 神仏習合・神宮寺・修験道・石室不動尊・平清盛・小早川/黒田/毛利/鍋島庇護・八幡五社等 | `権現(?!塚)` |
| **P4 `state_public`** | 👑 国家・公儀 | 勅祭社・勅使・廟号・延喜式名神大社・一宮・官幣/国幣社・敵国降伏・一次史料に基づく中世の公的な「異国降伏祈祷所/寺院/命令」・国家鎮護 | 全国一律の明治期「村社」は除外、非式内/式外否定文脈除外、神功皇后伝承等の重みC「異国降伏を祈願」記述は除外 |
| **P5 `narrative_memory`** | ✍️ 物語・記憶 | 記紀・古代風土記（祭祀文脈）・万葉集・新古今・『平家納経』・『高倉院厳島御幸記』・神功/道真/徐福伝承、および近代の忠魂社・忠魂碑・護国神社・招魂・出征軍人碑・戦没慰霊碑・機雷/戦利兵器奉納・日露/日清戦争の碑 | `(?<!続)風土記`、`筑紫(?:神\|社)`（水城「筑紫に大堤」誤一致防止）、世俗の戦争史解説は除外 |

- **古墳・遺跡の開放評価**: 時代パターンでは分離した `archaeological_site` も、祈り層では `siteCategory` で門前払いせず根拠実態のみで評価する。純粋埋葬・集落遺構（岩戸山古墳・王塚古墳等）は自然に `0/5` となる一方、石人信仰や石室不動尊を宿す**「祈られた古墳」**（石人山古墳・今里不動古墳・童男山古墳群）が `isDevotionalArchaeologicalSite: true` として自然に浮かび上がる。
- **現代構想先行シグネチャ（論理的炙り出し）**: 性格 `C_LATER_RECONSTITUTION × conception_driven` または引用・模倣モチーフ（`BORROWED_MOTIF_PATTERNS`）を 2 件以上持つ地点は、土地固有の祈り層を `0` に抑止する。その結果、`eraCount === 0 && devotionCount === 0 && borrowedMotifs.length > 0` という純粋な構造シグネチャにより、現代構想先行施設（例：宝満神宮寺・根本山 宝満堂）が地点名ハードコードなしに一意抽出される。

### 2.4 追加された直交公理（Forbidden Conflation Axioms #9–#10）

- `#9 no-era-as-devotion`: 時代深度（L1〜L5）と祈りの凝集度（P1〜P5）を混同・優劣換算しない。
- `#10 no-borrowed-motif-as-indigenous-devotion`: 他社・他宗派要素の模倣・引用モチーフ（香椎宮綾杉木片・宇佐八幡分霊等）を土地固有の祈り層へ算入しない。

### 2.5 祈りの構造深化（意味先行の5相拡充・奉斎神格土台・複合聖域共鳴）

P1–P5 の 5 相（5×5対称構造）の弁別力を守るため、祭神奉斎を 6 相目（一律 +1 のゲタ）や P5 へ無差別統合せず、以下の3層直交モデルで「祈りの意味的厚み」と「奥宮・小宮 ⇄ 本宮の連なり」を表現する：

1. **P1/P2/P5 の有名大社・有名人バイアス解除と基礎台帳連携**:
   - **P1（自然・依代）**: 水源瀑布・霊泉（無熱池）・岩穴石積み・愛敬の岩・招霊の木・再会の木・「山そのもの」の神域感覚など、名所名に偏らない自然依代を水平に拾う。
   - **P2（暮らし・民俗）**: 産育民俗・初寅祭・方除/八方除/良縁・市場/えびす守護・医薬/無病息災・水神/水利守護・山林労働・鎮魂/怨霊鎮撫など、生活世界の職能・守護祈願を水平に拾う。
   - **P5（物語・記憶）**: 記紀・有名人名ホワイトリストへの偏重を改め、土地固有の伝承・開基祖神・地名由来譚・即心上人/平家一門合祀/佐伯鞍職等の地域記憶統合を水平に拾う。
   - **神社基礎台帳の厳格連携（祈り軸限定）**: 時代層（L1–L5）の重みA/B/C基準は一切緩めない一方、祈り層（P1–P5）に限り [`SHRINE_DEITY_REGISTRY`](../../apps/web/src/domain/knowledge/shrine-deity-registry.ts) の厳格一致エントリを、推測・未確認除外ガードと公理 #10 保護付きで参照し、表示知識と判定エンジンの分断を解消する。
2. **祈りの土台（`DeityAnchor`）**:
   - 社寺が何を祀っているか（祭神・本尊）を P1–P5 スコアへ一律加算しない直交属性 `deityAnchor` として保持し、「奉斎神格は確認済みだが具体的祭礼・由緒相が未調査（P=0）」と「非祭祀遺構（P=0）」および「5相に結晶した社寺」を誠実に識別する。
3. **複合聖域の双方向共鳴（`SanctuaryComplexResonance`）と二段可視化**:
   - ADR-0030 基準 5（単一主座原則）による単体層数・相数の独立性を保ったまま、[`SANCTUARY_COMPLEXES`](../../apps/web/src/domain/ontology/sanctuary-complex.ts) の構造役割（`SanctuaryStance`: `primary_hub` / `inner_core` / `functional_shrine` / `ritual_landmark` / `historic_context`）から O(1) 共鳴索引を事前実体化する。
   - **本宮から見た厚み（単体 ⇄ 聖域圏全体の二段表現）**: 本宮自身の `E/P` に加え、`historic_context`（神籠石・怡土城・古墳等）を含めた聖域圏全体の時代地層和集合（`landscapeEraCount` / `landscapeEraCodes`）と祭祀区画合算（`unionDevotionCount`）を併記し、厳格分離後の「山・聖域全体としての象徴的な厚み」を可視化する。
   - **奥宮・小宮から見た厚み**: 単体 `P=1〜3` の奥宮（御許山大元神社・御山神社・勝馬沖津宮・宇美八幡宮奥宮・高良山奥の院・天開稲荷社奥の院等）を浅い地点として矮小化せず、「本宮と一対の奥宮・純化核（`inner_core`）」として位相差および聖域全体層数を明示する。
   - **地図可視化（4段階重み・気配と結界の二層表現・弁別的 `MapNatureFilter`）**: 単体スコア正本を改変せず、OVERVIEW/STRATUM 共通の事前実体化索引（[`sanctuary-map-overlay.ts`](../../apps/web/src/domain/map/sanctuary-map-overlay.ts)）で単体核と複合主座（圏合算 `effectiveEraCount / effectiveDevotionCount`）を対称な 4 段階（Tier 0〜3）へ投影する。複合聖域の面ジオメトリ（`circle` / `capsule` / `rounded-hull`、ADR-0028 準拠）は破線を排し、**霞の面＋層数に応じた極細実線の等高線（1〜3重）**で表現する。STRATUM 平常時はラベルを出さない `ambient` モードで気配を常時表示（軸に応じて時代層＝古金・祈り層＝藤紫、単層／マトリクス絞り込み時は非該当聖域をフェード）、OVERVIEW 平常時は非表示（`none`）でホバー・選択時のみ `focused`、地層/性格フィルタで `complex_only` 選択時のみ全 17 聖域群をラベル付き（`all-complexes`）で表示する。フィルタ語彙は旧 `ancient_only` / `sacred_only` を廃止し、`weighted_core`（重層拠点・核）/ `complex_only` / `ancient_confirmed`（性格Aのみ）/ `museums_only` / `candidates_only` / `viewshed_only` へ再編した。

---

## 3. Verification & Governance

- 判定エンジン・projection: [`apps/web/src/domain/review/devotion-types.ts`](../../apps/web/src/domain/review/devotion-types.ts)
- ガバナンス監査（5指標 0 違反強制）: [`apps/web/src/domain/review/devotion/governance.ts`](../../apps/web/src/domain/review/devotion/governance.ts)
- 自動不変条件テスト: [`apps/web/src/domain/review/devotion-governance-invariants.test.ts`](../../apps/web/src/domain/review/devotion-governance-invariants.test.ts)
- UI 二軸物差し切替: [`use-atlas-stratum-state.ts`](../../apps/web/src/app/review/use-atlas-stratum-state.ts) / [`stratum-landscape-lens.tsx`](../../apps/web/src/app/review/stratum-landscape-lens.tsx) / [`stratum-map-inspector.tsx`](../../apps/web/src/app/review/stratum-map-inspector.tsx)
