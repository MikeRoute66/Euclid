import {createVerifier} from '../supabase/functions/_shared/runtime.js';
let failures=0;
const check=(ok,text)=>{console.log((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
for(const [key,angles] of [['1.47',['BAG','CAI']],['2.4',['CBJ','IEK']],['2.5',['DCF']],['2.8',['BAG']]]){
 const v=createVerifier(),r=v.replay(key,v.fixture(key));r.state.lines=[];const c=v.grade(r.state,r.lesson).context;
 for(const angle of angles){
  check(r.lesson.proofGuide.some(s=>s.s==='angle '+angle+' = right angle'&&s.j==='I46'),key+' teaches the square-construction source for '+angle);
  for(const s of ['angle '+angle+' is right','angle '+angle+' = right angle','right angle = angle '+[...angle].reverse().join('')])check(c.check(v.parse(s),'I46').ok,key+' accepts E1.46 for '+s);
  check(c.preferredReferences(v.parse('angle '+angle+' is right'))[0]==='I46',key+' prefers the construction source for automatic justification');
  check(!c.check(v.parse('2 angle '+angle+' = right angle'),'I46').ok,key+' preserves coefficients when using square properties');
 }
 const removed=structuredClone(r.state);removed.facts=removed.facts.filter(f=>!f.startsWith('book:')||JSON.parse(f.slice(5)).operation!=='square');
 check(!v.grade(removed,r.lesson).context.check(v.parse('angle '+angles[0]+' is right'),'I46').ok,key+' requires the actual square-construction record');
}
{
 const v=createVerifier(),r=v.replay('1.47',v.fixture('1.47'));r.state.lines=[];const c=v.grade(r.state,r.lesson).context;
 check(!c.check(v.parse('angle CAB is right'),'I46').ok,'The original right-angle hypothesis is not invented from the squares');
 check(c.check(v.parse('angle ABF = angle EBC'),'P4').ok,'P4 still compares two established right angles');
}
{
 const v=createVerifier(),events=[...v.fixture('3.1'),{kind:'select',reference:'P1'},...['A','C','B','C'].map(name=>({kind:'point',name})),{kind:'select',reference:'E2.14'},...['A','B','C','A','B'].map(name=>({kind:'point',name}))],r=v.replay('3.1',events),raw=r.state.facts.find(f=>f.startsWith('book:')&&JSON.parse(f.slice(5)).operation==='equalAreaSquare'),record=JSON.parse(raw.slice(5)),polygon=record.claims[0].slice(0,4);
 r.state.lines=[];check(v.grade(r.state,r.lesson).context.check(v.parse('angle '+polygon.slice(0,3)+' is right'),'E2.14').ok,'A square constructed with E2.14 credits E2.14 for its right angles');
}
if(Deno.args[0]){const old=await import(new URL(Deno.args[0],import.meta.url).href);for(const key of ['1.47','2.4','2.5','2.8'])check(createVerifier().validate(key,old.createVerifier().fixture(key)),key+' previously recorded proofs remain valid');}
if(failures)throw Error(failures+' square-angle source checks failed');
console.log('ALL CHECKS PASSED');
