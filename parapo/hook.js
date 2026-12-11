/* Adds the Para Po! minigame placard to Pasada's home. (c) 2026 Felix Azriel Elmido */
"use strict";
(function(){
  const URL="parapo.html";
  const MAINT=false; /* Felix 2026-12-11: Para Po! live with Filipino Trivia only (other games show as Soon) */
  function maint(){
    /* reuse Bayad Po!'s under-maintenance rear-door card, relabelled for Para Po! */
    if(!window.__hw)return;window.__hw.press("party");
    const card=document.querySelector("#hw .hw-press");if(!card)return;const tt=card.querySelector(".hw-ttl");if(tt)tt.dataset.m="para";
    const w=document.createTreeWalker(card,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())){
      if(n.nodeValue.trim()==="BAYAD")n.nodeValue=n.nodeValue.replace("BAYAD","PARA");
      if(/Bayad Po! is being rebuilt/.test(n.nodeValue))n.nodeValue="New minigames are on the way. Check back soon.";}
    card.querySelectorAll("[style]").forEach(e=>{if(/#E06A5C/i.test(e.getAttribute("style")))e.style.color="#9FD3B0";});
    fitCard();const back=document.getElementById("hw-back");
    if(back)back.addEventListener("click",()=>{const b=document.querySelector("#hw [data-parapo]");if(b)b.focus();});
  }
  /* Tindahan door bell when pressing PARA Po! (sound set B, shares the main mute) */
  try{const sc=document.createElement("script");sc.src="parapo/snd.js?v=1";sc.defer=true;document.head.appendChild(sc);}catch(e){}
  let going=false;
  const go=()=>{if(MAINT)return maint();if(going)return;going=true;let wait=0;
    try{if(window.PPSND&&PPSND.on){PPSND.play("enter","B");wait=450;}}catch(e){}
    setTimeout(()=>{location.href=URL;},wait);};
  const plate=(big)=>`<div style="background:#1E1713;border:2px solid #2A1D14;border-radius:6px;padding:${big?"12px 12px":"10px 14px"};display:flex;${big?"flex-direction:column;align-items:center":"align-items:center;gap:10px"};box-shadow:inset 0 0 0 4px #1E1713,inset 0 0 0 5px #C8A043">`+
    (big?`<span style="font-family:Bungee,sans-serif;font-size:28px;line-height:1;color:#C8A043;text-shadow:2px 2px 0 #2F6B4F">PARA</span><span style="font-family:Yellowtail,cursive;font-size:24px;line-height:1.1;color:#9FD3B0">Po!</span><span class="more" style="color:#F7EFDB">Minigames at the sari-sari stop</span>`
        :`<span style="display:flex;flex-direction:column"><span style="font-family:Bungee,sans-serif;font-size:28px;line-height:1;color:#C8A043;text-shadow:2px 2px 0 #2F6B4F">PARA</span><span style="font-family:Yellowtail,cursive;font-size:22px;line-height:1.1;color:#9FD3B0">Po!</span></span><span style="margin-left:auto;font-family:'IM Fell English',serif;font-style:italic;font-size:13px;max-width:120px;text-align:right;color:#F7EFDB">Minigames at the sari-sari stop</span>`)+`</div>`;
  function patch(){
    const hw=document.getElementById("hw");
    const p2=hw&&hw.querySelector("[data-parapo2]");
    if(p2&&!p2.dataset.wired){p2.dataset.wired="1";p2.addEventListener("click",go);}
    if(hw&&!hw.querySelector("[data-parapo]")){
      for(const el of hw.querySelectorAll("div")){
        const t=(el.textContent||"").trim();
        if(el.children.length===0&&/^New mode coming soon/.test(t)&&el.style.position==="absolute"){ /* desktop windshield */
          const b=document.createElement("button");b.type="button";b.className="pl";b.dataset.parapo="1";
          b.setAttribute("aria-label","PARA Po! Minigames");
          b.style.cssText="left:338px;top:296px;width:176px;transform:rotate(2deg)";
          b.innerHTML=plate(true);b.addEventListener("click",go);el.replaceWith(b);break;}
        if(/^New mode coming soon/.test(t)&&el.style.borderStyle==="dashed"||(/^New mode coming soon/.test(t)&&/dashed/.test(el.getAttribute("style")||""))){ /* phone */
          const b=document.createElement("button");b.type="button";b.dataset.parapo="1";
          b.setAttribute("aria-label","PARA Po! Minigames");
          b.style.cssText="display:block;text-decoration:none;color:#2A1D14;filter:drop-shadow(2px 3px 0 rgb(0 0 0/.3));width:100%";
          b.innerHTML=plate(false);b.addEventListener("click",go);el.replaceWith(b);break;}
      }
    }
    const soon=document.querySelector(".mode.m-soon");
    if(soon&&!soon.dataset.parapo){
      const a=document.createElement("a");a.href=URL;a.className="mode";a.dataset.parapo="1";
      a.style.cssText="background:#CFE6D6;text-decoration:none;color:inherit";
      a.innerHTML="<b>Para Po!</b><span>Filipino Trivia at the sari-sari stop: seven new questions every day.</span><em>Minigames</em>";
      if(MAINT){const d=document.createElement("div");d.className="mode m-soon";d.dataset.parapo="1";d.setAttribute("aria-disabled","true");
        d.innerHTML="<b>Para Po!</b><span>Filipino minigames are being reworked. Check back soon.</span><em>Under maintenance</em>";soon.replaceWith(d);}
      else soon.replaceWith(a);}
  }
  /* Keep the rear-door card tidy on every screen: stickers stay inside their frames,
     and the door text shrinks until it fits its dark panel. */
  function fitCard(){
    const card=document.querySelector("#hw .hw-press");if(!card)return;
    card.querySelectorAll("svg text").forEach(t=>{
      let r=t.previousElementSibling;while(r&&r.tagName.toLowerCase()!=="rect")r=r.previousElementSibling;
      if(!r)return;const w=+r.getAttribute("width")-8;if(!(w>0))return;
      t.removeAttribute("textLength");
      try{if(t.getComputedTextLength()>w){t.setAttribute("textLength",w);t.setAttribute("lengthAdjust","spacingAndGlyphs");}}catch(e){}
    });
    card.querySelectorAll("div").forEach(d=>{
      const st=d.getAttribute("style")||"";
      if(!/flex-direction:column/.test(st)||!/justify-content:center/.test(st)||!/height:\d/.test(st))return;
      d.style.overflow="hidden";d.style.padding="0 4px";d.style.boxSizing="border-box";
      const spans=[...d.children];spans.forEach(x=>{x.style.fontSize="";x.style.overflowWrap="anywhere";});
      const base=spans.map(x=>parseFloat(getComputedStyle(x).fontSize));
      let k=1;
      while((d.scrollHeight>d.clientHeight+1||spans.some(x=>x.scrollWidth>d.clientWidth+1))&&k>0.5){
        k-=0.05;spans.forEach((x,i)=>{x.style.fontSize=(base[i]*k).toFixed(1)+"px";});}
    });
  }
  let fitting=false;
  function fitSoon(){if(fitting)return;fitting=true;requestAnimationFrame(()=>{fitting=false;fitCard();});}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSoon);
  window.addEventListener("resize",fitSoon);
  /* new route-sign home: signs are SVG groups, so Enter/Space press them */
  document.addEventListener("keydown",e=>{const g=e.target.closest&&e.target.closest('#hw g[role="button"]');if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();g.dispatchEvent(new MouseEvent("click",{bubbles:true}));}});
  const start=()=>{patch();new MutationObserver(()=>{patch();if(document.querySelector("#hw .hw-press:not([data-fit])")){document.querySelector("#hw .hw-press").dataset.fit="1";fitSoon();}}).observe(document.body,{childList:true,subtree:true});};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
