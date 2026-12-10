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

  it("validates every registered topic visual binds to a visible non-STRATUM LENS topic, WebP asset (<=250KB), exact bytes, optional DEM ref, covers all 5 perspectives, and fully covers mythology/religion/people/route", () => {
    const visuals = listRegisteredTopicVisuals();
    expect(visuals.length).toBeGreaterThanOrEqual(28);

    const topicById = new Map(registeredLensTopics.map((topic) => [topic.id, topic]));
    const allSpots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
    const visibleLensTopicIds = new Set<string>();
    const coveredPerspectives = new Set<string>();
    const allPerspectives = ["mythology", "religion", "politics", "people", "route"] as const;
    const fullyCoveredPerspectives = new Set<string>(["mythology", "religion", "people", "route"]);

    for (const perspectiveId of allPerspectives) {
      for (const resolved of resolveLensTopics({
        perspectiveId,
        claims: dataset.claims,
        spots: allSpots,
      })) {
        visibleLensTopicIds.add(resolved.id);
        if (hasTopicVisual(resolved.id)) {
          coveredPerspectives.add(perspectiveId);
        } else if (fullyCoveredPerspectives.has(perspectiveId)) {
          expect(
            hasTopicVisual(resolved.id),
            `Topic "${resolved.id}" in completed perspective "${perspectiveId}" must have a registered topic visual`,
          ).toBe(true);
        }
      }
    }

    for (const perspectiveId of allPerspectives) {
      expect(
        coveredPerspectives.has(perspectiveId),
        `Perspective "${perspectiveId}" should have at least 1 visible LENS topic visual`,
      ).toBe(true);
    }

    for (const visual of visuals) {
      expect(topicIds.has(visual.topicId), `Unknown topicId: ${visual.topicId}`).toBe(true);
      const registeredTopic = topicById.get(visual.topicId);
      expect(
        Boolean(registeredTopic?.isStratum),
        `Topic visual "${visual.topicId}" must not target a STRATUM-only hidden topic`,
      ).toBe(false);
      expect(
        visibleLensTopicIds.has(visual.topicId),
        `Topic visual "${visual.topicId}" must be reachable in resolveLensTopics() across the 5 LENS perspectives`,
      ).toBe(true);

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

      const usaHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "usa-rokugo-syncretism-preset",
            label: "宇佐八幡と六郷満山の神仏習合・山岳修行網",
          },
        }),
      );
      expect(usaHtml).toContain('data-topic-visual-trigger="true"');
      expect(usaHtml).toContain(
        "/ResoWorld/maps/topic-visuals/usa-rokugo-syncretism-preset.webp",
      );
      expect(usaHtml).not.toContain("3D地形補助");

      const chieftainsHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "ancient-chieftains-network",
            label: "筑紫君磐井・古代海人首長の人物相関網",
          },
        }),
      );
      expect(chieftainsHtml).toContain('data-topic-visual-trigger="true"');
      expect(chieftainsHtml).toContain(
        "/ResoWorld/maps/topic-visuals/ancient-chieftains-network.webp",
      );
      expect(chieftainsHtml).not.toContain("3D地形補助");

      const mineralHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "prehistoric-supply-chain-preset",
            label: "古代列島鉱物交易：ヒスイ・朱・鉄・碧玉サプライチェーン",
          },
        }),
      );
      expect(mineralHtml).toContain('data-topic-visual-trigger="true"');
      expect(mineralHtml).toContain(
        "/ResoWorld/maps/topic-visuals/prehistoric-supply-chain-preset.webp",
      );
      expect(mineralHtml).not.toContain("3D地形補助");

      const uncoveredHtml = renderToStaticMarkup(
        createElement(StructuralThesisBanner, {
          topic: {
            id: "synthetic-uncovered-topic-id",
            label: "未登録トピックのフォールバック検証",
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

  it("renders miniature thumbnails in LensTopicSidebar for covered topics across all 5 perspectives with basePath prefix", () => {
    const allSpots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
    const cases = [
      {
        perspectiveId: "mythology" as const,
        topicId: "jingu-kogo-legend-preset",
        lensLabel: "神話",
      },
      {
        perspectiveId: "politics" as const,
        topicId: "dazaifu-defense-preset",
        lensLabel: "政治・社会",
      },
      {
        perspectiveId: "religion" as const,
        topicId: "usa-rokugo-syncretism-preset",
        lensLabel: "宗教",
      },
      {
        perspectiveId: "people" as const,
        topicId: "ishin-figures-network",
        lensLabel: "人物",
      },
      {
        perspectiveId: "route" as const,
        topicId: "ancient-highways-preset",
        lensLabel: "ルート・交易",
      },
    ];

    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      for (const c of cases) {
        const topics = resolveLensTopics({
          perspectiveId: c.perspectiveId,
          claims: dataset.claims,
          spots: allSpots,
        });
        const sidebarHtml = renderToStaticMarkup(
          createElement(LensTopicSidebar, {
            topics,
            selectedTopicId: c.topicId,
            onSelectTopic: () => {},
            lensLabel: c.lensLabel,
          }),
        );
        expect(sidebarHtml).toContain('data-topic-visual-thumb="true"');
        expect(sidebarHtml).toContain(`/ResoWorld/maps/topic-visuals/${c.topicId}.webp`);
      }
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });
});
