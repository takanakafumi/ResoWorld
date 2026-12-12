# ADR-XXXX: <タイトル>

- **Status**: Accepted
- **Date**: YYYY-MM-DD
- **Deciders**:
- **Ontology Layer**: `<experience-source | reference-knowledge | epistemic-axes | vertical-stratum | horizontal-lens | frontier-projection>`
- **Concept IDs**: `<ADR_ONTOLOGY_INDEX に対応する Concept ID>`

---

## Context

なぜこの変更・設計判断が必要になったのか（仕様の曖昧さ・設計境界の課題・不変条件ギャップ）。

## Decision

何を単一正本（SSOT）とし、どの型・境界・データ表現を採用するか。

## Retires / Supersedes

> **Replace-and-Retire 原則（[AGENTS.md](../../AGENTS.md) 原則2）**: 新仕様・新型・新モジュールを導入したら、本決定により役割を終える旧仕様・旧ドキュメント・旧シンボル・旧パック・旧テストを同一ターン内に廃止・削除すること。

- **Superseded Docs**: なし（または該当 `docs/...` へのリンクと Tier 3 アーカイブ化対象）
- **Retired Symbols / Modules**: なし（または削除したモジュール・エクスポート・型名）
- **Retired Packs / Data**: なし（または削除した `data/knowledge-packs/*.json` 等）

## CI Guard

この設計決定が将来ドリフト・退行しないことを機械的に保証するテスト・スクリプト・不変条件を明記する。

- **Test Suite**: [`apps/web/src/...`](../../apps/web/src)
- **Registry Index**: [`ADR_ONTOLOGY_INDEX`](../../apps/web/src/domain/ontology/adr-index.ts) の該当エントリを更新すること。

## Consequences

### Positive

- 

### Trade-offs / Follow-ups

- 
