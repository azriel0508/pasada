/* Bayad Po! passengers. Only drawing in here, no rules. (c) 2026 PasikLabs
   draw(w,h,people) -> {svg, seats:[{x,y}], coin}. Every passenger is <g class="pp" data-i="N">; bayad/ui.js adds the
   classes "now" (has the fare), "out" (got off), and "lt" or "rt" (which way to look), and fills
   <g class="cs" data-i="N" data-x data-y> with coins. Colours are the home screen's. */
"use strict";
window.BPL=(()=>{
  const INK="#2A1D14",BLUE="#2C4A8E",RED="#C8281F",GOLD="#F2CF4A",CREAM="#F7EFDB",WHITE="#FFFDF6",GLASS="#C3D0DA",SKIN=["#C68E63","#B47A50"],HAIR="#33251D";
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const f=n=>Math.round(n*10)/10,cut=(s,px,size)=>{const n=Math.max(3,Math.floor(px/(size*.58)));return s.length>n?s.slice(0,n-1)+"…":s;};
  const p=(d,fill,x)=>`<path d="${d}" fill="${fill||"none"}"${x||""}/>`;

  /* One commuter each, on a 90 wide, 120 tall grid: x 0 is the middle, y 120 is the seat. */
  const BODY="M-37 136V86C-37 70 -27 65 -11 60H11C27 65 37 70 37 86V136Z",HEAD="M-16 24C-16 10 -9 5 0 5S16 10 16 24C16 39 9 49 0 49S-16 39 -16 24Z",NECK="M-7 42V60Q0 67 7 60V42Z",ARMS="M-24 122V94M24 122V94";
  const who=[
    /* schoolboy: white polo, ID on a lace */
    {up:0,top:p(BODY,WHITE)+p("M-11 60L0 74L11 60",CREAM)+p("M-9 62L0 92L9 62")+`<rect x="-6" y="91" width="12" height="15" fill="${BLUE}"/>`,hair:p("M-17 25C-20 8 -10 0 2 1C14 1 20 10 17 25C14 18 12 16 9 14C2 17 -8 17 -12 15C-15 18 -16 21 -17 25Z",HAIR)},
    /* lola: grey bun, red duster */
    {up:-9,back:`<circle cx="0" cy="0" r="8" fill="#B9B2A6"/>`,top:p(BODY,RED)+p("M-11 60Q0 78 11 60",SKIN[0]),hair:p("M-17 26C-19 8 -10 2 0 2S19 8 17 26C14 17 8 12 0 11C-8 12 -14 17 -17 26Z","#B9B2A6")},
    /* construction worker: hard hat, towel on the neck */
    {up:3,top:p(BODY,BLUE)+p("M-10 60C-18 62 -21 66 -21 74V98H-10V72L-7 62ZM10 60C18 62 21 66 21 74V90H10V72L7 62Z",WHITE),hair:p("M-18 18C-18 2 -9 -5 0 -5S18 2 18 18Z",GOLD)+p("M-22 18H22V22H-22Z",GOLD)},
    /* student: long hair, backpack straps */
    {up:-5,back:p("M-18 22C-20 4 -10 0 0 0S20 4 18 22L21 66H-21Z",HAIR),top:p(BODY,WHITE)+p("M-25 66L-22 104M25 66L22 104","none",` stroke-width="7" stroke="${INK}"`)+p("M-25 66L-22 104M25 66L22 104","none",` stroke-width="4" stroke="${RED}"`),hair:p("M-17 30C-19 8 -9 1 0 1S19 8 17 30C15 20 10 14 3 10C-3 17 -12 20 -17 30Z",HAIR)},
    /* kuya: basketball jersey */
    {up:6,top:p(BODY,SKIN[1])+p("M-25 136V96C-20 86 -19 74 -19 63L-10 60Q0 82 10 60L19 63C19 74 20 86 25 96V136Z",GOLD)+`<text x="0" y="109" text-anchor="middle" font-family="Bungee" font-size="20" fill="${RED}" stroke="none">8</text>`,hair:p("M-17 23C-22 14 -17 8 -13 7C-12 0 -4 -2 0 0C5 -3 13 0 13 6C18 8 21 15 17 23C14 15 10 13 6 14C0 11 -5 14 -9 13C-13 14 -15 18 -17 23Z",HAIR)},
    /* office worker: short bob, blue jacket */
    {up:-3,back:p("M-20 44C-22 8 -11 0 0 0S22 8 20 44Z",HAIR),top:p(BODY,BLUE)+p("M-12 60L0 104L12 60Q0 70 -12 60Z",WHITE)+p("M0 104V122"),hair:p("M-17 32C-19 8 -9 1 0 1S19 8 17 32C17 22 15 17 12 14H-12C-15 17 -17 22 -17 32Z",HAIR)},
    /* tito: receding hair, moustache, striped shirt */
    {up:1,top:p(BODY,CREAM)+p("M-37 84H37M-37 96H37M-37 108H37","none",` stroke="${RED}" stroke-width="4"`)+p(BODY),hair:p("M-17 27C-20 14 -15 8 -11 8C-12 14 -14 20 -17 27ZM17 27C20 14 15 8 11 8C12 14 14 20 17 27Z",HAIR),face:p("M-7 38Q0 32 7 38Q0 37 -7 38Z",HAIR)},
    /* teen: cap and hoodie */
    {up:-1,back:p("M-18 60C-22 50 -18 44 -12 42H12C18 44 22 50 18 60Z","#5B4A3E"),top:p(BODY,"#5B4A3E")+p("M-5 68V84M5 68V84","none",` stroke="${CREAM}"`),hair:p("M-18 21C-19 4 -9 -1 0 -1S19 4 18 21Z",RED)+p("M-18 21H18V25H-18Z",RED)}
  ];
  function person(i,x,base,k){const c=who[i%8],s=SKIN[i%2],dy=-c.up;
    return`<g class="pp" data-i="${i}" transform="translate(${f(x)} ${f(base)}) scale(${k.toFixed(3)}) translate(0 -120)" stroke="${INK}" stroke-width="${f(1.6/Math.max(k,.55))}" stroke-linejoin="round" stroke-linecap="round" fill="none"><g transform="translate(0 ${dy})">${c.back||""}${p(NECK,s)}${c.top}${p(ARMS)}${p(HEAD,s)}<g class="face"><g fill="${INK}" stroke="none"><ellipse cx="-6" cy="27" rx="1.5" ry="2"/><ellipse cx="6" cy="27" rx="1.5" ry="2"/></g>${p("M0 29L-2 35H1")}${c.face||p("M-4 42H4")}</g>${c.hair}</g>
      <g class="hand">${p("M-12 96C-12 88 12 88 12 96V108C12 114 -12 114 -12 108Z",s)}</g></g>`;}

  function scene(w,h,ps,kind){
    const n=ps.length,foot=42,H=h-foot,gap=Math.min(w/(n+.1),H*1.05,210),x0=w/2-gap*(n-1)/2,k=Math.min((H*.86)/128,gap/(gap<70?60:82));
    const roof=Math.max(10,H*.07),wt=kind==="names"?roof+H*.09:Math.max(roof+H*.09,H-132*k),wb=H*.62,belt=Math.max(3,H*.022);
    const line=y=>`<path d="M0 ${f(y)}H${w}" stroke="${INK}" stroke-width="1.5"/>`;
    let s=`<rect width="${w}" height="${h}" fill="${CREAM}"/><rect width="${w}" height="${f(roof)}" fill="${BLUE}"/>${line(roof)}`;
    /* one window each; empty window places keep the row going to the edges */
    const first=Math.floor(-x0/gap)-1,last=Math.ceil((w-x0)/gap)+1;
    for(let i=first;i<=last;i++)s+=`<rect x="${f(x0+i*gap-gap*.46)}" y="${f(wt)}" width="${f(gap*.92)}" height="${f(wb-wt)}" rx="5" fill="${GLASS}" stroke="${INK}" stroke-width="1.5"/>`;
    if(kind==="names"){
      ps.forEach((q,i)=>{const x=x0+i*gap,cw=gap*.78,ch=Math.min((wb-wt)*.62,64),y=(wt+wb)/2-ch/2,size=Math.max(10,Math.min(22,cw*.17,(cw-10)/(q.name.length*.74)));
        if(gap<70){const hh=wb-wt-10,fs=Math.max(9,Math.min(15,cw*.45,(hh-6)/(q.name.length*.74)));s+=`<g class="pp card" data-i="${i}"><rect x="${f(x-cw/2)}" y="${f(wt+5)}" width="${f(cw)}" height="${f(hh)}" stroke="${INK}" stroke-width="1.5"/><text transform="translate(${f(x+fs*.36)} ${f(wt+5+hh/2)}) rotate(-90)" text-anchor="middle" font-size="${f(fs)}">${esc(cut(q.name,hh-4,fs*1.2))}</text></g>`;return;}
        s+=`<g class="pp card" data-i="${i}"><rect x="${f(x-cw/2)}" y="${f(y)}" width="${f(cw)}" height="${f(ch)}" stroke="${INK}" stroke-width="1.5"/><text x="${f(x)}" y="${f(y+ch/2+size*.36)}" text-anchor="middle" font-size="${f(size)}">${esc(cut(q.name,cw-8,size*1.2))}</text></g>`;});
    }
    [RED,"#C8A043",BLUE].forEach((c,i)=>s+=`<rect y="${f(wb+H*.07+i*belt*1.7)}" width="${w}" height="${f(belt)}" fill="${c}"/>`);
    s+=`<rect y="${f(H*.8)}" width="${w}" height="${f(H*.2)}" fill="${BLUE}"/>${line(H*.8)}`;
    if(kind!=="names")ps.forEach((q,i)=>s+=person(i,x0+i*gap,H,k));
    s+=`<rect y="${f(H)}" width="${w}" height="${foot}" fill="${CREAM}"/>${line(H)}`;
    ps.forEach((q,i)=>{const x=x0+i*gap;s+=`<g class="lb" data-i="${i}">${kind==="names"?"":`<text class="nm" x="${f(x)}" y="${f(H+18)}" text-anchor="middle" font-size="${gap<56?12:15}">${esc(cut(q.name,gap-4,gap<56?12:15))}</text>`}<g class="cs" data-i="${i}" data-x="${f(x)}" data-y="${f(H+(kind==="names"?21:31))}"></g></g>`;});
    return{svg:`<g class="k-${kind}">${s}</g>`,seats:ps.map((q,i)=>({x:x0+i*gap,y:kind==="names"?H*.8:H-120*k+90*k})),coin:Math.max(22,Math.min(48,kind==="names"?H*.24:28*k))};
  }
  return{all:{people:{name:"Commuters",draw:(w,h,ps)=>scene(w,h,ps,"people")},shapes:{name:"Shapes",draw:(w,h,ps)=>scene(w,h,ps,"shapes")},names:{name:"Names only",draw:(w,h,ps)=>scene(w,h,ps,"names")}},first:"people"};
})();
