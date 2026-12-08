import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { registeredLensTopics } from "@/domain/lens-packs/knowledge-registry";
import { resolveLensTopics } from "@/domain/lenses/topic-resolver";
import { PALEO_VIEWSHED_MANIFEST } from "@/domain/paleo-viewshed";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import {
  TOPIC_VISUAL_DISCLAIMER,
  hasTopicVisual,
  listRegisteredTopicVisuals,
  resolveTopicVisual,
} from "./topic-visuals";
import { StructuralThesisBanner } from "@/app/review/structural-thesis-banner";
import { LensTopicSidebar } from "@/app/review/lens-topic-sidebar";

describe("LENS Topic Symbolic Visuals Invariants & UI Integration (Issue #75)", () => {
  const publicRoot = path.resolve(__dirname, "../../../public");
  const topicIds = new Set(registeredLensTopics.map((topic) => topic.id));
  const dataset = publishedDataset as unknown as ReviewDataset;

  it("validates every registered topic visual binds to a real topic, WebP asset (<=250KB), exact bytes, and optional DEM ref", () => {
    const visuals = listRegisteredTopicVisuals();
    expect(visuals.length).toBeGreaterThanOrEqual(3);

    for (const visual of visuals) {
      expect(topicIds.has(visual.topicId), `Unknown topicId: ${visual.topicId}`).toBe(true);
      expect(hasTopicVisual(visual.topicId)).toBe(true);
      expect(resolveTopicVisual(visual.topicId)).toBe(visual);
      expect(visual.imageUrl).toMatch(
        new RegExp(`^/maps/topic-visuals/${visual.topicId}\\.webp$`),
      );
      expect(visual.alt.length).toBeGreaterThan(8);
      expect(visual.caption.length).toBeGreaterThan(15);
      expect(visual.eraTag.length).toBeGreaterThan(2);
      expect(visual.disclaimer).toBe(TOPIC_VISUAL_DISCLAIMER);
      expect(visual.disclaimer).toContain("生成AI");

      if (visual.demReferenceSpotId) {
        expect(
          Object.prototype.hasOwnProperty.call(
            PALEO_VIEWSHED_MANIFEST.spotsById,
            visual.demReferenceSpotId,
          ),
        ).toBe(true);
      }

      const absPath = path.join(publicRoot, visual.imageUrl.replace(/^\//, ""));
      expect(fs.existsSync(absPath), `Missing topic visual WebP: ${absPath}`).toBe(true);
      const stat = fs.statSync(absPath);
      expect(stat.size).toBeGreaterThan(0);
      expect(stat.size).toBeLessThanOrEqual(250 * 1024);
      expect(visual.bytes).toBe(stat.size);
    }

    expect(resolveTopicVisual("toString")).toBeNull();
    expect(resolveTopicVisual("nonexistent-topic-id")).toBeNull();
    expect(hasTopicVisual("nonexistent-topic-id")).toBe(false);
  });

  it("renders basePath-aware thumbnail trigger and lightbox in StructuralThesisBanner only for topics with visuals", () => {
    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const defenseHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "dazaifu-defense-preset",
            label: "白村江後の古代国防・山城",
          },
        }),
      );
      expect(defenseHtml).toContain('data-topic-visual-trigger="true"');
      expect(defenseHtml).toContain(
        "/ResoWorld/maps/topic-visuals/dazaifu-defense-preset.webp",
      );
      expect(defenseHtml).toContain('data-testid="topic-visual-lightbox"');
      expect(defenseHtml).toContain("3D地形補助");

      const marineHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "marine-deities-preset",
            label: "海洋神話と古代海人族三系統",
          },
        }),
      );
      expect(marineHtml).toContain('data-topic-visual-trigger="true"');
      expect(marineHtml).toContain(
        "/ResoWorld/maps/topic-visuals/marine-deities-preset.webp",
      );
      expect(marineHtml).not.toContain("3D地形補助");

      const uncoveredHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "yamatai-politics",
            label: "伊都国一大率と古代倭国の政治構造",
          },
        }),
      );
      expect(uncoveredHtml).not.toContain("data-topic-visual-trigger");
      expect(uncoveredHtml).not.toContain("topic-visual-lightbox");
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });

  it("renders miniature thumbnails in LensTopicSidebar for covered topics with basePath prefix", () => {
    const politicsTopics = resolveLensTopics({
      perspectiveId: "politics",
      claims: dataset.claims,
      spots: (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[],
    });

    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const sidebarHtml = renderToStaticMarkup(
        createElement(LensTopicSidebar, {
          topics: politicsTopics,
          selectedTopicId: "dazaifu-defense-preset",
          onSelectTopic: () => {},
          lensLabel: "政治・社会",
        }),
      );
      expect(sidebarHtml).toContain('data-topic-visual-thumb="true"');
      expect(sidebarHtml).toContain(
        "/ResoWorld/maps/topic-visuals/dazaifu-defense-preset.webp",
      );
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });
});
