"use client";

import { memo } from "react";
import {
  CHRONOLOGICAL_STRATA,
  type StratumLayer,
  type StratumResolutionContext,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import localStyles from "./stratum-landscape-lens.module.css";

/**
 * 時代地層スタック（L5表層→L1基底の5層スライス一覧）
 */
export const StratumEraStack = memo(function StratumEraStack({
  spots,
  selectedStratumIds,
  selectedStrata,
  stratumContext,
  onToggleStratum,
  onSelectOnlyStratum,
  onSelectAllStrata,
}: {
  spots: readonly ReviewAtlasSpot[];
  selectedStratumIds: readonly string[];
  selectedStrata: readonly StratumLayer[];
  stratumContext?: StratumResolutionContext;
  onToggleStratum: (stratumId: string) => void;
  onSelectOnlyStratum: (stratumId: string) => void;
  onSelectAllStrata: () => void;
}) {
  const isAllSelected = selectedStrata.length === CHRONOLOGICAL_STRATA.length;
  const singleStratum = selectedStrata.length === 1 ? selectedStrata[0] : null;
  const stratigraphicStack = [...CHRONOLOGICAL_STRATA].reverse();

  return (
    <section className={localStyles.stratumColumnSection} aria-label="時代地層スタック">
      <div className={localStyles.stratumFilterToolbar}>
        <span className={localStyles.stratumFilterHint}>
          層をクリックでON/OFF重ね合わせ
        </span>
        <button
          type="button"
          className={localStyles.stratumResetAllBtn}
          data-active={isAllSelected ? "true" : undefined}
          onClick={onSelectAllStrata}
        >
          {isAllSelected ? "✓ 全5層 重畳表示中" : "🌐 全5層を重ねて表示"}
        </button>
      </div>

      <div className={localStyles.stratumDepthIndicator}>
        <span className={localStyles.stratumDepthIndicatorTop}>
          ▲ 歴史上層 · 近代・近世 (L5 · 直上に現在の地表面)
        </span>
        <span>深度目盛</span>
      </div>

      <div className={localStyles.stratumStack} role="group" aria-label="地層スライス一覧">
        {stratigraphicStack.map((stratum) => {
          const isActive = selectedStratumIds.includes(stratum.id);
          const isSolo = singleStratum?.id === stratum.id;
          const spotCount = spots.filter((spot) =>
            stratum.spotMatchers(spot, stratumContext),
          ).length;
          return (
            <div
              key={stratum.id}
              className={localStyles.stratumSlice}
              data-active={isActive ? "true" : undefined}
            >
              <div className={localStyles.stratumSliceHeader}>
                <button
                  type="button"
                  className={localStyles.stratumSliceToggleHeaderBtn}
                  aria-pressed={isActive}
                  onClick={() => onToggleStratum(stratum.id)}
                >
                  <span
                    className={localStyles.stratumSliceCheck}
                    data-checked={isActive ? "true" : undefined}
                  >
                    {isActive ? "✓" : ""}
                  </span>
                  <span className={localStyles.stratumSliceOrder}>L{stratum.order}</span>
                  <span className={localStyles.stratumSliceEra}>{stratum.eraName}</span>
                </button>
                <div className={localStyles.stratumSliceHeaderRight}>
                  <button
                    type="button"
                    className={localStyles.stratumSliceSoloBtn}
                    data-solo={isSolo ? "true" : undefined}
                    onClick={() => onSelectOnlyStratum(stratum.id)}
                    title={
                      isSolo
                        ? "全5層の重ね合わせ表示に戻す"
                        : `第${stratum.order}層（${stratum.title}）のみを単独で抽出表示する`
                    }
                  >
                    {isSolo ? "全層へ戻す" : "この層のみ"}
                  </button>
                  <span className={localStyles.stratumSliceSpotsCount}>
                    {spotCount}地点
                  </span>
                </div>
              </div>
              <button
                type="button"
                className={localStyles.stratumSliceBodyBtn}
                onClick={() => onToggleStratum(stratum.id)}
              >
                <div className={localStyles.stratumSliceTitle}>{stratum.title}</div>
                <div className={localStyles.stratumSliceSubtitle}>{stratum.subtitle}</div>
                {isActive && (
                  <div className={localStyles.stratumSliceActiveIndicator}>
                    {isSolo ? "◆ 単独露頭中 · 地図連動" : "◆ 重畳ON · 地図連動"}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className={localStyles.stratumDepthIndicator}>
        <span className={localStyles.stratumDepthIndicatorBottom}>
          ▼ 最深古層 · 原初基底 (Bedrock)
        </span>
        <span>先史・縄文弥生</span>
      </div>
    </section>
  );
});
