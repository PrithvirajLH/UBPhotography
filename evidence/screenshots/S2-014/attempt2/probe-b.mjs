// REV-S2-014-02 probe B: identify focus target after Next inside the open viewer; compare with attempt-1 artifact.
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/user/Downloads/ubPhoto/package.json');
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('http://127.0.0.1:4189/project.html?viewer=g-reception:2', { waitUntil: 'load' }); await p.waitForTimeout(700);
await p.locator('.v-next').focus(); await p.keyboard.press('Tab');
console.log(await p.evaluate(() => { const a = document.activeElement; const d = document.querySelector('.viewer'); return { vtag: d.tagName, tag: a.tagName, cls: a.className, inDialog: !!a.closest('dialog'), dialogOpen: d && d.open, modal: d && d.matches(':modal'), html: a.outerHTML.slice(0, 300), parent: a.parentElement.outerHTML.slice(0, 200) }; }));
await b.close();
