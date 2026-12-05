import { z } from "zod";

import { HistoricalTimeSchema } from "../knowledge/schema";
import {
  CertaintyTierSchema,
  KnowledgePackCategorySchema,
  RegionalComparisonEntrySchema,
  SourceCategorySchema,
} from "../knowledge/source-evaluation";
import { CoordinateSourceSchema } from "../map/coordinate-provenance";

export const LENS_PACK_SCHEMA_VERSION = "0.1.0" as const;

const IdSchema = z.string().trim().regex(/^[a-z0-9][a-z0-9-]*$/);

export const LensEntityKindSchema = z.enum([
  "deity",
  "person",
  "place",
  "polity",
  "tradition",
  "concept",
  "text",
  "event",
  "group",
]);

export const LensRelationFamilySchema = z.enum([
  "genealogy",
  "succession",
  "route",
  "identification",
  "textual-attestation",
  "historical-context",
  "influence",
  "syncretism",
  "classification",
  "conceptual-comparison",
  "ritual",
  "enshrinement",
  "association",
]);

export const LensAssertionNatureSchema = z.enum([
  "source-statement",
  "reviewed-reference",
  "scholarly-hypothesis",
  "interpretive-model",
  "user-model",
]);

export const LensEvidenceBasisSchema = z.enum([
  "contemporary-record",
  "reported-historical-record",
  "institutional-tradition",
  "modern-documentation",
  "scholarly-analysis",
  "user-account",
  "unspecified",
]);

export const LensSpatialGranularitySchema = z.enum(["site", "area"]);
export type LensSpatialGranularity = z.infer<typeof LensSpatialGranularitySchema>;

/**
 * 広域地域・比定圏エンティティ（spatialGranularity === "area"）の空間包含範囲定義。
 * 地名文字列マッチによる同名異地誤爆（例: 福岡の大和町 vs 奈良の大和）を原理的に排除するため、
 * 代表座標＋半径（radiusKm）、緯度経度矩形（bounds）、または明示スポットID（memberSpotIds）の
 * 物理幾何・明示参照のみで定義する。
 */
export const LensAreaScopeSchema = z.object({
  radiusKm: z.number().positive().optional(),
  memberSpotIds: z.array(z.string().trim().min(1)).optional(),
  bounds: z
    .object({
      minLat: z.number(),
      maxLat: z.number(),
      minLng: z.number(),
      maxLng: z.number(),
    })
    .superRefine((b, ctx) => {
      if (b.maxLat < b.minLat) {
        ctx.addIssue({ code: "custom", path: ["maxLat"], message: "maxLat must be >= minLat" });
      }
      if (b.maxLng < b.minLng) {
        ctx.addIssue({ code: "custom", path: ["maxLng"], message: "maxLng must be >= minLng" });
      }
    })
    .optional(),
});
export type LensAreaScope = z.infer<typeof LensAreaScopeSchema>;

export const LensEntitySchema = z
  .object({
    id: IdSchema,
    kind: LensEntityKindSchema,
    label: z.string().trim().min(1),
    aliases: z.array(z.string().trim().min(1)).default([]),
    description: z.string().trim().min(1).optional(),
    coordinates: z
      .object({ latitude: z.number(), longitude: z.number() })
      .optional(),
    coordinateSource: CoordinateSourceSchema.optional(),
    primarySpotId: z.string().trim().min(1).optional(),
    spatialGranularity: LensSpatialGranularitySchema.optional(),
    areaScope: LensAreaScopeSchema.optional(),
  })
  .superRefine((entity, ctx) => {
    if (entity.areaScope && entity.spatialGranularity !== "area") {
      ctx.addIssue({
        code: "custom",
        path: ["areaScope"],
        message: "areaScope requires spatialGranularity: 'area'",
      });
    }
    if (entity.areaScope?.radiusKm !== undefined && !entity.coordinates) {
      ctx.addIssue({
        code: "custom",
        path: ["coordinates"],
        message: "areaScope.radiusKm requires representative coordinates on the area entity",
      });
    }
    if (entity.spatialGranularity === "area") {
      const hasSelector = Boolean(
        entity.areaScope?.radiusKm !== undefined ||
        entity.areaScope?.bounds !== undefined ||
        (entity.areaScope?.memberSpotIds && entity.areaScope.memberSpotIds.length > 0),
      );
      if (!hasSelector) {
        ctx.addIssue({
          code: "custom",
          path: ["areaScope"],
          message: "spatialGranularity='area' requires areaScope with radiusKm, bounds, or memberSpotIds",
        });
      }
    }
  });

export const LensSourceSchema = z.object({
  id: IdSchema,
  kind: z.enum([
    "classical-text",
    "modern-reference",
    "research-publication",
    "user-input",
  ]),
  sourceCategory: SourceCategorySchema.optional(),
  compilationEra: z.string().trim().min(1).optional(),
  extantManuscriptEra: z.string().trim().min(1).optional(),
  title: z.string().trim().min(1),
  authors: z.array(z.string().trim().min(1)).default([]),
  publisher: z.string().trim().min(1).optional(),
  publishedAt: z.string().regex(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/).optional(),
  citation: z.string().trim().min(1).optional(),
  url: z.url().optional(),
  retrievedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  locator: z.string().trim().min(1).optional(),
  contentHash: z.string().regex(/^sha256:[a-f0-9]{64}$/).optional(),
  reviewStatus: z.enum(["candidate", "reviewed", "rejected"]).default("candidate"),
  note: z.string().trim().min(1).optional(),
});

export const LensViewpointSchema = z.object({
  id: IdSchema,
  kind: z.enum(["source", "hypothesis", "analytical", "user"]),
  label: z.string().trim().min(1),
  description: z.string().trim().min(1),
});

export const LensAssertionSchema = z.object({
  id: IdSchema,
  subjectId: IdSchema,
  predicate: z.string().trim().regex(/^[a-z][a-z0-9_]*$/),
  objectId: IdSchema,
  relationFamily: LensRelationFamilySchema,
  nature: LensAssertionNatureSchema,
  viewpointIds: z.array(IdSchema).min(1),
  sourceIds: z.array(IdSchema).min(1),
  hypothesisGroupId: IdSchema.optional(),
  sequence: z.number().int().nonnegative().optional(),
  historicalTime: HistoricalTimeSchema.nullable().default(null),
  sourceTime: HistoricalTimeSchema.nullable().default(null),
  evidenceBasis: LensEvidenceBasisSchema.default("unspecified"),
  certaintyTier: CertaintyTierSchema.optional(),
  alternativeExplanation: z.string().trim().min(1).optional(),
  confidence: z.enum(["high", "medium", "low", "disputed", "not-rated"]),
  reviewStatus: z.enum(["draft", "reviewed", "rejected"]),
  note: z.string().trim().min(1).optional(),
}).superRefine((assertion, context) => {
  if (
    (assertion.historicalTime || assertion.sourceTime) &&
    assertion.evidenceBasis === "unspecified"
  ) {
    context.addIssue({
      code: "custom",
      path: ["evidenceBasis"],
      message: "A dated assertion requires an explicit evidence basis",
    });
  }
});

export const LensEpistemicRoleSchema = z.enum([
  "canonical_itinerary",
  "hypothesis_continuation",
  "evidence_cluster",
  "discrete_candidates",
  "supply_chain",
  "alliance_mesh",
  "regional_hull",
]);
export type LensEpistemicRole = z.infer<typeof LensEpistemicRoleSchema>;

export const LensSpatialFeatureCategorySchema = z.enum([
  "barrier",
  "moat",
  "route-primary",
  "route-secondary",
  "zone",
  "zone-defense",
  "zone-polity",
  "sightline",
  "gate",
]);
export type LensSpatialFeatureCategory = z.infer<typeof LensSpatialFeatureCategorySchema>;

export const LensSpatialFeaturePropertiesSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  sublabel: z.string().trim().min(1).optional(),
  category: LensSpatialFeatureCategorySchema,
  color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  dashed: z.boolean().optional(),
  minZoom: z.number().min(0).max(24).optional(),
  maxZoom: z.number().min(0).max(24).optional(),
});
export type LensSpatialFeatureProperties = z.infer<typeof LensSpatialFeaturePropertiesSchema>;

export const LensSpatialFeatureSchema = z.object({
  type: z.literal("Feature"),
  properties: LensSpatialFeaturePropertiesSchema,
  geometry: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("Point"),
      coordinates: z.tuple([z.number(), z.number()]),
    }),
    z.object({
      type: z.literal("LineString"),
      coordinates: z.array(z.tuple([z.number(), z.number()])).min(2),
    }),
    z.object({
      type: z.literal("MultiLineString"),
      coordinates: z.array(z.array(z.tuple([z.number(), z.number()])).min(2)).min(1),
    }),
    z.object({
      type: z.literal("Polygon"),
      coordinates: z.array(z.array(z.tuple([z.number(), z.number()])).min(3)).min(1),
    }),
  ]),
});
export type LensSpatialFeature = z.infer<typeof LensSpatialFeatureSchema>;

export const LensSpatialLegendItemSchema = z.object({
  label: z.string().trim().min(1),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  dashed: z.boolean().optional(),
  isPolygon: z.boolean().optional(),
});
export type LensSpatialLegendItem = z.infer<typeof LensSpatialLegendItemSchema>;

export const LensSpatialOverlaySchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(LensSpatialFeatureSchema).default([]),
  legend: z.array(LensSpatialLegendItemSchema).optional(),
});
export type LensSpatialOverlay = z.infer<typeof LensSpatialOverlaySchema>;

export const LensMapConnectionSchema = z.object({
  id: IdSchema,
  label: z.string().trim().min(1),
  description: z.string().trim().min(1),
  displayMode: z.enum(["line", "points", "route", "focus-only", "hull", "perimeter"]).default("line"),
  epistemicRole: LensEpistemicRoleSchema.optional(),
  anchorEntityId: IdSchema.optional(),
  contextEntityIds: z.array(IdSchema).default([]),
  placeEntityIds: z.array(IdSchema).min(2),
  pointFocusEntityIds: z.record(IdSchema, IdSchema).default({}),
  assertionIds: z.array(IdSchema).min(1),
  appearance: z.object({
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    dashArray: z.array(z.number().positive()).min(2).max(6).optional(),
    legendLabel: z.string().trim().min(1).optional(),
  }).optional(),
  explorationQuestions: z.record(
    IdSchema,
    z.object({
      question: z.string().trim().min(1),
      reason: z.string().trim().min(1),
    })
  ).default({}),
});

export const LensPresetSchema = z.object({
  id: IdSchema,
  label: z.string().trim().min(1),
  lensType: z.enum(["route", "genealogy", "relationship", "timeline"]),
  description: z.string().trim().min(1),
  rootEntityIds: z.array(IdSchema).min(1),
  relationFamilies: z.array(LensRelationFamilySchema).min(1),
  viewpointIds: z.array(IdSchema).default([]),
  hypothesisGroupIds: z.array(IdSchema).default([]),
  expansionDepth: z.number().int().min(1).max(12).default(1),
  visibleEntityKinds: z.array(LensEntityKindSchema).min(1).optional(),
  mapConnections: z.array(LensMapConnectionSchema).default([]),
  spatialOverlay: LensSpatialOverlaySchema.optional(),
});

export const LensKnowledgePackSchema = z
  .object({
    schemaVersion: z.literal(LENS_PACK_SCHEMA_VERSION),
    id: IdSchema,
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    label: z.string().trim().min(1),
    description: z.string().trim().min(1),
    packCategory: KnowledgePackCategorySchema.optional(),
    regionalComparisons: z.array(RegionalComparisonEntrySchema).default([]),
    status: z.enum(["draft", "active", "superseded"]),
    releasedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    entities: z.array(LensEntitySchema).min(1),
    sources: z.array(LensSourceSchema).min(1),
    viewpoints: z.array(LensViewpointSchema).min(1),
    assertions: z.array(LensAssertionSchema).min(1),
    presets: z.array(LensPresetSchema).min(1),
  })
  .superRefine((pack, context) => {
    const entityIds = new Set(pack.entities.map((entity) => entity.id));
    const sourceById = new Map(pack.sources.map((source) => [source.id, source]));
    const sourceIds = new Set(sourceById.keys());
    const viewpointIds = new Set(pack.viewpoints.map((viewpoint) => viewpoint.id));
    const hypothesisGroupIds = new Set(
      pack.assertions.flatMap((assertion) =>
        assertion.hypothesisGroupId ? [assertion.hypothesisGroupId] : [],
      ),
    );
    const assertionIds = new Set<string>();
    const assertionById = new Map(pack.assertions.map((assertion) => [assertion.id, assertion]));
    const entityById = new Map(pack.entities.map((entity) => [entity.id, entity]));

    const checkDuplicates = (
      values: { id: string }[],
      path: "entities" | "sources" | "viewpoints" | "presets",
    ) => {
      const seen = new Set<string>();
      values.forEach((value, index) => {
        if (seen.has(value.id)) {
          context.addIssue({
            code: "custom",
            path: [path, index, "id"],
            message: `Duplicate id: ${value.id}`,
          });
        }
        seen.add(value.id);
      });
    };

    checkDuplicates(pack.entities, "entities");
    checkDuplicates(pack.sources, "sources");
    checkDuplicates(pack.viewpoints, "viewpoints");
    checkDuplicates(pack.presets, "presets");

    pack.assertions.forEach((assertion, index) => {
      if (assertionIds.has(assertion.id)) {
        context.addIssue({
          code: "custom",
          path: ["assertions", index, "id"],
          message: `Duplicate id: ${assertion.id}`,
        });
      }
      assertionIds.add(assertion.id);

      for (const [field, entityId] of [
        ["subjectId", assertion.subjectId],
        ["objectId", assertion.objectId],
      ] as const) {
        if (!entityIds.has(entityId)) {
          context.addIssue({
            code: "custom",
            path: ["assertions", index, field],
            message: `Unknown entity: ${entityId}`,
          });
        }
      }
      assertion.sourceIds.forEach((sourceId, sourceIndex) => {
        if (!sourceIds.has(sourceId)) {
          context.addIssue({
            code: "custom",
            path: ["assertions", index, "sourceIds", sourceIndex],
            message: `Unknown source: ${sourceId}`,
          });
        } else if (
          assertion.reviewStatus === "reviewed" &&
          sourceById.get(sourceId)?.reviewStatus !== "reviewed"
        ) {
          context.addIssue({
            code: "custom",
            path: ["assertions", index, "sourceIds", sourceIndex],
            message: `Reviewed assertion requires a reviewed source: ${sourceId}`,
          });
        }
      });
      assertion.viewpointIds.forEach((viewpointId, viewpointIndex) => {
        if (!viewpointIds.has(viewpointId)) {
          context.addIssue({
            code: "custom",
            path: ["assertions", index, "viewpointIds", viewpointIndex],
            message: `Unknown viewpoint: ${viewpointId}`,
          });
        }
      });
    });

    pack.presets.forEach((preset, presetIndex) => {
      preset.rootEntityIds.forEach((entityId, entityIndex) => {
        if (!entityIds.has(entityId)) {
          context.addIssue({
            code: "custom",
            path: ["presets", presetIndex, "rootEntityIds", entityIndex],
            message: `Unknown entity: ${entityId}`,
          });
        }
      });
      preset.viewpointIds.forEach((viewpointId, viewpointIndex) => {
        if (!viewpointIds.has(viewpointId)) {
          context.addIssue({
            code: "custom",
            path: ["presets", presetIndex, "viewpointIds", viewpointIndex],
            message: `Unknown viewpoint: ${viewpointId}`,
          });
        }
      });
      preset.hypothesisGroupIds.forEach((groupId, groupIndex) => {
        if (!hypothesisGroupIds.has(groupId)) {
          context.addIssue({
            code: "custom",
            path: ["presets", presetIndex, "hypothesisGroupIds", groupIndex],
            message: `Unknown hypothesis group: ${groupId}`,
          });
        }
      });
      if (preset.visibleEntityKinds) {
        preset.rootEntityIds.forEach((entityId, entityIndex) => {
          const entity = entityById.get(entityId);
          if (entity && !preset.visibleEntityKinds!.includes(entity.kind)) {
            context.addIssue({
              code: "custom",
              path: ["presets", presetIndex, "rootEntityIds", entityIndex],
              message: `Root entity kind is hidden by preset: ${entityId}`,
            });
          }
        });
      }
      const mapConnectionIds = new Set<string>();
      preset.mapConnections.forEach((connection, connectionIndex) => {
        if (mapConnectionIds.has(connection.id)) {
          context.addIssue({
            code: "custom",
            path: ["presets", presetIndex, "mapConnections", connectionIndex, "id"],
            message: `Duplicate map connection id: ${connection.id}`,
          });
        }
        mapConnectionIds.add(connection.id);
        const referencedEntityIds = new Set(connection.placeEntityIds);
        if (connection.anchorEntityId) referencedEntityIds.add(connection.anchorEntityId);
        connection.contextEntityIds.forEach((entityId) => referencedEntityIds.add(entityId));
        connection.placeEntityIds.forEach((entityId, entityIndex) => {
          const entity = entityById.get(entityId);
          if (!entity) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "placeEntityIds", entityIndex], message: `Unknown entity: ${entityId}` });
          } else if (entity.kind !== "place" || !entity.coordinates) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "placeEntityIds", entityIndex], message: `Map place requires a place entity with coordinates: ${entityId}` });
          }
        });
        if (connection.anchorEntityId && !entityIds.has(connection.anchorEntityId)) {
          context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "anchorEntityId"], message: `Unknown entity: ${connection.anchorEntityId}` });
        }
        connection.contextEntityIds.forEach((entityId, entityIndex) => {
          if (!entityIds.has(entityId)) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "contextEntityIds", entityIndex], message: `Unknown entity: ${entityId}` });
          }
        });
        Object.entries(connection.pointFocusEntityIds).forEach(([placeEntityId, focusEntityId]) => {
          if (!connection.placeEntityIds.includes(placeEntityId)) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "pointFocusEntityIds", placeEntityId], message: `Point focus key must be a declared place: ${placeEntityId}` });
          }
          if (!entityIds.has(focusEntityId)) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "pointFocusEntityIds", placeEntityId], message: `Unknown focus entity: ${focusEntityId}` });
          }
        });
        Object.keys(connection.explorationQuestions).forEach((placeEntityId) => {
          if (!connection.placeEntityIds.includes(placeEntityId)) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "explorationQuestions", placeEntityId], message: `Exploration question key must be a declared place: ${placeEntityId}` });
          }
        });
        connection.assertionIds.forEach((assertionId, assertionIndex) => {
          const assertion = assertionById.get(assertionId);
          if (!assertion) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "assertionIds", assertionIndex], message: `Unknown assertion: ${assertionId}` });
          } else if (!referencedEntityIds.has(assertion.subjectId) || !referencedEntityIds.has(assertion.objectId)) {
            context.addIssue({ code: "custom", path: ["presets", presetIndex, "mapConnections", connectionIndex, "assertionIds", assertionIndex], message: `Map assertion must connect declared entities: ${assertionId}` });
          }
        });
      });
    });
  });

export type LensKnowledgePack = z.infer<typeof LensKnowledgePackSchema>;
export type LensAssertion = z.infer<typeof LensAssertionSchema>;
export type LensSource = z.infer<typeof LensSourceSchema>;
