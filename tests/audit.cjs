const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true});
 try {
 const url=pathToFileURL(path.resolve('index.html')).href;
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
 await p.click('.lesson summary');await p.evaluate(async()=>{let v=document.querySelector('video');v.muted=true;await v.play(); v.pause();if(v.duration!==21)throw Error('clip '+v.duration)});await p.click('.lesson summary');}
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
 await p.click('#self-pwd');assert((await p.locator('#instruction-pwd').innerText()).includes('Пароли'));
 if(w===375){await p.check('#instruction-pwd input');await p.reload();await p.click('#self-pwd');assert(await p.isChecked('#instruction-pwd input'));await p.locator('#instruction-pwd').scrollIntoViewIfNeeded();await p.click('#self-pwd');assert(!await p.isVisible('#instruction-pwd'))}
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }
 await p.reload(); assert.equal(await p.locator('h1').innerText(),'Ваш результат');
 await p.getByText('Очистить ответы',{exact:true}).click();assert.equal(await p.evaluate(()=>localStorage.getItem('co-express-v4')),null);
 console.log('OK',w);await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
