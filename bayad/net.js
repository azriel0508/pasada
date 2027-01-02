/* Bayad Po! online rooms. The host's phone runs the game (bayad/engine.js); the other phones only send answers
   and show what the host sends back. Uses PeerJS, loaded only when someone makes or joins a room. (c) 2026 PasikLabs */
"use strict";
window.BPN=(()=>{
  const SRC="https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js",SRI="sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu";
  const CH="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",LEN=5,MAX=BPE.RULES.maxPlayers;
  /* phones drop off without saying goodbye (no signal, app closed), so both sides send a small beat */
  const BEAT=3000,GUEST_QUIET=15000,HOST_QUIET=45000;
  let lib=null;
  function load(){return window.Peer?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const s=document.createElement("script");s.src=SRC;s.integrity=SRI;s.crossOrigin="anonymous";s.onload=ok;s.onerror=()=>{lib=null;s.remove();no(new Error("load"));};document.head.appendChild(s);}));}
  const opts=()=>Object.assign({debug:0},window.PASADA_PEER||{});
  const mk=()=>{const r=crypto.getRandomValues(new Uint8Array(LEN));return Array.from(r,x=>CH[x%CH.length]).join("");};
  const put=(c,m)=>{try{c.send(m);}catch(e){}};
  const clean=s=>String(s==null?"":s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,"").trim().slice(0,16);

  /* on: {open(), people(), answer(id,text), gone(id), busy()->bool, fail(message)} */
  async function host(name,on,tries){
    const net={host:true,code:mk(),me:"h",people:[{id:"h",name}],shut:false},conns=new Map(),heard=new Map(),byes=new Map();let peer=null,opened=false,beat=0;
    net.send=m=>{for(const c of conns.values())put(c,m);};
    net.tell=(id,m)=>{const c=conns.get(id);if(c)put(c,m);};
    net.close=()=>{net.shut=true;clearInterval(beat);try{peer&&peer.destroy();}catch(e){}};
    try{await load();}catch(e){if(!net.shut)on.fail("Online play could not load. Check your connection and try again.");return net;}
    return new Promise(done=>{
      peer=new Peer("pasada-"+net.code,opts());
      peer.on("open",()=>{if(net.shut||opened)return;opened=true;done(net);on.open(net);
        let last=Date.now();beat=setInterval(()=>{const t=Date.now(),slept=t-last>BEAT*3;last=t;net.send({t:"beat"});
          for(const[id,at]of heard)if(slept)heard.set(id,t);else if(t-at>GUEST_QUIET)byes.get(id)();},BEAT);});
      peer.on("disconnected",()=>{if(!net.shut&&opened)try{peer.reconnect();}catch(e){}}); /* lost the sign-up server: games already running carry on */
      peer.on("error",e=>{if(net.shut||opened)return;net.close();
        if(e.type==="unavailable-id"&&(tries||0)<3)return done(host(name,on,(tries||0)+1));
        on.fail("The room could not be made. Check your connection and try again.");done(net);});
      peer.on("connection",c=>{
        let id=null;
        c.on("data",m=>{
          if(net.shut||!m||typeof m!=="object")return;
          if(id)heard.set(id,Date.now());
          if(m.t==="hello"&&!id){
            const no=on.busy()?"That ride has already started.":net.people.length>=MAX?"That room is full.":"";
            if(no){put(c,{t:"no",msg:no});setTimeout(()=>c.close(),400);return;}
            const base=clean(m.name)||"Passenger";let n=base,k=2;while(net.people.some(p=>p.name.toLowerCase()===n.toLowerCase()))n=base.slice(0,13)+" "+k++;
            id="c"+Math.random().toString(36).slice(2,8);conns.set(id,c);heard.set(id,Date.now());byes.set(id,bye);net.people.push({id,name:n});put(c,{t:"you",id});on.people();
          }else if(m.t==="ans"&&id)on.answer(id,String(m.v==null?"":m.v).slice(0,60));
        });
        const bye=()=>{if(net.shut||!id||!conns.has(id))return;conns.delete(id);heard.delete(id);byes.delete(id);try{c.close();}catch(e){}net.people=net.people.filter(p=>p.id!==id);on.gone(id);};
        c.on("close",bye);c.on("error",bye);
      });
    });
  }
  /* on: {lobby(people), view(v), bad(message), fail(message)} */
  async function join(name,code,on){
    const net={host:false,code,me:null,people:[],shut:false};let peer=null,conn=null,beat=0,heard=0;
    net.send=m=>{if(conn)put(conn,m);};
    net.close=()=>{net.shut=true;clearTimeout(to);clearInterval(beat);try{peer&&peer.destroy();}catch(e){}};
    const fail=m=>{if(net.shut)return;net.close();on.fail(m);};
    const lost="Room "+code+" was not found. Check the code with the host.";
    let to=0;
    try{await load();}catch(e){fail("Online play could not load. Check your connection and try again.");return net;}
    if(net.shut)return net;
    to=setTimeout(()=>fail(lost),12000);
    peer=new Peer(undefined,opts());
    peer.on("error",e=>fail(e.type==="peer-unavailable"?lost:"The connection failed. Check your internet and try again."));
    peer.on("open",()=>{if(conn)return;
      conn=peer.connect("pasada-"+code,{reliable:true});
      conn.on("open",()=>{put(conn,{t:"hello",name});let last=heard=Date.now();
        beat=setInterval(()=>{const t=Date.now();if(t-last>BEAT*3)heard=t;last=t;put(conn,{t:"beat"});if(t-heard>HOST_QUIET)fail("The host lost connection.");},BEAT);});
      conn.on("data",m=>{heard=Date.now();if(net.shut||!m||typeof m!=="object")return;
        if(m.t==="you"){clearTimeout(to);net.me=String(m.id).slice(0,12);}
        else if(m.t==="no")fail(String(m.msg).slice(0,120));
        else if(m.t==="lobby"){net.people=(Array.isArray(m.people)?m.people:[]).slice(0,MAX).filter(p=>p&&typeof p==="object").map(p=>({id:String(p.id).slice(0,12),name:clean(p.name)}));on.lobby(net.people);}
        else if(m.t==="view"){const v=safe(m.v);if(v)on.view(v);}
        else if(m.t==="bad")on.bad(String(m.msg).slice(0,160));});
      conn.on("close",()=>fail("The host closed the room."));
    });
    return net;
  }
  /* What a host sends is not trusted: keep only known fields, make numbers numbers and cut long text. */
  function safe(v){
    if(!v||typeof v!=="object"||!["turn","pop","end"].includes(v.phase))return null;
    const num=(x,hi)=>Math.max(0,Math.min(hi,Math.floor(Number(x))||0)),str=(x,n)=>String(x==null?"":x).slice(0,n),arr=(x,n)=>Array.isArray(x)?x.slice(0,n):[];
    const tier=t=>Object.prototype.hasOwnProperty.call(BPE.TIERS,t)?t:"P",obj=x=>x&&typeof x==="object"?x:null;
    const players=arr(v.players,MAX).filter(obj).map(p=>({id:str(p.id,12),name:clean(p.name),coins:num(p.coins,9),lost:num(p.lost,99),km:num(p.km,1e6),out:!!p.out,best:obj(p.best)?{ans:str(p.best.ans,80),tier:tier(p.best.tier)}:null}));
    if(players.length<2)return null;
    const at=x=>num(x,players.length-1),l=obj(v.last),p=obj(v.pop),r=obj(v.rare),ids=players.map(p=>p.id);
    return{phase:v.phase,mode:v.mode==="trip"?"trip":"last",stop:num(v.stop,999),rush:!!v.rush,q:str(v.q,160),hint:str(v.hint,200),holder:at(v.holder),next:at(v.next),players,
      said:arr(v.said,200).map(a=>str(a,80)),last:l?{from:at(l.from),to:at(l.to),ans:str(l.ans,80),tier:tier(l.tier),pts:num(l.pts,100),coin:!!l.coin}:null,
      pop:p?{who:at(p.who),out:!!p.out}:null,paused:false,elapsed:num(v.elapsed,1e7),over:!!v.over,quit:!!v.quit,
      rank:v.phase==="end"?[...new Set(arr(v.rank,MAX).map(x=>str(x,12)).filter(x=>ids.includes(x)).concat(ids))]:[],rare:r?{who:clean(r.who),ans:str(r.ans,80),tier:tier(r.tier)}:null};
  }
  return{host,join,clean,isCode:s=>new RegExp("^["+CH+"]{"+LEN+"}$").test(s)};
})();
