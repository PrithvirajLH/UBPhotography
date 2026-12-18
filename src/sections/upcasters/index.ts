/**
 * Upcaster harness (content model 4.1, R-039, RN-06).
 *
 * Stored section instances written at an older `version` are upcast on read, one version step at a time, and only then
 * validated. Saving always writes the current version. The harness never maps unknown values: steps are explicit
 * functions declared on the definition, and a missing step or a version from the future is an error.
 */
import type { AnySectionDefinition } from '../definitions/define';

export class UpcastError extends Error {
  readonly code: 'not_an_object' | 'unknown_type' | 'bad_version' | 'future_version' | 'missing_upcaster';
  constructor(code: UpcastError['code'], message: string) {
    super(message);
    this.name = 'UpcastError';
    this.code = code;
  }
}

export type DefinitionLookup = (type: string) => AnySectionDefinition | undefined;

/**
 * Upcast one stored section instance to the current version of its definition. Does not validate content: call the
 * instance schema afterwards (see `parseSection` in `src/sections/index.ts`).
 */
export function upcastSection(raw: unknown, lookup: DefinitionLookup): Record<string, unknown> {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new UpcastError('not_an_object', 'A section must be an object');
  const type = (raw as Record<string, unknown>).type;
  const def = typeof type === 'string' ? lookup(type) : undefined;
  if (!def) throw new UpcastError('unknown_type', `Unknown section type: ${String(type)}`);
  let current = structuredClone(raw) as Record<string, unknown>;
  const stored = current.version;
  if (typeof stored !== 'number' || !Number.isInteger(stored) || stored < 1) {
    throw new UpcastError('bad_version', `${def.type}: version must be an integer >= 1`);
  }
  if (stored > def.version) {
    throw new UpcastError('future_version', `${def.type}: stored version ${stored} is newer than registry version ${def.version}`);
  }
  for (let v = stored; v < def.version; v += 1) {
    const step = def.upcasters[v];
    if (!step) throw new UpcastError('missing_upcaster', `${def.type}: no upcaster from version ${v} to ${v + 1}`);
    current = step(current);
    if (current.version !== v + 1) {
      throw new UpcastError('bad_version', `${def.type}: upcaster ${v} -> ${v + 1} must set version to ${v + 1}`);
    }
  }
  return current;
}

export { upcastVocabularyV1ToV2 } from './vocabulary';
