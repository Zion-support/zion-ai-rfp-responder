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
const methodCopy={"en":"How the demo selects excerpts: it splits on periods, line breaks and semicolons. This can split abbreviations or decimal values (such as 99.9%). It ignores fragments of eight or fewer characters and lists only the first eight remaining fragments, showing at most 90 characters of each. The numbered Section suggestions follow position, not meaning. Compare every requirement against the original text; a missing or shortened excerpt is not proof that a requirement is absent or satisfied.","pt-BR":"Como a demonstração seleciona trechos: divide o texto por pontos, quebras de linha e pontos e vírgulas. Isso pode separar abreviaturas ou valores decimais (como 99.9%). Ignora fragmentos de até oito caracteres e lista apenas os oito primeiros fragmentos restantes, mostrando no máximo 90 caracteres de cada. Compare cada requisito com o texto original; um trecho omitido ou truncado não comprova que o requisito esteja ausente ou atendido.","es":"Cómo selecciona fragmentos la demostración: divide el texto por puntos, saltos de línea y punto y coma. Puede separar abreviaturas o valores decimales (como 99.9%). Ignora fragmentos de ocho caracteres o menos y muestra solo los ocho primeros fragmentos restantes, con un máximo de 90 caracteres de cada uno. Compara todos los requisitos con el texto original; un fragmento omitido o recortado no demuestra que un requisito esté ausente o cumplido.","fr":"Comment la démonstration sélectionne les extraits : elle découpe le texte aux points, sauts de ligne et points-virgules. Cela peut scinder des abréviations ou des valeurs décimales (comme 99.9%). Elle ignore les fragments de huit caractères ou moins et ne liste que les huit premiers fragments restants, dans la limite de 90 caractères chacun. Comparez chaque exigence au texte original : un extrait omis ou tronqué ne prouve pas qu’une exigence est absente ou satisfaite.","de":"So wählt die Demo Textausschnitte aus: Sie trennt nach Punkten, Zeilenumbrüchen und Semikolons. Dadurch können Abkürzungen oder Dezimalwerte (z. B. 99.9%) getrennt werden. Fragmente bis einschließlich acht Zeichen werden ignoriert; nur die ersten acht verbleibenden Fragmente werden mit höchstens 90 Zeichen pro Fragment angezeigt. Gleichen Sie jede Anforderung mit dem Originaltext ab: Ein ausgelassener oder gekürzter Ausschnitt belegt nicht, dass eine Anforderung fehlt oder erfüllt ist."};
function checkMethod(html,lang){
 assert.deepEqual([...html.matchAll(/<p class="lead" id="extraction-method">([^<]+)<\/p>/g)].map(m=>m[1]),[methodCopy[lang]]);
 assert.ok(html.includes('<textarea id="p" aria-describedby="extraction-method"'));
 assert.ok(html.indexOf('id="extraction-method"')<html.indexOf('id="p"'));
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.ok(script.includes('s.length>8')&&script.includes('.slice(0,8)')&&script.includes('r.slice(0,90)'));
}
const zeroContracts={
  "en": [
    "No excerpts were selected by the demo’s length filter. This does not mean requirements are absent or satisfied. No outline was generated. Review the complete original text manually; use only fictional or anonymized samples here.",
    "For example, short fictional items “SLA; ISO; 4h” all fall below the excerpt threshold. Review the original requirements, not just selected excerpts. The separate read-only procurement example does not assess eligibility or approve purchases; no RFP data is transferred.",
    "Practice a manual scope comparison in AI Procurement Copilot"
  ],
  "pt-BR": [
    "Nenhum trecho foi selecionado pelo filtro de comprimento da demonstração. Isso não significa que os requisitos estejam ausentes ou atendidos. Nenhum esboço foi gerado. Revise manualmente o texto original completo; use aqui apenas amostras fictícias ou anonimizadas.",
    "Por exemplo, os itens fictícios curtos “SLA; ISO; 4h” ficam todos abaixo do limite de comprimento dos trechos. Revise os requisitos originais, não apenas os trechos selecionados. O exemplo separado de compras, apenas para consulta, não decide habilitação nem aprova compras; nenhum dado do RFP é transferido.",
    "Praticar a comparação manual de escopo no AI Procurement Copilot"
  ],
  "es": [
    "El filtro de longitud de la demostración no seleccionó ningún fragmento. Esto no significa que los requisitos estén ausentes o cumplidos. No se generó ningún esquema. Revisa manualmente el texto original completo; utiliza aquí solo muestras ficticias o anonimizadas.",
    "Por ejemplo, los elementos ficticios breves «SLA; ISO; 4h» quedan por debajo del umbral de longitud de los fragmentos. Revisa los requisitos originales, no solo los fragmentos seleccionados. El ejemplo independiente de compras, solo de consulta, no determina la elegibilidad ni aprueba compras; no se transfieren datos del RFP.",
    "Practicar una comparación manual de alcance en AI Procurement Copilot"
  ],
  "fr": [
    "Le filtre de longueur de la démonstration n’a sélectionné aucun extrait. Cela ne signifie pas que les exigences sont absentes ou satisfaites. Aucune trame n’a été générée. Relisez manuellement le texte original complet ; utilisez ici uniquement des exemples fictifs ou anonymisés.",
    "Par exemple, les éléments fictifs courts « SLA; ISO; 4h » restent tous sous le seuil de longueur des extraits. Relisez les exigences originales, pas seulement les extraits sélectionnés. L’exemple distinct d’achat, en consultation seule, ne statue pas sur l’éligibilité et n’approuve aucun achat ; aucune donnée du RFP n’est transférée.",
    "S’exercer à la comparaison manuelle de périmètres dans AI Procurement Copilot"
  ],
  "de": [
    "Der Längenfilter der Demo hat keine Textausschnitte ausgewählt. Das bedeutet nicht, dass Anforderungen fehlen oder erfüllt sind. Es wurde keine Gliederung erstellt. Prüfen Sie den vollständigen Originaltext manuell; verwenden Sie hier nur fiktive oder anonymisierte Beispiele.",
    "Die kurzen fiktiven Einträge „SLA; ISO; 4h“ liegen beispielsweise alle unter der Längenschwelle für Textausschnitte. Prüfen Sie die Originalanforderungen, nicht nur ausgewählte Ausschnitte. Das separate Einkaufsbeispiel dient nur zur Ansicht, bewertet keine Eignung und genehmigt keine Einkäufe; RFP-Daten werden nicht übertragen.",
    "Einen manuellen Vergleich von Leistungsumfängen im AI Procurement Copilot üben"
  ]
};
const scopeURL=lang=>site+'/ai-procurement-copilot/'+(lang==='en'?'':'index-'+lang.toLowerCase()+'.html')+'#scope-example';
function checkZero(html,lang){
 const [warning,note,label]=zeroContracts[lang], target=scopeURL(lang);
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.ok(script.includes('if(reqs.length===0){o.style.display=\'block\';o.textContent='+JSON.stringify(warning)+';return;}'));
 assert.ok(html.includes('<p class="lead" id="manual-scope-note">'+note+'</p>'));
 assert.ok(html.includes('<a id="manual-scope-link" href="'+target+'" lang="'+lang+'" hreflang="'+lang+'" aria-describedby="manual-scope-note">'+label+'</a>'));
 assert.equal((html.match(/<a\b/g)||[]).length,lang==='en'?35:18);
 assert.ok(fs.readFileSync('README.md','utf8').includes(target));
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
  checkMethod(html,lang);
  checkZero(html,lang);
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
assert.throws(()=>checkMethod(pilotPT.replace(methodCopy['pt-BR'],'Extrai todos os requisitos com precisão.'),'pt-BR'));
assert.throws(()=>checkMethod(pilotPT.replace(/<p class="lead" id="extraction-method">[^<]+<\/p>/,''),'pt-BR'));
assert.throws(()=>checkMethod(pilotPT.replace('aria-describedby="extraction-method"',''),'pt-BR'));
assert.ok(fs.readFileSync('README.md','utf8').includes('not an exhaustive requirement inventory'));
console.log('Five excerpt-method contracts; three missing/false/inaccessible method mutants rejected');
assert.throws(()=>checkZero(pilotPT.replace('if(reqs.length===0)','if(false)'),'pt-BR'));
assert.throws(()=>checkZero(pilotPT.replace(scopeURL('pt-BR'),scopeURL('en')),'pt-BR'));
assert.throws(()=>checkZero(pilotEN.replace('aria-describedby="manual-scope-note"','aria-describedby="missing"'),'en'));
console.log('Five zero excerpt contracts and three negative mutants rejected');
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
 assert.equal(await input.getAttribute('aria-describedby'),'extraction-method');
 assert.equal(await page.locator('#extraction-method').innerText(),methodCopy[lang]);
 assert.equal(await page.locator('#extraction-method').isVisible(),true);
 await input.focus();await page.keyboard.press('Tab');assert.equal(await button.evaluate(e=>document.activeElement===e),true);
 await page.keyboard.press('Enter');assert.ok((await output.innerText()).length>0);
 const blankMessage=await output.innerText();
 for(const sample of ['SLA; ISO; 4h','12345678','...;\n;']){
  await input.fill(sample);assert.equal(await output.isVisible(),false);
  await input.focus();await page.keyboard.press('Tab');await page.keyboard.press('Enter');
  assert.equal(await output.innerText(),zeroContracts[lang][0]);
  assert.notEqual(await output.innerText(),blankMessage);
  assert.equal((await output.innerText()).split(status).length-1,0);
  assert.equal(await output.isVisible(),true);
 }
 await input.fill('12345678; 123456789');
 assert.equal(await output.isVisible(),false);
 await input.focus();await page.keyboard.press('Tab');await page.keyboard.press('Enter');
 assert.equal((await output.innerText()).split(status).length-1,1);
 assert.ok((await output.innerText()).includes('123456789'));
 assert.ok(!(await output.innerText()).includes(zeroContracts[lang][0]));
 console.log(file,width,'zero excerpts fail closed and eight/nine text-unit boundary');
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
 const boundarySample='4h SLA; Support availability 99.9% in window; '+'X'.repeat(95)+' MUST NOT OMIT; '+Array.from({length:9},(_,i)=>'Fictional requirement '+(i+1)).join(';');
 await input.fill(boundarySample);assert.equal(await output.isVisible(),false);
 await input.focus();await page.keyboard.press('Tab');await page.keyboard.press('Enter');
 const excerpts=await output.innerText();
 assert.equal(excerpts.split(status).length-1,8);
 assert.ok(excerpts.includes('Support availability 99')&&excerpts.includes('9% in window'));
 assert.ok(!excerpts.includes('99.9%')&&!excerpts.includes('4h SLA')&&!excerpts.includes('MUST NOT OMIT'));
 assert.ok(excerpts.includes('X'.repeat(90))&&!excerpts.includes('X'.repeat(91)));
 assert.ok(excerpts.includes('Fictional requirement 5')&&!excerpts.includes('Fictional requirement 6'));
 if(lang==='en')assert.deepEqual([...excerpts.matchAll(/-> Section (\d)/g)].map(m=>m[1]),['2','3','4','5','2','3','4','5']);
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
 const scope=scopeURL(lang),scopePage=scope.split('#')[0],scopeRequests=[];
 await page.route(scopePage,r=>{
  scopeRequests.push([r.request().method(),r.request().url(),r.request().postData()]);
  assert.equal(r.request().method(),'GET');assert.equal(r.request().postData(),null);
  return r.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h2 id="scope-example" tabindex="-1">Procurement scope fixture</h2><ol><li>One</li><li>Two</li><li>Three</li></ol></main></html>'});
 });
 await page.goto(start+'#demo');
 await page.locator('#demo:focus').waitFor();
 assert.equal(await input.inputValue(),'');
 const scopeLink=page.locator('#manual-scope-link');
 assert.equal(await scopeLink.getAttribute('href'),scope);
 assert.equal(await scopeLink.getAttribute('lang'),lang);
 assert.equal(await scopeLink.getAttribute('hreflang'),lang);
 assert.equal(await scopeLink.getAttribute('aria-describedby'),'manual-scope-note');
 assert.equal(await page.locator('#manual-scope-note').innerText(),zeroContracts[lang][1]);
 assert.equal(await scopeLink.innerText(),zeroContracts[lang][2]);
 await input.focus();await page.keyboard.press('Tab');assert.equal(await button.evaluate(e=>document.activeElement===e),true);
 await page.keyboard.press('Tab');assert.equal(await scopeLink.evaluate(e=>document.activeElement===e),true);
 await Promise.all([page.waitForURL(scope),page.keyboard.press('Enter')]);
 await page.locator('#scope-example:focus').waitFor();
 assert.equal(await page.locator('html').getAttribute('lang'),lang);
 assert.equal(await page.locator('ol li').count(),3);
 assert.equal(await page.locator('form,input,textarea,select,button').count(),0);
 assert.deepEqual(scopeRequests,[['GET',scopePage,null]]);
 await page.goBack();
 assert.equal(page.url(),start+'#demo');
 assert.equal(await input.inputValue(),'');
 assert.equal(await output.innerText(),'');
 assert.equal(await output.isVisible(),false);
 assert.equal(traffic.length,0);assert.equal(errors.length,0);
 console.log(file,width,'native manual procurement scope GET-only keyboard roundtrip');
 await page.close();console.log(file,width,'PASS; exact native CTA destinations and no external requests');
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
