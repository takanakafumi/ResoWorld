"use client";

import Link from "next/link";
import {
  CERTAINTY_TIER_META,
  HISTORICAL_NATURE_META,
  LANDSCAPE_FORMATION_META,
  SOURCE_CATEGORY_META,
  type CertaintyTier,
  type HistoricalNatureLabel,
  type LandscapeFormationModel,
  type RegionalComparisonEntry,
  type SacredSiteStratigraphyProfile,
  type SourceCategory,
  type SourceTraditionComparisonEntry,
} from "@/domain/knowledge/source-evaluation";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import styles from "./stratum-shared.module.css";
import localStyles from "./stratigraphy-profile-card.module.css";
import {
  RegionalComparisonPanelView,
  SourceTraditionComparisonPanelView,
} from "./stratigraphy-comparison-panels";

export function SourceCategoryBadge({ category }: { category: SourceCategory }) {
  const meta = SOURCE_CATEGORY_META[category];
  return (
    <span
      className={localStyles.epistemicBadge}
      data-source-category={category}
      title={meta.description}
    >
      {meta.shortLabel}
    </span>
  );
}

export function CertaintyTierBadge({ tier }: { tier: CertaintyTier }) {
  const meta = CERTAINTY_TIER_META[tier];
  return (
    <span
      className={localStyles.epistemicBadge}
      data-certainty-tier={tier}
      title={meta.description}
    >
      {meta.shortLabel}
    </span>
  );
}

export function HistoricalNatureBadge({ nature }: { nature?: HistoricalNatureLabel }) {
  if (!nature) return null;
  const meta = HISTORICAL_NATURE_META[nature];
  return (
    <span
      className={localStyles.epistemicBadge}
      data-historical-nature={nature}
      title={meta.description}
    >
      {meta.shortLabel}
    </span>
  );
}

export function LandscapeFormationBadge({ model }: { model?: LandscapeFormationModel }) {
  if (!model) return null;
  const meta = LANDSCAPE_FORMATION_META[model];
  return (
    <span
      className={localStyles.epistemicBadge}
      data-formation-model={model}
      title={meta.description}
    >
      動態: {meta.label}
    </span>
  );
}

export function StratigraphyProfileCard({
  profile,
  compact = false,
  placeNameForNote,
  journeyId,
}: {
  profile: SacredSiteStratigraphyProfile;
  compact?: boolean;
  placeNameForNote?: string;
  journeyId?: string;
}) {
  const targetPlaceName = placeNameForNote ?? profile.spotNames[0] ?? profile.title;
  return (
    <section
      className={styles.stratigraphyCard}
      aria-label={`${profile.title}（祭祀史7項目分解）`}
      data-compact={compact ? "true" : undefined}
    >
      <header className={styles.stratigraphyCardHeader}>
        <div className={styles.stratigraphyCardEyebrow}>
          <span>SACRED SITE STRATIGRAPHY · 祭祀史7項目分解</span>
          <span className={styles.stratigraphyStrictRuleNote}>
            基底層と後世再編・社伝を分離
          </span>
        </div>
        <h3>{profile.title}</h3>
        <div className={localStyles.stratigraphyMetaBadgeRow}>
          {profile.historicalNature ? (
            <HistoricalNatureBadge nature={profile.historicalNature} />
          ) : null}
          {profile.formationModel ? (
            <LandscapeFormationBadge model={profile.formationModel} />
          ) : null}
        </div>
        <p className={styles.stratigraphyCardSummary}>{profile.summary}</p>
        {profile.historicalNature === "C_LATER_RECONSTITUTION" && profile.formationModel === "conception_driven" ? (
          <div className={styles.nonStratumNoticeBanner}>
            <strong>⚠️ [地層対象外 / 現代宗教景観] 性格C（後世再構成）· 構想先行型</strong>
            <p>
              本施設は近現代の宗教的構想に基づき新造された景観です。土地の古代祭祀連続性を担保する物証が存在しないため、5層の時代地層（STRATUM）からは独立した現代景観として記録・分析しています。
            </p>
          </div>
        ) : null}
      </header>

      <div className={localStyles.stratigraphyGrid}>
        {/* ① 現在の祭神 */}
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>① 現在の祭神（現在形）</span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>{profile.currentDeities}</p>
        </div>

        {/* 対比ブロック：⑥・③ 基底層（考古・最古史料） vs ② 由緒・社伝の主張 */}
        <div className={localStyles.stratigraphyContrastGroup}>
          {/* ⑥ 関連遺跡・古墳・自然祭祀対象（基底層） */}
          <div className={localStyles.stratigraphyItem} data-layer-kind="bedrock">
            <div className={localStyles.stratigraphyItemHeader}>
              <span className={localStyles.stratigraphyItemNumber}>
                ⑥ 関連遺跡・古墳・自然祭祀対象（基底物証）
              </span>
              <CertaintyTierBadge tier={profile.archaeologyAndNaturalTarget.certaintyTier} />
            </div>
            <p className={localStyles.stratigraphyItemBody}>
              {profile.archaeologyAndNaturalTarget.statement}
            </p>
            <div className={localStyles.stratigraphyFeatureChips}>
              {profile.archaeologyAndNaturalTarget.features.map((feature) => (
                <span key={feature} className={localStyles.stratigraphyFeatureChip}>
                  🏺 {feature}
                </span>
              ))}
            </div>
          </div>

          {/* ③ 祭祀が確認できる最古史料 */}
          <div className={localStyles.stratigraphyItem} data-layer-kind="attested">
            <div className={localStyles.stratigraphyItemHeader}>
              <span className={localStyles.stratigraphyItemNumber}>
                ③ 祭祀が確認できる最古史料
              </span>
              <div className={localStyles.stratigraphyBadgeGroup}>
                <SourceCategoryBadge category={profile.oldestAttestedRecord.sourceCategory} />
                <CertaintyTierBadge tier={profile.oldestAttestedRecord.certaintyTier} />
              </div>
            </div>
            <p className={localStyles.stratigraphyItemBody}>
              {profile.oldestAttestedRecord.statement}
            </p>
            <dl className={localStyles.stratigraphyChronologyList}>
              <div>
                <dt>典拠史料</dt>
                <dd>{profile.oldestAttestedRecord.sourceTitle}</dd>
              </div>
              {profile.oldestAttestedRecord.chronology.compilationEra ? (
                <div>
                  <dt>作品成立年代</dt>
                  <dd>{profile.oldestAttestedRecord.chronology.compilationEra}</dd>
                </div>
              ) : null}
              {profile.oldestAttestedRecord.chronology.extantManuscriptEra ? (
                <div>
                  <dt>現存写本年代</dt>
                  <dd>{profile.oldestAttestedRecord.chronology.extantManuscriptEra}</dd>
                </div>
              ) : null}
              {profile.oldestAttestedRecord.chronology.targetEra ? (
                <div>
                  <dt>記述対象年代</dt>
                  <dd>{profile.oldestAttestedRecord.chronology.targetEra}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {/* ② 由緒が主張する創建・起源（社伝・縁起等） */}
          <div className={localStyles.stratigraphyItem} data-layer-kind="claimed">
            <div className={localStyles.stratigraphyItemHeader}>
              <span className={localStyles.stratigraphyItemNumber}>
                ② 由緒・社伝が主張する創建・起源
              </span>
              <div className={localStyles.stratigraphyBadgeGroup}>
                <SourceCategoryBadge category={profile.claimedOrigin.sourceCategory} />
                <CertaintyTierBadge tier={profile.claimedOrigin.certaintyTier} />
              </div>
            </div>
            <p className={localStyles.stratigraphyItemBody}>
              {profile.claimedOrigin.statement}
            </p>
            <small className={localStyles.stratigraphySourceSubnote}>
              典拠：{profile.claimedOrigin.sourceTitle}
              {profile.claimedOrigin.chronology?.compilationEra
                ? `（成立：${profile.claimedOrigin.chronology.compilationEra} / 対象：${profile.claimedOrigin.chronology.targetEra ?? "伝承期"}）`
                : ""}
            </small>
          </div>
        </div>

        {/* ④ 現在地での祭祀が確認できる最古記録 */}
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ④ 現在地での最古確認（旧鎮座地との区別）
            </span>
            <CertaintyTierBadge tier={profile.oldestCurrentSiteRecord.certaintyTier} />
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {profile.oldestCurrentSiteRecord.statement}
          </p>
        </div>

        {/* ⑤ 遷座・合祀・祭神変更・習合・近代再編の履歴 */}
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ⑤ 遷座・習合・近代再編の履歴
            </span>
          </div>
          <ol className={localStyles.stratigraphyTimeline}>
            {profile.reorganizationHistory.map((step) => (
              <li key={step.era}>
                <div className={localStyles.stratigraphyTimelineHeader}>
                  <strong>{step.era}</strong>
                  <CertaintyTierBadge tier={step.certaintyTier} />
                </div>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* ⑦ 関与した氏族・政治権力・交通路 */}
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ⑦ 関与した氏族・政治権力・交通路
            </span>
            <CertaintyTierBadge tier={profile.clanAndRouteContext.certaintyTier} />
          </div>
          <div className={localStyles.stratigraphyFeatureChips} style={{ marginBottom: 6 }}>
            {profile.clanAndRouteContext.clans.map((clan) => (
              <span key={clan} className={localStyles.stratigraphyFeatureChip}>
                👥 {clan}
              </span>
            ))}
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {profile.clanAndRouteContext.routeAndPoliticalContext}
          </p>
        </div>

        {/* 現地観察・層序メモ連携リンク */}
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              FIELD OBSERVATION · 層序視点での現地観察・記録追記
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody} style={{ marginBottom: 6 }}>
            現地で実見した「⑥磐座・自然地形」「④旧鎮座地・現在地」「⑤神仏習合・再編の痕跡」を訪問メモとして記録できます。
          </p>
          <div className={localStyles.stratigraphyFeatureChips}>
            <Link
              href={`/imports?mode=new&placeName=${encodeURIComponent(targetPlaceName)}${journeyId ? `&journeyId=${encodeURIComponent(journeyId)}` : ""}`}
              className={localStyles.stratigraphyFeatureChip}
              style={{ textDecoration: "none", cursor: "pointer" }}
            >
              ✍️ {targetPlaceName}の層序観察メモを追記 →
            </Link>
          </div>
        </div>

        {/* 宗教景観の意味形成・提示過程分析（7項目） */}
        {profile.formationAnalysis ? (
          <div className={localStyles.stratigraphyFormationSection}>
            <div className={localStyles.stratigraphyFormationHeader}>
              <span className={localStyles.stratigraphyFormationIcon}>💡</span>
              <div>
                <h4>宗教景観の意味形成・提示過程分析（7項目）</h4>
                <small>シンクレティズム・霊威提示・作法構成の分析モデル</small>
              </div>
            </div>
            <dl className={localStyles.stratigraphyFormationList}>
              {profile.formationAnalysis.meaningOrigin ? (
                <div>
                  <dt>① 意味の起源（土地・自然・生活・伝承・宗教的啓示）</dt>
                  <dd>{profile.formationAnalysis.meaningOrigin}</dd>
                </div>
              ) : null}
              {profile.formationAnalysis.elementsIntroduction ? (
                <div>
                  <dt>② 要素の導入過程（神格・巨石・樹木・鳥居・仏教要素等）</dt>
                  <dd>{profile.formationAnalysis.elementsIntroduction}</dd>
                </div>
              ) : null}
              {profile.formationAnalysis.historicalRelation ? (
                <div>
                  <dt>③ 要素間の歴史的関係（当初の結合 vs 後世の結合）</dt>
                  <dd>{profile.formationAnalysis.historicalRelation}</dd>
                </div>
              ) : null}
              {profile.formationAnalysis.presentationMethod ? (
                <div>
                  <dt>④ 意味の統合・提示方法（世界観へのまとめ方）</dt>
                  <dd>{profile.formationAnalysis.presentationMethod}</dd>
                </div>
              ) : null}
              {profile.formationAnalysis.ritualPracticeOrigin ? (
                <div>
                  <dt>⑤ 祭祀作法の形成過程（祈願・唱句・回数・順序の根拠）</dt>
                  <dd>{profile.formationAnalysis.ritualPracticeOrigin}</dd>
                </div>
              ) : null}
              {profile.formationAnalysis.spatialExperience ? (
                <div>
                  <dt>⑥ 空間体験と動線構成（参道・結界・案内表示）</dt>
                  <dd>{profile.formationAnalysis.spatialExperience}</dd>
                </div>
              ) : null}
              {profile.formationAnalysis.formationVisibility ? (
                <div>
                  <dt>⑦ 成立過程の可視性（成立年代・不確実性の開示度）</dt>
                  <dd>{profile.formationAnalysis.formationVisibility}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function RegionalComparisonPanel(props: {
  entries: readonly RegionalComparisonEntry[];
  spots?: ReviewAtlasSpot[];
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  return <RegionalComparisonPanelView {...props} styles={styles} />;
}

export function SourceTraditionComparisonPanel(props: {
  entries: readonly SourceTraditionComparisonEntry[];
  spots?: ReviewAtlasSpot[];
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  return (
    <SourceTraditionComparisonPanelView
      {...props}
      styles={styles}
      renderSourceCategoryBadge={(category) => <SourceCategoryBadge category={category} />}
      renderCertaintyTierBadge={(tier) => <CertaintyTierBadge tier={tier} />}
    />
  );
}


