// ============================================================
// WAX SEAL REACT — HistoryTimeline Component
// Vertical chain-of-custody timeline
// ============================================================

import type { SealHistoryEntry } from "@wax-seal/types";
import { SEAL_STATES } from "@wax-seal/types";

export interface HistoryTimelineProps {
  /** Ordered history entries */
  history: SealHistoryEntry[];
  /** Additional CSS class name */
  className?: string;
}

export function HistoryTimeline({ history, className }: HistoryTimelineProps) {
  return (
    <div className={`historyTimeline ${className || ""}`}>
      {history.map((entry, i) => {
        const s = SEAL_STATES[entry.state];
        const isLast = i === history.length - 1;
        return (
          <div key={i} className="historyTimeline__entry">
            <div className="historyTimeline__track">
              <div
                className={`historyTimeline__dot ${isLast ? "historyTimeline__dot--active" : ""}`}
                style={{
                  background: s.color,
                  borderColor: isLast ? s.color : undefined,
                  boxShadow: isLast ? `0 0 8px ${s.color}66` : undefined,
                }}
              />
              {!isLast && <div className="historyTimeline__line" />}
            </div>
            <div
              className="historyTimeline__content"
              style={{ paddingBottom: isLast ? 0 : 16 }}
            >
              <div className="historyTimeline__label" style={{ color: s.color }}>
                {s.label}
              </div>
              <div className="historyTimeline__meta">
                {entry.actor} ·{" "}
                {new Date(entry.time).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              {entry.reason && (
                <div className="historyTimeline__meta" style={{ marginTop: 2 }}>
                  Reason: {entry.reason}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
