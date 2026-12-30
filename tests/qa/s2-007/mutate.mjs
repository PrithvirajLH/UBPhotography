// QA mutation driver for S2-007. Run from the ROOT OF A CLEAN WORKTREE (never the main tree):
//   node <path>/mutate.mjs <out-dir>
// Each mutation edits (or creates) a file, runs the named vitest files (expected to FAIL), records the exit code and the
// failing test names, then restores the tree with `git checkout -- <file>` / deleting the created file.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const outDir = process.argv[2];
if (!outDir) throw new Error('usage: mutate.mjs <out-dir>');
mkdirSync(outDir, { recursive: true });
const seedTests = ['tests/unit/seed'];
const mediaTests = ['tests/unit/media'];

/** { id, requires, file, from, to, create (content for a new file), tests } */
const MUTATIONS = [
  { id: 'M01-blank-alt', requires: 'blank an alt', file: 'src/content/media.ts', from: 'alt_text: image.alt,', to: "alt_text: '',", tests: seedTests },
  { id: 'M02-duplicate-catalogue-no', requires: 'duplicate a catalogue_no', file: 'src/content/projects.ts', from: 'catalogue_no: p.no,', to: 'catalogue_no: p.no === 6 ? 5 : p.no,', tests: seedTests },
  { id: 'M03-real-phone-site-ts', requires: 'real phone in site.ts', file: 'src/content/site.ts', from: 'whatsapp: PLACEHOLDER_WHATSAPP,', to: "whatsapp: '+919876543210',", tests: seedTests },
  { id: 'M04-add-client-label', requires: 'add a client_label', file: 'src/content/projects.ts', from: "      title: p.title,\n", to: "      title: p.title,\n      client_label: 'Acme Weddings',\n", tests: seedTests },
  { id: 'M05-unhide-testimonials', requires: 'un-hide testimonials', file: 'src/content/pages.ts', from: "{ heading: 'From the visitors’ book', items: [] }, { hidden: true }),\n    contactCta('home')", to: "{ heading: 'From the visitors’ book', items: [] }, { hidden: false }),\n    contactCta('home')", tests: seedTests },
  { id: 'M06a-sections-imports-content', requires: 'import src/content from src/sections', create: ['src/sections/qa-mut.ts', "import { seedDocuments } from '../content';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'M06b-components-imports-content', requires: 'import src/content from src/components', create: ['src/components/qa-mut.ts', "import { seedDocuments } from '../content';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'M06c-layouts-transitive-via-lib', requires: 'transitive: layouts -> lib helper -> src/content', create: ['src/layouts/qa-mut.ts', "import { helper } from '../lib/qa-helper';\nexport const x = helper;\n"], create2: ['src/lib/qa-helper.ts', "import { seedDocuments } from '../content';\nexport const helper = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'M06d-sections-imports-adapter', requires: 'renderer imports the static adapter', create: ['src/sections/qa-mut.ts', "import { loadStaticContent } from '../lib/data/static';\nexport const leak = loadStaticContent;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'M07-brand-fact-real-no-approval', requires: 'brand fact B13 non-placeholder', file: 'src/content/brand-facts.ts', from: 'placeholder(13, ', to: "((n, label) => ({ id: `B${n}`, label, value: 'a@real.in', is_placeholder: false }) as BrandFact)(13, ", tests: seedTests },
  { id: 'M08-catalogue-swap', requires: 'reassign existing numbers', file: 'src/content/projects.ts', from: "gallery: ['handsHeld', 'mehndiPlate'], no: 1 }", to: "gallery: ['handsHeld', 'mehndiPlate'], no: 2 }", tests: seedTests },
  { id: 'M09-pd011-duplicate-media', requires: 'featured.work repeats a signature photograph', file: 'src/content/pages.ts', from: 'project_ids: [projectIds.pots, projectIds.water, projectIds.dunes]', to: 'project_ids: [projectIds.hands, projectIds.water, projectIds.dunes]', tests: seedTests },
  { id: 'M10-watermark-on', requires: 'UD-004 watermark on', file: 'src/content/site.ts', from: 'watermark: { enabled: false,', to: 'watermark: { enabled: true,', tests: seedTests },
  { id: 'M11-draft-gets-number', requires: 'never-published project given catalogue_no', file: 'src/content/projects.ts', from: "    status: 'draft_only',\n    doc: {", to: "    status: 'draft_only',\n    catalogue_no: 7,\n    doc: {", tests: seedTests },
  { id: 'M12-dangling-chapter', requires: 'PR-17 dangling chapter_id', file: 'src/content/projects.ts', from: "first ? { chapter_id: first.id } : {},", to: "first ? { chapter_id: '00000000-0000-4000-8000-00000000dead' } : {},", tests: seedTests },
  { id: 'M13-javascript-link', requires: 'PD-017 JAVASCRIPT: link in seed rich text', file: 'src/content/pages.ts', from: "bio: [para(PLACEHOLDER_TEXT)],", to: "bio: [{ t: 'p', c: [{ t: 'link', href: 'JAVASCRIPT:alert(1)', c: [{ t: 'text', v: 'x' }] }] }],", tests: seedTests },
  { id: 'M14-uppercase-email', requires: 'PD-023 non-canonical email', file: 'src/content/brand-facts.ts', from: "'placeholder@example.invalid'", to: "'placeholder@EXAMPLE.invalid'", tests: seedTests },
  // Boundary-checker bypass attempts (expected to be CAUGHT; a pass here means the import-graph test has a hole).
  { id: 'B01-trailing-slash-specifier', requires: 'renderer imports "../content/" (trailing slash)', create: ['src/sections/qa-mut.ts', "import { seedDocuments } from '../content/';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'B02-import-meta-glob', requires: 'renderer reads src/content through import.meta.glob', create: ['src/sections/qa-mut.ts', "export const leak = import.meta.glob('../content/*.ts', { eager: true });\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'B03-astro-frontmatter', requires: '.astro component imports src/content in frontmatter', create: ['src/components/QaMut.astro', "---\nimport { seedDocuments } from '../content';\nconst x = seedDocuments;\n---\n<p>{x.site.status}</p>\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'B04-require-call', requires: 'renderer uses require() on src/content', create: ['src/sections/qa-mut.ts', "declare const require: (s: string) => unknown;\nexport const leak = require('../content/index');\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'B05-motion-dir', requires: 'src/motion imports src/content', create: ['src/motion/qa-mut.ts', "import { seedDocuments } from '../content';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'B06-unlisted-renderer-dir', requires: 'a NEW src/ui/ dir (not in the renderer list) imports src/content via a src/lib helper chain to the adapter', create: ['src/ui/qa-mut.ts', "import { loadStaticContent } from '../lib/data/static';\nexport const leak = loadStaticContent;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  // Attempt-2 probes (group C). Ids ending -LIMIT are non-static forms: not being caught = documented limitation.
  { id: 'C01-brace-glob', requires: "import.meta.glob('../{content,x}/*.ts') brace pattern", create: ["src/sections/qa-mut.ts", "export const leak = import.meta.glob('../{content,x}/*.ts', { eager: true });\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C02-dynamic-import-template-literal', requires: "dynamic import with template literal, no expressions", create: ["src/sections/qa-mut.ts", "export const leak = await import(`../content/index`);\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C03-export-star-trailing-slash', requires: "export * from '../content/'", create: ["src/layouts/qa-mut.ts", "export * from '../content/';\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C04-astro-in-new-widgets-dir', requires: ".astro under new src/widgets/ importing ../content", create: ["src/widgets/QaMut.astro", "---\nimport { seedDocuments } from '../content';\nconst x = seedDocuments;\n---\n<p>{x.site.status}</p>\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C05-cjs-require', requires: ".cjs file requiring ../content/index", create: ["src/lib/qa-mut.cjs", "module.exports = require('../content/index');\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C06-cjs-transitive-extensionless', requires: "ts renderer imports ./qa-helper (a .cjs, no extension) which requires ../content", create: ["src/sections/qa-mut.ts", "import helper from './qa-helper';\nexport const x = helper;\n"], create2: ['src/sections/qa-helper.cjs', "module.exports = require('../content/index');\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C07-root-relative-specifier', requires: "import from '/src/content/index.ts' (Vite root-relative)", create: ["src/sections/qa-mut.ts", "import { seedDocuments } from '/src/content/index.ts';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C08-mts-renderer', requires: "a .mts renderer imports ../content", create: ["src/sections/qa-mut.mts", "import { seedDocuments } from '../content/index.ts';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C09-regex-literal-comment-opener', requires: "regex literal containing /* hides a following import from the comment stripper", create: ["src/sections/qa-mut.ts", "export const re = /\\/*/;\nimport { seedDocuments } from '../content';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C10-computed-dynamic-import-LIMIT', requires: "dynamic import with computed specifier", create: ["src/sections/qa-mut.ts", "const p = ['..', 'content', 'index'].join('/');\nexport const leak = await import(/* @vite-ignore */ p);\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C11-template-with-expression-LIMIT', requires: "dynamic import template literal WITH expression", create: ["src/sections/qa-mut.ts", "const n = 'index';\nexport const leak = await import(`../content/${n}`);\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C12-glob-brace-adapter', requires: "import.meta.glob('../lib/{data,x}/static/*.ts') toward the adapter", create: ["src/sections/qa-mut.ts", "export const leak = import.meta.glob('../lib/{data,x}/static/*.ts');\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C13-jsx-renderer', requires: "a .jsx renderer imports ../content", create: ["src/sections/qa-mut.jsx", "import { seedDocuments } from '../content/index.ts';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C14-multiline-import', requires: "multi-line named import from ../content", create: ["src/sections/qa-mut.ts", "import {\n  seedDocuments,\n  type Foo as Bar,\n} from\n  '../content';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'C15-comment-lookalike-string', requires: "string containing // before a real import on same line", create: ["src/sections/qa-mut.ts", "export const u = 'http://x'; import { seedDocuments } from '../content';\nexport const leak = seedDocuments;\n"], tests: ['tests/unit/seed/boundary.test.ts'] },
  { id: 'M15-extra-demo-media-no-alt-in-manifest', requires: 'OD-008: shrink a new rendition budget (rings 828 AVIF inflated in manifest bytes)', file: 'src/lib/media/seed-manifest.json', from: '"bytes": 12647', to: '"bytes": 12648', tests: mediaTests },
  { id: 'M16-licence-not-cc0', requires: 'OD-008: a seed image loses CC0', file: 'src/content/media.ts', from: ".replace(/ \\(Public Domain Dedication\\)$/, '')", to: ".replace(/CC0 1.0 Universal.*$/, 'All rights reserved')", tests: seedTests },
];

const only = process.argv[3];
const results = [];
for (const m of MUTATIONS.filter((x) => !only || x.id.startsWith(only))) {
  const touched = [];
  const created = [];
  let applied = true;
  if (m.file) {
    const src = readFileSync(m.file, 'utf8');
    if (!src.includes(m.from)) {
      applied = false;
    } else {
      writeFileSync(m.file, src.replace(m.from, m.to));
      touched.push(m.file);
    }
  }
  for (const c of [m.create, m.create2].filter(Boolean)) {
    mkdirSync(dirname(c[0]), { recursive: true });
    writeFileSync(c[0], c[1]);
    created.push(c[0]);
  }
  let exit = null;
  let failing = [];
  let summary = '';
  if (applied) {
    const r = spawnSync('npx', ['vitest', 'run', ...m.tests, '--reporter=verbose'], { encoding: 'utf8', shell: true, maxBuffer: 64 * 1024 * 1024 });
    exit = r.status;
    const text = `${r.stdout}\n${r.stderr}`;
    writeFileSync(join(outDir, `${m.id}.log.txt`), text);
    failing = [...new Set(text.split(/\r?\n/).filter((l) => /^\s*(FAIL|×)\s/.test(l) || /^ FAIL /.test(l)).map((l) => l.trim().replace(/\s+\d+ms$/, '')))].slice(0, 12);
    summary = (text.match(/^\s*Tests\s.*$/m) ?? [''])[0].trim();
  }
  for (const f of touched) spawnSync('git', ['checkout', '--', f], { shell: true });
  for (const f of created) if (existsSync(f)) rmSync(f);
  const clean = spawnSync('git', ['status', '--porcelain', '--', 'src'], { encoding: 'utf8', shell: true }).stdout.trim();
  results.push({ id: m.id, probe: m.requires, applied, vitest_exit: exit, killed: applied && exit !== 0, tests_line: summary, failing_tests: failing, tree_clean_after: clean === '' });
  console.log(`${m.id}: applied=${applied} exit=${exit} killed=${applied && exit !== 0} clean=${clean === ''} ${summary}`);
}
writeFileSync(join(outDir, 'mutation-results.json'), JSON.stringify(results, null, 2));
