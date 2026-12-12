import type { LensMapConnectionProjection } from "@/domain/lens-packs/projection";
import { resolveAreaVisitedSpots } from "@/domain/lens-packs/entity-visit-state";
import type { LensAreaScope, LensSpatialGranularity } from "@/domain/lens-packs/schema";
import type {
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import {
  projectKnowledgeMapConnections,
  projectReviewMapConnections,
} from "./connections";
import type { MapConnectionProjection } from "./connections";
import type { AtlasSelection } from "./selection";

export type MapSceneDiagnostic = {
  code: "insufficient-points" | "missing-evidence" | "duplicate-id";
  connectionId: string;
  message: string;
};

export type MapAreaZoneDescriptor = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  visitedSpotCount: number;
  visitedSpotIds?: string[];
  focusEntityId?: string;
  isActive?: boolean;
  isFocused?: boolean;
};

export type MapSceneProjection = {
  connections: MapConnectionProjection[];
  areaZones: MapAreaZoneDescriptor[];
  viewportPoints: MapConnectionProjection["points"];
  focusPoint?: MapConnectionProjection["points"][number];
  camera:
    | { mode: "point"; reason: "spot" | "lens-node"; label: string; point: MapConnectionProjection["points"][number]; panCamera?: boolean }
    | { mode: "bounds"; reason: "connection" | "suggestion" | "lens" | "journey"; label: string; points: MapConnectionProjection["points"]; maxZoom: number; fitCamera?: boolean; topicKey?: string }
    | { mode: "none"; reason: "none"; label: string };
  diagnostics: MapSceneDiagnostic[];
};

export function projectMapScene({
  reviewConnections,
  knowledgeConnections = [],
  selectedSuggestion,
  spots,
  selection,
  viewportKnowledgeConnectionIds = [],
  activeLensNodes = [],
  activeTopicId,
  activeScopeClusterId,
  topicSpotIds = [],
}: {
  reviewConnections: ReviewAtlasConnection[];
  knowledgeConnections?: LensMapConnectionProjection[];
  selectedSuggestion?: ReviewExplorationSuggestion;
  spots: ReviewAtlasSpot[];
  selection: AtlasSelection;
  viewportKnowledgeConnectionIds?: readonly string[];
  activeLensNodes?: readonly {
    id: string;
    label: string;
    coordinates?: { latitude: number; longitude: number };
    spatialGranularity?: LensSpatialGranularity;
    areaScope?: LensAreaScope;
  }[];
  activeTopicId?: string;
  activeScopeClusterId?: string;
  topicSpotIds?: readonly string[];
}): MapSceneProjection {
  const pinnedReview = selection.pinnedConnection?.kind === "exploration"
    ? selection.pinnedConnection
    : undefined;
  const pinnedKnowledgeId = selection.pinnedConnection?.kind === "knowledge" ? selection.pinnedConnection.id : "";
  const focusedReview = selection.focus.kind === "exploration-connection" ? selection.focus : undefined;
  const focusedKnowledgeId = selection.focus.kind === "knowledge-connection" ? selection.focus.id : "";
  const selectedEntityId = selection.focus.kind === "route-node" ? selection.focus.id : "";
  const review = projectReviewMapConnections({
    connections: reviewConnections,
    spots,
    selectedConnectionId: pinnedReview?.id ?? "",
    selectedEraId: pinnedReview?.eraId ?? "",
  });
  const knowledge = projectKnowledgeMapConnections(knowledgeConnections, {
    selectedConnectionId: pinnedKnowledgeId,
    selectedEntityId,
    selectedSpotId: selection.spotId,
    spots,
  });
  const connections = [...review, ...knowledge];
  const viewportIds = new Set(viewportKnowledgeConnectionIds);
  const requestedViewportConnections = knowledge.filter((connection) => viewportIds.has(connection.sourceId));
  const viewportConnections = selectedEntityId
    ? requestedViewportConnections.filter((connection) => connection.emphasized)
    : requestedViewportConnections;
  const viewportPoints = viewportConnections
    .flatMap((connection) => connection.points)
    .filter((point, index, points) => points.findIndex((candidate) => candidate.id === point.id) === index);
  const activeLensNode = selectedEntityId
    ? activeLensNodes.find((n) => n.id === selectedEntityId)
    : undefined;
  const activeLensNodePoint = (activeLensNode?.coordinates)
    ? {
        id: activeLensNode.id,
        label: activeLensNode.label,
        latitude: activeLensNode.coordinates.latitude,
        longitude: activeLensNode.coordinates.longitude,
        kind: "suggested" as const,
      }
    : undefined;

  const lensFocusPoint = selectedEntityId
    ? (viewportPoints.find((point) => point.focusEntityId === selectedEntityId) ?? activeLensNodePoint)
    : undefined;
  const allViewportPoints = activeLensNodePoint && !viewportPoints.some((p) => p.id === activeLensNodePoint.id)
    ? [...viewportPoints, activeLensNodePoint]
    : viewportPoints;

  const activeLensNodePoints = activeLensNodes
    .filter((n): n is typeof n & { coordinates: { latitude: number; longitude: number } } => Boolean(n.coordinates))
    .map((n) => ({
      id: n.id,
      label: n.label,
      latitude: n.coordinates.latitude,
      longitude: n.coordinates.longitude,
      kind: "suggested" as const,
    }));

  const activeTopicSpotPoints = (topicSpotIds ?? [])
    .map((id) => spots.find((s) => s.id === id))
    .filter((s): s is ReviewAtlasSpot => Boolean(s))
    .map((s) => ({
      id: s.id,
      label: s.name,
      latitude: s.latitude,
      longitude: s.longitude,
      kind: "visited" as const,
    }));

  const topicFramingPoints = (activeScopeClusterId && viewportPoints.length > 0)
    ? viewportPoints
    : [
        ...viewportPoints,
        ...activeLensNodePoints,
        ...activeTopicSpotPoints,
      ].filter((point, index, points) => points.findIndex((candidate) => candidate.id === point.id) === index);

  const shouldFocusSelectedSpot = selection.focus.kind === "spot" || (
    selection.focus.kind === "exploration-connection" && selection.focus.focusSpot
  );
  const selectedSpot = shouldFocusSelectedSpot
    ? spots.find((spot) => spot.id === selection.spotId)
    : undefined;
  const focusPoint = lensFocusPoint ?? (selectedSpot ? {
    id: selectedSpot.id,
    label: selectedSpot.name,
    latitude: selectedSpot.latitude,
    longitude: selectedSpot.longitude,
    kind: "visited" as const,
  } : undefined);
  const focusedKnowledgeConnection = knowledge.find((connection) => connection.sourceId === focusedKnowledgeId);
  const emphasizedKnowledgeConnection = knowledge.find((connection) => connection.emphasized);
  const focusedReviewConnection = review.find((connection) => connection.sourceId === focusedReview?.id);
  const selectedSuggestionPoint = (selection.focus.kind === "suggestion" && selectedSuggestion) ? {
    id: selectedSuggestion.id,
    label: selectedSuggestion.targetName,
    latitude: selectedSuggestion.latitude,
    longitude: selectedSuggestion.longitude,
    kind: "suggested" as const,
  } : undefined;

  const fallbackSpotPoints = spots.map((spot) => ({
    id: spot.id,
    label: spot.name,
    latitude: spot.latitude,
    longitude: spot.longitude,
    kind: "visited" as const,
  }));
  const panCamera = (selection.focus.kind === "spot" || selection.focus.kind === "suggestion")
    ? Boolean(selection.focus.panCamera)
    : false;

  const camera = selection.focus.kind === "none" && selection.focus.preserveCamera
    ? { mode: "none" as const, reason: "none" as const, label: "現在の表示範囲" }
    : lensFocusPoint
    ? { mode: "point" as const, reason: "lens-node" as const, label: lensFocusPoint.label, point: lensFocusPoint, panCamera: true }
    : selectedSpot && focusPoint
      ? { mode: "point" as const, reason: "spot" as const, label: selectedSpot.name, point: focusPoint, panCamera }
    : selectedSuggestionPoint
      ? { mode: "point" as const, reason: "spot" as const, label: selectedSuggestionPoint.label, point: selectedSuggestionPoint, panCamera }
    : focusedKnowledgeConnection
      ? { mode: "bounds" as const, reason: "connection" as const, label: focusedKnowledgeConnection.title, points: focusedKnowledgeConnection.points, maxZoom: 13 }
      : selectedEntityId && emphasizedKnowledgeConnection
        ? { mode: "bounds" as const, reason: "connection" as const, label: emphasizedKnowledgeConnection.title, points: emphasizedKnowledgeConnection.points, maxZoom: 13 }
      : focusedReview && focusedReviewConnection
        ? { mode: "bounds" as const, reason: "connection" as const, label: focusedReviewConnection.title, points: focusedReviewConnection.points, maxZoom: 13 }
        : topicFramingPoints.length > 0
          ? {
              mode: "bounds" as const,
              reason: "lens" as const,
              label: "選択中のレンズ",
              points: topicFramingPoints,
              maxZoom: 12.5,
              fitCamera: Boolean(activeTopicId),
              topicKey: activeTopicId
                ? `topic:${activeTopicId}${activeScopeClusterId ? `:${activeScopeClusterId}` : ""}`
                : undefined,
            }
          : activeTopicId
            ? {
                mode: "none" as const,
                reason: "none" as const,
                label: "空間座標のない概念トピック",
              }
          : fallbackSpotPoints.length > 0
            ? { mode: "bounds" as const, reason: "journey" as const, label: "表示中の訪問範囲", points: fallbackSpotPoints, maxZoom: 9 }
            : { mode: "none" as const, reason: "none" as const, label: "表示対象なし" };
  const diagnostics: MapSceneDiagnostic[] = [];

  const projectedSourceKeys = new Set(
    connections.map((connection) => `${connection.origin}:${connection.sourceId}`),
  );
  for (const connection of reviewConnections) {
    if (!projectedSourceKeys.has(`exploration:${connection.id}`)) {
      diagnostics.push({
        code: "insufficient-points",
        connectionId: connection.id,
        message: `旅行記接続「${connection.title}」は表示可能な地点が2件未満です。`,
      });
    }
  }
  for (const connection of knowledgeConnections) {
    if (!projectedSourceKeys.has(`knowledge-pack:${connection.id}`)) {
      diagnostics.push({
        code: "insufficient-points",
        connectionId: connection.id,
        message: `Knowledge接続「${connection.title}」は表示可能な地点が2件未満です。`,
      });
    }
  }

  for (const connection of connections) {
    const hasEvidence = connection.origin === "knowledge-pack"
      ? connection.assertionIds.length > 0 && connection.sourceIds.length > 0
      : connection.claimIds.length > 0;
    if (!hasEvidence) {
      diagnostics.push({
        code: "missing-evidence",
        connectionId: connection.sourceId,
        message: `接続「${connection.title}」には表示根拠がありません。`,
      });
    }
  }

  const seenIds = new Set<string>();
  for (const connection of connections) {
    if (seenIds.has(connection.id)) {
      diagnostics.push({
        code: "duplicate-id",
        connectionId: connection.sourceId,
        message: `MAP Projection IDが重複しています: ${connection.id}`,
      });
    }
    seenIds.add(connection.id);
  }

  // Collect unique geographic area zones (spatialGranularity === "area" with radiusKm)
  // from both projected knowledge connections AND activeLensNodes (e.g., usa-rokugo-syncretism-preset's Kunisaki Peninsula).
  const areaZoneById = new Map<string, MapAreaZoneDescriptor>();
  for (const connection of knowledge) {
    const isConnActive = connection.selected;
    for (const point of connection.points) {
      if (point.spatialGranularity !== "area" || !point.areaRadiusKm || point.areaRadiusKm <= 0) {
        continue;
      }
      const isFocused = Boolean(selectedEntityId) && (point.id === selectedEntityId || point.focusEntityId === selectedEntityId);
      const isActive = isConnActive || isFocused;
      const existing = areaZoneById.get(point.id);
      if (existing) {
        existing.isActive = Boolean(existing.isActive || isActive);
        existing.isFocused = Boolean(existing.isFocused || isFocused);
        if (!existing.visitedSpotIds?.length && point.areaVisitedSpotIds?.length) {
          existing.visitedSpotIds = point.areaVisitedSpotIds;
        }
      } else {
        areaZoneById.set(point.id, {
          id: point.id,
          label: point.label,
          latitude: point.latitude,
          longitude: point.longitude,
          radiusKm: point.areaRadiusKm,
          visitedSpotCount: point.areaVisitedSpotCount ?? 0,
          visitedSpotIds: point.areaVisitedSpotIds ?? [],
          focusEntityId: point.focusEntityId,
          isActive,
          isFocused,
        });
      }
    }
  }
  for (const node of activeLensNodes) {
    if (
      node.spatialGranularity !== "area" ||
      !node.coordinates ||
      !node.areaScope?.radiusKm ||
      node.areaScope.radiusKm <= 0
    ) {
      continue;
    }
    const isFocused = Boolean(selectedEntityId) && node.id === selectedEntityId;
    const existing = areaZoneById.get(node.id);
    if (existing) {
      existing.isActive = Boolean(existing.isActive || isFocused);
      existing.isFocused = Boolean(existing.isFocused || isFocused);
      if (!existing.visitedSpotIds?.length) {
        const areaVisited = resolveAreaVisitedSpots(node, spots);
        existing.visitedSpotIds = areaVisited.map((s) => s.id);
        existing.visitedSpotCount = Math.max(existing.visitedSpotCount, areaVisited.length);
      }
    } else {
      const areaVisited = resolveAreaVisitedSpots(node, spots);
      areaZoneById.set(node.id, {
        id: node.id,
        label: node.label,
        latitude: node.coordinates.latitude,
        longitude: node.coordinates.longitude,
        radiusKm: node.areaScope.radiusKm,
        visitedSpotCount: areaVisited.length,
        visitedSpotIds: areaVisited.map((s) => s.id),
        isActive: isFocused,
        isFocused,
      });
    }
  }

  return {
    connections,
    areaZones: [...areaZoneById.values()],
    viewportPoints: allViewportPoints,
    focusPoint,
    camera,
    diagnostics,
  };
}
