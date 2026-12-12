import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";

import { buildLensExplorationLinksByIdentity } from "./exploration-links";
import { lensEntityNamesMatch } from "./entity-identity";
import { projectLensPreset } from "./projection";
import type { LensKnowledgePack } from "./schema";

export type ApplicableLensPreset = {
  presetId: string;
  claimIds: string[];
  spotIds: string[];
};

export function resolveApplicableLensPresets(
  pack: LensKnowledgePack,
  claims: ReviewDataset["claims"],
  spots: ReviewAtlasSpot[],
): ApplicableLensPreset[] {
  return pack.presets.flatMap((preset) => {
    const projection = projectLensPreset(pack, preset.id);
    const rootEntityIds = new Set(preset.rootEntityIds);
    const entryNodes = projection.nodes.filter((node) => rootEntityIds.has(node.id));
    const links = buildLensExplorationLinksByIdentity(claims, spots, entryNodes, { entryOnly: true });
    const claimIds = [...new Set([...links.values()].flatMap((link) => link.claimIds))];
    const spotIds = [...new Set([...links.values()].flatMap((link) => link.spotIds))];
    return claimIds.length > 0 || spotIds.length > 0
      ? [{ presetId: preset.id, claimIds, spotIds }]
      : [];
  });
}

export function resolveLensEntityForSpot(
  pack: LensKnowledgePack,
  presetId: string,
  spot: ReviewAtlasSpot | undefined,
) {
  if (!spot) return undefined;
  const projection = projectLensPreset(pack, presetId);
  return projection.nodes.find((entity) =>
    [entity.label, ...entity.aliases].some((name) => lensEntityNamesMatch(spot.name, name)),
  );
}
