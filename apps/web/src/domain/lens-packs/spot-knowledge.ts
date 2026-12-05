import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import {
  deriveCertaintyTierFromLensAssertion,
  deriveSourceCategoryFromLensSource,
  type CertaintyTier,
  type SourceCategory,
} from "@/domain/knowledge/source-evaluation";

import { registeredLensKnowledgePacks, registeredLensTopics } from "./knowledge-registry";
import { projectLensPreset } from "./projection";
import { lensEntityNamesMatch } from "./entity-identity";

const relationFamilyLabels: Record<string, string> = {
  "historical-context": "歴史的文脈",
  association: "関連",
  ritual: "祭礼・行事",
  enshrinement: "祭神・鎮座",
  syncretism: "習合・再構成",
  influence: "影響",
  identification: "比定",
  route: "経路",
};

export type SpotKnowledgeContext = {
  id: string;
  packId: string;
  packLabel: string;
  lensId: string;
  topicId?: string;
  topicLabel?: string;
  entityId: string;
  entityLabel: string;
  basis: "spot_identity" | "claim_entity";
  claimIds: string[];
  relations: {
    id: string;
    relatedEntityLabel: string;
    relationFamily: string;
    relationLabel: string;
    certaintyTier: CertaintyTier;
    note?: string;
  }[];
  sources: {
    id: string;
    title: string;
    sourceCategory: SourceCategory;
    url?: string;
    publisher?: string;
  }[];
};

type IndexedSpotKnowledgeEntity = {
  orderIndex: number;
  entityId: string;
  names: readonly string[];
  template: Omit<SpotKnowledgeContext, "basis" | "claimIds">;
};

type SpotKnowledgeIndex = {
  allEntries: readonly IndexedSpotKnowledgeEntity[];
  byEntityId: ReadonlyMap<string, readonly IndexedSpotKnowledgeEntity[]>;
};

const topicEntitiesCache = new Map<string, Set<string>>();
let cachedSpotKnowledgeIndex: SpotKnowledgeIndex | null = null;
const nameMatchCache = new Map<string, readonly IndexedSpotKnowledgeEntity[]>();

function getTopicEntityIds(pack: (typeof registeredLensKnowledgePacks)[number]["pack"], presetId: string): Set<string> {
  const cacheKey = `${pack.id}:${presetId}`;
  const cached = topicEntitiesCache.get(cacheKey);
  if (cached) return cached;
  try {
    const projection = projectLensPreset(pack, presetId);
    const ids = new Set(projection.nodes.map((n) => n.id));
    topicEntitiesCache.set(cacheKey, ids);
    return ids;
  } catch {
    const preset = pack.presets.find((p) => p.id === presetId);
    const ids = new Set(preset?.rootEntityIds ?? []);
    topicEntitiesCache.set(cacheKey, ids);
    return ids;
  }
}

function getSpotKnowledgeIndex(): SpotKnowledgeIndex {
  if (cachedSpotKnowledgeIndex) {
    return cachedSpotKnowledgeIndex;
  }

  const allEntries: IndexedSpotKnowledgeEntity[] = [];
  const byEntityId = new Map<string, IndexedSpotKnowledgeEntity[]>();
  let orderIndex = 0;

  for (const { pack, lensId } of registeredLensKnowledgePacks) {
    const entityById = new Map(pack.entities.map((entity) => [entity.id, entity]));
    const sourceById = new Map(pack.sources.map((source) => [source.id, source]));
    const assertionsByEntityId = new Map<string, Array<(typeof pack.assertions)[number]>>();

    for (const assertion of pack.assertions) {
      const subjectList = assertionsByEntityId.get(assertion.subjectId);
      if (subjectList) {
        subjectList.push(assertion);
      } else {
        assertionsByEntityId.set(assertion.subjectId, [assertion]);
      }

      if (assertion.objectId !== assertion.subjectId) {
        const objectList = assertionsByEntityId.get(assertion.objectId);
        if (objectList) {
          objectList.push(assertion);
        } else {
          assertionsByEntityId.set(assertion.objectId, [assertion]);
        }
      }
    }

    const candidateTopics = registeredLensTopics.filter(
      (topic) => topic.perspectiveId === lensId && topic.pack.id === pack.id,
    );

    for (const entity of pack.entities) {
      const assertions = assertionsByEntityId.get(entity.id);
      if (!assertions || assertions.length === 0) continue;

      const sourceIds = [...new Set(assertions.flatMap((assertion) => assertion.sourceIds))];
      const matchingTopic = candidateTopics.find((topic) =>
        getTopicEntityIds(pack, topic.presetId).has(entity.id),
      );

      const entry: IndexedSpotKnowledgeEntity = {
        orderIndex: orderIndex++,
        entityId: entity.id,
        names: [entity.label, ...entity.aliases],
        template: {
          id: `${pack.id}:${lensId}:${entity.id}`,
          packId: pack.id,
          packLabel: pack.label,
          lensId,
          topicId: matchingTopic?.id,
          topicLabel: matchingTopic?.label,
          entityId: entity.id,
          entityLabel: entity.label,
          relations: assertions.map((assertion) => ({
            id: assertion.id,
            relatedEntityLabel:
              entityById.get(
                assertion.subjectId === entity.id ? assertion.objectId : assertion.subjectId,
              )?.label ?? "関連対象",
            relationFamily: assertion.relationFamily,
            relationLabel: relationFamilyLabels[assertion.relationFamily] ?? "知識上の接続",
            certaintyTier: deriveCertaintyTierFromLensAssertion(assertion),
            note: assertion.note,
          })),
          sources: sourceIds.flatMap((sourceId) => {
            const source = sourceById.get(sourceId);
            return source
              ? [
                  {
                    id: source.id,
                    title: source.title,
                    sourceCategory: deriveSourceCategoryFromLensSource(source),
                    url: source.url,
                    publisher: source.publisher,
                  },
                ]
              : [];
          }),
        },
      };

      allEntries.push(entry);
      const list = byEntityId.get(entity.id);
      if (list) {
        list.push(entry);
      } else {
        byEntityId.set(entity.id, [entry]);
      }
    }
  }

  cachedSpotKnowledgeIndex = { allEntries, byEntityId };
  return cachedSpotKnowledgeIndex;
}

function matchEntitiesByName(
  name: string,
  allEntries: readonly IndexedSpotKnowledgeEntity[],
): readonly IndexedSpotKnowledgeEntity[] {
  const cached = nameMatchCache.get(name);
  if (cached) return cached;

  const matched = allEntries.filter((entry) =>
    entry.names.some((candidate) => lensEntityNamesMatch(name, candidate)),
  );
  if (nameMatchCache.size >= 5000) {
    nameMatchCache.clear();
  }
  nameMatchCache.set(name, matched);
  return matched;
}

export function resolveSpotKnowledgeContexts(
  spot: ReviewAtlasSpot,
  claims: ReviewDataset["claims"] = [],
): SpotKnowledgeContext[] {
  const { allEntries, byEntityId } = getSpotKnowledgeIndex();
  const matchedByOrder = new Map<
    number,
    { entry: IndexedSpotKnowledgeEntity; spotIdentityMatch: boolean; claimIds: Set<string> }
  >();

  const recordMatch = (
    entry: IndexedSpotKnowledgeEntity,
    isSpotIdentity: boolean,
    claimId?: string,
  ) => {
    let state = matchedByOrder.get(entry.orderIndex);
    if (!state) {
      state = { entry, spotIdentityMatch: isSpotIdentity, claimIds: new Set<string>() };
      matchedByOrder.set(entry.orderIndex, state);
    } else if (isSpotIdentity) {
      state.spotIdentityMatch = true;
    }
    if (claimId) {
      state.claimIds.add(claimId);
    }
  };

  for (const entry of matchEntitiesByName(spot.name, allEntries)) {
    recordMatch(entry, true);
  }

  if (claims.length > 0 && spot.claimIds.length > 0) {
    const spotClaimIdSet = new Set(spot.claimIds);
    for (const claim of claims) {
      if (!spotClaimIdSet.has(claim.id)) continue;
      const references = [
        claim.subject,
        ...(claim.object.kind === "entity" ? [claim.object.entity] : []),
        ...claim.places.map((place) => ({ id: place.entityId, name: place.name })),
      ];
      for (const reference of references) {
        const matchedEntries = reference.id
          ? byEntityId.get(reference.id)
          : matchEntitiesByName(reference.name, allEntries);
        if (!matchedEntries) continue;
        for (const entry of matchedEntries) {
          recordMatch(entry, false, claim.id);
        }
      }
    }
  }

  return [...matchedByOrder.values()]
    .sort((a, b) => a.entry.orderIndex - b.entry.orderIndex)
    .map(({ entry, spotIdentityMatch, claimIds }) => ({
      ...entry.template,
      basis: spotIdentityMatch ? "spot_identity" : "claim_entity",
      claimIds: [...claimIds],
    }));
}
