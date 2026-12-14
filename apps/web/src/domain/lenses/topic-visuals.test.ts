import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { recognitionLensDefinitions } from "@/app/review/use-atlas-lens-state";
import { registeredLensTopics, type LensPerspectiveId } from "@/domain/lens-packs/knowledge-registry";
import { resolveLensTopics } from "@/domain/lenses/topic-resolver";
import { PALEO_VIEWSHED_MANIFEST } from "@/domain/paleo-viewshed";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import {
  TOPIC_VISUAL_DISCLAIMER,
  listRegisteredTopicVisuals,
  resolveTopicVisual,
} from "./topic-visuals";
import { StructuralThesisBanner } from "@/app/review/structural-thesis-banner";
import { LensTopicSidebar } from "@/app/review/lens-topic-sidebar";

describe("LENS Topic Symbolic Visuals Invariants & UI Integration (Issue #75/#77)", () => {
  const publicRoot = path.resolve(__dirname, "../../../public");
  const topicIds = new Set(registeredLensTopics.map((topic) => topic.id));
  const dataset = publishedDataset as unknown as ReviewDataset;

  it("validates exact 100% bijection across all 34 LENS topics (via resolveLensTopics SSOT), WebP assets (<=250KB), and exact bytes", () => {
    const visuals = listRegisteredTopicVisuals();
    expect(visuals.length).toBeGreaterThanOrEqual(34);

    const registeredTopicIds = new Set(
      registeredLensTopics.map((topic) => topic.id),
    );
    const allSpots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
    const visibleLensTopicIds = new Set<string>();
    const allPerspectives = recognitionLensDefinitions
      .filter((lens): lens is typeof lens & { id: LensPerspectiveId } => lens.id !== "overview")
      .map((lens) => lens.id);

    for (const perspectiveId of allPerspectives) {
      const uiTopics = resolveLensTopics({
        perspectiveId,
        claims: dataset.claims,
        spots: allSpots,
      });
      expect(
        uiTopics.length,
        `Perspective "${perspectiveId}" should expose UI topics`,
      ).toBeGreaterThan(0);

      for (const resolved of uiTopics) {
        visibleLensTopicIds.add(resolved.id);
        expect(
          resolveTopicVisual(resolved.id),
          `UI-visible topic "${resolved.id}" in perspective "${perspectiveId}" must have a registered topic visual`,
        ).not.toBeNull();
      }
    }

    expect(visibleLensTopicIds).toEqual(registeredTopicIds);
    expect(visuals.length).toBe(visibleLensTopicIds.size);

    for (const visual of visuals) {
      expect(topicIds.has(visual.topicId), `Unknown topicId: ${visual.topicId}`).toBe(true);
      expect(
        visibleLensTopicIds.has(visual.topicId),
        `Topic visual "${visual.topicId}" must be reachable in resolveLensTopics() across the 5 LENS perspectives`,
      ).toBe(true);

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

  it("renders miniature thumbnails in LensTopicSidebar for all UI-visible topics across all 5 perspectives (including unvisited topics) with basePath prefix", () => {
    const allSpots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
    const cases = [
      {
        perspectiveId: "mythology" as const,
        topicId: "jinmu-yamato-conquest-preset",
        lensLabel: "神・系譜",
        minCount: 7,
        expectedIds: [
          "jinmu-yamato-conquest-preset",
          "hyuga-umiyamasachi-route",
          "izumo-kunitsukami-preset",
        ],
      },
      {
        perspectiveId: "politics" as const,
        topicId: "matsuroi-kyushu-comparison-preset",
        lensLabel: "政治・社会",
        minCount: 11,
        expectedIds: [
          "dazaifu-defense-preset",
          "matsuroi-kyushu-comparison-preset",
          "nagoya-genkai-castle-network-preset",
        ],
      },
      {
        perspectiveId: "religion" as const,
        topicId: "usa-rokugo-syncretism-preset",
        lensLabel: "宗教",
        minCount: 9,
        expectedIds: ["usa-rokugo-syncretism-preset"],
      },
      {
        perspectiveId: "people" as const,
        topicId: "genpei-dannoura-network",
        lensLabel: "人物",
        minCount: 3,
        expectedIds: ["ancient-chieftains-network", "ishin-figures-network", "genpei-dannoura-network"],
      },
      {
        perspectiveId: "route" as const,
        topicId: "ancient-highways-preset",
        lensLabel: "ルート",
        minCount: 5,
        expectedIds: ["ancient-highways-preset"],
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
        const registeredCount = registeredLensTopics.filter(
          (t) => t.perspectiveId === c.perspectiveId,
        ).length;
        expect(topics.length).toBe(registeredCount);
        expect(topics.length).toBeGreaterThanOrEqual(c.minCount);
        const sidebarHtml = renderToStaticMarkup(
          createElement(LensTopicSidebar, {
            topics,
            selectedTopicId: c.topicId,
            onSelectTopic: () => {},
            lensLabel: c.lensLabel,
          }),
        );
        const thumbMatches = sidebarHtml.match(/data-topic-visual-thumb="true"/g) ?? [];
        expect(thumbMatches).toHaveLength(topics.length);
        for (const expectedId of c.expectedIds) {
          expect(sidebarHtml).toContain(`/ResoWorld/maps/topic-visuals/${expectedId}.webp`);
        }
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
