// Parses the S1-001 licence log so every seed manifest copies its licence row verbatim (R-029).
import { readFileSync } from 'node:fs';

/** @returns {Map<string, Record<string,string>>} filename -> row */
export function parseLicenceRows(markdown) {
  const rows = new Map();
  let header = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells[0] === 'Filename') { header = cells; continue; }
    if (!header || /^-+$/.test(cells[0] ?? '') || cells.length !== header.length) continue;
    rows.set(cells[0], Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ''])));
  }
  return rows;
}

export function loadLicenceRows(file) {
  return parseLicenceRows(readFileSync(file, 'utf8'));
}

/** Provenance block for a manifest (is_placeholder always true for this set). */
export function provenanceFor(row) {
  if (!row) throw new Error('no licence row');
  return {
    is_placeholder: true,
    source_file: row['Filename'],
    source_url: row['Source URL'],
    author: row['Author'],
    licence: row['Licence'],
    licence_url: row['Licence URL'],
    attribution: row['Attribution'],
    release: row['Model / property release'],
    restrictions: row['Restrictions'],
    accessed: row['Accessed'],
    licence_log: 'design/prototypes/_shared/LICENCES.md',
  };
}
