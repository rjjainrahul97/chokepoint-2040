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
console.log('deck', DECK.length, DECK.map(id=>card(id).t).join(' | '));
let errs=0;
for (let g=0; g<3; g++){
 for (let y=0; y<6 && !S.over; y++){
  const h=[...S.hand]; 
  h.forEach((id,i)=>{ const c=card(id); play(c, (y+i+g)%c.o.length); run(); });
  document.querySelectorAll; S.posture=['Build','Deal','Defend'][y%3];
  $('end').onclick(); run();
  console.log(S.over?'OVER':S.year, 'hand', S.hand.join(','), 'bud', S.bud.toFixed(1), 'par', S.par.toFixed(1), 'inf', S.inf, 'rules', S.rules.join(''), 'pacts', Object.keys(S.pacts).join(','));
 }
 $('end').onclick(); run();
}
for (const id of DECK){ try{ zoom(id,true); run(); }catch(e){errs++;console.log('zoom err',id,e.message)} }
const d=SHEETS.deck(); console.log('deck sheet buttons', (d.match(/data-z=/g)||[]).length, 'agenda', (d.match(/hidden agenda/g)||[]).length);
console.log('errs',errs);
}`);
