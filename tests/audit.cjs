const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
 try {
 const url=process.env.AUDIT_URL||pathToFileURL(path.resolve('index.html')).href;
 const errors=[];
 for(const [w,answers] of [[375,[[0,1],[0,2],[0],[0],[0,2],[0,3],[2],[0,3],[0,2],[2,3]]],[1280,[[0],[3],[0,1],[2,3],[0,1,2],[1],[1],[2,3],[1]]],[320,[[3],[4],[4],[5],[5],[4],[5],[4],[5],[4]]]]){
 const p=await browser.newPage({viewport:{width:w,height:850},colorScheme:w===320?'dark':'light'});
 p.setDefaultTimeout(8000);
 p.on('pageerror',err=>{errors.push(err.message);console.error(err)});
 await p.goto(url);await p.evaluate(()=>localStorage.clear()); await p.reload();
 assert.equal(await p.locator('a').count(),0);
  await p.getByText('Узнать риски',{exact:true}).click();
 for(let [i,ans] of answers.entries()){
 assert(await p.locator('#next').isDisabled());
 if(w===375&&i===1){await p.click('#option-4');await p.click('#option-3');assert.equal(await p.locator('[aria-pressed=true]').count(),1)}
  if(w===1280&&i===2)assert.equal(await p.locator('#option-2').count(),0);
 if(i===answers.length-2&&w!==375)assert.equal(await p.locator('#option-0').count(),0);
 if(w===375){
 await p.click('.lesson > summary');await p.click('.slide-note summary');await p.evaluate(async()=>{let v=document.querySelector('video');v.muted=true;await v.play(); v.pause();if(v.duration!==21)throw Error('clip '+v.duration)});await p.click('.lesson > summary');}
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 for(let n of ans)await p.click('#option-'+n);
 if(w===375&&[5,7,9].includes(i))assert.equal(await p.locator('[aria-pressed=true]').count(),1);
 if(i===1){await p.reload();assert((await p.locator('.qmeta').textContent()).endsWith('из '+answers.length))}
 await p.click('#next');
 }
 assert.equal(await p.locator('h1').innerText(),'Ваш результат');
 assert(!/undefined|NaN|из 100/.test(await p.locator('body').innerText()));
 if(w===1280)assert.equal(await p.locator('.step').count(),0);
 else{
 await p.click('#self-pwd');
 if(w===375)assert.match(await p.innerText('#instruction-pwd .guidance'),/«Пароли»/);
 if(w===320)assert.match(await p.innerText('#instruction-pwd .guidance'),/Сначала уточните модель/);
 assert(await p.isVisible('#instruction-pwd .pause-here'));
 const count=await p.locator('#action-list .step').count();
 assert.equal(count,await p.locator('#action-list .guidance').count());
 assert.equal(count,new Set(await p.locator('#action-list .step').evaluateAll(cards=>cards.map(el=>el.id))).size);
 await p.selectOption('#check-pwd','ok');
 await p.check('#action-pwd .help-select input');
 const address=p.locator('input[name=address]').first();
 await p.locator('input[name=reply][value=email]').first().check();
 await address.fill('test@example.invalid');
 await p.selectOption('#choose-first','wifi');
 assert.equal(await address.inputValue(),'test@example.invalid');
 assert.equal(await p.locator('#action-list .step').first().getAttribute('id'),'action-wifi');
 assert.equal(await p.locator('#action-list .question-scene:visible').count(),1);
 assert(await p.isChecked('#action-pwd .help-select input'));
 await p.click('#self-wifi');
 await p.selectOption('#check-wifi','paused');
 assert.match(await p.innerText('#check-progress'),/проверено 1 из .*Отложено 1/);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await p.reload();
 assert.equal(await p.inputValue('#choose-first'),'wifi');
 assert.equal(await p.inputValue('#check-pwd'),'ok');
 assert.equal(await p.inputValue('#check-wifi'),'paused');
 await p.click('#self-pwd');assert(await p.isVisible('#instruction-pwd'));
 await p.click('#self-pwd');assert(!await p.isVisible('#instruction-pwd'));
 await p.selectOption('#choose-first','');
 if(w===375){
   await p.getByText('Изменить ответы',{exact:true}).click();
   for(let i=0;i<4;i++)await p.click('#next');
   await p.click('#option-5');
   for(let i=4;i<10;i++)await p.click('#next');
   assert.equal(await p.inputValue('#check-pwd'),'unknown');
   assert.equal(await p.inputValue('#check-wifi'),'paused');
   assert.equal(await p.locator('#action-pwd').count(),1);
 }
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }
 await p.reload(); assert.equal(await p.locator('h1').innerText(),'Ваш результат');
 await p.getByText('Очистить ответы',{exact:true}).click();assert.equal(await p.evaluate(()=>localStorage.getItem('co-express-v4')),null);
 for(const [route,n] of [['iphone',6],['samsung',5]]){
   await p.goto(new URL(route+'/index.html',url).href);
   assert.equal(await p.locator('[data-done]').count(),n);
   for(const card of await p.locator('article:has([data-done])').all()){
     const body=await card.innerText();
     assert(body.includes('Перед началом.') && body.indexOf('Как проверить')>body.indexOf('Перед началом.'));
   }
   await p.check('[data-done=code]'); await p.reload();
   assert.equal(await p.innerText('[data-status=code]'),'Вы проверили');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }
 await p.goto(new URL('wifi/index.html',url).href);
 assert.match(await p.innerText('fieldset:first-child legend'),/1. Кто меняет/);
 for(const [admin,expected] of [['Провайдер',/Спросите провайдера/],['Не знаю',/Пока ничего/],['Другой специалист',/Спросите специалиста/],['Я или кто-то из близких',/До изменений/]]){
   await p.check('input[name=admin][value="'+admin+'"]');
   assert.match(await p.innerText('#admin-guidance'),expected);
 }
 for (const route of ['guides/iphone-email/index.html','guides/iphone-wifi/index.html','iphone/full.html']){
   await p.goto(new URL(route,url).href);
   assert(await p.isVisible('h1'));
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' at '+w);
 }
 console.log('OK',w);await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
