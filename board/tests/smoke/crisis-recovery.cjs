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
// v4.1: every country has a crisis profile, and recovery follows a crisis. India in the Energy race with no plan
// must hit an energy crisis; the year after, the plan shows recovery and the weak-spot line names energy.
let errs=0, bad=[], recov=0, weak=0, crises=0, press=0;
if (!SG.opts || !SG.opts.profiles || !SG.opts.recovery) bad.push('rules not on');
for (const c of Object.keys(TREND)) if (!SIM.CRISIS_PROFILE[c] || !SIM.CRISES[SIM.CRISIS_PROFILE[c].weak]) bad.push('profile '+c);
pick='India'; pickS='race'; $('tSkip').onclick(); run();
for (let y=0; y<12 && !S.over; y++){
 try{ const h=planHTML(); if (/Recovery: emergency power build-out this year/.test(h)) recov++; if (/India's weak spot: energy/.test(h)) weak++; if (/rises 20 points more each year. Put 50% of your budget on Energy security each year to cancel it; less cancels part \\(now \\+\\d+%\\)/.test(h)) press++; }catch(e){errs++; console.log('plan err',e.stack.split('\\n').slice(0,3).join(' | '))}
 S.plan.spend=[0,0,0,0,0,0]; S.plan.borrow=0; S.posture='Build'; S.left=0;
 [...S.hand].forEach((id)=>{ const cd=card(id); play(cd,0); run(); });
 try{ $('end').onclick(); run(); }catch(e){errs++; console.log('end err',e.stack.split('\\n').slice(0,3).join(' | '))}
 crises+=(SG.hist[P].at(-1).crises||[]).length;
}
if (!crises) bad.push('no crisis'); if (!recov) bad.push('no recovery shown'); if (!weak) bad.push('no weak-spot line'); if (!press) bad.push('no pressure line'); if (!SIM.newGame({scenario:'calm',seats:{}}).opts || SIM.newGame({scenario:'calm',seats:{},rules:RULES41}).opts.pressure!==true) bad.push('pressure rule off');
console.log('crises',crises,'recovery shown',recov,'weak line',weak,'pressure line',press); console.log('bad '+(bad.length?bad.join(', '):'none')); console.log('errs '+errs);
}`);
