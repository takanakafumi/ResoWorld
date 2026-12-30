import { describe, expect, it } from "vitest";
import {
  resolveSpotDeityContext,
  SHRINE_DEITY_REGISTRY,
} from "./shrine-deity-registry";

describe("shrine deity registry and spot resolver (ADR-0019)", () => {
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
      expect(koso?.ancientBedrockOrLegend).toContain("高祖山麓");
      expect(koso?.ancientBedrockOrLegend).toContain("分離評価");
      expect(koso?.ancientBedrockOrLegend).not.toContain("怡土城");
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

    it("resolves Deep Stratigraphy profile for Minagi Shrine (美奈宜神社) after Phase 2 flat calibration promotion", () => {
      const minagi = resolveSpotDeityContext({
        id: "spot-import-eea73b37",
        name: "美奈宜神社",
        kind: "神社",
      });
      expect(minagi).toBeDefined();
      expect(minagi?.hasStratigraphyProfile).toBe(true);
      expect(minagi?.stratigraphyProfileId).toBe("stratigraphy-minagi-jinja");
      expect(minagi?.currentDeities).toContain("素戔嗚尊");
      expect(minagi?.ancientBedrockOrLegend).toContain("羽白熊鷲退治");
    });

    it("resolves Deep Stratigraphy profiles for Issue #78 promoted shrines (細石神社, 奈多志式神社, 和白四社神社) and Base Registry for non-profile shrines", () => {
      const sazareishi = resolveSpotDeityContext({
        id: "spot-entity-0c392070234e783c7103",
        name: "細石神社",
        kind: "神社",
      });
      expect(sazareishi).toBeDefined();
      expect(sazareishi?.hasStratigraphyProfile).toBe(true);
      expect(sazareishi?.stratigraphyProfileId).toBe("stratigraphy-sazareishi-jinja");
      expect(sazareishi?.currentDeities).toContain("磐長姫命");

      const nata = resolveSpotDeityContext({
        id: "spot-nata-shikishiki",
        name: "志式神社（奈多）",
        kind: "神社",
      });
      expect(nata).toBeDefined();
      expect(nata?.hasStratigraphyProfile).toBe(true);
      expect(nata?.stratigraphyProfileId).toBe("stratigraphy-nata-shikishiki-jinja");

      const wajiroYonsha = resolveSpotDeityContext({
        id: "spot-wajiro-yonsha",
        name: "和白四社神社・塩浜",
        kind: "神社",
      });
      expect(wajiroYonsha).toBeDefined();
      expect(wajiroYonsha?.hasStratigraphyProfile).toBe(true);
      expect(wajiroYonsha?.stratigraphyProfileId).toBe("stratigraphy-wajiro-yonsha-jinja");

      const wada = resolveSpotDeityContext({
        id: "spot-wada-hachimangu",
        name: "和田八幡宮（刻線の石）",
        kind: "神社・神仏習合",
      });
      expect(wada).toBeDefined();
      expect(wada?.hasStratigraphyProfile).toBe(true);
      expect(wada?.stratigraphyProfileId).toBe("stratigraphy-wada-hachimangu");

      const hebi = resolveSpotDeityContext({
        id: "spot-hebi-hachiman",
        name: "部木八幡神社",
        kind: "神社",
      });
      expect(hebi).toBeDefined();
      expect(hebi?.hasStratigraphyProfile).toBe(false);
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
