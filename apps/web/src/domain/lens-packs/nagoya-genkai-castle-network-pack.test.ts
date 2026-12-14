import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import { nagoyaGenkaiCastleNetworkPack } from "./nagoya-genkai-castle-network-pack";
import { buildLensExplorationLinksByIdentity } from "./exploration-links";
import { resolveEntityVisitState } from "./entity-visit-state";
import { projectLensPreset } from "./projection";
import { registeredLensTopics } from "./knowledge-registry";
import { shikinaishaNetworkPack } from "./pack-loader";
import { ancientMaterialCulturePack } from "./ancient-material-culture-pack";
import { earlyModernPortNetworkPack } from "./early-modern-port-network-pack";

describe("Issue #81: Nagoya-Genkai Castle Reorganization Pack & Regional LENS Coverage", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const claims = dataset.claims;

  it("registers nagoya-genkai-castle-network-preset cleanly in politics LENS with regional spatialScale and 2 scopeClusters", () => {
    const topic = registeredLensTopics.find((t) => t.id === "nagoya-genkai-castle-network-preset");
    expect(topic).toBeDefined();
    expect(topic?.perspectiveId).toBe("politics");
    expect(topic?.spatialScale).toBe("regional");
    expect(topic?.archetype).toBe("matrix");
    expect(topic?.scopeClusters?.length).toBe(2);
  });

  it("promotes all 8 visited Genkai castle/town spots via triple-space bijection while keeping unvisited Karatsu/Fukuoka Castle frontiers unvisited and enforcing Plan A", () => {
    const projection = projectLensPreset(
      nagoyaGenkaiCastleNetworkPack,
      "nagoya-genkai-castle-network-preset",
    );
    const links = buildLensExplorationLinksByIdentity(claims, spots, projection.nodes);

    for (const visitedId of [
      "place-najima-castle-ruins",
      "place-nagoya-castle-ruins",
      "place-nagoya-castle-museum",
      "place-tajima-jinja-genkai",
      "place-hadomisaki-strait",
      "place-karatsu-castle-outer-moat",
      "place-karatsu-nishiteramachi",
      "place-karatsu-jinja",
    ]) {
      const node = projection.nodes.find((n) => n.id === visitedId);
      expect(node, `Expected node ${visitedId}`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, links.get(node!.id), spots);
      expect(visitState.isVisited, `${visitedId} must resolve as visited`).toBe(true);
    }

    for (const frontierId of ["place-karatsu-castle-main", "place-fukuoka-castle-maizuru"]) {
      const node = projection.nodes.find((n) => n.id === frontierId);
      expect(node, `Expected frontier node ${frontierId}`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, links.get(node!.id), spots);
      expect(visitState.isVisited, `${frontierId} must stay unvisited frontier`).toBe(false);
    }

    // Plan A safety: non-place entities never bind to physical coordinates or primarySpotId
    for (const entity of nagoyaGenkaiCastleNetworkPack.entities) {
      if (entity.kind !== "place") {
        expect(entity.coordinates).toBeUndefined();
        expect(entity.primarySpotId).toBeUndefined();
      }
    }
  });

  it("verifies Issue #81 existing LENS pack augmentations (Tajima Shrine, Kuri-Sozui Kofun, Funabaru Kofun, Fukuyama Castle) resolve as visited", () => {
    const checks: ReadonlyArray<readonly [typeof shikinaishaNetworkPack, string, string]> = [
      [shikinaishaNetworkPack, "shikinaisha-network-preset", "place-tajima-jinja"],
      [ancientMaterialCulturePack, "sankakubuchi-alliance-preset", "place-kuri-sozui-kofun"],
      [ancientMaterialCulturePack, "prehistoric-supply-chain-preset", "place-funabaru-kofun"],
      [earlyModernPortNetworkPack, "early-modern-port-network-preset", "fukuyama-castle"],
    ];

    for (const [pack, presetId, entityId] of checks) {
      const projection = projectLensPreset(pack, presetId);
      const links = buildLensExplorationLinksByIdentity(claims, spots, projection.nodes);
      const node = projection.nodes.find((n) => n.id === entityId);
      expect(node, `Expected ${entityId} in ${presetId}`).toBeDefined();
      const visitState = resolveEntityVisitState(node!, links.get(node!.id), spots);
      expect(visitState.isVisited, `${entityId} in ${presetId} must be visited`).toBe(true);
    }
  });
});
