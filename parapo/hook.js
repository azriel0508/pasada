/* Adds the Para Po! minigame placard to Pasada's home. (c) 2026 Felix Azriel Elmido */
"use strict";
(function(){
  const URL="parapo.html";
  const MAINT=true; /* Felix 2026-12-09: Para Po! paused, shown as under maintenance like Bayad Po! */
  function maint(){
    /* reuse Bayad Po!'s under-maintenance rear-door card, relabelled for Para Po! */
    if(!window.__hw)return;window.__hw.press("party");
    const card=document.querySelector("#hw .hw-press");if(!card)return;
    const w=document.createTreeWalker(card,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())){
      if(n.nodeValue.trim()==="BAYAD")n.nodeValue=n.nodeValue.replace("BAYAD","PARA");
      if(/Bayad Po! is being rebuilt/.test(n.nodeValue))n.nodeValue="Para Po! minigames are being reworked. Check back soon.";}
    card.querySelectorAll("[style]").forEach(e=>{if(/#E06A5C/i.test(e.getAttribute("style")))e.style.color="#9FD3B0";});
    const back=document.getElementById("hw-back");
    if(back)back.addEventListener("click",()=>{const b=document.querySelector("#hw [data-parapo]");if(b)b.focus();});
  }
  const go=()=>{if(MAINT)maint();else location.href=URL;};
  const plate=(big)=>`<div style="background:#1E1713;border:2px solid #2A1D14;border-radius:6px;padding:${big?"12px 12px":"10px 14px"};display:flex;${big?"flex-direction:column;align-items:center":"align-items:center;gap:10px"};box-shadow:inset 0 0 0 4px #1E1713,inset 0 0 0 5px #C8A043">`+
    (big?`<span style="font-family:Bungee,sans-serif;font-size:28px;line-height:1;color:#C8A043;text-shadow:2px 2px 0 #2F6B4F">PARA</span><span style="font-family:Yellowtail,cursive;font-size:24px;line-height:1.1;color:#9FD3B0">Po!</span><span class="more" style="color:#F7EFDB">Minigames at the sari-sari stop</span>`
        :`<span style="display:flex;flex-direction:column"><span style="font-family:Bungee,sans-serif;font-size:28px;line-height:1;color:#C8A043;text-shadow:2px 2px 0 #2F6B4F">PARA</span><span style="font-family:Yellowtail,cursive;font-size:22px;line-height:1.1;color:#9FD3B0">Po!</span></span><span style="margin-left:auto;font-family:'IM Fell English',serif;font-style:italic;font-size:13px;max-width:120px;text-align:right;color:#F7EFDB">Minigames at the sari-sari stop</span>`)+`</div>`;
  function patch(){
    const hw=document.getElementById("hw");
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
      a.innerHTML="<b>Para Po!</b><span>Filipino minigames at the sari-sari stop: Pantig, Tanong, Magkano? and Sukli Rush.</span><em>Minigames</em>";
      if(MAINT){const d=document.createElement("div");d.className="mode m-soon";d.dataset.parapo="1";d.setAttribute("aria-disabled","true");
        d.innerHTML="<b>Para Po!</b><span>Filipino minigames are being reworked. Check back soon.</span><em>Under maintenance</em>";soon.replaceWith(d);}
      else soon.replaceWith(a);}
  }
  const start=()=>{patch();new MutationObserver(patch).observe(document.body,{childList:true,subtree:true});};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
