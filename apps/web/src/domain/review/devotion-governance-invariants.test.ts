import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import {
  DEVOTION_LAYERS,
  auditDevotionGovernance,
  buildDevotionPatternProjection,
  getSpotDevotionMemberships,
} from "./devotion-types";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
} from "./stratum-types";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import type { ReviewAtlasSpot } from "./types";

describe("ADR-0032 Devotion Stratum Governance & Invariants (祈り層 P1–P5)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as Claim[];
  const claimsById = buildClaimsByIdMap(claims);
  const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, { claimsById });
  const devotionMemberships = getSpotDevotionMemberships(
    spots,
    DEVOTION_LAYERS,
    { claimsById },
    eraMemberships,
  );
  const projection = buildDevotionPatternProjection(spots, devotionMemberships, eraMemberships);

  it("locks all 5 ADR-0032 Devotion governance metrics at ZERO violations across all live Atlas spots", () => {
    const report = auditDevotionGovernance({ spots, claims });
    expect(report.conceptionLeakViolations).toEqual([]);
    expect(report.ineligibleSpotViolations).toEqual([]);
    expect(report.routineSonshaP4Violations).toEqual([]);
    expect(report.unsafeRegexViolations).toEqual([]);
    expect(report.borrowedMotifLeakViolations).toEqual([]);
  });

  it("illuminates full 5-phase devotion (P1–P5) on flagship bedrock & historical sanctuaries including enriched Munakata, Usa, Itsukushima, Sumiyoshi, Takasu, Kamado, and Chikushi", () => {
    for (const spotId of [
      "spot-shikaumi-jinja",
      "spot-kora-taisha",
      "spot-kashii-gu",
      "spot-hakozaki-gu",
      "spot-dazaifu-tenmangu",
      "munakata-taisha",
      "usa-jingu",
      "spot-import-3048de44",
      "spot-sumiyoshi-hakata",
      "spot-entity-c7a88993fa1035fe5cf1",
      "spot-kamado-jinja-jogu",
      "spot-entity-20c6c6a47c1356d70583",
    ]) {
      const m = devotionMemberships.get(spotId);
      expect(m, `Expected membership for ${spotId}`).toBeDefined();
      expect(m!.devotionCount, `${spotId} should achieve 5/5 devotion phases`).toBe(5);
    }

    expect(spots.find((s) => s.id === "spot-kamado-jinja-jogu")?.siteCategory).toBe("shrine");
    expect(spots.find((s) => s.id === "spot-kashiigata-manyo-monument")?.siteCategory).toBe("historic_site");
  });

  it("suppresses accidental devotion false positives on ironworking burials, defensive fortresses, literary monuments, and Yoshinogari exhibit comparisons while surfacing primary ancient ritual space (Issue #65/#69)", () => {
    for (const nonDevotionalId of [
      "spot-zenichida-kofun-cluster",
      "spot-mizuki-fortification",
      "spot-kashiigata-manyo-monument",
    ]) {
      const m = devotionMemberships.get(nonDevotionalId);
      expect(m, `Expected membership for ${nonDevotionalId}`).toBeDefined();
      expect(m!.devotionCount, `${nonDevotionalId} should have 0 devotion phases`).toBe(0);
      expect(m!.isDevotionalArchaeologicalSite).toBe(false);
    }

    // Yoshinogari must STILL suppress P5 false positive from museum Harima Fudoki exhibit comparison,
    // while surfacing P1 primary archaeological ritual space (北墳丘墓祀堂・祖霊祭祀) as a devotional archaeological site.
    const yoshinogari = devotionMemberships.get("spot-yoshinogari-site")!;
    expect(yoshinogari).toBeDefined();
    expect(yoshinogari.layers.map((l) => l.code)).toEqual(["nature_vessel"]);
    expect(yoshinogari.devotionCount).toBe(1);
    expect(yoshinogari.isDevotionalArchaeologicalSite).toBe(true);
  });

  it("surfaces historical-origin high-devotion sanctuaries orthogonally from chronological depth", () => {
    const highlightedIds = new Set(
      projection.historicalOriginHighDevotionSpots.map((entry) => entry.spot.id),
    );
    expect(highlightedIds).toContain("spot-hakozaki-gu");
    expect(highlightedIds).toContain("spot-dazaifu-tenmangu");
    expect(highlightedIds).toContain("spot-umi-hachimangu");
    expect(highlightedIds).toContain("spot-yodohime-jinja");

    const umi = devotionMemberships.get("spot-umi-hachimangu")!;
    expect(umi.devotionCount).toBe(4);
    expect(umi.layers.some((l) => l.code === "state_public")).toBe(false);
  });

  it("evaluates archaeological sites flatly by evidence so devotional Kofun surface while pure burial Kofun remain 0/5", () => {
    for (const devotionalKofunId of [
      "spot-sekijinsan-kofun",
      "spot-imazato-fudo-kofun",
      "spot-donanzan-kofun",
    ]) {
      const m = devotionMemberships.get(devotionalKofunId);
      expect(m, `Expected devotional Kofun ${devotionalKofunId}`).toBeDefined();
      expect(m!.devotionCount).toBeGreaterThanOrEqual(1);
      expect(m!.isDevotionalArchaeologicalSite).toBe(true);
    }

    for (const pureKofunId of [
      "spot-iwatoyama-kofun",
      "spot-ozuka-kofun",
      "spot-funabaru-kofun",
      "spot-gionyama-kofun",
    ]) {
      const m = devotionMemberships.get(pureKofunId);
      expect(m, `Expected pure Kofun ${pureKofunId}`).toBeDefined();
      expect(m!.devotionCount, `${pureKofunId} should have 0 devotion phases`).toBe(0);
      expect(m!.isDevotionalArchaeologicalSite).toBe(false);
    }
  });

  it("isolates modern conception-driven facilities logically via (era=0 && devotion=0 && borrowedMotifs>0) without spot-name hardcoding", () => {
    const homanShinguji = devotionMemberships.get("spot-homan-shinguji")!;
    expect(homanShinguji).toBeDefined();
    expect(homanShinguji.isConceptionDrivenSuppressed).toBe(true);
    expect(homanShinguji.devotionCount).toBe(0);
    expect(homanShinguji.borrowedMotifs.length).toBeGreaterThanOrEqual(2);
    expect(homanShinguji.isModernConceptionSignature).toBe(true);

    // Traditional shrines must NEVER trigger conception suppression or signature from methodological mentions
    for (const traditionalId of [
      "spot-taiso-jinja-gegu",
      "spot-tonogami-jinja",
      "spot-shikaumi-jinja",
      "spot-kashii-gu",
    ]) {
      const m = devotionMemberships.get(traditionalId)!;
      expect(m.isConceptionDrivenSuppressed, `${traditionalId} must not be suppressed`).toBe(false);
      expect(m.isModernConceptionSignature, `${traditionalId} must not trigger conception signature`).toBe(false);
    }

    expect(projection.modernConceptionSignatureSpots.map((s) => s.spot.id)).toEqual([
      "spot-homan-shinguji",
    ]);
  });

  it("calibrates horizontal devotion layers (P1–P5), deity_registry exact resolution, DeityAnchor, and honest P=0 profiles across sanctuaries (Phase 2 + Semantics-First guard)", () => {
    const expectedDevotions: ReadonlyArray<readonly [string, readonly string[]]> = [
      ["spot-import-eea73b37", ["folk_ritual", "lord_sect", "state_public"]],
      ["spot-import-60a6b15a", ["folk_ritual", "lord_sect", "state_public"]],
      ["spot-import-825b963f", ["nature_vessel", "folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-quick-7f78b183ba010594", ["lord_sect", "narrative_memory"]],
      ["spot-taineiji", ["lord_sect"]],
      ["spot-import-2eb325e0", ["nature_vessel", "lord_sect", "narrative_memory"]],
      ["spot-oyamada-saigu", ["nature_vessel", "narrative_memory"]],
      ["spot-import-ce8f62f9", ["nature_vessel", "lord_sect"]],
      ["spot-yasutake-hachimangu", ["folk_ritual", "lord_sect"]],
      ["spot-kiyose-jinja", ["folk_ritual"]],
      ["spot-aitaka-jinja", ["folk_ritual"]],
      ["spot-oyamatsumi-jinja-taniyama", ["folk_ritual"]],
      ["spot-shoin-jinja", ["narrative_memory"]],
      ["spot-nata-shikishiki", ["nature_vessel", "folk_ritual"]],
      ["spot-matsumori-tenmangu", ["nature_vessel", "folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-suwa-shrine-nagasaki", ["nature_vessel", "folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-kashii-tongu", ["folk_ritual", "state_public"]],
      ["spot-kashiigata-manyo-monument", []],
      ["spot-dazaifu-shiga-sha", ["lord_sect"]],
      ["spot-wajiro-yonsha", ["folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-taniyama-hachimangu", ["folk_ritual"]],
      ["spot-entity-0c392070234e783c7103", ["nature_vessel", "folk_ritual", "narrative_memory"]],
      ["spot-import-93854014", ["nature_vessel", "folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-awashima-jinja-moji", ["folk_ritual"]],
      ["spot-import-fec07e77", ["folk_ritual", "lord_sect"]],
      ["spot-import-d053db18", ["nature_vessel", "folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-import-d739d15a", ["folk_ritual", "lord_sect"]],
      ["spot-import-368d8f47", ["lord_sect", "narrative_memory"]],
      ["spot-koga-jinja", ["narrative_memory"]],
      ["spot-entity-a53cfb5c6869c4a342d4", ["folk_ritual", "lord_sect"]],
      ["spot-kora-san-okunoin", ["nature_vessel", "folk_ritual", "lord_sect", "narrative_memory"]],
      ["spot-kamado-jinja-gegu", ["nature_vessel", "folk_ritual", "lord_sect", "state_public", "narrative_memory"]],
      ["spot-umi-obiegaura-okumiya", ["nature_vessel", "folk_ritual", "narrative_memory"]],
      ["spot-fuchikami-jinja", []],
      ["spot-import-166598d0", []],
    ];

    for (const [spotId, expectedLayers] of expectedDevotions) {
      const m = devotionMemberships.get(spotId);
      expect(m, `Expected devotion membership for ${spotId}`).toBeDefined();
      expect(m!.devotionCount, `${spotId} devotion count`).toBe(expectedLayers.length);
      expect(m!.layers.map((l) => l.code), `${spotId} devotion layers`).toEqual([...expectedLayers]);
    }

    // 延喜式内社論社 must NEVER leak into P4 (state_public) even after exact deity_registry connection
    const nata = devotionMemberships.get("spot-nata-shikishiki")!;
    expect(nata.layers.some((l) => l.code === "state_public")).toBe(false);

    // DeityAnchor separation on honest P=0 shrines
    expect(devotionMemberships.get("spot-fuchikami-jinja")?.deityAnchor?.deities).toBeTruthy();
    expect(devotionMemberships.get("spot-import-166598d0")?.deityAnchor).toBeUndefined();

    const shoinSpot = spots.find((s) => s.id === "spot-shoin-jinja");
    expect(shoinSpot).toBeDefined();
    expect(resolveSpotStratigraphyProfile(shoinSpot!)?.id).toBe("stratigraphy-hagi-shoin-jinja");
  });

  it("enforces Issue #82: isolates purely secular historic_site facilities (castles, harbors, trade posts) from Devotion P1-P5 while keeping devotional historic sites evaluated", () => {
    for (const secularId of [
      "spot-hagi-castle",
      "spot-import-cb883a9c",
      "spot-import-dcb38264",
      "spot-najima-castle-ruins",
      "spot-nagoya-castle-ruins",
      "spot-dejima-nagasaki",
    ]) {
      const m = devotionMemberships.get(secularId);
      expect(m, `Expected membership for ${secularId}`).toBeDefined();
      expect(m!.eligible, `${secularId} must be ineligible for Devotion P1-P5`).toBe(false);
      expect(m!.devotionCount, `${secularId} must remain P=0`).toBe(0);
    }

    for (const devotionalHistoricId of [
      "spot-rokushogu-ato",
      "spot-sarutahiko-koshinzuka-kashii",
      "spot-koseki-oki-no-ido",
      "spot-kagamiyama-dosojin",
    ]) {
      const m = devotionMemberships.get(devotionalHistoricId);
      expect(m, `Expected membership for ${devotionalHistoricId}`).toBeDefined();
      expect(m!.eligible, `${devotionalHistoricId} must remain eligible for Devotion P1-P5`).toBe(true);
      expect(m!.devotionCount, `${devotionalHistoricId} should preserve real devotion phases`).toBeGreaterThanOrEqual(1);
    }
  });
});
