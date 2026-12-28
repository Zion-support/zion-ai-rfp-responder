const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const cases=[
['index.html','en','NOT VERIFIED','index-pt-br.html','/en/discovery/#dq'],
['index-pt-br.html','pt-BR','NÃO VERIFICADO','index-es.html','/pt/discovery/#dq'],
['index-es.html','es','NO VERIFICADO','index-fr.html','/es/discovery/#dq'],
['index-fr.html','fr','NON VÉRIFIÉ','index-de.html','/fr/discovery/#dq'],
['index-de.html','de','NICHT GEPRÜFT','index.html','/de/discovery/#dq']
];
const site='https://ziontechgroup.com';
const plans=site+'/en/plans/';
const accessibility=lang=>site+'/zion-ai-accessibility-auditor/'+(lang==='en'?'':lang==='pt-BR'?'index-pt.html':'index-'+lang+'.html')+'#review';
const pilotLabel={"en":"AI pilot evidence review","pt-BR":"Revisão de evidências para piloto de IA","es":"Revisión de evidencias para un piloto de IA","fr":"Revue des justificatifs d’un pilote IA","de":"Nachweisprüfung für einen KI-Pilotversuch"};
const pilotDescription={"en":"Fictional checklist for questions to discuss with a qualified reviewer. No eligibility decision, compliance certification or approval; no RFP data is transferred.","pt-BR":"Checklist fictício de perguntas para discutir com uma pessoa qualificada. Não decide habilitação, certifica conformidade nem concede aprovação; nenhum dado do RFP é transferido.","es":"Lista ficticia de preguntas para tratar con una persona cualificada. No decide la elegibilidad, certifica el cumplimiento ni concede aprobación; no se transfieren datos del RFP.","fr":"Liste fictive de questions à examiner avec une personne qualifiée. Elle ne statue pas sur l’éligibilité, ne certifie pas la conformité et ne vaut pas approbation ; aucune donnée du RFP n’est transférée.","de":"Fiktive Checkliste für Fragen an eine qualifizierte prüfende Person. Keine Entscheidung über die Eignung, keine Konformitätszertifizierung oder Freigabe; keine RFP-Daten werden übertragen."};
const pilotURL=lang=>site+'/ai-compliance-auditor/'+(lang==='en'?'':(lang==='pt-BR'?'pt':lang)+'/')+'#review';
function checkPilot(html,lang){
 const href=pilotURL(lang);
 assert.ok(html.includes('id="pilot-evidence-review" href="'+href+'" lang="'+lang+'" hreflang="'+lang+'"'));
 assert.equal((html.match(/id="pilot-evidence-review"/g)||[]).length,1);
 assert.ok(html.includes(pilotLabel[lang]));
 assert.ok(html.includes(pilotDescription[lang]));
 assert.doesNotMatch(html,/EU AI Act and GDPR readiness checks for AI systems\./);
 assert.ok(fs.readFileSync('README.md','utf8').includes(href));
}
function checkCTA(){
 for(const [file,lang,, ,discovery] of cases){
  const html=fs.readFileSync(path.join(process.cwd(),file),'utf8');
  const links=[...html.matchAll(/<a[^>]*href="(https:\/\/ziontechgroup\.com(?:\/[a-z-]+)?\/discovery\/#dq)"([^>]*)>/g)];
  assert.equal(links.length,lang==='en'?2:3,file);
  for(const [,href,attrs] of links){
   assert.equal(href,site+discovery,file);
   assert.match(attrs,new RegExp('hreflang="'+lang+'"'),file);
  }
  checkPilot(html,lang);
  const review=accessibility(lang);
  assert.ok(html.includes('id="accessibility-planner" href="'+review+'" lang="'+lang+'" hreflang="'+lang+'"'));
  assert.equal((html.match(/id="accessibility-planner"/g)||[]).length,1);
  assert.ok(fs.readFileSync('README.md','utf8').includes(review));
  assert.doesNotMatch(html,/WCAG accessibility scanning and fix guidance/);
  assert.doesNotMatch(fs.readFileSync('README.md','utf8'),/AI-assisted RFP response generation/);
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(script.match(/https:\/\/ziontechgroup\.com(?:\/[a-z-]+)?\/discovery\/#dq/g),[site+discovery],file);
  const planLinks=[...html.matchAll(/<a[^>]*href="(https:\/\/ziontechgroup\.com(?:\/[a-z-]+)?\/plans\/)"([^>]*)>/g)];
  if(lang==='en'){
   assert.equal(planLinks.length,1,file);
   assert.equal(planLinks[0][1],plans,file);
   assert.match(planLinks[0][2],/hreflang="en"/,file);
  }else assert.equal(planLinks.length,0,file);
 }
 console.log('Five locale CTA contracts passed');
}
checkCTA();
const pilotEN=fs.readFileSync('index.html','utf8'), pilotPT=fs.readFileSync('index-pt-br.html','utf8');
const oldClaim=pilotEN.replace(pilotDescription.en,'EU AI Act and GDPR readiness checks for AI systems.');
assert.notEqual(oldClaim,pilotEN);assert.throws(()=>checkPilot(oldClaim,'en'));
const wrongPilot=pilotPT.replace(pilotURL('pt-BR'),pilotURL('en'));
assert.notEqual(wrongPilot,pilotPT);assert.throws(()=>checkPilot(wrongPilot,'pt-BR'));
console.log('Two negative pilot capability and language mutations rejected');
if(!process.argv.includes('--static-only')) (async()=>{
const {chromium}=require('playwright');
const browser=await chromium.launch();
try {
for(const [file,lang,status,next,discovery] of cases) for(const width of [200,390,1366]){
 const page=await browser.newPage({viewport:{width,height:900}});
 let traffic=[],errors=[];
 await page.route('http**/*',r=>{traffic.push(r.request().url());return r.abort()});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(path.join(process.cwd(),file)).href);
 assert.equal(await page.locator('html').getAttribute('lang'),lang);
 await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.className),'skip-link');
 await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'main-content');
 const input=page.locator('#p'),output=page.locator('#o'),button=page.locator('#demo button');
 assert.equal(await input.getAttribute('id'),'p');
 await input.focus();await page.keyboard.press('Tab');assert.equal(await button.evaluate(e=>document.activeElement===e),true);
 await page.keyboard.press('Enter');assert.ok((await output.innerText()).length>0);
 const example=Array.from({length:10},(_,i)=>'Example requirement number '+i).join(';')+'; <img src=x onerror=alert(1)> test';
 await input.fill(example);assert.equal(await output.isVisible(),false);
 await input.focus();await page.keyboard.press('Tab');await page.keyboard.press('Enter');
 assert.equal((await output.innerText()).split(status).length-1,8);
 await input.fill('<img src=x onerror=alert(1)> test; '+'X'.repeat(110));assert.equal(await output.isVisible(),false);
 await input.focus();await page.keyboard.press('Tab');await page.keyboard.press('Enter');
 assert.match(await output.innerText(),/<img src=x onerror=alert\(1\)>/);
 assert.equal(await output.locator('img').count(),0);
 assert.equal((await output.innerText()).split(status).length-1,2);
 assert.ok((await output.innerText()).includes(site+discovery));
 assert.ok(await page.locator('a[href$="'+discovery+'"]').count()>0);
 assert.equal(await page.locator('.languages a[aria-current="page"]').getAttribute('hreflang'),lang);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,file+' overflow '+width);
 await page.locator('.languages a[href="'+next+'"]').click();
 assert.equal(path.basename(new URL(page.url()).pathname),next);
 assert.equal(traffic.length,0);assert.equal(errors.length,0);
 // Preserve the strict no-network demo assertion above; intercept only verified navigation routes now.
 const start=pathToFileURL(path.join(process.cwd(),file)).href;
 const discoveryUrl=site+discovery;
 const discoveryPage=discoveryUrl.split('#')[0];
 const discoveryCanonical=lang==='pt-BR'?site+'/discovery/':discoveryPage;
 const navigation=[];
 await page.route(discoveryPage,r=>{
  navigation.push([r.request().method(),r.request().url()]);
  if(r.request().method()!=='GET')return r.abort();
  return r.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+discoveryCanonical+'"></head><main><h1>Discovery fixture</h1><section id="dq"><h2>Priorities</h2></section></main></html>'});
 });
 for(let i=0;i<(lang==='en'?2:3);i++){
  await page.goto(start);
  const link=page.locator('a[href="'+discoveryUrl+'"]').nth(i);
  assert.equal(await link.getAttribute('hreflang'),lang);
  await Promise.all([page.waitForURL(discoveryUrl),link.press('Enter')]);
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),discoveryCanonical);
  assert.equal(await page.locator('#dq').count(),1);
 }
 if(lang==='en'){
  await page.route(plans,r=>{
   navigation.push([r.request().method(),r.request().url()]);
   if(r.request().method()!=='GET')return r.abort();
   return r.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="en"><head><link rel="canonical" href="'+plans+'"></head><main><h1>Plans fixture</h1></main></html>'});
  });
  await page.goto(start);
  const plan=page.locator('a[href="'+plans+'"]');
  assert.equal(await plan.getAttribute('hreflang'),'en');
  await Promise.all([page.waitForURL(plans),plan.press('Enter')]);
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),plans);
 }
 assert.equal(navigation.length,3);
 assert.ok(navigation.every(([m,u])=>m==='GET' && (u===discoveryPage||u===plans)));
 assert.equal(traffic.length,0);assert.equal(errors.length,0);
 // New separate accessibility planning handoff; no real requirements or output transfer.
 const review=accessibility(lang), reviewPage=review.split('#')[0];
 const reviewRequests=[];
 await page.route(reviewPage,r=>{
  reviewRequests.push([r.request().method(),r.request().url(),r.request().postData()]);
  assert.equal(r.request().method(),'GET');
  assert.equal(r.request().postData(),null);
  return r.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h1 id="review">Accessibility review fixture</h1></main></html>'});
 });
 await page.goto(start+'#demo');
 await page.locator('#demo:focus').waitFor();
 assert.equal(await input.inputValue(),'');
 assert.equal(await output.innerText(),'');
 assert.equal(await output.isVisible(),false);
 const reviewLink=page.locator('#accessibility-planner');
 assert.equal(await reviewLink.getAttribute('lang'),lang);
 assert.equal(await reviewLink.getAttribute('hreflang'),lang);
 assert.equal(await reviewLink.getAttribute('href'),review);
 for(let i=0;i<24;i++){
  await page.keyboard.press('Tab');
  if(await reviewLink.evaluate(e=>e===document.activeElement))break;
 }
 assert.equal(await reviewLink.evaluate(e=>e===document.activeElement),true);
 await Promise.all([page.waitForURL(review),page.keyboard.press('Enter')]);
 assert.equal(await page.locator('html').getAttribute('lang'),lang);
 assert.equal(await page.locator('#review').count(),1);
 assert.deepEqual(reviewRequests,[['GET',reviewPage,null]]);
 await page.goBack();
 assert.equal(page.url(),start+'#demo');
 assert.equal(await input.inputValue(),'');
 assert.equal(await output.innerText(),'');
 assert.equal(await output.isVisible(),false);
 assert.equal(traffic.length,0);assert.equal(errors.length,0);
 console.log(file,width,'native manual accessibility planner GET-only keyboard roundtrip, blank RFP unchanged');
 const pilot=pilotURL(lang), pilotPage=pilot.split('#')[0], pilotRequests=[];
 await page.route(pilotPage,r=>{
  pilotRequests.push([r.request().method(),r.request().url(),r.request().postData()]);
  assert.equal(r.request().method(),'GET');assert.equal(r.request().postData(),null);
  return r.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+pilotPage+'"></head><main><form method="dialog" id="review" tabindex="-1"><h1>Pilot evidence fixture</h1><input type="checkbox"><input type="checkbox"><input type="checkbox"><input type="checkbox"><div id="open"></div></form></main></html>'});
 });
 await page.goto(start+'#demo');
 await page.locator('#demo:focus').waitFor();
 const pilotLink=page.locator('#pilot-evidence-review');
 assert.equal(await pilotLink.getAttribute('href'),pilot);
 assert.equal(await pilotLink.getAttribute('lang'),lang);
 assert.equal(await pilotLink.getAttribute('hreflang'),lang);
 for(let i=0;i<30;i++){
  await page.keyboard.press('Tab');
  if(await pilotLink.evaluate(e=>e===document.activeElement))break;
 }
 assert.equal(await pilotLink.evaluate(e=>e===document.activeElement),true);
 assert.equal(await pilotLink.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
 await Promise.all([page.waitForURL(pilot),page.keyboard.press('Enter')]);
 await page.locator('#review:focus').waitFor();
 assert.equal(await page.locator('html').getAttribute('lang'),lang);
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),pilotPage);
 assert.equal(await page.locator('#review input[type=checkbox]').count(),4);
 assert.equal(await page.locator('#review input:checked').count(),0);
 assert.equal(await page.locator('#open').innerText(),'');
 assert.deepEqual(pilotRequests,[['GET',pilotPage,null]]);
 await page.goBack();
 assert.equal(page.url(),start+'#demo');
 assert.equal(await input.inputValue(),'');
 assert.equal(await output.innerText(),'');
 assert.equal(await output.isVisible(),false);
 assert.equal(traffic.length,0);assert.equal(errors.length,0);
 console.log(file,width,'native pilot evidence GET-only keyboard roundtrip, no RFP data transferred');
 await page.close();console.log(file,width,'PASS; exact native CTA destinations and no external requests');
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
