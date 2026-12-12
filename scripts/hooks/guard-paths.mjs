#!/usr/bin/env node
// PreToolUse hook (scoped per subagent via agent frontmatter).
// Usage: node scripts/hooks/guard-paths.mjs <agent-name>
// Blocks Edit/Write/NotebookEdit outside the agent's owned paths (exit 2 = block, reason on stderr).
// Limitation: shell commands can still write files; ownership of shell writes is enforced by
// agent instructions and by the orchestrator's diff review, not by this hook.

import path from 'node:path';

const POLICIES = {
  'product-planner': { allow: ['planning/'] },
  'motion-designer': { allow: ['design/motion/', 'design/prototypes/'] },
  'ui-ux-designer': { allow: ['design/ui/', 'design/design-system/', 'design/prototypes/'] },
  'creative-reviewer': { allow: ['evidence/reviews/', 'evidence/screenshots/'] },
  'qa-performance': { allow: ['tests/qa/', 'evidence/tests/', 'evidence/screenshots/', 'evidence/performance/'] },
  'fullstack-builder': {
    deny: [
      'planning/', 'design/', 'evidence/', '.claude/', '.studio/', 'tests/qa/',
      'scripts/lib/', 'scripts/hooks/', 'scripts/tests/', 'scripts/validate-studio.mjs', 'scripts/validate-gates.mjs',
      'docs/PRODUCT-REQUIREMENTS.md', 'docs/QUALITY-STANDARDS.md', 'docs/MOTION-STANDARDS.md', 'docs/ADMIN-REQUIREMENTS.md',
      'docs/ARCHITECTURE-PRINCIPLES.md', 'docs/AGENT-WORKFLOW.md', 'docs/HANDOFF-CONTRACTS.md',
      'docs/ACCEPTANCE-CRITERIA.md', 'docs/EVIDENCE-SCHEMA.md', 'CLAUDE.md',
    ],
  },
};

const role = process.argv[2];
const policy = POLICIES[role];
if (!policy) {
  process.stderr.write(`guard-paths: unknown agent "${role}"; refusing write. Fix the hook configuration.\n`);
  process.exit(2);
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let input;
  try { input = JSON.parse(raw || '{}'); } catch {
    process.stderr.write('guard-paths: could not parse hook input; refusing write.\n');
    process.exit(2);
  }
  const ti = input.tool_input || {};
  const target = ti.file_path || ti.notebook_path || ti.path;
  if (!target) process.exit(0); // not a path-bearing call

  const norm = (p) => p.replace(/\\/g, '/');
  // Resolve a relative target against the tool's cwd, but always judge it relative to the PROJECT ROOT.
  // (Judging against cwd let a session whose cwd was a subfolder, e.g. planning/, see "DECISIONS.md"
  // instead of "planning/DECISIONS.md" — wrongly blocking owners and wrongly allowing denied roles.)
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
  if (!root) {
    process.stderr.write('guard-paths: project root unknown; refusing write.\n');
    process.exit(2);
  }
  const abs = path.resolve(input.cwd || root, target);
  let rel = norm(path.relative(root, abs));
  if (rel === '' ) rel = '.';
  if (rel.startsWith('../') || rel === '..' || path.isAbsolute(rel)) rel = null;
  if (rel === null) {
    process.stderr.write(`Blocked: ${role} may not write outside the project (${target}).\n`);
    process.exit(2);
  }
  // Worktrees live under .claude/worktrees/<name>/ — judge the path inside the worktree.
  const wt = rel.match(/^\.claude\/worktrees\/[^/]+\/(.*)$/);
  if (wt) rel = wt[1];

  const cmp = process.platform === 'win32' ? (s) => s.toLowerCase() : (s) => s;
  const matches = (prefix) => cmp(rel) === cmp(prefix.replace(/\/$/, '')) || cmp(rel).startsWith(cmp(prefix));

  if (policy.allow && !policy.allow.some(matches)) {
    process.stderr.write(`Blocked: ${role} may only write to ${policy.allow.join(', ')}. "${rel}" belongs to another role. ` +
      'Return the request to the orchestrator instead of editing it.\n');
    process.exit(2);
  }
  if (policy.deny && policy.deny.some(matches)) {
    process.stderr.write(`Blocked: ${role} may not modify "${rel}" (owned by planning, design, review, QA or the orchestrator). ` +
      'Report the needed change to the orchestrator.\n');
    process.exit(2);
  }
  process.exit(0);
});
