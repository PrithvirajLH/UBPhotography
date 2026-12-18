import { readJsonFile, makeRepoIO, evaluateGates } from 'file:///C:/Users/user/Downloads/ubPhoto/scripts/lib/studio-lib.mjs';
const root='C:/Users/user/Downloads/ubPhoto';
const doc=readJsonFile(root+'/planning/tasks.json').data;
const t=doc.tasks.find(x=>x.id==='S2-013');
Object.assign(t,{status:'done',required_approvals:['qa'],artifact_version:'cbb13a6',evidence:{artifacts:['tests/qa/README.md'],tests:['evidence/tests/QA-S2-013-01.json']}});
const r=evaluateGates(doc,makeRepoIO(root),{task:'S2-013'});
console.log('in-memory gate check (qa approval forced):',r.errors.length?r.errors:'PASS',r.checked);
