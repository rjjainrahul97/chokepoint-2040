const fs=require('fs'); const code=fs.readFileSync(process.env.BOARD_JS,'utf8');
const mk=()=>{const e={innerHTML:'',textContent:'',style:{},dataset:{},hidden:false,disabled:false,className:'',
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
console.log('boot year', S.year, 'P', P, 'intents', S.intents.map(i=>i.who).join(','), 'warn', JSON.stringify(S.warn), 'hand', S.hand.join(','));
let errs=0, bad=[];
for (const c of Object.keys(TREND)) { for (let g=0; g<2; g++) {
 pick=c; $('tSkip').onclick(); run();
 if (P!==c || S.year!==2027) bad.push('start '+c+' '+S.year);
 const yrs=[];
 for (let y=0; y<12 && !S.over; y++){
  if (S.intents.some(i=>i.who===P)) bad.push('intent self '+c);
  for (const id of S.hand){ const cd=card(id); if ((cd.kind==='bt' && BTS[id.slice(3)] && BTS[id.slice(3)].own===P)) bad.push('own bt '+c+' '+id); }
  S.posture=['Build','Deal','Defend'][(y+g)%3]; const rc=reach(); if(!rc.includes(REG[P])) bad.push('reach '+c);
  const h=[...S.hand];
  h.forEach((id,i)=>{ try{ const cd=card(id); play(cd, (y+i+g)%cd.o.length); run(); }catch(e){errs++; console.log('play err',c,id,e.message)} });
  yrs.push(S.year);
  try{ $('end').onclick(); run(); }catch(e){errs++; console.log('end err',c,e.message)}
 }
 const sh=SHEETS.rivals(); if(!sh.includes(P+' (you)')) bad.push('rivals label '+c);
 console.log(c,'g'+g,'years',yrs.join(' '),'over',S.over,'par',S.par.toFixed(1),'rank',rankOf(P)+1, RIVALS().map(([n,v])=>n+':'+v.toFixed(1)).join(' '));
}}
for (const id of DECK){ try{ zoom(id,true); run(); }catch(e){errs++;console.log('zoom err',id,e.message)} }
for (const k of Object.keys(SHEETS)) { try{ SHEETS[k](); }catch(e){errs++;console.log('sheet err',k,e.message)} }
const d=SHEETS.deck(); console.log('deck', DECK.length, 'deck sheet buttons', (d.match(/data-z=/g)||[]).length, 'agenda', (d.match(/hidden agenda/g)||[]).length);
console.log('bad', [...new Set(bad)].join('; ')||'none');
console.log('errs',errs);
}`);
