"use client";

import { memo } from "react";
import {
  DEVOTION_LAYERS,
  formatDevotionDepthSummary,
  type SpotDevotionLayerDetail,
  type SpotDevotionMembership,
  type SpotSanctuaryResonance,
} from "@/domain/review/devotion-types";
import { resolveSiteCategory } from "@/domain/ontology/site-category";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import localStyles from "./devotion-column-section.module.css";

/**
 * 祈り層 P1–P5 の充足ドット [P1 .. P5]
 */
export const DevotionIndicatorDots = memo(function DevotionIndicatorDots({
  details,
}: {
  details: readonly SpotDevotionLayerDetail[];
}) {
  const byOrder = new Map<number, SpotDevotionLayerDetail>();
  for (const d of details) {
    byOrder.set(d.layer.order, d);
  }

  return (
    <span className={localStyles.devotionDots} aria-label="祈り層P1〜P5インジケーター">
      {DEVOTION_LAYERS.map((layer) => {
        const detail = byOrder.get(layer.order);
        const matched = detail?.matched ?? false;
        const title = matched
          ? `P${layer.order} ${layer.shortLabel}: 根拠あり（${detail?.basis?.matchedToken ?? ""}）`
          : `P${layer.order} ${layer.shortLabel}: 未検出`;
        return (
          <span
            key={layer.id}
            className={localStyles.devotionDot}
            data-active={matched ? "true" : undefined}
            title={title}
          />
        );
      })}
    </span>
  );
});

/**
 * 1地点の「祈り層断面 (P1–P5)」セクションカード（StratumMapInspector 等で時代層断面と併置表示）
 */
export const DevotionColumnSection = memo(function DevotionColumnSection({
  spot,
  membership,
  sanctuaryResonance,
  compact = false,
}: {
  spot: ReviewAtlasSpot;
  membership: SpotDevotionMembership;
  sanctuaryResonance?: SpotSanctuaryResonance;
  compact?: boolean;
}) {
  const siteCategory = resolveSiteCategory(spot);
  const isSanctuaryCategory = siteCategory === "shrine" || siteCategory === "temple";
  const summaryLabel = formatDevotionDepthSummary(membership.devotionCount, {
    isModernConceptionSignature: membership.isModernConceptionSignature,
    eligible: membership.eligible,
    siteCategory,
    hasDeityAnchor: Boolean(membership.deityAnchor),
  });
  const zeroDevotionNote = membership.deityAnchor
    ? `奉斎神格（土台）: ${membership.deityAnchor.deities} — 祭祀相（P1〜P5）の具体的祭礼・由緒は未採取です。`
    : isSanctuaryCategory
      ? "現役の社寺ですが、現在の記録は訪問メモ・祭神名中心のため、固有の祈り相（P1〜P5）の根拠が未採取です。"
      : "古墳・史跡・自然景勝等のため、固有の祈り相（P1〜P5）の痕跡は現在確認されていません。";

  // 垂直柱状図の慣例に従い P5（物語）〜 P1（自然依代）の昇降順で表示
  const orderedDetails = [...membership.details].sort((a, b) => b.layer.order - a.layer.order);
  const visibleDetails = compact
    ? orderedDetails.filter((d) => d.matched)
    : orderedDetails;
  const unmatchedCount = orderedDetails.filter((d) => !d.matched).length;

  return (
    <section
      className={localStyles.devotionSection}
      aria-label={`${spot.name}の祈り層断面`}
      data-devotion-count={membership.devotionCount}
    >
      <div className={localStyles.devotionHeader}>
        <span className={localStyles.devotionEyebrow}>DEVOTION · 祈り層断面 (P1–P5)</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className={localStyles.devotionDepthBadge}>{summaryLabel}</span>
          <DevotionIndicatorDots details={membership.details} />
        </div>
      </div>

      {sanctuaryResonance?.isInnerCore ? (
        <div className={localStyles.devotionResonanceCoreCallout}>
          🏔️ 聖域の奥所・純化核（本宮「{sanctuaryResonance.complex.primarySpotName}
          」と一対 — 多機能5相ではなく自然依代・根源祭祀へ純化された祈りの核）
        </div>
      ) : null}

      {sanctuaryResonance?.isPrimaryHub &&
      sanctuaryResonance.complex.totalMemberCount >= 2 ? (
        <div className={localStyles.devotionResonanceHubCallout}>
          ⛩️ 複合聖域エコシステム（{sanctuaryResonance.complex.totalMemberCount}区画 · 聖域圏全体 時
          {sanctuaryResonance.complex.landscapeEraCount}·祈
          {sanctuaryResonance.complex.unionDevotionCount}相 / 奥宮・核{" "}
          {sanctuaryResonance.complex.innerCoreCount} · 分掌小宮{" "}
          {sanctuaryResonance.complex.functionalShrineCount}
          {sanctuaryResonance.complex.historicContextCount > 0
            ? ` · 関連史跡 ${sanctuaryResonance.complex.historicContextCount}`
            : ""}
          ）
        </div>
      ) : null}

      {membership.isDevotionalArchaeologicalSite ? (
        <div className={localStyles.devotionArchaeologicalCallout}>
          🏺 祈られた古墳・遺跡（墓制・遺構への信仰継承を確認）
        </div>
      ) : null}

      {membership.isModernConceptionSignature ? (
        <div className={localStyles.devotionConceptionCallout}>
          <strong>現代構想先行（引用モチーフ検出）</strong>
          <p>
            他社・他宗派の要素を構想に基づき配置した構成が確認されるため、土地固有の祈り層（P1–P5）からは構造的に分離表示しています（公理 #10）。
          </p>
          <div className={localStyles.devotionMotifTags}>
            {membership.borrowedMotifs.map((motif) => (
              <span key={motif.matchedToken} className={localStyles.devotionMotifTag}>
                引用: {motif.matchedToken}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {membership.eligible &&
      membership.devotionCount === 0 &&
      !membership.isModernConceptionSignature &&
      visibleDetails.length > 0 ? (
        <p className={localStyles.devotionUnmatchedNote}>{zeroDevotionNote}</p>
      ) : null}

      {!membership.eligible ? (
        <p className={localStyles.devotionUnmatchedNote}>
          展示施設・交通インフラ・広域地域のため、祈り層の判定対象外です。
        </p>
      ) : visibleDetails.length > 0 ? (
        <div className={localStyles.devotionLayerList}>
          {visibleDetails.map((detail) => (
            <div
              key={detail.layer.id}
              className={localStyles.devotionLayerRow}
              data-matched={detail.matched ? "true" : undefined}
              data-devotion-code={detail.layer.code}
            >
              <div className={localStyles.devotionLayerTop}>
                <span className={localStyles.devotionLayerCode}>
                  {detail.layer.icon} P{detail.layer.order}
                </span>
                <span className={localStyles.devotionLayerTitle}>{detail.layer.title}</span>
                {detail.basis ? (
                  <span className={localStyles.devotionLayerToken}>
                    検出: {detail.basis.matchedToken}
                  </span>
                ) : null}
              </div>
              {detail.basis ? (
                <p className={localStyles.devotionLayerQuote}>
                  {detail.basis.sourceTitle ? `【${detail.basis.sourceTitle}】` : ""}
                  {detail.basis.evidenceQuote}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : !membership.isModernConceptionSignature ? (
        <p className={localStyles.devotionUnmatchedNote}>{zeroDevotionNote}</p>
      ) : null}

      {compact && membership.eligible && unmatchedCount > 0 && visibleDetails.length > 0 ? (
        <p className={localStyles.devotionUnmatchedNote}>
          ほか未検出の相: {unmatchedCount}相
        </p>
      ) : null}
    </section>
  );
});
