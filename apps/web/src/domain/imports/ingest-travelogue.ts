import { createHash } from "node:crypto";

import { ClaimSchema, type Claim } from "@/domain/knowledge/schema";
import { lensEntityNamesMatch } from "@/domain/lens-packs/entity-identity";
import { registeredLensKnowledgePacks, registeredLensTopics } from "@/domain/lens-packs/knowledge-registry";
import {
  auditLensTopicGovernance,
  type LensTopicGovernanceReport,
} from "@/domain/lenses/taxonomy-governance";
import { resolvePositionStatusFromProvenance } from "@/domain/map/coordinate-provenance";
import { inferSiteCategoryFromKindAndName } from "@/domain/ontology/site-category";
import {
  auditDevotionGovernance,
  type DevotionGovernanceReport,
} from "@/domain/review/devotion/governance";
import {
  auditStratumGovernance,
  type StratumGovernanceReport,
} from "@/domain/review/stratum-governance";
import type {
  ReviewAtlas,
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewDataset,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import { buildTravelogueCompletenessReport } from "./ingest-completeness";
import {
  TravelogueIngestManifestSchema,
  type IngestSpatialClusterAdvisory,
  type IngestSpotDiagnostic,
  type IngestTravelogueResult,
  type MatchedLensPackNode,
  type TravelogueCompletenessReport,
  type TravelogueIngestManifest,
  type TraveloguePromotionReport,
} from "./ingest-travelogue-schema";
import type { JourneyRegistrationDraft } from "./journey-candidate";
import { materializeJourneyRegistration } from "./materialize-journey";

export {
  TravelogueIngestManifestSchema,
  type IngestSpatialClusterAdvisory,
  type IngestSpotDiagnostic,
  type IngestTravelogueResult,
  type MatchedLensPackNode,
  type TravelogueCompletenessReport,
  type TravelogueIngestManifest,
  type TraveloguePromotionReport,
};

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function extractLineSlice(lines: readonly string[], startLine: number, endLine: number): string {
  if (startLine < 1 || endLine > lines.length) {
    throw new Error(
      `Line range ${startLine}-${endLine} is out of bounds for document with ${lines.length} lines.`,
    );
  }
  const quote = lines.slice(startLine - 1, endLine).join("\n").trim();
  if (!quote) {
    throw new Error(`Extracted quote for lines ${startLine}-${endLine} is empty.`);
  }
  return quote;
}

/**
 * 単一の正規旅行記インポート・ドメイン実体化関数（原則 ⑮・⑰・㉓・㉗）。
 *
 * 1. Manifest を Zod スキーマ検証（ローカル絶対パス・kind ステータス汚染を型・スキーマ層で遮断）。
 * 2. 原文テキストから SHA-256 と行番号一致の quote / passageSha256 を決定論的に算出。
 * 3. 全 Claim を ClaimSchema 検証し、主訪問地へ role: "observed_place" を必須付与（原則 ⑰）。
 * 4. materializeJourneyRegistration を必ず経由してスポット・ジャーニーを実体化（原則 ⑮）。
 * 5. 新規候補の (lensId, topicId) を registeredLensTopics と厳密照合（原則 ㉓）。
 * 6. LENS パック横断の昇格レポートと STRATUM/LENS ガバナンス監査を同時生成（ADR-0029 / ADR-0030）。
 */
export function ingestTravelogue(params: {
  dataset: ReviewDataset & {
    documents?: Array<Record<string, unknown>>;
    atlas: ReviewAtlas;
  };
  rawText: string;
  manifest: TravelogueIngestManifest;
  runGovernanceAudit?: boolean;
}): IngestTravelogueResult {
  const parsed = TravelogueIngestManifestSchema.parse(params.manifest);
  const createdAt = parsed.createdAt ?? `${parsed.document.observedAt}T12:00:00Z`;
  const lines = params.rawText.split(/\r?\n/);
  const documentSha256 = sha256(params.rawText);
  const documentId = `document-${documentSha256.slice(0, 16)}`;

  const spotById = new Map(parsed.spots.map((s) => [s.id, s]));

  // Validate suggestion topic scoping strictly against registeredLensTopics (Principle 23)
  const topicById = new Map(registeredLensTopics.map((t) => [t.id, t]));
  for (const suggestion of parsed.addSuggestions) {
    const topic = topicById.get(suggestion.topicId);
    if (!topic) {
      throw new Error(
        `Suggestion "${suggestion.id}" references unregistered topicId "${suggestion.topicId}" (Principle 23).`,
      );
    }
    if (topic.perspectiveId !== suggestion.lensId) {
      throw new Error(
        `Suggestion "${suggestion.id}" lensId "${suggestion.lensId}" does not match topic "${suggestion.topicId}" perspectiveId "${topic.perspectiveId}" (Principle 23).`,
      );
    }
  }

  // Build and validate all Claims with mandatory observed_place (Principle 17)
  const newClaims: Claim[] = parsed.claims.map((spec) => {
    const spot = spotById.get(spec.spotId);
    if (!spot) {
      throw new Error(`Claim "${spec.id}" references unknown spotId "${spec.spotId}".`);
    }
    const quote = extractLineSlice(lines, spec.startLine, spec.endLine);
    return ClaimSchema.parse({
      schemaVersion: "0.2.0",
      id: spec.id,
      statement: spec.statement,
      subject: {
        id: spot.id,
        name: spot.name,
        type: "Place",
      },
      predicate: spec.predicate,
      object: {
        kind: "entity",
        entity: {
          name: spec.objectName,
          type: spec.objectType,
        },
      },
      qualifiers: {},
      claimKind: spec.claimKind,
      originType: "user",
      reviewStatus: "confirmed",
      epistemic: {
        verification: "personal-evidence",
        modality: spec.modality,
      },
      certaintyTier: spec.certaintyTier,
      temporalScope: "historical_target",
      historicalTime: spec.historicalTime,
      places: [
        {
          entityId: spot.id,
          name: spot.name,
          role: "observed_place",
        },
      ],
      evidence: [
        {
          role: "supports",
          sourceNature: spec.sourceNature,
          documentVoice: "user-narrator",
          passage: {
            documentId,
            documentSha256,
            startLine: spec.startLine,
            endLine: spec.endLine,
            quote,
            passageSha256: sha256(quote),
          },
          note: spec.note,
        },
      ],
      createdAt,
    });
  });

  // Merge document and claims idempotently
  const nextDocument = {
    id: documentId,
    title: parsed.document.title,
    path: parsed.document.logicalPath,
    sha256: documentSha256,
    authorType: "user-authored",
    privacy: "private",
    observedAt: parsed.document.observedAt,
    documentedAt: parsed.document.documentedAt ?? parsed.document.observedAt,
    dateStatus: "known",
  };
  const existingDocuments = params.dataset.documents ?? [];
  const nextDocuments = [
    ...existingDocuments.filter((doc) => doc.id !== documentId),
    nextDocument,
  ];

  const newClaimIdSet = new Set(newClaims.map((c) => c.id));
  const nextClaims = [
    ...params.dataset.claims.filter((c) => !newClaimIdSet.has(c.id)),
    ...newClaims,
  ];

  // Materialize spots & journey through canonical materializeJourneyRegistration (Principle 15)
  const journeyExists = (params.dataset.atlas.journeys ?? []).some(
    (journey) => journey.id === parsed.journey.id,
  );
  const draft: JourneyRegistrationDraft = {
    schemaVersion: "0.2.0",
    status: "reviewed_candidate",
    mode: journeyExists ? "existing" : "new",
    targetJourney: {
      id: parsed.journey.id,
      label: parsed.journey.label,
    },
    documentIds: [documentId],
    claimIds: newClaims.map((c) => c.id),
    placeCandidates: parsed.spots.map((spot) => {
      const entityKey = spot.id.slice("spot-".length);
      return {
        entityId: entityKey,
        name: spot.name,
        roles: ["observed_place" as const],
        claimIds: newClaims.filter((c) => c.subject.id === spot.id).map((c) => c.id),
      };
    }),
    placeResolutions: Object.fromEntries(
      parsed.spots.map((spot) => {
        const entityKey = spot.id.slice("spot-".length);
        const regionParts = spot.region.split(/\s*[·・]\s*/).filter(Boolean);
        return [
          entityKey,
          {
            query: `${spot.name} ${spot.region}`,
            status: "candidate" as const,
            selected: {
              id: entityKey,
              provider: "official-source" as const,
              displayName: `${spot.name} (${spot.region})`,
              latitude: spot.latitude,
              longitude: spot.longitude,
              category: "place",
              type: spot.kind,
              address: {
                state: spot.addressState ?? regionParts[0] ?? spot.region,
                city: spot.addressCity ?? regionParts[1] ?? "",
              },
              attribution: "ResoWorld field travelogue manifest",
            },
          },
        ];
      }),
    ),
    connectionDecision: parsed.itineraryConnection ? "review_ordered_route" : "no_connection",
    lensDecision: "reuse_existing",
  };

  const existingSpotsById = new Map(params.dataset.atlas.spots.map((s) => [s.id, s]));
  const materializedAtlas = materializeJourneyRegistration(params.dataset.atlas, draft, nextClaims);
  const unverifiedCoordinateSpotIds: string[] = [];

  const finalSpots: ReviewAtlasSpot[] = materializedAtlas.spots.map((spot) => {
    const spec = spotById.get(spot.id);
    if (!spec) return spot;

    const existing = existingSpotsById.get(spot.id);
    const spotWithoutCoordinateSource: ReviewAtlasSpot = { ...spot };
    delete spotWithoutCoordinateSource.coordinateSource;
    let resolvedCoordinateSource = existing?.coordinateSource;
    let resolvedPositionStatus: ReviewAtlasSpot["positionStatus"];

    if (spec.coordinateSource) {
      resolvedCoordinateSource = spec.coordinateSource;
      resolvedPositionStatus = resolvePositionStatusFromProvenance(spec.coordinateSource);
    } else if (
      existing &&
      Math.abs(existing.latitude - spec.latitude) <= 1e-6 &&
      Math.abs(existing.longitude - spec.longitude) <= 1e-6
    ) {
      resolvedPositionStatus = existing.positionStatus ?? "candidate";
    } else {
      resolvedCoordinateSource = undefined;
      resolvedPositionStatus = "candidate";
    }

    if (resolvedPositionStatus !== "confirmed") {
      unverifiedCoordinateSpotIds.push(spec.id);
    }

    const resolvedLensCue = spec.lensCue ?? existing?.lensCue;

    return {
      ...spotWithoutCoordinateSource,
      name: spec.name,
      region: spec.region,
      kind: spec.kind,
      siteCategory: spec.siteCategory ?? inferSiteCategoryFromKindAndName(spec.kind, spec.name),
      latitude: spec.latitude,
      longitude: spec.longitude,
      positionStatus: resolvedPositionStatus,
      ...(resolvedCoordinateSource ? { coordinateSource: resolvedCoordinateSource } : {}),
      ...(resolvedLensCue ? { lensCue: resolvedLensCue } : {}),
      mapRole: "visited-place" as const,
    };
  });

  // Optional physical itinerary connection (ADR-0028: genuine physical walk only)
  let finalConnections = [...materializedAtlas.connections];
  const journeyConnectionIds: string[] = [];
  if (parsed.itineraryConnection) {
    const itin = parsed.itineraryConnection;
    const itinSpotIds = itin.spotIds ?? parsed.spots.map((s) => s.id);
    const itinClaimIds =
      itin.claimIds ??
      parsed.spots
        .map((s) => newClaims.find((c) => c.subject.id === s.id)?.id)
        .filter((id): id is string => Boolean(id));
    const connection: ReviewAtlasConnection = {
      id: itin.id,
      connectionKind: "itinerary",
      initialStatus: "confirmed",
      eyebrow: itin.eyebrow,
      title: itin.title,
      summary: itin.summary,
      spotIds: itinSpotIds,
      claimIds: itinClaimIds,
      concepts: itin.concepts,
      facets: itin.facets,
      lensId: "itinerary",
      topicId: null,
      displayMode: "line",
      eras: [
        {
          id: `era-${itin.id.replace(/^itinerary-/, "")}`,
          label: itin.eraLabel ?? `${parsed.document.observedAt} 現地訪問`,
          range: parsed.document.observedAt,
          mapLabel: itin.eraMapLabel ?? itin.title,
          mapLayer: "present",
          spotIds: itinSpotIds,
          claimIds: itinClaimIds,
        },
      ],
    };
    finalConnections = [
      ...finalConnections.filter((c) => c.id !== connection.id),
      connection,
    ];
    journeyConnectionIds.push(connection.id);
  }

  const finalJourneys = (materializedAtlas.journeys ?? []).map((journey) =>
    journey.id === parsed.journey.id
      ? {
          ...journey,
          connectionIds: [...new Set([...(journey.connectionIds ?? []), ...journeyConnectionIds])],
        }
      : journey,
  );

  // Suggestions: retire promoted Frontier candidates and add new deferred Frontier candidates
  const retireSet = new Set(parsed.retireSuggestionIds);
  const addedSuggestions: ReviewExplorationSuggestion[] = parsed.addSuggestions.map((s) => ({
    id: s.id,
    title: s.title,
    targetName: s.targetName,
    targetPlaceId: s.targetPlaceId,
    targetKind: "knowledge_unvisited",
    actionType: "field_visit",
    latitude: s.latitude,
    longitude: s.longitude,
    question: s.question,
    missingInformation: s.missingInformation,
    reason: s.reason,
    expectedObservation: s.expectedObservation,
    uncertainty: s.uncertainty,
    claimIds: s.claimIds,
    anchorSpotIds: s.anchorSpotIds,
    connectionIds: s.connectionIds,
    lensId: s.lensId,
    topicId: s.topicId,
    initialStatus: "suggested",
  }));
  const addedSuggestionIds = new Set(addedSuggestions.map((s) => s.id));
  const finalSuggestions = [
    ...(materializedAtlas.suggestions ?? []).filter(
      (s) => !retireSet.has(s.id) && !addedSuggestionIds.has(s.id),
    ),
    ...addedSuggestions,
  ];

  const nextAtlas: ReviewAtlas = {
    ...materializedAtlas,
    spots: finalSpots,
    connections: finalConnections,
    journeys: finalJourneys,
    suggestions: finalSuggestions,
  };

  // Build tri-space promotion report across all registered LENS packs
  const uniquePacks = [
    ...new Map(registeredLensKnowledgePacks.map((entry) => [entry.pack.id, entry.pack])).values(),
  ];
  const matchedPackNodes: MatchedLensPackNode[] = [];
  for (const pack of uniquePacks) {
    for (const entity of pack.entities) {
      if (entity.kind !== "place" || entity.spatialGranularity === "area") continue;
      for (const spot of parsed.spots) {
        const matchedByPrimary = entity.primarySpotId === spot.id;
        const matchedByName =
          lensEntityNamesMatch(entity.label, spot.name) ||
          (entity.aliases ?? []).some((alias) => lensEntityNamesMatch(alias, spot.name));
        if (matchedByPrimary || matchedByName) {
          matchedPackNodes.push({
            packId: pack.id,
            entityId: entity.id,
            entityLabel: entity.label,
            spotId: spot.id,
            spotName: spot.name,
            hasExplicitPrimarySpotId: entity.primarySpotId === spot.id,
            boundSpotId: entity.primarySpotId,
          });
        }
      }
    }
  }

  const unretiredMatchingSuggestions: TraveloguePromotionReport["unretiredMatchingSuggestions"] = [];
  for (const suggestion of finalSuggestions) {
    for (const spot of parsed.spots) {
      if (lensEntityNamesMatch(suggestion.targetName, spot.name)) {
        unretiredMatchingSuggestions.push({
          suggestionId: suggestion.id,
          targetName: suggestion.targetName,
          matchedSpotId: spot.id,
        });
      }
    }
  }

  // Run STRATUM, DEVOTION & LENS governance audits (ADR-0029, ADR-0030 & ADR-0032)
  const stratumReport: StratumGovernanceReport =
    params.runGovernanceAudit === false
      ? {
          calendarYearViolations: [],
          umbrellaClaimBleedViolations: [],
          kindMismatchViolations: [],
          unsafeRegexRuleViolations: [],
          archetypeSubstringViolations: [],
          multiPrecinctPrimaryViolations: [],
          categoryCClaimedOriginAncientViolations: [],
          l1FolkNatureInflationViolations: [],
          l2LaterLegendInflationViolations: [],
        }
      : auditStratumGovernance({ spots: finalSpots, claims: nextClaims });

  const devotionReport: DevotionGovernanceReport =
    params.runGovernanceAudit === false
      ? {
          conceptionLeakViolations: [],
          ineligibleSpotViolations: [],
          routineSonshaP4Violations: [],
          unsafeRegexViolations: [],
          borrowedMotifLeakViolations: [],
        }
      : auditDevotionGovernance({ spots: finalSpots, claims: nextClaims });

  const lensReport: LensTopicGovernanceReport =
    params.runGovernanceAudit === false
      ? {
          missingExplicitSpatialScaleTopicIds: [],
          unusedTopicFocusKeys: [],
          registryDriftViolations: [],
          highDensityViolations: [],
          unregisteredPresetViolations: [],
          invalidScopeClusterRefs: [],
        }
      : auditLensTopicGovernance();

  const totalViolations =
    stratumReport.calendarYearViolations.length +
    stratumReport.umbrellaClaimBleedViolations.length +
    stratumReport.kindMismatchViolations.length +
    stratumReport.unsafeRegexRuleViolations.length +
    stratumReport.archetypeSubstringViolations.length +
    stratumReport.multiPrecinctPrimaryViolations.length +
    stratumReport.categoryCClaimedOriginAncientViolations.length +
    stratumReport.l1FolkNatureInflationViolations.length +
    stratumReport.l2LaterLegendInflationViolations.length +
    devotionReport.conceptionLeakViolations.length +
    devotionReport.ineligibleSpotViolations.length +
    devotionReport.routineSonshaP4Violations.length +
    devotionReport.unsafeRegexViolations.length +
    devotionReport.borrowedMotifLeakViolations.length +
    lensReport.missingExplicitSpatialScaleTopicIds.length +
    lensReport.unusedTopicFocusKeys.length +
    lensReport.registryDriftViolations.length +
    lensReport.highDensityViolations.length +
    lensReport.unregisteredPresetViolations.length +
    lensReport.invalidScopeClusterRefs.length;

  const ingestedSpotIds = parsed.spots.map((s) => s.id);
  const completenessReport = buildTravelogueCompletenessReport(ingestedSpotIds, finalSpots, nextClaims);

  return {
    dataset: {
      ...params.dataset,
      documents: nextDocuments,
      claims: nextClaims,
      atlas: nextAtlas,
    },
    summary: {
      documentId,
      documentSha256,
      journeyId: parsed.journey.id,
      ingestedSpotIds,
      unverifiedCoordinateSpotIds,
      ingestedClaimCount: newClaims.length,
      totalSpots: finalSpots.length,
      totalClaims: nextClaims.length,
      totalJourneys: finalJourneys.length,
      totalSuggestions: finalSuggestions.length,
    },
    promotionReport: {
      matchedPackNodes,
      nodesMissingPrimarySpotId: matchedPackNodes.filter((m) => !m.hasExplicitPrimarySpotId),
      retiredSuggestionIds: [...retireSet],
      addedSuggestionIds: [...addedSuggestionIds],
      unretiredMatchingSuggestions,
    },
    completenessReport,
    governance: {
      stratum: stratumReport,
      devotion: devotionReport,
      lens: lensReport,
      totalViolations,
    },
  };
}
