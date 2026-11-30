// Generates answer-containing materials for practitioner review, never participant testing.
import fs from 'node:fs';
import vm from 'node:vm';
const c=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../frontend/js/assessment-cases.js',import.meta.url),'utf8'),c);
const bank=vm.runInContext('AssessmentCases',c);
const rows=[['profession','case_id','form','language','context','evidence','criterion','prompt','option_id','points','option','rationale','review_status']];
for(const [profession,p]of Object.entries(bank.professions))for(const item of p.cases)for(const language of ['ru','en','kk'])for(const task of item.tasks)for(const option of task.options)rows.push([profession,item.id,item.form,language,item.context[language],item.evidence.map(e=>e.text[language]).join(' | '),task.skill,task.prompt[language],option.id,option.points,option.text[language],option.reason[language],'PENDING']);
const cell=v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
fs.mkdirSync('outputs',{recursive:true});fs.writeFileSync('outputs/assessment-review.csv',rows.map(r=>r.map(cell).join(',')).join('\r\n'));
console.log('Wrote '+(rows.length-1)+' option/locale review rows; all review statuses PENDING.');
