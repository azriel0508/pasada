/* Para Po! minigame stop. (c) 2026 PasikLabs. All rights reserved. */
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
pantig:{n:"Pantig",d:"We hide a Filipino word. You guess it one syllable at a time, with an English clue to help.",t:"3 min · Daily word"},
tanong:{n:"Filipino Trivia",d:"Seven quick questions about the Philippines, new every day. The first few are easy. The last one is a real test.",t:"2 min · 7 questions a day"},
magkano:{n:"Magkano?",d:"How much is a kilo of mangoes these days? Or a new passport? Look at the photo, guess the real price and see how close you get.",t:"2 min · 7 prices a day"},
sukli:{n:"Sukli Rush",d:"You're driving the jeep and the fares keep coming. Hand back the right change before the next \"Bayad po!\"",t:"1 min · Beat your best"},
sungka:{n:"Sungka",d:"The shell game your lola probably always won. Play against Bata, Kuya, or Lola herself.",t:"Soon"}};
const OPEN=["tanong"], SOON=["pantig","magkano","sukli","sungka"];
const ORDER=["pantig","tanong","magkano","sukli"];
const PICK=ORDER[((DAY%4)+4)%4];

/* ---------- hub: candy-jar counter (Dec 11). Only Filipino Trivia is open. ---------- */
function jarSVG(active,w,sign){
  const r=rng(active?7:w);let c="";
  const cols=active?["#F2CD4A","#F2CD4A","#2B4A94","#2B4A94","#C8281F"]:["#C9A24A","#A8743F","#2F6B4F","#C9B8A0","#C8281F","#2B4A94"];
  const n=active?30:18;
  for(let i=0;i<n;i++){const x=26+(i%6)*9.3+((i/6|0)%2?4.5:0),y=124-(i/6|0)*10;c+=`<circle cx="${x.toFixed(1)}" cy="${y}" r="5.4" fill="${cols[Math.floor(r()*cols.length)]}"/>`;}
  if(!active)c=`<g style="filter:blur(3px)">${c}</g><rect x="15" y="27" width="70" height="105" fill="#F4F1EA" opacity=".55"/>`;
  return `<svg class="jar" aria-hidden="true" width="${w}" height="${Math.round(w*1.4)}" viewBox="0 0 100 140"><rect x="26" y="8" width="48" height="13" rx="3" fill="${active?"#C8281F":"#9B8F7E"}" stroke="#2A2118" stroke-width="1.5"/><path d="M18 22h64l4 8v100a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V30z" fill="#EAF2F0" stroke="#2A2118" stroke-width="1.5"/>${c}<path d="M22 36v80" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>${sign?`<path d="M30 58h34l12 17-12 17H30z" fill="#F3E3B0" stroke="#2A2118" stroke-width="1.5" stroke-linejoin="round"/><circle cx="66" cy="75" r="2.6" fill="#2A2118"/><text x="46" y="83" font-size="22" text-anchor="middle" font-family="Bungee" fill="#C8281F">${sign}</text>`:""}</svg>`;
}
function hub(){
  clearT();document.title="Para Po! Filipino minigames and daily trivia by Pasada";
  const t=S.trivia||{},td=t[today],mkd=S.mk&&S.mk[today]&&S.mk[today].t!==undefined?S.mk[today]:null;
  main.innerHTML=`<div class="jstore"><div class="jhead"><div><h1 class="jt">PARA PO!</h1><div class="js">SARI-SARI STOP · PICK A JAR</div></div><div class="jnote">${MK_OPEN?"Bagong dating: Magkano?":"Bawal ang utang ngayon. Trivia lang muna."}</div></div>
<div class="jshelf${ANO_OPEN?" two three":MK_OPEN?" two":""}">
 <div class="jslot big"><button type="button" class="jarbtn" data-go="tanong" aria-label="Open Filipino Trivia">${jarSVG(true,190,MK_OPEN?"?":"")}</button>
  <div class="jcard"><div class="jct">FILIPINO TRIVIA</div><p>${esc(GAMES.tanong.d)}</p><div class="chips"><span class="c1">3 easy</span><span class="c2">3 medium</span><span class="c3">1 hard</span></div><button type="button" class="btn" data-go="tanong">${td?`See today's answers · ${td.right} of 7`:"Open the jar"}</button></div></div>
 ${MK_OPEN?`<div class="jslot big"><button type="button" class="jarbtn" data-go="magkano" aria-label="Open Magkano?">${jarSVG(true,190,"₱")}</button>
  <div class="jcard"><div class="jct">MAGKANO?</div><p>${esc(GAMES.magkano.d)}</p><button type="button" class="btn" data-go="magkano">${mkd?`See today's prices · ${mkd.t} of 700`:"Guess today's 7 prices"}</button><button type="button" class="btn alt jmore" data-go="mahal">Which costs more?</button></div></div>`:""}
 ${ANO_OPEN?`<div class="jslot big"><button type="button" class="jarbtn" data-go="ano" aria-label="Open Ano Ako?">${jarSVG(true,190,"!")}</button>
  <div class="jcard"><div class="jct">ANO AKO?</div><p>Something Filipino is hiding behind the curtain. Name it from its shadow before the curtain opens.</p><button type="button" class="btn" data-go="ano">Play today's 5</button></div></div>`:""}
 ${SOON.filter(k=>!(MK_OPEN&&k==="magkano")).map((k,i)=>`<div class="jslot"><div class="jarwrap">${jarSVG(false,110)}</div><div class="jtag" style="--r:${[-1.5,1,-1,1.5][i]}deg"><div class="jtn"><b>${GAMES[k].n}</b><span class="soonb">SOON</span></div><p>${esc(curly(GAMES[k].d))}</p></div></div>`).join("")}
</div></div>`;
  main.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{snd("jar");location.hash=b.dataset.go;}));
}
const gameHead=(t,sub)=>`<div class="row" style="width:100%;justify-content:space-between;align-items:center"><button type="button" class="btn alt" data-home>← Store</button><h1>${t}</h1><span style="width:84px"></span></div>${sub?`<div class="clue">${sub}</div>`:""}`;
function wireHome(){main.querySelectorAll("[data-home]").forEach(b=>b.addEventListener("click",()=>{snd("store");location.hash="";}));}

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
    on("share",()=>{const t=`Pantig ${today} ${st.won?st.g.length:"X"}/6\n`+st.g.map(g=>score(g).map(x=>x===3?"●":x===2?"◐":"○").join("")).join("\n")+"\nplaypasada.com/parapo.html";
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$("#msg").textContent="Copied. Paste it in your group chat!";},()=>{$("#msg").textContent=t;});});
  }
  draw();
}

/* ---------- Filipino Trivia: 7 a day (3 easy, 3 medium, 1 hard), schedule in trivia.js ---------- */
const LAB=window.PP_LAB===true;
let labOff=0;
const keyOf=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate());};
function dayIdx(k){return dnum(k)-dnum(PP_TEPOCH);}
function dayIds(k){const n=dayIdx(k),L=PP_TDAYS.length;return PP_TDAYS[((n%L)+L)%L];}
function daySet(k,ids){const q=(ids||dayIds(k)).map(i=>PP_TRIVIA[i]);
  return [...q.filter(x=>x[0]===1),...q.filter(x=>x[0]===2),...q.filter(x=>x[0]===3)];}
const LV=["","Easy","Medium","Hard"],TOP={food:"Food",geo:"Places",history:"History",culture:"Culture",pop:"Pop culture",life:"Everyday life",mix:"Pinoy life",sports:"Sports",music:"Music",tv:"TV",film:"Film",nature:"Nature",language:"Language",faith:"Faith and fiestas",science:"Science",brands:"Brands",world:"Pinoy abroad"};
const fmt=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString("en-PH",{month:"short",day:"numeric",timeZone:"UTC"});};
const nice=t=>curly(esc(t)).replace(/&quot;([^&]*)&quot;/g,"“$1”");
const SFX=true; /* 2026-12-11: Tindahan (B) is the live set; the lab can still switch A/B/C */
const PICKS=LAB&&!window.PP_LIVESND; /* lab sound picker */
const snd=k=>{if(SFX&&window.PPSND)PPSND.play(k,PICKS?undefined:"B");};
function sndBar(){ /* lab: pick a sound set + mute, fixed bottom-left */
  if(!SFX||!window.PPSND||document.getElementById("ppsb"))return;
  if(!PICKS){const top=document.querySelector("header.top");if(!top)return;const m=document.createElement("button");m.type="button";m.id="ppsb";m.className="ppmute";
    const lab=()=>{m.textContent=PPSND.on?"🔊":"🔇";m.setAttribute("aria-label",PPSND.on?"Mute sounds":"Turn sounds on");m.setAttribute("aria-pressed",String(!PPSND.on));};
    m.addEventListener("click",()=>{PPSND.setOn(!PPSND.on);lab();});lab();top.appendChild(m);return;}
  const d=document.createElement("div");d.id="ppsb";d.className="ppsb";
  const draw=()=>{d.innerHTML=`<span class="ppsl">SOUNDS</span>${PPSND.SETS.map(([k,n])=>`<button type="button" data-s="${k}" aria-pressed="${PPSND.set===k}">${k} ${n}</button>`).join("")}<button type="button" data-m="1" aria-pressed="${!PPSND.on}">${PPSND.on?"🔊":"🔇"}</button>`;
    d.querySelectorAll("[data-s]").forEach(b=>b.addEventListener("click",()=>{PPSND.pick(b.dataset.s);if(!PPSND.on)PPSND.setOn(true);draw();PPSND.play("right");}));
    d.querySelector("[data-m]").addEventListener("click",()=>{PPSND.setOn(!PPSND.on);draw();});};
  draw();document.body.appendChild(d);}
function tanongMenu(){
  clearT();document.title="Filipino Trivia · Para Po!";
  const k=LAB?keyOf(dnum(today)+labOff):today;S.trivia=S.trivia||{};
  if(S.trivia[k])return review(k);
  tanong(k);
}
function labPanel(k){
  return `<details class="lab" open style="margin-top:18px;border:2px dashed var(--red);border-radius:6px;padding:10px 14px;background:#fff;width:100%;box-sizing:border-box"><summary style="font-weight:800;color:var(--red)">TEST LAB</summary>
<div class="row" style="flex-wrap:wrap;gap:8px;margin:8px 0"><button type="button" class="btn alt" data-d="-1">← Day before</button><span>Day ${dayIdx(k)+1} of ${PP_TDAYS.length} · ${esc(k)}</span><button type="button" class="btn alt" data-d="1">Day after →</button><button type="button" class="btn alt" id="rs">Forget this day's result</button></div>
<div style="font-size:13px;color:var(--mute)">Bank: ${PP_TRIVIA.length} questions · ${PP_TDAYS.length} scheduled days from ${esc(PP_TEPOCH)} (then the schedule repeats).</div>
<ol style="font-size:14px;line-height:1.5;padding-left:20px">${daySet(k).map(q=>`<li><b>${LV[q[0]]}</b> · ${esc(TOP[q[7]]||q[7])} · ${nice(q[1])} <i>(${esc(q[2])})</i> ${q[8]?`<a href="${esc(q[8])}" target="_blank" rel="noopener">source</a>`:""}</li>`).join("")}</ol>
<details><summary>Browse the whole bank</summary><input id="lq" aria-label="Filter questions" placeholder="Filter by word or topic" style="width:100%;padding:8px;margin:8px 0;font:inherit;box-sizing:border-box"><div id="ll" style="max-height:360px;overflow:auto;font-size:13px"></div></details></details>`;
}
function wireLab(){
  main.querySelectorAll("[data-d]").forEach(b=>b.addEventListener("click",()=>{labOff+=+b.dataset.d;tanongMenu();}));
  $("#rs").addEventListener("click",()=>{const k=keyOf(dnum(today)+labOff);delete S.trivia[k];save();tanongMenu();});
  const draw=()=>{const f=$("#lq").value.toLowerCase();$("#ll").innerHTML=PP_TRIVIA.filter(q=>!f||(q.join(" ").toLowerCase().includes(f))).map(q=>`<div style="border-bottom:1px solid #eee;padding:4px 0"><b>${LV[q[0]]}</b> · ${esc(q[7])} · ${esc(q[9])} · ${nice(q[1])} → <b>${esc(q[2])}</b> <span style="color:var(--mute)">(${esc(q[3])}, ${esc(q[4])}, ${esc(q[5])})</span></div>`).join("");};
  $("#lq").addEventListener("input",draw);draw();
}
function awnDraw(){const el=document.querySelector(".awn");if(!el)return;const W=Math.max(200,el.clientWidth),H=44,top=6,body=22;
  let n=Math.round(W/46);if(n%2===0)n++;const w=W/n,d=Math.min(14,w*.45);let g="";
  for(let i=0;i<n;i++){const x=i*w,red=i%2===0,f=red?"#C8281F":"#FBF6EA";
    g+=`<path d="M${x} ${top}H${x+w}V${top+body}Q${x+w/2} ${top+body+d*2} ${x} ${top+body}Z" fill="${f}"${red?"":' stroke="#D9CCB2" stroke-width="1"'}/>`;
    g+=`<path d="M${x} ${top+body}Q${x+w/2} ${top+body+d*2} ${x+w} ${top+body}" fill="none" stroke="rgba(42,33,24,.18)" stroke-width="1"/>`;}
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}<rect x="0" y="${top+body-4}" width="${W}" height="4" fill="rgba(42,33,24,.08)"/><rect x="0" y="0" width="${W}" height="${top+1}" rx="1" fill="#6B4A2E"/></svg>`;}
addEventListener("resize",()=>awnDraw());
function tanong(k){
  clearT();
  const qs=daySet(k);const order=qs.map((_,j)=>j);let pos=0,right=0,bulong=true,utang=true,skipped=-1;const log=[];
  function ask(){
    clearT();if(pos>=order.length)return end();
    const j=order[pos],q=qs[j],r=rng(dayIdx(k)*97+j);const opts=shuffle([q[2],q[3],q[4],q[5]],r);
    const owed=j===skipped;
    let left=15;
    const cds=qs.map((x,n)=>{const st=log[n]?(log[n].ok?"ok":"no"):n===j?"now":"next";return `<span class="cd t${x[0]} ${st}"></span>`;}).join("");
    main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv">
<div class="tvbar"><button type="button" class="lnk" data-home>← Store</button><span class="tvtitle">FILIPINO TRIVIA</span><span style="font-size:14px;font-weight:700">${esc(fmt(k))}</span></div>
<div class="tvbar"><div class="candies" role="img" aria-label="${Object.keys(log).length} of 7 answered, ${right} right">${cds}</div><span class="tvhint">Each right answer drops a candy in your jar</span></div>
<div class="qsign"><div class="qmeta"><span>QUESTION ${j+1} OF 7 · ${esc((TOP[q[7]]||"").toUpperCase())}${owed?" · UTANG":""}</span><span class="lvl l${q[0]}">${LV[q[0]]}</span></div><div class="qtext">${nice(q[1])}</div></div>
<div class="signs">${opts.map((o,n)=>`<button type="button" class="sign2 s${n}" data-o="${esc(o)}"><span class="k">${"ABCD"[n]}</span><span class="v">${esc(o)}</span></button>`).join("")}</div>
<div class="tvmsg" id="msg" aria-live="polite"></div>
<div class="tvfoot"><span class="tclock" id="clk">0:15</span><div class="tbar" aria-hidden="true"><i id="bar" style="width:100%"></i></div>
<button type="button" class="help" id="bul" ${bulong?"":"disabled"}><b>Bulong</b><span>Removes 2 wrong answers</span></button>
<button type="button" class="help" id="ut" ${utang&&pos<qs.length&&pos<qs.length-1?"":"disabled"}><b>Utang</b><span>Skip now, answer at the end</span></button></div>
<button type="button" class="tvnext" id="nx" hidden>${pos===order.length-1?"See results":"Next question"}</button>
</div><div class="counter2" aria-hidden="true"></div>`;
    wireHome();awnDraw();
    const B=[...main.querySelectorAll(".sign2")];
    const finish=pick=>{clearT();B.forEach(b=>{b.disabled=true;if(b.dataset.o===q[2])b.classList.add("right");else if(b.dataset.o===pick)b.classList.add("wrong");else b.classList.add("dim");});
      const ok=pick===q[2];if(ok)right++;log[j]={ok,pick};snd(pick===null?"up":ok?"right":"wrong");
      $("#msg").innerHTML=`${ok?"<b>Tama!</b> ":pick===null?"<b>Time's up.</b> The answer is "+esc(q[2])+". ":"<b>Mali.</b> The answer is "+esc(q[2])+". "}${nice(q[6])}`;
      $("#bul").disabled=true;$("#ut").disabled=true;const nx=$("#nx");nx.hidden=false;nx.focus();nx.addEventListener("click",()=>{if(pos<order.length-1)snd("next");pos++;ask();});};
    B.forEach(b=>b.addEventListener("click",()=>{snd("tap");finish(b.dataset.o);}));
    $("#bul").addEventListener("click",()=>{snd("bulong");bulong=false;$("#bul").disabled=true;shuffle(B.filter(b=>b.dataset.o!==q[2]),Math.random).slice(0,2).forEach(b=>{b.classList.add("gone");b.disabled=true;});});
    $("#ut").addEventListener("click",()=>{snd("utang");utang=false;skipped=j;order.splice(pos,1);order.push(j);ask();});
    timers.push(setInterval(()=>{left-=.25;const bar=$("#bar"),c=$("#clk");if(bar)bar.style.width=Math.max(0,left/15*100)+"%";if(c){const sec=Math.max(0,Math.ceil(left)),was=c.textContent;c.textContent="0:"+String(sec).padStart(2,"0");if(sec>0&&sec<=5&&was!==c.textContent)snd("tick");}if(left<=0)finish(null);},250));
  }
  function end(){
    clearT();S.trivia=S.trivia||{};
    const L=qs.map((_,n)=>log[n]||{ok:false,pick:null});
    if(!S.trivia[k]||LAB){S.trivia[k]={right,log:L,q:dayIds(k)};if(k===today)played();if(right>(S.best.trivia||0))S.best.trivia=right;}
    save();snd(right===7?"top":right>=4?"mid":"low");review(k);
  }
  ask();
}
function review(k){
  clearT();const r=S.trivia[k],qs=daySet(k,r.q||PP_TOLD[k]);
  const sq={1:["🟨","⬜"],2:["🟦","⬜"],3:["🟥","⬜"]};
  const grid=qs.map((q,j)=>sq[q[0]][r.log[j]&&r.log[j].ok?0:1]);
  const share=`Filipino Trivia · ${fmt(k)}\n${grid.slice(0,3).join("")} ${grid.slice(3,6).join("")} ${grid[6]}  ${r.right}/7\nplaypasada.com/parapo.html#tanong`;
  const cds=qs.map((x,n)=>`<span class="cd t${x[0]} ${r.log[n]&&r.log[n].ok?"ok":"no"}"></span>`).join("");
  main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv">
<div class="tvbar"><button type="button" class="lnk" data-home>← Store</button><span class="tvtitle">FILIPINO TRIVIA</span><span style="font-size:14px;font-weight:700">${esc(fmt(k))}</span></div>
<div class="qsign rsign"><div class="qmeta"><span>TODAY'S 7 · ${esc(fmt(k).toUpperCase())}</span><span class="candies" role="img" aria-label="${r.right} of 7 right">${cds}</span></div>
<div class="rscore">${r.right} <small>OF</small> 7</div><div class="rline">${["Better luck tomorrow.","Keep at it.","Keep at it.","Not bad.","Solid run.","Sharp!","Almost perfect.","Perfect jar!"][r.right]}</div></div>
<div class="rbtns"><button type="button" class="tvnext" id="share">Copy result</button><button type="button" class="help" data-home><b>Back to the store</b></button>${LAB?`<button type="button" class="help" id="again"><b>Play again (lab)</b></button>`:""}</div>
<div class="tvmsg" id="msg" aria-live="polite"></div>
<ol class="rev3">${qs.map((q,j)=>{const l=r.log[j]||{};return `<li class="${l.ok?"ok":"no"}"><span class="cd t${q[0]} ${l.ok?"ok":"no"}" aria-label="${l.ok?"Right":"Missed"}"></span><div class="rbody"><div class="rt">${nice(q[1])}</div><div class="ra"><b>${esc(q[2])}</b>${!l.ok&&l.pick?` <span class="ry">· you said ${esc(l.pick)}</span>`:""}</div></div></li>`;}).join("")}</ol>
<p class="tvhint" style="text-align:center">A new set of 7 arrives at midnight.</p>${LAB?labPanel(k):""}</div><div class="counter2" aria-hidden="true"></div>`;
  wireHome();awnDraw();if(LAB){wireLab();$("#again").addEventListener("click",()=>tanong(k));}
  $("#share").addEventListener("click",()=>{(navigator.clipboard?navigator.clipboard.writeText(share):Promise.reject()).then(()=>{$("#msg").textContent="Copied. Paste it in your group chat!";},()=>{$("#msg").textContent=share;});});
}

/* ---------- Magkano?: photo price games. Prices, photos and daily sets are in prices.js ----------
   magkano = Today's 7: type the price, one guess each. mahal = Which costs more?: endless streak. */
const MK_OPEN=true; /* both price games are open on the live site */
const MKI=Object.fromEntries((typeof PP_MK==="undefined"?[]:PP_MK).map(([id,n,u,p,note,g,conf,src,url,lv])=>[id,{id,n,u,p,note,g,conf,src,url,lv}]));
const peso=n=>"₱"+Number(n).toLocaleString("en-PH");
let mkOff=0;
const mkKey=()=>LAB?keyOf(dnum(today)+mkOff):today;
const mkIdx=k=>{const n=dnum(k)-dnum(PP_MKEPOCH),L=PP_MKDAYS.length;return ((n%L)+L)%L;};
/* how close: within 5% (or a peso) 100, 10% (₱2) 80, 25% (₱4) 50, 50% 20 */
function mkScore(g,p){const d=Math.abs(g-p);return d<=Math.max(p*.05,1)?100:d<=Math.max(p*.1,2)?80:d<=Math.max(p*.25,4)?50:d<=p*.5?20:0;}
const MKW={100:["Sakto!","Spot on."],80:["Ang lapit!","So close."],50:["Medyo malapit","Pretty close."],20:["Malayo-layo","A bit far off."],0:["Ang layo!","Way off."]};
const mkPic=(it,cls)=>`<img class="${cls||"mkimg"}" src="parapo/prices/${it.id}.jpg" alt="${esc(it.n)}" width="960" height="720" decoding="async">`;
const mkDot=(v,now)=>`<span class="cd ${v===undefined?(now?"mknow":"mknext"):"m"+v}"></span>`;
const mkBar=right=>`<div class="tvbar mkbar"><button type="button" class="lnk" data-home>← Store</button><h1 class="tvtitle">MAGKANO?</h1><span class="mkright">${right}</span></div>`;
const mkTag=(t,cls)=>`<div class="mktag ${cls||""}"><span>${t}</span></div>`;
/* a day in progress is kept, so a reload carries on from the same item. Prices are saved with the guess, so old results never change. */
function mkDay(k){S.mk=S.mk||{};if(S.mk[k]&&!S.mk[k].g.length)delete S.mk[k];return S.mk[k]=S.mk[k]||{ids:PP_MKDAYS[mkIdx(k)].slice(),g:[],p:[]};}
function magkano(){
  clearT();document.title="Magkano? Guess the price · Para Po!";
  const k=mkKey(),D=mkDay(k);
  if(D.g.length>=D.ids.length)return mkResults(k);
  const i=D.g.length,it=MKI[D.ids[i]],n=D.ids.length;
  if(!it){D.ids.splice(i,1);save();return magkano();}
  let raw="";
  const dots=()=>D.ids.map((_,j)=>mkDot(j<D.g.length?mkScore(D.g[j],D.p[j]):undefined,j===i)).join("");
  main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv mkw">${mkBar(esc(fmt(k)))}
<div class="candies mkdots" id="dots" role="img" aria-label="Item ${i+1} of ${n}">${dots()}</div>
<div class="mkgrid"><div class="mkphoto">${mkPic(it)}</div>
<div class="mkside"><div class="mkname"><span class="lvl l${it.lv}">${LV[it.lv]}</span><h2>${esc(it.n)}</h2><p>${esc(it.u)}</p></div>
<div id="play"><label class="mkfield"><span class="mklab">Your price</span><span class="mkin"><b>₱</b><input id="pr" type="text" inputmode="numeric" autocomplete="off" placeholder="0" aria-describedby="mkh"></span></label>
<div class="mkpad" aria-label="Number pad">${["1","2","3","4","5","6","7","8","9","00","0","del"].map(d=>`<button type="button" data-k="${d}"${d==="del"?' aria-label="Delete"':""}>${d==="del"?'<svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true"><path d="M8 2h16v16H8L1.5 10z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 7l6 6M19 7l-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>':d}</button>`).join("")}</div>
<button type="button" class="tvnext mkgo" id="lock" disabled>Lock in my price</button><p class="tvhint" id="mkh">One guess per item. The closer you are, the more you score.</p></div>
<div id="res" aria-live="polite"></div></div></div></div><div class="counter2" aria-hidden="true"></div>`;
  wireHome();awnDraw();
  if(D.ids[i+1]){const im=new Image();im.src=`parapo/prices/${D.ids[i+1]}.jpg`;}
  const inp=$("#pr"),lock=$("#lock");
  const pad=getComputedStyle($(".mkpad")).display!=="none";
  if(pad)inp.setAttribute("inputmode","none");else inp.focus({preventScroll:true});
  const set=v=>{raw=v.replace(/\D/g,"").replace(/^0+(?=\d)/,"").slice(0,7);inp.value=raw===""?"":Number(raw).toLocaleString("en-PH");lock.disabled=raw===""||+raw===0;};
  inp.addEventListener("input",()=>set(inp.value));
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!lock.disabled){e.preventDefault();lock.click();}});
  main.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{const d=b.dataset.k;set(d==="del"?raw.slice(0,-1):raw+d);}));
  lock.addEventListener("click",()=>{
    if(lock.disabled||D.g.length!==i)return;
    const g=+raw,sc=mkScore(g,it.p),diff=g-it.p;D.g.push(g);D.p.push(it.p);
    const last=D.g.length===n;
    if(last){D.t=D.g.reduce((a,x,j)=>a+mkScore(x,D.p[j]),0);if(k===today)played();if(D.t>(S.best.mk||0))S.best.mk=D.t;}
    save();snd(sc>=50?"right":"wrong");
    $("#dots").innerHTML=D.ids.map((_,j)=>mkDot(j<D.g.length?mkScore(D.g[j],D.p[j]):undefined,false)).join("");
    main.querySelector(".mkw").classList.add("done");$("#play").hidden=true;
    $("#res").innerHTML=`${mkTag(peso(it.p))}<div class="mkverdict"><b class="v${sc}">${MKW[sc][0]}</b><span>${diff===0?"You got the exact price.":`${MKW[sc][1]} You were ${peso(Math.abs(diff))} too ${diff<0?"low":"high"}.`}</span></div>
${mkScale(g,it.p)}<div class="mkrow"><button type="button" class="tvnext mkgo" id="nx">${last?"See my score":"Next item"}</button><b class="mkpts">+${sc} points</b></div><p class="tvhint mknote">${esc(it.note)}</p>`;
    scrollTo(0,0);
    const nx=$("#nx");nx.focus({preventScroll:true});nx.addEventListener("click",()=>{if(!last)snd("next");magkano();if(last){const t=D.t;snd(t>=600?"top":t>=300?"mid":"low");}scrollTo(0,0);});
  });
}
function mkScale(g,p){
  if(g===p)return "";
  const hi=Math.max(g,p),lo=Math.min(g,p),span=Math.max(hi-lo,p*.3),a=Math.max(0,lo-span*.6),b=hi+span*.6,x=v=>(v-a)/(b-a)*100;
  const l=Math.max(a,p*.95),r=p*1.05;
  const lab=(v,t,c)=>`<span class="${c} ${v===lo?"lft":"rgt"}" style="${v===lo?`right:${100-x(v)}%`:`left:${x(v)}%`}">${t}</span>`;
  return `<div class="mkscale" role="img" aria-label="You said ${peso(g)}, the real price is ${peso(p)}"><div class="ln"><i style="left:${x(l)}%;width:${x(r)-x(l)}%"></i><u class="you" style="left:${x(g)}%"></u><u class="real" style="left:${x(p)}%"></u></div><div class="lb">${lab(g,"You "+peso(g),"you")}${lab(p,"Real "+peso(p),"real")}</div></div>`;
}
function mkResults(k){
  const D=S.mk[k],sc=D.g.map((g,j)=>mkScore(g,D.p[j])),t=sc.reduce((a,b)=>a+b,0),max=D.ids.length*100;
  const sq={100:"🟩",80:"🟨",50:"🟧",20:"🟥",0:"⬜"};
  const share=`Magkano? · ${fmt(k)}\n${sc.map(x=>sq[x]).join("")}  ${t}/${max}\nplaypasada.com/parapo.html#magkano`;
  const line=t>=max*.86?"You know your prices!":t>=max*.6?"Smart shopper.":t>=max*.35?"Not bad at all.":"Prices sure change, don't they?";
  main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv mkw">${mkBar(esc(fmt(k)))}
<div class="qsign rsign"><div class="qmeta"><span>TODAY'S 7 PRICES</span><span class="candies" role="img" aria-label="${sc.join(", ")} points">${sc.map(x=>mkDot(x)).join("")}</span></div>
<div class="rscore">${t} <small>OF</small> ${max}</div><div class="rline">${line}</div></div>
<div class="rbtns"><button type="button" class="tvnext" id="share">Copy result</button><button type="button" class="help" data-more><b>Play Which costs more?</b></button>${LAB?`<button type="button" class="help" id="again"><b>Play again (lab)</b></button>`:""}</div>
<div class="tvmsg" id="msg" aria-live="polite"></div>
<ol class="rev3 mklist">${D.ids.map((id,j)=>{const it=MKI[id]||{id:"",n:"Item",u:""};return `<li class="${sc[j]>=80?"ok":"no"}">${it.id?mkPic(it,"mkth"):""}<div class="rbody"><div class="rt">${esc(it.n)}, ${esc(it.u)}</div><div class="ra"><b>${peso(D.p[j])}</b> <span class="ry">· you said ${peso(D.g[j])}</span></div></div><span class="mkp">${mkDot(sc[j])}<b>${sc[j]}</b></span></li>`;}).join("")}</ol>
<p class="tvhint mkfoot">Seven new prices arrive at midnight. Real prices change by store and by week. <a href="legal.html#photos">Photo credits</a></p>${LAB?mkLab(k):""}</div><div class="counter2" aria-hidden="true"></div>`;
  wireHome();awnDraw();
  main.querySelector("[data-more]").addEventListener("click",()=>{snd("jar");location.hash="mahal";});
  if(LAB){$("#again").addEventListener("click",()=>{delete S.mk[k];save();magkano();scrollTo(0,0);});mkWireLab();}
  $("#share").addEventListener("click",()=>{(navigator.clipboard?navigator.clipboard.writeText(share):Promise.reject()).then(()=>{$("#msg").textContent="Copied. Paste it in your group chat!";},()=>{$("#msg").textContent=share;});});
}
function mkLab(k){
  return `<details class="lab mklabp"><summary>TEST LAB: other days, prices and sources</summary><div class="row"><button type="button" class="btn alt" data-md="-1">← Day before</button><span>${esc(k)}</span><button type="button" class="btn alt" data-md="1">Day after →</button></div>
<p>${PP_MK.length} items, ${PP_MKDAYS.length} days planned. "soft" means the middle of a price range from guides, not a measured average.</p>
<ul>${PP_MK.map(x=>`<li><b>${esc(x[1])}</b>, ${esc(x[2])}: <b>${peso(x[3])}</b>${x[6]==="soft"?" (soft)":""} · <a href="${esc(x[8])}" target="_blank" rel="noopener">${esc(x[7])}</a></li>`).join("")}</ul></details>`;
}
function mkWireLab(){main.querySelectorAll("[data-md]").forEach(b=>b.addEventListener("click",()=>{mkOff+=+b.dataset.md;magkano();scrollTo(0,0);}));}

/* Which costs more? Easy, medium and hard pairs are mixed; hard ones come more often as the streak grows. One miss ends the run. */
function mahal(){
  clearT();document.title="Which costs more? · Para Po!";
  const k=mkKey(),D=mkDay(k),hide=D.g.length<D.ids.length?D.ids:[]; /* don't give away today's 7 before they are played */
  const pool=PP_MK.map(x=>MKI[x[0]]).filter(x=>!hide.includes(x.id));
  let run=0,recent=[],over=false;
  const best=()=>S.best.mahal||0,start=best();
  /* price gap of a pair (dearer / cheaper). Hard pairs are close, so they only use measured prices, never street-food estimates. */
  const GAP={1:[3,30],2:[1.5,3],3:[1.1,1.4]};
  let bag=[1];const level=()=>{if(!bag.length)bag=shuffle(run<6?[1,2,3]:run<15?[1,2,2,3,3]:[2,3,3],Math.random);return bag.pop();};
  function pair(lv){
    const [lo,hi]=GAP[lv];let c=[];
    for(const relax of [0,1]){
      for(let a=0;a<pool.length;a++)for(let b=a+1;b<pool.length;b++){const A=pool[a],B=pool[b],q=Math.max(A.p,B.p)/Math.min(A.p,B.p);
        if(q<lo||q>hi||lv===3&&(A.conf==="soft"||B.conf==="soft")||!relax&&(recent.includes(A.id)||recent.includes(B.id)))continue;c.push([A,B]);}
      if(c.length>3)break;
    }
    /* pick the kind of item first so market goods, which are most of the pool, don't take over */
    const gs=[...new Set(c.map(x=>x[0].g+"|"+x[1].g))],g=gs[Math.floor(Math.random()*gs.length)];c=c.filter(x=>x[0].g+"|"+x[1].g===g);
    const p=c[Math.floor(Math.random()*c.length)];return Math.random()<.5?p:[p[1],p[0]];
  }
  function ask(){
    const lv=level(),P=pair(lv);recent=[P[0].id,P[1].id,...recent].slice(0,10);
    const win=P[0].p>P[1].p?0:1;
    main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv mkw mh">${mkBar(`Best ${best()}`)}
<div class="mhq"><h2>Which costs more?</h2><div class="mhsub"><span class="lvl l${lv}">${LV[lv]}</span><span class="mhrun">${run} in a row</span></div></div>
<div class="mhpair">${P.map((it,j)=>`${j?'<span class="mhor" aria-hidden="true">OR</span>':""}<button type="button" class="mhcard" data-j="${j}">${mkPic(it)}<span class="mhn"><b>${esc(it.n)}</b><small>${esc(it.u)}</small></span><span class="mhp" hidden></span></button>`).join("")}</div>
<div class="mhres"><div class="tvmsg" id="msg" aria-live="polite">Tap the one you think costs more.</div><div class="mkrow" id="act"></div></div></div><div class="counter2" aria-hidden="true"></div>`;
    wireHome();awnDraw();
    const C=[...main.querySelectorAll(".mhcard")];
    C.forEach(b=>b.addEventListener("click",()=>{
      const j=+b.dataset.j,ok=j===win,W=P[win],L=P[1-win];
      C.forEach((x,n)=>{x.disabled=true;x.classList.add(n===win?"win":"lose");if(n===j&&!ok)x.classList.add("miss");const t=x.querySelector(".mhp");t.textContent=peso(P[n].p);t.hidden=false;});
      if(ok){run++;if(run>best()){S.best.mahal=run;}}else over=true;
      if(over)played();save();snd(ok?"right":"wrong");
      main.querySelector(".mhrun").textContent=`${run} in a row`;main.querySelector(".mkright").textContent=`Best ${best()}`;
      $("#msg").innerHTML=ok?`<b>Tama!</b> The difference is ${peso(W.p-L.p)}.`:`<b>Mali.</b> The difference is ${peso(W.p-L.p)}. ${run?`You got ${run} in a row${run>start?", your new best!":"."}`:"Try again!"}`;
      $("#act").innerHTML=ok?`<button type="button" class="tvnext mkgo" id="nx">Next pair</button>`:`<button type="button" class="tvnext mkgo" id="nx">Play again</button>${run?`<button type="button" class="help" id="share"><b>Copy result</b></button>`:""}`;
      const nx=$("#nx");nx.focus({preventScroll:true});nx.addEventListener("click",()=>{if(over){return mahal();}snd("next");ask();});
      const sh=$("#share");if(sh)sh.addEventListener("click",()=>{const t=`Magkano? Which costs more?\n${run} in a row\nplaypasada.com/parapo.html#mahal`;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$("#msg").textContent="Copied. Paste it in your group chat!";},()=>{$("#msg").textContent=t;});});
    }));
  }
  ask();
}

/* ---------- Ano Ako? A shadow behind a curtain that slides open: the sooner you name it, the more it scores.
   Lab only: needs parapo/ano.js, which parapo.html does not load yet. ---------- */
const ANO_OPEN=LAB&&!!window.PP_ANO;
const AN_EPOCH="2027-01-02",AN_SECS=20,AN_MAX=100,AN_MIN=10; /* 100 points fall to 40 over 20 s; a clue or a miss costs 20 more */
let anOff=0;
const anKey=()=>LAB?keyOf(dnum(today)+anOff):today;
const anIds=k=>{const d=PP_ANO.days,n=dnum(k)-dnum(AN_EPOCH);return d[((n%d.length)+d.length)%d.length];};
/* the item in play is saved too (time, clues, misses), so a reload can't win back points */
function anDay(k){S.ano=S.ano||{};return S.ano[k]=S.ano[k]||{ids:anIds(k).slice(),p:[],t:0,c:0,x:[]};}
const anPts=D=>Math.max(AN_MIN,AN_MAX-Math.floor(Math.min(D.t,AN_SECS)/AN_SECS*12)*5-20*(D.c+D.x.length));
const anPic=(it,c)=>`<svg class="${c}" viewBox="0 0 300 260" aria-hidden="true">${it[3]}</svg>`;
const anDot=v=>v>=80?100:v>=60?80:v>=40?50:20;
const anBar=right=>`<div class="tvbar mkbar"><button type="button" class="lnk" data-home>← Store</button><h1 class="tvtitle">ANO AKO?</h1><span class="mkright">${right}</span></div>`;
const AN_CUR=`<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100V194Q90 202 80 194T60 194T40 194T20 194T0 194Z" fill="#C8281F"/><path d="M12 0V196M32 0V196M52 0V196M72 0V196M92 0V196" stroke="#A31D16" stroke-width="7"/><path d="M4 0V194M24 0V194M44 0V194M64 0V194M84 0V194" stroke="#DB4A40" stroke-width="3"/></svg>`;
function ano(){
  clearT();document.title="Ano Ako? Guess the Filipino thing · Para Po!";
  const k=anKey(),D=anDay(k),n=D.ids.length,i=D.p.length;
  if(i>=n)return anResults(k);
  const id=D.ids[i],it=PP_ANO.items[id];
  const names=shuffle([[it[1],it[2],1],...it[6].map(w=>PP_ANO.items[w]?[PP_ANO.items[w][1],PP_ANO.items[w][2]]:w.split("|"))],rng(dnum(k)*31+i));
  const dots=()=>D.ids.map((_,j)=>mkDot(j<D.p.length?anDot(D.p[j]):undefined,j===i&&D.p.length===i)).join("");
  main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv mkw an">${anBar(esc(fmt(k)))}
<div class="candies mkdots" id="dots" role="img" aria-label="Item ${i+1} of ${n}">${dots()}</div>
<div class="mkgrid angrid"><div class="anstage" id="stage" role="img" aria-label="A shadow behind a curtain">${anPic(it,"anpic")}<div class="ancur l">${AN_CUR}</div><div class="ancur r">${AN_CUR}</div><div class="anrod"></div></div>
<div class="mkside anside"><div class="anhead"><h2>What am I?</h2><b class="anpts" id="pts" aria-live="off"></b></div>
<div class="anclues" id="clues" aria-live="polite"></div>
<div id="play"><div class="anopts">${names.map((w,j)=>`<button type="button" class="anopt" data-j="${j}"><b>${esc(w[0])}</b>${w[0].toLowerCase()===w[1].toLowerCase()?"":`<small>${esc(w[1])}</small>`}</button>`).join("")}</div>
<button type="button" class="help anclue" id="clue"><b></b></button></div>
<div id="res" aria-live="polite"></div></div></div></div><div class="counter2" aria-hidden="true"></div>`;
  wireHome();awnDraw();
  const stage=$("#stage"),B=[...main.querySelectorAll(".anopt")],cb=$("#clue");let last=performance.now(),over=false;
  const paint=()=>{stage.style.setProperty("--o",Math.min(1,D.t/AN_SECS).toFixed(4));$("#pts").textContent=anPts(D)+" points";};
  const clues=()=>{$("#clues").innerHTML=it[4].slice(0,D.c).map(c=>`<p>${esc(c)}</p>`).join("");cb.hidden=D.c>=it[4].length;cb.firstElementChild.textContent=`${D.c?"Another clue":"Give me a clue"} (20 points)`;};
  const miss=()=>B.forEach(b=>{if(D.x.includes(names[+b.dataset.j][0])){b.disabled=true;b.classList.add("out");}});
  miss();clues();paint();
  let ticks=0;
  timers.push(setInterval(()=>{const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;if(over||document.hidden||D.t>=AN_SECS)return;D.t=Math.min(AN_SECS,D.t+dt);paint();if(++ticks%5===0)save();},200));
  cb.addEventListener("click",()=>{if(over||D.c>=it[4].length)return;D.c++;snd("bulong");clues();paint();save();});
  B.forEach(b=>b.addEventListener("click",()=>{
    if(over||b.disabled)return;const w=names[+b.dataset.j];
    if(!w[2]&&D.x.length<2){D.x.push(w[0]);save();snd("wrong");miss();paint();return;}
    over=true;clearT();
    const pts=w[2]?anPts(D):0,ok=!!w[2],end=i===n-1;D.p.push(pts);D.t=0;D.c=0;D.x=[];
    if(end){D.s=D.p.reduce((a,x)=>a+x,0);if(k===today)played();S.best.ano=Math.max(S.best.ano||0,D.s);}
    save();snd(ok?"right":"wrong");
    stage.classList.add("lit");stage.setAttribute("aria-label",`${it[1]}, ${it[2]}`);$("#dots").innerHTML=dots();
    main.querySelector(".mkw").classList.add("done");$("#play").hidden=true;$("#clues").hidden=true;main.querySelector(".anhead").hidden=true;
    $("#res").innerHTML=`<div class="mkverdict"><b class="v${ok?100:0}">${ok?(pts>=80?"Ang bilis!":"Tama!"):"Sayang!"}</b><span>${ok?"I am":"I was"}</span></div><div class="anname">${esc(it[1])}${it[1].toLowerCase()===it[2].toLowerCase()?"":`<small>${esc(it[2])}</small>`}</div><p class="anfact">${nice(it[5])}</p>
<div class="mkrow"><button type="button" class="tvnext mkgo" id="nx">${end?"See my score":"Next one"}</button><b class="mkpts">+${pts} points</b></div>`;
    const nx=$("#nx");nx.focus({preventScroll:true});nx.addEventListener("click",()=>{if(!end)snd("next");ano();if(end){snd(D.s>=400?"top":D.s>=200?"mid":"low");}scrollTo(0,0);});
  }));
}
function anResults(k){
  const D=S.ano[k],t=D.s,max=D.ids.length*100,sq={100:"🟩",80:"🟨",50:"🟧",20:"🟥"},d=v=>v?anDot(v):0;
  const share=`Ano Ako? · ${fmt(k)}\n${D.p.map(v=>v?sq[anDot(v)]:"⬜").join("")}  ${t}/${max}\nplaypasada.com/parapo.html#ano`;
  const line=t>=max*.8?"Nothing gets past you!":t>=max*.55?"Sharp eyes.":t>=max*.3?"Not bad at all.":"Those curtains were tricky.";
  main.innerHTML=`<div class="awn" aria-hidden="true"></div><div class="tv mkw">${anBar(esc(fmt(k)))}
<div class="qsign rsign"><div class="qmeta"><span>TODAY'S ${D.ids.length} THINGS</span><span class="candies" role="img" aria-label="${D.p.join(", ")} points">${D.p.map(v=>mkDot(d(v))).join("")}</span></div>
<div class="rscore">${t} <small>OF</small> ${max}</div><div class="rline">${line}</div></div>
<div class="rbtns"><button type="button" class="tvnext" id="share">Copy result</button>${LAB?`<button type="button" class="help" id="again"><b>Play again (lab)</b></button><button type="button" class="help" id="nday"><b>Next day's set (lab)</b></button>`:""}</div>
<div class="tvmsg" id="msg" aria-live="polite"></div>
<ol class="rev3 mklist">${D.ids.map((id,j)=>{const it=PP_ANO.items[id];return it?`<li class="${D.p[j]?"ok":"no"}">${anPic(it,"anth")}<div class="rbody"><div class="ra"><b>${esc(it[1])}</b></div><div class="rt">${esc(it[2])}</div></div><span class="mkp">${mkDot(d(D.p[j]))}<b>${D.p[j]}</b></span></li>`:"";}).join("")}</ol>
<p class="tvhint mkfoot">Five new things arrive at midnight.</p></div><div class="counter2" aria-hidden="true"></div>`;
  wireHome();awnDraw();
  if(LAB){$("#again").addEventListener("click",()=>{delete S.ano[k];save();ano();scrollTo(0,0);});$("#nday").addEventListener("click",()=>{anOff++;ano();scrollTo(0,0);});}
  $("#share").addEventListener("click",()=>{(navigator.clipboard?navigator.clipboard.writeText(share):Promise.reject()).then(()=>{$("#msg").textContent="Copied. Paste it in your group chat!";},()=>{$("#msg").textContent=share;});});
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

const MAINT=false; /* 2026-12-11: live with Filipino Trivia; other games show as Soon */
function route(){
  const h=location.hash.slice(1);window.scrollTo(0,0);
  if(MAINT){clearT();main.innerHTML=`<div class="game" style="padding-top:40px"><div class="reveal"><div class="kick">UNDER MAINTENANCE</div><div class="w">Para Po!</div><p style="line-height:1.5">The minigames are being reworked with new games and a new look. Check back soon.</p></div><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="./">Back to the windshield</a></div>`;return;}
  if(h==="tanong")tanongMenu();else if(h==="magkano"&&MK_OPEN)magkano();else if(h==="mahal"&&MK_OPEN)mahal();else if(h==="ano"&&ANO_OPEN)ano();else hub(); /* Trivia is open; Magkano? opens with MK_OPEN */
}
window.addEventListener("hashchange",route);route();sndBar();
/* arriving from the jeep door: the sunlight (painted before load by sun.js) fades and the store appears */
(()=>{try{sessionStorage.removeItem("pp-sun");}catch(e){}const H=document.documentElement;if(!H.classList.contains("pp-sunin"))return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>H.classList.add("pp-sunout")));setTimeout(()=>H.classList.remove("pp-sunin","pp-sunout"),1500);})();
})();
