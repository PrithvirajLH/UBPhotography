// Builds a ubstudio.qa/v1 record from a JSON case file. Enforces summary == cases, verdict rules, and label conventions.
// Usage: node tests/qa/make-record.mjs <cases.json> [--out evidence/tests/QA-<task>-<nn>.json]
// cases.json: { id, task_id, artifact_version, environment, cases[], performance, defects[], report }
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './lib/common.mjs';
const src = path.resolve(process.argv[2]); const o = JSON.parse(fs.readFileSync(src, 'utf8'));
const oi = process.argv.indexOf('--out'); const out = path.resolve(ROOT, oi > 0 ? process.argv[oi + 1] : `evidence/tests/${o.id}.json`);
if (fs.existsSync(out)) throw new Error(`Refusing to overwrite existing record ${out}; increment nn.`);
const n = (s) => o.cases.filter((c) => c.status === s).length;
const summary = { total: o.cases.length, passed: n('pass'), failed: n('fail'), blocked: n('blocked') };
if (summary.passed + summary.failed + summary.blocked !== summary.total) throw new Error('Unknown case status');
const open = (o.defects ?? []).some((d) => ['critical', 'high'].includes(d.severity) && d.status !== 'resolved');
const verdict = summary.failed ? 'FAIL' : summary.blocked ? 'BLOCKED' : open ? 'FAIL' : 'PASS';
if (!['emulation', 'desktop', 'physical'].includes(o.environment?.kind)) throw new Error('environment.kind must be emulation|desktop|physical');
const rec = { schema: 'ubstudio.qa/v1', id: o.id, type: 'qa_report', task_id: o.task_id, artifact_version: o.artifact_version,
  tester: 'qa-performance', tested_at: new Date().toISOString(), environment: o.environment, summary, cases: o.cases,
  performance: o.performance ?? { lab: null, field: null, fps: null }, defects: o.defects ?? [], verdict, report: o.report };
if (rec.performance.field === undefined) rec.performance.field = null;
fs.writeFileSync(out, JSON.stringify(rec, null, 2) + '\n'); console.log(`wrote ${path.relative(ROOT, out)} verdict=${verdict}`, summary);
