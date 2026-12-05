import { registeredLensTopics } from "@/domain/lens-packs/knowledge-registry";
import { projectLensPreset } from "@/domain/lens-packs/projection";
import {
  buildViewshedTourNavForSpotIds,
  resolveViewshedForSpot,
  type PaleoViewshedSpot,
  type PaleoViewshedTourNav,
} from "@/domain/paleo-viewshed";

export type TopicViewshedEntry = {
  spotId: string;
  spot: PaleoViewshedSpot;
  nodeId: string;
  nodeLabel: string;
  isRootNode: boolean;
};

const EMPTY_TOPIC_VIEWSHEDS: readonly TopicViewshedEntry[] = [];

let cachedTopicViewshedsByTopicId: ReadonlyMap<string, readonly TopicViewshedEntry[]> | null = null;

/**
 * 正本 SSOT（registeredLensTopics × projectLensPreset × primarySpotId × PALEO_VIEWSHED_MANIFEST）から
 * 全 TOPIC の関連 3D 古代視界索引を決定論的に事前構築し、O(1) ルックアップへ実体化する。
 */
function getTopicViewshedsMap(): ReadonlyMap<string, readonly TopicViewshedEntry[]> {
  if (cachedTopicViewshedsByTopicId) {
    return cachedTopicViewshedsByTopicId;
  }

  const map = new Map<string, readonly TopicViewshedEntry[]>();

  for (const topic of registeredLensTopics) {
    const projection = projectLensPreset(topic.pack, topic.presetId);
    const preset = topic.pack.presets.find((candidate) => candidate.id === topic.presetId);
    const rootEntityIds = new Set(preset?.rootEntityIds ?? []);
    const entityById = new Map(topic.pack.entities.map((entity) => [entity.id, entity]));

    const rootEntries: TopicViewshedEntry[] = [];
    const otherEntries: TopicViewshedEntry[] = [];
    const seenSpotIds = new Set<string>();

    for (const node of projection.nodes) {
      const entity = entityById.get(node.id);
      const spotId = entity?.primarySpotId;
      if (!spotId || seenSpotIds.has(spotId)) continue;

      const viewshedSpot = resolveViewshedForSpot(spotId);
      if (!viewshedSpot) continue;

      seenSpotIds.add(spotId);
      const isRootNode = rootEntityIds.has(node.id);
      const entry: TopicViewshedEntry = {
        spotId,
        spot: viewshedSpot,
        nodeId: node.id,
        nodeLabel: node.label,
        isRootNode,
      };
      if (isRootNode) {
        rootEntries.push(entry);
      } else {
        otherEntries.push(entry);
      }
    }

    const combined = [...rootEntries, ...otherEntries];
    if (combined.length > 0) {
      map.set(topic.id, combined);
    }
  }

  cachedTopicViewshedsByTopicId = map;
  return map;
}

/** O(1) ルックアップ：指定 LENS TOPIC に紐づく事前生成済み 3D 古代視界群を返す */
export function resolveViewshedsForTopic(topicId: string): readonly TopicViewshedEntry[] {
  return getTopicViewshedsMap().get(topicId) ?? EMPTY_TOPIC_VIEWSHEDS;
}

/** O(1) 判定：指定 LENS TOPIC に紐づく 3D 古代視界が存在するか */
export function hasViewshedForTopic(topicId: string): boolean {
  return resolveViewshedsForTopic(topicId).length > 0;
}

/** 指定 LENS TOPIC の関連 3D 地点内に閉じた巡回（前へ／次へ／一覧）メタ情報を返す */
export function resolveTopicViewshedTourNav(
  topicId: string,
  currentSpotId: string,
): PaleoViewshedTourNav | null {
  const entries = resolveViewshedsForTopic(topicId);
  if (entries.length === 0) return null;
  return buildViewshedTourNavForSpotIds(
    entries.map((entry) => entry.spotId),
    currentSpotId,
  );
}
