// ============================================================
// WAX SEAL REACT — StateMachineView Component
// Interactive SVG state diagram
// ============================================================

import type { SealState } from "@wax-seal/types";
import { SEAL_STATES, SEAL_TRANSITIONS } from "@wax-seal/types";

export interface StateMachineViewProps {
  /** Currently active state */
  activeState: SealState;
  /** Callback when user clicks a state node */
  onSelectState: (state: SealState) => void;
  /** Additional CSS class name */
  className?: string;
}

const positions: Record<SealState, { x: number; y: number }> = {
  DRAFT: { x: 80, y: 50 },
  SEALED_INT: { x: 250, y: 50 },
  SEALED_EXT: { x: 420, y: 50 },
  COUNTERSIGNED: { x: 420, y: 170 },
  BROKEN: { x: 250, y: 170 },
  RESEALED: { x: 80, y: 170 },
  INVALIDATED: { x: 250, y: 270 },
};

export function StateMachineView({ activeState, onSelectState, className }: StateMachineViewProps) {
  const arrows: Array<{
    from: SealState;
    to: SealState;
    x1: number; y1: number;
    x2: number; y2: number;
  }> = [];

  for (const [from, tos] of Object.entries(SEAL_TRANSITIONS)) {
    for (const to of tos) {
      const f = positions[from as SealState];
      const t = positions[to];
      arrows.push({ from: from as SealState, to, x1: f.x, y1: f.y, x2: t.x, y2: t.y });
    }
  }

  return (
    <div className={`stateMachineView ${className || ""}`}>
      <svg viewBox="0 0 520 320" className="stateMachineView__svg">
        <defs>
          <marker id="ws-arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--ws-text-tertiary, #999)" />
          </marker>
        </defs>

        {arrows.map((a, i) => {
          const dx = a.x2 - a.x1;
          const dy = a.y2 - a.y1;
          const len = Math.sqrt(dx * dx + dy * dy);
          const nx = dx / len;
          const ny = dy / len;
          const r = 28;
          return (
            <line
              key={i}
              x1={a.x1 + nx * r} y1={a.y1 + ny * r}
              x2={a.x2 - nx * r} y2={a.y2 - ny * r}
              stroke="var(--ws-text-tertiary, #666)"
              strokeWidth={1}
              markerEnd="url(#ws-arrowhead)"
              opacity={activeState === a.from ? 0.9 : 0.25}
            />
          );
        })}

        {(Object.entries(positions) as [SealState, { x: number; y: number }][]).map(([key, pos]) => {
          const s = SEAL_STATES[key];
          const isActive = activeState === key;
          const isTarget = SEAL_TRANSITIONS[activeState]?.includes(key) ?? false;
          return (
            <g
              key={key}
              onClick={() => onSelectState(key)}
              className="stateMachineView__node"
            >
              <circle
                cx={pos.x} cy={pos.y} r={26}
                fill={isActive ? s.color + "33" : isTarget ? s.color + "18" : "var(--ws-bg-secondary, #1a1a1a)"}
                stroke={s.color}
                strokeWidth={isActive ? 2.5 : isTarget ? 2 : 1}
                opacity={isActive || isTarget ? 1 : 0.5}
              />
              <text
                x={pos.x} y={pos.y + 1}
                textAnchor="middle" dominantBaseline="central"
                fill={s.color}
                fontSize={16}
                fontWeight={700}
                opacity={isActive || isTarget ? 1 : 0.5}
              >
                {s.icon}
              </text>
              <text
                x={pos.x} y={pos.y + 40}
                textAnchor="middle"
                fill="var(--ws-text-secondary, #aaa)"
                fontSize={9}
                className="stateMachineView__label"
                opacity={isActive ? 1 : 0.5}
              >
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
