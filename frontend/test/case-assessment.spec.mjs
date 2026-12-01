import { test,expect } from '@playwright/test';
test('assessment workspace completes an evidence-linked attempt and reopens it after reload',async({page},info)=>{
 await page.goto('/assessment.html?lang=en&profession=it&form=A');
 await expect(page.getByRole('heading',{name:'Case assessments',exact:true})).toBeVisible();
 await page.getByLabel('I can select this sample option').check();
 await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 for(let i=0;i<10;i++){
  await page.locator('details[data-evidence]').first().click();
  await page.locator('input[name="answer"]').first().check();
  await page.getByRole('button',{name:'Save answer',exact:true}).click();
 }
 await expect(page.getByRole('heading',{name:'Your evidence report'})).toBeVisible();
 await expect(page.locator('#workspace')).toContainText('Professional review pending');
 await expect(page.locator('.criterion')).toHaveCount(5);
 await page.locator('.criterion details').first().click();
 await expect(page.locator('#workspace')).toContainText('Your response');
 await expect(page.locator('#workspace')).toContainText('Source record');
 await page.screenshot({path:info.outputPath('assessment-report-desktop.png'),fullPage:true});
 await page.reload();
 await page.getByRole('button',{name:'Open report',exact:true}).first().click();
 await expect(page.getByRole('heading',{name:'Your evidence report'})).toBeVisible();
 expect(await page.evaluate(()=>AssessmentStore.read().length)).toBe(1);
});
test('all professions and languages remain usable on a narrow screen',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 for(const lang of ['ru','en','kk'])for(const profession of ['safety','barista','it','doctor']){
  await page.goto('/assessment.html?lang='+lang+'&profession='+profession+'&form=B');
  await expect(page.locator('h1')).not.toBeEmpty();
  if(await page.locator('#discard').count())await page.locator('#discard').click();
  await page.locator('#sample').check();
  await page.locator('#start').click();
  await expect(page.locator('input[name="answer"]')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.screenshot({path:info.outputPath('assessment-phone-kk.png'),fullPage:true});
});
test('draft resumes, help is recorded and keyboard selection works',async({page})=>{
 await page.goto('/assessment.html?lang=en&profession=safety');
 await page.locator('#sample').check();await page.locator('#start').click();
 await page.locator('input[name="answer"]').first().focus();await page.keyboard.press('Space');
 await page.locator('#answerSubmit').click();
 await page.reload();await page.getByRole('button',{name:'Resume unfinished assessment'}).click();
 await page.getByRole('button',{name:'Request help'}).click();
 expect(await page.evaluate(()=>AssessmentStore.draft().assisted)).toBe(true);
 expect(await page.evaluate(()=>AssessmentStore.draft().interruptions)).toBeGreaterThan(0);
 await page.locator('#saveLeave').click();
 await expect(page.getByRole('button',{name:'Resume unfinished assessment'})).toBeVisible();
});
test('practice gives feedback without adding an assessment-mode record',async({page})=>{
 await page.goto('/assessment.html?lang=en&profession=barista&mode=practice&form=practice');
 await page.locator('#sample').check();await page.locator('#start').click();
 await page.locator('input[name="answer"]').first().check();await page.locator('#answerSubmit').click();
 await expect(page.locator('#feedback')).toBeVisible();
 expect(await page.evaluate(()=>AssessmentStore.draft().mode)).toBe('practice');
 expect(await page.evaluate(()=>AssessmentStore.read().length)).toBe(0);
});

test('practice history reopens stored evidence and starts a separate drill from home',async({page})=>{
 await page.goto('/?lang=en');
 await page.evaluate(()=>{saveCareerResult('it',73,'guided','history-test',{skills:{analysis:40,syntax:80},caseId:'database-service',scoringVersion:2});renderCareerProfile();});
 await page.locator('.attempt-history summary').first().click();
 await expect(page.getByRole('button',{name:'Review attempt',exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Review attempt',exact:true}).first().click();
 await expect(page.locator('#attemptReview')).toContainText('73%');
 await page.locator('#attemptReview [data-history-drill]').first().click();
 await expect(page.locator('#practiceDrill')).toBeVisible();
 expect(await page.evaluate(()=>loadCareerProfile().professions.it.guided.runs)).toBe(1);
});

test('storage failure cannot falsely report a saved session',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError');};});
 await page.goto('/assessment.html?lang=en');
 await page.locator('#sample').check();await page.locator('#start').click();
 await page.locator('#saveLeave').click();
 await expect(page.locator('#status')).toContainText('not safely saved');
 await expect(page.locator('input[name="answer"]')).toHaveCount(3);
});
