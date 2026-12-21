// Original eight-bar loops. Each bar has eight eighth-note slots, with 0 for rests.
const soundtrack = (() => {
  const tunes = [
    // Daytime brass march
    [124, 'brass', [48,53,55,48,45,53,55,48], [
      [72,0,76,79,0,76,74,0], [77,0,81,0,79,77,76,0],
      [74,0,79,0,83,81,79,74], [76,79,84,0,79,0,0,0],
      [81,0,76,72,0,76,81,0], [77,81,84,0,81,0,79,77],
      [79,0,74,76,77,0,74,71], [72,76,79,84,0,0,79,0]
    ]],
    // A syncopated nighttime bass groove
    [102, 'pluck', [38,38,43,45,38,41,43,45], [
      [62,0,0,65,0,69,0,72], [0,69,0,65,67,65,62,0],
      [67,0,70,0,0,74,0,70], [69,0,0,64,0,67,69,0],
      [74,0,72,69,0,65,0,62], [0,65,0,69,72,0,69,0],
      [70,0,0,74,0,77,74,70], [69,0,67,0,64,0,61,0]
    ]],
    // Meteor arpeggios
    [142, 'pulse', [45,41,48,43,45,41,38,40], [
      [69,76,81,76,72,76,84,0], [65,72,77,81,84,81,77,0],
      [67,72,76,79,84,0,83,79], [74,79,83,0,79,74,71,0],
      [81,76,72,76,81,84,88,0], [89,84,81,77,81,0,77,72],
      [74,77,81,86,0,81,77,74], [76,0,80,0,83,80,76,0]
    ]],
    // Lake Erie bells
    [88, 'bell', [41,48,43,46,41,45,46,48], [
      [77,0,0,81,0,84,0,0], [79,0,76,0,72,0,0,0],
      [74,0,0,77,79,0,82,0], [81,0,77,0,0,74,0,0],
      [72,0,77,0,81,0,84,0], [88,0,84,0,81,0,0,0],
      [82,0,0,77,74,0,77,0], [79,0,76,0,72,0,0,0]
    ]]
  ];
  const loops=[];
  let audio, master, music, active=-1, offset=0, started=0, enabled=true;
  function unlock(){
    if(!enabled||!window.AudioContext)return false;
    if(!audio){
      audio=new AudioContext();
      master=audio.createGain();
      master.connect(audio.destination);
    }
    if(audio.state==='suspended')audio.resume();
    return true;
  }
  function compose(id){
    const [tempo,voice,roots,bars]=tunes[id], rate=22050, beat=30/tempo;
    const buffer=audio.createBuffer(1,Math.round(rate*beat*64),rate);
    const samples=buffer.getChannelData(0);
    function note(slot,key,length,volume,type){
      const start=Math.round(slot*beat*rate), duration=length*beat;
      const omega=2*Math.PI*440*2**((key-69)/12);
      for(let j=0;j<duration*rate;j++){
        const t=j/rate, p=omega*t, u=t/duration;
        let wave=Math.sin(p);
        if(type==='brass')wave+=.34*Math.sin(2*p)+.18*Math.sin(3*p);
        if(type==='pulse')wave+=.35*Math.sin(3*p)+.18*Math.sin(5*p);
        if(type==='bell')wave+=.42*Math.sin(p*3.01)*Math.exp(-7*u);
        if(type==='pluck')wave+=.65*Math.sin(2*p)*Math.exp(-5*u);
        const env=Math.min(t/.008,1)*(1-u)**(type==='brass'?1:2);
        samples[(start+j)%samples.length]+=wave*volume*env;
      }
    }
    bars.forEach((bar,b)=>{
      const root=roots[b], base=b*8;
      bar.forEach((key,j)=>{
        if(key)note(base+j,key,id===3?3.4:bar[j+1]?1:1.75,.072,voice);
      });
      const rhythm=[[0,2,4,6],[0,3,4,7],[0,2,3,4,6],[0,3,6]][id];
      rhythm.forEach((j,n)=>note(base+j,root+(n%2?7:0),id===3?3:1.7,.082,'pluck'));
      if(id===3)note(base+4,root+24,3,.036,'bell');
      else for(const j of [0,4])note(base+j,34,.55,.085,'bass');
    });
    return buffer;
  }
  function sync(id,playing){
    if(music&&(!playing||!enabled||active!==id)){
      offset=(offset+audio.currentTime-started)%music.buffer.duration;
      music.stop();music.disconnect();music=null;
    }
    if(active!==id){active=id;offset=0}
    if(!playing||music||!unlock())return;
    music=audio.createBufferSource();
    music.buffer=loops[id] ||= compose(id);
    music.loop=true;
    music.connect(master);
    started=audio.currentTime;
    music.start(started,offset);
  }
  function tone(from,to,length=.12,type='triangle',volume=.09,delay=0){
    if(!unlock())return;
    const note=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime+delay;
    note.type=type;
    note.frequency.setValueAtTime(from,now);
    note.frequency.exponentialRampToValueAtTime(to,now+length);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(volume,now+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    note.connect(gain).connect(master);
    note.start(now);note.stop(now+length);
  }
  function flap(id){
    if(id===0){tone(185,75,.11,'sine',.2);tone(330,780,.13)}
    if(id===1){tone(170,85,.055,'square',.04);tone(245,105,.065,'square',.035,.05)}
    if(id===2){tone(460,1400,.16,'triangle',.095);tone(730,1760,.105,'sine',.06,.035)}
    if(id===3){tone(350,750,.095,'sine',.15);tone(560,1150,.09,'sine',.1,.055)}
  }
  function collect(id){
    // Power-up, double chomp, star sparkle and bubbling bells.
    if(id===0){
      tone(392,392,.15,'square',.045);
      tone(784,784,.25,'triangle',.15,.075);
    }else if(id===1){
      tone(260,120,.085,'triangle',.19);
      tone(390,180,.09,'triangle',.19,.09);
      tone(587,587,.18,'square',.04,.17);
    }else if(id===2){
      [659,988,1319,1568].forEach((hz,i)=>tone(hz,hz,.2,'triangle',.11,i*.054));
    }else if(id===3){
      [523,659,880].forEach((hz,i)=>tone(hz*.72,hz,.22,'sine',.16,i*.095));
    }
  }
  function mute(value){
    enabled=!value;
    if(master)master.gain.value=enabled?1:0;
  }
  return {tone,flap,collect,sync,mute};
})();
