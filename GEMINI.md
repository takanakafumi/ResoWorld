# ベテランエンジニア開発原則 & 完了定義 (Veteran Engineering Standards & Definition of Done)

本リポジトリで作業するすべてのエージェント（Antigravity / Gemini / Subagents）は、以下のエンジニアリング規範を厳格に遵守すること。
対症療法的な「もぐらたたき」や「中途半端な移行」を排し、常に高凝集・疎結合・宣言的なコードベースを維持すること。

---

## 1. コア原則 (Core Principles)

### ① もぐらたたき禁止（Declarative First / No Whack-a-Mole）
- **禁止事項**: 地名・人物・ノードの照合不具合が発生した際、コード内に `if (targetName.includes("特定地名"))` などの手続き型分岐を継ぎ足して対処することを厳禁とする。
- **遵守事項**: 照合はすべて宣言的データで解決すること。
  1. ノードの `aliases`（別名リスト）への追加
  2. ナレッジパックの `explorationQuestions` や `primarySpotId` への定義
  3. 共通ルール辞書（`CANDIDATE_BRIDGE_RULES`）への追加
  修正時は、必ず「水平展開（同種の他のノード・トピックでも同様に解決されるか）」を検証すること。

### ② ゼロ・ストラグラ原則（移行の完全徹底 / Zero Stragglers）
- **禁止事項**: 新しい汎用アーキタイプや共通基盤を導入した際、数件のトピックだけ個別コンポーネントやレガシーレンダラーに残す「中途半端な並行稼働」を禁止する。
- **遵守事項**: 移行を行う場合は 100% のトピック・モジュールを新アーキテクチャに適合させ、旧来の個別コードや分岐を同ターン内に完全撤去すること。

### ③ ボーイスカウトルール（来た時よりも美しく / Clean-As-You-Go）
- **禁止事項**: 新コードを追加した後に、不要になった旧関数・旧コンポーネント・使われなくなった型定義を「念のため」残すことを禁止する（ゾンビコードの発生防止）。
- **遵守事項**: 変更を加えたファイルは、未使用の imports、デッドコード、重複する局所辞書を同一コミット内で完全にクリーンアップして完了とすること。

### ④ マジックナンバー・固定IDのハードコード禁止
- **禁止事項**: ノード未選択時のフォールバックとして `"himiko"` や `"munakata-triad"` 等の特定文字列を直書きすることを禁止する。
- **遵守事項**: `projection.nodes[0]?.id` を用いて動的にフォールバックすること。
- **禁止事項**: SVGなどの固定描画座標 `{ x: 100, y: 200 }` をコード内にハードコードすることを禁止する。すべてのトピックは認知アーキタイプ（DAG層化、同心円軌道、ファクション自動整列等）の動的幾何計算で描画すること。

### ⑤ 対称性と不変条件の保護（Symmetry & Invariants）
- **対称性**: コンポーネントの引数や戻り値に非対称な例外（例: あるレンズにだけ異なるスポット配列を渡すなど）を作らない。
- **Plan A 不変条件**: 神格・概念・集団ノードがクリックされた際、無関係な現地スポットへ不用意にカメラが移動しないこと（同名神社などの正当な根拠がある場合のみフォーカス）。

### ⑥ 構造的パフォーマンス保証と事前実体化（Zero-Runtime Heavy Search / ADR-0021）
- **禁止事項**: React コンポーネントやカスタムフックのレンダリングパス（`useMemo` やイベントハンドラ内）で、全クレーム・全スポット・全パックを多重ループ走査・照合・正規化するコードを書くことを厳禁とする。
- **遵守事項**: 知識グラフの照合・トピック所属・観点ブリッジは、ビルド時または初期化時に $O(1)$ の静的ルックアップ辞書（Static Materialization）として実体化すること。UI が行うのは辞書のキー引き（`Map.get`）のみとする。

### ⑦ 不正状態の排除と単一FSM（Make Illegal States Unrepresentable / ADR-0021）
- **禁止事項**: モード、選択トピック、選択地層、選択ピンなどの状態を別々の `useState` に直積（$A \times B \times C$）として散乱させ、`useEffect` で相互に同期させようとすることを厳禁とする（ADR-0012 のアンチパターン）。
- **遵守事項**: ワークスペースの探索モード（垂直地層 STRATUM / 水平観点 LENS / 全体俯瞰 OVERVIEW）は、排他的直和（Tagged Union）を持つ単一の有限状態機械（FSM）としてモデル化し、不正な中間状態が型レベルで存在し得ない構造とすること。

### ⑧ 地図の純粋ディスプレイ端末化（Unidirectional Display Terminal / ADR-0021）
- **禁止事項**: MapLibre から React のビジネス状態へ逆流イベントを発行したり、MapLibre 自身にモードやフォーカスを管理させることを禁止する。
- **遵守事項**: MapLibre は React 状態を描画するだけの外付けディスプレイ（一方向プロジェクタ）に徹し、ユーザーの生入力（クリック座標）のみをアクションとしてディスパッチすること。

### ⑨ 実態と状態の混同禁止（No Status Pollution in Entity Properties）
- **禁止事項**: `kind`（種別）や `name`（名称）といったエンティティの実態・分類プロパティの中に、「候補」「要確認」「仮」「未定」などの運用ステータスやメタ情報を文字列として合成・埋め込むことを厳禁とする（例: `kind: "訪問地点候補"`, `name: "〇〇（候補）"` 等）。
- **遵守事項**: `kind` は常に「その場所が物理的・機能的に何であるか（神社、遺跡、橋、市場、駅など）」という客観的実態のみを記述すること。「訪問済みか / 未訪問か」などの状態は、必ず直交した専用のステータス属性（`mapRole` など）で表現し、実態の属性を汚染しないこと。

### ⑩ 関心事の直交性と境界侵犯の禁止（Orthogonal Concerns / No Boundary Leaks）
- **禁止事項**: 下流の判定ロジック（歴史的性格や地層判定）が、UI編集フラグや座標取得などの別レイヤーの運用ステータス（`positionStatus` など）を借用・推測の材料として越境参照することを厳禁とする。
- **遵守事項**: 「行動の事実（訪問の有無: `mapRole`）」「位置の精度（座標確定度: `positionStatus`）」「歴史的性格（地層・聖域の性格: `SpotEpistemicNature`）」はそれぞれ完全に独立した関心事（直交軸）として設計し、判定は正本属性（Single Source of Truth）のみを参照すること。

### ⑪ 文字列パースによる状態推測の禁止（No Stringly-Typed State Sniffing）
- **禁止事項**: `if (spot.kind.includes("候補") || spot.name.includes("候補"))` のように、自由文字列の中に特定のキーワードが含まれているかどうか（部分一致）でシステムの重要ステータスを判定・分岐させるコードを書くことを厳禁とする。
- **遵守事項**: 状態判定はすべて、型定義された排他的な値（Enum / Tagged Union）の完全一致（`===`）のみで行うこと。

### ⑫ 合成モック依存テストの禁止と一筆書きスライス検証（No Synthetic State Mocks / End-to-End State Slice）
- **禁止事項**: ユーザーの操作や副作用（カメラ移動、選択同期、パネル開閉など）を検証する際、純粋関数の引数に手動で都合よく合成した状態オブジェクト（`selection: { ... }` 等）を直接注入するだけのテストをもって「動作確認完了」と見なすことを厳禁とする。
- **遵守事項**: UIアクション・副作用の改修時は、必ず「UIが実際に発行するイベント」を Reducer に通し、その結果から投影（Projection）、副作用コマンド決定（Command Decision）までが一筆書き（End-to-End）で正しく伝播することを検証するスライステストを作成・通過させること。

### ⑬ FSMイベントにおける暗黙デフォルト値の禁止（Explicit Intent in State Events）
- **禁止事項**: システムの動作や副作用を大きく左右するプロパティをオプショナル（`flag?: boolean`）にして、Reducer 内部で暗黙のフォールバック（`?? true` 等）を適用することを禁止する。オプショナル型に依存すると、呼び出し元で指定を忘れても型検査を素通りし、サイレントな機能不全を引き起こす。
- **遵守事項**: 意図を左右するフラグは型定義で必須化（`flag: boolean`）し、呼び出し側に「維持するのか / 解放するのか」の意図をコンパイルレベルで常に明示させること（Make Illegal States Unrepresentable）。

### ⑭ 二重空間の決定論的バインドと昇格不変条件（Deterministic Promotion & Bijective Binding Invariant）
- **禁止事項**: 現実の体験空間（Atlas: `spot-*`）と歴史の知識空間（Lens Node）のバインドや訪問状態の同期を、Claim の内部プロパティの有無や実行時の文字列推測・ファジーマッチに依存させることを厳禁とする。
- **遵守事項**: ある地点が Atlas で訪問済み（`mapRole === "visited-place"`）となった場合、対応するすべての Lens Node は決定論的に `visited: true` へ昇格し、かつすべての Frontier Suggestions（次の探索候補）から決定論的に即時消滅しなければならない。この三空間（Map / Lens / Frontier）の双射的一致は、ドメイン層の単一 SSOT（`resolveEntityVisitState`）によってのみ決定され、空間横断テストで保証すること。

### ⑮ 正規インポートパイプラインのバイパス禁止（No Ingestion Pipeline Bypasses）
- **禁止事項**: 正規のインポートコア関数（ドメイン実体化パイプライン）を経由せず、手続き型スクリプトで Claim や Spot の生 JSON を手書き・直接注入することを厳禁とする（スキーマエラー回避のために `role` や `kind` をアドホックに歪める主因となる）。
- **遵守事項**: すべての旅行記インポート・一括処理は、Web API とスクリプトで 100% 共有された単一のドメイン実体化モジュール（`materializeJourney` / `ingestTravelogue`）を経由すること。入力テキストから `observed_place` の自動割り当て、ハッシュ計算、双方向リンク付けまでを一筆書きで完結させ、手作業による意味論の破壊を防止すること。

### ⑯ 「候補」の多義性排除と直交語彙の強制（Orthogonal Candidate Taxonomies）
- **禁止事項**: UI表示、バッジ、型定義において、異なる関心事のステータスに「候補」という単一の単語を多重定義して流用することを禁止する。
- **遵守事項**: 行動事実（`visited-place` / `unvisited-place`）、探索提案（`frontier-suggestion` 表示: `⚑ 次の探索候補`）、座標確定度（`confirmed` / `approximate` 表示: `位置確認中`）、史料批判性格（`probable_ancient` 表示: `🏛️ 古層伝承地` ※「古層候補」という紛らわしい表記を廃止）の語彙と型を完全直交化し、認知的混同を元から断つこと。

### ⑰ 一次体験記録における観察事実の強制実体化（Mandatory Observation in Field Travelogues）
- **禁止事項**: 旅行記（現地訪問の一次記録）から Claim を生成する際、LLM や抽出エンジンの出力に依存して `places[].role` に `observed_place` が欠落したまま（`subject_place` 等のみで）データセットに登録することを厳禁とする。
- **遵守事項**: 正規インポートパイプライン（`materializeJourney` 等）は、取り込み対象が現地訪問・旅行記である場合、主訪問地（タイトルやヘッダーに指定された場所、または訪問ログセクションの対象地）に紐づく Claim の `places` に対し、決定論的に `role: "observed_place"` を付与・補正すること。LLM の出力の揺らぎをパイプラインの決定論的バリデーションで吸収すること。

### ⑱ 不具合報告における構造的因果律の提示（Structural Root-Cause Accountability）
- **禁止事項**: 不具合や不整合の指摘を受けた際、「IDがずれていました」「文字が違いました」といった表面的な直接事象のみを報告し、対症療法的にパッチを当てることを厳禁とする。
- **遵守事項**: 原因報告は必ず以下の3階層で構造的に解明し提示すること：
  1. **仕様レイヤ**: 概念・語彙・ライフサイクルの定義にどのような曖昧さ・多義性・矛盾があったか。
  2. **設計・型レイヤ**: なぜその不整合が型検査（TypeScript）やアーキテクチャ境界をすり抜けてランタイムまで到達できたのか（Make Illegal States Unrepresentable の観点）。
  3. **検証レイヤ**: なぜ既存のテストスイートや CI で検知できなかったのか。
  報告と同時に、必ず「再発防止のための構造的ガード（型または不変条件テスト）」をセットで提案・実装すること。

### ⑲ データセット二重正本の同期不変条件（Bi-directional Dataset Sync Invariant）
- **禁止事項**: Webアプリ用データ（`apps/web/src/data/published-review-dataset.json`）だけ、あるいは正本データ（`data/imports/review/travel-atlas.yamatai.json` および `tomono-review-draft.json`）だけを更新し、両者間に不整合・差分を放置することを厳禁とする。また、古いローカル正本でリモート更新を無条件上書きすることも禁止する。
- **遵守事項**: クラウド（Remote Agents）と自宅PCのいずれでスポット・クレーム・ジャーニーを更新した場合も、必ず `npm --prefix apps/web run sync:dataset`（双方向同期・誤上書き防止ガード付き、必要に応じ `--to-published` / `--from-published` を明示）を実行して三ファイルを 100% 同期させ、`npm --prefix apps/web run build:pages` を実行しても `git status` に予期せぬ差分が発生しない状態および不変条件テスト（`dataset-sync-invariants.test.ts`）がパスする状態を維持すること。なお、個人用の旅行記原稿（`/旅行記/`・`/考察/`）やローカルLLM設定（`.env.local`）、作業バックアップ（`data/imports/*.before-*` 等）は引き続き `.gitignore` で除外し、機密やローカルパスをデータセットJSONに含めないこと。

### ⑳ プロダクト思想・実態整合性と波及点検（Product Policy Alignment & Ripple Check）
- **前提思想**: ResoWorld は特定地域の観光案内ではなく、「現地を歩いた一次体験（旅）」と「歴史地層（STRATUM）・観点（LENS）」を結びつけて場所同士のつながりを読み解く広域フィールドワーク・アトラスである。地域や記録は旅を重ねるごとに拡張され、すべての旅は単一の知識空間に統合される。
- **禁止事項**: 初期データの名残（特定地名を固定したタイトル等）や、UI変更・機能撤去によって実態と乖離した周辺のラベル・ステップ番号・案内文を放置することを禁止する。
- **遵守事項**: 機能・UI・データセットを変更した際は、周辺のタイトル・見出し・ステップ表記・説明文が**現在のデータ実態と上記プロダクト思想に照らして矛盾・陳腐化していないか**を必ず波及点検（Ripple Check）し、違和感があれば放置せずユーザーへ改善を提案（または同ターン内に整合修正）すること。

### ㉑ スナップショット件数ハードコード・テスト過剰適合の禁止（No Brittle Snapshot-Count Assertions / Semantic Invariants Only）
- **禁止事項**: 実運用データセット（`published-review-dataset.json`）・登録プロファイル群・LENSトピック一覧などの成長する正本データを対象とするドメインテスト・不変条件テストにおいて、`expect(report.matchedCount).toBe(3)` や `expect(SACRED_SITE_STRATIGRAPHY_PROFILES).toHaveLength(33)`、`expect(factionTopics).toHaveLength(9)` のように**「現時点のスナップショット件数（マジックナンバー）」を完全一致で固定すること**を厳禁とする。件数固定テストは、正当なデータ拡充やドメインモデル進化を「既存テストが落ちるから」という本末転倒な制約で阻害する原因となる。
- **遵守事項**:
  1. **意味的不変条件（Semantic Invariants）での検証**: 正本データ・レジストリを検証するテストでは「現在の総数や地点層数の固定値」ではなく、**成立すべきドメイン性質**をアサートすること（例: すべてのマッチ層が有効な `basis` を持つこと、主座から衛星へ `historical_source` が漏洩していないこと、`ritsuryo` や古層などの非該当層へ誤流入していないこと、IDの一意性・スキーマ完全性・最低件数下限 `toBeGreaterThanOrEqual(N)`）。
  2. **例外（閉じた単体テスト用フィクスチャ）**: テストコード内に明示定義された小規模なインラインモック入力に対して決定論的出力長を検証する純粋単体テストは例外とする。
  3. **CI 静的ガードの維持**: 新規プロファイルやLENS追加時に件数ハードコードが混入しないよう、`architecture-invariants.test.ts` による静的検査を維持すること。

### ㉒ 地図線分の空間的適格性原則（Spatial Line Legitimacy / ADR-0028）
- **禁止事項**: 物理的な移動行程・連続地形回廊・流通チェーン・仮説ルートではない概念対比、資料館同士の比較、同一境内の社殿関係を `displayMode: "line"` で結ぶことを厳禁とする。また、3地点未満の構成要素に `displayMode: "hull"` を設定したり、描画処理で3頂点未満の `"hull"` を暗黙の折れ線（polyline）へフォールバックさせることも禁止する。
- **遵守事項**: 地図上に「線」を描画するのは実際に軌道・連続経路を辿る意味がある関係に限定し、概念比較や境内連携は `"focus-only"`（オーラ発光＋説明カード）、面的領域（3地点以上）は `"hull"` / `"perimeter"` を選択すること。[`projectConnectionGeometry`](apps/web/src/app/review/use-connection-lines.ts) は3頂点未満の `"hull"` に対して `{ segments: [] }` を直接返し、線へ退行させないこと。

### ㉓ トピックスコープの厳格一致と単一情報源（Strict Topic Scoping & No Cross-Topic Bleed / ADR-0028）
- **禁止事項**: 接続データの `topicId` や `lensId` の欠損・不整合を隠すため、UIフック側で `spotIds` の部分一致等による推測フォールバックを行い他トピックへ線や面を漏れ出させることを厳禁とする。また、実際の旅程ではない LENS テーマ軸を `connectionKind: "itinerary"` として全体俯瞰へ流出させることも禁止する。
- **遵守事項**: UI（[`useAtlasKnowledgeConnections`](apps/web/src/app/review/use-atlas-knowledge-connections.ts)）と不変条件テスト（[`all-lens-topic-integrity.test.ts`](apps/web/src/domain/lenses/all-lens-topic-integrity.test.ts)）は単一の厳格判定 `(lensId, topicId)` を共有すること。個別スポット詳細専用の接続は `topicId: null` とし、`topicId` を持つすべての接続・候補は `registeredLensTopics` の実在IDおよび `perspectiveId` と厳密に一致させること。

### ㉔ 地図浮動UIの閉じる操作・重ね順・モバイル対称性（Floating Map UI Symmetry / ADR-0028）
- **禁止事項**: 一部の浮動パネルだけに閉じる操作・高 `z-index`・モバイル幅制約を設け、他種カード（`.mapArtifactCard`・`.mapSpotInspector`・`.mapSuggestionInspector`・モバイル選択バー）が閉じられない、他UIやピンの背後に隠れる、あるいはモバイルで選択結果が見えず解除できない非対称状態を放置することを厳禁とする。
- **遵守事項**: すべての地図上浮動カードは (1) 統一規格（`28px × 28px`）の `×` ボタンおよび競合しない段階優先 `Escape` キー解除を備えること、(2) 最前面 UI レイヤ（`z-index >= 30`、ドラッグ時 `32`、`.eraRail` より前面）に配置すること、(3) モバイルでも画面収まり制約と「地点・候補・接続」の全種別に対する表示・閉じる操作を対称に提供すること。

### ㉕ 5大LENSの意味境界と空間スケール明示宣言（Lens Semantic Boundaries & Explicit Spatial Scale / ADR-0029）
- **禁止事項**: 5大LENS（`mythology`＝神話物語・神統譜 / `religion`＝実在社寺の祭祀空間・信仰分布・制度 / `route`＝連続移動・航路・官道・交易路 / `politics`＝統治構造・社会基盤・地域比較 / `people`＝人物・氏族相関）の境界を曖昧なままトピックを配置すること、および `spatialScale`（`regional` / `national`）をトピックIDの文字列部分一致で推測することを禁止する。また、未使用の `TopicFocus` キーを放置することを禁止する。
- **遵守事項**: 新規・既存すべてのトピックは ADR-0029 の意味境界に従って単一の主レンズへ配置し、`spatialScale` は型レベルで明示宣言すること。`TopicFocus` は全キーが利用される状態を維持し、LENS変更時は [`atlas-lens-directory.tsx`](apps/web/src/app/review/atlas-lens-directory.tsx) の案内文・ハイライトも同時に整合させること。

### ㉖ トピック情報密度ガードと単一正本レジストリ（Topic Density Governance & Registry SSOT / ADR-0029）
- **禁止事項**: `mapConnections >= 4` または `mapConnections >= 3` かつ投影ノード数 `18` 以上の高密度トピックを `scopeClusters` 未設定のまま一括描画放置することを禁止する。また、`canonicalKnowledgePackTopicMappings`・`registeredLensKnowledgePacks`・`knowledgeMapRegistrations` の三重手書き管理によるレンズ・プリセットのドリフトを禁止する。
- **遵守事項**: レジストリ群は [`canonicalKnowledgePackTopicMappings`](apps/web/src/domain/lens-packs/knowledge-registry.ts) を単一正本（SSOT）として導出・整合させ、[`auditLensTopicGovernance`](apps/web/src/domain/lenses/taxonomy-governance.ts) および [`taxonomy-governance-invariants.test.ts`](apps/web/src/domain/lenses/taxonomy-governance-invariants.test.ts) によって継続的に自動検証すること。

### ㉗ STRATUM 時代地層判定ガバナンスと誤判定防止（Stratum Classification Governance / ADR-0030）
- **禁止事項**: STRATUM 地層判定（L1〜L5）において、(1) 構造化年代 `calendar.startYear/endYear` を無視した文字列正規表現依存、(2) 複数地点を跨ぐ別主語の広域まとめ Claim（`observation` / `hypothesis` / `synthesis` 問わず）による周辺スポットへの地層汚染、(3) 裸の `遺跡` / `山城` / `祇園` のような境界未保護の部分一致パターンによる古墳・古代山城・官衙・歌碑・近世城郭の誤分類、(4) 上宮／下宮・奥宮／里宮など物理的に別空間の複数拠点を同一 `SacredSiteStratigraphyProfile` の `primarySpotIds` に同居させること、および(5) 史料カテゴリ C（近世縁起・現代掲示）の `claimedOrigin` 記述で L1/L2 古層を自動成立させることを厳禁とする。
- **遵守事項**: 時代整合は `STRATUM_CALENDAR_YEAR_BOUNDS` の構造化数値レンジを優先し、広域まとめ Claim は `isUmbrellaCrossSpotClaim` で他地点から隔離すること。複数拠点聖域では単一主座原則を守り、従属拠点（下宮・里宮・神宮寺等）も一次史料・発掘報告に基づいて固有の時代地層が確認される場合は独立した `SacredSiteStratigraphyProfile` として分離定義すること。さらに [`auditStratumGovernance`](apps/web/src/domain/review/stratum-governance.ts)（7項目監査）および [`stratum-governance-invariants.test.ts`](apps/web/src/domain/review/stratum-governance-invariants.test.ts) により全スポットの違反 0 件を CI で継続保証すること。

---

## 2. タスク完了の定義 (Definition of Done)

タスク完了を報告する前に、エージェントは自律的に以下の品質ゲートを必ず通過すること：

1. **セルフレビュー（Diffチェック）**:
   `git diff` を点検し、手続き型の急場しのぎ、不要なデッドコード、未削除の型定義が残存していないことを確認する。
2. **型検査（Typecheck）**:
   `npm run typecheck` を実行し、TypeScript エラーが 0 件であること。
3. **一筆書きスライス検証（Integration Slice Verification）**:
   ユーザーの操作（クリック、選択、トピック切り替え等）やUI副作用に関わる改修を行った場合、UIアクション発火関数から Reducer、Scene 投影、副作用コマンド決定までが途切れず繋がっていることを保証する統合テスト（`workspace-stress-invariants.test.ts` 等）が存在し、パスしていること。
4. **不変条件・単体テスト（Vitest）**:
   `npm test` を実行し、全テストスイート（アーキテクチャ不変条件テストを含む）が 100% パスすること。
5. **プロダクションおよび静的エクスポートビルド（Next.js Build & Static Export）**:
   `npm run build` および GitHub Pages 用の静的エクスポートビルド `npm run build:pages` が警告・エラーなくクリーンに完了すること。
6. **データインポート時の三空間スモーク検証（Tri-Space Post-Ingestion Verification）**:
   旅行記やスポットの新規取り込み・更新作業を行った場合、対象スポットが (1) Atlas上で `visited-place` として登録・描画されること、(2) 関連するすべての Lens Topic でノードが `isVisited: true` と判定されること、(3) Frontier Suggestions（未訪問候補）から即時消滅していること、の三空間整合性をテスト（`cross-space-visit-invariants.test.ts` 等）または検証スクリプトで実行・確認してから完了報告とすること。
7. **リモート同期（Remote Sync & Push）**:
   ユーザーから実装・反映の承認が出ているタスクの完了時は、必ず `git push origin main` を自律実行し、ローカルとリモートが完全に一致していること（`Your branch is up to date with 'origin/main'`）を確認すること。Push 漏れによるデプロイ未反映を禁止する。
8. **リリーストレーサビリティの提示（Release Traceability）**:
   タスク完了報告時には、必ずプッシュした最新コミットハッシュの先頭7文字（例: `V-7B5F369`）を明示し、ユーザーが GitHub Pages の画面右上のバージョン表記と照合できるようにすること。
