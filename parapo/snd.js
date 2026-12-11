/* Para Po! sound effects. All sounds are made live with Web Audio (no audio files).
   Same phone rules as the main game: start only inside a real tap, resume "interrupted"
   contexts, ask iOS for media playback so the ringer switch does not mute it.
   Shares the main game's mute setting (localStorage "pasada-sound").
   (c) 2026 Felix Azriel Elmido */
"use strict";
window.PPSND=(()=>{
  const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
  const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  let AC=null,M=null,on=get("pasada-sound")!==false,unlocked=false,tag=null,SET=get("pasada-ppsnd")||"B",B={};
  const fix=()=>{if(AC&&AC.state!=="running"&&AC.state!=="closed"){try{const r=AC.resume();if(r&&r.catch)r.catch(()=>{});}catch(e){}}};
  const ctx=()=>{if(!unlocked)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();const k=AC.createDynamicsCompressor();k.threshold.value=-16;k.knee.value=10;k.ratio.value=4;M=AC.createGain();M.gain.value=matchMedia("(pointer:coarse)").matches?1.15:.6;M.connect(k);k.connect(AC.destination);}catch(e){return null;}}fix();return AC;};
  const silentWav=()=>{const n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);let s="";const u=new Uint8Array(b);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return "data:audio/wav;base64,"+btoa(s);};
  const unlock=()=>{if(!on)return;unlocked=true;
    try{if(navigator.audioSession&&navigator.audioSession.type!=="playback")navigator.audioSession.type="playback";}catch(e){}
    const c=ctx();if(!c)return;
    try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);}catch(e){}
    if(!navigator.audioSession&&/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)&&"ontouchend" in document){try{if(!tag){tag=new Audio(silentWav());tag.loop=true;tag.setAttribute("playsinline","");tag.volume=.01;}if(tag.paused){const r=tag.play();if(r&&r.catch)r.catch(()=>{});}}catch(e){}}};
  ["touchend","click","keydown","mousedown"].forEach(t=>addEventListener(t,()=>{if(!AC||AC.state!=="running"||(tag&&tag.paused))unlock();},{capture:true,passive:true}));
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)fix();else if(tag)tag.pause();});

  /* ---- building blocks ---- */
  function kit(c,M){
    const now=()=>c.currentTime+.02;
    function osc(f,t,d,g,{type="sine",f2=null,lp=null,a=.004,det=0}={}){if(f>16000)return;const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.detune.value=det;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0001,t+d);let n=o;if(lp){const fl=c.createBiquadFilter();fl.type="lowpass";fl.frequency.value=lp;o.connect(fl);n=fl;}n.connect(v);v.connect(M);o.start(t);o.stop(t+d+.05);}
    function nz(t,d,g,{type="bandpass",f=1200,f2=null,q=1,a=.2}={}){const b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*d)),c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;const v=c.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+d*a);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(v);v.connect(M);s.start(t);s.stop(t+d+.02);}
    // glass: thin bright partials, long ring
    const glass=(t,g=.09,f=2100)=>{[[1,1,.6],[2.32,.45,.4],[4.25,.25,.25],[6.8,.12,.15]].forEach(([m,k,d])=>osc(f*m,t,d,g*k));nz(t,.01,g*.8,{f:7000,q:2,a:.1});};
    // hard candy dropping on glass / other candies
    const candy=(t,g=.1)=>{const f=1500+Math.random()*1800;osc(f,t,.07,g);osc(f*1.7,t,.04,g*.4);nz(t,.012,g*.9,{f:5000,q:3,a:.1});};
    const rattle=(t,n=10,span=.45,g=.08)=>{for(let i=0;i<n;i++)candy(t+Math.random()*span,g*(.6+Math.random()*.5));};
    // plastic/tin jar lid twist and pop
    const lid=(t,g=.14)=>{for(let x=0;x<.22;x+=.028)nz(t+x,.02,g*.6,{f:2200+Math.random()*600,q:4,a:.1});nz(t+.26,.05,g*1.4,{f:900,q:1.5,a:.05});osc(420,t+.26,.08,g*.6,{f2:260});};
    const coin=(t,g=.13,f=2600)=>{nz(t,.015,g*1.4,{f:6000,q:2,a:.05});[[1,1,.35],[1.58,.55,.22],[2.43,.35,.14],[3.9,.18,.08]].forEach(([m,k,d])=>osc(f*m,t,d,g*k));};
    const coins=(t,n,step=.07,g=.12)=>{for(let i=0;i<n;i++)coin(t+i*step,g,2300+((i*37)%5)*150);};
    // shop door bell (bell on a spring)
    const bell=(t,g=.09,f=1568)=>{for(let i=0;i<3;i++){const tt=t+i*.11;[[1,1,.8],[2.76,.4,.5],[5.4,.15,.3]].forEach(([m,k,d])=>osc(f*m*(1+i*.004),tt,d,g*k*(1-i*.25)));}};
    // wooden counter knock
    const knock=(t,g=.16,f=320)=>{osc(f,t,.09,g,{type:"triangle",f2:f*.7});nz(t,.03,g,{f:f*4,q:2,a:.05});};
    // cash register: bell + drawer slide + coins
    const register=(t,g=.1)=>{osc(2637,t,.6,g);osc(3951,t,.35,g*.4);nz(t+.08,.18,g*1.2,{type:"lowpass",f:700,q:1,a:.1});coins(t+.22,3,.05,g*.9);};
    // pencil scribble on paper (listahan)
    const scribble=(t,d=.45,g=.12)=>{for(let x=0;x<d;x+=.07)nz(t+x,.06,g*(.7+Math.random()*.4),{f:2600+Math.random()*1800,q:1.2,a:.3});};
    const whisper=(t,g=.16)=>{nz(t,.3,g,{type:"highpass",f:4200,q:.7,a:.3});nz(t+.32,.22,g*.8,{type:"highpass",f:5200,q:.7,a:.3});};
    // marimba / gabbang-like wood bar
    const bar=(f,t,g=.12,d=.35)=>{osc(f,t,d,g,{type:"sine",a:.002});osc(f*4,t,d*.3,g*.35,{a:.002});osc(f*10,t,.03,g*.15,{a:.001});};
    const tamb=(t,g=.1)=>{nz(t,.12,g,{type:"highpass",f:6500,q:.7,a:.05});for(let i=0;i<4;i++)osc(5200+i*700,t+i*.008,.08,g*.25);};
    const pluck=(f,t,g=.08)=>{osc(f,t,.35,g,{type:"sawtooth",lp:2600,a:.002});osc(f*2,t,.18,g*.4,{type:"triangle",a:.002});nz(t,.01,g,{f:f*3,q:3,a:.05});};
    const slide=(t,f1,f2,d,g=.08)=>osc(f1,t,d,g,{type:"sine",f2,a:.02});
    const drumroll=(t,d,g=.08)=>{for(let x=0;x<d;x+=.035)nz(t+x,.04,g*(.5+x/d*.8),{f:250,q:1,a:.1});};
    return{now,osc,nz,glass,candy,rattle,lid,coin,coins,bell,knock,register,scribble,whisper,bar,tamb,pluck,slide,drumroll};
  }

  /* ---- the three options ---- */
  function sets(c,M){const K=kit(c,M),{now}=K;
    const A={ /* Garapon: glass jars and hard candies */
      enter:()=>{const t=now();K.glass(t,.08,1760);K.glass(t+.12,.08,2350);},
      store:()=>{const t=now();K.rattle(t,7,.35,.07);},
      jar:()=>{const t=now();K.lid(t);K.rattle(t+.35,12,.5,.08);},
      tap:()=>K.candy(now(),.09),
      right:()=>{const t=now();K.candy(t,.12);K.glass(t+.06,.1,2640);K.glass(t+.16,.08,3520);},
      wrong:()=>{const t=now();K.knock(t,.14,260);K.knock(t+.12,.12,190);},
      tick:()=>K.candy(now(),.07),
      up:()=>{const t=now();K.knock(t,.15,300);K.knock(t+.15,.15,250);K.knock(t+.3,.15,200);},
      bulong:()=>{const t=now();K.whisper(t,.15);K.glass(t+.5,.05,3135);},
      utang:()=>{const t=now();K.scribble(t,.4,.1);K.candy(t+.45,.09);},
      next:()=>K.glass(now(),.06,1980),
      low:()=>{const t=now();K.rattle(t,4,.3,.06);},
      mid:()=>{const t=now();K.rattle(t,9,.5,.07);K.glass(t+.6,.08,2350);},
      top:()=>{const t=now();K.lid(t);K.rattle(t+.3,22,.9,.08);[1760,2217,2640,3520].forEach((f,i)=>K.glass(t+1.25+i*.1,.08,f));}
    };
    const Bs={ /* Tindahan: the counter, coins, bell and listahan */
      enter:()=>K.bell(now()),
      store:()=>{const t=now();K.knock(t,.12,340);K.coins(t+.12,2,.08,.09);},
      jar:()=>{const t=now();K.coins(t,3,.06,.1);K.lid(t+.2,.12);},
      tap:()=>K.knock(now(),.13,420),
      right:()=>K.register(now(),.09),
      wrong:()=>{const t=now();K.knock(t,.15,220);K.osc(150,t+.05,.3,.07,{type:"triangle",f2:110});},
      tick:()=>K.knock(now(),.1,780),
      up:()=>{const t=now();K.bell(t,.08,1318);K.knock(t+.35,.15,260);K.knock(t+.5,.15,260);},
      bulong:()=>{const t=now();K.nz(t,.012,.12,{f:3000,q:1,a:.1});K.nz(t+.02,.26,.16,{type:"highpass",f:4800,q:.7,a:.35});},
      utang:()=>{const t=now();K.scribble(t,.5,.13);K.knock(t+.55,.1,500);},
      next:()=>K.coin(now(),.09),
      low:()=>K.coins(now(),2,.12,.1),
      mid:()=>{const t=now();K.coins(t,5,.08,.1);K.register(t+.5,.08);},
      top:()=>{const t=now();K.coins(t,10,.06,.1);K.register(t+.7,.1);K.bell(t+1.1,.08);}
    };
    const C={ /* Perya: bright fiesta fair, wood bars, tambourine, strings */
      enter:()=>{const t=now();[523.25,659.25,783.99].forEach((f,i)=>K.bar(f,t+i*.07));K.tamb(t+.2);},
      store:()=>{const t=now();K.bar(783.99,t,.1);K.bar(1046.5,t+.09,.1);},
      jar:()=>{const t=now();K.drumroll(t,.45,.07);K.lid(t+.4,.1);K.tamb(t+.62,.12);},
      tap:()=>K.bar(880,now(),.09,.18),
      right:()=>{const t=now();[659.25,830.61,987.77,1318.5].forEach((f,i)=>K.bar(f,t+i*.06,.11));K.tamb(t+.2,.09);},
      wrong:()=>{const t=now();K.slide(t,520,180,.45,.09);},
      tick:()=>K.bar(1568,now(),.06,.08),
      up:()=>{const t=now();K.slide(t,700,140,.7,.09);K.knock(t+.7,.15,180);},
      bulong:()=>{const t=now();K.whisper(t,.13);[1318.5,1568].forEach((f,i)=>K.bar(f,t+.45+i*.08,.06));},
      utang:()=>{const t=now();K.bar(659.25,t,.1);K.bar(523.25,t+.12,.1);K.scribble(t+.2,.3,.09);},
      next:()=>K.bar(1046.5,now(),.07,.15),
      low:()=>{const t=now();K.bar(392,t,.1);K.bar(329.63,t+.15,.1,.5);},
      mid:()=>{const t=now();[392,523.25,659.25].forEach((f,i)=>K.pluck(f,t+i*.1));K.tamb(t+.32);},
      top:()=>{const t=now();K.drumroll(t,.7,.08);[523.25,659.25,783.99,1046.5].forEach((f,i)=>K.pluck(f,t+.75+i*.022,.08));[783.99,1046.5,1318.5].forEach((f,i)=>K.bar(f,t+.8+i*.1,.1));K.tamb(t+1.1,.12);K.tamb(t+1.3,.1);}
    };
    return{A,B:Bs,C};
  }
  return{
    play(k,set){on=get("pasada-sound")!==false;if(!on)return;const c=ctx();if(!c)return;if(!B.A)B=sets(c,M);const s=B[set||SET]||B.A;if(!s[k])return;try{s[k]();}catch(e){console.warn("ppsnd",k,e);}},
    get on(){return on;},
    setOn(v){on=!!v;put("pasada-sound",on);if(on)unlock();else if(tag)tag.pause();},
    get set(){return SET;},
    pick(s){SET=s;put("pasada-ppsnd",s);},
    EVENTS:[["enter","Press PARA Po! on the home"],["store","Arrive at the store"],["jar","Open the trivia jar"],["tap","Tap an answer"],["right","Right answer"],["wrong","Wrong answer"],["tick","Last 5 seconds (tick)"],["up","Time's up"],["bulong","Use Bulong"],["utang","Use Utang"],["next","Next question"],["low","Results: 0 to 3 right"],["mid","Results: 4 to 6 right"],["top","Results: perfect 7"]],
    SETS:[["A","Garapon","Glass jars and hard candies. Candy clinks, a lid twist, candies pouring in on a perfect score."],["B","Tindahan","The store counter. Door bell, coins, the cash register, pencil on the listahan."],["C","Perya","Fiesta fair. Bright wood bars, tambourine, slide whistle for misses, drum roll on results."]]
  };
})();
