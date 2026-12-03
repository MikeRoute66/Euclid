import {createVerifier} from '../supabase/functions/_shared/runtime.js';
let failures=0;
const check=(ok,text)=>{console.log((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
const v=createVerifier(),source=v.fixture('3.1'),original=v.replay('3.1',source),before=original.state.lines.length-1;
const inserted=[...source,{kind:'statement',statement:'AB = AB',line:null,before},{kind:'select',reference:'CN1'},{kind:'justify',line:before,reference:'CN1'}];
const replay=v.replay('3.1',inserted);
check(replay.state.lines[before].s==='AB = AB'&&replay.state.lines.at(-1).s==='H is the center of circle C1','Ranked replay preserves insertion before the final conclusion');
check(v.validate('3.1',inserted),'The inserted proof line and final conclusion validate in their displayed order');
check(v.validate('3.1',[...inserted,{kind:'undo'},{kind:'undo'}]),'Undo restores the proof and conclusion before the insertion');
for(const invalid of [-1,.5,before+2,'0']){let rejected=false;try{v.replay('3.1',[...source,{kind:'statement',statement:'AB = AB',line:null,before:invalid}])}catch{rejected=true}check(rejected,'Invalid insertion position is rejected: '+invalid)}
const pending=v.replay('3.1',[...source,{kind:'statement',statement:'wrong',line:null,before}]);
check(!v.grade(pending.state,pending.lesson).complete,'An invalid statement before the conclusion cannot earn completion');
const circular=v.replay('3.1',[...source,{kind:'statement',statement:'HA = HB',line:null,before},{kind:'select',reference:'D15'},{kind:'justify',line:before,reference:'D15'}]);v.grade(circular.state,circular.lesson);
check(!circular.state.lines[before].valid,'An inserted line cannot use the center established only by the following conclusion');
if(Deno.args[0]){const old=await import(new URL(Deno.args[0],import.meta.url).href);for(const lesson of old.createVerifier().lessons)check(v.validate(lesson.key,old.createVerifier().fixture(lesson.key)),lesson.key+' previously recorded proofs without insertion metadata remain valid');}
if(failures)throw Error(failures+' conclusion replay checks failed');
console.log('ALL CHECKS PASSED');
