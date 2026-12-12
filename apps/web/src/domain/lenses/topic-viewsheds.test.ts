import { describe, expect, it } from "vitest";

import { registeredLensTopics } from "@/domain/lens-packs/knowledge-registry";
import { projectLensPreset } from "@/domain/lens-packs/projection";
import { resolveViewshedForSpot } from "@/domain/paleo-viewshed";
import {
  hasViewshedForTopic,
  resolveTopicViewshedTourNav,
  resolveViewshedsForTopic,
} from "./topic-viewsheds";

describe("Topic ⇔ 3D Paleo Viewshed Declarative Resolver (Issue #64)", () => {
  const topicById = new Map(registeredLensTopics.map((topic) => [topic.id, topic]));

  it("T1: Every resolved TopicViewshedEntry binds declaratively to a manifest spot and projected primarySpotId node", () => {
    let topicsWithViewshed = 0;

    for (const topic of registeredLensTopics) {
      const resolved = resolveViewshedsForTopic(topic.id);
      expect(hasViewshedForTopic(topic.id)).toBe(resolved.length > 0);
      if (resolved.length === 0) continue;

      topicsWithViewshed++;
      const projection = projectLensPreset(topic.pack, topic.presetId);
      const projectedNodeIds = new Set(projection.nodes.map((n) => n.id));
      const entityById = new Map(topic.pack.entities.map((e) => [e.id, e]));
      const seenSpots = new Set<string>();

      for (const entry of resolved) {
        expect(seenSpots.has(entry.spotId)).toBe(false);
        seenSpots.add(entry.spotId);
        expect(resolveViewshedForSpot(entry.spotId)).toBe(entry.spot);
        expect(projectedNodeIds.has(entry.nodeId)).toBe(true);
        expect(entityById.get(entry.nodeId)?.primarySpotId).toBe(entry.spotId);
      }
    }

    expect(topicsWithViewshed).toBeGreaterThanOrEqual(1);
  });

  it("T2: Prioritizes root nodes ahead of peripheral nodes when sorting topic viewsheds", () => {
    const jinguEntries = resolveViewshedsForTopic("jingu-kogo-legend-preset");
    expect(jinguEntries.length).toBeGreaterThanOrEqual(2);

    const firstNonRootIdx = jinguEntries.findIndex((entry) => !entry.isRootNode);
    if (firstNonRootIdx >= 0) {
      expect(firstNonRootIdx).toBeGreaterThan(0);
      for (let i = firstNonRootIdx; i < jinguEntries.length; i++) {
        expect(jinguEntries[i]!.isRootNode).toBe(false);
      }
    }

    const topic = topicById.get("jingu-kogo-legend-preset")!;
    const preset = topic.pack.presets.find((p) => p.id === topic.presetId)!;
    const rootIds = new Set(preset.rootEntityIds);
    expect(jinguEntries[0]!.isRootNode).toBe(true);
    expect(rootIds.has(jinguEntries[0]!.nodeId)).toBe(true);
  });

  it("T3: Key regional and network topics resolve expected 3D viewsheds while non-3D or unknown topics return empty", () => {
    const homan = resolveViewshedsForTopic("chikuzen-homan-shugendo-preset");
    expect(homan.map((e) => e.spotId)).toContain("spot-kamado-jinja-jogu");

    const korasan = resolveViewshedsForTopic("korasan-sacred-landscape-preset");
    expect(korasan.map((e) => e.spotId)).toContain("spot-kora-taisha");

    const genpei = resolveViewshedsForTopic("genpei-dannoura-network");
    expect(genpei.map((e) => e.spotId)).toEqual(
      expect.arrayContaining(["spot-import-3048de44", "spot-mekari-jinja"]),
    );

    const defense = resolveViewshedsForTopic("dazaifu-defense-preset");
    expect(defense.map((e) => e.spotId)).toEqual(
      expect.arrayContaining(["spot-mizuki-fortification", "spot-kamado-jinja-jogu"]),
    );

    const yayoi = resolveViewshedsForTopic("yayoi-archaeology-preset");
    expect(yayoi.map((e) => e.spotId)).toContain("spot-yoshinogari-site");

    const nakaHie = resolveViewshedsForTopic("fukuoka-naka-hie-preset");
    expect(nakaHie.map((e) => e.spotId)).toContain("spot-sumiyoshi-hakata");

    const archaicLocal = resolveViewshedsForTopic("archaic-local-shrines");
    expect(archaicLocal.map((e) => e.spotId)).toEqual(
      expect.arrayContaining(["spot-entity-c7a88993fa1035fe5cf1", "spot-entity-20c6c6a47c1356d70583"]),
    );

    const hyuga = resolveViewshedsForTopic("hyuga-mythology-preset");
    expect(hyuga.map((e) => e.spotId)).toContain("spot-entity-c7a88993fa1035fe5cf1");

    expect(resolveViewshedsForTopic("hagi-domain-politics")).toEqual([]);
    expect(hasViewshedForTopic("hagi-domain-politics")).toBe(false);
    expect(resolveViewshedsForTopic("nonexistent-topic-id")).toEqual([]);
    expect(hasViewshedForTopic("nonexistent-topic-id")).toBe(false);
  });

  it("T4: Topic-scoped 3D tour navigation wraps cleanly within the topic's spots and rejects foreign spots", () => {
    const genpeiEntries = resolveViewshedsForTopic("genpei-dannoura-network");
    expect(genpeiEntries.length).toBeGreaterThanOrEqual(2);

    const firstId = genpeiEntries[0]!.spotId;
    const lastId = genpeiEntries[genpeiEntries.length - 1]!.spotId;

    const firstNav = resolveTopicViewshedTourNav("genpei-dannoura-network", firstId);
    expect(firstNav).not.toBeNull();
    expect(firstNav!.total).toBe(genpeiEntries.length);
    expect(firstNav!.currentIndex).toBe(0);
    expect(firstNav!.prevSpotId).toBe(lastId);

    const lastNav = resolveTopicViewshedTourNav("genpei-dannoura-network", lastId);
    expect(lastNav).not.toBeNull();
    expect(lastNav!.nextSpotId).toBe(firstId);

    expect(resolveTopicViewshedTourNav("dazaifu-defense-preset", "spot-import-3048de44")).toBeNull();
    expect(resolveTopicViewshedTourNav("hagi-domain-politics", "usa-jingu")).toBeNull();
  });

  it("T5: All Phase-2 3D viewshed spots keep observer diorama projection inside frame (Issue #70)", () => {
    for (const spotId of [
      "spot-entity-20c6c6a47c1356d70583",
      "spot-entity-c7a88993fa1035fe5cf1",
      "spot-sumiyoshi-hakata",
      "spot-yoshinogari-site",
      "spot-mizuki-fortification",
    ]) {
      const viewshed = resolveViewshedForSpot(spotId);
      expect(viewshed, `Expected 3D viewshed for ${spotId}`).not.toBeNull();
      expect(viewshed!.observer.dioramaProj.inFrame).toBe(true);
      expect(viewshed!.dioramaLandmarks.some((lm) => lm.inFrame)).toBe(true);
    }
  });
});

