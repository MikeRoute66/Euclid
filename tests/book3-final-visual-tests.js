addEventListener('load',()=>{
 const results=[];let failures=0;
 const check=(ok,text)=>{results.push((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
 const open=n=>{Object.assign(settings,DEFAULT_SETTINGS,{skipConstruction:true,skipProof:true,skipJustifications:true,soundEffects:false});saved={};load(EuclidBooks.position('3.'+n));return LESSONS[index]};
 try{
  $('#continue-menu').click();
  check(capitalizeGeometryLabels('ab is a diameter of circle C1',['A','B'])==='AB is a diameter of circle C1','Geometry normalization preserves articles before circle nouns');
  check(capitalizeGeometryLabels('a is the center of circle C1',['A'])==='A is the center of circle C1','Geometry normalization still capitalizes point A');
  for(const n of [25,33,35,36,37]){
   const lesson=open(n),before=JSON.stringify(state.topology);picks=['A'];
   for(let i=0;i<lesson.caseViews.length;i++){
    document.querySelector('[data-case-view="'+i+'"]').click();
    check(state.caseView===i&&picks.join('')==='A','E3.'+n+' case '+i+' preserves tool input');
    check($('#canvas').getAttribute('viewBox').split(/[ ,]/).map(Number).every(Number.isFinite),'E3.'+n+' case '+i+' has a finite viewport');
   }
   check(JSON.stringify(state.topology)===before,'E3.'+n+' focusing a diagram preserves construction records');picks=[];
  }
  for(const [n,kind] of [[28,'arcRelation'],[24,'segmentRelation'],[16,'curvedBound'],[31,'curvedSegmentBound']]){
   const lesson=open(n),step=lesson.proofGuide.find(s=>BookOneLogic.parse(s.s)?.kind===kind),row=[...$('#lines').children].find(r=>r.querySelector('strong').textContent===ProofScopes.display(step.s,lesson));
   const before=JSON.stringify(state);row.dispatchEvent(new MouseEvent('mouseenter'));
   const shapes=[...$('#canvas').querySelectorAll('.proof-highlight')];
   check(shapes.length>0&&shapes.some(s=>s.getAttribute('transform')?.includes('scale(1.1)')),'E3.'+n+' '+kind+' highlights with 10% enlargement');
   row.dispatchEvent(new MouseEvent('mouseleave'));
   check(!$('#canvas').querySelector('.proof-highlight')&&JSON.stringify(state)===before,'E3.'+n+' hover clears without altering proof or construction');
   for(const entry of BookThreeFinalVisual.entries(lesson)){
    const text=step.s.replace(entry.text,entry.color);
    if(text!==step.s)check(BookOneLogic.parse(AngleVisual.resolve(text,lesson))?.kind===kind,'E3.'+n+' curved angle accepts its color alias');
   }
  }
  const lesson=open(37);
  for(const [rule,mode,inputs] of [['E3.25','completeCircle',['A','B','C']],['E3.30','arcBisector',['A','B','C']],['E3.33','segmentCircle',['A','C','A','B','C']],['E3.34','cutSegment',['A','E','C','A','B','C']]]){
   BookThreeFinalGeometry.construct(state,lesson,rule,mode,inputs);render();
   const restored=validateSave(saveDocument()).progress[index];
   check(BookThreeFinalGeometry.records(restored,lesson).some(r=>r.rule===rule),rule+' construction contract survives save validation');
  }
  open(17);render();
  const restored=validateSave(saveDocument()).progress[index];
  check(restored.circles.some(c=>c.name==='C2')&&BookThreeCircles.circle(restored,'C2'),'Save validation preserves the named auxiliary circle');
  for(const n of [17,25,33]){
   Object.assign(settings,DEFAULT_SETTINGS,{soundEffects:false});saved={};load(EuclidBooks.position('3.'+n));
   const source=LESSONS[index];Object.assign(state,suppliedConstruction(index));state.lines.push(...source.proofGuide.map(step=>({s:step.s,j:step.j})));render();
   restoreSave(saveDocument());
   check(state.completed&&state.lines.every(line=>line.valid),'E3.'+n+' complete proof and named circles survive a normal-mode save round trip');
  }
  check(PROOF_ENTRY_ERRORS.length===0,'No uncaught final Book III visual errors');
 }catch(error){check(false,error.stack||String(error))}
 const node=document.createElement('pre');node.id='qa-result';node.textContent=results.join('\n')+'\n'+(failures?'CHECKS FAILED':'ALL CHECKS PASSED');document.body.append(node);
});
