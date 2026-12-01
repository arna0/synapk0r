// Public, provisional reasoning exercises. This engine does not certify competence.
const CaseAssessment = (() => {
  const VERSION=1, RUBRIC='reasoning-1', BANK='2026-11-30';
  const clone=v=>JSON.parse(JSON.stringify(v));
  const text=(v,n=100)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,'').slice(0,n):'';
  const uuid=()=>crypto.randomUUID();
  function cases(r) { return AssessmentCases.professions[r.profession]?.cases.filter(c=>c.form===r.form)||[]; }
  function tasks(r) { return cases(r).flatMap(c=>c.tasks.map(task=>({key:c.id+'/'+task.id,case:c,task}))); }
  function create({profession,form,mode,participantId,language='en',assignment='',device='unknown'}={}) {
    if(!Object.hasOwn(AssessmentCases.professions,profession)||!['practice','A','B','C'].includes(form)||!['practice','assessment'].includes(mode)||mode==='assessment'&&form==='practice')throw Error('Invalid assessment setup');
    const at=new Date().toISOString();
    return {version:VERSION,rubricVersion:RUBRIC,bankVersion:BANK,id:uuid(),participantId:text(participantId,80),profession,form,mode,language:['ru','en','kk'].includes(language)?language:'en',assignment:text(assignment,32),device:text(device,80),startedAt:at,finishedAt:null,status:'in-progress',answers:{},events:[],assisted:false,interruptions:0};
  }
  function log(r,type,data={}){const n=clone(r);n.events.push({type,at:new Date().toISOString(),...data});n.events=n.events.slice(-500);return n;}
  function answer(r,key,optionId) {
    if(r.status!=='in-progress'||Object.hasOwn(r.answers,key))return clone(r);
    const q=tasks(r).find(q=>q.key===key);
    if(!q||!q.task.options.some(o=>o.id===optionId))throw Error('Invalid answer');
    const n=log(r,'answer',{key,optionId});n.answers[key]={optionId,at:new Date().toISOString()};return n;
  }
  function observe(r,caseId,evidenceId) {
    if(!cases(r).some(c=>c.id===caseId&&c.evidence.some(e=>e.id===evidenceId)))throw Error('Invalid evidence');
    return r.status==='in-progress'?log(r,'evidence',{caseId,evidenceId}):clone(r);
  }
  function assist(r){const n=log(r,'assistance');n.assisted=true;return n;}
  function interrupt(r){const n=log(r,'interruption');n.interruptions++;return n;}
  function finish(r) {
    if(tasks(r).some(q=>!Object.hasOwn(r.answers,q.key)))throw Error('Assessment incomplete');
    const n=clone(r);n.status='completed';n.finishedAt=n.finishedAt||new Date().toISOString();return n;
  }
  function report(r){
    const rows=tasks(r).map(q=>{
      const answer=r.answers[q.key], option=q.task.options.find(o=>o.id===answer?.optionId);
      return {key:q.key,caseId:q.case.id,criterion:q.task.skill,points:option?.points??null,optionId:option?.id??null,reason:option?.reason??null,selected:option?.text??null,sourceEvidence:q.case.evidence,prompt:q.task.prompt};
    });
    const observed=rows.filter(q=>q.points!==null), ids=Object.keys(AssessmentCases.professions[r.profession].skills);
    return {validation:'unreviewed',rubricVersion:RUBRIC,observed:observed.length,total:rows.length,
      percentage:observed.length?Math.round(100*observed.reduce((s,q)=>s+q.points,0)/(2*observed.length)):null,
      criteria:ids.map(id=>{const evidence=rows.filter(q=>q.criterion===id&&q.points!==null);return{id,points:evidence.length?evidence.reduce((s,q)=>s+q.points,0):null,max:evidence.length*2,evidence};}),rows};
  }
  function valid(r,completed=false){
    try{
      if(!r||r.version!==VERSION||r.rubricVersion!==RUBRIC||r.bankVersion!==BANK||typeof r.id!=='string'||r.id.length>100||!r.id||typeof r.participantId!=='string'||r.participantId.length>80||!r.participantId||!Object.hasOwn(AssessmentCases.professions,r.profession)||!['practice','A','B','C'].includes(r.form)||!['practice','assessment'].includes(r.mode)||r.mode==='assessment'&&r.form==='practice'||!['ru','en','kk'].includes(r.language)||!['completed','in-progress'].includes(r.status)||completed&&r.status!=='completed')return false;
      if(!Number.isFinite(Date.parse(r.startedAt))||r.finishedAt!==null&&!Number.isFinite(Date.parse(r.finishedAt))||r.status==='completed'&&!r.finishedAt||typeof r.assisted!=='boolean'||!Number.isInteger(r.interruptions)||r.interruptions<0||r.interruptions>100000)return false;
      if(typeof r.assignment!=='string'||r.assignment.length>32||typeof r.device!=='string'||r.device.length>80||!r.answers||typeof r.answers!=='object'||Array.isArray(r.answers)||!Array.isArray(r.events)||r.events.length>500)return false;
      const qs=tasks(r);
      if(Object.entries(r.answers).some(([k,a])=>!qs.some(q=>q.key===k&&q.task.options.some(o=>o.id===a?.optionId))||!Number.isFinite(Date.parse(a.at))))return false;
      if(r.events.some(e=>!e||!['answer','evidence','assistance','interruption'].includes(e.type)||!Number.isFinite(Date.parse(e.at))||JSON.stringify(e).length>600))return false;
      return r.status!=='completed'||qs.every(q=>Object.hasOwn(r.answers,q.key));
    }catch{return false;}
  }
  return {VERSION,RUBRIC,BANK,create,cases,tasks,answer,observe,assist,interrupt,finish,report,valid};
})();
