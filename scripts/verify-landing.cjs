const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist'),site=require('../content/site.json');
const ids=['origins','book-two','book-three','book-four','book-five','book-six','book-seven'];
const signupUrl=require('../landing-settings.cjs').signupUrl;
const server=http.createServer((req,res)=>{const file=path.resolve(out,'.'+decodeURIComponent(req.url.split('?')[0]));if(!file.startsWith(out+path.sep)){res.writeHead(403).end();return;}try{res.setHeader('Content-Security-Policy',"script-src 'self' 'unsafe-inline'; connect-src 'self'");res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf'})[path.extname(file)]||'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
function contrast(a,b){const luminance=hex=>{let h=hex.trim().slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.BOOK_CHROMIUM?{executablePath:process.env.BOOK_CHROMIUM}:{})});
  const base=`http://127.0.0.1:${server.address().port}`,errors=[];
  for(const dark of [false,true]){
   const context=await browser.newContext({reducedMotion:'reduce'});
   await context.addInitScript(value=>localStorage.setItem('defenders-book-settings-v1',JSON.stringify({size:20,dark:value})),dark);
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   for(const width of [320,390,768,820,1200,1440]){
    await page.setViewportSize({width,height:900});await page.goto(base+'/index.html');await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Landing overflow: ${width}, dark=${dark}`);
    assert.equal(await page.locator('h1').count(),1);
    const links=selector=>page.locator(selector).evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
    assert.deepEqual(await links('.hero-primary a'),['origins-chapter-1.html',site.paperback.url]);
    assert.deepEqual(await links('.home-shelf a'),ids.map(id=>id+'.html'));
    assert.equal(await page.locator('.home-shelf li:last-child strong').textContent(),'New');
    assert.equal(await page.locator('.home-shelf strong').count(),1);
    assert.equal(await page.locator('#shelf-title').textContent(),'Seven books. One adventure.');
    assert.equal(await page.locator('.home-shelf').evaluate(n=>n.scrollWidth>n.clientWidth),width<1100);
    assert.deepEqual(await links('.home-tiles a'),['characters.html','web-comics.html','game.html','map.html']);
    assert.deepEqual(await links('.home-art'),['1990-vault.html']);
    assert.equal(await page.locator('.launch-signup').count(),signupUrl?1:0);
    if(signupUrl)assert.equal(await page.locator('.launch-signup a').getAttribute('href'),new URL(signupUrl).href);
    assert.equal(await page.locator('.will-reveal').count(),0);
    assert(await page.locator('img').evaluateAll(images=>images.every(i=>i.width>0&&i.hasAttribute('width')&&i.hasAttribute('height'))));
    assert.equal(await page.locator('.hero-primary a').last().getAttribute('rel'),'noopener');
    const pairs=await page.evaluate(()=>{const s=getComputedStyle(document.body),v=p=>s.getPropertyValue(p).trim();return [[v('--ink'),v('--paper')],[v('--muted'),v('--paper')],[v('--accent'),v('--paper')],[v('--ink'),v('--launch-surface')],[v('--muted'),v('--launch-surface')],['#fff7e9',v('--launch-night')],['#c2cdd0',v('--launch-night')],[v('--launch-sun'),v('--launch-night')]];});
    for(const pair of pairs)assert(contrast(...pair)>=4.5,`Text contrast below AA: ${pair}`);
    if(width<760){
     const art=await page.locator('.hero-art').boundingBox(),actions=await page.locator('.hero-primary').boundingBox();
     assert(art.width<=width,'World artwork fits mobile viewport');
     assert(actions.y+actions.height<=art.y,'Discovery links appear before artwork on mobile');
    }
    const toggle=page.locator('#nav-toggle'),summary=page.locator('.nav-explore summary');
    if(width<=800)await toggle.click();
    assert.equal(await page.locator('#site-navigation a:visible').count(),5);
    await summary.focus();await page.keyboard.press('Enter');
    assert.equal(await page.locator('#site-navigation a:visible').count(),11);
    await page.keyboard.press('Tab');await page.keyboard.press('Escape');
    assert(await summary.evaluate(n=>n===document.activeElement&&!n.parentElement.open));
    if(width<=800){
     await page.keyboard.press('Escape');
     assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(n=>n===document.activeElement));
    }
   }
   await page.locator('#theme').click();assert.equal(await page.locator('body').evaluate(n=>n.classList.contains('dark')),!dark);
   await page.goto(base+'/author.html#how-the-books-are-made');
   assert(await page.locator('#how-the-books-are-made').isVisible());
   assert((await page.locator('#how-the-books-are-made').innerText()).includes('AI tools in developing the text and illustrations'));
   await context.close();
  }
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const staticPage=await nojs.newPage();await staticPage.goto(base+'/index.html');
  await staticPage.locator('.nav-explore summary').click();
  assert.equal(await staticPage.locator('#site-navigation a:visible').count(),11);
  assert.equal(await staticPage.locator('.home-shelf a:visible').count(),7);
  assert(await staticPage.locator('[data-reveal]').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).opacity==='1')));
  assert.equal(await staticPage.locator('.launch-signup').count(),signupUrl?1:0);
  await nojs.close();
  const blocked=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage unavailable');}}));
  const blockedPage=await blocked.newPage();blockedPage.on('pageerror',e=>errors.push(e.message));await blockedPage.goto(base+'/index.html');
  await blockedPage.locator('#nav-toggle').click();
  assert(await blockedPage.locator('.nav-free').isVisible());
  await blocked.close();
  const motion=await browser.newContext({viewport:{width:1200,height:800},reducedMotion:'no-preference'});
  const page=await motion.newPage();await page.goto(base+'/index.html');
  assert(await page.locator('.will-reveal').count()>0,'Enable progressive scroll reveal when appropriate');
  for(const node of await page.locator('[data-reveal]').all())await node.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelectorAll('.will-reveal').length===0);
  await motion.close();assert.deepEqual(errors,[]);
  console.log('PASS: landing themes, AA text-color pairs, 320–1440px layouts, book order/copy/links, reserved image sizes, menu keyboard behavior, no-JS and reduced-motion fallbacks.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(error=>{console.error(error);process.exitCode=1});
