# ADR-0030: STRATUM 時代地層判定ガバナンスと誤判定防止の仕組み化 (Stratum Classification Governance & Anti-False-Positive Guards)

- Status: Accepted
- Date: 2026-11-22
- Related ADRs:
  - [`0012-single-workspace-fsm-and-stratum-lens.md`](./0012-single-workspace-fsm-and-stratum-lens.md)（STRATUM / LENS 探索モデル）
  - [`0029-lens-topic-semantic-taxonomy-and-governance.md`](./0029-lens-topic-semantic-taxonomy-and-governance.md)（LENS・トピックの意味境界とガバナンス自動化）
- Related Issues: `#49`, `#50`

---

## 1. Context (背景と課題)

ResoWorld の時代地層（STRATUM：L1 先史自然崇拝 〜 L5 近世藩政・近代再編）判定エンジン（[`stratum-types.ts`](../../apps/web/src/domain/review/stratum-types.ts)）は、Guard 1〜9 の積み上げによって主座・衛星分離や近世都市神社の古層誤流入を防いできた。
しかし、祇園山古墳〜高良山の探索記録取り込みに伴う全185地点横断監査により、以下の**4つの構造的脆弱性**がシステム全体に潜在していることが判明した。

1. **構造化年代（`calendar` 数値）の未活用と文字列推測リスク**:
   - `Claim.historicalTime` が `kind: "calendar"` として構造化された `startYear` / `endYear` を保持しているにもかかわらず、時代整合判定が自由文字列 `label` の正規表現にのみ依存していた（例: 境界未保護の `[89]\d{2}年` が `1879年` に誤一致するリスク）。
2. **広域まとめ Claim（3地点以上横断）の他地点汚染**:
   - `claimKind: "synthesis"` だけでなく、旅行記の総括として記録された `observation` / `hypothesis`（例: 8地点横断の `claim-fukuoka-020`、5地点横断の `claim-fcm-2026-018`・`claim-kashii-016`、4地点横断の `claim-dazaifu-024`）が、主語と無関係な周辺スポットへ他時代の語彙（`"弥生時代"`・`"防衛拠点"`・`"神仏習合"`・`"御霊信仰"` 等）を漏洩させていた。
3. **`spot_kind` の広すぎる部分一致による先史 L1 誤流入**:
   - `spot.kind.includes("遺跡")` が無条件に L1（先史・縄文〜弥生）へ分類されていたため、古墳（`船原古墳`）・古代官衙（`大宰府客館跡`）・文学碑（`香椎潟 万葉歌碑`）が先史層へ自動流入していた。
4. **危険な短語正規表現・アーキタイプ部分一致の再混入リスク**:
   - 裸の `/山城/` や `/祇園/` のような境界未保護の短語パターンが、`古代山城`・`福山城`・`祇園山古墳` を中世 L4 へ誤分類する構造的温床となっていたが、ルール辞書自体を継続検査する CI ガバナンス監査器が存在しなかった。

---

## 2. Decision (決定内容)

LENS における ADR-0029（[`taxonomy-governance.ts`](../../apps/web/src/domain/lenses/taxonomy-governance.ts)）と対になる形で、STRATUM にも **6つの統治基準** と純粋ドメイン監査器 [`auditStratumGovernance`](../../apps/web/src/domain/review/stratum-governance.ts) を制定し、CI 不変条件テスト（[`stratum-governance-invariants.test.ts`](../../apps/web/src/domain/review/stratum-governance-invariants.test.ts)）で違反 0 件を継続的に強制する。

### 基準 1: 構造化 `calendar` 年代レンジ優先評価（`STRATUM_CALENDAR_YEAR_BOUNDS`）

`Claim.historicalTime.kind === "calendar"` の場合、自由文字列 `label` の正規表現より先に構造化数値 `(startYear, endYear)` と以下の単一正本レンジ表で地層適格性を判定する（`AGENTS.md` 原則 ⑪）。

| Stratum (`StratumCode`) | 対象時代 | 許容 `calendar` レンジ |
|---|---|---|
| **`animism`**（L1） | 先史・縄文〜弥生 | `startYear <= 350` |
| **`ancient-state`**（L2） | 古墳〜飛鳥・奈良 | `endYear >= 200 && startYear <= 850` |
| **`ritsuryo`**（L3） | 律令・平安・延喜式・一宮 | `endYear >= 645 && startYear <= 1200` |
| **`syncretism`**（L4） | 平安〜中世・戦国 | `endYear >= 750 && startYear <= 1603` |
| **`modern-reconstruction`**（L5） | 安土桃山〜近世・近代 | `endYear >= 1550` |

`kind === "named"` の場合は双方向時代整合（近世近代→古代中世の遮断、および古代限定→中世近世・古墳飛鳥限定→先史L1の遮断）と数値境界 `(?<!\d)` を併用する。

### 基準 2: 広域まとめ Claim の地点隔離（`isUmbrellaCrossSpotClaim`）

`claimKind`（`synthesis` / `observation` / `hypothesis`）にかかわらず、以下をすべて満たす Claim は「広域まとめ・複数地点総括」とみなし、主語以外の地点の一次地層根拠（`claim_observation`）から隔離する：

1. `claim.places.length >= 3`（または `claim.claimKind === "synthesis" && claim.places.length >= 2`）
2. `claim.subject.type === "Place"` であり、`claim.subject`（`id` / `name`）が評価対象スポットと一致しない

※ 当該 Claim 自体はスポットの記録一覧・LENS・接続解説から消滅せず、**「地層判定の自動根拠」として他地点を汚染することのみを遮断**する。

### 基準 3: `spot_kind` 判定の厳格化（L1 非先史遺構の遮断）

- L1（先史・縄文〜弥生）の `spot_kind` 自動判定から裸の `spot.kind.includes("遺跡")` を廃止し、先史・自然聖地を明示する種別（`磐座`・`島嶼`・`弥生`・`縄文`・`環濠`・`貝塚`・`遺跡・歴史公園`）に限定する。
- スポット名称または種別に非先史遺構（`古墳`・`官衙`・`歌碑`・`記念碑`・`文学`・`城跡`・`天満宮`・`寺院`）が含まれる場合は、`spot_kind` のみで L1 を成立させない（真正な先史・自然崇拝物証がある場合は一次 Claim 根拠で成立させる）。

### 基準 4: ルール辞書・全地点の CI 継続自動監査（`auditStratumGovernance`）

[`auditStratumGovernance`](../../apps/web/src/domain/review/stratum-governance.ts) が以下 9 項目を機械的に監査し、CI および正規取り込みパイプライン（[`ingestTravelogue`](../../apps/web/src/domain/imports/ingest-travelogue.ts)）で 0 違反を保証する：

1. `calendarYearViolations`: `calendar` 年代レンジと矛盾する地層マッチの検出
2. `umbrellaClaimBleedViolations`: 広域まとめ Claim による他地点汚染の検出
3. `kindMismatchViolations`: 非先史遺構（古墳・官衙・歌碑・城跡等）の L1 `spot_kind` 誤流入および近世城郭の L4 誤流入の検出
4. `unsafeRegexRuleViolations`: `STRATUM_EVIDENCE_RULES` 内の境界未保護短語（裸の `祇園`・`山城`・`筑前国続風土記` に誤一致する `風土記` 等）および L1/L2 重み C 語彙（`お潮井`・`神木`・`巨樹`・`帆柱石`・`神功皇后`・`応神天皇`・`素戔嗚`）の静的検出
5. `archetypeSubstringViolations`: 名称・地域アーキタイプ部分一致による近世城郭・古代山城の L4 誤流入検出
6. `multiPrecinctPrimaryViolations`: 同一の `SacredSiteStratigraphyProfile` が物理的に異なる複数拠点（上宮／下宮、奥宮／里宮など異名称または 500m 超離間）に主座適用されていないかの検出
7. `categoryCClaimedOriginAncientViolations`: 史料カテゴリ C（近世縁起・現代掲示）の `claimedOrigin` 記述が L1/L2 古層を誤発火させていないかの検出
8. `l1FolkNatureInflationViolations`: L1（`animism`）成立根拠が重み C（民俗習俗・後世自然伝承）のみで水増しされていないか、および成立 L1 が必ず重み A/B の `groundingTier` を保持しているかの検出
9. `l2LaterLegendInflationViolations`: L2（`ancient-state`）成立根拠が重み C（神功皇后社伝・現行祭神名列挙）のみで水増しされていないか、および成立 L2 が必ず重み A/B の `groundingTier` を保持しているかの検出

### 基準 5: 複数拠点聖域の単一主座原則と独立プロファイル分離（Multi-Precinct Sanctuary Separation）

上宮／下宮・奥宮／里宮・山頂祭祀場／山麓神宮寺のように空間的・機能的に分化した聖域複合体を取り込む際は、以下を遵守する：

1. **単一主座ルール**: 同一 `SacredSiteStratigraphyProfile` の `primarySpotIds` に物理的に異なる複数拠点を含めない（同一の `historical_source` 層が両拠点へコピーされ、偽の対称性が生じるのを防ぐ）。
2. **一次史料・発掘調査に基づく従属拠点監査**: 下宮・里宮等を推測で単純な 1 層衛星へ落とさず、発掘調査報告・国史跡解説・一次史料（六国史・延喜式・平安日記・中世文書）によって拠点固有の時代地層を検証する。
3. **独立サブプロファイルの策定**: 従属拠点にも固有の複数時代遺構が確認される場合（例：宝満宮竈門神社下宮＝内山／大山寺跡の奈良神宮寺瓦・平安後期礎石群・鎌倉期5間4面堂宇遺構・明治神仏分離＝L3〜L5 の 3 層）、上宮プロファイル（L1〜L5 の 5 層）とは別の独立 `SacredSiteStratigraphyProfile` として定義する。
4. **複合聖域における単体 L1/L2 分離の 3 類型**:
   - **型 A（同一境内に物理実体あり・単体 L1/L2 可）**: 本宮自身の同一境内に露天祭場・山頂磐座・弥生遺構・古代祭祀遺物を持つ（例：宗像大社辺津宮の高宮祭場、竈門神社上宮の山頂巨岩盤・8世紀祭祀遺物、皇石宮の境内弥生甕棺・銅戈、博多住吉神社の弥生青銅祭器）。
   - **型 B（離れた奥宮・山頂磐座へ分離）**: 信仰上は一対だが物理座標・成立時代が異なる場合（例：宇佐神宮 ⇄ 御許山山頂、厳島神社本社 ⇄ 弥山山頂・御山神社）、本宮単体からは奥宮の原初磐座 L1 を分離し、複合聖域圏全体（`landscapeEraCount`）で統合表示する。
   - **型 C（山上の古代山城・山麓古墳を分離）**: 古代山城・古墳群などの軍事・墓域遺構は `historic_context` として独立スポット評価とし、神社本宮単体の L1/L2 へ流入させない（例：高祖神社 ⇄ 高祖山・怡土城跡、高良大社 ⇄ 高良山神籠石、雷神社中宮 ⇄ 雷山神籠石、鏡神社 ⇄ 鏡山山頂烽処）。

### 基準 6: 史料カテゴリ C（近世縁起・現代掲示）による L1/L2 古層誤発火の遮断

[`detectSpotStratumMatch`](../../apps/web/src/domain/review/stratum/matcher.ts) において、`profile.claimedOrigin.sourceCategory === "C"`（近世縁起・現代境内掲示）の記述は、プロファイルカード上の文化的伝承としては保持しつつ、**L1（`animism`）・L2（`ancient-state`）の `historical_source` 自動根拠からは構造的に除外**する。これにより、山麓境内掲示に記された神功皇后伝承や巨岩伝承の語彙だけで古層が誤成立する事態を型・エンジンレベルで防止する。

### 基準 7: L1 原初自然崇拝層の 3 段階根拠重み付け（`StratumGroundingTier`）と重み C・祈り層分離

自然物そのものの地質年代や中近世以降の民俗・自然伝承を「先史〜弥生アニミズム（時代軸 L1）」と混同しないよう、L1 判定に直交 Enum [`StratumGroundingTier`](../../apps/web/src/domain/review/stratum/model.ts) を導入する：

- **重み A（`A_ARCHAEOLOGICAL`・L1 層数カウント対象）**: 先史〜弥生の考古遺構・出土品、または磐座・神体山・孤島・山岳巨岩群など物理的な原初祭祀場が確認できる根拠（※7世紀古代山城・神籠石列石の「巨石＋数字」表記は `L1_ARCHAEOLOGICAL_PATTERNS` および `神籠石` 除外ガードにより L1 から厳格除外する）。
- **重み B（`B_ANCIENT_TEXTUAL`・L1 層数カウント対象）**: 8 世紀以前の古代基礎文献（記紀・古代風土記・万葉集）に自然神・境界祭祀・海神信仰が明記された根拠（重み A と併存する場合は重み A を優先）。
- **重み C（`C_FOLK_NATURE_TRADITION`・L1 層数カウント外・参考枠表示 → 直交軸 `祈り層 P1`）**: お潮井・綾杉・御神木/巨樹・注連縄巨岩・洞穴・霊石（帆柱石・鏡石・刻線の石等）など自然信仰や民俗習俗は確認できるが先史考古物証・8 世紀以前文献には遡れない要素。時代軸 L1 では `matched: false`（層数外）としつつ `referenceBasis` を構造化保持し、直交する **祈り層（P1 `自然・依代`：ADR-0032）** 側で正当に結晶として可視化する（`亀石(?!坊)`・`線刻石(?!棺)` で境界保護）。

### 基準 8: L2 古代国家形成層の 3 段階根拠重み付け水平展開・近世風土記誤一致遮断・STRATUM 重み C 比較一覧

L1 と同一の根拠認識論を L2（`ancient-state`：古墳〜飛鳥・奈良）へ水平展開する：

- **重み A（`A_ARCHAEOLOGICAL`・L2 層数カウント対象）**: 前方後円墳・円墳・古墳群・古代山城・神籠石・水城・那津官家・大型倉庫群・三角縁神獣鏡等の考古遺構・威信財。
- **重み B（`B_ANCIENT_TEXTUAL`・L2 層数カウント対象）**: 8 世紀以前の基礎文献（古事記・日本書紀・`(?<!続)風土記`［江戸期の『筑前国続風土記』を境界除外］・万葉集・続日本紀・香椎廟等）による同時代裏付け（否定文脈「〜ではなく」「同一神と確定せず」は除外）。
- **重み C（`C_LATER_LEGEND_TRADITION`・L2 層数カウント外・参考枠表示）**: 神功皇后・応神天皇・仲哀天皇等の後世社伝や現行祭神名列挙（宗像三女神・綿津見・素戔嗚等）のみの地点。`matched: false` として層数から分離し、[`buildStratumPatternProjection`](../../apps/web/src/domain/review/stratum-patterns.ts) の事前実体化 `tierCReferenceGroups` および [`StratumPatternPanel`](../../apps/web/src/app/review/stratum-pattern-panel.tsx) の「④ 民俗・後世伝承の参考要素（重みC・層数外）」で L1/L2 の重み C 地点を横断比較可能にする。

### 基準 9: 文献補完ガバナンス 4 原則と「時0（非歴史・現代）」vs「時?（現役社寺・年代未比定）」の UI 識別

現地フィールドワークで出会った現役社寺に時代根拠が不足している場合、一律の下駄履かせ（仮ポイント付与）も無制限のネット検索依存も排除し、以下 4 原則に従って Layer 2 のみで補完・保留を判断する：

1. **① 歩行・問い起点**: 調査対象は `visited-place`（現地歩行済み地点）またはフィールドワークから生じた具体的疑問に限定し、未訪社寺の網羅的スクレイピングを行わない。
2. **② 正本レイヤ厳格分離**: 文献補完で得た知見は Layer 2（`SacredSiteStratigraphyProfile`）にのみ記述し、Layer 1（旅行記 `Claim`・`published-review-dataset.json`）へ混入させない。
3. **③ 公的・書誌史料批判と 3 年代分離**: 時代層（L1〜L5）の根拠として採用できるのは、自治体文化財DB・神社公式・発掘調査報告・公的神社誌（『福岡県神社誌』等）および検証可能な古典・近世地誌（『延喜式』『筑前国続風土記』『高倉院厳島御幸記』等）による具体的な造営・参詣・制度画期記録に限る。神功皇后等の後世社伝は `sourceCategory: "C"`（重み C）として層数外へ厳格分離し、個人ブログ由来情報や「由緒不詳の村社列格」のみで安易に層数を加算しない。
4. **④ 未確認は余白（`時?`）として誠実に残す**: 確かな時代根拠が確認できない現役社寺は、内部値 `eraCount === 0`（仮ポイント 0）のまま保持しつつ、UI（[`StratumDualMatrixPanel`](../../apps/web/src/app/review/stratum-dual-matrix-panel.tsx)・[`StratumMapInspector`](../../apps/web/src/app/review/stratum-map-inspector.tsx)・[`StratigraphicColumnCard`](../../apps/web/src/app/review/stratigraphic-column-card.tsx)）において非歴史的施設（`modern_religious` / `natural_landmark` の **`時0`**）と現役伝統社寺（`shrine` / `temple` の **`時?`［年代未比定］**）を明瞭に識別表示する（[`isUnattestedTraditionalSanctuary`](../../apps/web/src/domain/review/stratum/model.ts)）。

---

## 3. Verification & Rollout (検証と段階適用)

- ガバナンス監査モジュール: [`apps/web/src/domain/review/stratum-governance.ts`](../../apps/web/src/domain/review/stratum-governance.ts)
- 自動不変条件テスト: [`apps/web/src/domain/review/stratum-governance-invariants.test.ts`](../../apps/web/src/domain/review/stratum-governance-invariants.test.ts)
- 段階適用履歴:
  - `#49`: ADR-0030 制定・原則㉗追記・監査エンジンおよびテスト基盤の導入
  - `#50`: 判定エンジン改修（`calendar` 数値整合・`isUmbrellaCrossSpotClaim`・L1 `spot_kind` 厳格化）と全185地点の監査違反ゼロ固定
  - `2026-11-29`（宝満山・竈門神社監査）: 基準 5（複数拠点聖域の単一主座原則・独立サブプロファイル分離）および基準 6（史料カテゴリ C の L1/L2 誤発火遮断）を追補し、7 項目 CI 自動監査および `travelogue-ingest` スキルへ統合
  - `2026-12-05`（L1 根拠重み付け改修）: 基準 7（L1 の重み A［考古・祭祀場］／重み B［古典文献］／重み C［民俗・自然祭祀の層数外参考分離］）を導入し、8 項目 CI 自動監査および `StratigraphicColumnCard` での重み表示を確立
  - `2026-12-05`（L2 水平展開・全223地点監査）: 基準 8（L2 への重み A/B/C 水平展開、`(?<!続)風土記` 境界保護、9 項目 CI 自動監査、`StratumPatternPanel` での重み C 比較ビュー）、および 6 地点以上広域総括 Claim 隔離・宮島大元神社同名誤紐付け修正を完遂
  - `2026-12-06`（ADR-0032 制定）: 時代軸 L1 重み B を 8 世紀以前基礎文献へ純化し、中近世自然祭祀・綾杉等を直交軸「祈り層 P1」へ分離接続
  - `2026-12-14`（文献補完ガバナンス & `時0`/`時?` 分離）: 基準 9（文献補完 4 原則および `時0`［現代・景勝］vs `時?`［現役社寺・年代未比定］UI 識別）を制定し、既存 `E=0` 現役 9 社に対する実証パイロット（公的・書誌史料検証済み 7 社の独立 Layer 2 プロファイル化、および由緒不詳 2 社の誠実な `時?` 保持）を完遂
