import { describe, expect, it } from "vitest";
import {
  isShrineSpot,
  resolveSpotDeityContext,
  SHRINE_DEITY_REGISTRY,
} from "./shrine-deity-registry";

describe("shrine deity registry and spot resolver (ADR-0019)", () => {
  describe("isShrineSpot guard", () => {
    it("correctly identifies shrine spots", () => {
      expect(isShrineSpot({ name: "筑紫神社", kind: "神社" })).toBe(true);
      expect(isShrineSpot({ name: "宇佐神宮", kind: "神社・八幡信仰" })).toBe(true);
      expect(isShrineSpot({ name: "宇美八幡宮", kind: "神社・祭祀" })).toBe(true);
      expect(isShrineSpot({ name: "宗像大社 辺津宮", kind: "神社・祭祀" })).toBe(true);
      expect(isShrineSpot({ name: "和田八幡宮（刻線の石）", kind: "神社・神仏習合" })).toBe(true);
    });

    it("correctly rejects non-shrine spots", () => {
      expect(isShrineSpot({ name: "宮島口", kind: "station" })).toBe(false);
      expect(isShrineSpot({ name: "九州歴史資料館", kind: "博物館" })).toBe(false);
      expect(isShrineSpot({ name: "大野城跡", kind: "城跡" })).toBe(false);
      expect(isShrineSpot({ name: "水城跡", kind: "史跡" })).toBe(false);
      expect(isShrineSpot({ name: "岩戸山古墳", kind: "古墳" })).toBe(false);
    });
  });

  describe("resolveSpotDeityContext", () => {
    it("resolves Deep Stratigraphy profile for Chikushi Shrine with hasStratigraphyProfile = true", () => {
      const context = resolveSpotDeityContext({
        id: "spot-entity-20c6c6a47c1356d70583",
        name: "筑紫神社",
        kind: "神社",
      });

      expect(context).toBeDefined();
      expect(context?.hasStratigraphyProfile).toBe(true);
      expect(context?.stratigraphyProfileId).toBe("stratigraphy-chikushi-jinja");
      expect(context?.currentDeities).toContain("筑紫の神");
      expect(context?.currentDeities).toContain("五十猛命");
      expect(context?.ancientBedrockOrLegend).toContain("荒ぶる神");
      expect(context?.ancientBedrockOrLegend).toContain("命尽くす");
      expect(context?.sourceNote).toContain("風土記");
    });

    it("resolves Deep Stratigraphy profile for Munakata Taisha", () => {
      const context = resolveSpotDeityContext({
        id: "munakata-taisha",
        name: "宗像大社 辺津宮",
        kind: "神社・祭祀",
      });

      expect(context).toBeDefined();
      expect(context?.hasStratigraphyProfile).toBe(true);
      expect(context?.stratigraphyProfileId).toBe("stratigraphy-munakata-okinoshima");
      expect(context?.currentDeities).toContain("宗像三女神");
    });

    it("resolves Deep Stratigraphy profile for Takasu Shrine (高祖神社) after Issue #65 promotion", () => {
      const koso = resolveSpotDeityContext({
        name: "高祖神社",
        kind: "神社",
      });
      expect(koso).toBeDefined();
      expect(koso?.hasStratigraphyProfile).toBe(true);
      expect(koso?.stratigraphyProfileId).toBe("stratigraphy-takasu-jinja");
      expect(koso?.currentDeities).toContain("彦火々出見尊");
      expect(koso?.ancientBedrockOrLegend).toContain("怡土城");
      expect(koso?.ancientBedrockOrLegend).toContain("高祖城");
    });

    it("resolves Deep Stratigraphy profile for Onamuchi Shrine (大己貴神社) after Issue #68 promotion", () => {
      const oonamuchi = resolveSpotDeityContext({
        id: "spot-import-bf6c7dfe",
        name: "大己貴神社",
        kind: "神社",
      });
      expect(oonamuchi).toBeDefined();
      expect(oonamuchi?.hasStratigraphyProfile).toBe(true);
      expect(oonamuchi?.stratigraphyProfileId).toBe("stratigraphy-onamuchi-jinja");
      expect(oonamuchi?.currentDeities).toContain("大己貴命");
      expect(oonamuchi?.ancientBedrockOrLegend).toContain("日本最古の大三輪社");
    });

    it("resolves Base Registry dictionary for non-profile shrines (美奈宜神社, 細石神社)", () => {
      const minagi = resolveSpotDeityContext({
        name: "美奈宜神社",
        kind: "神社",
      });
      expect(minagi).toBeDefined();
      expect(minagi?.hasStratigraphyProfile).toBe(false);
      expect(minagi?.currentDeities).toContain("素戔嗚尊");
      expect(minagi?.ancientBedrockOrLegend).toContain("延喜式内名神大社");

      const sazareishi = resolveSpotDeityContext({
        name: "細石神社",
        kind: "神社",
      });
      expect(sazareishi).toBeDefined();
      expect(sazareishi?.hasStratigraphyProfile).toBe(false);
      expect(sazareishi?.currentDeities).toContain("磐長姫命");
      expect(sazareishi?.ancientBedrockOrLegend).toContain("伊都国王墓");
    });


    it("resolves shrines in the Hisayama/Kasuya itinerary (審神者神社, 部木八幡神社, 和田八幡宮)", () => {
      const saniwa = resolveSpotDeityContext({
        name: "審神者神社",
        kind: "神社・祭祀",
      });
      expect(saniwa).toBeDefined();
      expect(saniwa?.currentDeities).toContain("中臣烏賊津使主");
      expect(saniwa?.hasStratigraphyProfile).toBe(true);


      const wada = resolveSpotDeityContext({
        name: "和田八幡宮（刻線の石）",
        kind: "神社・神仏習合",
      });
      expect(wada).toBeDefined();
      expect(wada?.currentDeities).toContain("応神天皇");
      expect(wada?.ancientBedrockOrLegend).toContain("刻線");
    });

    it("resolves shrines in the Dazaifu itinerary (太宰府天満宮, 天開稲荷社 奥の院, 志賀社, 榎社, 王城神社)", () => {
      const tenmangu = resolveSpotDeityContext({
        id: "spot-dazaifu-tenmangu",
        name: "太宰府天満宮",
        kind: "神社",
      });
      expect(tenmangu).toBeDefined();
      expect(tenmangu?.hasStratigraphyProfile).toBe(true);
      expect(tenmangu?.stratigraphyProfileId).toBe("stratigraphy-dazaifu-tenmangu");
      expect(tenmangu?.currentDeities).toContain("菅原道真公");

      const inari = resolveSpotDeityContext({
        id: "spot-tenkai-inari-okunoin",
        name: "天開稲荷社 奥の院",
        kind: "神社・奥の院",
      });
      expect(inari).toBeDefined();
      expect(inari?.currentDeities).toContain("宇迦之御魂大神");

      const shigasha = resolveSpotDeityContext({
        id: "spot-dazaifu-shiga-sha",
        name: "太宰府天満宮 志賀社",
        kind: "神社・境内社",
      });
      expect(shigasha).toBeDefined();
      expect(shigasha?.currentDeities).toContain("綿津見三神");

      const enoki = resolveSpotDeityContext({
        id: "spot-enoki-sha",
        name: "榎社（府の南館・神幸式御旅所）",
        kind: "神社・古代官舎跡",
      });
      expect(enoki).toBeDefined();
      expect(enoki?.currentDeities).toContain("菅原道真公");
      expect(enoki?.ancientBedrockOrLegend).toContain("府の南館");

      const ojo = resolveSpotDeityContext({
        id: "spot-ojo-jinja-tonokoga",
        name: "王城神社",
        kind: "神社",
      });
      expect(ojo).toBeDefined();
      expect(ojo?.hasStratigraphyProfile).toBe(true);
      expect(ojo?.stratigraphyProfileId).toBe("stratigraphy-tonokoga-ojo-jinja");
      expect(ojo?.currentDeities).toContain("事代主命");
      expect(ojo?.ancientBedrockOrLegend).toContain("四王寺山");
    });

    it("returns undefined for non-shrine spots", () => {
      expect(resolveSpotDeityContext({ name: "宮島口", kind: "station" })).toBeUndefined();
      expect(resolveSpotDeityContext({ name: "九州歴史資料館", kind: "博物館" })).toBeUndefined();
    });
  });

  describe("dictionary completeness", () => {
    it("ensures all dictionary entries have valid deities and bedrock statements", () => {
      expect(SHRINE_DEITY_REGISTRY.length).toBeGreaterThanOrEqual(40);
      for (const entry of SHRINE_DEITY_REGISTRY) {
        expect(entry.matchNames.length).toBeGreaterThan(0);
        expect(entry.currentDeities.length).toBeGreaterThan(0);
        expect(entry.ancientBedrockOrLegend.length).toBeGreaterThan(0);
        expect(entry.sourceNote.length).toBeGreaterThan(0);
      }
    });
  });
});
