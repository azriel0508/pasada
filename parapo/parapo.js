/* Para Po! minigame stop. (c) 2026 Felix Azriel Elmido. All rights reserved. */
"use strict";
(function(){
const $=s=>document.querySelector(s), main=$("#pp");
const curly=s=>String(s).replace(/"([^"]*)"/g,"\u201c$1\u201d");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const today=(()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());})();
const dnum=k=>{const [y,m,d]=k.split("-").map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5);};
const DAY=dnum(today)-dnum("2026-12-01");
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* storage */
const KEY="pasada-parapo";
let S;try{S=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){S={};}
S.days=S.days||{};S.best=S.best||{};S.pantig=S.pantig||{};S.played=S.played||0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
function played(){S.played++;S.days[today]=1;save();}
function streak(){let n=0,k=dnum(today);const has=x=>{const d=new Date(x*864e5);return S.days[d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate())];};if(!has(k))k--;while(has(k)){n++;k--;}return n;}
let timers=[];const clearT=()=>{timers.forEach(t=>{clearTimeout(t);clearInterval(t);});timers=[];};

/* icons */
const IC={
pantig:'<svg width="96" height="62" viewBox="0 0 96 62" aria-hidden="true"><rect x="10" y="20" width="24" height="24" rx="3" fill="#E9D9B0" stroke="#8B6B45"/><rect x="36" y="20" width="24" height="24" rx="3" fill="#2F6B4F"/><rect x="62" y="20" width="24" height="24" rx="3" fill="#E9D9B0" stroke="#8B6B45"/><text x="22" y="37" font-size="11" text-anchor="middle" font-family="Archivo" font-weight="700" fill="#2B2118">KA</text><text x="48" y="37" font-size="11" text-anchor="middle" font-family="Archivo" font-weight="700" fill="#fff">BA</text><text x="74" y="37" font-size="11" text-anchor="middle" font-family="Archivo" font-weight="700" fill="#2B2118">YO</text></svg>',
tanong:'<svg width="96" height="62" viewBox="0 0 96 62" aria-hidden="true"><rect x="30" y="4" width="36" height="8" rx="2" fill="#B8322A"/><path d="M28 14h40v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6z" fill="#EAF2F0" stroke="#8B6B45"/><circle cx="40" cy="34" r="5" fill="#FCD116"/><circle cx="54" cy="30" r="5" fill="#B8322A"/><circle cx="48" cy="45" r="5" fill="#23407A"/><circle cx="58" cy="46" r="4" fill="#2F6B4F"/></svg>',
magkano:'<svg width="96" height="62" viewBox="0 0 96 62" aria-hidden="true"><path d="M20 14h44l12 18-12 18H20z" fill="#F7E7B4" stroke="#8B6B45"/><circle cx="66" cy="32" r="3" fill="#8B6B45"/><text x="40" y="38" font-size="17" text-anchor="middle" font-family="Bungee" fill="#B8322A">₱?</text></svg>',
sukli:'<svg width="96" height="62" viewBox="0 0 96 62" aria-hidden="true"><circle cx="34" cy="34" r="14" fill="#C9A24A" stroke="#8B6B45"/><circle cx="56" cy="28" r="11" fill="#D9D2C2" stroke="#8B6B45"/><circle cx="66" cy="44" r="9" fill="#C9A24A" stroke="#8B6B45"/><text x="34" y="39" font-size="12" text-anchor="middle" font-family="Archivo" font-weight="700" fill="#5A4220">10</text><text x="56" y="32" font-size="10" text-anchor="middle" font-family="Archivo" font-weight="700" fill="#5A4220">5</text></svg>',
sungka:'<svg width="96" height="62" viewBox="0 0 96 62" aria-hidden="true"><rect x="6" y="18" width="84" height="34" rx="17" fill="#A8743F"/><ellipse cx="16" cy="35" rx="7" ry="11" fill="#7A4F27"/><ellipse cx="80" cy="35" rx="7" ry="11" fill="#7A4F27"/><g fill="#7A4F27"><circle cx="29" cy="28" r="3.6"/><circle cx="38" cy="28" r="3.6"/><circle cx="47" cy="28" r="3.6"/><circle cx="56" cy="28" r="3.6"/><circle cx="65" cy="28" r="3.6"/><circle cx="29" cy="42" r="3.6"/><circle cx="38" cy="42" r="3.6"/><circle cx="47" cy="42" r="3.6"/><circle cx="56" cy="42" r="3.6"/><circle cx="65" cy="42" r="3.6"/></g></svg>'};
const MK={3:'<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#C9A24A" stroke="#7A5A20" stroke-width="1.5"/></svg>',
2:'<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="#7A5A20" stroke-width="1.5"/><path d="M10 2a8 8 0 0 0 0 16z" fill="#C9A24A"/></svg>',
1:'<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="#9A8A70" stroke-width="1.5" stroke-dasharray="3 3"/></svg>'};
const MKTXT={3:"right spot",2:"in the word, wrong spot",1:"not in the word"};
const GAMES={
pantig:{n:"Pantig",d:"Guess the hidden Filipino word one syllable at a time. English clue included.",t:"3 min · Daily word"},
tanong:{n:"Tanong",d:"Quick-fire Pinoy trivia. Tap one of four. Easy, Medium and Hard jars.",t:"2 min · 10 questions"},
magkano:{n:"Magkano?",d:"How much is a jeepney ride now? Guess real Philippine prices on a slider.",t:"2 min · 5 prices"},
sukli:{n:"Sukli Rush",d:"You're the driver. Hand back the right change before the next \"Bayad po!\".",t:"1 min · Beat your best"}};
const ORDER=["pantig","tanong","magkano","sukli"];
const PICK=ORDER[((DAY%4)+4)%4];

/* ---------- hub ---------- */
function hub(){
  clearT();document.title="Para Po! · Pasada minigames";
  const pt=S.pantig[today];
  const item=k=>`<button type="button" class="item" data-go="${k}">${k===PICK?'<span class="bd">TODAY\'S PICK</span>':""}<span class="ic">${IC[k]}</span><span class="tx"><span class="nm">${GAMES[k].n}</span><span class="ds">${GAMES[k].d}</span></span><span class="tm">${GAMES[k].t}</span></button>`;
  main.innerHTML=`<div class="store"><section class="front" aria-labelledby="pph">
<div class="sign"><div><h1 id="pph">PARA PO!</h1><span class="sub">Minigames</span></div><span class="open">Sari-sari stop · open daily</span></div><div class="awning"></div>
<div class="shelf">${ORDER.map(item).join("")}
<button type="button" class="item" disabled aria-describedby="sgm"><span class="bd">UNDER MAINTENANCE</span><span class="ic">${IC.sungka}</span><span class="tx"><span class="nm">Sungka</span><span class="ds" id="sgm">The shell board game is being studied and polished. Back soon.</span></span><span class="tm">Soon</span></button>
<div class="item" style="border-style:dashed;background:transparent;justify-content:center;align-items:center;text-align:center;color:var(--mute)"><span class="nm" style="font-style:italic;font-size:22px">More on the shelf</span><span class="ds">New games are on their way.</span></div>
</div><div class="counter"></div></section>
<aside class="side"><div class="box"><div class="kick">BAGONG DATING · TODAY</div><div class="serif" style="font-size:24px;margin:6px 0 4px">${GAMES[PICK].n}</div><div style="font-size:14px;line-height:1.45;color:#4A3D2E">${GAMES[PICK].d}</div><button type="button" class="btn" style="width:100%;margin-top:14px" data-go="${PICK}">Play today's pick</button></div>
<div class="box lista"><h2>Listahan</h2><div style="font-size:13px;color:var(--mute);margin-bottom:10px">Your notebook at this store, saved on this device</div>
<div class="lrow"><span>Stop streak</span><b>${streak()} ${streak()===1?"day":"days"}</b></div>
<div class="lrow"><span>Games played</span><b>${S.played}</b></div>
<div class="lrow"><span>Today's Pantig</span><b>${pt&&pt.done?(pt.won?pt.g.length+" of 6":"Missed"):"Not yet"}</b></div>
<div class="lrow"><span>Best Tanong streak</span><b>${S.best.streak||0}</b></div>
<div class="lrow"><span>Best Magkano?</span><b>${S.best.magkano||0} / 500</b></div>
<div class="lrow"><span>Best Sukli Rush</span><b>${S.best.sukli||0} riders</b></div></div></aside></div>`;
  main.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{location.hash=b.dataset.go;}));
}
const gameHead=(t,sub)=>`<div class="row" style="width:100%;justify-content:space-between;align-items:center"><button type="button" class="btn alt" data-home>← Store</button><h1>${t}</h1><span style="width:84px"></span></div>${sub?`<div class="clue">${sub}</div>`:""}`;
function wireHome(){main.querySelectorAll("[data-home]").forEach(b=>b.addEventListener("click",()=>{location.hash="";}));}

/* ---------- Pantig ---------- */
const WORDS=shuffle(PP_WORDS,rng(2026));
function pantig(practice){
  clearT();document.title="Pantig · Para Po!";
  const idx=practice?Math.floor(Math.random()*WORDS.length):((DAY%WORDS.length)+WORDS.length)%WORDS.length;
  const W=WORDS[idx],ans=W[0].split("-");
  const pool=[...new Set(PP_WORDS.flatMap(w=>w[0].split("-")))].filter(s=>!ans.includes(s));
  const r=rng(idx*977+13);const tiles=shuffle([...new Set(ans)].concat(shuffle(pool,r).slice(0,12-new Set(ans).size)),r);
  const st=practice?{g:[],done:false}:(S.pantig[today]=S.pantig[today]||{g:[],done:false});
  let cur=[];let bay=false;
  const score=g=>{const m=[1,1,1],left={};ans.forEach((s,i)=>{if(g[i]===s)m[i]=3;else left[s]=(left[s]||0)+1;});g.forEach((s,i)=>{if(m[i]!==3&&left[s]){m[i]=2;left[s]--;}});return m;};
  const BAY={A:"ᜀ",I:"ᜁ",U:"ᜂ",E:"ᜁ",O:"ᜂ"};
  const BC={K:"ᜃ",G:"ᜄ",NG:"ᜅ",T:"ᜆ",D:"ᜇ",N:"ᜈ",P:"ᜉ",B:"ᜊ",M:"ᜋ",Y:"ᜌ",R:"ᜇ",L:"ᜎ",W:"ᜏ",S:"ᜐ",H:"ᜑ"};
  const baySyl=s=>{let out="";let i=0;while(i<s.length){let c=s.slice(i,i+2)==="NG"?"NG":s[i];if("AEIOU".includes(c)){out+=BAY[c];i++;continue;}const v=s[i+c.length];
      const g=c==="TS"?"":BC[c]||"";if(v&&"AEIOU".includes(v)){out+=g+(v==="I"||v==="E"?"ᜒ":v==="O"||v==="U"?"ᜓ":"");i+=c.length+1;}else{out+=g+(g?"᜔":"");i+=c.length;}}return out;};
  function draw(){
    const rows=[];for(let i=0;i<6;i++){const g=st.g[i];const m=g?score(g):null;const live=!g&&i===st.g.length&&!st.done;
      rows.push(`<div class="grow" role="row">${[0,1,2].map(j=>{const s=g?g[j]:(live?cur[j]||"":"");return `<div class="cell${s?" f":""}${live&&j===cur.length?" cur":""}" role="cell" aria-label="${s?esc(s)+(m?", "+MKTXT[m[j]]:""):"empty"}"><span${bay&&s?' class="bay" style="font-size:24px"':""}>${s?(bay?baySyl(s):esc(s)):""}</span>${m?MK[m[j]]:""}</div>`;}).join("")}</div>`);}
    const best={};st.g.forEach(g=>{const m=score(g);g.forEach((s,i)=>best[s]=Math.max(best[s]||0,m[i]));});
    const won=st.done&&st.won;
    main.innerHTML=`<div class="game">${gameHead("Pantig",`<b>Clue:</b> ${esc(W[1])} · 3 syllables${practice?" · Practice":""}`)}
<div class="grid" role="grid" aria-label="Your guesses">${rows.join("")}</div>
<div class="legend"><span>${MK[3]} right spot</span><span>${MK[2]} in the word</span><span>${MK[1]} not in it</span></div>
${st.done?`<div class="reveal">${won?`<div class="kick" style="color:var(--green)">SOLVED IN ${st.g.length}</div>`:`<div class="kick">THE WORD WAS</div>`}<div class="w">${esc(ans.join("").toLowerCase())}</div><div class="bay">${ans.map(baySyl).join("")}</div><p style="font-size:14px;line-height:1.5;color:#4A3D2E;margin:6px 0 0">${esc(W[2])}. In Baybayin, each syllable is one character.</p></div>
<div class="row">${practice?"":`<button type="button" class="btn blue" id="share">Copy my result</button>`}<button type="button" class="btn" id="again">${practice?"Another word":"Practise another word"}</button></div><div class="msg" id="msg" aria-live="polite"></div>`
:`<div class="tray">${tiles.map(s=>`<button type="button" class="syl${best[s]?" s"+best[s]:""}" data-s="${esc(s)}" aria-label="${esc(s)}${best[s]?", "+MKTXT[best[s]]:""}">${esc(s)}</button>`).join("")}</div>
<div class="row"><button type="button" class="btn alt" id="del">Erase</button><button type="button" class="btn" id="go" ${cur.length<3?"disabled":""}>Guess</button></div>
<label style="display:flex;align-items:center;gap:8px;font-size:14px;min-height:44px"><input type="checkbox" id="bay" ${bay?"checked":""} style="width:20px;height:20px"> Show syllables in Baybayin</label><div class="msg" id="msg" aria-live="polite"></div>`}</div>`;
    wireHome();
    main.querySelectorAll(".syl").forEach(b=>b.addEventListener("click",()=>{if(cur.length<3){cur.push(b.dataset.s);draw();}}));
    const on=(id,f)=>{const e=document.getElementById(id);if(e)e.addEventListener(id==="bay"?"change":"click",f);};
    on("del",()=>{cur.pop();draw();});
    on("bay",e=>{bay=e.target.checked;draw();});
    on("go",()=>{if(cur.length<3)return;st.g.push(cur);cur=[];const m=score(st.g[st.g.length-1]);
      if(m.every(x=>x===3)){st.done=true;st.won=true;}else if(st.g.length>=6){st.done=true;st.won=false;}
      if(st.done)played();if(!practice)save();draw();});
    on("again",()=>pantig(true));
    on("share",()=>{const t=`Pantig ${today} ${st.won?st.g.length:"X"}/6\n`+st.g.map(g=>score(g).map(x=>x===3?"●":x===2?"◐":"○").join("")).join("\n")+"\nazriel0508.github.io/pasada/parapo.html";
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$("#msg").textContent="Copied. Paste it in your group chat!";},()=>{$("#msg").textContent=t;});});
  }
  draw();
}

/* ---------- Tanong ---------- */
function tanongMenu(){
  clearT();document.title="Tanong · Para Po!";
  const done=S.best["daily-"+today];
  main.innerHTML=`<div class="game">${gameHead("Tanong","Pick a jar. 15 seconds a question.")}
<div class="pick"><button type="button" class="pickb" data-m="daily"><b>Daily 10</b><span>${done!==undefined?`Today: ${done} points. Play again for fun.`:"The same 10 questions for everyone today."}</span></button>
<button type="button" class="pickb" data-m="streak"><b>Streak</b><span>Keep going until 3 mistakes. Best: ${S.best.streak||0}</span></button>
<button type="button" class="pickb" data-m="1"><b>Easy jar</b><span>Everyday Pinoy life</span></button>
<button type="button" class="pickb" data-m="2"><b>Medium jar</b><span>Food, slang and places</span></button>
<button type="button" class="pickb" data-m="3"><b>Hard jar</b><span>Geography and history</span></button></div>
<p class="src" style="text-align:center">Two helpers, once per game: <b>Bulong</b> removes two wrong answers. <b>Utang</b> skips a question now. It comes back at the end worth 2 points, but a miss costs 1.</p></div>`;
  wireHome();
  main.querySelectorAll("[data-m]").forEach(b=>b.addEventListener("click",()=>tanong(b.dataset.m)));
}
function tanong(mode){
  clearT();
  let qs;const all=PP_QS.map((q,i)=>({q,i}));
  if(mode==="daily"){const r=rng(DAY*31+7);const by=l=>shuffle(all.filter(x=>x.q[0]===l),r);qs=[...by(1).slice(0,4),...by(2).slice(0,4),...by(3).slice(0,2)];}
  else if(mode==="streak"){qs=[1,2,3].flatMap(l=>shuffle(all.filter(x=>x.q[0]===l),Math.random));}
  else qs=shuffle(all.filter(x=>x.q[0]===+mode),Math.random).slice(0,10);
  let i=0,pts=0,right=0,miss=0,bulong=true,utang=true,owed=null,inOwed=false;
  const title=mode==="daily"?"Daily 10":mode==="streak"?"Streak":["","Easy","Medium","Hard"][mode]+" jar";
  function ask(){
    clearT();
    let item;
    if(mode==="streak"&&miss>=3)return end();
    if(i<qs.length&&!(mode==="streak"&&miss>=3))item=qs[i];
    else if(owed){item=owed;inOwed=true;owed=null;}
    else return end();
    const q=item.q,r=rng(item.i*13+DAY);const opts=shuffle([q[2],q[3],q[4],q[5]],r);
    let left=15;
    main.innerHTML=`<div class="game">${gameHead("Tanong")}<div class="stat"><span>${title}${inOwed?" · <b>Utang, worth 2</b>":""}</span><span>${mode==="streak"?`${right} right · ${3-miss} ${3-miss===1?"life":"lives"} left`:`Question ${Math.min(i+1,qs.length)} of ${qs.length}`} · ${pts} pts</span></div>
<div class="meter" aria-hidden="true"><i id="bar" style="width:100%"></i></div>
<div class="q"><div class="qt">${curly(esc(q[1])).replace(/&quot;([^&]*)&quot;/g,"\u201c$1\u201d")}</div><div class="opts">${opts.map(o=>`<button type="button" class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="msg" id="msg" aria-live="polite"></div></div>
<div class="row"><button type="button" class="btn alt" id="bul" ${bulong?"":"disabled"}>Bulong (hint)</button><button type="button" class="btn alt" id="ut" ${utang&&!inOwed&&mode!=="streak"?"":"disabled"}>Utang (pay later)</button><button type="button" class="btn" id="nx" hidden>Next</button></div></div>`;
    wireHome();
    const B=[...main.querySelectorAll(".opt")];
    const finish=(pick)=>{clearT();B.forEach(b=>{b.disabled=true;if(b.dataset.o===q[2])b.classList.add("ok");else if(b.dataset.o===pick)b.classList.add("no");});
      const ok=pick===q[2];
      if(ok){pts+=inOwed?2:1;right++;}else{if(inOwed)pts-=1;miss++;}
      $("#msg").innerHTML=`${ok?"<b>Tama!</b> ":pick===null?"<b>Time's up.</b> ":"<b>Mali.</b> "}${esc(q[6]).replace(/&quot;([^&]*)&quot;/g,"\u201c$1\u201d")}`;
      $("#bul").disabled=true;$("#ut").disabled=true;const nx=$("#nx");nx.hidden=false;nx.focus();
      nx.addEventListener("click",()=>{if(!inOwed)i++;inOwed=false;ask();});};
    B.forEach(b=>b.addEventListener("click",()=>finish(b.dataset.o)));
    $("#bul").addEventListener("click",()=>{bulong=false;$("#bul").disabled=true;shuffle(B.filter(b=>b.dataset.o!==q[2]),Math.random).slice(0,2).forEach(b=>{b.classList.add("gone");b.disabled=true;});});
    $("#ut").addEventListener("click",()=>{utang=false;owed=item;i++;ask();});
    timers.push(setInterval(()=>{left-=.25;const bar=$("#bar");if(bar)bar.style.width=Math.max(0,left/15*100)+"%";if(left<=0)finish(null);},250));
  }
  function end(){
    clearT();played();
    let note="";
    if(mode==="daily"&&S.best["daily-"+today]===undefined){S.best["daily-"+today]=pts;}
    if(mode==="streak"&&right>(S.best.streak||0)){S.best.streak=right;note="New best streak!";}
    save();
    main.innerHTML=`<div class="game">${gameHead("Tanong")}<div class="reveal"><div class="kick">${esc(title.toUpperCase())}</div><div class="big">${mode==="streak"?right:pts}</div><div>${mode==="streak"?"right answers in a row":"points"}${note?` · <b>${note}</b>`:""}</div></div>
<div class="row"><button type="button" class="btn" id="again">Play again</button><button type="button" class="btn alt" id="menu">Other jars</button></div></div>`;
    wireHome();$("#again").addEventListener("click",()=>tanong(mode));$("#menu").addEventListener("click",tanongMenu);
  }
  ask();
}

/* ---------- Magkano? ---------- */
function magkano(){
  clearT();document.title="Magkano? · Para Po!";
  const set=shuffle(PP_PRICES,rng(DAY*17+3)).slice(0,5);let i=0,total=0;
  const peso=n=>"₱"+n.toLocaleString("en-PH");
  function ask(){
    const p=set[i];const mid=Math.round(p[2]/2);
    main.innerHTML=`<div class="game">${gameHead("Magkano?")}<div class="stat"><span>Price ${i+1} of 5</span><span>${total} pts</span></div>
<div class="q"><div class="qt">${esc(p[0])}</div><div class="big" id="val" aria-live="polite" style="text-align:center">${peso(mid)}</div>
<label for="sl" class="src">Slide to your guess (₱0 to ${peso(p[2])})</label><input type="range" class="slider" id="sl" min="0" max="${p[2]}" step="1" value="${mid}">
<div class="row"><button type="button" class="btn alt" id="mn" aria-label="Lower by one peso">−₱1</button><button type="button" class="btn" id="lock">Lock it in</button><button type="button" class="btn alt" id="pl" aria-label="Raise by one peso">+₱1</button></div><div id="res"></div></div></div>`;
    wireHome();
    const sl=$("#sl"),val=$("#val");const upd=()=>{val.textContent=peso(+sl.value);};
    sl.addEventListener("input",upd);
    $("#mn").addEventListener("click",()=>{sl.value=Math.max(0,+sl.value-1);upd();});
    $("#pl").addEventListener("click",()=>{sl.value=Math.min(p[2],+sl.value+1);upd();});
    $("#lock").addEventListener("click",()=>{
      const g=+sl.value,off=Math.abs(g-p[1]);const sc=Math.round(100*Math.max(0,1-off/(0.3*p[2])));total+=sc;
      sl.disabled=true;$("#mn").disabled=true;$("#pl").disabled=true;
      const lk=$("#lock");lk.textContent=i<4?"Next price":"See my score";
      $("#res").innerHTML=`<div class="reveal" style="margin:6px auto 0"><div class="kick">${sc>=95?"SAKTO!":sc>=60?"MALAPIT!":"MALAYO!"} · +${sc} PTS</div><div class="w">${peso(p[1])}</div><p style="margin:4px 0;font-size:14px">You guessed ${peso(g)}. ${esc(p[3])}</p><div class="src">Source: <a href="${esc(p[5])}" target="_blank" rel="noopener noreferrer">${esc(p[4])}</a></div></div>`;
      lk.replaceWith(lk.cloneNode(true));$("#lock").addEventListener("click",()=>{i++;i<5?ask():end();});$("#lock").focus();
    });
  }
  function end(){played();let note="";if(total>(S.best.magkano||0)){S.best.magkano=total;note=" · <b>New best!</b>";}save();
    main.innerHTML=`<div class="game">${gameHead("Magkano?")}<div class="reveal"><div class="kick">YOUR SCORE</div><div class="big">${total}</div><div>out of 500${note}</div></div><div class="row"><button type="button" class="btn" id="again">Play again</button></div><p class="src">Prices are checked against the sources shown. Tell us if one changes.</p></div>`;
    wireHome();$("#again").addEventListener("click",magkano);}
  ask();
}

/* ---------- Sukli Rush ---------- */
function sukli(){
  clearT();document.title="Sukli Rush · Para Po!";
  main.innerHTML=`<div class="game">${gameHead("Sukli Rush","You're the driver. Give each rider the right change.")}
<div class="reveal"><p style="margin:0 0 8px;line-height:1.5">A rider pays. Tap coins and bills to make their change, then hand it over. You have 60 seconds. A wrong change costs 5 seconds.</p><div class="src">Best: ${S.best.sukli||0} riders</div></div>
<button type="button" class="btn" id="start">Start driving</button></div>`;
  wireHome();$("#start").addEventListener("click",run);
}
function run(){
  clearT();
  const FARES=[14,14,14,15,17,17,18,20,21,23,25,27];const DEN=[1,5,10,20,50];
  let t=60,served=0,give=[],fare,paid;
  const LINES=["Bayad po!","Bayad po, isa lang.","Pakiabot po ang bayad.","Bayad po, estudyante.","Isa pong Cubao!","Bayad po, salamat."];
  function next(){fare=FARES[Math.floor(Math.random()*FARES.length)];const opts=[20,50,100].filter(b=>b>fare);paid=opts[Math.floor(Math.random()*opts.length)];give=[];draw();}
  function draw(){
    const sum=give.reduce((a,b)=>a+b,0);
    main.innerHTML=`<div class="game">${gameHead("Sukli Rush")}<div class="stat"><span><b id="tt">${Math.ceil(t)}</b> s left</span><span>${served} ${served===1?"rider":"riders"} served</span></div>
<div class="meter" aria-hidden="true"><i id="bar" style="width:${t/60*100}%"></i></div>
<div class="pax"><span class="serif" style="font-size:22px">“${esc(LINES[served%LINES.length])}”</span><span>Fare <b>₱${fare}</b> · Paid <b>₱${paid}</b></span></div>
<div class="tray2" aria-live="polite">${give.length?give.map(v=>`<span class="chip">₱${v}</span>`).join(""):'<span class="src">Your change goes here</span>'}<span style="margin-left:auto;font-weight:700">₱${sum}</span></div>
<div class="coins">${DEN.map(v=>v>=50?`<button type="button" class="bill b${v}" data-v="${v}">₱${v}</button>`:`<button type="button" class="coin${v===1||v===5?" s":""}" data-v="${v}">₱${v}</button>`).join("")}</div>
<div class="row"><button type="button" class="btn alt" id="clr">Take it back</button><button type="button" class="btn" id="hand">Hand over ₱${sum}</button></div><div class="msg" id="msg" aria-live="polite"></div></div>`;
    wireHome();
    main.querySelectorAll("[data-v]").forEach(b=>b.addEventListener("click",()=>{give.push(+b.dataset.v);give.sort((a,b)=>b-a);draw();}));
    $("#clr").addEventListener("click",()=>{give=[];draw();});
    $("#hand").addEventListener("click",()=>{const s=give.reduce((a,b)=>a+b,0);
      if(s===paid-fare){served++;next();$("#msg").textContent="Salamat po!";}
      else{t=Math.max(0,t-5);give=[];draw();$("#msg").textContent=s<paid-fare?`Kulang! The change is ₱${paid-fare}. −5 s`:`Sobra! The change is ₱${paid-fare}. −5 s`;}});
  }
  timers.push(setInterval(()=>{t-=.25;const e=$("#tt"),b=$("#bar");if(e)e.textContent=Math.ceil(t);if(b)b.style.width=Math.max(0,t/60*100)+"%";if(t<=0)end();},250));
  function end(){clearT();played();let note="";if(served>(S.best.sukli||0)){S.best.sukli=served;note=" · <b>New best!</b>";}save();
    main.innerHTML=`<div class="game">${gameHead("Sukli Rush")}<div class="reveal"><div class="kick">END OF THE ROUTE</div><div class="big">${served}</div><div>${served===1?"rider":"riders"} served${note}</div></div><div class="row"><button type="button" class="btn" id="again">Drive again</button></div></div>`;
    wireHome();$("#again").addEventListener("click",run);}
  next();
}

const MAINT=true; /* Felix 2026-12-09: paused; set false to bring the games back */
function route(){
  const h=location.hash.slice(1);window.scrollTo(0,0);
  if(MAINT){clearT();main.innerHTML=`<div class="game" style="padding-top:40px"><div class="reveal"><div class="kick">UNDER MAINTENANCE</div><div class="w">Para Po!</div><p style="line-height:1.5">The minigames are being reworked with new games and a new look. Check back soon.</p></div><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="./">Back to the windshield</a></div>`;return;}
  if(h==="pantig")pantig(false);else if(h==="tanong")tanongMenu();else if(h==="magkano")magkano();else if(h==="sukli")sukli();else hub();
}
window.addEventListener("hashchange",route);route();
})();
