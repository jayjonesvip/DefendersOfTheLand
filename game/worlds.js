// Draw scenery on a 320-pixel-high grid. Seeded details stay put as the camera moves.
function scenery(ctx, world, w, time) {
  const day=world===0, night=world===1, space=world===2, water=world===3, menu=world===4;
  let seed=327;
  const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
  function box(x,y,a,b,color){
    ctx.fillStyle=color;
    ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b));
  }
  function disc(x,y,r,color){
    for(let j=-r;j<=r;j++){
      const dx=Math.round(Math.sqrt(r*r-j*j));
      box(x-dx,y+j,2*dx+1,1,color);
    }
  }
  function fade(y,h,colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    box(0,y,w,h,g);
  }
  fade(0,320,[
    ['#2686e4','#56cdf9','#b2f5ff','#fff8bd'],
    ['#0a0c36','#252569','#5749ac','#e690b2'],
    ['#090b29','#271656','#602676','#e4506c'],
    ['#29dce5','#088baf','#074985','#111442'],
    ['#18154d','#563598','#b858bc','#ff9475','#ffdc76']
  ][world]);
  if(water){
    for(let x=-70;x<w+90;x+=52){
      for(let y=0;y<210;y+=4)box(x-y*.38,y,12+rand(2)+y*.08,4,'#afffff12');
    }
    for(let i=0;i<w/2;i++){
      const x=rand(w),y=(rand(370)+370-time*12%370)%370;
      if(i%6===0){disc(x,y,2,'#a8ffff70');disc(x,y,1,'#0c91b2');box(x-1,y-1,1,1,'white')}
      else box(x,y,1,1,'#ddffff9a');
    }
    for(let layer=0;layer<3;layer++){
      for(let x=0;x<w+25;){
        const size=8+rand(16),height=rand(45)+15,rock=['#10668b','#103863','#101838'][layer];
        const pos=x;
        for(let i=0;i<height;i+=3){
          const width=size*(1-i/height);
          box(pos+i*.12,320-i+layer*12,width+2,4,rock);
          box(pos+i*.17,-layer*13+i,width+1,3,rock);
        }
        x+=size;
      }
    }
    for(let x=0;x<w;x+=12+rand(18)){
      const height=15+rand(34),color=rand(2)?'#097d85':'#18b59f';
      for(let j=0;j<height;j+=3)box(x+3*Math.sin(time+j*.14),318-j,4,4,color);
      box(x+6,296,4,25,'#ec567d');box(x+1,304,15,4,'#ec567d');box(x+1,298,3,7,'#ff9684');box(x+13,293,3,12,'#ff9684');
    }
    return;
  }
  if(!day){
    for(let i=0;i<w*.62;i++){
      const x=rand(w),y=rand(space?320:185),size=rand(15);
      box(x,y,1,1,size>5?'#fff9ed':'#b190de');
      if(size===0){box(x-2,y,5,1,'#fff6ae');box(x,y-2,1,5,'#fff6ae')}
    }
  }
  if(space){
    const px=w*.72;
    disc(px,93,33,'#ffb582');disc(px-3,95,32,'#e65b75');disc(px-9,99,28,'#9a386c');
    for(let x=-49;x<=49;x+=2){
      const d=Math.round(Math.sqrt(2401-x*x)*.17);
      if(Math.abs(x)>32)box(px+x,92-x*.32-d,2,3,'#ac79ee');
      box(px+x,92-x*.32+d,2,4,'#f191cf');
      box(px+x,92-x*.32+d,2,1,'#ffe5ac');
    }
    for(let i=0;i<Math.max(7,w/38);i++){
      const t=(rand(420)+time*(23+rand(32)))%420,x=(rand(w+140)+w+140-t*.85)%(w+140)-60;
      for(let j=0;j<26;j++)box(x+j,t-j-30,3,3,j<6?'#ffc067':j<13?'#f2575c':'#a14281');
      disc(x,t-30,3,'#fff5af');
    }
    for(let x=0;x<w;x+=4){
      const y=284+Math.round(21*Math.sin(Math.PI*x/w));
      box(x,y,4,45,'#65ecff');box(x,y+4,4,45,'#336cc7');box(x,y+11,4,45,'#24296d');
    }
    return;
  }
  if(night){
    disc(w*.73,65,22,'#fff9b6');disc(w*.73-9,58,20,'#242467');
  }else if(day)disc(w*.72,70,21,'#fff697');
  else {
    const r=Math.min(35,w*.095);
    for(let y=-Math.floor(r);y<r;y++){
      const d=Math.floor(Math.sqrt(r*r-y*y));
      if(y<0||y%5>0)box(w*.84-d,191+y,d*2,1,'#ffdb83');
    }
  }
  for(let i=0;i<w/42+4;i++){
    const x=(rand(w+130)+w+130-time*4%(w+130))%(w+130)-90,y=rand(158)+25;
    const c=day?'#fffef1':night?'#47418a':'#e87eb1',edge=day?'#b4e7ff':night?'#363576':'#af56a3';
    box(x,y,63,4,edge);box(x+8,y-4,40,6,c);box(x+18,y-9,22,7,c);box(x+23,y-12,11,6,c);box(x+55,y+6,24,2,edge);
  }
  const base=menu?277:285;
  const dark=day?'#214778':'#101335',wall=day?'#4684b2':night?'#2e2861':'#402564';
  const lit=day?'#c8f7ff':night?'#ffdd75':'#fa8a79';
  function tower(x,y,b,c){
    box(x,y,b,base-y,c);box(x+b*.7,y,b*.3,base-y,dark);
    box(x,y,b,2,day?'#ecffff':'#92558b');
    for(let j=y+5;j<base;j+=6)for(let k=2;k<b-2;k+=4)
      box(x+k,j,2,3,rand(4)===1?lit:dark);
  }
  for(let x=-10;x<w;x+=13)box(x,base-45-rand(39),16,90,day?'#74b7d3':night?'#443b85':'#904584');
  for(let x=-10;x<w;){const b=12+rand(18);tower(x,base-20-rand(65),b,wall);x+=b-1}
  // Terminal Tower's stepped crown and Key Tower's pyramidal roof.
  const left=Math.round(w*(menu?.105:.28)),right=Math.round(w*(menu?.91:.75));
  tower(left-18,base-85,36,wall);tower(left-12,base-118,24,wall);
  tower(left-8,base-133,16,wall);tower(left-5,base-144,10,wall);
  box(left-2,base-150,4,7,lit);box(left,base-160,1,12,dark);
  tower(right-16,base-113,32,wall);tower(right-12,base-126,24,wall);
  for(let j=0;j<12;j++)box(right-12+j,base-126-j,24-2*j,1,lit);
  box(right,base-152,1,15,dark);
  for(let x=0;x<w;x+=9)box(x,base-rand(23),10,30,dark);
  // Steel truss bridge over the river.
  for(let x=0;x<w;x++){
    const arc=18*Math.sin(Math.PI*(x%95)/95);
    box(x,base-9-arc,1,3,dark);
    if(x%6===0)box(x,base-9-arc,1,arc+1,dark);
    if(x%24===0)box(x,base-11,2,2,'#ffda81');
  }
  box(0,base-8,w,9,dark);
  fade(base,320-base,[day?'#41bbdd':'#693982',day?'#165392':'#131541']);
  for(let i=0;i<w*.8;i++){
    const x=rand(w),y=base+rand(320-base);
    box(x+Math.sin(time+x)*3,y,rand(13)+1,1,rand(5)===0?lit:day?'#81e0ec':'#a85495');
  }
}
