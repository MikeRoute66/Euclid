import {createVerifier} from '../supabase/functions/_shared/runtime.js';
let failures=0;
const check=(ok,text)=>{console.log((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
function example(n){const v=createVerifier(),events=v.fixture('3.'+n),r=v.replay('3.'+n,events);v.grade(r.state,r.lesson);return {...r,v,events}}
function query(r,s,j){return r.v.grade(r.state,r.lesson).context.check(r.v.parse(s),j).ok}
{
 const r=example(17);check(!query(r,'2 EA = EG','D15'),'A radius definition cannot erase unequal coefficients');
 const noRadius=structuredClone(r.state);noRadius.lines=[];noRadius.topology.intersections=noRadius.topology.intersections.filter(i=>i.point!=='H');noRadius.topology.circles=noRadius.topology.circles.filter(s=>!s.endsWith(':H'));noRadius.lines=[{s:'ED = EH',j:'D15'}];r.v.grade(noRadius,r.lesson);check(!noRadius.lines[0].valid,'A named-circle radius requires the recorded intersection');
}
{
 const r=example(15);check(!query(r,'2 BC = LM','E3.14'),'Equal chord distances do not justify unequal multiples of the chords');
}
{
 const r=example(27);check(!query(r,'arc BC of circle C1 > arc BJ of circle C1','CN5'),'The copied-ray order in the impossible unequal-angle case is not a global fact');
 check(!query(r,'angle BGC > angle BGI','CN5'),'Renaming the copied ray with its construction endpoint cannot expose its private order');
 check(query(r,'If angle BGC > angle EHF then arc BC of circle C1 > arc BJ of circle C1','CN5'),'The same recorded arc order is available within its stated case');
}
{
 const r=example(28);r.state.lines.find(l=>l.s.startsWith('arc AGB')).s='minor arc BA of circle C1 = minor arc ED of circle C2';r.state.lines.find(l=>l.s.startsWith('arc ACB')).s='major arc BA of circle C1 = major arc ED of circle C2';
 check(r.v.grade(r.state,r.lesson).complete,'Two-letter, three-letter, and reversed arc names denote the same selected arcs');
 check(!query(r,'arc AB of circle C1 = major arc DE of circle C2','E3.26'),'Equal central angles cannot confuse major and minor arcs');
 check(!query(r,'minor arc ACB of circle C1 = minor arc DFE of circle C2','E3.28'),'An explicit minor label cannot contradict a three-point major arc');
}
{
 const r=example(31);check(query(r,'angle BAC = angle BDC','E3.27'),'Equal-arc inference also covers inscribed angles on a diameter');
}
{
 const r=example(17),stale=structuredClone(r.state);stale.facts=stale.facts.filter(f=>!f.startsWith('center:'));stale.lines=[{s:'ED = EH',j:'D15'},{s:'E is the center of circle C1',j:'Given',valid:true}];r.v.grade(stale,r.lesson);
 check(!stale.lines[0].valid,'A stale validity flag on a later center statement cannot supply an earlier premise');
}
{
 const r=example(29);check(!query(r,'2 angle BIC = angle EJF','E3.27'),'Equal-arc angle inference preserves magnitude coefficients');
}
{
 const r=example(27);check(!query(r,'2 angle BGC = angle EHF','Logic'),'An excluded angle inequality does not justify unequal multiples');
 check(query(r,'angle BGC = angle EHF','E3.26'),'The displayed source theorem also manually justifies its checked compound argument');
}
{
 const r=example(34);check(!query(r,'2 angle EBG = angle BAG','E3.32'),'Alternate-segment inference preserves magnitude coefficients');
}
{
 const r=example(37);check(!query(r,'2 DA*DC = DF^2','E3.36'),'The tangent-secant identity preserves product coefficients');
 const missing=structuredClone(r.state);missing.facts=missing.facts.filter(f=>!f.startsWith('center:'));missing.lines=[{s:'DF touches circle C1 at F',j:'E3.17'}];r.v.grade(missing,r.lesson);check(!missing.lines[0].valid,'Tangent construction evidence depends on its center evidence');
 const forged=structuredClone(r.state),i=forged.facts.findIndex(f=>f.startsWith('circleop:'));let record=JSON.parse(forged.facts[i].slice(9));record.claims[0]='DA = DB';forged.facts[i]='circleop:'+JSON.stringify(record);forged.lines=[{s:'DA = DB',j:'E3.17'}];r.v.grade(forged,r.lesson);check(!forged.lines[0].valid,'A circle-operation record cannot carry invented theorem claims');
 for(const [rule,inputs] of [['E3.25',['A','B','C']],['E3.30',['A','B','C']],['E3.33',['A','C','A','B','C']],['E3.34',['A','E','C','A','B','C']]]){
  const v=createVerifier(),events=[...r.events,{kind:'select',reference:rule},...inputs.map(name=>({kind:'point',name}))],{state,lesson}=v.replay('3.37',events),raw=state.facts.filter(f=>f.startsWith('circleop:')).at(-1),op=JSON.parse(raw.slice(9));
  check(op.rule===rule,rule+' is available as a reusable construction with a recorded contract');
  state.lines.push({s:op.claims[0],j:rule});v.grade(state,lesson);check(state.lines.at(-1).valid,rule+' supports its recorded result');
  const bad=structuredClone(state);bad.facts=bad.facts.filter(f=>f!==raw);bad.lines=[{s:op.claims[0],j:rule}];v.grade(bad,lesson);check(!bad.lines[0].valid,rule+' result is unavailable when its operation record is removed');
  if(rule==='E3.33'){
   const missingCircle=structuredClone(state);missingCircle.circles=missingCircle.circles.filter(c=>c.a!==op.outputs[0]||c.b!==op.inputs[0]);missingCircle.lines=[{s:op.claims[0],j:rule}];v.grade(missingCircle,lesson);
   check(!missingCircle.lines[0].valid,'The segment-construction contract requires its actual circle');
   const missingMember=structuredClone(state);missingMember.topology.circles=missingMember.topology.circles.filter(s=>s!==op.outputs[0]+':'+op.inputs[0]+':'+op.outputs[1]);missingMember.lines=[{s:op.claims[0],j:rule}];v.grade(missingMember,lesson);
   check(!missingMember.lines[0].valid,'The segment-construction contract requires its recorded witness membership');
  }
 }
}
{
 const r=example(30),events=[...r.events,{kind:'select',reference:'D1'},{kind:'mark',coordinate:[400,90]},{kind:'select',reference:'P1'},...['A','F','F','B'].map(name=>({kind:'point',name}))],{state,lesson}=r.v.replay('3.30',events);
 state.lines.push({s:'angle ACF = angle BCF',j:'P4'},{s:'AF = FB',j:'I4'},{s:'arc AF of circle C1 = arc FB of circle C1',j:'E3.28'},{s:'F bisects arc AQB of circle C1',j:'Logic'});r.v.grade(state,lesson);
 check(state.lines.at(-2).valid&&!state.lines.at(-1).valid,'Equal halves on the opposite side do not bisect the selected arc');
}
{
 const r=example(16);check(!query(r,'DP leaves circle C1 at A','Logic'),'A discharged crossing case cannot make an unrelated line exterior');
}
{
 const r=example(25),missing=structuredClone(r.state);missing.circles=[];missing.lines=[{s:'J is the center of circle C1',j:'E3.9'},{s:'Circle C1 has been completed',j:'Logic'}];r.v.grade(missing,r.lesson);
 check(!missing.lines.at(-1).valid,'A proved center alone cannot complete an undrawn circle');
}
for(let n=16;n<=37;n++){
 const r=example(n);
 for(const line of r.state.lines.filter(l=>l.j==='Logic'&&l.derivation?.name!=='Symbolic Euclidean deduction'))for(const dep of line.derivation?.dependencies||[]){
  if(typeof dep==='string'&&/^E3\./.test(dep)&&Number(dep.slice(3))<n)check(query(r,line.s,dep),'E3.'+n+' accepts displayed '+dep+' for its checked proof argument');
 }
}
for(const n of [16,23,24,26,28,31,33,34]){
 const r=example(n),sample=r.lesson.proofGuide.find(s=>!['eq','gt','right','perpendicular','collinear'].includes(r.v.parse(s.s)?.kind));
 if(!sample)continue;
 for(const reference of ['P1','D15','CN1','CN5','I16','I24','Logic']){let safe=true;try{r.v.grade(r.state,r.lesson).context.check(r.v.parse(sample.s),reference)}catch{safe=false}check(safe,'E3.'+n+' handles '+reference+' on special statements without a runtime error')}
}
if(failures)throw Error(failures+' final Book III rule checks failed');
console.log('ALL CHECKS PASSED');
