// PD-009 prebuild runner: tokens -> media:seed -> headers. A step whose script does not exist yet prints
// `SKIPPED <step> (<task id> not landed)`. A skip is never silent; S2-017 fails if any skip remains.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const STEPS = [
  { name: 'tokens', script: 'scripts/build-tokens.mjs', task: 'S2-003' },
  { name: 'media:seed', script: 'scripts/process-seed-media.mjs', task: 'S2-006' },
  { name: 'headers', script: 'scripts/build-headers.mjs', task: 'S2-008' },
];

export function runPrebuild({
  root = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  steps = STEPS,
  log = (line) => console.log(line),
  exec = (file) => spawnSync(process.execPath, [file], { cwd: root, stdio: 'inherit' }).status ?? 1,
} = {}) {
  const skipped = [];
  for (const step of steps) {
    const file = resolve(root, step.script);
    if (!existsSync(file)) {
      log(`SKIPPED ${step.name} (${step.task} not landed)`);
      skipped.push(step.name);
      continue;
    }
    log(`RUN ${step.name}`);
    const status = exec(file);
    if (status !== 0) return { ok: false, failed: step.name, skipped };
  }
  return { ok: true, skipped };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const result = runPrebuild();
  process.exit(result.ok ? 0 : 1);
}
