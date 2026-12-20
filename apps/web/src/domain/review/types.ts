import type { Claim } from "@/domain/knowledge/schema";
import type { CoordinateSource } from "@/domain/map/coordinate-provenance";
import type { SiteCategory } from "@/domain/ontology/site-category";
import type { DataTransportPolicy } from "@/domain/transport/policy";

export type ReviewDocument = {
  id: string;
  title: string;
};

export type ReviewAtlasSpot = {
  id: string;
  name: string;
  region: string;
  kind: string;
  /** Ontology Lv.2: 物理・機能的ロケーションの統制分類（機械判定SSOT） */
  siteCategory?: SiteCategory;
  latitude: number;
  longitude: number;
  claimIds: string[];
  mapRole?: "visited-place" | "area-context" | "candidate-place";
  positionStatus?: "candidate" | "confirmed" | "rejected";
  /** Authoritative coordinate provenance (orthogonal to mapRole and positionStatus; Issue #60) */
  coordinateSource?: CoordinateSource;
  /** Optional concise Type-B cue (era・character) projected to Even G2 Field Lens */
  lensCue?: string | null;
};

export type ReviewConnectionFacet = {
  id: string;
  label: string;
  weight: number;
};

export type ReviewAtlasEra = {
  id: string;
  label: string;
  range: string;
  mapLabel: string;
  mapLayer: "mythic" | "maritime" | "religious" | "domain" | "modern" | "present";
  spotIds: string[];
  claimIds: string[];
};

export type ReviewAtlasConnection = {
  id: string;
  connectionKind: "documented" | "comparative" | "interpretive" | "itinerary";
  initialStatus: "suggested" | "confirmed" | "rejected";
  eyebrow: string;
  title: string;
  summary: string;
  spotIds: string[];
  claimIds: string[];
  concepts: string[];
  facets: ReviewConnectionFacet[];
  lensId?: string;
  topicId?: string | null;
  displayMode?: "line" | "points" | "route" | "focus-only" | "hull" | "perimeter";
  eras: ReviewAtlasEra[];
};

export type ExplorationSuggestionStatus = "suggested" | "accepted" | "rejected";

export type ReviewExplorationSuggestion = {
  id: string;
  title: string;
  targetName: string;
  targetPlaceId?: string;
  targetKind?: "knowledge_unvisited" | "missed_visit" | "critical_revisit" | "research";
  actionType: "field_visit" | "literature_research" | "revisit";
  latitude: number;
  longitude: number;
  question: string;
  missingInformation: string;
  reason: string;
  expectedObservation: string;
  uncertainty: string;
  claimIds: string[];
  anchorSpotIds: string[];
  connectionIds: string[];
  lensId?: string;
  topicId?: string | null;
  initialStatus: ExplorationSuggestionStatus;
  /** Optional concise Type-B cue (era・character) projected to Even G2 Field Lens */
  lensCue?: string | null;
};

export type ReviewJourney = {
  id: string;
  label: string;
  documentIds: string[];
  spotIds: string[];
  connectionIds: string[];
  unvisitedPlaces?: Array<{
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    claimIds: string[];
    targetKind: "missed_visit";
    positionStatus: "candidate" | "confirmed";
  }>;
};

export type ReviewAtlas = {
  title: string;
  journeys?: ReviewJourney[];
  spots: ReviewAtlasSpot[];
  connections: ReviewAtlasConnection[];
  suggestions: ReviewExplorationSuggestion[];
};

export type ReviewDataset = {
  datasetId: string;
  privacy: "local-only" | "remote-enabled" | "hybrid" | "anonymized-demo";
  transportPolicy?: DataTransportPolicy;
  documents: ReviewDocument[];
  claims: Claim[];
  atlas: ReviewAtlas | null;
};

export type ReviewStatus = Claim["reviewStatus"];

export type EntityProposal = {
  id: string;
  kind: "merge" | "split";
  entityNames: string[];
  createdAt: string;
};
