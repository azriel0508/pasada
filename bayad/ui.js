/* Bayad Po! screens. Rules are in engine.js, online rooms in net.js, the passengers' drawing in looks.js and the
   colours in bayad.css. The play screen is built once and then updated in place, so the phone keyboard stays
   open when the fare moves to the next passenger. (c) 2026 PasikLabs */
"use strict";
(()=>{
  const E=BPE,R=E.RULES,main=document.getElementById("bp"),body=document.body;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $=s=>main.querySelector(s),now=()=>performance.now(),plural=(n,w)=>n+" "+w+(n===1?"":"s");
  const box=(s)=>({get(k){try{return JSON.parse(s().getItem(k));}catch(e){return null;}},set(k,v){try{v==null?s().removeItem(k):s().setItem(k,JSON.stringify(v));}catch(e){}}});
  const keep=box(()=>localStorage),tab=box(()=>sessionStorage);
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  const ROUTES=[["mix","Mix"],["food","Food"],["show","Showbiz and music"],["place","Places and nature"],["words","Words and history"],["play","Sports and games"]];
  let G=null,NET=null,CAT=null,NEXT=null,loop=0,auto=0,beat=0,shown=null;

  /* ---- sound: the sari-sari store set that Para Po! uses ---- */
  const bar=document.getElementById("ride"),$b=s=>bar.querySelector(s),off=()=>{body.classList.remove("playing","kb");bar.innerHTML="";sized="";};
  const snd=k=>{try{window.PPSND&&PPSND.play(k,"B");}catch(e){}};
  const mute=document.getElementById("mute"),paintMute=()=>{const on=!window.PPSND||PPSND.on;mute.textContent=on?"Sound on":"Sound off";mute.setAttribute("aria-pressed",on);};
  mute.onclick=()=>{if(window.PPSND)PPSND.setOn(!PPSND.on);paintMute();};paintMute();
  /* a knock that speeds up with the time already passed. It never tells how much is left. */
  function beats(elapsed){clearTimeout(beat);const t0=now();const go=()=>{const s=(elapsed+now()-t0)/1000;snd("tick");beat=setTimeout(go,Math.max(260,1050-s*34));};beat=setTimeout(go,500);}

  /* ---- questions ---- */
  const loaded=new Map();
  function pool(route){return BP_CATS.filter(c=>route==="mix"?c[3]:c[2]===route).map(c=>c[0]);}
  function load(id){
    if(loaded.has(id))return Promise.resolve(loaded.get(id));
    const c=BP_CATS.find(c=>c[0]===id);if(!c)return Promise.reject(new Error("no such question"));
    const own=window.BP_PACK&&BP_PACK[id];/* the test page ships all answers in one file */
    return (own?Promise.resolve(own):fetch((c[4]?"bayad/cats/":"cats/")+id+".json?v="+BP_CATV).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})).then(d=>{const b=E.build({id,q:c[1],...d});loaded.set(id,b);return b;});
  }
  /* fetch the next stop's question while this one is being played */
  function readyNext(){NEXT=null;const g=G;
    const ids=pool(g.route),id=E.pickCat(g,ids);
    return load(id).catch(()=>{const have=ids.filter(x=>loaded.has(x)&&x!==g.cat);if(have.length)return loaded.get(E.pickCat(g,have));throw new Error("offline");}).then(c=>{if(G===g){NEXT=c;const b=$("#next");if(b)b.disabled=false;}return c;});}

  /* ---- running the game (one phone, or the host's phone) ---- */
  function save(){if(G&&!NET)tab.set("bayad-ride",G.phase==="end"?null:G);}
  function stopAll(){clearInterval(loop);clearTimeout(auto);clearTimeout(beat);loop=0;}
  function begin(people,mode,route){
    stopAll();shown=null;G=E.create(people,mode,route);CAT=null;
    main.innerHTML=`<section class="setup"><p role="status">Getting the first question...</p></section>`;
    const g=G;readyNext().then(()=>{if(G!==g)return;if(NET)nextStop();else push();},()=>{if(G!==g)return;
      main.innerHTML=`<section class="setup"><h1>No connection</h1><p>The questions could not load. Check your internet and try again.</p><div class="row"><button class="btn go" id="re" type="button">Try again</button></div></section>`;
      $("#re").onclick=()=>begin(people,mode,route);});
  }
  function nextStop(){
    if(!G||!NEXT)return false;
    CAT=NEXT;if(!E.beginStop(G,CAT,now()))return false;
    readyNext().catch(()=>{});
    clearInterval(loop);loop=setInterval(()=>{if(G&&E.tick(G,now()))popped();},60);
    push();return true;
  }
  function popped(){clearInterval(loop);push();
    if(!NEXT&&!G.over)readyNext().catch(()=>{});
    if(NET){const g=G;const go=()=>{if(G!==g||g.phase!=="pop")return;if(g.over){E.finish(g);push();}else if(!nextStop()){readyNext().catch(()=>{});auto=setTimeout(go,1500);}};auto=setTimeout(go,4500);}}
  function push(){const v=E.view(G,now());save();if(NET)NET.send({t:"view",v});paint(v);}
  function submit(text){ /* from this phone */
    if(!text.trim())return;
    if(NET&&!NET.host){NET.send({t:"ans",v:text});return;}
    const r=E.answer(G,CAT,text,now());if(!r)return;
    if(r.pass)push();else refuse(why(r));
  }
  const why=r=>r.no==="dup"?r.msg+" was already said. Try another.":r.no==="near"?"Close. Check the spelling.":r.msg||"Not on the list. Try another.";
  function refuse(msg){const fb=$("#fb"),i=$("#ans");if(!fb)return;snd("wrong");fb.textContent=msg;fb.className="fb bad";i.select();const s=$(".say");s.classList.remove("shake");void s.offsetWidth;s.classList.add("shake");}
  function endRide(){stopAll();E.finish(G,true);push();}
  function leave(){stopAll();if(NET){NET.close();NET=null;}G=null;tab.set("bayad-ride",null);setup();}

  /* ---- play screen ---- */
  let look=keep.get("bayad-look");if(!BPL.all[look])look=BPL.first;body.dataset.look=look;
  function mount(){
    main.innerHTML=`<section class="play"><div class="stage" id="stage"><div id="art" aria-hidden="true"></div><div class="peso" id="peso" aria-hidden="true">₱</div></div>
      <div class="desk" id="turn"><div class="q"><h1 id="q"></h1><p id="hint"></p></div><p class="who" id="who" aria-live="assertive"></p>
        <form class="say" id="say" autocomplete="off"><input class="field" id="ans" type="text" aria-label="Your answer" placeholder="Type an answer" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="send" maxlength="60"><button class="btn go" type="submit">Pass</button></form>
        <p class="fb" id="fb" aria-live="polite"></p><div class="said" id="said" aria-label="Already said"></div></div>
      <div class="desk" id="card" hidden></div></section>`;
    body.classList.add("playing");bar.innerHTML=`<span id="stop"></span>${NET?"":`<button type="button" id="pause">Pause</button>`}<button type="button" id="end">${NET&&!NET.host?"Leave":"End"}</button>`;
    $("#say").onsubmit=e=>{e.preventDefault();const i=$("#ans");submit(i.value);i.focus();};
    $b("#end").onclick=()=>NET&&!NET.host?leave():endRide();
    if($b("#pause"))$b("#pause").onclick=hold;
    new ResizeObserver(()=>shown&&draw(shown)).observe($("#stage"));
  }
  let seats=[],sized="";
  function draw(v){
    const st=$("#stage");if(!st)return;const w=st.clientWidth,h=st.clientHeight,key=[w,h,look,v.players.map(p=>p.name)].join();
    if(key!==sized||!$("#art").firstChild){sized=key;const d=BPL.all[look].draw(w,h,v.players);seats=d.seats;$("#art").innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${d.svg}</svg>`;$("#peso").style.setProperty("--c",Math.round(d.coin)+"px");}
    const has=v.phase==="pop"?v.pop.who:v.holder;
    main.querySelectorAll(".pp,.lb").forEach(e=>{const i=+e.dataset.i;e.classList.toggle("now",i===has);e.classList.toggle("lt",i>has);e.classList.toggle("rt",i<has);e.classList.toggle("out",v.players[i].out);});
    main.querySelectorAll(".cs").forEach(e=>{const p=v.players[+e.dataset.i],x=+e.dataset.x,y=+e.dataset.y,n=Math.max(R.coins,p.coins);
      e.innerHTML=p.out?`<text x="${x}" y="${y+4}" text-anchor="middle">Got off</text>`:v.mode==="trip"?`<text x="${x}" y="${y+4}" text-anchor="middle">${p.lost} lost</text>`:Array.from({length:n},(_,k)=>`<circle class="${k<p.coins?"":"no"}" cx="${x+(k-(n-1)/2)*11}" cy="${y}" r="4"/>`).join("");});
    const s=seats[has],c=$("#peso");if(s)c.style.transform=`translate(${s.x}px,${s.y}px)`;c.classList.toggle("lost",v.phase==="pop");
  }
  function fly(a,b){const A=seats[a],B=seats[b],c=$("#peso");if(!A||!B||!c.animate||calm.matches)return;
    const up=Math.min(A.y,B.y)-Math.min(50,16+Math.abs(A.x-B.x)*.12);
    c.animate([{transform:`translate(${A.x}px,${A.y}px)`},{transform:`translate(${(A.x+B.x)/2}px,${Math.max(18,up)}px) rotate(180deg)`,offset:.5},{transform:`translate(${B.x}px,${B.y}px) rotate(360deg)`}],{duration:380,easing:"ease-in-out"});}

  function paint(v){
    const was=shown;shown=v;clearTimeout(beat);
    if(v.phase==="end")return results(v);
    if(!$("#stage")){mount();sized="";}
    const mine=!NET||v.players[v.holder].id===NET.me,name=v.players[v.holder].name;
    $b("#stop").textContent=v.phase==="ready"?"Ready":(v.mode==="trip"?`Stop ${v.stop} of ${R.tripStops}`:`Stop ${v.stop}`)+(v.rush?", rush hour":"");
    draw(v);
    const turn=v.phase==="turn"&&!v.paused;$("#turn").hidden=!turn;$("#card").hidden=turn;if($b("#pause"))$b("#pause").hidden=!turn;
    if(!turn)return card(v);
    const fresh=!was||was.phase!=="turn"||was.paused||was.stop!==v.stop,moved=!fresh&&v.last&&(was.holder!==v.holder||was.said.length!==v.said.length);
    if(!fresh&&!moved&&was.holder===v.holder)return beats(v.elapsed);
    $("#q").textContent=v.q;$("#hint").textContent=v.hint;$("#hint").hidden=!v.hint;
    $("#who").innerHTML=NET&&mine?"<b>You</b> have the fare":`<b>${esc(name)}</b> has the fare`;
    const i=$("#ans"),fb=$("#fb");i.value="";$("#say").hidden=!mine;
    fb.className="fb";fb.textContent=v.last?`${v.players[v.last.from].name} said ${v.last.ans}, ${v.last.pts} km.${v.last.coin?" Coin back!":""}`:"";
    $("#said").innerHTML=v.said.slice().reverse().map(a=>`<span>${esc(a)}</span>`).join("");
    if(moved){snd("next");fly(v.last.from,v.last.to);}
    if(mine)i.focus({preventScroll:true});
    beats(v.elapsed);
  }
  /* before the first stop, when paused, and when the fare runs out */
  function card(v){
    const c=$("#card"),to=v.players[v.next].name,first=v.players[v.holder].name;
    if(v.phase==="ready"){c.innerHTML=`<h1 class="big">${esc(first)} goes first</h1><p>Give the phone to ${esc(first)}. Name an answer, then hand the phone to the next passenger.</p><button class="btn go" id="next" type="button"${NEXT?"":" disabled"}>Start</button>`;$("#next").onclick=nextStop;}
    else if(v.paused){c.innerHTML=`<h1 class="big">Paused</h1><p>${esc(first)} has the fare. The timer starts again when you press the button.</p><button class="btn go" id="next" type="button">Keep going</button>`;$("#next").onclick=unhold;}
    else{const p=v.players[v.pop.who];snd("up");
      const left=v.mode==="trip"?`That is ${plural(p.lost,"coin")} lost so far.`:p.out?"No coins left, so that is their stop.":`${plural(p.coins,"coin")} left.`;
      c.innerHTML=`<h1 class="big">Kulang ang bayad!</h1><p>The fare came up short. <b>${esc(p.name)}</b> loses a coin. ${left}</p>`+(NET?`<p>${v.over?"Last stop.":`Next up: ${esc(to)}.`}</p>`:`<button class="btn go" id="next" type="button"${NEXT||v.over?"":" disabled"}>${v.over?"See who won":"Next: "+esc(to)}</button>`);
      if(!NET)$("#next").onclick=()=>{if(G.over){E.finish(G);push();}else nextStop();};}
    if($("#next"))$("#next").focus({preventScroll:true});
  }
  function hold(){if(!G||NET||G.phase!=="turn"||G.paused)return;E.pause(G,now());push();}
  function unhold(){if(!CAT)return;E.resume(G,now());clearInterval(loop);loop=setInterval(()=>{if(G&&E.tick(G,now()))popped();},60);push();}
  document.addEventListener("visibilitychange",()=>{if(document.hidden)hold();});addEventListener("pagehide",()=>{hold();if(NET)NET.close();});addEventListener("pageshow",e=>{if(e.persisted&&NET)location.reload();});

  function results(v){
    stopAll();if(NET&&NET.host)NET.playing=false;off();
    const by=new Map(v.players.map(p=>[p.id,p])),rank=v.rank.map(id=>by.get(id)),w=rank[0];snd(v.quit?"low":"top");
    main.innerHTML=`<section class="desk"><h1 class="big">${v.quit?"Ride ended early":esc(w.name)+" wins!"}</h1>
      ${v.rare?`<p>Rarest answer: <b>${esc(v.rare.ans)}</b> from ${esc(v.rare.who)}, ${E.TIERS[v.rare.tier].pts} km.</p>`:""}
      <ol class="rank">${rank.map((p,i)=>`<li><span>${i+1}</span><b>${esc(p.name)}</b><span>${v.mode==="trip"?plural(p.lost,"coin")+" lost":p.out?"Got off":plural(p.coins,"coin")+" left"}</span><small>${p.km} km${p.best?". Best answer: "+esc(p.best.ans):""}</small></li>`).join("")}</ol>
      <div class="row">${!NET||NET.host?`<button class="btn go" id="again" type="button">Play again</button>`:`<p>The host can start another ride.</p>`}<button class="btn" id="change" type="button">${NET?"Leave room":"Change players"}</button></div></section>`;
    $("#change").onclick=leave;
    if($("#again"))$("#again").onclick=()=>{if(!NET)return begin(G.players,G.mode,G.route);lobby(G.mode,G.route);};
    scrollTo(0,0);
  }

  /* ---- setting up ---- */
  const radios=(name,legend,opts,val,wrap)=>`<fieldset class="pick${wrap?" wrap":""}">${legend?`<legend>${legend}</legend>`:""}${opts.map(([v,t,s])=>`<label><input type="radio" name="${name}" value="${v}"${v===val?" checked":""}><b>${t}</b>${s?`<small>${s}</small>`:""}</label>`).join("")}</fieldset>`;
  const chosen=n=>$(`input[name="${n}"]:checked`).value;
  const choices=(m,r)=>radios("mode","How it ends",[["last","Last one aboard","Lose 3 coins and you get off"],["trip","Ten stops","Everyone stays on"]],m||"last")+radios("route","Questions",ROUTES,r||"mix",true);
  const RULE="Name something that fits the question and the fare moves to the next passenger. A hidden timer is running. If it ends while you have the fare, you lose a coin.";
  function setup(how,msg,code){
    off();shown=null;
    const set=keep.get("bayad-set")||{};let names=Array.isArray(set.names)&&set.names.length>=2?set.names.map(String).slice(0,R.maxPlayers):["",""];
    how=how||"one";
    main.innerHTML=`<section class="setup"><h1>Pass the fare</h1><p>${RULE}</p>${radios("how","",[["one","One phone","Pass it around"],["net","Online","A phone each"]],how)}<div id="part" style="display:grid;gap:18px"></div></section>`;
    main.querySelectorAll('input[name="how"]').forEach(i=>i.onchange=()=>part(i.value));part(how);
    function part(h){const P=$("#part");
      if(h==="net"){
        P.innerHTML=`<label><span class="lab">Your name</span><input class="field" id="me" maxlength="16" autocomplete="off" value="${esc(keep.get("pasada-name-bp")||"")}"></label>
          <div class="row"><button class="btn go" id="mk" type="button">Make a room</button></div>
          <label><span class="lab">Or type a friend's room code</span><span class="row" style="flex-wrap:nowrap"><input class="field" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" value="${esc(code||"")}"><button class="btn" id="jn" type="button">Join</button></span></label><p class="err" id="err" role="alert">${esc(msg||"")}</p>`;
        const me=()=>{const n=BPN.clean($("#me").value);if(!n){$("#err").textContent="Type your name first.";$("#me").focus();return"";}keep.set("pasada-name-bp",n);return n;};
        $("#mk").onclick=()=>{const n=me();if(n)makeRoom(n);};
        $("#jn").onclick=()=>{const n=me(),c=$("#code").value.trim().toUpperCase();if(!n)return;if(!BPN.isCode(c)){$("#err").textContent="A room code has 5 letters or numbers.";return;}joinRoom(n,c);};
        $("#code").onkeydown=e=>{if(e.key==="Enter")$("#jn").click();};return;}
      P.innerHTML=`<div><p class="lab">Passengers, in seat order</p><div class="names" id="names"></div><button class="link" id="add" type="button">Add a passenger</button></div>${choices(set.mode,set.route)}<p class="err" id="err" role="alert"></p><div class="row"><button class="btn go" id="go" type="button">Sakay na!</button></div>`;
      const list=()=>{$("#names").innerHTML=names.map((n,i)=>`<div><input class="field" data-i="${i}" maxlength="16" autocomplete="off" enterkeyhint="next" aria-label="Passenger ${i+1}" placeholder="Passenger ${i+1}" value="${esc(n)}">${names.length>R.minPlayers?`<button type="button" data-x="${i}" aria-label="Remove passenger ${i+1}">×</button>`:""}</div>`).join("");
        $("#names").querySelectorAll("input").forEach(e=>{e.oninput=()=>names[+e.dataset.i]=e.value;e.onkeydown=k=>{if(k.key!=="Enter")return;const nx=$(`#names input[data-i="${+e.dataset.i+1}"]`);nx?nx.focus():e.blur();};});
        $("#names").querySelectorAll("button").forEach(b=>b.onclick=()=>{names.splice(+b.dataset.x,1);list();});$("#add").hidden=names.length>=R.maxPlayers;};
      list();$("#add").onclick=()=>{names.push("");list();$(`#names input[data-i="${names.length-1}"]`).focus();};
      $("#go").onclick=()=>{const ns=names.map((n,i)=>BPN.clean(n)||"Passenger "+(i+1)),low=ns.map(n=>n.toLowerCase());
        if(new Set(low).size<ns.length){$("#err").textContent="Two passengers have the same name. Change one.";return;}
        const mode=chosen("mode"),route=chosen("route");keep.set("bayad-set",{names,mode,route});begin(ns.map((n,i)=>({id:"p"+i,name:n})),mode,route);};
    }
  }
  const wait=t=>{main.innerHTML=`<section class="setup"><h1>${esc(t)}</h1><p role="status">This takes a few seconds.</p><div class="row"><button class="btn" id="stopit" type="button">Cancel</button></div></section>`;};
  function lostRoom(m,c){stopAll();if(NET)NET.close();NET=null;G=null;setup("net",m,c);}
  let attempt=0;
  function makeRoom(name){wait("Making your room");const a=++attempt;$("#stopit").onclick=()=>{attempt++;setup("net");};
    const live=()=>a===attempt;
    BPN.host(name,{
      open(net){if(!live())return net.close();NET=net;lobby();},
      people(){if(G&&G.phase==="end")NET.send({t:"lobby",people:NET.people});else lobby();},
      busy:()=>!!(G&&G.phase!=="end"),
      answer(id,text){if(!G||G.phase!=="turn"||G.players[G.holder].id!==id)return;const r=E.answer(G,CAT,text,now());if(!r)return;if(r.pass)push();else NET.tell(id,{t:"bad",msg:why(r)});},
      gone(id){if(G&&G.phase!=="end"){E.drop(G,id,now());push();}else if(!G)lobby();},
      fail(m){if(live())lostRoom(m);}
    });}
  function lobby(mode,route){
    mode=mode||($('input[name="mode"]:checked')||{}).value;route=route||($('input[name="route"]:checked')||{}).value;
    stopAll();G=null;shown=null;off();NET.send({t:"lobby",people:NET.people});
    const link=location.origin+location.pathname+"#"+NET.code,few=NET.people.length<R.minPlayers;
    main.innerHTML=`<section class="setup"><h1>Your room</h1><div class="code">${esc(NET.code)}</div><p>Friends open Bayad Po!, choose Online and type this code. Or send them the link.</p><div class="row"><button class="btn" id="share" type="button">Share the link</button><span id="shared" role="status"></span></div>
      <div><p class="lab">Aboard (${NET.people.length} of ${R.maxPlayers})</p><ul class="crew">${NET.people.map(p=>`<li>${esc(p.name)}</li>`).join("")}</ul></div>${choices(mode,route)}
      <div class="row"><button class="btn go" id="go" type="button"${few?" disabled":""}>${few?"Waiting for friends":"Sakay na!"}</button><button class="btn" id="bye" type="button">Close room</button></div></section>`;
    $("#bye").onclick=leave;$("#go").onclick=()=>begin(NET.people,chosen("mode"),chosen("route"));
    $("#share").onclick=async()=>{try{if(navigator.share)await navigator.share({title:"Bayad Po!",text:"Join my ride. Room code: "+NET.code,url:link});else{await navigator.clipboard.writeText(link);$("#shared").textContent="Link copied.";}}catch(e){if(e.name!=="AbortError")$("#shared").textContent=link;}};
  }
  async function joinRoom(name,code){wait("Joining "+code);const a=++attempt;$("#stopit").onclick=()=>{attempt++;setup("net","",code);};
    const live=()=>a===attempt;let net=null;
    net=await BPN.join(name,code,{
      lobby(people){if(!live())return;NET=net;shown=null;off();
        main.innerHTML=`<section class="setup"><h1>You're aboard</h1><p>Room ${esc(code)}. The ride starts when the host is ready.</p><div><p class="lab">Aboard (${people.length})</p><ul class="crew">${people.map(p=>`<li>${esc(p.name)}</li>`).join("")}</ul></div><div class="row"><button class="btn" id="bye" type="button">Leave room</button></div></section>`;$("#bye").onclick=leave;},
      view(v){if(live()){NET=net;paint(v);}},bad(m){if(live())refuse(m);},fail(m){if(live())lostRoom(m,code);}});
    if(!live())net.close();}

  /* ---- keyboard: shrink the drawing while typing on a phone ---- */
  const vv=window.visualViewport;
  function fit(){const typing=document.activeElement&&document.activeElement.id==="ans",h=vv?vv.height:innerHeight;
    body.classList.toggle("kb",!!typing&&innerWidth<=760&&h<560);if(typing&&vv&&vv.offsetTop>0)scrollTo(0,0);}
  if(vv)vv.addEventListener("resize",fit);addEventListener("focusin",fit);addEventListener("focusout",()=>setTimeout(fit,60));

  /* ---- trying looks (test page only; see bayad/lab.js) ---- */
  window.__bayad={looks:BPL.all,get look(){return look;},setLook(k){if(!BPL.all[k])return;look=k;keep.set("bayad-look",k);body.dataset.look=k;sized="";if(shown&&$("#stage"))draw(shown);}};

  /* ---- start: a shared link, a ride cut off by a reload, or the setup screen ---- */
  const room=location.hash.slice(1).toUpperCase(),old=tab.get("bayad-ride");
  if(BPN.isCode(room))setup("net","",room);
  else if(old&&old.v===1&&Array.isArray(old.players)&&old.players.length>=2){
    G=old;const go=c=>{CAT=c;if(G.phase==="turn"){G.paused=true;G.t0=0;}readyNext().catch(()=>{});push();};
    (G.cat?load(G.cat):Promise.resolve(null)).then(go).catch(()=>{G=null;setup();});
  }else setup();
})();
