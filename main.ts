// Entry point: delegates to counter.js (plain JS) so the 2 KB scanner
// avoids the TypeScript type-stripping cost, which scales with .ts
// file size. Only this tiny shim goes through the stripper.
import "./counter.js";
