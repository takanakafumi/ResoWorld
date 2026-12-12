import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  registeredLensKnowledgePacks,
  registeredLensTopics,
  type LensPerspectiveId,
} from "@/domain/lens-packs/knowledge-registry";
import {
  knowledgeMapConnectionsForLens,
  knowledgeVisitFrontierSuggestionsForVisitedSpots,
} from "@/domain/map/registry";
import { projectKnowledgeMapConnections } from "@/domain/map/connections";
import { projectMapMarkers } from "@/domain/map/markers";

describe("All Lens Topics Integrity and Isolation Test", () => {
  const atlasPath = path.resolve(__dirname, "../../../../../data/imports/review/travel-atlas.yamatai.json");
  const fallbackPath = path.resolve(__dirname, "../../data/published-review-dataset.json");
  const atlas = fs.existsSync(atlasPath)
    ? JSON.parse(fs.readFileSync(atlasPath, "utf8"))
    : (JSON.parse(fs.readFileSync(fallbackPath, "utf8")) as { atlas: any }).atlas;
  const allSuggestions = [
    ...(atlas.suggestions || []),
    ...knowledgeVisitFrontierSuggestionsForVisitedSpots(atlas.spots, { includeUnanchored: true }),
  ];

  it("verifies religion lens connections scoping according to ADR 0015", () => {
    const religionConnections = atlas.connections.filter((c: any) => c.lensId === "religion");
    expect(religionConnections.length).toBeGreaterThanOrEqual(5);

    const localShrine = religionConnections.find((c: any) => c.id === "connection-evidence-claim-6006f254550ec1856533");
    expect(localShrine).toBeDefined();
    expect(localShrine.topicId).toBe("archaic-local-shrines");

    const syncretism = religionConnections.find((c: any) => c.id === "shinbutsu-as-space");
    expect(syncretism).toBeDefined();
    expect(syncretism.topicId).toBe("usa-rokugo-syncretism-preset");

    const mountain = religionConnections.find((c: any) => c.id === "mountain-is-sanctuary");
    expect(mountain).toBeDefined();
    expect(mountain.topicId).toBe("usa-rokugo-syncretism-preset");

    const ritualState = religionConnections.find((c: any) => c.id === "ritual-to-state");
    expect(ritualState).toBeDefined();
    expect(ritualState.topicId).toBe("munakata-three-shrines");

    const religionNet = religionConnections.find((c: any) => c.id === "religion-as-network");
    expect(religionNet).toBeDefined();
    expect(religionNet.topicId).toBe("usa-rokugo-syncretism-preset");
  });

  it("ensures no Buddhist/Syncretic connections leak into Mythology lens topics", () => {
    const mythConnections = atlas.connections.filter((c: any) => c.lensId === "mythology");
    expect(mythConnections.some((c: any) => c.id === "shinbutsu-as-space")).toBe(false);
    expect(mythConnections.some((c: any) => c.id === "mountain-is-sanctuary")).toBe(false);
    expect(mythConnections.some((c: any) => c.id === "ritual-to-state")).toBe(false);
    expect(mythConnections.some((c: any) => c.id === "religion-as-network")).toBe(false);
  });

  it("verifies clean connection and suggestion scoping across all registered topics", () => {
    const perspectives: LensPerspectiveId[] = ["route", "religion", "politics", "people", "mythology"];

    for (const perspective of perspectives) {
      const topics = registeredLensTopics.filter((t) => t.perspectiveId === perspective);
      const baseConnections = knowledgeMapConnectionsForLens(perspective, atlas.spots);

      for (const topic of topics) {
        const effectiveTopicId = topic.id;

        // 1. Knowledge connections for this topic
        const topicFilteredKnowledgeConnections = baseConnections.filter((c) =>
          c.lensRefs?.some((ref) => ref.topicId === effectiveTopicId || ref.presetId === effectiveTopicId)
        );

        // 2. Review connections for this topic
        const topicReviewConnections = atlas.connections.filter((c: any) => {
          if (c.lensId !== perspective) return false;
          if (c.topicId) return c.topicId === effectiveTopicId;
          return false;
        });

        // 3. Suggestions scoped to this topic
        const topicScopedSuggestions = allSuggestions.filter((s: any) => {
          if (s.topicId) {
            return s.topicId === effectiveTopicId;
          }
          if (s.connectionIds && s.connectionIds.length > 0) {
            const matchesKnowledge = topicFilteredKnowledgeConnections.some((c) =>
              s.connectionIds.some((cid: string) => c.id.includes(cid) || c.id === cid)
            );
            if (matchesKnowledge) return true;

            const matchesReview = topicReviewConnections.some((c: any) =>
              s.connectionIds.includes(c.id)
            );
            if (matchesReview) return true;
          }
          return false;
        });

        // 4. Map markers projection
        const projectedKnowledge = projectKnowledgeMapConnections(topicFilteredKnowledgeConnections);
        const markers = projectMapMarkers({
          spots: atlas.spots,
          suggestions: topicScopedSuggestions,
          mapConnections: projectedKnowledge,
          suggestionsVisible: true,
        });

        const candidateMarkers = markers.filter((m) => m.kind === "suggestion");

        // Every candidate marker must have a non-empty label and valid coordinates
        for (const candidate of candidateMarkers) {
          expect(candidate.label).toBeTruthy();
          expect(candidate.latitude).toBeGreaterThan(30);
          expect(candidate.latitude).toBeLessThan(40);
          expect(candidate.longitude).toBeGreaterThan(128);
          expect(candidate.longitude).toBeLessThan(140);
        }

        // Specific isolation checks:
        // Akama only in ancient highways and genpei dannoura
        if (effectiveTopicId !== "ancient-highways-preset" && effectiveTopicId !== "genpei-dannoura-network") {
          expect(candidateMarkers.some((m) => m.label.includes("赤間"))).toBe(false);
        }

        // Yoshinogari only in wajinden / yayoi presets
        if (
          effectiveTopicId !== "wajinden-route-comparison" &&
          effectiveTopicId !== "yayoi-archaeology-preset"
        ) {
          expect(candidateMarkers.some((m) => m.label.includes("吉野ヶ里"))).toBe(false);
        }
      }
    }
  });

  it("verifies that every registered lens topic has a valid layout archetype and label", () => {
    const validArchetypes = ["sequence", "genealogy", "hub-spoke", "faction", "matrix", "stratum"];
    for (const topic of registeredLensTopics) {
      expect(topic.archetype).toBeDefined();
      expect(validArchetypes).toContain(topic.archetype);
      expect(topic.archetypeLabel).toBeTruthy();
    }
  });

  it("verifies strict dataset connection & suggestion scoping and geometry preconditions (Rule 1 & Rule 2)", () => {
    const topicById = new Map(registeredLensTopics.map((t) => [t.id, t]));

    for (const conn of atlas.connections) {
      if (conn.connectionKind === "itinerary") {
        expect(
          conn.lensId === "itinerary" || conn.id.startsWith("itinerary-"),
          `Non-itinerary theme "${conn.id}" is misclassified as connectionKind="itinerary".`,
        ).toBe(true);
      }

      if (conn.displayMode === "hull") {
        expect(
          (conn.spotIds ?? []).length,
          `Hull connection "${conn.id}" must reference at least 3 spots.`,
        ).toBeGreaterThanOrEqual(3);
      }

      if (conn.topicId != null) {
        const registeredTopic = topicById.get(conn.topicId);
        expect(
          registeredTopic,
          `Connection "${conn.id}" references unregistered topicId "${conn.topicId}".`,
        ).toBeDefined();
        expect(
          conn.lensId,
          `Connection "${conn.id}" lensId "${conn.lensId}" must match registered topic "${conn.topicId}" perspective "${registeredTopic?.perspectiveId}".`,
        ).toBe(registeredTopic?.perspectiveId);
      }
    }

    for (const suggestion of atlas.suggestions || []) {
      if (suggestion.topicId != null) {
        const registeredTopic = topicById.get(suggestion.topicId);
        expect(
          registeredTopic,
          `Suggestion "${suggestion.id}" references unregistered topicId "${suggestion.topicId}".`,
        ).toBeDefined();
        if (suggestion.lensId) {
          expect(
            suggestion.lensId,
            `Suggestion "${suggestion.id}" lensId "${suggestion.lensId}" must match registered topic "${suggestion.topicId}" perspective "${registeredTopic?.perspectiveId}".`,
          ).toBe(registeredTopic?.perspectiveId);
        }
      }
    }
  });

  it("verifies every explicit primarySpotId across all registered Knowledge Packs obeys Plan A and references a real Atlas spot", () => {
    const spotById = new Map<string, { id: string; name: string; kind: string; mapRole?: string }>(
      atlas.spots.map((s: any) => [s.id, s]),
    );
    let explicitBindingCount = 0;

    for (const reg of registeredLensKnowledgePacks) {
      const pack = reg.pack;
      for (const entity of pack.entities) {
        if (!entity.primarySpotId) continue;
        explicitBindingCount += 1;

        // Plan A safety: only concrete physical place entities may bind primarySpotId
        expect(
          entity.kind,
          `Plan A violation: non-place entity "${pack.id}/${entity.id}" (${entity.kind}) must not declare primarySpotId "${entity.primarySpotId}".`,
        ).toBe("place");

        const spot = spotById.get(entity.primarySpotId);
        expect(
          spot,
          `Dangling primarySpotId: "${pack.id}/${entity.id}" references non-existent Atlas spot "${entity.primarySpotId}".`,
        ).toBeDefined();
      }
    }

    // Deterministic binding coverage sanity floor (semantic floor, not snapshot count)
    expect(explicitBindingCount).toBeGreaterThanOrEqual(100);

    // Ensure archaeological site entity binds to the ruin itself, not its adjacent guidance museum
    const yayoiPack = registeredLensKnowledgePacks.find((r) => r.pack.id === "yayoi-archaeology-network")?.pack;
    const hiratsuka = yayoiPack?.entities.find((e) => e.id === "place-hiratsuka-kawazoe");
    expect(hiratsuka?.primarySpotId).toBe("spot-import-608c9e65");
  });
});
