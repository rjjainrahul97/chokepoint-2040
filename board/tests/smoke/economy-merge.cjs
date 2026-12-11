const fs=require('fs'); const code=fs.readFileSync(process.env.BOARD_JS,'utf8');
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
let errs=0, bad=[], seen={};
const need={plan:['National plan','Your country now','Crisis meters','This year','Spend the national budget','Red tape','Borrow this year','Steer private money','Aim R&D at','Private investors','weakest one'],
 report:['Why prosperity moved','Standings','What the bots did','bot pace','Bot pace'], you:['Economy vs bot pace','Economy score']};
const mark=(k,html)=>{ for (const w of (need[k]||[])) if (html.includes(w)) seen[k+':'+w]=1; for (const w of ['In the papers','Breakthrough','offers:','Propose a pact','World event','Next year:','This year:','crisis next year','Pacts','Final report','goal met','goal missed']) if (html.includes(w)) seen['any:'+w]=1; };
for (const scn of ['calm','race']) for (const c of Object.keys(TREND)) {
 pick=c; pickS=scn; $('tSkip').onclick(); run();
 if (SCN!==scn || SG.scenario!==scn) bad.push('scenario '+c+scn);
 if (SG.seats[c]!=='human') bad.push('seat '+c);
 const sc0=SIM.scoreOf(SG,P).score; let style=(c.length+scn.length)%4;
 for (let y=0; y<12 && !S.over; y++){
  if (SG.turn!==S.year-2026) bad.push('turn sync '+c+' '+S.year+' '+SG.turn);
  try{ const h=planHTML(); mark('plan',h); sheet('plan'); }catch(e){errs++; console.log('plan err',c,e.stack.split('\\n').slice(0,3).join(' | '))}
  const d=S.plan, qb=Math.max(0,planQ().budget);
  // a different strategy per game so the economy diverges from bot pace
  if (style===0) d.spend=[.4,.2,.1,.2,0,.1].map(x=>+(x*qb).toFixed(2));
  if (style===1) { d.spend=[.1,.5,.2,.1,.1,0].map(x=>+(x*qb).toFixed(2)); d.track=SIM.TRACKS[y%SIM.TRACKS.length]; }
  if (style===2) { d.borrow=y<3?2:0; d.event=y%2?'A':'B'; }
  if (style===3) { d.spend=d.spend.map(x=>x*1.3); d.target='R&D'; }
  if (y===1 && SIM.redOf(SG,P)>SIM.G.redFloor) d.reform=true;
  for (const o of SIM.offersOf(SG,P,SG.turn)) if (!d.pact.accept.includes(o.id) && y%2) d.pact.accept=[o.id];
  const pr=SIM.proposable(SG,P,SG.turn); if (pr.length && y===2) d.pact.propose=pr[0].id;
  for (const b of SIM.landing(SG,SG.turn)) if (SIM.ownerOf(SG,b)!==P) d.bt[b.id]=SIM.RESPONSE_KINDS[(y+style)%SIM.RESPONSE_KINDS.length];
  try{ mark('plan',planHTML()); }catch(e){errs++; console.log('plan2 err',c,e.message)}
  S.posture=['Build','Deal','Defend'][y%3];
  const h=[...S.hand]; h.forEach((id,i)=>{ try{ const cd=card(id); play(cd,(y+i)%cd.o.length); run(); }catch(e){errs++; console.log('play err',c,id,e.message)} });
  const t0=SG.turn;
  try{ $('end').onclick(); run(); }catch(e){errs++; console.log('end err',c,e.stack.split('\\n').slice(0,3).join(' | '))}
  if (SG.turn!==t0+1) bad.push('no resolve '+c+' '+S.year);
  if (!S.rep || S.rep.t!==t0) bad.push('no report '+c);
  try{ const r=reportHTML(); mark('report',r); mark('you',SHEETS.you()); sheet('report'); sheet('you'); sheet('rivals'); sheet('watch'); }catch(e){errs++; console.log('report err',c,e.stack.split('\\n').slice(0,3).join(' | '))}
 }
 const sc=SIM.scoreOf(SG,P), e=econ(P);
 if (!S.over || !SIM.isOver(SG)) bad.push('not over '+c);
 if (sc.score===sc0) bad.push('score flat '+c);
 const rv=RIVALS(); if (Math.abs(rv.find(([n])=>n===P)[1]-(S.par+e))>1e-9) bad.push('standings sum '+c);
 console.log(scn.padEnd(5),c.padEnd(9),'style',style,'econ score',sc.score.toFixed(1),'bot pace',parFor(scn).score[P][9].toFixed(1),'econ pts',e.toFixed(2),'board',S.par.toFixed(1),'rank',rankOf(P)+1,'goal',sc.goal,'crises',sc.crises);
}
// the adviser's plan equals bot pace exactly
pick='India'; pickS='calm'; $('tSkip').onclick(); run(); while(!S.over){ S.posture='Build'; $('end').onclick(); run(); }
console.log('adviser-only India econ pts', econ('India').toFixed(6));
if (Math.abs(econ('India'))>1e-9) bad.push('adviser != par');
const want=[...Object.entries(need).flatMap(([k,ws])=>ws.map(w=>k+':'+w))]; const miss=want.filter(w=>!seen[w]);
console.log('seen extras', Object.keys(seen).filter(k=>k.startsWith('any:')).join(', '));
console.log('missing', miss.join(', ')||'none'); console.log('bad', bad.join('; ')||'none'); console.log('errs', errs);
}`);
