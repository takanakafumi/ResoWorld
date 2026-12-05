# ADR-0031: 座標根拠優先原則（Provenance-First）と検査ツール逆流の禁止 (Coordinate Provenance Governance & Advisory Audit Separation)

- Status: Accepted
- Date: 2026-12-05
- Related ADRs:
  - [`0016-external-knowledge-ingestion-strategy.md`](./0016-external-knowledge-ingestion-strategy.md)（外部知識取り込み戦略）
  - [`0028-map-line-legitimacy-strict-scoping-and-ui-symmetry.md`](./0028-map-line-legitimacy-strict-scoping-and-ui-symmetry.md)（地図可視化・UX 原則）
  - [`0029-lens-topic-semantic-taxonomy-and-governance.md`](./0029-lens-topic-semantic-taxonomy-and-governance.md)（5 大 LENS 分類とガバナンス自動化）
- Related Issues: `#60`, `#61`, `#63`

---

## 1. Context (背景と課題)

ResoWorld の過去データを取り扱う過程で、旅行記・LENS パックの座標が数 km〜数十 km ずれたり（例：`善一田古墳群`・`大野城跡`・`両子寺`・`熊野磨崖仏`・`新原・奴山古墳群`・`大分県立歴史博物館`・`御許山・大元神社`・`大宰府客館跡` 等）、市代表点へのフォールバック集約（centroid collapse）が起きる不具合が顕在化した。

当初、GSI 逆ジオコーダが自治体ポリゴン外（`null`）を返す地点を海上に誤配置された座標として検出する過程で、「ドメインモデルに陸／海を表す属性（`spatialMedium: "land" | "water"` 等）を持たせるべきか」が検討された。しかしこれは本質を取り違えた発想であり、以下の **2 つの構造的問題** を招く。

1. **ツール都合のオントロジー逆流（Tool-Driven Ontology Leak）**:
   - 外部逆ジオコーダのポリゴン網羅境界（陸地・都市ポリゴン内外）を歴史地理エンティティの本質属性へ昇格させると、`関門橋`（海峡上の橋梁）、`厳島神社`（潮間帯社殿）、`御島神社`・`勝馬 沖津宮`（海上の岩礁・小島）、あるいは海外拠点（朝鮮半島・金海・伽耶）まで「異常な海上地点」扱いする歪みが生じる。
2. **下流ガード頼みと一次根拠の欠如**:
   - 正確な座標かどうかは「海か陸か」ではなく、**入口での一次根拠（国土地理院ジオコーダ・文化財 DB・公式 POI・現地 GPS）の有無と検証記録** によって担保されるべきである。陸地ポリゴン内にあっても数 km ずれた事例（`大分県立歴史博物館`・`大宰府客館跡` 等）は逆ジオコーダだけでは検知できない。

---

## 2. Decision (決定内容)

座標品質は **「入口での根拠強制（Provenance-First）」**＋**「オフライン CI 不変条件（SSOT 整合）」**＋**「外部 API を用いた助言的セーフティネット（Advisory Audit）」** の 3 層で統治し、外部検査ツールの判定都合はドメイン型へ逆流させない（[AGENTS.md](../../AGENTS.md) 原則 4）。

### 原則 A: 根拠データ優先（Provenance-First / `CoordinateSource`）
- 座標根拠スキーマ [`CoordinateSourceSchema`](../../apps/web/src/domain/map/coordinate-provenance.ts) を単一正本とし、`provider`（`gsi-geocoder | official-poi | heritage-db | field-gps | osm-verified | unverified`）、`reference`、`verifiedAt`（`YYYY-MM-DD`）を構造化記録する。
- `positionStatus`（位置確定度）とは完全直交させ、`unverified` の根拠しか持たない地点は [`resolvePositionStatusFromProvenance`](../../apps/web/src/domain/map/coordinate-provenance.ts) により決して `"confirmed"` と扱わない。
- 正規取り込みパイプライン（`ingestTravelogue` / `build-journey-atlas`）入口で検証済み `coordinateSource` の付与を必須化し、[`LensEntitySchema`](../../apps/web/src/domain/lens-packs/schema.ts) にも任意 `coordinateSource` を備え、**公開 Atlas 全スポット（`100%`）が検証済み `coordinateSource` を保持** する状態（`C6`）を維持する。

### 原則 B: 検査ツール都合のドメイン逆流禁止（No Tool-Driven Ontology Leak）
- GSI 逆ジオコーダのポリゴン内外（`null` か否か）を根拠とした `spatialMedium` 等の陸・海分類属性をドメインスキーマ・UI・推論ロジックへ追加することを **永久に禁止** する。
- 橋梁・潮間帯・海上小島・海外拠点であっても、検証済み `coordinateSource` を持てば正当な座標として扱う。

### 原則 C: オフライン CI SSOT 不変条件（`C1`〜`C7`）
[`coordinate-integrity-invariants.test.ts`](../../apps/web/src/domain/map/coordinate-integrity-invariants.test.ts) において、外部ネットワークに依存しない 7 項目の意味的不変条件を毎回検証する（総件数の固定値ハードコードは禁止）。

| ID | 不変条件の内容 |
|---|---|
| **`C1`** | 全 Atlas スポットおよび Frontier 探索提案が有限値かつアーカイブ領域内（緯度 20〜46° / 経度 122〜154°、`(0,0)` 禁止）であること |
| **`C2`** | Atlas スポットおよび LENS エンティティの `coordinateSource` が `CoordinateSourceSchema` に適合し、`unverified` なのに `positionStatus === "confirmed"` になっていないこと |
| **`C3`** | `primarySpotId` で紐づく全 LENS エンティティが実在 Atlas スポットへ解決し、座標乖離が **`0.5 km` 以内** であること |
| **`C4`** | 同一 `primarySpotId` を共有する複数 LENS パック間で座標乖離が **`0.5 km` 以内** であること |
| **`C5`** | 無関係な複数スポットがジオコーダの市代表点等へ一点集約（Centroid Collapse：`>= 3` 件または複数都道府県混在で距離 `< 1 m`）していないこと |
| **`C6`** | **全 Atlas スポットが検証済み `coordinateSource`（`provider !== "unverified"`）を保持** していること（100% カバレッジ強制） |
| **`C7`** | **全 LENS パックの座標付きエンティティ（100%）** が [`resolveLensEntityCoordinateSource`](../../apps/web/src/domain/map/coordinate-provenance.ts) を通じて検証済み `coordinateSource` へ解決すること（`primarySpotId` 紐付け済みは検証済み Atlas スポットから SSOT 継承、未訪問・未紐付けエンティティは明示的な検証済み `coordinateSource` を保持） |

### 原則 D: 助言的セーフティネット CLI（`audit-coordinates.ts`）
- [`audit-coordinates.ts`](../../apps/web/scripts/audit-coordinates.ts) は GSI 逆ジオコーダおよび `AddressSearch` を参照する **助言専用（常に終了コード `0`）** の CLI として位置づける。
- `--lookup <query>` による新規地点の座標・`CoordinateSource` 下調べ、`--include-lens` による Atlas 全地点 + 全 LENS エンティティの横断点検、`--json` による機械可読出力を提供する。
- 「根拠未付与かつ GSI ポリゴン外」「宣言都道府県と GSI 都道府県の不一致」を人間およびエージェントへ早期警告する保護網に留め、CI ビルドのゲート（合否判定）には直接使わない。

### 原則 E: 3 ファイル正本の非破壊同期チェック（`sync:check` CI ゲート）
- [`sync-dataset.ts`](../../apps/web/scripts/sync-dataset.ts) に非破壊検証モード `--check`（`pnpm --dir apps/web run sync:check`）を設け、[`published-review-dataset.json`](../../apps/web/src/data/published-review-dataset.json)、[`tomono-review-draft.json`](../../data/imports/tomono-review-draft.json)、[`travel-atlas.yamatai.json`](../../data/imports/review/travel-atlas.yamatai.json) の不一致・欠損があればファイルを書き換えずに終了コード `1` で失敗させる。
- GitHub Actions ワークフロー（[`.github/workflows/deploy-pages.yml`](../../.github/workflows/deploy-pages.yml)）で `typecheck` / `vitest` と並んで `pnpm run sync:check` を必須実行する。

---

## 3. Consequences & Verification (影響と継続検証)

- **Positive**:
  - Atlas 全スポットおよび全 LENS パック座標付きエンティティ（100%）の座標が一次根拠と検証日付きで追跡可能となり、GSI の仕様境界に左右されない安定したドメインモデルを維持できる。
  - `primarySpotId` 紐付け済み LENS エンティティは Atlas 正本の `coordinateSource` を SSOT 継承するため、重複記述によるドリフトを生じさせない。
  - `C1`〜`C7` のオフライン CI と `sync:check` により、再配置漏れや LENS 間のズレ（`0.5 km` 超過）・正本 3 ファイルの片側更新がマージ前に機械的に阻止される。
- **Trade-off**:
  - 新規スポット・未訪問 LENS エンティティ追加や既存座標更新の際は、必ず有効な `coordinateSource` の記録と、`primarySpotId` で紐づく LENS パック／`sync:dataset` の同期が必要になる（意図した規律）。
- **Verification**:
  - 不変条件テスト: `pnpm --dir apps/web run test`（`coordinate-integrity-invariants.test.ts` および `sync-dataset.test.ts` を含む）
  - 同期チェック: `pnpm --dir apps/web run sync:check`
  - 助言監査: `pnpm --dir apps/web run audit:coordinates -- --include-lens`
