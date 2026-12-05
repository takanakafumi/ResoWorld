import {
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "../../knowledge/stratigraphy-profiles";
import type { ReviewAtlasSpot } from "../types";
import {
  BASE_STRATA_DEFINITIONS,
  type SpotStratumDetailReport,
  type SpotStratumLayerDetail,
  type SpotStratumMembership,
  type StratumClaimEvidence,
  type StratumLayer,
  type StratumMatchBasis,
  type StratumResolutionContext,
} from "./model";
import {
  getSpotFieldObservationClaims,
  isSpotStratumEligible,
} from "./eligibility";
import {
  L1_FOLK_NATURE_REFERENCE_PATTERNS,
  L2_LATER_LEGEND_REFERENCE_PATTERNS,
  STRATUM_EVIDENCE_RULES,
  classifyAncientStateGroundingTier,
  classifyAnimismGroundingTier,
  isClaimEraAlignedWithStratum,
  isClaimEvidenceExemptOrNegated,
  isClaimExclusivelyAlignedToStratum,
  isNonPrehistoricSpotForL1Kind,
  isUmbrellaCrossSpotClaimForSpot,
} from "./rules";

function classifyLayerGroundingTier(
  stratumCode: "animism" | "ancient-state",
  matchedToken: string,
  evidenceQuote: string,
): "A_ARCHAEOLOGICAL" | "B_ANCIENT_TEXTUAL" {
  return stratumCode === "animism"
    ? classifyAnimismGroundingTier(matchedToken, evidenceQuote)
    : classifyAncientStateGroundingTier(matchedToken, evidenceQuote);
}

/**
 * L1（民俗・後世自然伝承）および L2（後世社伝・現行祭神名伝承）の
 * 層数カウント外・参考枠（重みC）を検出する。
 */
function detectTierCReferenceForStratum(
  stratumCode: "animism" | "ancient-state",
  spot: ReviewAtlasSpot,
  profile: ReturnType<typeof resolveSpotStratigraphyProfile>,
  context?: StratumResolutionContext,
  matchedBasis?: StratumMatchBasis,
): StratumMatchBasis | undefined {
  const patterns =
    stratumCode === "animism"
      ? L1_FOLK_NATURE_REFERENCE_PATTERNS
      : L2_LATER_LEGEND_REFERENCE_PATTERNS;

  if (context?.claimsById && spot.claimIds?.length) {
    for (const claimId of spot.claimIds) {
      const claim = context.claimsById.get(claimId);
      if (!claim || claim.temporalScope !== "historical_target") continue;
      if (isUmbrellaCrossSpotClaimForSpot(claim, spot)) continue;
      for (const pattern of patterns) {
        const match = claim.statement.match(pattern);
        if (match && !isClaimEvidenceExemptOrNegated(claim.statement, stratumCode, match[0])) {
          // 同一Claimから既にL1重みB（綾杉・鎌倉期神木記録等）が成立している場合、同文の「御神木/神木」を重複表示しない
          if (
            stratumCode === "animism" &&
            matchedBasis?.claimId === claim.id &&
            /^(?:御神木|神木)$/.test(match[0])
          ) {
            continue;
          }
          return {
            kind: "claim_observation",
            matchedToken: match[0],
            evidenceQuote: claim.statement,
            claimId: claim.id,
          };
        }
      }
    }
  }

  if (profile && isPrimarySiteForStratigraphy(spot, profile)) {
    const sections =
      stratumCode === "animism"
        ? [
            { statement: profile.archaeologyAndNaturalTarget.statement, sourceTitle: "考古・自然祭祀景観" },
            { statement: profile.claimedOrigin.statement, sourceTitle: "由緒・社伝" },
          ]
        : [
            { statement: profile.claimedOrigin.statement, sourceTitle: "由緒・社伝" },
            { statement: profile.oldestAttestedRecord.statement, sourceTitle: profile.oldestAttestedRecord.sourceTitle },
          ];
    for (const sec of sections) {
      for (const pattern of patterns) {
        const match = sec.statement.match(pattern);
        if (match && !isClaimEvidenceExemptOrNegated(sec.statement, stratumCode, match[0])) {
          return {
            kind: "historical_source",
            matchedToken: match[0],
            evidenceQuote: sec.statement,
            sourceTitle: sec.sourceTitle,
          };
        }
      }
    }
  }

  return undefined;
}

/**
 * スポットが特定の地層に合致するかを判定し、その根拠（理由・引用文・キーワード）と
 * 該当層に属する観察Claim一覧を構造化して返す
 */
export function detectSpotStratumMatch(
  spot: ReviewAtlasSpot,
  stratum: StratumLayer,
  context?: StratumResolutionContext,
): SpotStratumLayerDetail {
  const profile = resolveSpotStratigraphyProfile(spot);

  // 0. 地層適格性判定（現代ユーティリティ施設および、土地の歴史的連続性のない現代構想先行型施設は除外）
  if (!isSpotStratumEligible(spot, profile)) {
    return { layer: stratum, matched: false };
  }

  const rule = STRATUM_EVIDENCE_RULES[stratum.code];
  if (!rule) {
    return { layer: stratum, matched: false };
  }

  const layerClaims: StratumClaimEvidence[] = [];
  const seenClaimIds = new Set<string>();
  let basis: StratumMatchBasis | undefined;

  // 1. 旅行記の各Claim（歴史対象 historical_target のみを時代地層の一次根拠として評価）
  if (context?.claimsById && spot.claimIds?.length) {
    for (const claimId of spot.claimIds) {
      const claim = context.claimsById.get(claimId);
      if (!claim || claim.temporalScope !== "historical_target") continue;

      // ADR-0030 基準2: 複数地点を横断する広域まとめ Claim（synthesis / observation / hypothesis 問わず）が
      // 別地点（Place）を主語としている場合、周辺スポットへ他時代の語彙を汚染伝播させない
      if (isUmbrellaCrossSpotClaimForSpot(claim, spot)) {
        continue;
      }

      // 時代レンジ整合判定（Claimが語る時代が地層の時代区分と整合しているか）
      if (!isClaimEraAlignedWithStratum(claim, stratum.code)) {
        continue;
      }

      for (const pattern of rule.claimEvidencePatterns) {
        const stmtMatch = claim.statement.match(pattern);
        if (stmtMatch) {
          if (isClaimEvidenceExemptOrNegated(claim.statement, stratum.code, stmtMatch[0])) {
            continue;
          }
          const candidateBasis: StratumMatchBasis = {
            kind: "claim_observation",
            matchedToken: stmtMatch[0],
            evidenceQuote: claim.statement,
            claimId: claim.id,
          };
          if (!basis) {
            basis = candidateBasis;
          } else if (
            (stratum.code === "animism" || stratum.code === "ancient-state") &&
            classifyLayerGroundingTier(stratum.code, basis.matchedToken, basis.evidenceQuote) === "B_ANCIENT_TEXTUAL" &&
            classifyLayerGroundingTier(stratum.code, candidateBasis.matchedToken, candidateBasis.evidenceQuote) === "A_ARCHAEOLOGICAL"
          ) {
            basis = candidateBasis;
          }
          if (!seenClaimIds.has(claim.id)) {
            seenClaimIds.add(claim.id);
            layerClaims.push({
              claimId: claim.id,
              statement: claim.statement,
              historicalTimeLabel: claim.historicalTime?.label,
              matchedToken: stmtMatch[0],
            });
          }
          break;
        }
        if (claim.historicalTime?.label) {
          const timeMatch = claim.historicalTime.label.match(pattern);
          if (timeMatch) {
            if (isClaimEvidenceExemptOrNegated(claim.historicalTime.label, stratum.code, timeMatch[0])) {
              continue;
            }
            if (!basis) {
              basis = {
                kind: "claim_observation",
                matchedToken: timeMatch[0],
                evidenceQuote: `${claim.statement} (${claim.historicalTime.label})`,
                claimId: claim.id,
              };
            }
            if (!seenClaimIds.has(claim.id)) {
              seenClaimIds.add(claim.id);
              layerClaims.push({
                claimId: claim.id,
                statement: claim.statement,
                historicalTimeLabel: claim.historicalTime.label,
                matchedToken: timeMatch[0],
              });
            }
            break;
          }
        }
      }
    }
  }

  // 2. 聖地7項目プロファイル（二次根拠：由緒史料・考古景観記録）
  // 主座（一次判定対象：伊野天照皇大神宮、宇佐神宮、厳島神社等）のみが広域通史プロファイルを地層根拠として適用する。
  // 構成・衛星スポット（山田邑斎宮、審神者神社、六所宮跡、御許山・大元神社、大聖院等）は自身の物証（Claims, Kind, Tokens）のみで地層を評価する。
  // また、性格C（C_LATER_RECONSTITUTION：後世再構成）として定義されたプロファイルは、記述内の否定解説や比較言及によってL1〜L3（古代基底層）へ誤流入させない。
  if (!basis) {
    const isAncientStratum =
      stratum.code === "animism" ||
      stratum.code === "ancient-state" ||
      stratum.code === "ritsuryo";
    const allowProfileForStratum =
      !isAncientStratum || profile?.historicalNature !== "C_LATER_RECONSTITUTION";

    if (profile && isPrimarySiteForStratigraphy(spot, profile) && allowProfileForStratum) {
      const isAncientPrimaryStratum =
        stratum.code === "animism" || stratum.code === "ancient-state";
      const allowClaimedOrigin =
        !(isAncientPrimaryStratum && profile.claimedOrigin.sourceCategory === "C");

      const profileSections: Array<{ statement: string; sourceTitle?: string }> = [
        {
          statement: profile.oldestAttestedRecord.statement,
          sourceTitle: profile.oldestAttestedRecord.sourceTitle,
        },
        {
          statement: profile.archaeologyAndNaturalTarget.statement,
          sourceTitle: "考古・自然祭祀景観",
        },
        ...(allowClaimedOrigin
          ? [
              {
                statement: profile.claimedOrigin.statement,
                sourceTitle: "由緒・社伝",
              },
            ]
          : []),
        {
          statement: profile.summary,
          sourceTitle: "祭祀史要約",
        },
      ];

      if (profile.reorganizationHistory?.length) {
        for (const h of profile.reorganizationHistory) {
          profileSections.push({
            statement: `${h.era}: ${h.description}`,
            sourceTitle: "祭祀再編史",
          });
        }
      }

      for (const sec of profileSections) {
        for (const pattern of rule.claimEvidencePatterns) {
          const m = sec.statement.match(pattern);
          if (m) {
            if (isClaimEvidenceExemptOrNegated(sec.statement, stratum.code, m[0])) {
              continue;
            }
            basis = {
              kind: "historical_source",
              matchedToken: m[0],
              evidenceQuote: sec.statement,
              sourceTitle: sec.sourceTitle,
            };
            break;
          }
        }
        if (basis) break;
      }
    }
  }

  // 3. 遺構種別（kind）による構造判定
  if (!basis) {
    const matchesKind = rule.targetKinds.some(
      (tk) => spot.kind === tk || spot.kind.includes(tk),
    );
    if (matchesKind) {
      let kindValid = false;
      if (
        stratum.code === "animism" &&
        !isNonPrehistoricSpotForL1Kind(spot) &&
        (spot.kind.includes("磐座") ||
          spot.kind.includes("島嶼") ||
          spot.kind.includes("弥生") ||
          spot.kind.includes("縄文") ||
          spot.kind.includes("環濠") ||
          spot.kind.includes("貝塚") ||
          spot.kind === "遺跡・歴史公園" ||
          spot.kind === "遺跡")
      ) {
        kindValid = true;
      } else if (
        stratum.code === "ancient-state" &&
        (spot.kind.includes("古墳") ||
          spot.kind.includes("海人") ||
          spot.kind.includes("阿曇"))
      ) {
        kindValid = true;
      } else if (
        stratum.code === "syncretism" &&
        (spot.kind.includes("寺院") ||
          spot.kind.includes("霊場") ||
          spot.kind.includes("習合") ||
          spot.kind.includes("磨崖仏"))
      ) {
        kindValid = true;
      } else if (
        stratum.code === "modern-reconstruction" &&
        (spot.kind.includes("城跡") ||
          spot.kind.includes("旧宅") ||
          spot.kind.includes("私塾") ||
          spot.kind.includes("武家屋敷") ||
          spot.kind.includes("商家") ||
          spot.kind.includes("対外交易") ||
          spot.kind === "historic_harbor")
      ) {
        kindValid = true;
      }

      if (kindValid) {
        basis = {
          kind: "spot_kind",
          matchedToken: spot.kind,
          evidenceQuote: `遺構・施設種別「${spot.kind}」に合致`,
        };
      }
    }
  }

  // 4. スポット固有のトピック指定がある場合の判定
  if (!basis && context?.topicIdsBySpotId) {
    const spotTopics = context.topicIdsBySpotId.get(spot.id);
    if (spotTopics) {
      const matchedTopicId = stratum.associatedTopicIds.find((topicId) =>
        spotTopics.has(topicId),
      );
      if (matchedTopicId) {
        basis = {
          kind: "topic_link",
          matchedToken: matchedTopicId,
          evidenceQuote: `探索トピック「${matchedTopicId}」に関連`,
        };
      }
    }
  }

  // 5. 代表社・公知由緒の単体モックスポット等に対するフォールバック
  if (!basis) {
    const matchedKnownToken = rule.knownSpotTokens.find((token) =>
      spot.name === token || spot.name.startsWith(token),
    );
    if (matchedKnownToken) {
      basis = {
        kind: "known_tradition",
        matchedToken: matchedKnownToken,
        evidenceQuote: `${spot.name}の公知由緒・代表的祭祀景観`,
      };
    }
  }

  if (!basis) {
    const matchedArchetype = rule.archetypePatterns.find(
      (pattern) =>
        pattern.test(spot.name) || (spot.region && pattern.test(spot.region)),
    );
    if (matchedArchetype) {
      const token =
        spot.name.match(matchedArchetype)?.[0] ??
        spot.region?.match(matchedArchetype)?.[0] ??
        "";
      basis = {
        kind: "known_tradition",
        matchedToken: token,
        evidenceQuote: `名称・地域アーキタイプ（${token}）に合致`,
      };
    }
  }

  const tieredAncientCode: "animism" | "ancient-state" | undefined =
    stratum.code === "animism" || stratum.code === "ancient-state"
      ? stratum.code
      : undefined;
  const tierCReference = tieredAncientCode
    ? detectTierCReferenceForStratum(tieredAncientCode, spot, profile, context, basis)
    : undefined;

  if (!basis) {
    if (tierCReference && tieredAncientCode) {
      return {
        layer: stratum,
        matched: false,
        groundingTier:
          tieredAncientCode === "animism"
            ? "C_FOLK_NATURE_TRADITION"
            : "C_LATER_LEGEND_TRADITION",
        referenceBasis: tierCReference,
      };
    }
    return { layer: stratum, matched: false };
  }

  // 6. 成立が確定した層について、明示的な時代指定（historicalTime）がこの層に固有整合する歴史Claimも補足追加する
  if (context?.claimsById && spot.claimIds?.length) {
    for (const claimId of spot.claimIds) {
      if (seenClaimIds.has(claimId)) continue;
      const claim = context.claimsById.get(claimId);
      if (!claim || claim.temporalScope !== "historical_target") continue;
      if (isUmbrellaCrossSpotClaimForSpot(claim, spot)) continue;
      if (isClaimExclusivelyAlignedToStratum(claim, stratum.code)) {
        seenClaimIds.add(claim.id);
        layerClaims.push({
          claimId: claim.id,
          statement: claim.statement,
          historicalTimeLabel: claim.historicalTime?.label,
        });
      }
    }
  }

  const groundingTier = tieredAncientCode
    ? classifyLayerGroundingTier(tieredAncientCode, basis.matchedToken, basis.evidenceQuote)
    : undefined;

  return {
    layer: stratum,
    matched: true,
    basis,
    ...(groundingTier ? { groundingTier } : {}),
    ...(tierCReference ? { referenceBasis: tierCReference } : {}),
    ...(layerClaims.length > 0 ? { layerClaims } : {}),
  };
}

/**
 * スポットが特定の地層に合致するかを判定する（detectSpotStratumMatch の真偽値ラッパー）
 */
export function spotMatchesStratum(
  spot: ReviewAtlasSpot,
  stratum: StratumLayer,
  context?: StratumResolutionContext,
): boolean {
  return detectSpotStratumMatch(spot, stratum, context).matched;
}

export const CHRONOLOGICAL_STRATA: readonly StratumLayer[] =
  BASE_STRATA_DEFINITIONS.map((def) => {
    const layer: StratumLayer = {
      ...def,
      spotMatchers: (spot: ReviewAtlasSpot, context?: StratumResolutionContext) =>
        spotMatchesStratum(spot, layer, context),
    };
    return layer;
  });

export function filterSpotsByStratum(
  spots: readonly ReviewAtlasSpot[],
  stratum: StratumLayer,
  context?: StratumResolutionContext,
): ReviewAtlasSpot[] {
  return spots.filter((spot) => spotMatchesStratum(spot, stratum, context));
}

/**
 * 全スポットに対して、所属する時代地層（および重層数・判定根拠）を一括計算する
 */
export function getSpotStratumMemberships(
  spots: readonly ReviewAtlasSpot[],
  strata: readonly StratumLayer[] = CHRONOLOGICAL_STRATA,
  context?: StratumResolutionContext,
): Map<string, SpotStratumMembership> {
  const map = new Map<string, SpotStratumMembership>();
  for (const spot of spots) {
    const details = strata.map((stratum) =>
      detectSpotStratumMatch(spot, stratum, context),
    );
    const matched = details
      .filter((d) => d.matched)
      .map((d) => d.layer);

    map.set(spot.id, {
      spotId: spot.id,
      strata: matched,
      strataCount: matched.length,
      isMultiLayered: matched.length >= 2,
      details,
    });
  }
  return map;
}

/**
 * 単一スポットに対して、時代地層の柱状断面（L5表層からL1基底への5層詳細レポート）を生成する
 */
export function getSpotStratumDetailReport(
  spot: ReviewAtlasSpot,
  strata: readonly StratumLayer[] = CHRONOLOGICAL_STRATA,
  context?: StratumResolutionContext,
): SpotStratumDetailReport {
  const details = strata.map((stratum) =>
    detectSpotStratumMatch(spot, stratum, context),
  );
  const matchedLayers = details
    .filter((d) => d.matched)
    .map((d) => d.layer);
  const hasTierCReference = details.some((d) => Boolean(d.referenceBasis));

  return {
    spotId: spot.id,
    spotName: spot.name,
    // 地層柱状図の原則に従い、表層（L5 近代）から基底層（L1 先史）への降順でソート
    details: [...details].sort((a, b) => b.layer.order - a.layer.order),
    matchedCount: matchedLayers.length,
    matchedLayers,
    isMultiLayered: matchedLayers.length >= 2,
    hasTierCReference,
  };
}
