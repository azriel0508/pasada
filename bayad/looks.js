/* Bayad Po! passengers. Only drawing in here, no rules. (c) 2026 PasikLabs
   draw(w,h,people) -> {svg, seats:[{x,y}], coin}. Every passenger is one flat shadow, <path class="pp" data-i="N">;
   bayad/ui.js adds the classes "now" (has the fare) and "out" (got off), and fills
   <g class="cs" data-i="N" data-x data-y> with coins. Colours are in bayad.css. */
"use strict";
window.BPL=(()=>{
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const f=n=>Math.round(n*10)/10,cut=(s,px,size)=>{const n=Math.max(3,Math.floor(px/(size*.58)));return s.length>n?s.slice(0,n-1)+"…":s;};
  /* x 0 is the middle, y 120 is the seat; four plain outlines, repeated along the bench */
  const BODY="M-36 120V90C-36 72 -26 66 -9 61V46H9V61C26 66 36 72 36 90V120Z";
  const HEAD=[
    "M0 8C12 8 18 16 18 28C18 42 10 52 0 52S-18 42 -18 28C-18 16 -12 8 0 8Z",
    "M0 8C14 8 20 17 20 30V70H-20V30C-20 17 -14 8 0 8Z",
    "M-18 28V23C-18 11 -10 5 0 5S17 9 18 18H29V23H18V28C18 42 10 52 0 52S-18 42 -18 28Z",
    "M0 14C12 14 18 20 18 31C18 43 10 52 0 52S-18 43 -18 31C-18 20 -12 14 0 14ZM0 -1A9 9 0 1 1 0 17A9 9 0 1 1 0 -1Z"
  ];
  function draw(w,h,ps){
    const n=ps.length,foot=42,H=h-foot,gap=Math.min(w/(n+.1),170),x0=w/2-gap*(n-1)/2,k=Math.min((H-14)/122,gap/80);
    let s="";
    ps.forEach((q,i)=>{const x=x0+i*gap;
      s+=`<path class="pp" data-i="${i}" transform="translate(${f(x)} ${f(H)}) scale(${k.toFixed(3)}) translate(0 -120)" d="${BODY}${HEAD[i%4]}"/>`;});
    s+=`<path class="seat" d="M0 ${f(H)}H${w}"/>`;
    ps.forEach((q,i)=>{const x=x0+i*gap,z=gap<56?12:15;
      s+=`<g class="lb" data-i="${i}"><text class="nm" x="${f(x)}" y="${f(H+19)}" text-anchor="middle" font-size="${z}">${esc(cut(q.name,gap-4,z))}</text><g class="cs" data-i="${i}" data-x="${f(x)}" data-y="${f(H+32)}"></g></g>`;});
    return{svg:s,seats:ps.map((q,i)=>({x:x0+i*gap,y:H-26*k})),coin:Math.max(22,Math.min(44,30*k))};
  }
  return{all:{shadows:{name:"Shadows",draw}},first:"shadows"};
})();
