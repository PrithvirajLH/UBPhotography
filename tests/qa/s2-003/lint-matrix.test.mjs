// QA S2-003 independent lint matrix. Run: QA_ROOT=<checkout> node --test tests/qa/s2-003/lint-matrix.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(process.env.QA_ROOT ?? process.cwd());
const { scanCss } = await import(pathToFileURL(path.join(ROOT, 'config/eslint/tokens.mjs')).href);
const rules = (css) => scanCss(css).map((v) => v.rule);
const MUST_FLAG = {
  'upper-case hex': ['.a{color:#FFF}', 'hardcoded-colour'],
  '8-digit hex': ['.a{color:#ff000080}', 'hardcoded-colour'],
  'uppercase RGB()': ['.a{color:RGB(1,2,3)}', 'hardcoded-colour'],
  'oklch': ['.a{color:oklch(50% .1 20)}', 'hardcoded-colour'],
  'color-mix literal': ['.a{color:color-mix(in srgb, red, blue)}', 'hardcoded-colour'],
  'named colour mixed case': ['.a{color:ReD}', 'hardcoded-colour'],
  'named colour in border shorthand': ['.a{border:solid blue}', 'hardcoded-colour'],
  'named colour in box-shadow': ['.a{box-shadow:0 0 var(--space-1) black}', 'hardcoded-colour'],
  'hex inside a custom property': ['.a{--mine:#123456}', 'hardcoded-colour'],
  'hex inside gradient': ['.a{background:linear-gradient(#000,#fff)}', 'hardcoded-colour'],
  'negative length': ['.a{margin:-4px}', 'hardcoded-length'],
  'length inside calc': ['.a{width:calc(100% - 13px)}', 'hardcoded-length'],
  'length inside min()': ['.a{width:min(10px,100%)}', 'hardcoded-length'],
  'rem': ['.a{padding:1.5rem}', 'hardcoded-length'],
  'em': ['.a{padding:2em}', 'hardcoded-length'],
  'upper-case unit': ['.a{padding:5PX}', 'hardcoded-length'],
  'leading-dot number': ['.a{padding:.5rem}', 'hardcoded-length'],
  'font shorthand size': ['.a{font:16px/1.5 serif}', 'hardcoded-length'],
  'vh not 100': ['.a{height:50vh}', 'hardcoded-length'],
  'ch': ['.a{max-width:60ch}', 'hardcoded-length'],
  'seconds': ['.a{transition:opacity .3s}', 'hardcoded-duration'],
  'ms in animation shorthand': ['.a{animation:x 250ms linear}', 'hardcoded-duration'],
  'animation-delay': ['.a{animation-delay:1s}', 'hardcoded-duration'],
  'cubic-bezier literal': ['.a{transition-timing-function:cubic-bezier(.1,.2,.3,.4)}', 'hardcoded-easing'],
  'max-width media': ['@media (max-width:500px){.a{color:var(--text)}}', 'media-breakpoint'],
  'min-width non breakpoint': ['@media (min-width:777px){.a{color:var(--text)}}', 'media-breakpoint'],
  'rem media': ['@media (min-width:48rem){.a{color:var(--text)}}', 'media-breakpoint'],
  'range syntax media': ['@media (width >= 600px){.a{color:var(--text)}}', 'media-breakpoint'],
  'nested media': ['.a{@media (min-width: 999px){color:var(--text)}}', 'media-breakpoint'],
  'declaration after nested rule': ['.a{&:hover{color:var(--text)} color:#abc}', 'hardcoded-colour'],
};
for (const [name, [css, rule]] of Object.entries(MUST_FLAG)) test(`flags: ${name}`, () => assert.ok(rules(css).includes(rule), `${css} -> ${JSON.stringify(rules(css))}`));
const MUST_ALLOW = {
  'tokens': '.a{color:var(--text);padding:var(--space-4);transition:opacity var(--motion-dur-view) var(--motion-ease-fade)}',
  'zero': '.a{margin:0;padding:0px;border:0}',
  'percent': '.a{width:100%;inset:0 50%}',
  'unitless': '.a{line-height:1.5;opacity:.5;z-index:2}',
  '100dvh': '.a{min-height:100dvh}',
  'currentColor/transparent/inherit': '.a{color:currentColor;background:transparent;border-color:inherit}',
  'breakpoint 768 media': '@media (min-width:768px){.a{color:var(--text)}}',
  'breakpoint -0.02 media': '@media (max-width:767.98px){.a{color:var(--text)}}',
  'hex-like in selector': '#abc{color:var(--text)}',
  'hex-like in url': '.a{background:url(#abc)}',
  'colour word in a selector': '.red{color:var(--text)}',
  'colour word in a string': '.a::before{content:"red 12px"}',
  'prefers-reduced-motion': '@media (prefers-reduced-motion: reduce){.a{transition-duration:0s}}',
  'comments': '/* #fff 12px 300ms */ .a{color:var(--text)}',
};
for (const [name, css] of Object.entries(MUST_ALLOW)) test(`allows: ${name}`, () => assert.deepEqual(scanCss(css), []));
