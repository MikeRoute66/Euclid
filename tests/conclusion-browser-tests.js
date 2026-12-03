addEventListener('load',async()=>{
 const results=[];let failures=0;
 const check=(ok,text)=>{results.push((ok?'PASS ':'FAIL ')+text);if(!ok)failures++},pause=()=>new Promise(r=>setTimeout(r,0));
 const footer=()=>document.querySelector('#lines .proof-conclusion');
 const ordered=()=>{const at=AutomaticStatements.conclusionIndex(state,LESSONS[index]);return at===state.lines.length-1&&footer()===$('#lines').lastElementChild&&!footer().querySelector('.num').textContent};
 const open=(key,extra={})=>{Object.assign(settings,DEFAULT_SETTINGS,{soundEffects:false,skipConstruction:true,...extra});saved={};load(EuclidBooks.position(key))};
 try{
  $('#continue-menu').click();open('3.17');await pause();await pause();
  check(ordered(),'An early automatic conclusion is unnumbered and remains the last row');
  check([...$('#lines').children].filter(r=>!r.classList.contains('proof-conclusion')).every((r,i)=>r.querySelector('.num').textContent===String(i+1).padStart(2,'0')),'Intermediate automatic statements keep consecutive numbers');
  const conclusion=state.lines.at(-1),events=[],record=Ranked.record;Ranked.record=e=>events.push(e);
  $('#statement').value='AB = AB';$('#lineform').requestSubmit();Ranked.record=record;
  const at=state.lines.indexOf(conclusion)-1;
  check(state.lines[at].s==='AB = AB'&&ordered(),'Manual statements insert before the automatic conclusion');
  check(events[0]?.before===at&&events[0]?.line===null,'Ranked actions record the actual insertion position');
  beginEdit(at);$('#statement').value='BC = BC';$('#lineform').requestSubmit();check(state.lines[at].s==='BC = BC'&&ordered(),'Editing an inserted statement preserves the conclusion position');
  deleteProofLine(at);check(ordered(),'Deleting a statement leaves the conclusion at the bottom');$('#undo').click();check(ordered()&&state.lines[at].s==='BC = BC','Undo restores a statement above the conclusion');
  open('3.1',{learningMode:true});const lesson=LESSONS[index],last=lesson.proofGuide.at(-1);
  state.lines.push(...lesson.proofGuide.slice(0,-1).map(s=>({s:s.s,j:s.j})));render();await pause();await pause();
  check(ordered(),'The final conclusion is displayed separately from its numbered premises');
  check(state.lines.some((l,i)=>l.s==='The center of circle C1 lies on DE'&&$('#lines').children[i].querySelector('.num').textContent),'An unusual intermediate statement remains numbered');
  check(nextHint().includes('Justify the conclusion:')&&nextHint().includes('Click the conclusion')&&!/Justify line/.test(nextHint()),'Learning guidance names the conclusion without inventing a line number');
  beginEdit(state.lines.length-1);check($('#lineform label').textContent==='Editing the conclusion','Editing labels also use the unnumbered conclusion name');$('#cancel-edit').click();
  $('#learning-guidance').click();check(state.completed&&ordered(),'Learning mode justifies the conclusion and completes the proof');
  $('#statement').value='not a proof statement';$('#lineform').requestSubmit();check(ordered()&&!state.completed&&nextHint().includes('line '+(state.lines.length-1)),'An invalid extra statement appears before the conclusion and receives the correct numbered guidance');
  deleteProofLine(state.lines.length-2);check(state.completed&&ordered(),'Removing an erroneous extra statement restores the completed proof');
  const end=state.lines.pop();state.lines.splice(2,0,end);render();check(state.completed&&ordered(),'Legacy proofs migrate a misplaced conclusion below all statements');
  restoreSave(saveDocument());check(state.completed&&ordered(),'Save restoration preserves the unnumbered conclusion footer');
  await pause();const originalContext=BookOneLogic.context;let accepted=0,acceptedConclusion=false;
  BookOneLogic.context=(...args)=>{const c=originalContext(...args),accept=c.accept;c.accept=(ast,ref)=>{accepted++;if(c.key(ast)===c.key(BookOneLogic.parse(last.s)))acceptedConclusion=true;return accept(ast,ref)};return c};
  try{AutomaticStatements.schedule();await pause()}finally{BookOneLogic.context=originalContext}
  check(accepted>0&&!acceptedConclusion,'Automatic insertions cannot use the later conclusion as a premise');
  open('3.17',{learningMode:true});await pause();
  let actions=0;while(!state.completed&&actions++<100){$('#learning-guidance').click();await pause();if(footer())check(ordered(),'Guided step '+actions+' keeps the conclusion below all added statements')}
  check(state.completed,'Learning mode completes a lesson whose conclusion appears before its other proof steps');
  for(let mask=0;mask<8;mask++){
   open('3.1',{skipConstruction:!!(mask&1),skipProof:!!(mask&2),skipJustifications:!!(mask&4),learningMode:true});
   actions=0;while(!state.completed&&actions++<140){$('#learning-guidance').click();await pause()}
   check(state.completed&&ordered(),'The unnumbered conclusion works in practice mode '+mask);
  }
  for(const source of BOOK_THREE_LESSONS){
   open(source.key,{skipProof:true,skipJustifications:true});
   const automatic=AutomaticStatements.special(source.proofGuide.at(-1));
   check(state.completed&&(automatic?ordered():!footer()),source.key+' review mode keeps its final conclusion in the proper format');
   check([...$('#lines').children].filter(r=>!r.classList.contains('proof-conclusion')).every((r,i)=>r.querySelector('.num').textContent===String(i+1).padStart(2,'0')),source.key+' intermediate statements retain consecutive numbers');await pause();
  }
  check(PROOF_ENTRY_ERRORS.length===0,'No uncaught conclusion-layout errors');
 }catch(error){check(false,error.message+'\n'+error.stack)}
 const output=document.createElement('pre');output.id='qa-result';output.textContent=results.join('\n')+'\n'+(failures?'CHECKS FAILED':'ALL CHECKS PASSED');document.body.append(output);
});
