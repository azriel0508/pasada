/* Bayad Po! rules. No screen, sound or network code in here, so the look can change freely.
   Used by bayad/ui.js in the browser and by tools/bayad.test.js in Node. (c) 2026 PasikLabs

   The game: everyone starts with 3 coins. Each stop has one question and a hidden timer. A right answer
   that nobody has said yet hands the fare to the next passenger at once. Whoever holds the fare when the
   timer ends loses a coin.
     "last": out of coins means you get off, and the last passenger aboard wins.
     "trip": ten stops, nobody gets off, and the fewest coins lost wins.                                  */
"use strict";
(function(root){
  /* every number that changes how the game feels */
  const RULES={
    minPlayers:2,maxPlayers:8,
    coins:3,maxCoins:4,
    fuse:[12000,30000],       /* hidden timer for a stop, shared by everyone who answers in it */
    rushAfter:8,rushFuse:[8000,18000],
    floor:7000,               /* the least time a passenger gets when the fare lands on them */
    refundKm:250,             /* this many km of answers earns a coin back */
    tripStops:10
  };
  const ORDER=["P","S","R","D","K"];
  const TIERS={P:{name:"Dilis",en:"Very common",pts:10},S:{name:"Galunggong",en:"Common",pts:30},R:{name:"Lapu-lapu",en:"Rare",pts:60},D:{name:"Butanding",en:"Very rare",pts:85},K:{name:"Perlas",en:"One in a million",pts:100}};

  /* ---- answer matching: the same rules as norm(), lev(), build() and check() in index.html (the test compares them) ---- */
  const BASE_STRIP=["city","province","festival","church","region","of","the"];
  function norm(s,strip){
    const t=String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim();
    const sw=BASE_STRIP.concat(strip||[]);
    let w=t.split(" ").filter(x=>!sw.includes(x));
    if(!w.length)w=t.split(" ");
    return w.join("");
  }
  function lev(a,b,mx){
    if(Math.abs(a.length-b.length)>mx)return 99;
    let prev=Array.from({length:b.length+1},(_,j)=>j);
    for(let i=1;i<=a.length;i++){const cur=[i];for(let j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}
    return prev[b.length];
  }
  function build(p){
    const idx=new Map();
    for(const t of ORDER){if(!p.tiers[t])continue;
      for(const e of p.tiers[t].split(",")){const names=e.split("|"),a={display:names[0].trim(),tier:t};
        for(const n of names){const k=norm(n,p.strip);if(k&&!idx.has(k))idx.set(k,a);}}}
    const close=new Map();
    for(const[k,msg]of Object.entries(p.close||{}))for(const n of k.split("|"))close.set(norm(n,p.strip),msg);
    return{id:p.id,q:p.q,hint:p.hint||"",strip:p.strip,idx,close};
  }
  function check(p,input){
    const k=norm(input,p.strip);if(!k)return null;
    if(p.idx.has(k))return{ok:true,a:p.idx.get(k)};
    if(p.close.has(k))return{ok:false,msg:p.close.get(k)};
    if(k.length>=4){
      let best=null,bd=99;
      for(const[key,a]of p.idx){if(key.length<4)continue;const d=lev(k,key,4);if(d<bd){bd=d;best=a;}}
      const auto=k.length>=9?2:k.length>=5?1:0,near=k.length>=10?4:k.length>=7?3:2;
      if(best&&bd<=auto)return{ok:true,a:best};
      if(best&&bd<=near)return{ok:false,near:true};
      for(const key of p.idx.keys())if(key.startsWith(k)&&k.length>=key.length*.6)return{ok:false,near:true};
    }
    return{ok:false};
  }

  /* ---- the game. `g` is plain data, so it can be saved and restored ---- */
  function create(people,mode,route,rng){
    return{v:1,mode:mode==="trip"?"trip":"last",route:route||"mix",
      players:people.map(p=>({id:p.id,name:p.name,coins:RULES.coins,lost:0,km:0,refund:0,out:false,best:null})),
      holder:Math.floor((rng||Math.random)()*people.length),
      phase:"ready",stop:0,cat:null,q:"",hint:"",seen:[],said:[],given:[],
      left:0,t0:0,elapsed:0,paused:false,last:null,pop:null,over:false,quit:false};
  }
  const alive=g=>g.players.filter(p=>!p.out);
  function nextAlive(g,i){const n=g.players.length;for(let k=1;k<=n;k++){const j=(i+k)%n;if(!g.players[j].out)return j;}return i;}
  /* a question this ride has not had yet; when the route runs dry it starts again */
  function pickCat(g,ids,rng){
    let pool=ids.filter(id=>!g.seen.includes(id));
    if(!pool.length){g.seen=g.cat?[g.cat]:[];pool=ids.filter(id=>!g.seen.includes(id));}
    return pool[Math.floor((rng||Math.random)()*pool.length)];
  }
  function beginStop(g,cat,now,rng){
    if(g.phase!=="ready"&&g.phase!=="pop"||g.over)return false;
    if(g.phase==="pop")g.holder=nextAlive(g,g.holder);
    g.stop++;g.cat=cat.id;g.q=cat.q;g.hint=cat.hint;if(!g.seen.includes(cat.id))g.seen.push(cat.id);
    g.said=[];g.last=null;g.pop=null;g.elapsed=0;g.phase="turn";g.paused=false;
    const[lo,hi]=rush(g)?RULES.rushFuse:RULES.fuse;
    g.left=lo+(rng||Math.random)()*(hi-lo);
    turn(g,now);return true;
  }
  const rush=g=>g.stop>RULES.rushAfter;
  function turn(g,now){g.left=Math.max(g.left,RULES.floor);g.t0=now;}
  function spend(g,now){const d=Math.max(0,now-g.t0);g.left-=d;g.elapsed+=d;g.t0=now;}
  const running=g=>g.phase==="turn"&&!g.paused;
  const elapsed=(g,now)=>g.elapsed+(running(g)?Math.max(0,now-g.t0):0);
  function pause(g,now){if(running(g)){spend(g,now);g.paused=true;}}
  function resume(g,now){if(g.phase==="turn"&&g.paused){g.paused=false;g.t0=now;}}

  /* returns {pass:true} when the fare moved on, {no:"dup"|"near"|"list",msg} when it did not, null for an empty or late answer */
  function answer(g,cat,text,now){
    if(!running(g)||now-g.t0>=g.left)return null;
    const r=check(cat,text);if(!r)return null;
    if(!r.ok)return{no:r.near?"near":"list",msg:r.msg||""};
    if(g.said.includes(r.a.display))return{no:"dup",msg:r.a.display};
    spend(g,now);
    const p=g.players[g.holder],pts=TIERS[r.a.tier].pts;
    g.said.push(r.a.display);p.km+=pts;
    if(!p.best||pts>TIERS[p.best.tier].pts)p.best={ans:r.a.display,tier:r.a.tier};
    g.given.push({who:p.name,ans:r.a.display,tier:r.a.tier});
    let coin=false;p.refund+=pts;
    if(p.refund>=RULES.refundKm){
      if(g.mode==="last"&&p.coins<RULES.maxCoins){p.coins++;coin=true;}
      else if(g.mode==="trip"&&p.lost>0){p.lost--;coin=true;}
      p.refund=coin?p.refund-RULES.refundKm:RULES.refundKm-1;
    }
    const from=g.holder;g.holder=nextAlive(g,from);
    g.last={from,to:g.holder,ans:r.a.display,tier:r.a.tier,pts,coin};
    turn(g,now);return{pass:true};
  }
  /* call often; true when the timer just ended */
  function tick(g,now){
    if(!running(g)||now-g.t0<g.left)return false;
    spend(g,now);
    const p=g.players[g.holder];p.lost++;
    if(g.mode==="last"){p.coins=Math.max(0,p.coins-1);if(!p.coins)p.out=true;}
    g.pop={who:g.holder,out:p.out};g.last=null;g.phase="pop";
    g.over=g.mode==="last"?alive(g).length<2:g.stop>=RULES.tripStops;
    return true;
  }
  /* an online passenger lost connection */
  function drop(g,id,now){
    const i=g.players.findIndex(p=>p.id===id);if(i<0||g.phase==="end"||g.players[i].out)return;
    const p=g.players[i];p.out=true;p.gone=true;p.coins=0;
    if(alive(g).length<2){g.over=true;g.phase="end";return;}
    if(g.holder===i){if(running(g)){spend(g,now);g.holder=nextAlive(g,i);g.last=null;turn(g,now);}else if(g.phase==="ready")g.holder=nextAlive(g,i);}
  }
  function finish(g,quit){g.phase="end";g.quit=!!quit&&!g.over;}
  function ranking(g){
    return g.players.slice().sort(g.mode==="last"
      ?(a,b)=>(a.out-b.out)||(b.coins-a.coins)||(b.km-a.km)
      :(a,b)=>(!!a.gone-!!b.gone)||(a.lost-b.lost)||(b.km-a.km));
  }
  /* what the screens may know. The time left is never in here, so nobody can look it up online. */
  function view(g,now){
    return{phase:g.phase,mode:g.mode,stop:g.stop,rush:rush(g),q:g.q,hint:g.hint,holder:g.holder,next:nextAlive(g,g.holder),
      players:g.players.map(p=>({id:p.id,name:p.name,coins:p.coins,lost:p.lost,km:p.km,out:p.out,best:p.best})),
      said:g.said.slice(),last:g.last,pop:g.pop,paused:g.paused,elapsed:Math.round(elapsed(g,now)),over:g.over,quit:g.quit,
      rank:g.phase==="end"?ranking(g).map(p=>p.id):[],
      rare:g.phase==="end"&&g.given.length?g.given.reduce((a,b)=>TIERS[b.tier].pts>TIERS[a.tier].pts?b:a):null};
  }
  const api={RULES,TIERS,norm,build,check,create,pickCat,beginStop,answer,tick,pause,resume,drop,finish,view,alive};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.BPE=api;
})(typeof window!=="undefined"?window:globalThis);
