import fs from 'node:fs';
const [a,b,mt]=process.argv.slice(2).map(f=>fs.readFileSync(f,'utf8'));
const A=JSON.parse(a),B=JSON.parse(b);
const flat=(o,p='',out={})=>{for(const[k,v]of Object.entries(o)){if(v&&typeof v==='object'&&'$value'in v){out[p+k]=v}else if(v&&typeof v==='object'&&k!=='meta'){flat(v,p+k+'.',out)}}return out};
const fa=flat(A),fb=flat(B);let vd=0,dd=[],td=0;
for(const k of new Set([...Object.keys(fa),...Object.keys(fb)])){if(!fa[k]||!fb[k]){console.log('ADD/REM',k);continue}
 if(JSON.stringify(fa[k].$value)!==JSON.stringify(fb[k].$value)){vd++;console.log('VALUE',k)}
 if(fa[k].$type!==fb[k].$type){td++;console.log('TYPE',k)}
 if(fa[k].$description!==fb[k].$description)dd.push(k);
 if(JSON.stringify(fa[k].$extensions)!==JSON.stringify(fb[k].$extensions))console.log('EXT',k)}
console.log('tokens',Object.keys(fa).length,Object.keys(fb).length,'valueDiffs',vd,'typeDiffs',td,'descDiffs',dd);
const d=fb['motion.flash.window.maxStarts']?.$description ?? B.motion['flash.window.maxStarts'].$description;
const line=mt.split('\n').find(l=>l.includes('flash.window.maxStarts'));
console.log('mtline:',line.slice(0,80));
console.log('maxStarts desc substring of mt row:',line.includes(d));
const cells=line.split('|').map(s=>s.trim());console.log('cell equal:',cells.includes(d));
