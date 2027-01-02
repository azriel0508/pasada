/* Bayad Po! looks. Each look draws the passengers; nothing here knows the rules. (c) 2026 PasikLabs
   To add a look: add an entry to BPL.all with draw(w,h,people) -> {svg, seats:[{x,y}] , coin}, and its colours in
   bayad.css under body[data-look="name"]. Every passenger is <g class="pp" data-i="N">; bayad/ui.js adds the
   classes "now" (has the fare) and "out" (got off), and fills <g class="cs" data-i="N"> with coins.
   Coins need data-x, data-y (centre of the row) on that group. */
"use strict";
window.BPL=(()=>{
  const INK="#2A1D14",SKIN=["#C98F62","#A86F47","#D9A679","#8D5A38"],HAIR=["#2B201B","#3A281E","#1F1A1C","#4A3022"],SHIRT=["#B5382A","#2D4A86","#2F6B4F","#C8A043","#C4705F","#5E7FA8","#7A4B6B","#8A8F5A"];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const f=n=>Math.round(n*10)/10;
  const cut=(s,px,size)=>{const n=Math.max(3,Math.floor(px/(size*.6)));return s.length>n?s.slice(0,n-1)+"…":s;};
  const label=(p,x,y,px,size,cls)=>`<text class="${cls||"nm"}" x="${f(x)}" y="${f(y)}" text-anchor="middle" font-size="${size}">${esc(cut(p.name,px,size))}</text>`;
  const coins=(i,x,y)=>`<g class="cs" data-i="${i}" data-x="${f(x)}" data-y="${f(y)}"></g>`;

  /* ---- 1. the bench: sitting inside the jeepney, everyone in a row ---- */
  function bench(w,h,ps){
    const n=ps.length,gap=Math.min(w/(n+.15),h*.74),x0=w/2-gap*(n-1)/2,foot=Math.max(36,h*.17),H=h-foot; /* H: the part above the names */
    const r=Math.min(H*.155,gap*.3),seat=H*.86,top=H*.1,win=H*.16,wb=H*.6;
    let s=`<rect width="${w}" height="${h}" fill="#F1E6CC"/><rect width="${w}" height="${f(top)}" fill="#B5382A"/><rect y="${f(top)}" width="${w}" height="${f(Math.max(2,H*.02))}" fill="#C8A043"/>`;
    /* one view of the province, seen through the window openings */
    s+=`<rect y="${f(win)}" width="${w}" height="${f(wb-win)}" fill="#BFD3D6"/><path d="M0 ${f(wb)}V${f(wb-H*.14)}Q${f(w*.12)} ${f(wb-H*.2)} ${f(w*.26)} ${f(wb-H*.13)}L${f(w*.36)} ${f(wb-H*.33)}L${f(w*.39)} ${f(wb-H*.33)}L${f(w*.52)} ${f(wb-H*.12)}Q${f(w*.74)} ${f(wb-H*.23)} ${w} ${f(wb-H*.13)}V${f(wb)}Z" fill="#8FA79B"/><path d="M0 ${f(wb)}V${f(wb-H*.07)}Q${f(w*.3)} ${f(wb-H*.12)} ${f(w*.55)} ${f(wb-H*.06)}T${w} ${f(wb-H*.08)}V${f(wb)}Z" fill="#7E9A5B"/>`;
    const pw=Math.max(8,H*.055),panes=Math.max(3,Math.round(w/(H*.95)));
    for(let i=0;i<=panes;i++)s+=`<rect x="${f(i*w/panes-pw/2)}" y="${f(win)}" width="${f(pw)}" height="${f(wb-win)}" fill="#F1E6CC"/>`;
    s+=`<path d="M0 ${f(wb)}H${w}M0 ${f(win)}H${w}" stroke="${INK}" stroke-width="1.5"/>`;
    s+=`<rect y="${f(H*.66)}" width="${w}" height="${f(seat-H*.66)}" fill="#8E2F25"/><rect y="${f(seat)}" width="${w}" height="${f(H-seat)}" fill="#B5382A"/><path d="M0 ${f(H*.66)}H${w}M0 ${f(seat)}H${w}M0 ${f(H)}H${w}" stroke="${INK}" stroke-width="1.5"/><rect y="${f(H)}" width="${w}" height="${f(foot)}" fill="#3A2C24"/>`;
    const seats=[];
    ps.forEach((p,i)=>{const x=x0+i*gap,hy=H*.42,sk=SKIN[i%4],hr=HAIR[(i*3+1)%4],sh=SHIRT[i%8],b=r*1.55,k=i%5,sw=Math.max(1.2,r*.07);
      const neck=hy+r*.8,sy=hy+r*1.35;
      let g=`<g class="pp" data-i="${i}" stroke="${INK}" stroke-width="${f(sw)}" stroke-linejoin="round">`;
      if(k===1)g+=`<path d="M${f(x-r*1.12)} ${f(hy+r*1.5)}V${f(hy-r*.1)}a${f(r*1.12)} ${f(r*1.15)} 0 0 1 ${f(r*2.24)} 0V${f(hy+r*1.5)}Z" fill="${hr}"/>`;
      if(k===3)g+=`<circle cx="${f(x)}" cy="${f(hy-r*1.3)}" r="${f(r*.42)}" fill="${hr}"/>`;
      g+=`<path d="M${f(x-b)} ${f(seat+H*.05)}V${f(sy+r*.55)}Q${f(x-b)} ${f(sy)} ${f(x-r*.5)} ${f(neck+r*.3)}H${f(x+r*.5)}Q${f(x+b)} ${f(sy)} ${f(x+b)} ${f(sy+r*.55)}V${f(seat+H*.05)}Z" fill="${sh}"/>`;
      g+=`<path d="M${f(x-r*.36)} ${f(neck-r*.1)}v${f(r*.45)}q${f(r*.36)} ${f(r*.32)} ${f(r*.72)} 0v${f(-r*.45)}Z" fill="${sk}"/><circle cx="${f(x)}" cy="${f(hy)}" r="${f(r)}" fill="${sk}"/>`;
      if(k===0)g+=`<path d="M${f(x-r*1.03)} ${f(hy-r*.05)}Q${f(x-r*1.1)} ${f(hy-r*1.2)} ${f(x+r*.1)} ${f(hy-r*1.18)}Q${f(x+r*1.15)} ${f(hy-r*1.1)} ${f(x+r*1.02)} ${f(hy-r*.1)}Q${f(x+r*.7)} ${f(hy-r*.62)} ${f(x-r*.2)} ${f(hy-r*.58)}Q${f(x-r*.8)} ${f(hy-r*.5)} ${f(x-r*1.03)} ${f(hy-r*.05)}Z" fill="${hr}"/>`;
      if(k===1)g+=`<path d="M${f(x-r)} ${f(hy)}Q${f(x-r*.95)} ${f(hy-r*1.12)} ${f(x)} ${f(hy-r*1.1)}Q${f(x+r*.95)} ${f(hy-r*1.12)} ${f(x+r)} ${f(hy)}Q${f(x+r*.55)} ${f(hy-r*.25)} ${f(x+r*.2)} ${f(hy-r*.75)}Q${f(x-r*.3)} ${f(hy-r*.2)} ${f(x-r)} ${f(hy)}Z" fill="${hr}"/>`;
      if(k===2)g+=`<path d="M${f(x-r*1.05)} ${f(hy-r*.35)}Q${f(x-r)} ${f(hy-r*1.25)} ${f(x)} ${f(hy-r*1.25)}T${f(x+r*1.05)} ${f(hy-r*.35)}Z" fill="${SHIRT[(i+1)%8]}"/><path d="M${f(x-r*1.05)} ${f(hy-r*.35)}H${f(x+r*1.65)}q${f(-r*.1)} ${f(-r*.25)} ${f(-r*.6)} ${f(-r*.22)}Z" fill="${SHIRT[(i+1)%8]}"/>`;
      if(k===3)g+=`<path d="M${f(x-r)} ${f(hy-r*.1)}Q${f(x-r*.95)} ${f(hy-r*1.12)} ${f(x)} ${f(hy-r*1.1)}Q${f(x+r*.95)} ${f(hy-r*1.12)} ${f(x+r)} ${f(hy-r*.1)}Q${f(x)} ${f(hy-r*.85)} ${f(x-r)} ${f(hy-r*.1)}Z" fill="${hr}"/>`;
      if(k===4)g+=`<path d="M${f(x-r*1.02)} ${f(hy-r*.05)}q${f(-r*.3)} ${f(-r*.5)} ${f(r*.15)} ${f(-r*.68)}q${f(r*.05)} ${f(-r*.5)} ${f(r*.55)} ${f(-r*.42)}q${f(r*.35)} ${f(-r*.3)} ${f(r*.68)} ${f(0)}q${f(r*.5)} ${f(-r*.05)} ${f(r*.52)} ${f(r*.45)}q${f(r*.4)} ${f(r*.2)} ${f(r*.14)} ${f(r*.66)}Q${f(x+r*.6)} ${f(hy-r*.55)} ${f(x)} ${f(hy-r*.55)}T${f(x-r*1.02)} ${f(hy-r*.05)}Z" fill="${hr}"/>`;
      g+=`<g stroke="none" fill="${INK}"><circle cx="${f(x-r*.36)}" cy="${f(hy+r*.1)}" r="${f(r*.1)}"/><circle cx="${f(x+r*.36)}" cy="${f(hy+r*.1)}" r="${f(r*.1)}"/></g><path class="calm" d="M${f(x-r*.24)} ${f(hy+r*.5)}q${f(r*.24)} ${f(r*.16)} ${f(r*.48)} 0" fill="none"/><ellipse class="eek" cx="${f(x)}" cy="${f(hy+r*.55)}" rx="${f(r*.16)}" ry="${f(r*.2)}" fill="${INK}" stroke="none"/></g>`;
      s+=g;seats.push({x:x+(n>1?0:0),y:H*.76});
    });
    ps.forEach((p,i)=>{const x=x0+i*gap;s+=`<g class="lb" data-i="${i}">${label(p,x,H+foot*.46,gap-6,gap<56?12:14)}${coins(i,x,H+foot*.76)}</g>`;});
    return{svg:s,seats,coin:Math.max(26,Math.min(46,r*1.15))};
  }

  /* ---- 2. from above: the jeepney with its roof off, two benches, the fare zigzags across the aisle ---- */
  function above(w,h,ps){
    const n=ps.length,cols=Math.max(2,Math.ceil(n/2)),m=22,bw=Math.min(w-16,h*3.5),x=(w-bw)/2,y=m,bh=h-m*2,hood=Math.min(bh*.52,bw*.17),cab=Math.min(bh*.5,bw*.15),body=bw-hood-cab;
    const by=bh*.25,gap=(body-18)/cols,r=Math.min(by*.44,gap*.24);
    let s=`<rect width="${w}" height="${h}" fill="#75736C"/><path d="M0 ${f(m*.1)}H${w}M0 ${f(h-m*.1)}H${w}" stroke="#E9C85A" stroke-width="3"/>`;
    for(const wx of[x+body*.16,x+bw-hood*.75])s+=`<rect x="${f(wx)}" y="${f(y-5)}" width="${f(hood*.5)}" height="${f(bh+10)}" rx="4" fill="#26221F"/>`;
    s+=`<path d="M${f(x+8)} ${f(y)}H${f(x+body+cab)}L${f(x+bw-10)} ${f(y+bh*.1)}Q${f(x+bw)} ${f(y+bh*.12)} ${f(x+bw)} ${f(y+bh*.2)}V${f(y+bh*.8)}Q${f(x+bw)} ${f(y+bh*.88)} ${f(x+bw-10)} ${f(y+bh*.9)}L${f(x+body+cab)} ${f(y+bh)}H${f(x+8)}Q${f(x)} ${f(y+bh)} ${f(x)} ${f(y+bh-8)}V${f(y+8)}Q${f(x)} ${f(y)} ${f(x+8)} ${f(y)}Z" fill="#F7EFDB" stroke="${INK}" stroke-width="2"/>`;
    s+=`<rect x="${f(x+6)}" y="${f(y+6)}" width="${f(body-6)}" height="${f(bh-12)}" fill="#B98E5E"/>`;
    for(let i=1;i<5;i++)s+=`<path d="M${f(x+6)} ${f(y+by+(bh-by*2)*i/5)}h${f(body-6)}" stroke="#A37A4D" stroke-width="1"/>`;
    for(const[yy]of[[y+6],[y+bh-by]])s+=`<rect x="${f(x+6)}" y="${f(yy)}" width="${f(body-6)}" height="${f(by-6)}" rx="5" fill="#B5382A" stroke="${INK}" stroke-width="1.5"/>`;
    /* cab: driver and steering wheel, then the bonnet with its stripes */
    const cx=x+body+cab*.42,cy=y+bh*.3;
    s+=`<rect x="${f(x+body+2)}" y="${f(y+6)}" width="${f(cab-4)}" height="${f(bh-12)}" fill="#8FA9B8" stroke="${INK}" stroke-width="1.5"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r*.7)}" ry="${f(r*1.25)}" fill="#F7EFDB" stroke="${INK}" stroke-width="1.5"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r*.72)}" fill="#2D4A86" stroke="${INK}" stroke-width="1.5"/><circle cx="${f(cx+r*1.5)}" cy="${f(cy)}" r="${f(r*.62)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    for(const[k,c]of[[.38,"#B5382A"],[.5,"#C8A043"],[.62,"#2D4A86"]])s+=`<path d="M${f(x+body+cab+5)} ${f(y+bh*k)}H${f(x+bw-4)}" stroke="${c}" stroke-width="${f(bh*.06)}"/>`;
    const seats=[];
    ps.forEach((p,i)=>{const up=i%2===0,px=x+12+gap*(Math.floor(i/2)+.5),py=up?y+by*.52:y+bh-by*.52;
      s+=`<g class="pp" data-i="${i}" stroke="${INK}" stroke-width="1.5"><ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r*1.75)}" ry="${f(r*.95)}" fill="${SHIRT[i%8]}"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}" fill="${i%5===2?SHIRT[(i+3)%8]:HAIR[(i*3+1)%4]}"/>${i%5===3?`<circle cx="${f(px)}" cy="${f(py+(up?-1:1)*r*.3)}" r="${f(r*.42)}" fill="${HAIR[(i*3+1)%4]}"/>`:`<path d="M${f(px)} ${f(py-r*.5)}q${f(r*.5)} ${f(r*.4)} ${f(r*.1)} ${f(r)}" stroke="#fff" stroke-opacity=".25" fill="none"/>`}</g>`;
      s+=`<g class="lb" data-i="${i}">${label(p,px,up?m-7:h-7,gap-4,gap<60?12:14)}${coins(i,px,up?y+by+7:y+bh-by-7)}</g>`;
      seats.push({x:px,y:up?y+bh*.42:y+bh*.58});
    });
    return{svg:s,seats,coin:Math.max(24,Math.min(44,bh*.2))};
  }

  /* ---- 3. placards: no people, just route signs hanging in the windshield ---- */
  function signs(w,h,ps){
    const n=ps.length,cols=w<620&&n>4?Math.ceil(n/2):n,rows=Math.ceil(n/cols),gx=w<620?8:18,cw=Math.min(210,(w-gx*(cols+1))/cols),rh=h/rows,ch=Math.min(rh-22,cw*.62,118);
    let s=`<rect width="${w}" height="${h}" fill="#2D3550"/>`;const seats=[];
    ps.forEach((p,i)=>{const row=Math.floor(i/cols),inRow=row===rows-1?n-cols*row:cols,c=i-row*cols,x=w/2+(c-(inRow-1)/2)*(cw+gx),y=rh*row+(rh-ch)/2+6,t=[-1.6,1.1,-.7,1.8][i%4];
      const size=Math.min(22,Math.max(12,cw*.16)),gold=cw-18;
      s+=`<g class="pp plate" data-i="${i}" transform="rotate(${t} ${f(x)} ${f(y)})"><path d="M${f(x-cw*.3)} ${f(y-30)}V${f(y+4)}M${f(x+cw*.3)} ${f(y-30)}V${f(y+4)}" stroke="#C9CCC6" stroke-width="2"/><rect class="pb" x="${f(x-cw/2)}" y="${f(y)}" width="${f(cw)}" height="${f(ch)}" rx="6"/><rect class="pi" x="${f(x-cw/2+5)}" y="${f(y+5)}" width="${f(cw-10)}" height="${f(ch-10)}" rx="3" fill="none"/>${label(p,x,y+ch*.5,gold/1.25,size,"nm sign")}${coins(i,x,y+ch*.75)}</g>`;
      seats.push({x:x+cw*.5-8,y:y+ch-4});
    });
    return{svg:s,seats,coin:w<620?28:44};
  }
  return{all:{bench:{name:"The bench",draw:bench},above:{name:"From above",draw:above},signs:{name:"Placards",draw:signs}},first:"bench"};
})();
