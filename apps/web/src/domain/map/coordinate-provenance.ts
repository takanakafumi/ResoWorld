import { z } from "zod";

/**
 * 座標根拠（Provenance-First Coordinate Governance / Issue #60）
 *
 * 座標の正確性は外部検査ツールの判定都合（陸・海など）をドメイン型へ逆流させるのではなく、
 * 入口での一次根拠（coordinateSource）の明示と記録によって担保する。
 */
export const COORDINATE_SOURCE_PROVIDERS = [
  "gsi-geocoder",
  "official-poi",
  "heritage-db",
  "field-gps",
  "osm-verified",
  "unverified",
] as const;

export const CoordinateSourceProviderSchema = z.enum(COORDINATE_SOURCE_PROVIDERS);
export type CoordinateSourceProvider = z.infer<typeof CoordinateSourceProviderSchema>;

export const CoordinateSourceSchema = z.object({
  provider: CoordinateSourceProviderSchema,
  reference: z.string().trim().min(1),
  verifiedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "verifiedAt must be YYYY-MM-DD")
    .optional(),
});

export type CoordinateSource = z.infer<typeof CoordinateSourceSchema>;

export function isVerifiedCoordinateSource(source?: CoordinateSource | null): boolean {
  if (!source) return false;
  const parsed = CoordinateSourceSchema.safeParse(source);
  if (!parsed.success) return false;
  return parsed.data.provider !== "unverified";
}

export function resolvePositionStatusFromProvenance(
  source?: CoordinateSource | null,
): "confirmed" | "candidate" {
  return isVerifiedCoordinateSource(source) ? "confirmed" : "candidate";
}

export type ResolvedLensCoordinateSource = {
  source: CoordinateSource;
  /** primarySpotId で紐づく検証済み Atlas スポットから SSOT 継承した場合、そのスポットID */
  inheritedFromAtlasSpotId?: string;
};

/**
 * LENS エンティティの有効な検証済み座標根拠を単一SSOTルールで解決する（ADR-0031）。
 * 1. エンティティ自身に検証済み coordinateSource があればそれを優先する。
 * 2. 未付与でも primarySpotId で紐づく Atlas スポットが検証済み coordinateSource を持つ場合は SSOT 継承する
 *    （Atlas⇔LENS 間の距離整合 <= 0.5km は不変条件 C3 で強制済み）。
 */
export function resolveLensEntityCoordinateSource(
  entity: { coordinateSource?: CoordinateSource | null; primarySpotId?: string },
  atlasSpotById: ReadonlyMap<string, { id: string; coordinateSource?: CoordinateSource | null }>,
): ResolvedLensCoordinateSource | undefined {
  if (isVerifiedCoordinateSource(entity.coordinateSource) && entity.coordinateSource) {
    return { source: entity.coordinateSource };
  }
  if (entity.primarySpotId) {
    const boundSpot = atlasSpotById.get(entity.primarySpotId);
    if (boundSpot && isVerifiedCoordinateSource(boundSpot.coordinateSource) && boundSpot.coordinateSource) {
      return {
        source: boundSpot.coordinateSource,
        inheritedFromAtlasSpotId: boundSpot.id,
      };
    }
  }
  return undefined;
}

export function haversineDistanceKm(
  latA: number,
  lonA: number,
  latB: number,
  lonB: number,
): number {
  const earthRadiusKm = 6371.0088;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(latB - latA);
  const dLon = toRad(lonB - lonA);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(latA)) * Math.cos(toRad(latB)) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
