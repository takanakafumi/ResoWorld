import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Claim } from "@/domain/knowledge/schema";
import { SpotQuestionsCard } from "./spot-questions-card";

function makeClaim(overrides: Partial<Claim> & Pick<Claim, "id" | "claimKind" | "statement">): Claim {
  return {
    confidence: "medium",
    reviewStatus: "confirmed",
    epistemic: "unverified",
    entities: [],
    places: [],
    historicalTime: { label: "test" },
    evidence: [],
    ...overrides,
  } as unknown as Claim;
}

describe("SpotQuestionsCard", () => {
  it("renders nothing when no question claims exist", () => {
    const html = renderToStaticMarkup(
      createElement(SpotQuestionsCard, {
        claims: [
          makeClaim({ id: "c-obs", claimKind: "observation", statement: "石段を歩いた。" }),
          makeClaim({ id: "c-hyp", claimKind: "hypothesis", statement: "古墳と関係があるかもしれない。" }),
          makeClaim({ id: "c-rej", claimKind: "question", reviewStatus: "rejected", statement: "却下済みの問い" }),
        ],
      }),
    );
    expect(html).toBe("");
  });

  it("renders only active question claims, deduplicates IDs, and links to Evidence Graph", () => {
    const q1 = makeClaim({
      id: "USA-002",
      claimKind: "question",
      reviewStatus: "confirmed",
      statement: "主要交易路から外れて見える宇佐が大きな歴史的存在になった理由が問いとして生じた。",
    });
    const q2 = makeClaim({
      id: "claim-q2",
      claimKind: "question",
      reviewStatus: "suggested",
      statement: "岩礁祭祀と現在の神々の接続時期が問われる",
    });

    const html = renderToStaticMarkup(
      createElement(SpotQuestionsCard, {
        claims: [
          makeClaim({ id: "c-obs", claimKind: "observation", statement: "本殿を見た。" }),
          q1,
          q1,
          q2,
        ],
      }),
    );

    expect(html).toContain('data-testid="spot-questions-card"');
    expect(html).toContain("2件");
    expect(html).toContain("主要交易路から外れて見える宇佐");
    expect(html).toContain("岩礁祭祀と現在の神々の接続時期が問われる");
    expect(html).not.toContain("本殿を見た。");
    expect(html).toContain("/review?view=graph&amp;claim=USA-002");
    expect(html).toContain("/review?view=graph&amp;claim=claim-q2");
    expect(html).toContain("掲載確認済");
    expect(html).toContain("提案中");
  });
});
