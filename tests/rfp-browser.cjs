const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const cases=[
['index.html','en','NOT VERIFIED','index-pt-br.html','/discovery/#dq'],
['index-pt-br.html','pt-BR','NÃO VERIFICADO','index-es.html','/pt/discovery/#dq'],
['index-es.html','es','NO VERIFICADO','index-fr.html','/es/discovery/#dq'],
['index-fr.html','fr','NON VÉRIFIÉ','index-de.html','/fr/discovery/#dq'],
['index-de.html','de','NICHT GEPRÜFT','index.html','/de/discovery/#dq']
];
(async()=>{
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
 assert.ok(await page.locator('a[href$="'+discovery+'"]').count()>0);
 assert.equal(await page.locator('.languages a[aria-current="page"]').getAttribute('hreflang'),lang);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,file+' overflow '+width);
 await page.locator('.languages a[href="'+next+'"]').click();
 assert.equal(path.basename(new URL(page.url()).pathname),next);
 assert.equal(traffic.length,0);assert.equal(errors.length,0);
 await page.close();console.log(file,width,'PASS');
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
