import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { ReviewDataset } from "@/domain/review/types";
import { KOFUN_TYPOLOGY_OVERLAY } from "@/domain/archaeology/overlays/kofun-typology";
import { SANKAKUBUCHI_MIRRORS_OVERLAY } from "@/domain/archaeology/overlays/sankakubuchi-mirrors";
import { TOPIC_STRUCTURAL_GUIDES } from "@/domain/lenses/structural-guides";
import { resolveCrossTopicPortals } from "./cross-topic-portals";
import { resolveEntityVisitState } from "./entity-visit-state";
import { buildLensExplorationLinksByIdentity } from "./exploration-links";
import { fukuokaNakaHiePack } from "./fukuoka-naka-hie-pack";
import { registeredLensTopics } from "./knowledge-registry";
import { projectLensMapPreset, projectLensPreset } from "./projection";

describe("fukuokaNakaHiePack (Naka-Hie Plateau Hinge & Tokoji Tsurugizuka Kofun)", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = dataset.atlas?.spots ?? [];
  const topicId = "fukuoka-naka-hie-preset";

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
    expect(guide.thesis).toContain("那珂・比恵");
    expect(guide.historicalContext).toContain("剣塚");
    expect(guide.historicalContext).toContain("那津官家");
    expect(guide.fieldInsight).toContain("古地形");
  });

  it("obeys Plan A invariant: non-place entities never declare coordinates or primarySpotId", () => {
    for (const entity of fukuokaNakaHiePack.entities) {
      if (entity.kind !== "place") {
        expect(entity.coordinates, `Non-place entity "${entity.id}" must not have coordinates`).toBeUndefined();
        expect(entity.primarySpotId, `Non-place entity "${entity.id}" must not have primarySpotId`).toBeUndefined();
      }
    }
  });

  it("obeys ADR-0028 spatial line legitimacy: all conceptual matrix stages use focus-only", () => {
    const connections = projectLensMapPreset(fukuokaNakaHiePack, topicId);
    expect(connections.length).toBeGreaterThanOrEqual(4);
    for (const conn of connections) {
      expect(conn.displayMode, `Connection "${conn.id}" is a historical comparison stage and must be focus-only`).toBe(
        "focus-only",
      );
    }
  });

  it("deterministically binds visited anchor spots (Principle 14) while keeping remaining frontier candidates unvisited", () => {
    const projection = projectLensPreset(fukuokaNakaHiePack, topicId);
    const nodeById = new Map(projection.nodes.map((n) => [n.id, n]));
    const explorationLinks = buildLensExplorationLinksByIdentity(dataset.claims, spots, projection.nodes);

    const visitedExpectations: ReadonlyArray<{ nodeId: string; expectedSpotId: string }> = [
      { nodeId: "place-sugu-okamoto", expectedSpotId: "spot-entity-4719c69900eeecde2958" },
      { nodeId: "place-itazuke-ruins", expectedSpotId: "spot-itatuke-ruins" },
      { nodeId: "place-hakata-sumiyoshi", expectedSpotId: "spot-sumiyoshi-hakata" },
      { nodeId: "place-fukuoka-city-museum", expectedSpotId: "spot-fukuoka-city-museum" },
      { nodeId: "place-iwatoyama-kofun", expectedSpotId: "spot-iwatoyama-kofun" },
      { nodeId: "place-sekijinsan-kofun", expectedSpotId: "spot-sekijinsan-kofun" },
      { nodeId: "place-zenichida-kofun", expectedSpotId: "spot-zenichida-kofun-cluster" },
      { nodeId: "place-naka-hachiman-kofun", expectedSpotId: "spot-naka-hachiman-kofun" },
      { nodeId: "place-hie-warehouse-site", expectedSpotId: "spot-hie-warehouse-site" },
      { nodeId: "place-kanenokuma-ruins", expectedSpotId: "spot-kanenokuma-ruins" },
      { nodeId: "place-morooka-b-site", expectedSpotId: "spot-morooka-b-hachimangu" },
      { nodeId: "place-najima-kofun", expectedSpotId: "spot-najima-kofun" },
      { nodeId: "place-imazato-fudo-kofun", expectedSpotId: "spot-imazato-fudo-kofun" },
    ];

    for (const { nodeId, expectedSpotId } of visitedExpectations) {
      const node = nodeById.get(nodeId);
      expect(node, `Node ${nodeId} should be projected`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, explorationLinks.get(node!.id), spots);
      expect(visitState.isVisited, `Node ${nodeId} should resolve as visited`).toBe(true);
      expect(visitState.primarySpotId).toBe(expectedSpotId);
    }

    const unvisitedFieldAnchors = [
      "place-tokoji-tsurugizuka-kofun",
      "place-naka-moated-site",
      "place-ae-kanga-site",
    ];
    for (const nodeId of unvisitedFieldAnchors) {
      const node = nodeById.get(nodeId);
      expect(node, `Unvisited frontier anchor ${nodeId} should be projected`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, explorationLinks.get(node!.id), spots);
      expect(visitState.isVisited, `Unvisited anchor ${nodeId} must remain unvisited frontier`).toBe(false);
    }
  });

  it("links bidirectionally via cross-topic portals to Yayoi, Ancient Chieftains, Sankakubuchi, and Matsuroi topics", () => {
    const suguPortals = resolveCrossTopicPortals(
      { id: "spot-entity-4719c69900eeecde2958", name: "須玖岡本遺跡群" },
      { currentTopicId: topicId },
    );
    expect(suguPortals.some((p) => p.topicId === "yayoi-archaeology-preset")).toBe(true);

    const iwatoyamaPortals = resolveCrossTopicPortals(
      { id: "spot-iwatoyama-kofun", name: "岩戸山古墳" },
      { currentTopicId: topicId },
    );
    expect(iwatoyamaPortals.some((p) => p.topicId === "ancient-chieftains-network")).toBe(true);
    expect(iwatoyamaPortals.some((p) => p.topicId === "matsuroi-kyushu-comparison-preset")).toBe(true);

    const zenichidaPortals = resolveCrossTopicPortals(
      { id: "spot-zenichida-kofun-cluster", name: "善一田古墳群" },
      { currentTopicId: "ancient-chieftains-network" },
    );
    expect(zenichidaPortals.some((p) => p.topicId === topicId)).toBe(true);

    const reverseFromYayoi = resolveCrossTopicPortals(
      { id: "spot-itatuke-ruins", name: "板付遺跡弥生館" },
      { currentTopicId: "yayoi-archaeology-preset" },
    );
    expect(reverseFromYayoi.some((p) => p.topicId === topicId)).toBe(true);
  });

  it("enforces all 5 scholarly caveats and enriches Sankakubuchi Mirrors & Kofun Typology archaeology overlays", () => {
    const allNotes = fukuokaNakaHiePack.assertions
      .map((a) => `${a.note ?? ""}\n${a.alternativeExplanation ?? ""}`)
      .join("\n");

    expect(allNotes).toContain("卑弥呼");
    expect(allNotes).toContain("まつろわぬもの");
    expect(allNotes).toContain("直接同じ勢力");
    expect(allNotes).toContain("被葬者");
    expect(allNotes).toContain("那津官家そのものと断定");

    expect(SANKAKUBUCHI_MIRRORS_OVERLAY.sites.some((s) => s.id === "site-naka-hachiman")).toBe(true);
    expect(KOFUN_TYPOLOGY_OVERLAY.sites.some((s) => s.id === "site-naka-hachiman-kofun")).toBe(true);
    expect(KOFUN_TYPOLOGY_OVERLAY.sites.some((s) => s.id === "site-tokoji-tsurugizuka")).toBe(true);
  });
});
