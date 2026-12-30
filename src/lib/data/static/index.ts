/**
 * Static content adapter (S2-007, ADR-0006): builds `LiveSnapshot[]` from the seed documents in `src/content` at build time.
 * The Neon adapter (S6-006) returns the same `ContentSource`, so routes and renderers do not change.
 *
 * The result is computed once per process and never fetched at runtime. A seed that breaks a publish rule or the placeholder
 * guard throws, so the build fails instead of shipping unvalidated content.
 */
import { seedDocuments } from '../../../content';
import type { ContentSource, LiveSnapshot } from '../types';
import { buildSnapshots, SeedValidationError, type BuildResult } from './build';
import { brandFactViolations } from './placeholders';

export { buildSnapshots, SeedValidationError } from './build';
export type { BuildOptions, BuildResult } from './build';
export { brandFactViolations, BRAND_BINDINGS } from './placeholders';
export { catalogueIssues } from './rules';
export type { RuleIssue, RuleId } from './rules';

let cached: BuildResult | undefined;

/** Validate and build the seed once. Throws `SeedValidationError` on any publish-rule or placeholder violation. */
export function loadStaticContent(): BuildResult {
  if (cached) return cached;
  const violations = brandFactViolations(seedDocuments);
  if (violations.length > 0) {
    throw new SeedValidationError(violations.map((message) => ({ rule: 'SEED' as const, severity: 'error' as const, doc: 'brand-facts', message })));
  }
  cached = buildSnapshots(seedDocuments);
  return cached;
}

export const staticContentSource: ContentSource = {
  snapshots(): readonly LiveSnapshot[] {
    return loadStaticContent().snapshots;
  },
};
