"use client";

import { getEntityKindMeta } from "@/domain/lenses/entity-presentation";
import type { ResolvedLensTopic } from "@/domain/lenses/topic-resolver";
import type { LensExplorationLink } from "@/domain/lens-packs/exploration-links";
import type { LensKnowledgePack } from "@/domain/lens-packs/schema";
import type { ReviewAtlasSpot } from "@/domain/review/types";

import { LensSourceDetails } from "./lens-source-details";
import { StructuralGuideContextPanel } from "./structural-guide-context-panel";

type LensNode = LensKnowledgePack["entities"][number];

type LineageLinkItem = { id: string; label: string; predicate: string };

export function GenealogyTreeInspector({
  inspectorTab,
  onChangeTab,
  activeNode,
  activeNodeLineage,
  activeLink,
  spots,
  selectedSpotId,
  onSelectSpot,
  onSelectNode,
  isCandidateSelected,
  topic,
  projectionTitle,
  pack,
  selectedAssertions,
  styles,
}: {
  inspectorTab: "node" | "context" | "sources";
  onChangeTab: (tab: "node" | "context" | "sources") => void;
  activeNode: LensNode | undefined;
  activeNodeLineage: {
    parents: readonly LineageLinkItem[];
    children: readonly LineageLinkItem[];
    places: readonly LineageLinkItem[];
  };
  activeLink: LensExplorationLink | undefined;
  spots: ReviewAtlasSpot[];
  selectedSpotId: string;
  onSelectSpot: (spotId: string) => void;
  onSelectNode: (nodeId: string) => void;
  isCandidateSelected: boolean;
  topic: ResolvedLensTopic;
  projectionTitle: string;
  pack: LensKnowledgePack;
  selectedAssertions: LensKnowledgePack["assertions"];
  styles: Readonly<Record<string, string>>;
}) {
  return (
    <div className={styles.lensInspectorContainer}>
      <div className={styles.lensInspectorTabs}>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "node"}
          onClick={() => onChangeTab("node")}
        >
          🎯 {activeNode ? activeNode.label : "ノード詳細"}
        </button>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "context"}
          onClick={() => onChangeTab("context")}
        >
          📖 テーマ解説
        </button>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "sources"}
          onClick={() => onChangeTab("sources")}
        >
          📚 典拠・史料 ({selectedAssertions.length})
        </button>
      </div>

      <div className={styles.lensInspectorTabBody}>
        {inspectorTab === "node" && activeNode ? (() => {
          const activeNodeMeta = getEntityKindMeta(activeNode.kind, activeNode);
          return (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <span
                  style={{
                    color: activeNodeMeta.color,
                    backgroundColor: activeNodeMeta.bg,
                    borderColor: activeNodeMeta.border,
                  }}
                >
                  {activeNodeMeta.icon} {activeNodeMeta.label}
                </span>
                <strong style={{ fontSize: "14px", color: "var(--gold)" }}>{activeNode.label}</strong>
                {activeNode.aliases && activeNode.aliases.length > 0 ? (
                  <small style={{ color: "var(--muted)", fontSize: "11px" }}>
                    別名: {activeNode.aliases.join(" / ")}
                  </small>
                ) : null}
              </div>

              {activeNode.description ? (
                <p style={{ margin: "4px 0 8px", fontSize: "12px", lineHeight: "1.5", color: "var(--ink)" }}>
                  {activeNode.description}
                </p>
              ) : null}

              {/* Direct Lineage Relationships */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", margin: "8px 0" }}>
                {activeNodeLineage.parents.length > 0 ? (
                  <div style={{ fontSize: "11px" }}>
                    <span style={{ color: "var(--gold)", fontWeight: 600 }}>⬆️ 親・師匠：</span>
                    {activeNodeLineage.parents.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectNode(p.id)}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "var(--aqua)",
                          cursor: "pointer",
                          textDecoration: "underline",
                          margin: "0 4px",
                          fontSize: "11px",
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                ) : null}

                {activeNodeLineage.children.length > 0 ? (
                  <div style={{ fontSize: "11px" }}>
                    <span style={{ color: "var(--aqua)", fontWeight: 600 }}>⬇️ 子・門下生：</span>
                    {activeNodeLineage.children.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onSelectNode(c.id)}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "var(--aqua)",
                          cursor: "pointer",
                          textDecoration: "underline",
                          margin: "0 4px",
                          fontSize: "11px",
                        }}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                ) : null}

                {activeNodeLineage.places.length > 0 ? (
                  <div style={{ fontSize: "11px" }}>
                    <span style={{ color: "var(--muted)", fontWeight: 600 }}>🏛️ 奉斎・史跡：</span>
                    {activeNodeLineage.places.map((pl) => (
                      <span key={pl.id} style={{ margin: "0 4px", color: "var(--foreground)" }}>
                        {pl.label}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Spot Connection Callout */}
              {activeLink && activeLink.spotIds.length > 0 ? (
                <div className={styles.factionSpotBox} style={{ marginTop: "10px" }}>
                  <span className={styles.factionSpotTitle}>📍 関連する現地スポット（地図で確認）</span>
                  <div className={styles.factionSpotList}>
                    {activeLink.spotIds.map((sId) => {
                      const spot = spots.find((s) => s.id === sId);
                      if (!spot) return null;
                      const isSelected = spot.id === selectedSpotId;

                      return (
                        <button
                          key={spot.id}
                          type="button"
                          className={styles.factionSpotItem}
                          data-active={isSelected}
                          onClick={() => onSelectSpot(spot.id)}
                          title={`${spot.name}を地図上でフォーカス`}
                        >
                          <div className={styles.factionSpotItemMain}>
                            <span className={styles.factionSpotItemName}>📍 {spot.name}</span>
                            <small className={styles.factionSpotItemMeta}>{spot.region} · {spot.kind}</small>
                          </div>
                          <span className={styles.factionSpotItemAction}>地図で見る ↗</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {isCandidateSelected ? (
                <div className={styles.candidateFocusNotice}>
                  <strong>🎯 候補地探索と一致</strong>
                  <p>選択中の未訪問候補は、この系譜の構成要素として位置付けられています。</p>
                </div>
              ) : null}
            </div>
          );
        })() : inspectorTab === "node" ? (
          <p style={{ color: "var(--muted)", fontSize: "12px", margin: 0 }}>
            図上のノードをクリックすると、ここに人物・神格・拠点の詳細と探索接続が表示されます。
          </p>
        ) : inspectorTab === "context" ? (
          <StructuralGuideContextPanel
            topic={topic}
            projectionTitle={projectionTitle}
          />
        ) : (
          <LensSourceDetails pack={pack} assertions={selectedAssertions} />
        )}
      </div>
    </div>
  );
}
