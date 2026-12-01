addEventListener('load',async()=>{
 const results=[];let failures=0;
 const check=(ok,text)=>{results.push((ok?'PASS ':'FAIL ')+text);if(!ok)failures++},pause=()=>new Promise(r=>setTimeout(r,0));
 try{
  $('#continue-menu').click();
  for(const key of ['1.47','2.4','2.5','2.8']){
   const position=EuclidBooks.position(key),lesson=LESSONS[position],angles=lesson.proofGuide.filter(s=>s.j==='I46'&&/ = right angle$/.test(s.s));
   Object.assign(settings,DEFAULT_SETTINGS,{soundEffects:false,skipConstruction:true,skipProof:true,skipJustifications:true});saved={};load(position);await pause();
   for(const step of angles){const line=state.lines.find(l=>l.s===step.s);check(line?.valid&&line.autoJustification==='I46',key+' review mode credits E1.46 for '+step.s)}
   if(key==='1.47')check(state.lines.find(l=>l.s==='angle ABF = angle EBC')?.autoJustification==='P4','Comparing two established right angles still displays P4');
   for(const step of angles)for(const automatic of [false,true]){
    Object.assign(settings,DEFAULT_SETTINGS,{soundEffects:false,skipConstruction:true,skipJustifications:automatic,learningMode:true});saved={};load(position);
    const offset=lesson.proofGuide.indexOf(step);state.lines.push(...lesson.proofGuide.slice(0,offset).filter(s=>s.j!=='Given').map(s=>({s:s.s,j:s.j})));render();
    $('#statement').value=step.s;$('#lineform').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    const index=state.lines.length-1;
    if(!automatic){selectReference(REFERENCES.propositions.find(r=>r[1]==='I46'));$('#lines').children[index].click()}
    check(state.lines[index].valid&&(automatic?state.lines[index].autoJustification:state.lines[index].j)==='I46',key+' '+(automatic?'automatic':'manual')+' proof uses E1.46 for '+step.s);
    check($('#lines').children[index].querySelector('small').textContent.includes('E1.46'),key+' displays the square construction as the justification');await pause();
   }
  }
  check(PROOF_ENTRY_ERRORS.length===0,'No uncaught square-angle proof errors');
 }catch(error){check(false,error.message+'\n'+error.stack)}
 const n=document.createElement('pre');n.id='qa-result';n.textContent=results.join('\n')+'\n'+(failures?'CHECKS FAILED':'ALL CHECKS PASSED');document.body.append(n);
});
