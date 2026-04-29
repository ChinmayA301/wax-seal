// @wax-seal/security barrel export
export { THREATS, getThreatById, getThreatsByCategory, getThreatsBySeverity } from "./threats.js";
export { TEST_VECTORS, getVectorsForThreat, getAttackVectors, getDefenseVectors } from "./test-vectors.js";
export { validateEnvelope, validateDocument, validateChain, detectTampering } from "./validators.js";
export type { ValidationResult } from "./validators.js";
