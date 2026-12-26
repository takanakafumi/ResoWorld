"use client";

import { useEffect, useMemo, useRef } from "react";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import { resolveSpotDeityContext } from "@/domain/knowledge/shrine-deity-registry";
import { resolveCrossTopicPortals } from "@/domain/lens-packs/cross-topic-portals";
import { resolveSpotArtifactOverlays, type ArtifactOverlayId } from "@/domain/archaeology/artifact-overlay-types";
import { resolveSiteCategory } from "@/domain/ontology/site-category";
import {
  formatStratumDepthSummary,
  isTierCReferenceGrounding,
  type SpotStratumMembership,
  type StratumResolutionContext,
} from "@/domain/review/stratum-types";
import type { SurfaceHorizonResolution } from "@/domain/knowledge/surface-horizon";
import { useDraggablePanel } from "./use-draggable-panel";
import { StratigraphicColumnCard, StratumIndicatorDots } from "./stratigraphic-column-card";
import { DevotionColumnSection, DevotionIndicatorDots } from "./devotion-column-section";
import { StratigraphyProfileCard } from "./stratigraphy-profile-card";
import { SanctuaryComplexCard } from "./sanctuary-complex-card";
import { SpotQuestionsCard } from "./spot-questions-card";
import { PaleoViewshedCard } from "./paleo-viewshed-card";
import type {
  SpotDevotionMembership,
  SpotSanctuaryResonance,
  StratumAxis,
} from "@/domain/review/devotion-types";
import inspectorStyles from "./map-floating-inspector.module.css";
import stratumStyles from "./stratum-shared.module.css";

export type StratumMapInspectorProps = {
  selectedSpot: ReviewAtlasSpot;
  selectedSpotClaims?: ReviewDataset["claims"];
  membership?: SpotStratumMembership;
  stratumAxis?: StratumAxis;
  devotionMembership?: SpotDevotionMembership;
  sanctuaryResonance?: SpotSanctuaryResonance;
  stratumContext?: StratumResolutionContext;
  surfaceResolution?: SurfaceHorizonResolution;
  onClose: () => void;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
  onSelectLens?: (lensId: string, topicId?: string) => void;
  activeArtifactOverlay?: ArtifactOverlayId;
  onSelectArtifactOverlay?: (overlayId: ArtifactOverlayId) => void;
};

/**
 * STRATUM モード用の地図フローティングインスペクター。
 * 右上に整列し、地図上にはみ出さないように配置。
 * 時代地層柱状図と祈り層断面（P1〜P5）の両方を、現在選択中の物差しを先頭にして表示する。
 */
export function StratumMapInspector({
  selectedSpot,
  selectedSpotClaims = [],
  membership,
  stratumAxis = "era",
  devotionMembership,
  sanctuaryResonance,
  stratumContext,
  surfaceResolution,
  onClose,
  onSelectSpot,
  onHoverSpotIds,
  onSelectLens,
  activeArtifactOverlay = "none",
  onSelectArtifactOverlay,
}: StratumMapInspectorProps) {
  const { isDragging, dragHandleProps, panelStyle, resetOffset } = useDraggablePanel({
    anchorOrigin: "top-right",
  });

  const prevSpotIdRef = useRef(selectedSpot.id);
  useEffect(() => {
    if (prevSpotIdRef.current !== selectedSpot.id) {
      prevSpotIdRef.current = selectedSpot.id;
      resetOffset();
    }
  }, [selectedSpot.id, resetOffset]);

  const profile = resolveSpotStratigraphyProfile(selectedSpot);
  const deityContext = useMemo(
    () => resolveSpotDeityContext(selectedSpot),
    [selectedSpot],
  );
  const portals = useMemo(
    () => resolveCrossTopicPortals(selectedSpot),
    [selectedSpot],
  );
  const relatedOverlays = useMemo(
    () => resolveSpotArtifactOverlays(selectedSpot),
    [selectedSpot],
  );
  const layerCount = membership?.strataCount ?? 0;
  const hasTierCReference = Boolean(
    membership?.details?.some((d) => !d.matched && isTierCReferenceGrounding(d.groundingTier)),
  );

  return (
    <aside
      className={inspectorStyles.mapSpotInspector}
      style={{
        ...panelStyle,
        top: 12,
        right: 12,
        bottom: "auto",
        width: "min(440px, calc(100vw - 24px))",
        maxWidth: 460,
        maxHeight: "calc(100% - 24px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      data-dragging={isDragging}
      aria-label="選択した地点の時代地層情報"
      onClick={(event) => event.stopPropagation()}
    >
      {/* ドラッグヘッダー（右上に揃え、ドラッグ可能） */}
      <div
        className={inspectorStyles.mapSpotInspectorHeader}
        {...dragHandleProps}
        title="ドラッグして移動できます"
        style={{ flexShrink: 0 }}
      >
        <div className={inspectorStyles.mapSpotInspectorTitle}>
          <span className={inspectorStyles.mapSpotInspectorDragHandle} aria-hidden="true">
            ⠿
          </span>
          <span>
            {stratumAxis === "devotion"
              ? "DEVOTION & STRATIGRAPHY · 祈り層／時代地層"
              : "STRATIGRAPHY & DEVOTION · 時代地層／祈り層"}
          </span>
        </div>
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
          aria-label="地層インスペクターを閉じる"
        >
          ×
        </button>
      </div>

      {/* スポット基本情報バー */}
      <div
        style={{
          padding: "6px 14px 8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 6,
          flexShrink: 0,
          borderBottom: "1px solid rgba(213, 180, 109, 0.18)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: "15px", color: "#fff", fontWeight: 700 }}>
            {selectedSpot.name}
          </h3>
          <span className={stratumStyles.spotKindBadge}>{selectedSpot.kind}</span>
          <span style={{ fontSize: "11px", color: "var(--muted)" }}>{selectedSpot.region}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          {(() => {
            const siteCategory = resolveSiteCategory(selectedSpot);
            const isTraditionalSanctuary =
              siteCategory === "shrine" || siteCategory === "temple";
            if (layerCount > 0 || hasTierCReference || isTraditionalSanctuary) {
              return (
                <span className={stratumStyles.stratumMultiBadge}>
                  {formatStratumDepthSummary(
                    layerCount,
                    selectedSpot.claimIds?.length,
                    hasTierCReference,
                    isTraditionalSanctuary,
                  )}
                </span>
              );
            }
            return null;
          })()}
          {membership?.details ? (
            <StratumIndicatorDots details={membership.details} />
          ) : null}
          {devotionMembership ? (
            <DevotionIndicatorDots details={devotionMembership.details} />
          ) : null}
        </div>
      </div>

      {/* スクロールコンテンツ */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "8px 14px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {/* 複合聖域階層（Ontology Lv.3 part_of） */}
        <SanctuaryComplexCard
          spotId={selectedSpot.id}
          resonance={sanctuaryResonance}
          onSelectSpot={onSelectSpot}
        />

        {/* 古代視界（Plan B ジオラマ・海面比較） */}
        <PaleoViewshedCard spotId={selectedSpot.id} onSelectSpot={onSelectSpot} onHoverSpotIds={onHoverSpotIds} />

        {/* 神社・主祭神・由緒情報（deityContext） */}
        {deityContext ? (
          <div
            style={{
              background: "rgba(18, 32, 32, 0.85)",
              border: "1px solid rgba(213, 180, 109, 0.35)",
              borderRadius: 6,
              padding: "8px 10px",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
              <span style={{ fontSize: "11px", color: "var(--gold)", fontWeight: 700 }}>
                ⛩️ 主祭神:
              </span>
              <span style={{ fontSize: "12px", color: "#fff", fontWeight: 600 }}>
                {deityContext.currentDeities}
              </span>
            </div>
            {deityContext.ancientBedrockOrLegend ? (
              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: "11px",
                  lineHeight: 1.45,
                  color: "rgba(255, 255, 255, 0.8)",
                }}
              >
                {deityContext.ancientBedrockOrLegend}
              </p>
            ) : null}
            {deityContext.sourceNote ? (
              <div style={{ fontSize: "10px", color: "var(--muted)", marginTop: 2 }}>
                典拠: {deityContext.sourceNote}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 祈り層断面 + 時代地層柱状図（現在選択中の物差しを先頭へ配置） */}
        {stratumAxis === "devotion" && devotionMembership ? (
          <>
            <DevotionColumnSection
              spot={selectedSpot}
              membership={devotionMembership}
              sanctuaryResonance={sanctuaryResonance}
              compact={true}
            />
            <StratigraphicColumnCard
              spot={selectedSpot}
              stratumContext={stratumContext}
              surfaceResolution={surfaceResolution}
              compact={true}
            />
          </>
        ) : (
          <>
            <StratigraphicColumnCard
              spot={selectedSpot}
              stratumContext={stratumContext}
              surfaceResolution={surfaceResolution}
              compact={true}
            />
            {devotionMembership ? (
              <DevotionColumnSection
                spot={selectedSpot}
                membership={devotionMembership}
                sanctuaryResonance={sanctuaryResonance}
                compact={true}
              />
            ) : null}
          </>
        )}

        {/* 残っている問い（既存の claimKind === "question" を再考察の起点として表示） */}
        <SpotQuestionsCard claims={selectedSpotClaims} compact />

        {/* この地点を照射するLENS / TOPIC ポータル */}
        {portals.length > 0 && onSelectLens ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, margin: "2px 0 4px" }}>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600 }}>
              🔭 関連する観点・トピック（LENS）
            </span>
            {portals.map((p) => (
              <button
                key={p.topicId}
                type="button"
                className={inspectorStyles.mapSuggestionInspectorLensBtn}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onSelectLens(p.lensId, p.topicId)}
                title={`${p.packLabel}の観点で見る`}
              >
                <span>{p.lensLabel}: {p.topicLabel}</span>
                <span>開く →</span>
              </button>
            ))}
          </div>
        ) : null}

        {/* 関連する出土品・物質文化オーバーレイ（クロスビュー連携） */}
        {relatedOverlays.length > 0 && onSelectArtifactOverlay ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, margin: "2px 0 4px" }}>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600 }}>
              🏺 関連する出土品・物質文化オーバーレイ
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {relatedOverlays.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={inspectorStyles.mapRelatedArtifactBtn}
                  data-active={activeArtifactOverlay === opt.id}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectArtifactOverlay(activeArtifactOverlay === opt.id ? "none" : opt.id);
                  }}
                  title={opt.description}
                >
                  <span>{opt.icon} {opt.shortLabel}</span>
                  <span style={{ fontSize: "10px", opacity: 0.85 }}>
                    {activeArtifactOverlay === opt.id ? "表示中 ✓" : "地図に展開 ↗"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* 聖地7項目（該当プロファイルがある場合） */}
        {profile ? (
          <details
            style={{
              background: "rgba(14, 26, 26, 0.7)",
              border: "1px solid rgba(213, 180, 109, 0.3)",
              borderRadius: 6,
              padding: "8px 10px",
            }}
          >
            <summary
              style={{
                cursor: "pointer",
                color: "var(--gold)",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              🏛️ 聖地7項目・祭祀史プロファイルを表示
            </summary>
            <div style={{ marginTop: 8 }}>
              <StratigraphyProfileCard profile={profile} />
            </div>
          </details>
        ) : null}

        {/* 現地観察Claim */}
        {selectedSpotClaims.length > 0 ? (
          <details
            style={{
              background: "rgba(14, 26, 26, 0.7)",
              border: "1px solid rgba(213, 180, 109, 0.2)",
              borderRadius: 6,
              padding: "8px 10px",
            }}
          >
            <summary
              style={{
                cursor: "pointer",
                color: "var(--aqua)",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              📖 現地観察記録（Claim {selectedSpotClaims.length}件）
            </summary>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: "11.5px", color: "rgba(255,255,255,0.8)" }}>
              {selectedSpotClaims.map((claim) => (
                <li key={claim.id} style={{ marginBottom: 6 }}>
                  {claim.statement}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </aside>
  );
}
