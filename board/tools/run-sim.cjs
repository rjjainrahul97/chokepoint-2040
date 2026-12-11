// Headless balance simulation of the Chokepoint board game (the built page's script) in a stubbed DOM.
// Balance runner. BOARD_JS=<built board script> node board/tools/run-sim.cjs <games> <out.json> <first game number>
const fs=require('fs'); const code=fs.readFileSync(process.env.BOARD_JS,'utf8');
const N=+process.argv[2]||100, OUT=process.argv[3]||"/tmp/simout.json", G0=+process.argv[4]||0;
const mk=()=>{const e={innerHTML:'',textContent:'',style:{},dataset:{},hidden:false,disabled:false,className:'',scrollTop:0,
 classList:{add(){},remove(){},toggle(){}},setAttribute(){},append(){},remove(){},focus(){},
 animate(){const a={cancel(){}};Object.defineProperty(a,'onfinish',{set(f){q.push(f)}});return a;},
 getAnimations(){return []},getBoundingClientRect(){return{left:0,top:0,width:100,height:100}},
 querySelector(){return mk()},querySelectorAll(){return []},offsetHeight:10,
 getScreenCTM(){return{}},createSVGPoint(){return{matrixTransform(){return{x:1,y:1}}}}};return e;};
const q=[],E={}; global.document={getElementById:(id)=>(E[id]||(E[id]=mk())),querySelector:()=>mk(),querySelectorAll:()=>[],createElement:mk,createElementNS:mk,addEventListener(){},body:mk()};
global.addEventListener=()=>{};global.ResizeObserver=class{observe(){}}; global.innerWidth=400; global.innerHeight=800;
global.setTimeout=(f)=>q.push(f);
const run=()=>{while(q.length)q.shift()();};
eval(code.replace(/\}\s*$/,'')+`
;run();
let R=(s=>()=>(s=(s*48271)%2147483647)/2147483647)(12345);   // the test's own random stream
const pickOf=(a)=>a[Math.floor(R()*a.length)];
const POST=['Build','Deal','Defend','random'], PLAN=['adviser','tuned','random','ignore'];
const W=[0,.05,.1,.2,.3];
const rows=[]; const t0=Date.now(); let errs=0;
for (let g=G0; g<G0+N; g++){
 const c=Object.keys(TREND)[g%7], scn=(Math.floor(g/7)%2)?'race':'calm', post=POST[Math.floor(g/14)%4], plan=PLAN[Math.floor(g/56)%4];
 seed=1+((g*7919)%2147483000);
 pick=c; pickS=scn; try{ $('tSkip').onclick(); run(); }catch(e){errs++; continue;}
 const rules0=[...S.rules]; let ruleChanges=0, summitCards=0, mid=null; const ranks=[];
 try{
 for (let y=0; y<10 && !S.over; y++){
  const d=S.plan, qb=Math.max(0,planQ().budget);
  if (plan==='random'){ let w=[0,0,0,0,0,0].map(()=>R()); const sw=w.reduce((a,b)=>a+b,0); d.spend=w.map(x=>+(x/sw*qb*(0.7+R()*0.6)).toFixed(2));
    d.event=R()<.5?'A':'B'; d.borrow=Math.floor(R()*4); d.track=pickOf(SIM.TRACKS); d.target=pickOf(['None',...SIM.BUCKETS]); d.reform=R()<.3;
    for (const b of SIM.landing(SG,SG.turn)) if (SIM.ownerOf(SG,b)!==P) d.bt[b.id]=pickOf(SIM.RESPONSE_KINDS);
    d.pact.accept=SIM.offersOf(SG,P,SG.turn).filter(()=>R()<.5).map(o=>o.id).slice(0,1); }
  if (plan==='ignore'){ d.spend=[0,0,0,0,0,0]; d.borrow=0; d.target='None'; }
  if (plan==='tuned'){ // adviser plan, plus: cut red tape once, avoid a crisis the ghost meters show, accept all non-clashing offers
    if (SIM.redOf(SG,P)>SIM.G.redFloor+.1 && y===0) d.reform=true;
    const gm=projectMeters(); if (gm){ if (gm.m.energy>=1) d.spend[5]+=qb*.15; if (gm.m.water>=1) d.spend[0]+=qb*.15; if (gm.m.cyber>=1) d.spend[1]+=qb*.15; const sum=d.spend.reduce((a,b)=>a+b,0); if (sum>qb) d.spend=d.spend.map(x=>x*qb/sum); } }
  S.posture=post==='random'?pickOf(['Build','Deal','Defend']):post; S.left=0;
  const rb=S.rules.join(''); if (S.hand.includes('summit')) summitCards++;
  const h=[...S.hand]; h.forEach((id)=>{ const cd=card(id); play(cd, Math.floor(R()*cd.o.length)); run(); });
  $('end').onclick(); run();
  ruleChanges+=[...S.rules].filter((v,i)=>v!==+rb[i]).length;
  if (SG.turn===4) mid=RIVALS().map(([n])=>n);
  ranks.push(rankOf(P));   // the player's rank after each year (for crisis comeback)   // standings after 2029
 }
 } catch(e){ errs++; if (errs<5) console.error(c, e.stack.split('\\n').slice(0,3).join(' | ')); continue; }
 const fin=RIVALS().map(([n])=>n);
 const board=Object.fromEntries(Object.keys(TREND).map(n=>[n, n===P?S.par:S.rv[n]])), eco=Object.fromEntries(Object.keys(TREND).map(n=>[n, (SIM.scoreOf(SG,n).score-parFor(SCN).score[n][SG.turn-1])/10]));
 const byW=W.map(w=>Object.keys(TREND).map(n=>[n,board[n]+eco[n]*10*w]).sort((a,b)=>b[1]-a[1]).map(([n])=>n));
 const cr={}; for (const n of SIM.COUNTRIES){ const hs=SG.hist[n].slice(1); cr[n]={energy:0,water:0,cyber:0,fiscal:0,hit:0}; for (const h of hs){ for (const k of (h.crises||[])) cr[n][k]++; if (h.crisis) cr[n].fiscal++; if (h.hit) cr[n].hit++; } }
 const pcr=SG.hist[P].slice(1).map(h=>(h.crises||[]).length);
 rows.push({c,scn,post,plan,fin,mid,byW,board,eco,cr,ranks,pcr,ruleChanges,rivalRules:S.rivalRules||0,summitCards,score:SIM.scoreOf(SG,P).score,goal:SIM.scoreOf(SG,P).goal});
}
fs.writeFileSync(OUT, JSON.stringify(rows));
console.log('games',rows.length,'errs',errs,'secs',((Date.now()-t0)/1000).toFixed(1));
}`);
