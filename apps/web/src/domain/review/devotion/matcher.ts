import {
  resolveExactShrineDeityEntry,
} from "../../knowledge/shrine-deity-registry";
import {
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "../../knowledge/stratigraphy-profiles";
import { resolveSiteCategory } from "../../ontology/site-category";
import type { SpotStratumMembership, StratumResolutionContext } from "../stratum/model";
import { isUmbrellaCrossSpotClaimForSpot } from "../stratum/rules";
import type { ReviewAtlasSpot } from "../types";
import {
  DEVOTION_LAYERS,
  type BorrowedMotifEvidence,
  type DeityAnchor,
  type DevotionLayerDefinition,
  type DevotionMatchBasis,
  type SpotDevotionLayerDetail,
  type SpotDevotionMembership,
} from "./model";
import {
  BORROWED_MOTIF_PATTERNS,
  DEVOTION_EVIDENCE_RULES,
  isDevotionEvidenceExempt,
} from "./rules";

const DEVOTIONAL_HISTORIC_MARKER_PATTERN =
  /(?:神社|神宮|宮跡|寺|仏|観音|不動|権現|道祖神|庚申|猿田彦|石塔|祭祀|御饌水|墓所|供養|塚)/;

const SECULAR_CIVIC_HISTORIC_KIND_PATTERN =
  /(?:城跡|castle|城郭|historic_harbor|対外交易|旧宅|武家屋敷|商家|私塾|藩校|造船所|産業遺構|記念公園|記念碑|文学遺跡)/i;

/**
 * 祈り層（P1〜P5）の適格性判定（ADR-0032 / Issue #82）。
 * - 博物館・交通商業インフラ・広域行政点は除外。
 * - `historic_site` のうち社寺・民間信仰・供養墓所を併設しない純粋な世俗史跡（城跡・港湾・交易拠点・旧宅・藩校・産業遺構・文学碑等）は、
 *   領主名や絵図の記述が「領主・教団庇護相（P3）」「物語・記憶相（P5）」へ誤流入しないよう非対象とする。
 * - 古墳・遺跡・自然霊山・現代宗教景観、および社寺跡・道祖神・庚申塚・御饌水井戸・供養墓所等は門前払いせず根拠実態で評価する。
 */
export function isSpotDevotionEligible(spot: ReviewAtlasSpot): boolean {
  const category = resolveSiteCategory(spot);
  if (category === "museum" || category === "infrastructure" || category === "area_region") {
    return false;
  }
  if (category === "historic_site") {
    const label = `${spot.name} ${spot.kind}`;
    if (
      !DEVOTIONAL_HISTORIC_MARKER_PATTERN.test(label) &&
      SECULAR_CIVIC_HISTORIC_KIND_PATTERN.test(spot.kind)
    ) {
      return false;
    }
  }
  return true;
}

function resolveClaimDeityAnchor(statements: readonly string[]): string | undefined {
  for (const statement of statements) {
    const colonMatch = statement.match(/(?:主)?祭神[：:]\s*([^）\n。]+)/);
    if (colonMatch?.[1]?.trim()) {
      return colonMatch[1].trim();
    }
    const isMatch = statement.match(/(?:主)?祭神は\s*([^。\n]+?)(?:である|とされる|です)?(?:。|$)/);
    if (isMatch?.[1]?.trim()) {
      return isMatch[1].trim();
    }
  }
  return undefined;
}

function collectBorrowedMotifs(
  spot: ReviewAtlasSpot,
  profile: ReturnType<typeof resolveSpotStratigraphyProfile>,
  context?: StratumResolutionContext,
): BorrowedMotifEvidence[] {
  const results: BorrowedMotifEvidence[] = [];
  const seenTokens = new Set<string>();

  const inspectStatement = (statement: string, claimId?: string) => {
    for (const pattern of BORROWED_MOTIF_PATTERNS) {
      const m = statement.match(pattern);
      if (m && !seenTokens.has(m[0])) {
        seenTokens.add(m[0]);
        results.push({
          matchedToken: m[0],
          evidenceQuote: statement,
          ...(claimId ? { claimId } : {}),
        });
      }
    }
  };

  if (context?.claimsById && spot.claimIds?.length) {
    for (const claimId of spot.claimIds) {
      const claim = context.claimsById.get(claimId);
      if (!claim) continue;
      if (claim.claimKind === "question") continue;
      if (claim.temporalScope !== "historical_target" && claim.temporalScope !== "field_observation") {
        continue;
      }
      if (isUmbrellaCrossSpotClaimForSpot(claim, spot)) continue;
      inspectStatement(claim.statement, claim.id);
    }
  }

  if (profile && isPrimarySiteForStratigraphy(spot, profile)) {
    inspectStatement(profile.summary);
    inspectStatement(profile.claimedOrigin.statement);
    inspectStatement(profile.oldestAttestedRecord.statement);
    inspectStatement(profile.archaeologyAndNaturalTarget.statement);
  }

  return results;
}

/**
 * 単一スポットに対して祈り層（P1〜P5）の所属・根拠・構想先行引用モチーフ・奉斎神格土台を判定する。
 */
export function detectSpotDevotionMembership(
  spot: ReviewAtlasSpot,
  context?: StratumResolutionContext,
  eraMatchedCount = 0,
): SpotDevotionMembership {
  const eligible = isSpotDevotionEligible(spot);
  if (!eligible) {
    return {
      spotId: spot.id,
      eligible: false,
      layers: [],
      devotionCount: 0,
      details: DEVOTION_LAYERS.map((layer) => ({ layer, matched: false })),
      borrowedMotifs: [],
      isConceptionDrivenSuppressed: false,
      isModernConceptionSignature: false,
      isDevotionalArchaeologicalSite: false,
      isHistoricalOriginHighDevotion: false,
    };
  }

  const profile = resolveSpotStratigraphyProfile(spot);
  const isPrimary = Boolean(profile && isPrimarySiteForStratigraphy(spot, profile));
  const borrowedMotifs = collectBorrowedMotifs(spot, profile, context);

  // 公理#10: 性格C×構想先行型、または複数（2件以上）の引用・模倣モチーフが検出された地点は土地固有の祈り層を0に抑止する
  const isProfileConception =
    profile?.historicalNature === "C_LATER_RECONSTITUTION" &&
    profile?.formationModel === "conception_driven";
  const isConceptionDrivenSuppressed = Boolean(isProfileConception || borrowedMotifs.length >= 2);

  if (isConceptionDrivenSuppressed) {
    return {
      spotId: spot.id,
      eligible: true,
      layers: [],
      devotionCount: 0,
      details: DEVOTION_LAYERS.map((layer) => ({ layer, matched: false })),
      borrowedMotifs,
      isConceptionDrivenSuppressed: true,
      isModernConceptionSignature: eraMatchedCount === 0 && borrowedMotifs.length > 0,
      isDevotionalArchaeologicalSite: false,
      isHistoricalOriginHighDevotion: false,
    };
  }

  const spotClaims = (spot.claimIds ?? [])
    .map((id) => context?.claimsById?.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .filter(
      (c) =>
        c.claimKind !== "question" &&
        (c.temporalScope === "historical_target" || c.temporalScope === "field_observation") &&
        !isUmbrellaCrossSpotClaimForSpot(c, spot),
    );

  const profileSections: Array<{
    statement: string;
    sourceTitle?: string;
    includeSourceTitleInSearch?: boolean;
  }> = [];
  if (isPrimary && profile) {
    profileSections.push(
      { statement: profile.archaeologyAndNaturalTarget.statement, sourceTitle: "考古・自然祭祀景観" },
      {
        statement: profile.oldestAttestedRecord.statement,
        sourceTitle: profile.oldestAttestedRecord.sourceTitle,
        includeSourceTitleInSearch: true,
      },
      ...(profile.claimedOrigin.sourceCategory !== "C"
        ? [
            {
              statement: profile.claimedOrigin.statement,
              sourceTitle: profile.claimedOrigin.sourceTitle ?? "由緒・社伝",
              includeSourceTitleInSearch: Boolean(profile.claimedOrigin.sourceTitle),
            },
          ]
        : []),
      { statement: profile.summary, sourceTitle: "祭祀史要約" },
      ...(profile.reorganizationHistory?.map((h) => ({
        statement: `${h.era}: ${h.description}`,
        sourceTitle: "祭祀再編史",
      })) ?? []),
      ...(profile.formationAnalysis?.ritualPracticeOrigin
        ? [
            {
              statement: profile.formationAnalysis.ritualPracticeOrigin,
              sourceTitle: "祭祀作法・例祭記録",
            },
          ]
        : []),
    );
  }

  const category = resolveSiteCategory(spot);
  const isSanctuaryCategory = category === "shrine" || category === "temple";
  const exactDeityEntry = isSanctuaryCategory ? resolveExactShrineDeityEntry(spot) : undefined;

  const claimDeities = isSanctuaryCategory
    ? resolveClaimDeityAnchor(spotClaims.map((c) => c.statement))
    : undefined;
  const deityAnchor: DeityAnchor | undefined =
    isPrimary && profile?.currentDeities
      ? { deities: profile.currentDeities, source: "stratigraphy_profile" }
      : exactDeityEntry?.currentDeities
        ? { deities: exactDeityEntry.currentDeities, source: "deity_registry" }
        : claimDeities
          ? { deities: claimDeities, source: "claim" }
          : undefined;

  const details: SpotDevotionLayerDetail[] = DEVOTION_LAYERS.map((layer) => {
    const patterns = DEVOTION_EVIDENCE_RULES[layer.code];
    let basis: DevotionMatchBasis | undefined;

    for (const claim of spotClaims) {
      for (const pattern of patterns) {
        const match = claim.statement.match(pattern);
        if (match && !isDevotionEvidenceExempt(claim.statement, layer.code, match[0])) {
          basis = {
            kind: "claim_observation",
            matchedToken: match[0],
            evidenceQuote: claim.statement,
            claimId: claim.id,
          };
          break;
        }
      }
      if (basis) break;
    }

    if (!basis && profileSections.length > 0) {
      for (const sec of profileSections) {
        const searchCorpus =
          sec.includeSourceTitleInSearch && sec.sourceTitle
            ? `${sec.statement} ${sec.sourceTitle}`
            : sec.statement;
        for (const pattern of patterns) {
          const match = searchCorpus.match(pattern);
          if (match && !isDevotionEvidenceExempt(searchCorpus, layer.code, match[0])) {
            basis = {
              kind: "historical_source",
              matchedToken: match[0],
              evidenceQuote: sec.statement,
              sourceTitle: sec.sourceTitle,
            };
            break;
          }
        }
        if (basis) break;
      }
    }

    if (!basis && exactDeityEntry) {
      const legend = exactDeityEntry.ancientBedrockOrLegend;
      for (const pattern of patterns) {
        const match = legend.match(pattern);
        if (match && !isDevotionEvidenceExempt(legend, layer.code, match[0])) {
          basis = {
            kind: "deity_registry",
            matchedToken: match[0],
            evidenceQuote: legend,
            sourceTitle: `神社基礎台帳（${exactDeityEntry.sourceNote}）`,
          };
          break;
        }
      }
    }

    if (!basis && layer.code === "nature_vessel" && /磐座|島嶼|神体山|海上祭祀/.test(spot.kind)) {
      basis = {
        kind: "spot_kind",
        matchedToken: spot.kind,
        evidenceQuote: `遺構・施設種別「${spot.kind}」に合致`,
      };
    }

    if (!basis && layer.code === "folk_ritual" && /御旅所/.test(spot.kind)) {
      basis = {
        kind: "spot_kind",
        matchedToken: spot.kind,
        evidenceQuote: `遺構・施設種別「${spot.kind}」に合致`,
      };
    }

    return {
      layer,
      matched: Boolean(basis),
      ...(basis ? { basis } : {}),
    };
  });

  const matchedLayers = details.filter((d) => d.matched).map((d) => d.layer);

  return {
    spotId: spot.id,
    eligible: true,
    layers: matchedLayers,
    devotionCount: matchedLayers.length,
    details,
    borrowedMotifs,
    ...(deityAnchor ? { deityAnchor } : {}),
    isConceptionDrivenSuppressed: false,
    isModernConceptionSignature:
      eraMatchedCount === 0 && matchedLayers.length === 0 && borrowedMotifs.length > 0,
    isDevotionalArchaeologicalSite:
      category === "archaeological_site" && matchedLayers.length >= 1,
    isHistoricalOriginHighDevotion:
      eraMatchedCount <= 3 &&
      matchedLayers.length >= 4 &&
      category !== "archaeological_site",
  };
}

/**
 * 全スポットの祈り層所属を一括事前計算する（選択中の相フィルタに対応）。
 */
export function getSpotDevotionMemberships(
  spots: readonly ReviewAtlasSpot[],
  activeLayers: readonly DevotionLayerDefinition[] = DEVOTION_LAYERS,
  context?: StratumResolutionContext,
  eraMemberships?: ReadonlyMap<string, SpotStratumMembership>,
): Map<string, SpotDevotionMembership> {
  const activeIds = new Set(activeLayers.map((l) => l.id));
  const map = new Map<string, SpotDevotionMembership>();

  for (const spot of spots) {
    const eraCount = eraMemberships?.get(spot.id)?.strataCount ?? 0;
    const full = detectSpotDevotionMembership(spot, context, eraCount);
    if (activeIds.size === DEVOTION_LAYERS.length) {
      map.set(spot.id, full);
      continue;
    }
    const filteredDetails = full.details.filter((d) => activeIds.has(d.layer.id));
    const filteredMatchedLayers = filteredDetails
      .filter((d) => d.matched)
      .map((d) => d.layer);
    map.set(spot.id, {
      ...full,
      layers: filteredMatchedLayers,
      devotionCount: filteredMatchedLayers.length,
    });
  }

  return map;
}

export type DevotionPatternSpot = {
  spot: ReviewAtlasSpot;
  membership: SpotDevotionMembership;
  eraCount: number;
};

export type DevotionDepthBucket = {
  depth: number;
  label: string;
  insight: string;
  members: readonly DevotionPatternSpot[];
};

export type DevotionPatternProjection = {
  totalEvidencedSpots: number;
  depthBuckets: readonly DevotionDepthBucket[];
  historicalOriginHighDevotionSpots: readonly DevotionPatternSpot[];
  devotionalArchaeologicalSpots: readonly DevotionPatternSpot[];
  modernConceptionSignatureSpots: readonly DevotionPatternSpot[];
};

const DEPTH_BUCKET_META: Readonly<Record<number, { label: string; insight: string }>> = {
  5: {
    label: "5相フル結晶",
    insight: "自然依代・民俗祭礼・領主/教団・国家公儀・物語記憶の全5相の祈りがそろう大社・聖域",
  },
  4: {
    label: "4相結晶",
    insight: "4つの異なる質の祈りが重層し、強い信仰の凝集を示す聖域",
  },
  3: {
    label: "3相結晶",
    insight: "自然・民俗・庇護・公儀・物語のうち3相が結びつく信仰拠点",
  },
  2: {
    label: "2相結晶",
    insight: "2つの祈りの相が結びついて受け継がれてきた拠点",
  },
  1: {
    label: "単相の祈り",
    insight: "1つの祈りの相（自然・民俗・石室信仰等）が明瞭に確認できる地点",
  },
};

const compareDevotionSpots = (a: DevotionPatternSpot, b: DevotionPatternSpot) =>
  b.membership.devotionCount - a.membership.devotionCount ||
  (b.spot.claimIds?.length ?? 0) - (a.spot.claimIds?.length ?? 0) ||
  a.spot.name.localeCompare(b.spot.name, "ja");

/**
 * 祈り層パネル用の構造化プロジェクションを事前実体化する（O(1) UI描画）。
 */
export function buildDevotionPatternProjection(
  spots: readonly ReviewAtlasSpot[],
  fullDevotionMemberships: ReadonlyMap<string, SpotDevotionMembership>,
  fullEraMemberships?: ReadonlyMap<string, SpotStratumMembership>,
): DevotionPatternProjection {
  const byDepth = new Map<number, DevotionPatternSpot[]>([
    [5, []],
    [4, []],
    [3, []],
    [2, []],
    [1, []],
  ]);
  const historicalOriginHighDevotionSpots: DevotionPatternSpot[] = [];
  const devotionalArchaeologicalSpots: DevotionPatternSpot[] = [];
  const modernConceptionSignatureSpots: DevotionPatternSpot[] = [];
  let totalEvidencedSpots = 0;

  for (const spot of spots) {
    const membership = fullDevotionMemberships.get(spot.id);
    if (!membership) continue;
    const eraCount = fullEraMemberships?.get(spot.id)?.strataCount ?? 0;
    const entry: DevotionPatternSpot = { spot, membership, eraCount };

    if (membership.devotionCount >= 1) {
      totalEvidencedSpots += 1;
      byDepth.get(Math.min(5, membership.devotionCount))?.push(entry);
    }
    if (membership.isHistoricalOriginHighDevotion) {
      historicalOriginHighDevotionSpots.push(entry);
    }
    if (membership.isDevotionalArchaeologicalSite) {
      devotionalArchaeologicalSpots.push(entry);
    }
    if (membership.isModernConceptionSignature) {
      modernConceptionSignatureSpots.push(entry);
    }
  }

  const depthBuckets: DevotionDepthBucket[] = [];
  for (const depth of [5, 4, 3, 2, 1]) {
    const members = [...(byDepth.get(depth) ?? [])].sort(compareDevotionSpots);
    if (members.length === 0) continue;
    const meta = DEPTH_BUCKET_META[depth]!;
    depthBuckets.push({
      depth,
      label: meta.label,
      insight: meta.insight,
      members,
    });
  }

  historicalOriginHighDevotionSpots.sort(
    (a, b) =>
      b.membership.devotionCount - a.membership.devotionCount ||
      a.eraCount - b.eraCount ||
      (b.spot.claimIds?.length ?? 0) - (a.spot.claimIds?.length ?? 0),
  );
  devotionalArchaeologicalSpots.sort(compareDevotionSpots);
  modernConceptionSignatureSpots.sort(compareDevotionSpots);

  return {
    totalEvidencedSpots,
    depthBuckets,
    historicalOriginHighDevotionSpots,
    devotionalArchaeologicalSpots,
    modernConceptionSignatureSpots,
  };
}
