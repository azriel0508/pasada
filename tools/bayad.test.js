/* node --test tools/bayad.test.js */
"use strict";
const test=require("node:test"),as=require("node:assert"),fs=require("fs"),path=require("path"),vm=require("vm");
const ROOT=path.dirname(__dirname),E=require("../bayad/engine.js"),R=E.RULES;
const cat=E.build({id:"fruit",q:"Name a fruit",hint:"",tiers:{P:"Mango|Mangga,Banana",S:"Guava,Papaya",R:"Santol",K:"Kalumpit"},close:{"Carrot":"That is a vegetable."}});
const people=n=>Array.from({length:n},(_,i)=>({id:"p"+i,name:"P"+i}));
const start=(n,mode,fuse=.5)=>{const g=E.create(people(n),mode,"mix",()=>0);E.beginStop(g,cat,0,()=>fuse);return g;};

test("a right answer passes the fare at once, and an alias counts as the same answer",()=>{
  const g=start(3);as.deepEqual(E.answer(g,cat,"mangga",1000),{pass:true});
  as.equal(g.holder,1);as.equal(g.players[0].km,10);
  as.deepEqual(E.answer(g,cat,"Mango",2000),{no:"dup",msg:"Mango"});as.equal(g.holder,1);
});
test("wrong answers keep the fare and never reveal the answer",()=>{
  const g=start(2);as.equal(E.answer(g,cat,"chair",1).no,"list");as.equal(E.answer(g,cat,"carrot",1).msg,"That is a vegetable.");
  as.equal(E.answer(g,cat,"kalumxyt",1).no,"near");as.equal(E.answer(g,cat,"kalumxyt",1).msg,"");as.equal(E.answer(g,cat,"  ",1),null);as.equal(g.holder,0);
});
test("the timer is shared by the stop, but the fare always lands with the floor time left",()=>{
  const g=start(2,"last",0);as.equal(g.left,R.fuse[0]);E.answer(g,cat,"mango",11000);as.equal(g.left,R.floor);
  as.equal(E.tick(g,11000+R.floor-1),false);as.equal(E.tick(g,11000+R.floor),true);
  as.equal(g.players[1].coins,2);as.equal(g.phase,"pop");as.equal(E.answer(g,cat,"banana",18001),null);
});
test("an answer typed after the time is up does not count",()=>{const g=start(2,"last",0);as.equal(E.answer(g,cat,"mango",R.fuse[0]),null);});
test("out of coins means off, the last one aboard wins, and turns skip who got off",()=>{
  const g=start(3);g.players[0].coins=1;let t=g.left;E.tick(g,t);as.ok(g.players[0].out);as.equal(g.over,false);
  E.beginStop(g,cat,t,()=>0);as.equal(g.holder,1);E.answer(g,cat,"mango",t+1);E.answer(g,cat,"banana",t+2);as.equal(g.holder,1);
  g.players[1].coins=1;E.tick(g,t+1e6);as.ok(g.over);as.equal(E.beginStop(g,cat,t,()=>0),false);E.finish(g);as.equal(E.view(g,0).rank[0],"p2");
});
test("trip: ten stops, nobody gets off, fewest coins lost wins",()=>{
  const g=start(2,"trip");let t=0;for(;;){t+=1e6;E.tick(g,t);if(g.over)break;E.beginStop(g,cat,t,()=>0);}
  as.equal(g.stop,10);as.ok(g.players.every(p=>!p.out));as.equal(g.players[0].lost+g.players[1].lost,10);
});
test("250 km earns one coin back, up to the cap",()=>{
  const g=start(2);g.players[0].refund=240;E.answer(g,cat,"mango",1);as.equal(g.players[0].coins,4);as.ok(g.last.coin);
  g.holder=0;g.players[0].refund=240;E.answer(g,cat,"banana",2);as.equal(g.players[0].coins,4);as.equal(g.last.coin,false);
});
test("pausing stops the timer and resuming does not add time",()=>{
  const g=start(2,"last",0);E.pause(g,5000);as.equal(E.tick(g,9e9),false);as.equal(E.answer(g,cat,"mango",6000),null);
  E.resume(g,1e6);as.equal(E.tick(g,1e6+6999),false);as.equal(E.tick(g,1e6+7000),true);
});
test("leaving online hands the fare on, and a ride with one left ends",()=>{
  const g=start(3);E.drop(g,"p0",5);as.equal(g.holder,1);as.equal(g.phase,"turn");E.drop(g,"p2",6);as.equal(g.phase,"end");as.equal(E.view(g,6).rank[0],"p1");
});
test("screens are never told how much time is left, and a saved game survives JSON",()=>{
  const g=start(2);const v=E.view(g,10);as.ok(!("left"in v)&&!("t0"in v));as.deepEqual(JSON.parse(JSON.stringify(g)),g);
});
test("questions do not repeat until the route runs dry",()=>{
  const g=E.create(people(2),"last","mix");const ids=["a","b","c"];const got=[];
  for(let i=0;i<3;i++){const id=E.pickCat(g,ids);got.push(id);g.seen.push(id);g.cat=id;}
  as.deepEqual(got.slice().sort(),ids);as.notEqual(E.pickCat(g,ids),got[2]);
});
test("matching is the same as the daily game on every list",()=>{
  const html=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  const src=html.slice(html.indexOf("const ORDER="),html.indexOf("// New everyday categories")).replace(/const esc=.*\n/,"")+html.match(/^function check\(p,input\)\{[\s\S]*?^\}/m)[0];
  const ctx=vm.createContext({});vm.runInContext(src+";this.build=build;this.check=check;",ctx);
  global.window={};eval(fs.readFileSync(path.join(ROOT,"bayad","cats.js"),"utf8"));
  const cats=window.BP_CATS;as.ok(cats.length>100);let n=0;
  for(const[id,q,route,diff,own]of cats){
    const d=JSON.parse(fs.readFileSync(path.join(ROOT,own?"bayad/cats":"cats",id+".json"),"utf8"));
    const a=E.build({id,q,...d}),b=ctx.build({id,q,...d});
    const names=Object.values(d.tiers).join(",").split(/[,|]/).filter((_,i)=>i%23===0);
    for(const w of names)for(const t of[w,w.slice(0,-1),w.slice(1)+"x"]){n++;
      const x=E.check(a,t),y=ctx.check(b,t);as.equal(x&&x.ok,y&&y.ok,id+": "+t);if(x&&x.ok)as.equal(x.a.display,y.a.display.trim(),id+": "+t);}
  }
  as.ok(n>1000);
});
