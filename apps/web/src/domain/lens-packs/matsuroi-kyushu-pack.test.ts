import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { ReviewDataset } from "@/domain/review/types";
import { TOPIC_STRUCTURAL_GUIDES } from "@/domain/lenses/structural-guides";
import { resolveCrossTopicPortals } from "./cross-topic-portals";
import { resolveEntityVisitState } from "./entity-visit-state";
import { buildLensExplorationLinksByIdentity } from "./exploration-links";
import { registeredLensTopics } from "./knowledge-registry";
import { matsuroiKyushuPack } from "./matsuroi-kyushu-pack";
import { projectLensMapPreset, projectLensPreset } from "./projection";

describe("matsuroiKyushuPack (Kiki vs Fudoki Matsuroi-wanu Mono Comparison)", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = dataset.atlas?.spots ?? [];
  const topicId = "matsuroi-kyushu-comparison-preset";

  it("registers cleanly in politics LENS with matrix archetype, regional scale, scopeClusters, and 4-layer structural guide", () => {
    const topic = registeredLensTopics.find((t) => t.id === topicId);
    expect(topic).toBeDefined();
    expect(topic?.perspectiveId).toBe("politics");
    expect(topic?.archetype).toBe("matrix");
    expect(topic?.spatialScale).toBe("regional");
    expect(topic?.scopeClusters?.length).toBeGreaterThanOrEqual(2);
    expect(topic?.scopeClusters?.some((c) => c.default)).toBe(true);

    const guide = TOPIC_STRUCTURAL_GUIDES[topicId];
    expect(guide).toBeDefined();
    expect(guide.thesis.length).toBeGreaterThan(20);
    expect(guide.historicalContext).toContain("記紀");
    expect(guide.fieldInsight).toContain("大塚老松神社");
  });

  it("obeys Plan A invariant: non-place entities never declare coordinates or primarySpotId", () => {
    for (const entity of matsuroiKyushuPack.entities) {
      if (entity.kind !== "place") {
        expect(entity.coordinates, `Non-place entity "${entity.id}" must not have coordinates`).toBeUndefined();
        expect(entity.primarySpotId, `Non-place entity "${entity.id}" must not have primarySpotId`).toBeUndefined();
      }
    }
  });

  it("obeys ADR-0028 spatial line legitimacy: all conceptual comparative tracks use focus-only", () => {
    const connections = projectLensMapPreset(matsuroiKyushuPack, topicId);
    expect(connections.length).toBeGreaterThanOrEqual(4);
    for (const conn of connections) {
      expect(conn.displayMode, `Connection "${conn.id}" is a conceptual comparison and must be focus-only`).toBe(
        "focus-only",
      );
    }
  });

  it("deterministically binds visited anchor spots (Principle 14) while keeping unvisited anchors as frontier candidates", () => {
    const projection = projectLensPreset(matsuroiKyushuPack, topicId);
    const nodeById = new Map(projection.nodes.map((n) => [n.id, n]));
    const explorationLinks = buildLensExplorationLinksByIdentity(dataset.claims, spots, projection.nodes);

    const visitedExpectations: ReadonlyArray<{ nodeId: string; expectedSpotId: string }> = [
      { nodeId: "place-iwatoyama-kofun", expectedSpotId: "spot-iwatoyama-kofun" },
      { nodeId: "place-iwai-no-sato", expectedSpotId: "spot-iwai-no-sato" },
      { nodeId: "place-yodohime-jinja", expectedSpotId: "spot-yodohime-jinja" },
      { nodeId: "place-kashii-gu", expectedSpotId: "spot-kashii-gu" },
      { nodeId: "place-minagi-shrine", expectedSpotId: "spot-import-eea73b37" },
      { nodeId: "place-usa-jingu", expectedSpotId: "usa-jingu" },
    ];

    for (const { nodeId, expectedSpotId } of visitedExpectations) {
      const node = nodeById.get(nodeId);
      expect(node, `Node ${nodeId} should be projected`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, explorationLinks.get(node!.id), spots);
      expect(visitState.isVisited, `Node ${nodeId} should resolve as visited`).toBe(true);
      expect(visitState.primarySpotId).toBe(expectedSpotId);
    }

    const unvisitedFieldAnchors = [
      "place-oimatsu-kumozuka",
      "place-zoyama-kogoishi",
      "place-matsuo-hachimangu",
      "place-kengun-shrine",
      "place-asakoyama",
      "place-oni-no-iwaya-beppu",
    ];
    for (const nodeId of unvisitedFieldAnchors) {
      const node = nodeById.get(nodeId);
      expect(node, `Unvisited field anchor ${nodeId} should be projected`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, explorationLinks.get(node!.id), spots);
      expect(visitState.isVisited, `Unvisited field anchor ${nodeId} must remain unvisited frontier`).toBe(false);
    }
  });

  it("links bidirectionally via cross-topic portals to ancient-chieftains-network and jingu-kogo-legend-preset", () => {
    const iwatoyamaPortals = resolveCrossTopicPortals(
      { id: "spot-iwatoyama-kofun", name: "岩戸山古墳" },
      { currentTopicId: topicId },
    );
    expect(iwatoyamaPortals.some((p) => p.topicId === "ancient-chieftains-network")).toBe(true);

    const kashiiPortals = resolveCrossTopicPortals(
      { id: "spot-kashii-gu", name: "香椎宮（香椎廟）" },
      { currentTopicId: topicId },
    );
    expect(kashiiPortals.some((p) => p.topicId === "jingu-kogo-legend-preset")).toBe(true);

    const fromChieftainsPortals = resolveCrossTopicPortals(
      { id: "spot-iwatoyama-kofun", name: "岩戸山古墳" },
      { currentTopicId: "ancient-chieftains-network" },
    );
    expect(fromChieftainsPortals.some((p) => p.topicId === topicId)).toBe(true);
  });

  it("maintains strict epistemic boundaries (South Kyushu Kumaso & 7-8c Hayato separated, speculative claims flagged)", () => {
    const boundaryEntity = matsuroiKyushuPack.entities.find((e) => e.id === "concept-south-kyushu-boundary");
    expect(boundaryEntity).toBeDefined();
    expect(boundaryEntity?.description).toContain("熊襲");
    expect(boundaryEntity?.description).toContain("隼人");

    const tayatsuhimeAssertion = matsuroiKyushuPack.assertions.find((a) => a.id === "matsuroi-001");
    expect(tayatsuhimeAssertion?.alternativeExplanation).toContain("卑弥呼");

    const kengunAssertion = matsuroiKyushuPack.assertions.find((a) => a.id === "matsuroi-015");
    expect(kengunAssertion?.alternativeExplanation).toContain("阿蘇神社");

    const hayatsuhimeAssertion = matsuroiKyushuPack.assertions.find((a) => a.id === "matsuroi-019");
    expect(hayatsuhimeAssertion?.alternativeExplanation).toContain("早吸日女神社");
  });
});
