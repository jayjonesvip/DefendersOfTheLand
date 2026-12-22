const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const path = require('node:path');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.BOOK_CHROMIUM || undefined});
  try {
    for (let i=0; i<4; i++) {
      const touch = i%2===1;
      const page = await browser.newPage({
        viewport:touch ? {width:390,height:844} : {width:1200,height:740},
        hasTouch:touch
      });
      const errors=[];
      page.on('pageerror',error=>errors.push(error));
      await page.clock.install();
      // Same-origin sprite access is required when exporting a scorecard.
      await page.route('https://game.test/**',route=>{
        const file=new URL(route.request().url()).pathname;
        return route.fulfill({path:path.join(__dirname,'../dist',file)});
      });
      await page.goto('https://game.test/game.html');
      await page.evaluate(()=>document.fonts.ready);
      const heroes=page.locator('.hero');
      assert.equal(await heroes.count(),4);
      await page.keyboard.press('Space');
      assert(await page.locator('#menu').isVisible());
      if(touch)await heroes.nth(i).tap();
      else await heroes.nth(i).click();
      assert.equal(await page.locator('#message').textContent(),await heroes.nth(i).locator('strong').textContent());
      await page.locator('#sound').click();
      assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
      const flap=()=>touch?page.touchscreen.tap(190,355):page.keyboard.press('Space');
      const tip=page.locator('#flight-tip');
      assert.equal(await tip.textContent(),touch?'Tap screen to fly!':'Press space bar to fly!');
      assert(await tip.isVisible());
      if(i<2){
        await page.locator('#go').click();
        await page.clock.runFor(450);
        assert(await tip.isVisible());
      }
      await flap();
      assert(await tip.isHidden());
      await page.locator('#pause').click();
      assert.equal(await page.locator('#message').textContent(),'Paused');
      await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+500)));
      await flap();
      const speeds=await page.evaluate(()=>{
        function measure(){
          const gate=gates[0], start=gate.x;
          step(1/120);
          return Math.round((start-gate.x)*120);
        }
        const samples=[0,22.5,45,90].map(seconds=>{
          elapsed=seconds;
          return measure();
        });
        reset();
        samples.push(measure());
        reset();
        return samples;
      });
      assert.deepEqual(speeds,[54,81,108,108,54]);
      // Pass a whole gate above its pickup, then collide and stay in contact.
      const results=await page.evaluate(()=>{
        const sounds=[];
        const collect=soundtrack.collect;
        soundtrack.collect=id=>{sounds.push(id);collect(id)};
        const gate=gates[0];
        gate.x=playerX+40;
        gate.mid=155;
        for(let k=0;k<180;k++){
          y=113;velocity=0;step(1/120);
        }
        const missed=[score,!!gate.collected,state,bonus.hidden,sounds.length];
        gate.x=playerX;
        y=155;
        for(let k=0;k<10;k++)step(1/120);
        const hit=[score,gate.collected,state,bonus.hidden,sounds];
        soundtrack.collect=collect;
        elapsed+=.75;
        updateBonus();
        const expired=bonus.hidden;
        reset();
        return {missed,hit,expired};
      });
      assert.deepEqual(results,{missed:[0,false,'play',true,0],hit:[1,true,'play',false,[i]],expired:true});
      await flap();
      for(let j=0;j<6;j++){
        await page.clock.runFor(600);
        await flap();
      }
      assert.equal(await page.locator('#score').textContent(),'1');
      await page.clock.runFor(2600);
      const finalScore=await page.locator('#score').textContent();
      assert(Number(finalScore)>=1);
      assert.equal(await page.locator('#detail').textContent(),'Score '+finalScore+'   Best '+finalScore);
      assert(await tip.isHidden());
      await page.locator('#save-card').waitFor({state:'visible',timeout:5000});
      const heroName=await heroes.nth(i).locator('strong').textContent();
      await page.evaluate(mode=>{
        window.shares=[];
        Object.defineProperty(navigator,'canShare',{value:()=>mode===0});
        Object.defineProperty(navigator,'share',{value:mode<2?async data=>{
          window.shares.push({url:data.url,text:data.text,file:data.files?.[0]?.name||null});
          if(mode===1)throw new DOMException('Cancelled','AbortError');
        }:undefined});
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
          if(mode===3)throw new Error('Denied');
          window.shares.push({text});
        }}});
      },i);
      await page.locator('#share').evaluate(button=>button.click());
      const shares=await page.evaluate(()=>window.shares);
      assert.equal(shares.length,i===3?0:1);
      if(i===0)assert.equal(shares[0].file,'sky-dash-fist-o-mite-'+finalScore+'.png');
      if(i===1)assert.equal(shares[0].file,null);
      const text=i===3?await page.locator('#copy-score').inputValue():shares[0].text;
      assert(text.includes('I scored '+finalScore+' ')&&text.includes(heroName));
      assert((shares[0]?.url||text).endsWith('https://clevelandsuperheroes.com/game.html'));
      assert(await page.locator('#share').isVisible());
      assert.equal(await page.locator('#copy-score').isVisible(),i===3);
      await page.locator('#go').evaluate(button=>button.click());
      assert(await page.locator('#share').isHidden());
      assert.equal(await page.locator('#score').textContent(),'0');
      assert(await page.locator('#pause').isVisible());
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      assert(await page.locator('#menu').isVisible());
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('PASS: all four heroes, touch and Space, pause, score, best, retry and return.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
