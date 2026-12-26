"use client";

import Link from "next/link";
import { memo, useState, type CSSProperties } from "react";
import type {
  ExplorationSuggestionStatus,
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewDataset,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";
import { deriveCertaintyTierFromClaim } from "@/domain/knowledge/source-evaluation";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import { resolveSpotDeityContext } from "@/domain/knowledge/shrine-deity-registry";
import { dominantFacet, FacetCloud, facetColor } from "./atlas-lenses";
import { SuggestionQueue } from "./exploration-suggestions";
import { registeredLensTopics } from "@/domain/lens-packs/knowledge-registry";
import { resolveCrossTopicPortals } from "@/domain/lens-packs/cross-topic-portals";
import type { SpotKnowledgeContext } from "@/domain/lens-packs/spot-knowledge";
import {
  CertaintyTierBadge,
  SourceCategoryBadge,
  StratigraphyProfileCard,
} from "./stratigraphy-profile-card";
import { StratigraphicColumnCard } from "./stratigraphic-column-card";
import { DevotionColumnSection } from "./devotion-column-section";
import { SanctuaryComplexCard } from "./sanctuary-complex-card";
import { SpotQuestionsCard } from "./spot-questions-card";
import { PaleoViewshedCard } from "./paleo-viewshed-card";
import { AtlasLensDirectory } from "./atlas-lens-directory";
import type { StratumResolutionContext } from "@/domain/review/stratum-types";
import type { SpotDevotionMembership } from "@/domain/review/devotion-types";
import type { SurfaceHorizonResolution } from "@/domain/knowledge/surface-horizon";
import styles from "./atlas.module.css";
import suggestionStyles from "./suggestion-shared.module.css";
import lensGraphStyles from "./lens-graph-shared.module.css";
import localStyles from "./atlas-spot-inspector.module.css";

const connectionKindLabels: Record<ReviewAtlasConnection["connectionKind"], string> = {
  documented: "記録に基づく接続",
  comparative: "比較による接続",
  interpretive: "解釈による接続",
  itinerary: "訪問順・移動",
};

const connectionStatusLabels = {
  confirmed: "採用済み",
  suggested: "提案中",
  rejected: "却下",
};

export const AtlasSpotInspector = memo(function AtlasSpotInspector({
  systemLensActive,
  selectedSuggestion,
  selectedSuggestionSpots,
  selectedSpot,
  selectedSpotClaims,
  selectedSpotKnowledge,
  selectedConnection,
  connectionColor,
  spotConnections,
  connectionStatuses,
  includeRejectedConnections,
  suggestions,
  suggestionStatuses,
  onClearFocus,
  onSelectSpot,
  onHoverSpotIds,
  onSelectConnection,
  onUpdatePositionStatus,
  onUpdateConnectionStatus,
  onUpdateSuggestionStatus,
  onSelectRecognitionLens,
  onToggleIncludeRejected,
  onSelectSuggestion,
  onSelectMode,
  stratumContext,
  surfaceResolution,
  devotionMembership,
}: {
  systemLensActive: boolean;
  selectedSuggestion?: ReviewExplorationSuggestion;
  selectedSuggestionSpots: ReviewAtlasSpot[];
  selectedSpot?: ReviewAtlasSpot;
  selectedSpotClaims: ReviewDataset["claims"];
  selectedSpotKnowledge: SpotKnowledgeContext[];
  selectedConnection?: ReviewAtlasConnection;
  connectionColor: string;
  spotConnections: ReviewAtlasConnection[];
  connectionStatuses: Record<string, "confirmed" | "suggested" | "rejected">;
  includeRejectedConnections: boolean;
  suggestions: ReviewExplorationSuggestion[];
  suggestionStatuses: Record<string, ExplorationSuggestionStatus>;
  stratumContext?: StratumResolutionContext;
  surfaceResolution?: SurfaceHorizonResolution;
  devotionMembership?: SpotDevotionMembership;
  onClearFocus: () => void;
  onSelectSpot: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
  onSelectConnection: (connection: ReviewAtlasConnection) => void;
  onUpdatePositionStatus: (spotId: string, status: "confirmed" | "rejected") => void;
  onUpdateConnectionStatus: (connectionId: string, status: "confirmed" | "suggested" | "rejected") => void;
  onUpdateSuggestionStatus?: (suggestionId: string, status: ExplorationSuggestionStatus) => void;
  onSelectRecognitionLens: (lensId: string, topicId?: string, nodeId?: string) => void;
  onToggleIncludeRejected: (include: boolean) => void;
  onSelectSuggestion: (suggestionId: string) => void;
  onSelectMode?: (mode: "lens" | "stratum") => void;
}) {
  const primaryFacet = selectedConnection ? dominantFacet(selectedConnection.facets) : undefined;
  const lensNameMap: Record<string, string> = {
    mythology: "神・系譜",
    route: "ルート",
    religion: "宗教",
    politics: "政治・社会",
    people: "人物",
  };

  const [quickVisitStatus, setQuickVisitStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [quickVisitMessage, setQuickVisitMessage] = useState("");

  const handleQuickVisit = async (suggestion: ReviewExplorationSuggestion) => {
    if (quickVisitStatus === "saving") return;
    setQuickVisitStatus("saving");
    setQuickVisitMessage("");
    try {
      const response = await fetch("/api/quick-visit-spot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: suggestion.targetName,
          latitude: suggestion.latitude,
          longitude: suggestion.longitude,
          region: suggestion.anchorSpotIds[0] ? selectedSuggestionSpots.find((s) => s.id === suggestion.anchorSpotIds[0])?.region : undefined,
          note: `${suggestion.targetName}を現地訪問済として登録。`,
          consent: "quick_register_visited_spot",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error?.message || "訪問済み登録に失敗しました。");
      }
      setQuickVisitStatus("done");
      setQuickVisitMessage("訪問済みに登録しました！画面を更新します…");
      setTimeout(() => {
        window.location.reload();
      }, 700);
    } catch (error) {
      setQuickVisitStatus("error");
      setQuickVisitMessage(error instanceof Error ? error.message : "登録に失敗しました。");
    }
  };

  return (
    <aside
      className={`${styles.spotPanel} ${
        systemLensActive ? styles.spotPanelHidden : ""
      }`}
    >
      <div className={styles.panelHeader}>
        <div>
          <span className={styles.panelIndex}>
            {selectedSuggestion ? "SUGGESTION" : selectedSpot ? "SPOT" : "LENS & PERSPECTIVES"}
          </span>
          <h2>
            {selectedSuggestion
              ? "次の探索候補"
              : selectedSpot
                ? "ここから何につながる？"
                : "視点（LENS）から探索する"}
          </h2>
        </div>
      </div>

      {selectedSuggestion ? (() => {
        const currentStatus = suggestionStatuses[selectedSuggestion.id] ?? selectedSuggestion.initialStatus;
        return (
          <div className={localStyles.spotBody}>
            <button
              type="button"
              className={localStyles.backToSpot}
              onClick={onClearFocus}
            >
              ← 選択を解除
            </button>
            <p className={localStyles.spotKind}>次の探索候補 · 未訪問</p>
            <h2>{selectedSuggestion.targetName}</h2>

            <div className={localStyles.candidateStatusGroup}>
              <div className={localStyles.candidateStatusHeader}>
                <span className={lensGraphStyles.microLabel}>探索ステータス</span>
                <span className={localStyles.candidateStatusBadge} data-status={currentStatus}>
                  {currentStatus === "accepted" ? "★ 関心あり（探索計画）" : currentStatus === "rejected" ? "見送り（アーカイブ）" : "提案中"}
                </span>
              </div>
              <div className={localStyles.candidateStatusActions}>
                <button
                  type="button"
                  data-variant="accept"
                  data-active={currentStatus === "accepted"}
                  onClick={() => onUpdateSuggestionStatus?.(selectedSuggestion.id, currentStatus === "accepted" ? "suggested" : "accepted")}
                >
                  {currentStatus === "accepted" ? "✓ 気になる（計画中）" : "気になる"}
                </button>
                <button
                  type="button"
                  data-variant="reject"
                  data-active={currentStatus === "rejected"}
                  onClick={() => onUpdateSuggestionStatus?.(selectedSuggestion.id, currentStatus === "rejected" ? "suggested" : "rejected")}
                >
                  {currentStatus === "rejected" ? "✓ 見送る中" : "見送る"}
                </button>
              </div>

              <button
                type="button"
                className={suggestionStyles.candidateQuickVisitButton}
                disabled={quickVisitStatus === "saving" || quickVisitStatus === "done"}
                onClick={() => handleQuickVisit(selectedSuggestion)}
              >
                <span>{quickVisitStatus === "saving" ? "訪問済みに登録中…" : quickVisitStatus === "done" ? "✓ 登録完了" : "✓ 訪問済みにする（ワンクリック登録）"}</span>
                <span aria-hidden="true">📍</span>
              </button>
              {quickVisitMessage ? (
                <small style={{ color: quickVisitStatus === "error" ? "var(--accent)" : "var(--gold)", marginTop: 4, display: "block" }}>
                  {quickVisitMessage}
                </small>
              ) : null}

              <Link
                href={`/imports?mode=new&placeName=${encodeURIComponent(selectedSuggestion.targetName)}`}
                className={localStyles.candidateVisitAction}
              >
                <span>メモを書いて訪問を追記する</span>
                <span>→</span>
              </Link>
            </div>
            
            <div className={suggestionStyles.suggestionDrawerReasonHighlight} style={{ margin: "14px 0" }}>
              <span className={suggestionStyles.suggestionDrawerReasonTag}>💡 なぜこの候補なのか（推薦の根拠・結びつき）</span>
              <p style={{ margin: "6px 0 0", fontSize: "0.95rem", lineHeight: 1.6, color: "#f5f8f8" }}>
                {selectedSuggestion.reason}
              </p>
            </div>

          {selectedSuggestion.question ? (
            <div style={{ marginBottom: 16 }}>
              <span className={lensGraphStyles.microLabel}>次に確かめたい問い</span>
              <p style={{ margin: "4px 0", fontSize: "0.9rem", color: "var(--aqua)", fontStyle: "italic" }}>
                {selectedSuggestion.question}
              </p>
            </div>
          ) : null}

          {(() => {
            const portals = resolveCrossTopicPortals({
              id: selectedSuggestion.targetPlaceId || selectedSuggestion.id,
              name: selectedSuggestion.targetName,
            });

            if (portals.length === 0 && selectedSuggestion.lensId) {
              const matchingTopic = selectedSuggestion.topicId
                ? registeredLensTopics.find((t) => t.id === selectedSuggestion.topicId || t.presetId === selectedSuggestion.topicId)
                : undefined;
              const lensLabel = lensNameMap[selectedSuggestion.lensId] ?? selectedSuggestion.lensId;
              const topicLabel = matchingTopic?.label;

              return (
                <div className={localStyles.suggestionOriginLinks} style={{ marginBottom: 16 }}>
                  <span className={lensGraphStyles.microLabel}>関連するLENS / TOPIC</span>
                  {topicLabel ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0 10px" }}>
                      <span style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        backgroundColor: "rgba(215, 166, 255, 0.15)",
                        color: "#d7a6ff",
                        border: "1px solid rgba(215, 166, 255, 0.3)",
                      }}>
                        {lensLabel}
                      </span>
                      <strong style={{ fontSize: "0.95rem" }}>
                        {topicLabel}
                      </strong>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    style={{ width: "100%", textAlign: "center", padding: "8px 12px" }}
                    onClick={() => onSelectRecognitionLens(selectedSuggestion.lensId!, selectedSuggestion.topicId ?? undefined, selectedSuggestion.targetPlaceId ?? undefined)}
                  >
                    {topicLabel ? `「${topicLabel}」で詳しく見る →` : `${lensLabel} LENS で開く →`}
                  </button>
                </div>
              );
            }

            if (portals.length === 0) return null;

            return (
              <div className={localStyles.suggestionOriginLinks} style={{ marginBottom: 16 }}>
                <span className={lensGraphStyles.microLabel}>多面的LENS / TOPIC（この地点を照射する視座）</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {portals.map((portal) => (
                    <button
                      key={portal.topicId}
                      type="button"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "5px 10px",
                        fontSize: "0.75rem",
                      }}
                      onClick={() => onSelectRecognitionLens(portal.lensId, portal.topicId, selectedSuggestion.targetPlaceId ?? undefined)}
                    >
                      <span style={{
                        display: "inline-block",
                        padding: "1px 5px",
                        borderRadius: "3px",
                        fontSize: "0.65rem",
                        fontWeight: 600,
                        backgroundColor: "rgba(215, 166, 255, 0.2)",
                        color: "#d7a6ff",
                      }}>
                        {portal.lensLabel}
                      </span>
                      <strong style={{ fontSize: "0.8rem", color: "var(--ink)", fontWeight: 600 }}>{portal.topicLabel}</strong>
                      <span style={{ fontSize: "0.75rem", color: "var(--gold)" }}>→</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {selectedSuggestionSpots.length > 0 ? (
            <div className={localStyles.suggestionOriginLinks}>
              <span className={lensGraphStyles.microLabel}>この候補につながる訪問地点</span>
              {selectedSuggestionSpots.map((spot) => (
                <button type="button" key={spot.id} onClick={() => onSelectSpot(spot.id)}>
                  <small>{spot.region} · {spot.kind}</small>
                  <strong>{spot.name}</strong>
                </button>
              ))}
            </div>
          ) : null}

          {(() => {
            const candidateProfile = resolveSpotStratigraphyProfile({
              name: selectedSuggestion.targetName,
            });
            return candidateProfile ? (
              <div style={{ marginTop: 14 }}>
                <StratigraphyProfileCard
                  profile={candidateProfile}
                  compact
                  placeNameForNote={selectedSuggestion.targetName}
                />
              </div>
            ) : null;
          })()}
        </div>
        );
      })() : selectedSpot ? (
        <div className={localStyles.spotBody}>
          <p className={localStyles.spotKind}>{selectedSpot.kind} · {selectedSpot.region}</p>
          <h2>{selectedSpot.name}</h2>
          <p className={localStyles.spotLead}>
            この場所で得た記録を起点に、別の時代・場所・概念へ線を伸ばします。
          </p>

          <SanctuaryComplexCard spotId={selectedSpot.id} onSelectSpot={onSelectSpot} />

          <PaleoViewshedCard spotId={selectedSpot.id} onSelectSpot={onSelectSpot} onHoverSpotIds={onHoverSpotIds} />

          {(() => {
            const deityContext = resolveSpotDeityContext(selectedSpot);
            if (!deityContext) return null;

            return (
              <section className={localStyles.shrineDeityCard}>
                <div className={localStyles.shrineDeityHeader}>
                  <div className={localStyles.shrineDeityTitleRow}>
                    <span aria-hidden="true">⛩️</span>
                    <strong>祭神・古層の神格</strong>
                  </div>
                  {deityContext.hasStratigraphyProfile ? (
                    <span
                      className={localStyles.shrineProfileBadge}
                      title="祭祀史7項目プロファイルが定義されています"
                    >
                      🏛️ 祭祀史7項目
                    </span>
                  ) : null}
                </div>

                <div className={localStyles.shrineDeityField}>
                  <span className={localStyles.shrineFieldLabel}>現在の公称祭神</span>
                  <p className={localStyles.shrineFieldValue}>{deityContext.currentDeities}</p>
                </div>

                {deityContext.ancientBedrockOrLegend ? (
                  <div className={localStyles.shrineDeityField}>
                    <span className={localStyles.shrineFieldLabel}>古層の神格・由緒伝承</span>
                    <p className={localStyles.shrineFieldBedrock}>{deityContext.ancientBedrockOrLegend}</p>
                  </div>
                ) : null}

                {deityContext.sourceNote ? (
                  <div className={localStyles.shrineSourceRow}>
                    <span className={localStyles.shrineSourceLabel}>典拠:</span>
                    <span>{deityContext.sourceNote}</span>
                  </div>
                ) : null}
              </section>
            );
          })()}

          <SpotQuestionsCard claims={selectedSpotClaims} />

          <section className={localStyles.spotRecords}>

            <div>
              <span className={lensGraphStyles.microLabel}>MY RECORDS / この場所で得た記録</span>
              <strong>{selectedSpotClaims.length}件</strong>
            </div>
            {selectedSpotClaims.length > 0 ? (
              <ul>
                {selectedSpotClaims.slice(0, 6).map((claim) => (
                  <li key={claim.id}>
                    <Link href={`/review?view=graph&claim=${encodeURIComponent(claim.id)}`}>
                      <span>{claim.statement}</span>
                      <small style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <CertaintyTierBadge tier={deriveCertaintyTierFromClaim(claim)} />
                        <span>根拠を見る →</span>
                      </small>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>この地点に結び付く旅行記Claimはまだ整理されていません。</p>
            )}
            {selectedSpotClaims.length > 6 ? (
              <small>ほか{selectedSpotClaims.length - 6}件はEvidence Graphで確認できます。</small>
            ) : null}
          </section>

          {(() => {
            const stratigraphyProfile = resolveSpotStratigraphyProfile(selectedSpot);
            return stratigraphyProfile ? (
              <StratigraphyProfileCard
                profile={stratigraphyProfile}
                compact
                placeNameForNote={selectedSpot.name}
              />
            ) : null;
          })()}

          {/* 時代地層柱状図（案A） */}
          <div style={{ marginTop: 14 }}>
            <StratigraphicColumnCard
              spot={selectedSpot}
              stratumContext={stratumContext}
              surfaceResolution={surfaceResolution}
              compact
            />
          </div>
          {devotionMembership ? (
            <div style={{ marginTop: 12 }}>
              <DevotionColumnSection
                spot={selectedSpot}
                membership={devotionMembership}
                compact
              />
            </div>
          ) : null}

          {/* 多面的LENS/TOPIC（この地点が位置づけられる主要トピック / ADR-0022） */}
          {(() => {
            const spotPortals = resolveCrossTopicPortals(selectedSpot);
            if (spotPortals.length === 0) return null;
            return (
              <div className={localStyles.suggestionOriginLinks} style={{ marginTop: 14 }}>
                <span className={lensGraphStyles.microLabel}>多面的LENS / TOPIC（この地点を照射する視座）</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {spotPortals.map((p) => (
                    <button
                      key={p.topicId}
                      type="button"
                      style={{
                        padding: "6px 10px",
                        fontSize: "0.75rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                      onClick={() => onSelectRecognitionLens(p.lensId, p.topicId, selectedSpot?.id)}
                    >
                      <span style={{ color: "#d7a6ff", fontWeight: 600 }}>{p.lensLabel}</span>
                      <strong style={{ color: "var(--ink)" }}>{p.topicLabel}</strong>
                      <span style={{ color: "var(--gold)" }}>→</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          <section className={localStyles.spotKnowledge}>
            <div className={localStyles.spotKnowledgeHeader}>
              <span className={lensGraphStyles.microLabel}>SURROUNDING KNOWLEDGE / 外部情報で補う</span>
              <strong>{selectedSpotKnowledge.reduce((count, context) => count + context.relations.length, 0)}件</strong>
            </div>
            {selectedSpotKnowledge.length > 0 ? (
              selectedSpotKnowledge.map((context) => (
                <article key={context.id}>
                  <div>
                    <span>
                      {context.packLabel} · {context.basis === "claim_entity" ? "この場所の記録から" : "地点そのものから"}
                    </span>
                    <strong>{context.entityLabel}</strong>
                  </div>
                  <ul>
                    {context.relations.slice(0, 3).map((relation) => (
                      <li key={relation.id}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                          <strong>{relation.relatedEntityLabel}</strong>
                          <CertaintyTierBadge tier={relation.certaintyTier} />
                        </div>
                        <p>{relation.note ?? `${relation.relationLabel}として登録された関係です。`}</p>
                      </li>
                    ))}
                  </ul>
                  <footer>
                    <button
                      type="button"
                      onClick={() => onSelectRecognitionLens(context.lensId, context.topicId, context.entityId)}
                    >
                      {context.topicLabel ? `「${context.topicLabel}」LENSで見る →` : "対応するレンズで見る"}
                    </button>
                    {context.sources.slice(0, 2).map((source) => (
                      <span key={source.id} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <SourceCategoryBadge category={source.sourceCategory} />
                        {source.url ? (
                          <a href={source.url} target="_blank" rel="noreferrer">
                            {source.publisher ?? "出典"} ↗
                          </a>
                        ) : (
                          <small>{source.publisher ?? source.title}</small>
                        )}
                      </span>
                    ))}
                  </footer>
                </article>
              ))
            ) : (
              <p className={localStyles.spotKnowledgeEmpty}>
                この地点に結び付く外部Knowledgeはまだありません。旅行記の記録は保持したまま、出典を確認できた関係だけをここへ追加します。
              </p>
            )}
          </section>

          {selectedConnection ? (
            <section className={localStyles.meaningLens}>
              <div>
                <span className={lensGraphStyles.microLabel}>MEANING LENS / 接続の主成分</span>
                <strong style={{ color: connectionColor }}>
                  {primaryFacet?.label} が中心
                </strong>
              </div>
              <FacetCloud facets={selectedConnection.facets} />
              <div className={suggestionStyles.suggestionActions}>
                <button
                  type="button"
                  data-active={(connectionStatuses[selectedConnection.id] ?? selectedConnection.initialStatus) === "confirmed"}
                  onClick={() => onUpdateConnectionStatus(selectedConnection.id, "confirmed")}
                >
                  接続を採用
                </button>
                <button
                  type="button"
                  data-active={(connectionStatuses[selectedConnection.id] ?? selectedConnection.initialStatus) === "suggested"}
                  onClick={() => onUpdateConnectionStatus(selectedConnection.id, "suggested")}
                >
                  保留
                </button>
                <button
                  type="button"
                  data-active={(connectionStatuses[selectedConnection.id] ?? selectedConnection.initialStatus) === "rejected"}
                  onClick={() => onUpdateConnectionStatus(selectedConnection.id, "rejected")}
                >
                  却下
                </button>
              </div>
            </section>
          ) : null}

          <div className={localStyles.connectionList}>
            <span className={lensGraphStyles.microLabel}>つながりを選ぶ</span>
            <label className={localStyles.connectionReviewToggle}>
              <input
                type="checkbox"
                checked={includeRejectedConnections}
                onChange={(event) => onToggleIncludeRejected(event.target.checked)}
              />
              却下も表示
            </label>
            {spotConnections.map((connection) => (
              <button
                type="button"
                key={connection.id}
                data-active={connection.id === selectedConnection?.id}
                style={{ "--item-color": facetColor(dominantFacet(connection.facets)?.id) } as CSSProperties}
                onClick={() => onSelectConnection(connection)}
              >
                <span>{connection.eyebrow}</span>
                <strong>{connection.title}</strong>
                <span>{connectionKindLabels[connection.connectionKind]}</span>
                <span>{connectionStatusLabels[connectionStatuses[connection.id] ?? connection.initialStatus]}</span>
                <small>{connection.spotIds.length}地点 · {connection.claimIds.length}件の根拠</small>
              </button>
            ))}
          </div>

          <SuggestionQueue
            suggestions={suggestions}
            statuses={suggestionStatuses}
            onSelect={onSelectSuggestion}
          />
        </div>
      ) : (
        <div className={localStyles.spotBody}>
          <AtlasLensDirectory
            onSelectRecognitionLens={onSelectRecognitionLens}
            onSelectMode={onSelectMode}
          />
        </div>
      )}
    </aside>
  );
});
