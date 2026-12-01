// Local-only workspace: rendered text is escaped; imported scores are recomputed.
(()=>{
'use strict';
const $=s=>document.querySelector(s), L=(en,ru,kk)=>({en,ru,kk});
const d={
title:L('Case assessments','Разбор учебных случаев','Оқу жағдайларын бағалау'),
subtitle:L('Explore your reasoning through evidence and decisions.','Исследуйте свои решения на основе данных.','Деректер мен шешімдер арқылы пайымдауыңызды зерттеңіз.'),
notice:L('Prototype rubrics. Professional review pending. These public cases assess introductory reasoning; practical competence and form equivalence are unverified.','Учебные критерии. Проверка специалистами ожидается. Открытые случаи оценивают начальные рассуждения; практические навыки и эквивалентность форм не подтверждены.','Оқу критерийлері. Мамандар тексерісі күтілуде. Ашық жағдайлар бастапқы пайымдауды бағалайды; практикалық дағды мен нысандар теңдігі расталмаған.'),
language:L('Language','Язык','Тіл'),skip:L('Skip to content','К содержимому','Мазмұнға өту'),
setup:L('Choose your session','Выберите занятие','Сабақты таңдаңыз'),
profession:L('Profession','Профессия','Кәсіп'),mode:L('Mode','Режим','Режим'),practice:L('Practice with feedback','Практика с разбором','Түсіндірмесі бар жаттығу'),assessment:L('Assessment without immediate feedback','Оценка без немедленного разбора','Дереу түсіндірмесіз бағалау'),
form:L('Case form','Форма случаев','Жағдай нысаны'),participant:L('Anonymous learner code','Анонимный код участника','Анонимді қатысушы коды'),
privacy:L('Saved only in this browser. Use a study code, never a name. Use the same code on other devices to pair results. No data is uploaded.','Хранится только в браузере. Используйте код исследования, а не имя. Один код на разных устройствах позволяет сопоставить результаты. Данные не загружаются.','Тек браузерде сақталады. Есім орнына зерттеу кодын қолданыңыз. Нәтижелерді сәйкестендіру үшін құрылғыларда бір код қолданыңыз. Деректер жүктелмейді.'),
assignment:L('Class or study code (optional)','Код группы или исследования (необязательно)','Топ не зерттеу коды (міндетті емес)'),
familiar:L('Unscored controls check','Проверка управления без баллов','Баллсыз басқару тексерісі'),
sample:L('I can select this sample option','Я могу выбрать этот пробный вариант','Осы сынақ нұсқасын таңдай аламын'),
instructions:L('Read the record, choose one response, then save it. First answers are retained. There is no time limit. Help is recorded.','Прочитайте данные, выберите ответ и сохраните. Первый ответ сохраняется. Ограничения времени нет. Помощь записывается.','Деректерді оқып, жауапты таңдап сақтаңыз. Алғашқы жауап сақталады. Уақыт шектеуі жоқ. Көмек тіркеледі.'),
start:L('Start assessment','Начать оценку','Бағалауды бастау'),startPractice:L('Start practice','Начать практику','Жаттығуды бастау'),
resume:L('Resume unfinished assessment','Продолжить незавершённую оценку','Аяқталмаған бағалауды жалғастыру'),
discard:L('Discard unfinished session','Удалить незавершённое занятие','Аяқталмаған сабақты жою'),
save:L('Save answer','Сохранить ответ','Жауапты сақтау'),next:L('Next task','Следующая задача','Келесі тапсырма'),
help:L('Request help','Запросить помощь','Көмек сұрау'),leave:L('Save and leave','Сохранить и выйти','Сақтап шығу'),
report:L('Your evidence report','Ваш отчёт по данным','Деректерге негізделген есебіңіз'),
observed:L('Observed decisions','Наблюдаемые решения','Бақыланған шешімдер'),
unobserved:L('Insufficient evidence','Недостаточно данных','Деректер жеткіліксіз'),
pending:L('Professional review pending','Проверка специалистами ожидается','Мамандар тексерісі күтілуде'),
assisted:L('Assistance used','Использована помощь','Көмек қолданылған'),
independent:L('No help requested','Помощь не запрашивалась','Көмек сұралмаған'),
interruptions:L('Resumptions','Возобновления','Қайта жалғастыру'),
newSession:L('New session','Новое занятие','Жаңа сабақ'),print:L('Print report','Печать отчёта','Есепті басып шығару'),
history:L('Saved sessions','Сохранённые занятия','Сақталған сабақтар'),open:L('Open report','Открыть отчёт','Есепті ашу'),
tools:L('Your evidence files','Ваши файлы результатов','Нәтиже файлдарыңыз'),backup:L('Download JSON backup','Скачать копию JSON','JSON көшірмесін жүктеу'),
csv:L('Export evidence CSV','Экспорт данных CSV','Деректерді CSV-ге шығару'),
restore:L('Restore or merge backup','Восстановить или объединить копию','Көшірмені қалпына келтіру не біріктіру'),
collect:L('For teachers: collect backups into CSV','Для преподавателя: собрать копии в CSV','Оқытушыға: көшірмелерді CSV-ге жинау'),
delete:L('Delete assessment data','Удалить данные оценок','Бағалау деректерін жою'),
confirm:L('Confirm deletion','Подтвердить удаление','Жоюды растау'),
deleted:L('Assessment data and learner code deleted from this browser.','Данные оценок и код удалены из браузера.','Бағалау деректері мен код браузерден жойылды.'),
saved:L('Saved on this device.','Сохранено на устройстве.','Құрылғыда сақталды.'),
storage:L('Browser storage is unavailable or full. Download your report before leaving; this session is not safely saved.','Хранилище недоступно или заполнено. Скачайте отчёт до выхода; занятие не сохранено надёжно.','Браузер жады қолжетімсіз не толған. Шықпай тұрып есепті жүктеңіз; сабақ сенімді сақталмады.'),
invalid:L('Invalid file or unsupported version. Existing records were preserved.','Неверный файл или неподдерживаемая версия. Прежние записи сохранены.','Файл қате не нұсқа қолдаусыз. Бұрынғы жазбалар сақталды.'),
merged:L('Records merged. Your current learner code is unchanged; use the original code when continuing on another device.','Записи объединены. Текущий код не изменён; на другом устройстве используйте исходный код.','Жазбалар біріктірілді. Қазіргі код өзгермеді; басқа құрылғыда бастапқы кодты қолданыңыз.'),
codeError:L('Use a code of 3–80 letters, digits, hyphens or underscores.','Код: 3–80 латинских букв, цифр, дефисов или подчёркиваний.','Код: 3–80 латын әрпі, сан, дефис не астыңғы сызық.'),
response:L('Your response','Ваш ответ','Жауабыңыз'),source:L('Source record','Исходные данные','Бастапқы деректер'),detail:L('Evidence and next step','Данные и следующий шаг','Деректер мен келесі қадам'),
limits:L('Results describe these cases only. No pass threshold or career ranking has been validated. Hands-on skills require separate practical assessment.','Результаты относятся только к этим случаям. Порог прохождения и рейтинг профессий не валидированы. Практические навыки требуют отдельной проверки.','Нәтижелер тек осы жағдайларға қатысты. Өту шегі мен кәсіп рейтингі расталмаған. Практикалық дағдылар бөлек тексерілуі керек.'),
retention:L('Latest 120 completed sessions and one unfinished session. Export before changing browsers. Files contain pseudonymous, editable learning evidence; keep them private.','Последние 120 завершённых и одно незавершённое занятие. Экспортируйте до смены браузера. Файлы содержат псевдонимные изменяемые результаты; храните их конфиденциально.','Соңғы 120 аяқталған және бір аяқталмаған сабақ. Браузер ауыстырмай тұрып экспорттаңыз. Файлдарда бүркеншік кодты, өзгертілетін оқу деректері бар; құпия сақтаңыз.'),
link:L('Copy assignment link','Скопировать ссылку задания','Тапсырма сілтемесін көшіру'),
downloadReport:L('Download this report JSON','Скачать JSON этого отчёта','Осы есептің JSON файлын жүктеу'),
review:L('Prototype rubric anchors','Учебные критерии оценки','Оқу бағалау критерийлері'),
complete:L('Completed','Завершено','Аяқталды'),
teacherNote:L('Collect only with the study’s consent and retention arrangements. CSV keeps participant IDs and versions; practical reviewers should not see simulator points before rating.','Собирайте только при согласованных условиях согласия и хранения. CSV сохраняет коды и версии; эксперты оценивают практику до просмотра баллов симулятора.','Келісім мен сақтау шарттары белгіленгенде ғана жинаңыз. CSV кодтар мен нұсқаларды сақтайды; мамандар практиканы симулятор балын көрмей бағалайды.')
};
const params=new URLSearchParams(location.search);
let lang=['en','ru','kk'].includes(params.get('lang'))?params.get('lang'):'en',run=null,feedback=null,viewing=null;
const tr=v=>typeof v==='string'?v:v?.[lang]||'',t=k=>tr(d[k]),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=message=>$('#status').textContent=message;
function button(id,label,primary=false){return '<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+esc(label)+'</button>';}
function download(name,text,type='application/json'){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function persist(){const ok=AssessmentStore.saveDraft(run);if(!ok)status(t('storage'));return ok;}
function chrome(){
 document.documentElement.lang=lang;document.title='SynapKor — '+t('title');
 $('#title').textContent=t('title');$('#subtitle').textContent=t('subtitle');$('#notice').textContent=t('notice');
 $('#languageLabel').textContent=t('language');$('#language').value=lang;$('#language').setAttribute('aria-label',t('language'));
 $('.skip').textContent=t('skip');$('#home').href='./?lang='+lang;
 $('#language').disabled=!!run; // Keep the recorded assessment language constant.
}
function setup(createIdentity=true){
 run=null;feedback=null;viewing=null;chrome();
 const profession=Object.hasOwn(AssessmentCases.professions,params.get('profession'))?params.get('profession'):'it';
 const mode=params.get('mode')==='practice'?'practice':'assessment';
 const learner=createIdentity?(AssessmentStore.participant()||'temporary-'+crypto.randomUUID()):'';
 $('#workspace').innerHTML='<h2>'+t('setup')+'</h2>'+
 (AssessmentStore.draft()?'<div class="toolbar">'+button('resume',t('resume'),true)+button('discard',t('discard'))+'</div>':'')+
 '<form id="setupForm"><div class="setup"><label>'+t('profession')+'<select id="profession">'+Object.entries(AssessmentCases.professions).map(([id,p])=>'<option value="'+id+'">'+esc(tr(p.name))+'</option>').join('')+'</select></label>'+
 '<label>'+t('mode')+'<select id="mode"><option value="assessment">'+t('assessment')+'</option><option value="practice">'+t('practice')+'</option></select></label>'+
 '<label>'+t('form')+'<select id="form"><option>A</option><option>B</option><option>C</option><option value="practice">'+t('practice')+'</option></select></label>'+
 '<label>'+t('participant')+'<input id="participant" type="text" required maxlength="80" pattern="[A-Za-z0-9_-]{3,80}" value="'+esc(learner)+'" aria-describedby="privacy"></label>'+
 '<label>'+t('assignment')+'<input id="assignment" type="text" maxlength="32" value="'+esc(params.get('assignment')||'')+'"></label></div>'+
 '<p id="privacy" class="muted">'+t('privacy')+'</p><fieldset><legend>'+t('familiar')+'</legend><p>'+t('instructions')+'</p><label><input id="sample" type="checkbox">'+t('sample')+'</label></fieldset>'+
 '<div class="toolbar"><button type="submit" id="start" class="primary" disabled>'+t('start')+'</button>'+button('assignmentLink',t('link'))+'</div><output id="linkOutput" class="report-meta"></output></form>';
 $('#profession').value=profession;$('#mode').value=mode;$('#form').value=mode==='practice'?'practice':(['A','B','C'].includes(params.get('form'))?params.get('form'):'A');
 $('#mode').onchange=()=>{$('#form option[value="practice"]').disabled=$('#mode').value==='assessment';if($('#mode').value==='assessment'&&$('#form').value==='practice')$('#form').value='A';$('#start').textContent=t($('#mode').value==='practice'?'startPractice':'start');};
 $('#mode').onchange();$('#sample').onchange=()=>$('#start').disabled=!$('#sample').checked;
 $('#setupForm').onsubmit=e=>{e.preventDefault();start();};
 $('#assignmentLink').onclick=()=>{
 const u=new URL(location.href);u.search='';for(const[k,v]of Object.entries({lang,profession:$('#profession').value,mode:$('#mode').value,form:$('#form').value,assignment:$('#assignment').value}))if(v)u.searchParams.set(k,v);
 $('#linkOutput').textContent=u.href;};
 if($('#resume'))$('#resume').onclick=()=>{run=CaseAssessment.interrupt(AssessmentStore.draft());lang=run.language;persist();renderTask();};
 if($('#discard'))$('#discard').onclick=()=>{AssessmentStore.discard();setup();};
 history();tools();
}
function start(){
 if(!$('#sample').checked)return;
 if(AssessmentStore.draft()){status(t('resume'));return;}
 const code=$('#participant').value.trim();
 if(!/^[A-Za-z0-9_-]{3,80}$/.test(code)){status(t('codeError'));return;}
 const stored=AssessmentStore.participant(code);
 let form=$('#form').value;if($('#mode').value==='assessment'&&form==='practice'){form='A';}
 run=CaseAssessment.create({profession:$('#profession').value,form,mode:$('#mode').value,participantId:code,language:lang,assignment:$('#assignment').value,device:(matchMedia('(pointer:coarse)').matches?'touch':'pointer')+' '+innerWidth+'x'+innerHeight});
 if(!stored)status(t('storage'));persist();renderTask();
}
function renderTask(){
 chrome();$('#history').hidden=true;$('#tools').hidden=true;
 const tasks=CaseAssessment.tasks(run),index=tasks.findIndex(q=>!Object.hasOwn(run.answers,q.key));
 if(index<0){run=CaseAssessment.finish(run);const saved=AssessmentStore.save(run);if(!saved)status(t('storage'));viewing=AssessmentStore.read().find(r=>r.id===run.id)||run;run=null;return report(viewing);}
 const q=tasks[index],c=q.case;
 $('#workspace').innerHTML='<p class="muted">'+esc(tr(AssessmentCases.professions[run.profession].name))+' / '+esc(run.form)+' / '+t(run.mode==='practice'?'practice':'assessment')+'</p>'+
 '<progress max="'+tasks.length+'" value="'+index+'" aria-label="'+esc(t('observed'))+'"></progress><p>'+ (index+1)+' / '+tasks.length+'</p>'+
 '<h2 tabindex="-1" id="taskHeading">'+esc(tr(c.title))+'</h2><p>'+esc(tr(c.context))+'</p>'+
 c.evidence.map(e=>'<details data-evidence="'+e.id+'"><summary>'+esc(tr(e.label))+'</summary><p>'+esc(tr(e.text))+'</p></details>').join('')+
 '<form id="answerForm"><fieldset><legend>'+esc(tr(q.task.prompt))+'</legend>'+q.task.options.map(o=>'<label><input required type="radio" name="answer" value="'+o.id+'">'+esc(tr(o.text))+'</label>').join('')+'</fieldset><div class="toolbar"><button id="answerSubmit" class="primary">'+t('save')+'</button></div></form>'+
 '<div class="toolbar">'+button('help',t('help'))+button('saveLeave',t('leave'))+'</div><div id="helpText" role="status"></div>';
 document.querySelectorAll('[data-evidence]').forEach(el=>el.addEventListener('toggle',()=>{if(el.open&&run){run=CaseAssessment.observe(run,c.id,el.dataset.evidence);persist();}}));
 $('#answerForm').onsubmit=e=>{
 e.preventDefault();const input=$('input[name=answer]:checked');if(!input)return;
 run=CaseAssessment.answer(run,q.key,input.value);persist();
 if(run.mode==='practice'){
  feedback=q.task.options.find(o=>o.id===input.value);
  $('#answerForm').innerHTML='<div id="feedback"><strong>'+feedback.points+' / 2</strong><p>'+esc(tr(feedback.reason))+'</p>'+button('next',t('next'),true)+'</div>';
  $('#next').onclick=()=>{feedback=null;renderTask();};
 }else renderTask();
 };
 $('#help').onclick=()=>{run=CaseAssessment.assist(run);persist();$('#helpText').textContent=tr(q.task.options.find(o=>o.points===2).reason);};
 $('#saveLeave').onclick=()=>{if(persist()){setup();status(t('saved'));}};
 $('#taskHeading').focus();
}

function report(r){
 viewing=r;chrome();$('#history').hidden=false;$('#tools').hidden=false;
 const result=CaseAssessment.report(r),prof=AssessmentCases.professions[r.profession];
 $('#workspace').innerHTML='<h2 tabindex="-1" id="reportHeading">'+t('report')+'</h2><p>'+esc(tr(prof.name))+' / '+esc(r.form)+' / '+t(r.mode==='practice'?'practice':'assessment')+'</p>'+
 '<p class="notice">'+t('pending')+'. '+t('limits')+'</p>'+
 '<p class="report-meta">'+esc(r.participantId)+' / '+esc(r.rubricVersion)+' / '+esc(r.bankVersion)+' / '+esc(r.language)+'</p>'+
 '<p>'+t(r.assisted?'assisted':'independent')+'; '+t('interruptions')+': '+r.interruptions+'</p>'+
 '<p>'+t('observed')+': '+result.observed+' / '+result.total+'</p>'+
 result.criteria.map(c=>'<article class="criterion"><h3><span>'+esc(tr(prof.skills[c.id]))+'</span><span>'+(c.points===null?t('unobserved'):c.points+' / '+c.max)+'</span></h3>'+
 '<details><summary>'+t('detail')+'</summary>'+c.evidence.map(e=>'<div class="evidence-row"><strong>'+esc(tr(CaseAssessment.cases(r).find(c=>c.id===e.caseId).title))+' — '+e.points+' / 2</strong><p><strong>'+t('response')+':</strong> '+esc(tr(e.selected))+'</p><p><strong>'+t('source')+':</strong> '+esc(tr(e.sourceEvidence[0].text))+'</p><p>'+esc(tr(e.reason))+'</p></div>').join('')+'</details></article>').join('')+
 '<details><summary>'+t('review')+'</summary><ol start="0">'+AssessmentCases.anchors.map(a=>'<li>'+esc(tr(a))+'</li>').join('')+'</ol></details>'+
 '<div class="toolbar">'+button('newSession',t('newSession'),true)+button('print',t('print'))+button('downloadReport',t('downloadReport'))+'</div>';
 $('#newSession').onclick=()=>setup();$('#print').onclick=()=>{document.querySelectorAll('#workspace details').forEach(el=>el.open=true);window.print();};
 $('#downloadReport').onclick=()=>download('synapkor-assessment-'+r.id+'.json',JSON.stringify({format:'synapkor-assessment',version:1,attempts:[r]},null,2));
 history();tools();$('#reportHeading').focus();
}
function history(){
 $('#history').hidden=!!run;if(run)return;
 const rows=AssessmentStore.read().slice().reverse();
 $('#history').innerHTML=rows.length?'<h2>'+t('history')+'</h2>'+rows.map(r=>'<div class="history-row"><div><strong>'+esc(tr(AssessmentCases.professions[r.profession].name))+' / '+esc(r.form)+'</strong><span class="muted">'+esc(new Date(r.finishedAt).toLocaleString(lang))+' / '+t(r.mode==='practice'?'practice':'assessment')+'</span></div><button type="button" data-report="'+esc(r.id)+'">'+t('open')+'</button></div>').join(''):'';
 document.querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>{run=null;report(rows.find(r=>r.id===b.dataset.report));});
}
function tools(){
 $('#tools').hidden=!!run;if(run)return;
 $('#tools').innerHTML='<h2>'+t('tools')+'</h2><p class="muted">'+t('retention')+'</p><div class="toolbar">'+button('backup',t('backup'))+button('csv',t('csv'))+
 '<label>'+t('restore')+'<input id="restore" type="file" accept=".json,application/json"></label></div>'+
 '<details><summary>'+t('collect')+'</summary><p>'+t('teacherNote')+'</p><input id="collect" type="file" multiple accept=".json,application/json" aria-label="'+esc(t('collect'))+'"></details>'+
 '<div class="toolbar">'+button('delete',t('delete'))+'</div>';
 $('#backup').onclick=()=>download('synapkor-assessments.json',AssessmentStore.backup());
 $('#csv').onclick=()=>download('synapkor-evidence.csv',AssessmentStore.csv(),'text/csv;charset=utf-8');
 $('#restore').onchange=async e=>{
  const file=e.target.files?.[0];if(!file)return;
  const result=file.size<=2*1024*1024?AssessmentStore.import(await file.text()):{ok:false};setup();status(t(result.ok?'merged':'invalid'));
 };
 $('#collect').onchange=async e=>{
  const unique=new Map();let rejected=0;
  for(const file of Array.from(e.target.files||[]).slice(0,50)){
   try{
    if(file.size>2*1024*1024)throw Error('size');
    const b=JSON.parse(await file.text());
    if(b.format!=='synapkor-assessment'||b.version!==1||!Array.isArray(b.attempts)||b.attempts.length>120||!b.attempts.every(r=>CaseAssessment.valid(r,true)))throw Error('schema');
    for(const r of b.attempts)if(!unique.has(r.id))unique.set(r.id,r);
   }catch{rejected++;}
  }
  if(unique.size)download('synapkor-class-evidence.csv',AssessmentStore.csv([...unique.values()]),'text/csv;charset=utf-8');
  status(unique.size+' '+t('complete')+(rejected?' / '+rejected+' '+t('invalid'):''));e.target.value='';
 };
 $('#delete').onclick=()=>{
  const b=$('#delete');if(b.dataset.confirm!=='yes'){b.dataset.confirm='yes';b.textContent=t('confirm');return;}
  if(AssessmentStore.clear()){setup(false);status(t('deleted'));}else status(t('storage'));
 };
}
$('#language').onchange=()=>{lang=$('#language').value;const u=new URL(location.href);u.searchParams.set('lang',lang);window.history.replaceState(null,'',u);if(viewing)report(viewing);else setup();};
window.addEventListener('beforeunload',()=>{if(run?.status==='in-progress')persist();});
setup();
})();
