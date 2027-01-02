import { z } from "zod";

import {
  ClaimKindSchema,
  EntityTypeSchema,
  EpistemicStateSchema,
  HistoricalTimeSchema,
  SourceNatureSchema,
} from "@/domain/knowledge/schema";
import { CertaintyTierSchema } from "@/domain/knowledge/source-evaluation";
import type { LensTopicGovernanceReport } from "@/domain/lenses/taxonomy-governance";
import { CoordinateSourceSchema } from "@/domain/map/coordinate-provenance";
import { SiteCategorySchema, type SiteCategory } from "@/domain/ontology/site-category";
import type { DevotionGovernanceReport } from "@/domain/review/devotion/governance";
import type { DevotionLayerCode } from "@/domain/review/devotion/model";
import type { StratumGovernanceReport } from "@/domain/review/stratum-governance";
import type { StratumCode } from "@/domain/review/stratum/model";
import type { ReviewAtlas, ReviewDataset } from "@/domain/review/types";

const FORBIDDEN_KIND_STATUS_PATTERN = /(候補|要確認|未定|仮設|仮登録)/;
const ABSOLUTE_PATH_PATTERN = /^([a-zA-Z]:\\|\/|~\/)/;

const TravelogueDocumentSpecSchema = z.object({
  title: z.string().trim().min(1),
  logicalPath: z
    .string()
    .trim()
    .min(1)
    .refine((value) => !ABSOLUTE_PATH_PATTERN.test(value), {
      message:
        "logicalPath must be a repository-relative logical path (e.g. '旅行記/foo.md'), never an absolute local filesystem path (Principle 19).",
    }),
  observedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  documentedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const TravelogueSpotSpecSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .refine((value) => value.startsWith("spot-"), {
      message: "spot id must start with 'spot-'",
    }),
  name: z.string().trim().min(1),
  region: z.string().trim().min(1),
  kind: z
    .string()
    .trim()
    .min(1)
    .refine((value) => !FORBIDDEN_KIND_STATUS_PATTERN.test(value), {
      message:
        "spot.kind must describe objective physical reality only, without status words like 候補/要確認/未定 (Principle 9 & 11).",
    }),
  siteCategory: SiteCategorySchema.optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  coordinateSource: CoordinateSourceSchema.optional(),
  addressState: z.string().trim().min(1).optional(),
  addressCity: z.string().trim().min(1).optional(),
  lensCue: z.string().trim().min(1).optional(),
});

const TravelogueClaimSpecSchema = z
  .object({
    id: z.string().trim().min(1),
    spotId: z.string().trim().min(1),
    statement: z.string().trim().min(1),
    predicate: z.string().trim().min(1),
    objectName: z.string().trim().min(1),
    objectType: EntityTypeSchema,
    claimKind: ClaimKindSchema.default("observation"),
    sourceNature: SourceNatureSchema.default("Observation"),
    modality: EpistemicStateSchema.shape.modality.default("qualified"),
    certaintyTier: CertaintyTierSchema.default("A"),
    historicalTime: HistoricalTimeSchema,
    startLine: z.number().int().positive(),
    endLine: z.number().int().positive(),
    note: z.string().trim().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.endLine < value.startLine) {
      ctx.addIssue({
        code: "custom",
        path: ["endLine"],
        message: "endLine must be >= startLine",
      });
    }
  });

const TravelogueItinerarySpecSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .refine((value) => value.startsWith("itinerary-"), {
      message: "itinerary connection id must start with 'itinerary-' (ADR-0028)",
    }),
  eyebrow: z.string().trim().min(1),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  spotIds: z.array(z.string().trim().min(1)).min(2).optional(),
  claimIds: z.array(z.string().trim().min(1)).min(1).optional(),
  concepts: z.array(z.string().trim().min(1)).default([]),
  facets: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        label: z.string().trim().min(1),
        weight: z.number().int().min(1).max(5),
      }),
    )
    .default([{ id: "itinerary", label: "現地訪問行程", weight: 4 }]),
  eraLabel: z.string().trim().min(1).optional(),
  eraMapLabel: z.string().trim().min(1).optional(),
});

const TravelogueSuggestionSpecSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  targetName: z.string().trim().min(1),
  targetPlaceId: z.string().trim().min(1).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  question: z.string().trim().min(1),
  missingInformation: z.string().trim().min(1),
  reason: z.string().trim().min(1),
  expectedObservation: z.string().trim().min(1),
  uncertainty: z.string().trim().min(1),
  claimIds: z.array(z.string().trim().min(1)).default([]),
  anchorSpotIds: z.array(z.string().trim().min(1)).default([]),
  connectionIds: z.array(z.string().trim().min(1)).default([]),
  lensId: z.string().trim().min(1),
  topicId: z.string().trim().min(1),
});

export const TravelogueIngestManifestSchema = z.object({
  schemaVersion: z.literal("0.1.0").default("0.1.0"),
  createdAt: z.string().trim().min(1).optional(),
  document: TravelogueDocumentSpecSchema,
  journey: z.object({
    id: z.string().trim().min(1),
    label: z.string().trim().min(1),
  }),
  spots: z.array(TravelogueSpotSpecSchema).min(1),
  claims: z.array(TravelogueClaimSpecSchema).min(1),
  itineraryConnection: TravelogueItinerarySpecSchema.optional(),
  retireSuggestionIds: z.array(z.string().trim().min(1)).default([]),
  addSuggestions: z.array(TravelogueSuggestionSpecSchema).default([]),
});

export type TravelogueIngestManifest = z.infer<typeof TravelogueIngestManifestSchema>;

export type MatchedLensPackNode = {
  packId: string;
  entityId: string;
  entityLabel: string;
  spotId: string;
  spotName: string;
  hasExplicitPrimarySpotId: boolean;
  boundSpotId?: string;
};

export type TraveloguePromotionReport = {
  matchedPackNodes: MatchedLensPackNode[];
  nodesMissingPrimarySpotId: MatchedLensPackNode[];
  retiredSuggestionIds: string[];
  addedSuggestionIds: string[];
  unretiredMatchingSuggestions: Array<{ suggestionId: string; targetName: string; matchedSpotId: string }>;
};

export type IngestSpotDiagnostic = {
  spotId: string;
  spotName: string;
  siteCategory: SiteCategory;
  hasStratigraphyProfile: boolean;
  sanctuaryComplexId: string | null;
  eraLayers: Array<{ code: StratumCode; groundingTier?: string; matchedToken?: string }>;
  devotionLayers: Array<{ code: DevotionLayerCode; matchedToken?: string }>;
};

export type IngestSpatialClusterAdvisory = {
  spotIds: string[];
  spotNames: string[];
  maxPairwiseDistanceMeters: number;
  reason: string;
};

export type TravelogueCompletenessReport = {
  spotDiagnostics: IngestSpotDiagnostic[];
  zeroDevotionSacredSpotIds: string[];
  zeroEraNonModernSpotIds: string[];
  ancientTextSuppressedSpotIds: string[];
  highDevotionShrinesMissingProfileIds: string[];
  unclusteredSpatialGroups: IngestSpatialClusterAdvisory[];
};

export type IngestTravelogueResult = {
  dataset: ReviewDataset & {
    documents: Array<Record<string, unknown>>;
    atlas: ReviewAtlas;
  };
  summary: {
    documentId: string;
    documentSha256: string;
    journeyId: string;
    ingestedSpotIds: string[];
    unverifiedCoordinateSpotIds: string[];
    ingestedClaimCount: number;
    totalSpots: number;
    totalClaims: number;
    totalJourneys: number;
    totalSuggestions: number;
  };
  promotionReport: TraveloguePromotionReport;
  completenessReport: TravelogueCompletenessReport;
  governance: {
    stratum: StratumGovernanceReport;
    devotion: DevotionGovernanceReport;
    lens: LensTopicGovernanceReport;
    totalViolations: number;
  };
};
