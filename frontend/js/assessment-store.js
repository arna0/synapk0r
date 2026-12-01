// Self-reported, local research evidence. No network requests or verified identity.
const AssessmentStore=(()=>{
 const KEY='synapkor_assessments_v1',ID='synapkor_participant_v1',LIMIT=120;
 const parse=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??fallback;}catch{return fallback;}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
 function participant(code){
  if(code!==undefined){if(typeof code!=='string'||!/^[a-zA-Z0-9_-]{3,80}$/.test(code))return null;return write(ID,code)?code:null;}
  const current=parse(ID,null);if(typeof current==='string'&&/^[a-zA-Z0-9_-]{3,80}$/.test(current))return current;
  const id='learner-'+crypto.randomUUID();return write(ID,id)?id:null;
 }
 function state(){const s=parse(KEY,{});return s&&typeof s==='object'&&!Array.isArray(s)?s:{};}
 function read(){const rows=state().attempts;return Array.isArray(rows)?rows.filter(r=>CaseAssessment.valid(r,true)).slice(-LIMIT):[];}
 function draft(){const r=state().draft;return CaseAssessment.valid(r)&&r.status==='in-progress'&&!read().some(a=>a.id===r.id)?r:null;}
 function saveDraft(r){return CaseAssessment.valid(r)&&r.status==='in-progress'&&!read().some(a=>a.id===r.id)&&write(KEY,{attempts:read(),draft:r});}
 function discard(){return write(KEY,{attempts:read(),draft:null});}
 function save(r){if(!CaseAssessment.valid(r,true))return false;const rows=read();if(!rows.some(v=>v.id===r.id))rows.push(r);return write(KEY,{attempts:rows.slice(-LIMIT),draft:draft()?.id===r.id?null:draft()});}
 function backup(){return JSON.stringify({format:'synapkor-assessment',version:1,participantId:participant(),exportedAt:new Date().toISOString(),attempts:read(),draft:draft()},null,2);}
 function importBackup(input){
  try{
   if(typeof input!=='string'||input.length>2*1024*1024)return{ok:false};
   const b=JSON.parse(input);
   if(b?.format!=='synapkor-assessment'||b.version!==1||!Array.isArray(b.attempts)||b.attempts.length>LIMIT||!b.attempts.every(r=>CaseAssessment.valid(r,true))||b.draft!=null&&!CaseAssessment.valid(b.draft))return{ok:false};
   // Completed local evidence is immutable across imports with the same ID.
   const byId=new Map();for(const r of [...read(),...b.attempts])if(!byId.has(r.id))byId.set(r.id,r);
   const rows=[...byId.values()].sort((a,b)=>a.finishedAt.localeCompare(b.finishedAt)).slice(-LIMIT);
   const candidate=draft()||(b.draft?.status==='in-progress'?b.draft:null);
   const restoredDraft=candidate&&!byId.has(candidate.id)?candidate:null;
   if(!write(KEY,{attempts:rows,draft:restoredDraft}))return{ok:false};
   return{ok:true,count:rows.length,draftAvailable:!!b.draft};
  }catch{return{ok:false};}
 }
 function csv(rows=read()){
  const cell=v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
  const fields=['attempt_id','participant_id','profession','form','mode','language','device','assignment','bank_version','rubric_version','started_at','finished_at','assisted','interruptions','criterion','case_id','option_id','points','max_points','evidence_consulted','validation'];
  const result=[fields];
  for(const r of rows.filter(r=>CaseAssessment.valid(r,true)).slice(0,6000))for(const row of CaseAssessment.report(r).rows)result.push([r.id,r.participantId,r.profession,r.form,r.mode,r.language,r.device,r.assignment,r.bankVersion,r.rubricVersion,r.startedAt,r.finishedAt,r.assisted,r.interruptions,row.criterion,row.caseId,row.optionId,row.points,2,r.events.filter(e=>e.type==='evidence'&&e.caseId===row.caseId).map(e=>e.evidenceId).join(';'),'unreviewed']);
  return result.map(row=>row.map(cell).join(',')).join('\r\n');
 }
 function clear(){try{localStorage.removeItem(KEY);localStorage.removeItem(ID);return true;}catch{return false;}}
 return {participant,read,draft,saveDraft,discard,save,backup,import:importBackup,csv,clear};
})();
