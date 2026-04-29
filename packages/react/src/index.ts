// @wax-seal/react barrel export

// Components
export { SealBadge } from "./components/SealBadge.js";
export type { SealBadgeProps } from "./components/SealBadge.js";

export { StateMachineView } from "./components/StateMachineView.js";
export type { StateMachineViewProps } from "./components/StateMachineView.js";

export { DocumentCard } from "./components/DocumentCard.js";
export type { DocumentCardProps, DocumentData } from "./components/DocumentCard.js";

export { HistoryTimeline } from "./components/HistoryTimeline.js";
export type { HistoryTimelineProps } from "./components/HistoryTimeline.js";

export { SchemaViewer } from "./components/SchemaViewer.js";
export type { SchemaViewerProps } from "./components/SchemaViewer.js";

export { ThreatModelView } from "./components/ThreatModelView.js";
export type { ThreatModelViewProps } from "./components/ThreatModelView.js";

// Hooks
export { useSealMachine } from "./hooks/useSealMachine.js";
export type { UseSealMachineOptions, UseSealMachineReturn } from "./hooks/useSealMachine.js";

// Theme
export { stateColors, fonts, badgeSizes, aiLabels } from "./theme.js";
export type { BadgeSize } from "./theme.js";
