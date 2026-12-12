import type { CSSProperties } from "react";

import type {
  ReviewAtlasEra,
  ReviewConnectionFacet,
} from "@/domain/review/types";
import { useDraggablePanel } from "./use-draggable-panel";
import styles from "./atlas-lenses.module.css";

const facetColors: Record<string, string> = {
  myth: "#a98bea",
  ritual: "#d9b45f",
  politics: "#e2766e",
  exchange: "#58c3c9",
  landscape: "#76b982",
  belief: "#c88dc7",
  society: "#b59a7a",
  military: "#e58b58",
};

export function facetColor(facetId?: string) {
  return facetColors[facetId ?? ""] ?? "#68c7bd";
}

export function dominantFacet(facets: ReviewConnectionFacet[]) {
  return [...facets].sort((left, right) => right.weight - left.weight)[0];
}

export function FacetCloud({
  facets,
  compact = false,
}: {
  facets: ReviewConnectionFacet[];
  compact?: boolean;
}) {
  const maximum = Math.max(...facets.map((facet) => facet.weight), 1);
  return (
    <div className={styles.facetCloud} data-compact={compact}>
      {facets.map((facet) => {
        const color = facetColor(facet.id);
        const size = (compact ? 28 : 38) + facet.weight * (compact ? 5 : 8);
        return (
          <div
            key={facet.id}
            className={styles.facetBubble}
            data-dominant={facet.weight === maximum}
            style={{
              "--facet-color": color,
              "--facet-size": `${size}px`,
            } as CSSProperties}
            title={`${facet.label}: ${facet.weight}/5`}
          >
            <strong>{facet.label}</strong>
            <span>{facet.weight}</span>
          </div>
        );
      })}
    </div>
  );
}

export function EraSelector({
  eras,
  selectedEraId,
  onSelect,
}: {
  eras: ReviewAtlasEra[];
  selectedEraId: string;
  onSelect: (eraId: string) => void;
}) {
  const { isDragging, dragHandleProps, panelStyle } = useDraggablePanel({
    anchorOrigin: "top-right",
  });

  return (
    <div
      className={styles.eraRail}
      style={panelStyle}
      data-dragging={isDragging}
      aria-label="時代レイヤー"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={styles.eraRailHeader}
        {...dragHandleProps}
        title="ドラッグして移動できます"
      >
        <div className={styles.eraRailTitle}>
          <span className={styles.eraRailDragHandle} aria-hidden="true">⠿</span>
          <span>TIME LAYER</span>
        </div>
        <strong>時代を切り替える</strong>
      </div>
      {eras.map((era) => (
        <button
          type="button"
          key={era.id}
          data-active={era.id === selectedEraId}
          onClick={() => onSelect(era.id)}
        >
          <span>{era.label}</span>
          <small>{era.range}</small>
        </button>
      ))}
    </div>
  );
}

