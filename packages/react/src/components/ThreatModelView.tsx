// ============================================================
// WAX SEAL REACT — ThreatModelView Component
// Displays threat cards with severity indicators
// ============================================================

import type { ThreatDefinition } from "@wax-seal/types";

export interface ThreatModelViewProps {
  /** Array of threat definitions to display */
  threats: ThreatDefinition[];
  /** Additional CSS class name */
  className?: string;
}

/** Default threats if none provided (from the spec) */
const DEFAULT_THREATS: Array<{ name: string; mitigation: string }> = [
  { name: "Phishing impersonation", mitigation: "Visible identity + provenance layers make unsigned messages conspicuously bare" },
  { name: "Silent document tampering", mitigation: "Seal-break event is logged and visually surfaced to all downstream recipients" },
  { name: "AI content laundering", mitigation: "AI involvement field tracks generation/review provenance through the chain" },
  { name: "Approval forgery", mitigation: "Counter-signature chain with cryptographic binding prevents retroactive insertion" },
  { name: "Export decay", mitigation: "Seal envelope travels with content; broken rendering = broken seal = visible distrust" },
];

export function ThreatModelView({ threats, className }: ThreatModelViewProps) {
  const displayThreats = threats.length > 0 ? threats : DEFAULT_THREATS;

  return (
    <div className={`threatModelView ${className || ""}`}>
      {displayThreats.map((t, i) => (
        <div key={i} className="threatCard">
          <div className="threatCard__name">⚑ {t.name}</div>
          <div className="threatCard__mitigation">{t.mitigation}</div>
        </div>
      ))}
    </div>
  );
}
