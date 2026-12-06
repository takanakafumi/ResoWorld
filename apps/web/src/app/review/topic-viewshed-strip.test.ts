import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import publishedDataset from "@/data/published-review-dataset.json";
import { resolveLensTopics } from "@/domain/lenses/topic-resolver";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import { LensTopicSidebar } from "./lens-topic-sidebar";
import { TopicViewshedStrip } from "./topic-viewshed-strip";

describe("TopicViewshedStrip & LensTopicSidebar 3D UI Integration (Issue #64)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as ReviewDataset["claims"];

  it("renders nothing for LENS topics without 3D viewsheds", () => {
    const html = renderToStaticMarkup(
      createElement(TopicViewshedStrip, {
        topicId: "religion-concepts",
        topicLabel: "宗教・祭祀の基本概念",
      }),
    );
    expect(html).toBe("");

    const unknownHtml = renderToStaticMarkup(
      createElement(TopicViewshedStrip, {
        topicId: "unknown-topic",
        topicLabel: "Unknown",
      }),
    );
    expect(unknownHtml).toBe("");
  });

  it("renders topic 3D entry chips with root marker and expand affordance for topics with viewsheds", () => {
    const homanHtml = renderToStaticMarkup(
      createElement(TopicViewshedStrip, {
        topicId: "chikuzen-homan-shugendo-preset",
        topicLabel: "宝満山・英彦山・若杉山の修験霊山網と形成モデル対比",
        selectedSpotId: "spot-kamado-jinja-jogu",
      }),
    );
    expect(homanHtml).toContain('data-testid="topic-viewshed-strip"');
    expect(homanHtml).toContain('data-topic-viewshed-spot="spot-kamado-jinja-jogu"');
    expect(homanHtml).toContain("3D 古代地形・視界");
    expect(homanHtml).toContain("主座");

    const genpeiHtml = renderToStaticMarkup(
      createElement(TopicViewshedStrip, {
        topicId: "genpei-dannoura-network",
        topicLabel: "源平合戦・瀬戸内海壇と壇ノ浦決戦",
      }),
    );
    expect(genpeiHtml).toContain('data-topic-viewshed-spot="spot-import-3048de44"');
    expect(genpeiHtml).toContain('data-topic-viewshed-spot="spot-mekari-jinja"');

    const defenseHtml = renderToStaticMarkup(
      createElement(TopicViewshedStrip, {
        topicId: "dazaifu-defense-preset",
        topicLabel: "白村江敗戦後の大宰府防衛ライン",
      }),
    );
    expect(defenseHtml).toContain('data-topic-viewshed-spot="spot-mizuki-fortification"');
  });

  it("renders compact 3D badge inside LensTopicSidebar for topics owning 3D viewsheds", () => {
    const religionTopics = resolveLensTopics({
      perspectiveId: "religion",
      claims,
      spots,
      includeUnvisited: true,
    });
    expect(religionTopics.length).toBeGreaterThanOrEqual(2);

    const sidebarHtml = renderToStaticMarkup(
      createElement(LensTopicSidebar, {
        topics: religionTopics,
        selectedTopicId: religionTopics[0]!.id,
        onSelectTopic: () => {},
        lensLabel: "宗教",
      }),
    );
    expect(sidebarHtml).toContain('data-topic-viewshed-badge="true"');
  });
});
