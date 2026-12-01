import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
function setup(fail=false){
 const values=new Map(),c=vm.createContext({crypto:webcrypto,Date,structuredClone,localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');values.set(k,v)},removeItem:k=>values.delete(k)}});
 for(const f of ['assessment-cases','assessment-engine','assessment-store'])vm.runInContext(fs.readFileSync(new URL('../js/'+f+'.js',import.meta.url),'utf8'),c);
 return {run:s=>vm.runInContext(s,c),values};
}
test('all professions have distinct practice and A/B/C forms with fully translated anchors',()=>{
 const{run}=setup();
 const banks=run('AssessmentCases.professions');
 assert.deepEqual(Object.keys(banks).sort(),['barista','doctor','it','safety']);
 for(const p of Object.values(banks)){
  assert.equal(p.cases.length,8);
  for(const form of ['practice','A','B','C'])assert.equal(p.cases.filter(c=>c.form===form).length,2);
  for(const c of p.cases){
   for(const lang of ['ru','en','kk'])assert.ok(c.title[lang]&&c.context[lang]&&c.evidence.every(e=>e.text[lang]));
   for(const q of c.tasks){
    assert.equal(new Set(q.options.map(o=>o.points)).size,3);
    for(const lang of ['ru','en','kk'])assert.ok(q.prompt[lang]&&q.options.every(o=>o.text[lang]&&o.reason[lang]));
   }
  }
 }
});
test('unanswered skills are unobserved, first answers immutable, completed report has evidence',()=>{
 const{run}=setup();
 run("r=CaseAssessment.create({profession:'it',form:'A',mode:'assessment',participantId:'learner-1',language:'en'});");
 assert.equal(run('CaseAssessment.report(r).observed'),0);
 assert.equal(run('CaseAssessment.report(r).percentage'),null);
 run("q=CaseAssessment.tasks(r)[0];r=CaseAssessment.answer(r,q.key,q.task.options.find(o=>o.points===2).id)");
 assert.equal(run('CaseAssessment.report(r).observed'),1);
 run('r2=CaseAssessment.answer(r,q.key,q.task.options.find(o=>o.points===0).id)');
 assert.equal(run('r2.answers[q.key].optionId'),run('r.answers[q.key].optionId'));
 assert.throws(()=>run('CaseAssessment.finish(r)'),/incomplete/);
 run('for(const q of CaseAssessment.tasks(r).slice(1))r=CaseAssessment.answer(r,q.key,q.task.options.find(o=>o.points===2).id);r=CaseAssessment.finish(r)');
 assert.equal(run('CaseAssessment.report(r).percentage'),100);
 assert.equal(run('CaseAssessment.report(r).validation'),'unreviewed');
 assert.ok(run('CaseAssessment.report(r).criteria.every(c=>c.evidence.length>0)'));
});
test('evidence, assistance, interruption and versions survive round trip; duplicates do not multiply',()=>{
 const{run}=setup();
 run("r=CaseAssessment.create({profession:'safety',form:'B',mode:'assessment',participantId:AssessmentStore.participant(),language:'kk'});r=CaseAssessment.observe(r,CaseAssessment.cases(r)[0].id,'record');r=CaseAssessment.assist(r);r=CaseAssessment.interrupt(r);AssessmentStore.saveDraft(r)");
 assert.equal(run('AssessmentStore.draft().assisted'),true);
 assert.equal(run('AssessmentStore.draft().interruptions'),1);
 assert.ok(run('AssessmentStore.draft().events.length>=3'));
 run('for(const q of CaseAssessment.tasks(r))r=CaseAssessment.answer(r,q.key,q.task.options[0].id);r=CaseAssessment.finish(r);AssessmentStore.save(r);AssessmentStore.save(r)');
 assert.equal(run('AssessmentStore.read().length'),1);
 assert.equal(run('AssessmentStore.participant()'),run('r.participantId'));
 const backup=run('AssessmentStore.backup()');
 assert.equal(run('AssessmentStore.import('+JSON.stringify(backup)+').ok'),true);
 assert.equal(run('AssessmentStore.read().length'),1);
 assert.match(run('AssessmentStore.csv()'),/participant_id/);
 assert.match(run('AssessmentStore.csv()'),/rubric_version/);
});
test('malformed, tampered, future-version and oversized imports preserve previous records',()=>{
 const{run,values}=setup();
 run("r=CaseAssessment.create({profession:'doctor',form:'C',mode:'practice',participantId:'anon-1'});for(const q of CaseAssessment.tasks(r))r=CaseAssessment.answer(r,q.key,q.task.options[0].id);r=CaseAssessment.finish(r);AssessmentStore.save(r)");
 const before=values.get('synapkor_assessments_v1');
 for(const s of ['{bad',JSON.stringify({format:'synapkor-assessment',version:999,attempts:[]}),JSON.stringify({format:'synapkor-assessment',version:1,attempts:[{...JSON.parse(run('JSON.stringify(r)')),profession:'__proto__'}]}),'x'.repeat(2100000)])
  assert.equal(run('AssessmentStore.import('+JSON.stringify(s)+').ok'),false);
 assert.equal(values.get('synapkor_assessments_v1'),before);
 run("bad=structuredClone(r);bad.answers[Object.keys(bad.answers)[0]].optionId='fabricated'");
 assert.equal(run('CaseAssessment.valid(bad)'),false);
});
test('CSV protects formulas and exports per-criterion evidence without trusted totals',()=>{
 const{run}=setup();
 run("r=CaseAssessment.create({profession:'barista',form:'A',mode:'assessment',participantId:'=formula',assignment:'=class'});for(const q of CaseAssessment.tasks(r))r=CaseAssessment.answer(r,q.key,q.task.options[0].id);r=CaseAssessment.finish(r);AssessmentStore.save(r)");
 const csv=run('AssessmentStore.csv()');
 assert.match(csv,/'=formula/);assert.match(csv,/criterion/);assert.match(csv,/option_id/);
});
test('unavailable local storage reports failure and does not claim a durable identity',()=>{
 const{run}=setup(true);
 assert.equal(run('AssessmentStore.participant()'),null);
 assert.equal(run("AssessmentStore.saveDraft(CaseAssessment.create({profession:'it',form:'A',mode:'assessment',participantId:'temporary'}))"),false);
});

test('portable drafts restore without overwriting another unfinished attempt',()=>{
 const a=setup(),b=setup();
 a.run("r=CaseAssessment.create({profession:'it',form:'A',mode:'assessment',participantId:'learner-a'});AssessmentStore.saveDraft(r)");
 const backup=a.run('AssessmentStore.backup()');
 assert.equal(b.run('AssessmentStore.import('+JSON.stringify(backup)+').ok'),true);
 assert.equal(b.run('AssessmentStore.draft().id'),a.run('r.id'));
 b.run("other=CaseAssessment.create({profession:'doctor',form:'B',mode:'assessment',participantId:'learner-b'});AssessmentStore.saveDraft(other)");
 b.run('AssessmentStore.import('+JSON.stringify(backup)+')');
 assert.equal(b.run('AssessmentStore.draft().id'),b.run('other.id'));
});

test('reports retain the actual selected response and source record for each judgment',()=>{
 const{run}=setup();run("r=CaseAssessment.create({profession:'it',form:'A',mode:'assessment',participantId:'learner-1'});for(const q of CaseAssessment.tasks(r))r=CaseAssessment.answer(r,q.key,q.task.options[0].id);r=CaseAssessment.finish(r)");
 assert.ok(run('CaseAssessment.report(r).rows.every(row=>row.selected?.en && row.sourceEvidence?.length>0)'));
});

test('an old draft backup cannot resurrect an already completed attempt',()=>{
 const{run}=setup();
 run("r=CaseAssessment.create({profession:'it',form:'A',mode:'assessment',participantId:'learner-1'});AssessmentStore.saveDraft(r);oldBackup=AssessmentStore.backup();for(const q of CaseAssessment.tasks(r))r=CaseAssessment.answer(r,q.key,q.task.options[0].id);r=CaseAssessment.finish(r);AssessmentStore.save(r);AssessmentStore.import(oldBackup)");
 assert.equal(run('AssessmentStore.draft()'),null);
 assert.equal(run('AssessmentStore.saveDraft({...r,status:"in-progress",finishedAt:null})'),false);
});
test('a duplicate import cannot replace the existing completed answers',()=>{
 const{run}=setup();
 run("r=CaseAssessment.create({profession:'it',form:'A',mode:'assessment',participantId:'learner-1'});for(const q of CaseAssessment.tasks(r))r=CaseAssessment.answer(r,q.key,q.task.options[0].id);r=CaseAssessment.finish(r);AssessmentStore.save(r);bad=structuredClone(r);q=CaseAssessment.tasks(r)[0];bad.answers[q.key].optionId=q.task.options[1].id;AssessmentStore.import(JSON.stringify({format:'synapkor-assessment',version:1,attempts:[bad]}))");
 assert.equal(run('AssessmentStore.read()[0].answers[q.key].optionId'),run('r.answers[q.key].optionId'));
});
