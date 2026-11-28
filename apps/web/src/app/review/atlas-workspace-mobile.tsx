"use client";

import type { Claim } from "@/domain/knowledge/schema";
import type { MapSceneProjection } from "@/domain/map/scene";
import type { StratumLayer } from "@/domain/review/stratum-types";
import type {
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import type { RecognitionLensDefinition } from "./atlas-recognition-bar";

export type AtlasWorkspaceMobileClassNames = {
  mobileSelectionCard: string;
  mobileSelectionMeta: string;
  mobileSelectionHeader: string;
  mobileSelectionBadge: string;
  mobileSelectionCloseBtn: string;
  mobileSelectionReasonBox: string;
  mobileSelectionReasonTag: string;
  mobileSelectionActions: string;
  mobileSelectionPrimaryBtn: string;
  mobileSelectionSecondaryBtn: string;
  mobileSelectionEmpty: string;
  mobileLensLauncher: string;
  mobileLensLauncherCard: string;
  mobileLensLauncherStratumBtn: string;
  mobileLensLauncherGrid: string;
  mobileBottomNav: string;
  mobileNavIcon: string;
};

type MobileTab = "map" | "lens" | "spot";

export function AtlasMobileSelectionCard({
  classes,
  lensNameMap,
  selectedSuggestion,
  selectedSuggestionSpots,
  selectedSpot,
  selectedSpotClaims,
  spotConnectionsCount,
  selectedConnection,
  connectedSpots,
  companionActive,
  explorationMode,
  areaZones,
  atlasSpots,
  onClearFocus,
  onClearMapConnection,
  onSelectSpotWithCamera,
  onSelectMobileTab,
}: {
  classes: AtlasWorkspaceMobileClassNames;
  lensNameMap: Readonly<Record<string, string>>;
  selectedSuggestion?: ReviewExplorationSuggestion;
  selectedSuggestionSpots: readonly ReviewAtlasSpot[];
  selectedSpot?: ReviewAtlasSpot;
  selectedSpotClaims: readonly Claim[];
  spotConnectionsCount: number;
  selectedConnection?: ReviewAtlasConnection;
  connectedSpots: readonly ReviewAtlasSpot[];
  companionActive: boolean;
  explorationMode: "lens" | "stratum";
  areaZones: MapSceneProjection["areaZones"];
  atlasSpots: readonly ReviewAtlasSpot[];
  onClearFocus: () => void;
  onClearMapConnection: () => void;
  onSelectSpotWithCamera: (spotId: string) => void;
  onSelectMobileTab: (tab: MobileTab) => void;
}) {
  return (
    <div className={classes.mobileSelectionCard} aria-label="選択中の地点・接続クイック情報">
      {selectedSuggestion ? (
        <>
          <div className={classes.mobileSelectionMeta}>
            <div className={classes.mobileSelectionHeader}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span className={classes.mobileSelectionBadge} data-kind="suggestion">
                  未訪問候補
                </span>
                {selectedSuggestion.lensId ? (
                  <span
                    className={classes.mobileSelectionBadge}
                    style={{
                      background: "rgba(215, 166, 255, 0.14)",
                      borderColor: "rgba(215, 166, 255, 0.4)",
                      color: "#d7a6ff",
                    }}
                  >
                    {lensNameMap[selectedSuggestion.lensId] ?? selectedSuggestion.lensId}
                  </span>
                ) : null}
                {selectedSuggestionSpots[0] ? (
                  <span
                    className={classes.mobileSelectionBadge}
                    style={{
                      background: "rgba(213, 180, 109, 0.14)",
                      borderColor: "rgba(213, 180, 109, 0.4)",
                      color: "#f0cf80",
                    }}
                  >
                    📍 {selectedSuggestionSpots[0].name}から接続
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                className={classes.mobileSelectionCloseBtn}
                onClick={onClearFocus}
                aria-label="候補の選択を閉じる"
              >
                ×
              </button>
            </div>
            <strong>{selectedSuggestion.targetName}</strong>
            <div className={classes.mobileSelectionReasonBox}>
              <span className={classes.mobileSelectionReasonTag}>💡 推薦理由:</span>
              <p>{selectedSuggestion.reason || selectedSuggestion.title}</p>
            </div>
          </div>
          <div className={classes.mobileSelectionActions}>
            <button
              type="button"
              className={classes.mobileSelectionPrimaryBtn}
              onClick={() => onSelectMobileTab("spot")}
            >
              📍 候補詳細・7項目を見る
            </button>
            <button
              type="button"
              className={classes.mobileSelectionSecondaryBtn}
              onClick={() => onSelectMobileTab("lens")}
            >
              🔍 レンズ図
            </button>
          </div>
        </>
      ) : selectedSpot ? (
        <>
          <div className={classes.mobileSelectionMeta}>
            <div className={classes.mobileSelectionHeader}>
              <span className={classes.mobileSelectionBadge}>
                {selectedSpot.region} · {selectedSpot.kind}
              </span>
              <button
                type="button"
                className={classes.mobileSelectionCloseBtn}
                onClick={onClearFocus}
                aria-label="地点の選択を閉じる"
              >
                ×
              </button>
            </div>
            <strong>{selectedSpot.name}</strong>
            <small>
              {selectedSpotClaims[0]?.statement ??
                `訪問記録 ${selectedSpotClaims.length}件 · 接続テーマ ${spotConnectionsCount}件`}
            </small>
          </div>
          <div className={classes.mobileSelectionActions}>
            <button
              type="button"
              className={classes.mobileSelectionPrimaryBtn}
              onClick={() => onSelectMobileTab("spot")}
            >
              📍 地点詳細・7項目を見る
            </button>
            <button
              type="button"
              className={classes.mobileSelectionSecondaryBtn}
              onClick={() => onSelectMobileTab("lens")}
            >
              {explorationMode === "stratum" ? "📜 地層断面" : "🔍 レンズ分析"}
            </button>
          </div>
        </>
      ) : selectedConnection ? (
        <>
          <div className={classes.mobileSelectionMeta}>
            <div className={classes.mobileSelectionHeader}>
              <span className={classes.mobileSelectionBadge} data-kind="connection">
                接続テーマ · {selectedConnection.eyebrow}
              </span>
              <button
                type="button"
                className={classes.mobileSelectionCloseBtn}
                onClick={onClearMapConnection}
                aria-label="選択中の接続を閉じる"
              >
                ×
              </button>
            </div>
            <strong>{selectedConnection.title}</strong>
            <small>{selectedConnection.summary}</small>
          </div>
          <div className={classes.mobileSelectionActions}>
            {connectedSpots[0] ? (
              <button
                type="button"
                className={classes.mobileSelectionPrimaryBtn}
                onClick={() => {
                  onSelectSpotWithCamera(connectedSpots[0].id);
                  onSelectMobileTab("spot");
                }}
              >
                📍 {connectedSpots[0].name}を見る
              </button>
            ) : (
              <button
                type="button"
                className={classes.mobileSelectionPrimaryBtn}
                onClick={onClearMapConnection}
              >
                × 選択を解除
              </button>
            )}
            <button
              type="button"
              className={classes.mobileSelectionSecondaryBtn}
              onClick={() =>
                companionActive ? onSelectMobileTab("lens") : onClearMapConnection()
              }
            >
              {companionActive ? "🔍 レンズ分析" : "× 閉じる"}
            </button>
          </div>
        </>
      ) : (() => {
        const activeAreaZone = areaZones.find((z) => z.isFocused);
        if (!activeAreaZone) {
          return (
            <p className={classes.mobileSelectionEmpty}>
              地図上のピンをタップすると、ここに地点の概要と詳細ボタンが表示されます。
            </p>
          );
        }
        const areaSpots = (activeAreaZone.visitedSpotIds ?? [])
          .map((id) => atlasSpots.find((s) => s.id === id))
          .filter((s): s is NonNullable<typeof s> => Boolean(s));
        const isExplored = activeAreaZone.visitedSpotCount > 0;
        return (
          <>
            <div className={classes.mobileSelectionMeta}>
              <div className={classes.mobileSelectionHeader}>
                <span className={classes.mobileSelectionBadge} data-kind="area">
                  {isExplored
                    ? `◎ 広域エリア · 半径${activeAreaZone.radiusKm}km · ${activeAreaZone.visitedSpotCount}地点踏査済`
                    : `◇ 広域エリア · 半径${activeAreaZone.radiusKm}km · 未踏査`}
                </span>
                <button
                  type="button"
                  className={classes.mobileSelectionCloseBtn}
                  onClick={onClearFocus}
                  aria-label="選択中の広域エリアを閉じる"
                >
                  ×
                </button>
              </div>
              <strong>{activeAreaZone.label}</strong>
              <small>
                {areaSpots.length > 0
                  ? `包含スポット: ${areaSpots.slice(0, 3).map((s) => s.name).join("・")}${areaSpots.length > 3 ? ` ほか${areaSpots.length - 3}件` : ""}`
                  : "この半径内に訪問済みスポットはまだありません。"}
              </small>
            </div>
            <div className={classes.mobileSelectionActions}>
              {areaSpots[0] ? (
                <button
                  type="button"
                  className={classes.mobileSelectionPrimaryBtn}
                  onClick={() => {
                    onSelectSpotWithCamera(areaSpots[0].id);
                    onSelectMobileTab("spot");
                  }}
                >
                  📍 {areaSpots[0].name}を見る
                </button>
              ) : (
                <button
                  type="button"
                  className={classes.mobileSelectionPrimaryBtn}
                  onClick={() => onSelectMobileTab("lens")}
                >
                  🔍 レンズ詳細を見る
                </button>
              )}
              <button
                type="button"
                className={classes.mobileSelectionSecondaryBtn}
                onClick={() => onSelectMobileTab("lens")}
              >
                🔍 レンズ分析
              </button>
            </div>
          </>
        );
      })()}
    </div>
  );
}

export function AtlasMobileLensLauncher({
  classes,
  availableLenses,
  onSelectStratumMode,
  onSelectRecognitionLens,
}: {
  classes: AtlasWorkspaceMobileClassNames;
  availableLenses: readonly RecognitionLensDefinition[];
  onSelectStratumMode: () => void;
  onSelectRecognitionLens: (lens: RecognitionLensDefinition) => void;
}) {
  return (
    <aside className={classes.mobileLensLauncher} aria-label="レンズ・地層モード選択">
      <div className={classes.mobileLensLauncherCard}>
        <span>MOBILE EXPLORATION · 視点を選択</span>
        <h2>知識レンズまたは時代地層を選択</h2>
        <p>
          現在は「全体俯瞰」モードです。テーマ別の関係図で見直すか、5層の垂直地層断面・聖地7項目で比較するかを選んでください。
        </p>
        <button
          type="button"
          className={classes.mobileLensLauncherStratumBtn}
          onClick={onSelectStratumMode}
        >
          <strong>📜 祭祀景観の地層断面 (STRATUM) を開く</strong>
          <small>L1〜L5の時代断面・表層動態4象限・主要聖域の7項目分解・地域6観点・史料A/B/C比較</small>
        </button>
        <div className={classes.mobileLensLauncherGrid}>
          {availableLenses
            .filter((l) => l.id !== "overview")
            .map((lens) => (
              <button
                key={lens.id}
                type="button"
                onClick={() => onSelectRecognitionLens(lens)}
              >
                🔍 {lens.label}レンズで見る
              </button>
            ))}
        </div>
      </div>
    </aside>
  );
}

export function AtlasMobileBottomNav({
  classes,
  activeMobileTab,
  displaySpotCount,
  explorationMode,
  selectedStrata,
  selectedLensLabel,
  activeMobileTargetName,
  onSelectMobileTab,
}: {
  classes: AtlasWorkspaceMobileClassNames;
  activeMobileTab: MobileTab;
  displaySpotCount: number;
  explorationMode: "lens" | "stratum";
  selectedStrata: readonly StratumLayer[];
  selectedLensLabel?: string;
  activeMobileTargetName: string;
  onSelectMobileTab: (tab: MobileTab) => void;
}) {
  return (
    <nav className={classes.mobileBottomNav} aria-label="スマホ表示切替ナビゲーション">
      <button
        type="button"
        data-active={activeMobileTab === "map" ? "true" : undefined}
        onClick={() => onSelectMobileTab("map")}
      >
        <span className={classes.mobileNavIcon}>🗺️</span>
        <strong>地図</strong>
        <small>{displaySpotCount}地点</small>
      </button>
      <button
        type="button"
        data-active={activeMobileTab === "lens" ? "true" : undefined}
        onClick={() => onSelectMobileTab("lens")}
      >
        <span className={classes.mobileNavIcon}>
          {explorationMode === "stratum" ? "📜" : "🔍"}
        </span>
        <strong>{explorationMode === "stratum" ? "地層・7項目" : "知識レンズ"}</strong>
        <small>
          {explorationMode === "stratum"
            ? selectedStrata.length === 5
              ? "全5層重畳"
              : selectedStrata.length === 1
                ? `第${selectedStrata[0]?.order}層`
                : `${selectedStrata.length}層重畳`
            : selectedLensLabel ?? "地層/レンズ"}
        </small>
      </button>
      <button
        type="button"
        data-active={activeMobileTab === "spot" ? "true" : undefined}
        onClick={() => onSelectMobileTab("spot")}
      >
        <span className={classes.mobileNavIcon}>📍</span>
        <strong>地点・根拠</strong>
        <small>{activeMobileTargetName}</small>
      </button>
    </nav>
  );
}
