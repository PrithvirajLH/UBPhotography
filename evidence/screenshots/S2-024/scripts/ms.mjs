import fs from 'node:fs';
const [b,mt]=process.argv.slice(2).map(f=>fs.readFileSync(f,'utf8'));
const B=JSON.parse(b);const d=B.motion['flash.window.maxStarts'].$description;
const lines=mt.split('\n').filter(l=>l.includes('maxStarts'));
for(const l of lines){const c=l.split(' | ').map(s=>s.trim().replace(/^\|\s*|\s*\|$/g,''));console.log(c[0].slice(0,50),'| exact cell:',c.includes(d),'| substr:',l.includes(d))}
