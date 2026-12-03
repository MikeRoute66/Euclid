addEventListener('load',async()=>{
 const results=[];let failures=0;
 const check=(ok,text)=>{results.push((ok?'PASS ':'FAIL ')+text);if(!ok)failures++},pause=()=>new Promise(r=>setTimeout(r,0));
 function inspect(text){
  const svg=$('#canvas'),matrix=svg.getScreenCTM(),groups=[...svg.querySelectorAll('.point-label-group')],labels=groups.map(g=>{const r=g.querySelector('text').getBoundingClientRect(),p=state.points[g.dataset.label];return {name:g.dataset.label,x:r.left+r.width/2,y:r.top+r.height/2,px:matrix.a*p[0]+matrix.c*p[1]+matrix.e,py:matrix.b*p[0]+matrix.d*p[1]+matrix.f,box:g.getBoundingClientRect()}});
  let nearest=true,details=[];for(const p of labels)for(const q of labels)if(Math.hypot(p.px-q.px,p.py-q.py)>.001&&Math.hypot(p.px-p.x,p.py-p.y)>Math.hypot(p.px-q.x,p.py-q.y)+.001){nearest=false;details.push(p.name+' / '+q.name+' '+Math.hypot(p.px-p.x,p.py-p.y).toFixed(4)+' > '+Math.hypot(p.px-q.x,p.py-q.y).toFixed(4)+' (center offset '+(p.x-p.box.left-p.box.width/2).toFixed(4)+','+(p.y-p.box.top-p.box.height/2).toFixed(4)+')')};
  check(nearest,text+' each point is nearest to its own letter (coincident names refer to the same position)'+(details.length?': '+details.join('; '):''));
  check(svg.querySelectorAll('.label-leader').length===labels.length&&labels.every(p=>{const line=svg.querySelector('[data-label-leader="'+p.name+'"]');return line&&Number(line.getAttribute('x1'))===state.points[p.name][0]&&Number(line.getAttribute('y1'))===state.points[p.name][1]&&getComputedStyle(line).pointerEvents==='none'&&getComputedStyle(line).strokeDasharray!=='none'}),text+' every label has its own non-interactive dotted guide');
  const overlapping=labels.some((p,i)=>labels.slice(i+1).some(q=>p.box.left<q.box.right-1&&p.box.right>q.box.left+1&&p.box.top<q.box.bottom-1&&p.box.bottom>q.box.top+1));
  check(!overlapping,text+' letters remain readable without overlapping');
  return labels;
 }
 try{
  $('#continue-menu').click();Object.assign(settings,DEFAULT_SETTINGS,{soundEffects:false,skipConstruction:true});
  for(const large of [false,true]){settings.largeLabels=large;for(const lesson of LESSONS.filter(l=>!window.LABEL_TEST_STAGE||l.key===LABEL_TEST_STAGE)){saved={};load(EuclidBooks.position(lesson.key));window.BOOK3_TEST_PROGRESS='Labels '+lesson.key+(large?' large':'');inspect(lesson.key+(large?' large':''));await pause()}}settings.largeLabels=false;
  load(3);state=fresh();superposeTriangles();render();inspect('Coincident triangle vertices');
  settings.largeLabels=true;render();inspect('Large labels');settings.largeLabels=false;
  load(EuclidBooks.position('3.33'));for(const [i,view] of LESSONS[index].caseViews.entries()){state.caseView=i;render();inspect('Focused '+view.name)}
  const before=JSON.stringify(state),count=$('#canvas').querySelectorAll('.point-label-group').length;constructionLabelLayout($('#canvas'));check($('#canvas').querySelectorAll('.point-label-group').length===count,'Relabeling replaces old labels instead of duplicating them');check(JSON.stringify(state)===before,'Relabeling never changes construction records');
  check(PROOF_ENTRY_ERRORS.length===0,'No uncaught label-layout errors');
 }catch(error){check(false,error.message+'\n'+error.stack)}
 const n=document.createElement('pre');n.id='qa-result';n.textContent=results.join('\n')+'\n'+(failures?'CHECKS FAILED':'ALL CHECKS PASSED');document.body.append(n);
});
