import type { z } from "zod";

import type { EntityType } from "@/domain/knowledge/schema";
import type { HistoricalNatureLabel } from "@/domain/knowledge/source-evaluation";
import type { LensEntityKindSchema, LensRelationFamilySchema } from "@/domain/lens-packs/schema";
import type { SpotEpistemicNature } from "@/domain/map/spot-presentation";

export type LensEntityKind = z.infer<typeof LensEntityKindSchema>;
export type LensRelationFamily = z.infer<typeof LensRelationFamilySchema>;

export type RelationFamilyCategory =
  | "lineage"
  | "conflict"
  | "alliance"
  | "enshrinement"
  | "governance"
  | "spatial"
  | "mentorship"
  | "patronage"
  | "context";

export type RelationFamilyPresentationDefault = {
  presentationFamily: RelationFamilyCategory;
  label: string;
  shortLabel: string;
  color: string;
  icon: string;
  strokeDasharray?: string;
};

/**
 * 体験空間 Claim.EntityType (PascalCase 9種) -> 知識空間 LensEntityKind (lowercase 9種) の明示クロスウォーク。
 * 新しい型が追加された場合、TypeScriptの網羅性チェックが更新を強制する。
 */
export const CLAIM_ENTITY_TYPE_TO_LENS_KIND: Readonly<
  Record<EntityType, { lensKind: LensEntityKind; exact: boolean; note: string }>
> = {
  Place: { lensKind: "place", exact: true, note: "物理地点・広域地域（完全1対1対応）" },
  Person: { lensKind: "person", exact: true, note: "歴史人物・個人（完全1対1対応）" },
  Group: { lensKind: "group", exact: true, note: "氏族・集団・勢力（完全1対1対応）" },
  Deity: { lensKind: "deity", exact: true, note: "神格・仏尊（完全1対1対応）" },
  Event: { lensKind: "event", exact: true, note: "歴史事件・祭礼・出来事（完全1対1対応）" },
  Concept: { lensKind: "concept", exact: true, note: "思想・制度・抽象概念（完全1対1対応）" },
  Period: {
    lensKind: "concept",
    exact: false,
    note: "Claim側の時代区分は、Pack側ではhistoricalTime/sourceTime軸またはconceptとして表現する",
  },
  Belief: {
    lensKind: "tradition",
    exact: false,
    note: "Claim側の信仰・伝承系は、Pack側ではtradition（信仰体系・社伝系譜）へ対応する",
  },
  Artifact: {
    lensKind: "concept",
    exact: false,
    note: "Claim側の遺物・文化財は、Pack側ではconceptまたはarchaeologyオーバーレイ側で構造化する",
  },
};

/**
 * 知識空間 LensEntityKind (lowercase 9種) -> 体験空間 Claim.EntityType (PascalCase 9種) の逆クロスウォーク。
 */
export const LENS_ENTITY_KIND_TO_CLAIM_TYPE: Readonly<
  Record<LensEntityKind, { claimEntityType: EntityType; exact: boolean; note: string }>
> = {
  place: { claimEntityType: "Place", exact: true, note: "物理地点・広域地域（完全1対1対応）" },
  person: { claimEntityType: "Person", exact: true, note: "歴史人物・個人（完全1対1対応）" },
  group: { claimEntityType: "Group", exact: true, note: "氏族・集団・勢力（完全1対1対応）" },
  deity: { claimEntityType: "Deity", exact: true, note: "神格・仏尊（完全1対1対応）" },
  event: { claimEntityType: "Event", exact: true, note: "歴史事件・祭礼・出来事（完全1対1対応）" },
  concept: { claimEntityType: "Concept", exact: true, note: "思想・制度・抽象概念（完全1対1対応）" },
  polity: {
    claimEntityType: "Group",
    exact: false,
    note: "Pack側の王権・クニ・藩などの政体単位は、Claim側ではGroupまたはPlaceへ射影される",
  },
  tradition: {
    claimEntityType: "Belief",
    exact: false,
    note: "Pack側の信仰体系・伝承群は、Claim側ではBeliefへ対応する",
  },
  text: {
    claimEntityType: "Concept",
    exact: false,
    note: "Pack側の古典籍・史料ノードは、Claim側ではSource参照またはConceptとして表現される",
  },
};

/**
 * 祭祀史プロファイル HistoricalNatureLabel (A/B/C/U) -> 地図表示 SpotEpistemicNature の明示クロスウォーク。
 */
export const HISTORICAL_NATURE_TO_SPOT_EPISTEMIC_NATURE: Readonly<
  Record<HistoricalNatureLabel, readonly SpotEpistemicNature[]>
> = {
  A_BEDROCK_CONTINUITY: ["ancient_continuity"],
  B_BEDROCK_CANDIDATE: ["probable_ancient"],
  C_LATER_RECONSTITUTION: ["later_reconstitution", "modern_religious"],
  U_UNDETERMINED: ["unclassified"],
};

/**
 * LensRelationFamily (13種) -> RelationPresentation の全射デフォルト辞書（SSOT）。
 * relation-presentation.ts が直接参照することで、未定義Familyによる生英語snake_caseフォールバックを構造的に防ぐ。
 */
export const LENS_RELATION_FAMILY_TO_PRESENTATION: Readonly<
  Record<LensRelationFamily, RelationFamilyPresentationDefault>
> = {
  genealogy: {
    presentationFamily: "lineage",
    label: "神統・系譜",
    shortLabel: "系譜",
    color: "#fbbf24",
    icon: "👑",
  },
  succession: {
    presentationFamily: "lineage",
    label: "継承・皇統",
    shortLabel: "継承",
    color: "#fbbf24",
    icon: "👑",
  },
  route: {
    presentationFamily: "spatial",
    label: "経路・航路接続",
    shortLabel: "経路",
    color: "#67e8f9",
    icon: "⛵",
  },
  identification: {
    presentationFamily: "context",
    label: "比定・同一視",
    shortLabel: "比定",
    color: "#93c5fd",
    strokeDasharray: "4 3",
    icon: "🧭",
  },
  "textual-attestation": {
    presentationFamily: "context",
    label: "文献記載・典拠",
    shortLabel: "典拠",
    color: "#cbd5e1",
    icon: "📜",
  },
  "historical-context": {
    presentationFamily: "governance",
    label: "歴史的文脈・制度",
    shortLabel: "歴史文脈",
    color: "#a78bfa",
    icon: "🏛️",
  },
  influence: {
    presentationFamily: "mentorship",
    label: "影響・波及",
    shortLabel: "影響",
    color: "#f59e0b",
    icon: "💡",
  },
  syncretism: {
    presentationFamily: "enshrinement",
    label: "神仏習合・重層",
    shortLabel: "習合",
    color: "#c084fc",
    icon: "🪷",
  },
  classification: {
    presentationFamily: "context",
    label: "類型・分類",
    shortLabel: "分類",
    color: "#94a3b8",
    icon: "🏷️",
  },
  "conceptual-comparison": {
    presentationFamily: "context",
    label: "構造対比・比較",
    shortLabel: "対比",
    color: "#f472b6",
    strokeDasharray: "4 3",
    icon: "⚖️",
  },
  ritual: {
    presentationFamily: "enshrinement",
    label: "祭祀・儀礼",
    shortLabel: "祭祀",
    color: "#c084fc",
    icon: "⛩️",
  },
  enshrinement: {
    presentationFamily: "enshrinement",
    label: "奉斎・鎮座",
    shortLabel: "奉斎",
    color: "#c084fc",
    icon: "⛩️",
  },
  association: {
    presentationFamily: "spatial",
    label: "連関・ゆかり",
    shortLabel: "関連",
    color: "#67e8f9",
    icon: "🔗",
  },
};
