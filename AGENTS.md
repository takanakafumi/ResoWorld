# ベテランエンジニア開発原則 & 完了定義 (Constitutional Standards & Definition of Done)

本リポジトリ（ResoWorld）で作業するすべてのエージェントは、対症療法・中途半端な移行・設計境界の汚染を排し、高凝集・疎結合・宣言的なコードベースを維持する。本ファイルが開発規範の単一正本（SSOT）である。

---

## 1. 9つの憲法原則（原則0 + 8本柱 / Core Constitutional Pillars）

### 0. 意味先行・目的手段逆転の禁止（Semantics-First / Anti Means-Ends Inversion）
- **禁止**: 「0件が多いから未検出社寺に一律の仮ポイント（+1）を付与する」「特定地点との差がつかないから安易に新層（L6等）を追加する」「スコアを上げるために根拠の異なる概念（祭神名と古典物語、本宮通史と奥宮単体等）を混ぜる」など、数値合わせ・見た目の調整（手段）を先に置いてドメインの意味を歪めること。
- **遵守**: 指標や分類に違和感を覚えた際は必ず **(1) その概念は現地フィールドワークと信仰史において本来どういう意味・役割を持つか** → **(2) どの直交軸・どの粒度（単体評価・土台属性・複合聖域の共鳴）で受け止めるべきか** → **(3) 既存データの取りこぼし・語彙バイアス・モジュール分断がないか** の順に問い直し、「意味モデル → 型・境界 → 判定ルール・UI」の一方向で設計する。
- **文献補完ガバナンス 4原則**（[ADR-0030](docs/decisions/0030-stratum-classification-governance-and-anti-false-positive-guards.md) 基準 9）: ① **歩行・問い起点**（`visited-place` と現地の問いのみ調査、未訪一括収集禁止）/ ② **Layer 2 厳格分離**（`SacredSiteStratigraphyProfile` のみ格納、Layer 1 旅行記 `Claim` 混入禁止）/ ③ **公的・書誌史料批判**（自治体文化財・神社公式・発掘報告・公的神社誌・古典/近世地誌のみ採用、後世社伝は重み C 分離）/ ④ **余白 `時?` 保持**（根拠不足の現役社寺を下駄履かせせず `eraCount = 0` のまま `時0`［現代/景観］と識別表示）。

### 1. 宣言的データ優先・固定値排除・水平展開（旧 ①④）
- **禁止**: 地名・人物・ノード照合の不具合に対し、`if (name.includes("特定地名"))` 等の手続き型分岐（もぐらたたき）をコードへ継ぎ足すこと、フォールバックに `"himiko"` 等の固定IDを直書きすること、SVG座標 `{ x, y }` をハードコードすること。
- **遵守**: 照合は `aliases` / `explorationQuestions` / `primarySpotId` / `CANDIDATE_BRIDGE_RULES` の宣言的データで解決し、修正時は同種ノードへ水平展開する。未選択フォールバックは `projection.nodes[0]?.id` 等で動的に決定し、配置は認知アーキタイプの動的幾何計算で行う。

### 2. ゼロ・ストラグラ & クリーンアップ徹底（旧 ②③）
- **禁止**: 新基盤・汎用アーキタイプ導入時に一部トピックだけ旧コードへ残す並行稼働、および不要になった旧関数・旧コンポーネント・未使用 import・重複辞書を「念のため」残すこと。
- **遵守**: 移行は同一ターン内に 100% 完遂し、変更ファイルは変更直後にデッドコードゼロへ清掃する（Boy Scout Rule）。
- **3階層リファクタリング（仕様 → 設計・型 → コード＆テスト）**: リファクタリングは必ず「① 仕様レイヤ（語彙・概念・単一正本の再定義）→ ② 設計・型レイヤ（境界・型・プリセット・UI到達導線の1対1整合）→ ③ コード＆旧テストレイヤ（死蔵ファイル・旧モード・テストのみで延命される Test-Locked Legacy の完全削除）」の順で完遂する。
- **Replace-and-Retire 原則**: 新仕様・新型・新モジュール・新パックを導入する際は、置き換え対象となる旧仕様・旧ドキュメント（[`docs/README.md`](docs/README.md) Tier 3 `Historical Archive` 化）・旧シンボル・旧 JSON パック・旧テストを同一変更内で必ず廃止（Retire）し、ADR に `Retires / Supersedes` と `CI Guard` を明記する。

### 3. 単一FSM・一方向描画・事前実体化 O(1)（旧 ⑤⑥⑦⑧）
- **禁止**: モード・トピック・地層・選択を個別 `useState` に直積散乱させて `useEffect` で同期すること、MapLibre から React ビジネス状態へ逆流イベントを発行すること、レンダリングパス（`useMemo`/ハンドラ内）で全クレーム・全スポットを多重走査すること、無関係な神格ノードクリックで現地へカメラ移動させること（Plan A 違反）。
- **遵守**: ワークスペース状態は単一の排他的直和（Tagged Union FSM）で表現し、MapLibre は生入力（クリック座標）のみを送出する純粋ディスプレイ端末に徹する。照合・所属・ホバー索引は初期化時 $O(1)$ ルックアップ辞書へ事前実体化する。API 引数・戻り値の対称性を保つ。

### 4. 直交モデリング・根拠データ優先・文字列推測禁止（旧 ⑨⑩⑪⑬⑯ + 根拠優先原則）
- **禁止**: `kind` / `name` 等の物理実態プロパティへ「候補」「要確認」「仮」などの運用状態を混入させること、`kind.includes("候補")` のような文字列部分一致で重要状態を判定すること、下流判定がUIフラグ（`positionStatus` 等）を越境借用すること、FSMイベントの意図を左右するフラグを省略可能（`flag?: boolean`）にすること、「候補」という単語を異なる関心事（行動/提案/座標/史料）で使い回すこと。
- **遵守**: 「物理分類（`kind` / `siteCategory`）」「行動事実（`visited-place` / `unvisited-place`）」「位置確定度（`positionStatus`: `位置確認中`）」「座標根拠（`coordinateSource`）」「探索提案（`⚑ 次の探索候補`）」「史料性格（`probable_ancient`: `🏛️ 古層伝承地`）」を完全直交化し、判定は型定義 Enum の `===` のみ・FSMフラグは必須 `boolean` で意図を強制する。
- **根拠データ優先 & 検査ツール都合の逆流禁止（Provenance-First / No Tool-Driven Ontology Leak）**: 座標や史実の正確性は入口での一次根拠（`coordinateSource`・一次史料）の強制付与で担保し、外部検査ツールの判定都合（例: 逆ジオコーダのポリゴン内外＝陸/海判定）をドメインエンティティの属性（`spatialMedium` 等）へ逆流させない。検査ツールは保護的な助言セーフティネットに留める。

### 5. 正規パイプライン・三空間の双射一致（旧 ⑭⑮⑰）
- **禁止**: `ingestTravelogue` / `materializeJourney` をバイパスしてスクリプトや手作業で Claim / Spot 生JSONを直接注入すること、現地訪問（旅行記）の Claim から `places[].role === "observed_place"` を欠落させること、Atlas と LENS の訪問状態同期を文字列ファジーマッチへ依存させること。
- **遵守**: すべての取り込みは共有パイプライン経由で `observed_place` と SHA-256 引用検証を決定論的に実体化する。Atlas で `visited-place` となった地点は単一 SSOT（`resolveEntityVisitState`）によりすべての LENS ノードを `visited: true` へ昇格させ、Frontier 候補から即時消滅させる（三空間の双射一致）。

### 6. 正本同期・プロダクト思想と波及点検（旧 ⑲⑳）
- **前提**: ResoWorld は特定地域の観光案内ではなく、現地歩行の一次体験と歴史地層（STRATUM）・観点（LENS）を結ぶ広域フィールドワーク・アトラスである。
- **遵守**: 3ファイル正本（`apps/web/src/data/published-review-dataset.json`、`data/imports/tomono-review-draft.json`、`data/imports/review/travel-atlas.yamatai.json`）は常に `sync:dataset` で 100% 同期させ、ローカル絶対パス（`/home/...` 等）や機密を含めない。機能・データ変更時は周辺タイトル・見出し・説明文が思想や実態と乖離していないか波及点検する。

### 7. 意味的不変条件テスト・一筆書きスライス検証（旧 ⑫㉑）
- **禁止**: 手動で合成した状態オブジェクトを純粋関数へ渡すだけのテストでUI操作を検証済みと見なすこと、および成長する正本データ・プロファイル・トピック数を対象とするテストで `toHaveLength(33)` 等のスナップショット件数ハードコードを行うこと。
- **遵守**: UI操作・副作用は「UIイベント発行 -> Reducer -> Scene投影 -> Command決定」を一筆書き検証するスライステストで保証する。正本・レジストリテストは成立すべきドメイン性質（意味的不変条件）と最低下限のみで検証する。

### 8. 構造的因果律による不具合報告（旧 ⑱）
- **禁止**: 不具合指摘に対し「IDがずれていた」「文字が違っていた」等の表層事象のみを報告し、対症療法パッチを当てること。
- **遵守**: 必ず (1) **仕様レイヤ**（語彙・定義の曖昧さ）、(2) **設計・型レイヤ**（なぜ型/境界を通過したか）、(3) **検証レイヤ**（なぜ CI で検知できなかったか）の3階層で根本原因を提示し、再発防止の構造的ガードを同時実装する。

---

## 2. ドメイン固有ガバナンス索引（ADR & CI 不変条件 / 旧 ㉒〜㉗）

詳細なドメイン設計規範・監査ロジック・数値境界は各 ADR と専用 Vitest 不変条件スイートを単一正本とする（ここに本文を重複展開しない）。

| 領域（旧番号） | 要旨 | 設計正本 (ADR / 実装) | 自動検証スイート (CI Guard) |
| --- | --- | --- | --- |
| **地図可視化・UX**（旧 ㉒㉓㉔） | 非移動関係の `"line"` 禁止・3頂点未満 `"hull"` の線退行禁止 / `(lensId, topicId)` 厳格スコープ / 浮動パネル `28px` 閉じる操作・`z>=30`・モバイル対称性 | [ADR-0028](docs/decisions/0028-map-visualization-and-ux-principles.md) / [`use-connection-lines.ts`](apps/web/src/app/review/use-connection-lines.ts) | [`all-lens-topic-integrity.test.ts`](apps/web/src/domain/lenses/all-lens-topic-integrity.test.ts) |
| **5大LENS分類・密度**（旧 ㉕㉖） | 5大LENS意味境界・`spatialScale` (`regional`/`national`) 明示宣言 / 高密度トピックの `scopeClusters` / レジストリ単一正本 SSOT | [ADR-0029](docs/decisions/0029-lens-topic-semantic-taxonomy-and-governance.md) / [`knowledge-registry.ts`](apps/web/src/domain/lens-packs/knowledge-registry.ts) | [`taxonomy-governance-invariants.test.ts`](apps/web/src/domain/lenses/taxonomy-governance-invariants.test.ts) |
| **STRATUM 地層判定**（旧 ㉗） | `calendar.startYear/endYear` 優先 / 広域まとめ Claim 隔離 / 境界保護パターン / 単一主座原則 / 史料Cの古層誤成立防止（9項目監査） | [ADR-0030](docs/decisions/0030-stratum-classification-governance-and-anti-false-positive-guards.md) / [`stratum-governance.ts`](apps/web/src/domain/review/stratum-governance.ts) | [`stratum-governance-invariants.test.ts`](apps/web/src/domain/review/stratum-governance-invariants.test.ts) |
| **座標根拠・SSOT整合**（Issue #60/#61/#63） | 全Atlas検証済み `coordinateSource` 100%必須 / Atlas⇔LENS `<= 0.5km` 整合 / GSI逆引きは助言CLIに限定 / `sync:check` CI強制 | [ADR-0031](docs/decisions/0031-coordinate-provenance-and-advisory-audit.md) / [`coordinate-provenance.ts`](apps/web/src/domain/map/coordinate-provenance.ts) / [`audit-coordinates.ts`](apps/web/scripts/audit-coordinates.ts) | [`coordinate-integrity-invariants.test.ts`](apps/web/src/domain/map/coordinate-integrity-invariants.test.ts) |
| **垂直二軸直交（時代層⇄祈り層）** | 時代軸 L1 純化 / 聖域・基盤2トラック / 祈り層 P1–P5 独立根拠・古墳開放評価・引用モチーフ分離（5項目監査） | [ADR-0032](docs/decisions/0032-dual-vertical-stratum-era-and-devotion-orthogonality.md) / [`devotion/governance.ts`](apps/web/src/domain/review/devotion/governance.ts) | [`devotion-governance-invariants.test.ts`](apps/web/src/domain/review/devotion-governance-invariants.test.ts) |
| **本番到達性・LENS 5層双射** | Next.js App Router + CLI からの本番到達性 + TS AST シンボルレベル死蔵エクスポート監査 / JSON Knowledge Pack 双射 / Pack⇔Registry⇔Resolver⇔Guide⇔Visual 100% 双射 | [AGENTS.md](AGENTS.md) 原則2 / [`knowledge-registry.ts`](apps/web/src/domain/lens-packs/knowledge-registry.ts) | [`production-reachability-invariants.test.ts`](apps/web/src/domain/lenses/production-reachability-invariants.test.ts) |
| **オントロジー・仕様衛生（Spec Hygiene）** | 6層オントロジー・直交軸・[docs索引](docs/README.md) Tier 1–3・[ADRテンプレート](docs/decisions/_template.md)（`Retires / Supersedes` / `CI Guard`）・doc⇔code 数値整合（`O1–O9`） | [`docs/ontology.md`](docs/ontology.md) / [`core-ontology.ts`](apps/web/src/domain/ontology/core-ontology.ts) | [`ontology-invariants.test.ts`](apps/web/src/domain/ontology/ontology-invariants.test.ts) |

---

## 3. タスク完了の定義 (Definition of Done)

完了報告の前に、エージェントは以下すべての品質ゲートを通過すること：

1. **セルフレビュー & 漏洩チェック**: `git diff` で急場しのぎ・デッドコード・未使用 import・未登録 JSON パック・陳腐化ドキュメント（Replace-and-Retire 未完了、`docs/README.md` / `docs/ontology.md` との不整合）がゼロであり、`published-review-dataset.json` および `data/imports/` にローカル絶対パス（`/home/antigravity` 等）が含まれないこと。
2. **型検査**: `pnpm --dir apps/web run typecheck` がエラー 0 件で通過すること。
3. **一筆書きスライス & 全 Vitest 不変条件**: `pnpm --dir apps/web run test` が 100% パスすること（UI 操作・副作用変更時は統合スライス検証を含む）。
4. **本番 & Pages 静的ビルド + E2E**: `pnpm --dir apps/web run build`、`pnpm --dir apps/web run build:pages`、`pnpm --dir apps/web run test:e2e:pages` がすべてパスすること。
5. **三空間整合 & 3ファイル正本同期**: 取り込み・地点更新時は三空間（Atlas / LENS / Frontier）の整合と `pnpm --dir apps/web run sync:dataset` の同期完了（差分ゼロ）を確認すること。
6. **リモート同期（Push）**: 実装承認済みタスク完了時は `git push origin main` を実行し、`origin/main` と一致していること。
7. **リリーストレーサビリティ**: 完了報告にプッシュ済み最新コミットハッシュ先頭7文字（例: `V-XXXXXXX`）を明記すること。
