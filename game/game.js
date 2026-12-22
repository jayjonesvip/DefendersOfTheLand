'use strict';
const heroes = [
  ['Fist-O-Mite','Day skyline','#ffb26c','fist-o-mite'],
  ['Jaws O’ Death','Night skyline','#c5b3ff','jaws-o-death'],
  ['Flaming Head','Meteor shower','#ffdc50','flaming-head'],
  ['Super Perch','Lake Erie caves','#54f6df','super-perch']
];
const $ = id => document.getElementById(id);
const canvas=$('field'), ctx=canvas.getContext('2d'), menu=$('menu'), promptBox=$('prompt');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let width, playerX, y, velocity, gates, score, best, hero=0, state='menu', last=0, clock=0, elapsed=0;
let sound=true, retryAt=0, lastPaint=-1;
const sprites=[], cards=[], masks=[];
let spriteSize=0;
const pickupNames=['lightning bolts','burgers','stars','seashells'];
// The same opaque pixels define both the artwork and its collision area.
const pickups=[
  [
    '.........#####...',
    '........#www#....',
    '.......#wwy#.....',
    '......#wwyy#.....',
    '.....#wwyy#......',
    '....#wwyyy######.',
    '...#wwyyyyyyyyo#.',
    '..#wwyyyyyyyo##..',
    '.#yyyyyyyyyo#....',
    '.######yyyo#.....',
    '.....#yyyo#......',
    '.....#yyo#.......',
    '....#yyo#........',
    '...#yo#..........',
    '..#oo#...........',
    '..###............'
  ],[
    '.....#######.....',
    '...##ooooooo##...',
    '..#oyywyoywoyo#..',
    '.#oywyyyyyyyoyo#.',
    '.#ooooooooooooo#.',
    '#################',
    '#ggggggggggggggg#',
    '.#rrr###rrr###r#.',
    '#yyyyyyyyyyyyyyy#',
    '#bbbyyybbbbbyybb#',
    '.###byb#####bb##.',
    '.#ooooooooooooo#.',
    '..#yyyyyyyyyyy#..',
    '...###########...'
  ],[
    '........#........',
    '.......#w#.......',
    '.......#w#.......',
    '......#wwy#......',
    '......#wyy#......',
    '.#####wwyyy#####.',
    '#wwwwwwyyyyyyyyo#',
    '.#wyyyyyyyyyyyo#.',
    '..#yyyyyyyyyyo#..',
    '...#yyyyyyyyo#...',
    '....#yyyyyyo#....',
    '....#yyoyyyo#....',
    '...#yyo###yyo#...',
    '...#yo#...#yo#...',
    '..#oo#.....#oo#..',
    '..###.......###..'
  ],[
    '......#####......',
    '...###wwwww###...',
    '..#wwp#wwww#ww#..',
    '.#wwwp#wwwp#pww#.',
    '.#pwpp#wwpp#ppp#.',
    '#wp#ppp#pp#ppp#p#',
    '#wp#ppp#pp#ppp#p#',
    '#ppp#pp#pp#pp#pp#',
    '.#ppp#pppppp#pp#.',
    '..#prr#pppp#rr#..',
    '...#prr#pp#rr#...',
    '....#prrrrrr#....',
    '.....#wwwww#.....',
    '....#ppppppp#....',
    '.....#######.....'
  ]
].map(rows=>{
  const colors={'#':'#32183d',w:'#fffde2',y:'#ffda28',o:'#f88722',g:'#8aea41',r:'#e53257',b:'#8e3928',p:'#ff90c7'};
  const pixels=[];
  rows.forEach((row,j)=>[...row].forEach((symbol,i)=>{
    if(symbol!=='.')pixels.push([i-8,j-Math.floor(rows.length/2),colors[symbol]]);
  }));
  return pixels;
});
const {tone}=soundtrack;
const flyer=$('flyer'), portrait=flyer.getContext('2d');
function measureFlyer(){
  spriteSize=flyer.getBoundingClientRect().width*320/canvas.clientHeight;
}
function syncMusic(){
  soundtrack.sync(state==='menu'||state==='over'?-1:hero,state==='play');
}
function resize(){
  width=Math.round(320*canvas.clientWidth/canvas.clientHeight);
  const next=Math.min(100,Math.round(width*.245));
  if(gates)for(const gate of gates)gate.x+=next-playerX;
  playerX=next;
  if(!flyer.hidden)measureFlyer();
  canvas.width=width;canvas.height=320;
  ctx.imageSmoothingEnabled=false;
  if(state==='play')setState('paused');
  lastPaint=-1;
}
new ResizeObserver(resize).observe(canvas);
resize();

for(const [i,[name,world,color,file]] of heroes.entries()){
  const img=new Image();
  img.src='game/'+file+'.png';
  img.onload=()=>{
    lastPaint=-1;
    const sheet=document.createElement('canvas');
    sheet.width=256;sheet.height=64;
    const c=sheet.getContext('2d');
    c.drawImage(img,0,0);
    try{masks[i]=c.getImageData(0,0,256,64).data}
    catch(error){
      // Some browsers isolate adjacent file:// images from canvas readback.
      if(error.name!=='SecurityError')throw error;
    }
  };
  sprites.push(img);
  const button=document.createElement('button');
  button.className='hero';
  button.style.setProperty('--color',color);
  button.innerHTML='<canvas width="128" height="116" aria-hidden="true"></canvas><strong>'+name+'</strong><span>'+world+'</span>';
  button.onclick=()=>{
    hero=i;
    best=0;
    try{best=Number(localStorage.getItem('sky-dash-'+file))||0}catch{}
    tone(410,820,.2);
    reset();
    setState('ready');
  };
  $('choices').append(button);
  const card=button.firstChild.getContext('2d');
  card.imageSmoothingEnabled=false;
  const bg=document.createElement('canvas');
  bg.width=320;bg.height=320;
  scenery(bg.getContext('2d'),i,320,0);
  cards.push({card,bg});
}
const bonus=$('bonus');
let pickupTime=-1;
function showBonus(gate){
  pickupTime=elapsed;
  bonus.style.left=Math.round(gate.x)/width*100+'%';
  bonus.style.top=(pickupY(gate)-23)/320*100+'%';
  bonus.hidden=false;
  soundtrack.collect(hero);
}
function updateBonus(){
  if(bonus.hidden)return;
  const progress=(elapsed-pickupTime)/.72;
  if(progress>=1){bonus.hidden=true;return}
  bonus.style.transform='translate(-50%,-50%) translateY('+(reduce?0:-7*progress)+'dvh)';
  bonus.style.opacity=Math.min(1,(1-progress)*3);
}
const tip=$('flight-tip');
let awaitingFlap=false;
function reset(){
  bonus.hidden=true;
  y=145;velocity=0;score=0;elapsed=0;
  gates=[{x:playerX+Math.min(165,width-playerX+20),mid:153,gap:139}];
  $('score').textContent='0';
}
function setState(next){
  state=next;
  if(next==='ready'){
    awaitingFlap=true;
    tip.textContent=matchMedia('(pointer: coarse)').matches?'Tap screen to fly!':'Press space bar to fly!';
  }
  tip.hidden=!awaitingFlap||(next!=='ready'&&next!=='play');
  if(next==='over')prepareScorecard();
  else clearScorecard();
  lastPaint=-1;
  const choosing=next==='menu',ready=next==='ready',playing=next==='play',paused=next==='paused';
  syncMusic();
  flyer.hidden=choosing;
  if(ready)measureFlyer();
  if(choosing||next==='over')bonus.hidden=true;
  menu.hidden=!choosing;
  $('home').hidden=!choosing;
  $('change').hidden=choosing;
  $('score').hidden=choosing;
  $('pause').hidden=!playing;
  $('sharing').hidden=next!=='over';
  $('copy-score').hidden=true;
  $('share').textContent='Share score';
  promptBox.hidden=choosing||playing;
  promptBox.classList.toggle('ready',ready);
  if(ready)canvas.setAttribute('aria-label','Fly through gaps and collect '+pickupNames[hero]);
  if(promptBox.hidden)return;
  $('message').textContent=ready?heroes[hero][0]:paused?'Paused':score>0?'Nice flying!':'Good try!';
  $('detail').textContent=ready?'Collect '+pickupNames[hero]+'!':paused?'Ready to keep flying?':'Score '+score+'   Best '+best;
  $('go').textContent=ready?'Start ▶':paused?'Resume ▶':'Try again ▶';
}
function flap(){
  if(state==='menu'||performance.now()<retryAt)return;
  awaitingFlap=false;
  tip.hidden=true;
  if(state==='over')reset();
  if(state!=='play')setState('play');
  velocity=-107;
  soundtrack.flap(hero);
}
// Compose locally before the share gesture so the native sheet opens synchronously.
const saveCard=$('save-card');
let scorecard=null;
function clearScorecard(){
  if(scorecard)URL.revokeObjectURL(saveCard.href);
  $('share').disabled=false;
  saveCard.removeAttribute('href');
  saveCard.hidden=true;
  scorecard=null;
}
async function prepareScorecard(){
  const run=gates, id=hero, points=score;
  clearScorecard();
  $('share').disabled=true;
  try{
    await Promise.all([document.fonts.ready,sprites[id].decode()]);
    if(run!==gates||state!=='over')return;
    const card=document.createElement('canvas'), background=document.createElement('canvas');
    card.width=1200;card.height=630;
    background.width=610;background.height=320;
    scenery(background.getContext('2d'),id,610,0);
    const c=card.getContext('2d');
    c.imageSmoothingEnabled=false;
    c.drawImage(background,0,0,1200,630);
    const ink='#101132', gold='#ffdc43', accent=heroes[id][2];
    function rect(x,y,w,h,color){
      c.fillStyle=color;c.fillRect(x,y,w,h);
    }
    function label(text,x,y,size,color,outline=0){
      c.font=size+'px Pixel, monospace';
      c.textAlign='center';
      c.lineJoin='round';
      if(outline){
        c.strokeStyle=ink;c.lineWidth=outline;
        c.strokeText(text,x,y+5);
        c.strokeText(text,x,y);
      }
      c.fillStyle=color;c.fillText(text,x,y);
    }
    label('CLEVELAND',600,62,32,'#fff9dd',10);
    label('SKY DASH',600,147,76,gold,16);
    rect(550,192,556,331,ink);
    rect(558,200,540,306,accent);
    rect(565,207,526,292,'#1a1844');
    label(heroes[id][0].toUpperCase(),828,276,33,accent);
    rect(602,303,452,5,'#524e87');
    label('SCORE',828,363,26,'#fff9dd');
    label(String(points),828,468,Math.min(88,Math.floor(450/String(points).length)),gold,8);
    c.drawImage(sprites[id],0,0,64,64,123,160,384,384);
    rect(0,553,1200,77,ink);
    label('clevelandsuperheroes.com/game.html',600,607,24,'#fff9dd');
    const blob=await new Promise(resolve=>card.toBlob(resolve,'image/png'));
    if(!blob||run!==gates||state!=='over')return;
    scorecard=new File([blob],'sky-dash-'+heroes[id][3]+'-'+points+'.png',{type:'image/png'});
    saveCard.href=URL.createObjectURL(scorecard);
    saveCard.download=scorecard.name;
    saveCard.hidden=false;
  }catch{
    // A restricted canvas (e.g. file:// sprites) still allows text sharing.
  }finally{
    if(run===gates)$('share').disabled=false;
  }
}
$('sharing').onclick=event=>event.stopPropagation();
$('share').onclick=async()=>{
  const text='I scored '+score+' '+(score===1?'point':'points')+' as '+heroes[hero][0]+' in Cleveland Sky Dash! Can you beat my score?';
  const url='https://clevelandsuperheroes.com/game.html';
  const run=gates;
  if(navigator.share){
    try{
      const payload={title:'Cleveland Sky Dash',text,url};
      if(scorecard&&navigator.canShare?.({files:[scorecard]}))payload.files=[scorecard];
      await navigator.share(payload);
      return;
    }catch(error){
      if(error.name==='AbortError'||state!=='over'||run!==gates)return;
    }
  }
  const message=text+'\n'+url;
  try{
    await navigator.clipboard.writeText(message);
    if(state==='over'&&run===gates)$('share').textContent='Score copied!';
  }catch{
    if(state!=='over'||run!==gates)return;
    const field=$('copy-score');
    field.value=message;
    field.hidden=false;
    $('share').textContent='Select to copy';
    field.focus();
    field.select();
  }
};
$('go').onclick=()=>{
  if(state==='ready')setState('play');
  else flap();
};
promptBox.onclick=e=>{if(e.target!==$('go'))flap()};
canvas.onpointerdown=e=>{if(e.isPrimary&&e.button===0)flap()};
$('change').onclick=()=>{retryAt=0;setState('menu')};
$('pause').onclick=()=>setState('paused');
$('sound').onclick=()=>{
  sound=!sound;
  soundtrack.mute(!sound);
  syncMusic();
  $('sound').setAttribute('aria-pressed',String(sound));
  tone(440,880);
};
document.addEventListener('keydown',e=>{
  if(state==='menu')return;
  if(e.code==='Space'&&$('sharing').contains(e.target))return;
  if(e.code==='Space'){
    e.preventDefault();
    if(!e.repeat)flap();
  }
  if(e.key==='Escape'&&!e.repeat)setState(state==='play'?'paused':'menu');
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&state==='play')setState('paused');
});
function finish(){
  if(score>best){
    best=score;
    try{localStorage.setItem('sky-dash-'+heroes[hero][3],String(best))}catch{}
  }
  retryAt=performance.now()+330;
  tone(400,210,.25);
  setState('over');
}
function step(dt){
  // Give new players time to read the hint after pressing Start.
  if(awaitingFlap){y=Math.min(220,y+dt*28);return}
  elapsed+=dt;
  velocity=Math.min(155,velocity+355*dt);
  y+=velocity*dt;
  if(y<17){y=17;velocity=0}
  if(y>305){y=305;finish();return}
  // Double the starting speed over 45 seconds of active flight.
  const speed=54*(1+Math.min(1,elapsed/45));
  for(const gate of gates){
    gate.x-=dt*speed;
    if(Math.abs(gate.x-playerX)<21&&Math.abs(gate.mid-y)>gate.gap/2-7){
      finish();return;
    }
    if(!gate.collected&&touchesPickup(gate)){
      gate.collected=true;
      $('score').textContent=String(++score);
      showBonus(gate);
    }
  }
  if(gates[0].x<-24)gates.shift();
  let prev=gates.at(-1);
  while(prev.x<width+18){
    prev={x:prev.x+124,mid:Math.min(218,Math.max(102,prev.mid+Math.random()*96-48)),gap:139-Math.min(43,Math.floor(elapsed/2))};
    gates.push(prev);
  }
}
function obstacle(x,length,lower){
  ctx.save();
  ctx.translate(Math.round(x),lower?320:0);
  if(lower)ctx.scale(1,-1);
  const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  const edge='#0c1133';
  if(hero<2){
    const light=hero?'#b5a6f6':'#a5f9ff',base=hero?'#6757aa':'#267297';
    rect(-11,0,22,length-6,edge);
    rect(-8,0,16,length-7,base);
    for(let j=0;j<length-16;j++){
      rect(Math.abs(j%28-14)-8,j,3,1,light);
      rect(6-Math.abs(j%28-14),j,2,1,edge);
    }
    rect(-9,0,2,length-9,light);
    rect(-15,length-15,30,15,edge);
    rect(-13,length-13,26,11,'#f88133');
    rect(-13,length-13,26,2,'#fffcc1');
    for(let j=0;j<7;j++)for(let k=0;k<3;k++)rect(-12+k*9+j%7-2,length-11+j,4,1,'#ffeb4d');
  }else{
    const color=hero===3?['#114c70','#269ab3','#5bffdf']:['#733552','#d65a57','#ffa759'];
    for(let j=0;j<length;j+=3){
      const b=Math.min(14+Math.floor(2*Math.cos(j*.3)),3+Math.floor((length-j)*.55));
      rect(-b,j,b*2,3,edge);
      if(b>5){
        rect(-b+2,j,2*b-4,3,color[0]);
        rect(-b+2,j,Math.floor(b*.6),3,color[1]);
        rect(-b+2,j,2,3,color[2]);
        if(j%12===0)rect(1,j,4,3,edge);
      }
    }
  }
  ctx.restore();
}
function pickupY(gate){
  return Math.round(gate.mid+Math.sin(clock*4)*2);
}
function frameIndex(i){
  return reduce?0:Math.floor(clock*(i===0?4:8))%4;
}
function touchesPickup(gate){
  const dx=Math.round(gate.x)-playerX, dy=pickupY(gate)-y;
  const reach=spriteSize/2+9;
  if(Math.abs(dx)>reach||Math.abs(dy)>reach||!sprites[hero].naturalWidth)return false;
  const mask=masks[hero], frame=frameIndex(hero), scale=64/spriteSize;
  for(const [x,y] of pickups[hero]){
    const col=Math.floor(32+(dx+x+.5)*scale);
    const row=Math.floor(32+(dy+y+.5)*scale);
    if(col<0||col>=64||row<0||row>=64)continue;
    if(mask ? mask[(row*256+frame*64+col)*4+3]>0 : (col-32)**2+(row-32)**2<14**2)return true;
  }
  return false;
}
function drawSprite(c,i,x,y,size){
  const frame=frameIndex(i);
  if(sprites[i].naturalWidth)c.drawImage(sprites[i],frame*64,0,64,64,Math.round(x-size/2),Math.round(y-size/2),size,size);
}
function paint(){
  if(state==='menu'){
    scenery(ctx,4,width,clock);
    cards.forEach(({card,bg},i)=>{
      card.drawImage(bg,0,0,128,116);
      drawSprite(card,i,64,57+Math.sin(clock*3+i)*3,86);
    });
    return;
  }
  updateBonus();
  scenery(ctx,hero,width,clock);
  for(const gate of gates){
    obstacle(gate.x,Math.round(gate.mid-gate.gap/2),false);
    obstacle(gate.x,Math.round(320-gate.mid-gate.gap/2),true);
    if(!gate.collected){
      const left=Math.round(gate.x),top=pickupY(gate);
      for(const [x,y,color] of pickups[hero]){
        ctx.fillStyle=color;
        ctx.fillRect(left+x,top+y,1,1);
      }
    }
  }
  const bob=state==='ready'?Math.sin(clock*4)*4:0;
  // Keep the native sprite grid separate from the low-resolution scenery.
  portrait.clearRect(0,0,64,64);
  drawSprite(portrait,hero,32,32,64);
  flyer.style.left=playerX/width*100+'%';
  flyer.style.top=(y+bob)/320*100+'%';
}
function tick(now){
  const delta=Math.min(.05,(now-last)/1000);
  last=now;
  if(state==='play'){
    for(let t=delta;t>0&&state==='play';t-=1/120)step(Math.min(t,1/120));
  }
  if(!reduce&&state!=='paused'&&state!=='over')clock+=delta;
  if(lastPaint<0||state==='play'||(!reduce&&now-lastPaint>65&&['menu','ready'].includes(state))){
    paint();lastPaint=now;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
