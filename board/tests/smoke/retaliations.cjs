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
S.posture='Deal'; play(card('shield'),2); run(); play(card('chinafab'),0); run(); play(card('uschips'),0); run();
console.log('retal queued', S.retal.map(x=>x.text).join(' / '), 'pacts', Object.keys(S.pacts).join(','), 'watch', watchItems().length);
const T=E['toast']; $('end').onclick(); run(); console.log('after year', S.year, 'retal', S.retal.length, 'last toast', E['toast'].textContent);
let errs=0;
console.log('errs',errs);
}`);
