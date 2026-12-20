# ADR-0033: 現地レンズ連携における三段の関係モデル・候補二系統分離・一方通行キャッシュ境界

- **Status**: Accepted
- **Date**: 2026-12-20
- **Deciders**: takanakafumi（Issue #83 設計合意）
- **Ontology Layer**: `frontier-projection`
- **Concept IDs**: `atlas-spot`, `visit-state-binding`, `exploration-frontier`
- **Related**: [`docs/source-of-truth.md`](../source-of-truth.md), [`docs/visit-candidate-policy.md`](../visit-candidate-policy.md), [`ADR-0001`](./0001-local-first-evidence-graph.md), [`ADR-0004`](./0004-provider-selectable-data-processing.md), [`ADR-0014`](./0014-knowledge-frontier-connections-and-next-candidates.md), [`ADR-0016`](./0016-external-knowledge-ingestion-strategy.md), Issue #83

---

## Context

2026-12-20 に Even G2 現地レンズ側（Cloud Run 中継サーバー＋Firestore キャッシュ導入）との連携設計を検討し、ResoWorld（正本）と外部クライアント・中継層・キャッシュ層を跨ぐデータ境界を取り決めた（Issue #83）。

同日の照合では、境界・同期が未定義であることによる具体的な穴が確認されている：

1. **訪問済み遷移の滞留**: 田島神社・菜畑遺跡（末盧館）は 2026-12-12 に ResoWorld 側で訪問済みだが、レンズ用書き出し（`spots.json`）が手作業待ちで候補のまま残っている。
2. **段の違いの未表現**: 候補 12 件に問い・見る先（`lookFor`）・糸（`threads`）が入っているが、グラス画面に表示されておらず、段の違いが体験に現れていない。

既存の [`ADR-0001`](./0001-local-first-evidence-graph.md) / [`ADR-0004`](./0004-provider-selectable-data-processing.md) / [`ADR-0014`](./0014-knowledge-frontier-connections-and-next-candidates.md) / [`ADR-0016`](./0016-external-knowledge-ingestion-strategy.md) はいずれも ResoWorld 単体内部の設計決定であり、外部デバイス・中継サーバー・キャッシュを含むクロスシステム境界を単一正本として記録するため、本 ADR を起票する。

> 本 ADR は設計境界の決定記録であり、画面実装・書き出しスクリプト・Cloud Run / Firestore 構築はまだ行わない。

---

## Decision

### 1. 三段は場所の属性ではなく、ユーザーと場所の関係である

| 段 | 役割 | 主な内容・帰属 | 現地表示の原則 |
| :--- | :--- | :--- | :--- |
| **未訪問（行く理由）** | 引っかかり（一般論との矛盾・解釈の違い） | 生成説明文・立地・重み・距離（機械側の情報） | 量より「引っかかり」を優先する |
| **考察（問いを持って立つ）** | 問いを携えて現地を見る | 携える問い・見る先（`lookFor`）・糸（`threads`）・読み（ユーザー自身の思考＝正本側） | 直接問う形を避け、「見る先」と「糸」の接続を先頭に出す |
| **訪問済み（実証）** | 実証記録と未解決の問いを保持する | 訪問記録・Claim/Evidence・時代層 L1–L5・祈り層 P1–P5・未解決の問い | 生成文は出さず、不足分は「外の説明」と明示した操作時のみ開く |

- **遷移の確定主導権**: 段の遷移確定は常にユーザーが握る。現地で近づいた・開いた事実は端末側に「立ち寄り」として残すに留め、自動で正本化しない。
- **循環の扱い**: 訪問済み地点から新しい問いが生まれる循環（訪問済み → 考察）も段の遷移として扱う（ただし後述 4.1 の直交分離を厳守する）。

### 2. 候補は二系統あり、混ぜない

- **内から生まれる候補（ResoWorld `NEXT`）**: 記録の欠け・途切れた糸・未検証 Claim から生まれ、根拠はユーザーの実証側と出典・史料等級付きの「吟味を経た外部情報」（[`ADR-0014`](./0014-knowledge-frontier-connections-and-next-candidates.md)・[`ADR-0016`](./0016-external-knowledge-ingestion-strategy.md)・[`docs/visit-candidate-policy.md`](../visit-candidate-policy.md)）にある。**考察段の正規の入口**。
- **外から見つかる候補（現地レンズの近隣探索）**: 現在地の周囲から見つかる、吟味を経ていない情報。**未訪問段の入口**。考察段へ上がるにはユーザーが「行く理由」を認める一手が必要で、自動では上がらない。

探索の偶然が `NEXT` の根拠を薄めないよう、出所の系統をデータ上も明確に区別する。

### 3. ResoWorld と Firestore の関係は一方通行

- **境界原則**: **「ユーザーの判断が入ったか」**（入った情報＝正本、入っていない情報＝キャッシュ）。
- **ResoWorld（GitHub 構造化正本）**: ユーザーの判断が入った情報（記録・Claim・問い・層）を保持し、レンズへは書き出しで渡す。
- **Firestore（キャッシュ専用）**: 生成説明文（記事タイトル＋Wikipedia 更新日時キー）・標高など、消えても再生成できる派生成果のみを保持する。ユーザーの判断・記録・問いは一切入れない。
- **一方通行データフロー**: 流れは `ResoWorld → レンズ` および `Firestore → レンズ` のみとし、**`Firestore → ResoWorld` の戻り道は作らない**。探索で訪れた場所が正本に入るのは、ユーザーの記録として正規パイプラインから取り込む時だけとする。生成文を取り込む場合も「未検証の種」として採否をユーザーが握る。
- **Cloud Run（中継サーバー）**: 取得・生成・計算のステートレス実行層とし、状態を持たない。
- **外部源（Wikipedia・国土地理院・Gemini）**: 素材と生成の供給源であり、保存先ではない。
- **[`ADR-0016`](./0016-external-knowledge-ingestion-strategy.md) とのレーン分離**: 延喜式・Wikidata 等から人間レビューを経て正本 Knowledge Pack を作る [`ADR-0016`](./0016-external-knowledge-ingestion-strategy.md)（Layer 2 正本取込）と、現地表示向けの再生成キャッシュを扱う Firestore（本 ADR）は別レーンとして分離する。

```mermaid
flowchart LR
  RW["ResoWorld (GitHub 構造化正本)\n記録・Claim・問い・層"] -->|"書き出し（一方通行）"| Lens["Even G2 現地レンズ"]
  Ext["外部源\nWikipedia / 国土地理院 / Gemini"] --> Relay["Cloud Run 中継\n（ステートレス実行層）"]
  Relay --> FS["Firestore（キャッシュ専用）\n生成説明文・標高など"]
  FS -->|"参照（一方通行）"| Lens
```

### 4. 既存規範との境界規定（3つの明示ルール）

既存の [`AGENTS.md`](../../AGENTS.md)・[`docs/ontology.md`](../ontology.md)・[`docs/visit-candidate-policy.md`](../visit-candidate-policy.md)・[`docs/local-import.md`](../local-import.md) と衝突しないよう、次の 3 点を拘束条件として明記する。

#### 4.1 物理的訪問事実と探求フェーズ（三段）の直交分離

- 物理的な行動事実（`visitState`: `unvisited-place` / `visited-place`）と、ユーザー対場所の探求フェーズ（未訪問／考察／訪問済み・再考察）を直交軸として分離し、単一の排他ステータスへ潰さない（[`AGENTS.md`](../../AGENTS.md) 原則 4・5 準拠）。
- 「訪問済み → 考察」循環で訪問済み地点に新しい問いが生じた場合も、物理的事実 `visited-place` は維持し `unvisited-place` へ戻さない。
- これにより三空間双射（Atlas / LENS / Frontier：訪問済み地点は Frontier から即時消滅）および [`docs/visit-candidate-policy.md`](../visit-candidate-policy.md) の「NEXT には未訪問地だけを表示する」「再訪は別扱い」を厳守し、訪問済み地点を `NEXT`（未訪問候補）へ逆流させず **「訪問済み × 再考察」** として扱う。

#### 4.2 候補二系統の語彙・型分離（`no-candidate-polysemy` 準拠）

- [`docs/ontology.md`](../ontology.md) の直交公理 `no-candidate-polysemy` に沿い、データ契約・型定義でも両系統に「候補」を無差別に流用しない。
- 内から生まれる系統は ResoWorld の **`NEXT` / `ExplorationFrontier`**（`missed_visit` / `knowledge_unvisited`）、外から見つかる系統は **近隣発見（`NearbyDiscovery` 等の別型・別語彙）** として構造レベルで分離する。

#### 4.3 「ResoWorld（GitHub）= 正本」と非公開旅行記原文の境界

- [`ADR-0001`](./0001-local-first-evidence-graph.md)・[`docs/visit-candidate-policy.md`](../visit-candidate-policy.md)・[`docs/local-import.md`](../local-import.md) の原則に従い、本 ADR で「ResoWorld（GitHub）= 正本」と呼ぶ範囲は、**構造化・確認済みのデータセット**（`published-review-dataset.json`、Knowledge Pack、層序プロファイル、問い・観察点等）を指す。
- 旅行記原文そのものは引き続きローカル保持とし、GitHub 公開リポジトリおよび Firestore へは含めない。

### 5. 追記・改訂運用と未決事項（Open Items）

- **追記・改訂運用**:
  - 下記未決事項の確定や詳細補足（決定の根幹を変えない範囲）は、本 ADR 末尾の `## Amendments` へ日付付きで追記する。
  - 一方通行原則やキャッシュ責務など根幹の方針を変更する場合は、[`docs/README.md`](../README.md) の Replace-and-Retire 原則に従い新 ADR を起票し `Supersedes: ADR-0033` を明記する。
- **未決事項（本 ADR では実装・確定しない）**:
  - 考察段の画面設計（見る先・糸の出し方）
  - 立ち寄り記録の形式と取り込み手順
  - レンズ用書き出し（`spots.json` 等）の出力契約と定期化（訪問済み化の遅れ対策）
  - 生成説明文を「未検証の種」として取り込むか

---

## Retires / Supersedes

- **Superseded Docs**: なし（既存の [`docs/source-of-truth.md`](../source-of-truth.md)・[`docs/visit-candidate-policy.md`](../visit-candidate-policy.md)・[`ADR-0001`](./0001-local-first-evidence-graph.md) / [`ADR-0004`](./0004-provider-selectable-data-processing.md) / [`ADR-0014`](./0014-knowledge-frontier-connections-and-next-candidates.md) / [`ADR-0016`](./0016-external-knowledge-ingestion-strategy.md) をクロスシステム境界へ補完・拡張）
- **Retired Symbols / Modules**: なし（本 ADR は設計境界の決定記録であり、コード変更・実装を伴わない）
- **Retired Packs / Data**: なし

---

## CI Guard

- **Test Suite**: [`apps/web/src/domain/ontology/ontology-invariants.test.ts`](../../apps/web/src/domain/ontology/ontology-invariants.test.ts)（`Invariant O1` ADR 網羅性・`Invariant O3` 用語直交・`Invariant O9` Spec Hygiene）
- **Registry Index**: [`ADR_ONTOLOGY_INDEX`](../../apps/web/src/domain/ontology/adr-index.ts) に `ADR-0033` を登録済み。将来、現地レンズ用書き出し契約や再考察モデルを実装する段階で、物理訪問事実と探求フェーズの直交性および候補二系統分離を検証する専用不変条件テストを追加する。

---

## Consequences

### Positive

- ユーザーの思考・実証（正本）と再生成可能な外部情報（キャッシュ）の境界が単一原則「ユーザーの判断が入ったか」で明確になる。
- 現地探索の偶然が ResoWorld `NEXT` の根拠を薄めず、`ADR-0014` のフロンティア設計と `docs/visit-candidate-policy.md` の採用ゲートを守れる。
- 訪問済み地点の「再考察」を `visited-place` と直交分離することで、三空間双射（Atlas / LENS / Frontier）を崩さずに探求循環を表現できる。
- 旅行記原文の非公開境界（ローカル保持）を維持したまま、構造化正本を外部クライアントへ一方向配布できる。

### Trade-offs / Follow-ups

- 手作業の書き出しに依存している間は訪問済み反映が遅延する（田島神社・末盧館の例）。出力契約と定期化は次フェーズで設計・実装する。
- 端末上の「立ち寄り」記録を正本へ取り込む手順と、生成文を「未検証の種」として扱うかどうかの判断は別途詰める必要がある。

---

## Amendments

- **2026-12-20**: 初版作成（Issue #83 合意および既存文書・ADR 照合結果を反映）。
