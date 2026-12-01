import {createVerifier} from '../supabase/functions/_shared/runtime.js';
const v=createVerifier(),events=v.fixture('1.47'),{state,lesson}=v.replay('1.47',events);
let failures=0;
const check=(ok,text)=>{console.log((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
check(lesson.givens.length===1&&lesson.givens[0]==='angle CAB is right','E1.47 gives the right angle CAB explicitly');
check(!lesson.proofGuide.some(l=>l.j==='P4'&&/^angle (CAB|BAC) = right angle$/.test(l.s)),'E1.47 does not ask for its given right angle again');
check(v.validate('1.47',events),'The shortened E1.47 proof completes through recorded tool actions');
state.lines=[{s:lesson.givens[0],j:'Given'}];const c=v.grade(state,lesson).context;
check(c.equal('\u2220BAC','RIGHT'),'A posted right-angle hypothesis supplies its value for later sums');
for(const s of ['angle BAC is right','angle CAB = right angle','right angle = angle BAC'])check(c.check(v.parse(s),'Given').ok,'Equivalent hypothesis accepted: '+s);
for(const s of ['2 angle CAB = right angle','angle ABC is right'])check(!c.check(v.parse(s),'Given').ok,'The hypothesis cannot be changed to: '+s);
state.lines=[];check(!v.grade(state,lesson).context.equal('\u2220CAB','RIGHT'),'The drawn angle supplies no premise before the hypothesis is posted');
const missing=v.replay('1.47',events);missing.state.lines=missing.state.lines.filter(l=>l.j!=='Given');check(!v.grade(missing.state,missing.lesson).complete,'E1.47 still requires its right-angle hypothesis');
if(Deno.args[0]){const old=await import(new URL(Deno.args[0],import.meta.url).href);check(v.validate('1.47',old.createVerifier().fixture('1.47')),'Previously recorded E1.47 proofs remain valid');}
if(failures)throw Error(failures+' right-angle hypothesis checks failed');
console.log('ALL CHECKS PASSED');
