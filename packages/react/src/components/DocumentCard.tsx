// ============================================================
// WAX SEAL REACT — DocumentCard Component
// Document preview card with seal status badge and metadata tags
// ============================================================

import type { SealState } from "@wax-seal/types";
import { SEAL_STATES } from "@wax-seal/types";
import { SealBadge } from "./SealBadge.js";
import { aiLabels } from "../theme.js";

export interface DocumentData {
  id: number | string;
  title: string;
  issuer: string;
  issuerType: string;
  org: string;
  state: SealState;
  ai: string;
  trust: string;
  privilege: string;
}

export interface DocumentCardProps {
  /** Document data */
  doc: DocumentData;
  /** Whether this card is selected */
  isSelected?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Additional CSS class name */
  className?: string;
}

export function DocumentCard({ doc, isSelected = false, onClick, className }: DocumentCardProps) {
  const s = SEAL_STATES[doc.state];
  const aiLabel = aiLabels[doc.ai];

  return (
    <div
      onClick={onClick}
      className={`documentCard ${isSelected ? "documentCard--selected" : ""} ${className || ""}`}
      style={{
        borderColor: isSelected ? s.color : undefined,
        background: isSelected ? s.color + "0a" : undefined,
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick?.(); }}
    >
      <SealBadge state={doc.state} size="sm" pulse={doc.state === "BROKEN"} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="documentCard__title">{doc.title}</div>
        <div className="documentCard__subtitle">
          {doc.issuer} · {s.label}
        </div>
        <div className="documentCard__tags">
          <span
            className="documentCard__tag documentCard__tag--state"
            style={{ background: s.color + "22", color: s.color }}
          >
            {doc.trust}
          </span>
          <span className="documentCard__tag documentCard__tag--neutral">
            {doc.privilege}
          </span>
          {aiLabel && (
            <span className="documentCard__tag documentCard__tag--ai">
              {aiLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
