import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { astroClientScripts, clientGraphViolations, importsOf, type Files } from './support/client-graph';

const root = process.cwd();

function readTree(dir: string, out = new Map<string, string>()): Map<string, string> {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) readTree(full, out);
    else if (/\.(ts|tsx|js|mjs|astro)$/.test(entry.name)) out.set(path.relative(root, full).split(path.sep).join('/'), fs.readFileSync(full, 'utf8'));
  }
  return out;
}

describe('Zod is absent from every public client-script graph (AC)', () => {
  it('the real tree: no client entry reaches zod, src/lib/content or the registry', () => {
    const files = new Map([...readTree(path.join(root, 'src'))]);
    const entries = [...files.keys()].filter((f) => f.startsWith('src/scripts-client/') || f.startsWith('src/motion/'));
    const astroWithScripts = [...files.entries()].filter(([f, s]) => f.endsWith('.astro') && astroClientScripts(s).trim() !== '').map(([f]) => f);
    expect(clientGraphViolations([...entries, ...astroWithScripts], files)).toEqual([]);
  });

  it('the registry itself is not imported by any file under src/scripts-client', () => {
    const files = readTree(path.join(root, 'src', 'scripts-client'));
    for (const [file, source] of files) {
      for (const spec of importsOf(source)) expect(spec, file).not.toMatch(/^zod(\/|$)|sections|lib\/content/);
    }
  });

  describe('checker fixtures (the check can fail)', () => {
    const fixture = (extra: Record<string, string>): Files =>
      new Map(Object.entries({ 'src/lib/content/types.ts': "import { z } from 'zod'; export const A = z.string();", ...extra }));

    it('flags a direct zod import in a client script', () => {
      const files = fixture({ 'src/scripts-client/a.ts': "import { z } from 'zod'; export const x = z;" });
      expect(clientGraphViolations(['src/scripts-client/a.ts'], files)).toHaveLength(1);
    });

    it('flags a transitive path to the shared content types', () => {
      const files = fixture({
        'src/scripts-client/a.ts': "import { helper } from './b';\nexport const x = helper;",
        'src/scripts-client/b.ts': "import { A } from '../lib/content/types';\nexport const helper = A;",
      });
      const v = clientGraphViolations(['src/scripts-client/a.ts'], files);
      expect(v).toHaveLength(1);
      expect(v[0]).toEqual(['src/scripts-client/a.ts', 'src/scripts-client/b.ts', 'src/lib/content/types.ts']);
    });

    it('flags a bundled <script> in an .astro file but not frontmatter or is:inline', () => {
      const bad = fixture({ 'src/components/X.astro': "---\nimport { A } from '../lib/content/types';\n---\n<script>import { A } from '../lib/content/types'; console.log(A);</script>" });
      expect(clientGraphViolations(['src/components/X.astro'], bad)).toHaveLength(1);
      const ok = fixture({ 'src/components/Y.astro': "---\nimport { A } from '../lib/content/types';\n---\n<p>{String(A)}</p>\n<script is:inline>console.log(1)</script>" });
      expect(clientGraphViolations(['src/components/Y.astro'], ok)).toEqual([]);
    });

    it('accepts a clean client script', () => {
      const files = fixture({ 'src/scripts-client/ok.ts': "import { a } from './util';\nexport const x = a;", 'src/scripts-client/util.ts': 'export const a = 1;' });
      expect(clientGraphViolations(['src/scripts-client/ok.ts'], files)).toEqual([]);
    });
  });
});
