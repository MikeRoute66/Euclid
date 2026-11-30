addEventListener('load',async()=>{
 const q=s=>document.querySelector(s),results=[];let failures=0;
 const check=(ok,text)=>{results.push((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
 const pause=ms=>new Promise(r=>setTimeout(r,ms||60));
 const arrow=key=>q('#tutorial-arrow').dataset.guideTarget===key&&getComputedStyle(q('#tutorial-arrow')).display!=='none';
 const output=()=>{const n=document.createElement('pre');n.id='qa-result';n.textContent=results.join('\n')+'\n'+(failures?'CHECKS FAILED':'ALL CHECKS PASSED');document.body.append(n)};
 try{
  if(sessionStorage.getItem('onboarding-reload-check')){
   sessionStorage.removeItem('onboarding-reload-check');q('#continue-menu').click();await pause();
   check(!q('#tutorial-dialog').open&&!q('#main-menu').open,'Reload remembers that Play has already been used');output();return;
  }
  settings.soundEffects=false;
  const before=JSON.stringify({index,state,saved,settings}),shelf=q('.shelf'),parent=shelf.parentElement;
  q('#continue-menu').click();await pause();
  check(q('#tutorial-dialog').open&&q('#tutorial-home').hidden&&q('#tutorial-title').textContent.includes('Mark a point'),'First Play starts the first tutorial exercise immediately');
  check(arrow('menu:definitions'),'The first flashing arrow points to the bottom Definitions menu');
  check(getComputedStyle(q('#tutorial-arrow')).pointerEvents==='none','The arrow never intercepts clicks');
  check(q('#tutorial-skip').getBoundingClientRect().height>=44,'Skip tutorial has a touch-sized button');
  q('#tutorial-toolbox [data-tab="definitions"]').click();await pause();check(arrow('tool:D1'),'Opening the correct menu moves the arrow to the required tool');
  q('#tools [data-reference="D2"]').click();await pause();check(arrow('menu:definitions'),'A wrong tool keeps guidance on the required menu');
  q('#tutorial-toolbox [data-tab="definitions"]').click();q('#tools [data-reference="D1"]').click();await pause();
  check(arrow('intersection'),'Selecting the point tool moves the arrow to the circle crossing');
  const circle=q('#tutorial-canvas [data-target="intersection"]').getBoundingClientRect(),tip=q('.tutorial-arrow-head').getAttribute('d').match(/^M ([\d.]+) ([\d.]+)/);
  check(tip&&Math.abs(Number(tip[1])-(circle.left+circle.width/2))<2&&Math.abs(Number(tip[2])-(circle.top+circle.height/2))<2,'The diagram arrow points at the actual screen coordinates of the intersection');
  q('#tutorial-canvas [data-target="intersection"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await pause(80);
  check(getComputedStyle(q('#tutorial-arrow')).display==='none','The arrow disappears during the success delay');
  await pause(500);check(q('#tutorial-title').textContent.includes('Equal adjacent angles')&&arrow('menu:definitions'),'The next lesson starts automatically with a new menu arrow');
  q('#tutorial-toolbox [data-tab="definitions"]').click();q('#tools [data-reference="D10"]').click();await pause();
  check(arrow('proof'),'Proof lessons point to the line that needs justification');
  q('#tutorial-catalog').click();q('[data-lesson="P3-0"]').click();await pause();
  check(arrow('menu:postulates'),'Construction lessons point to the correct tool category');
  q('#tutorial-toolbox [data-tab="postulates"]').click();q('#tools [data-reference="P3"]').click();await pause();check(arrow('point:O'),'A two-point construction first points to its center');
  q('#tutorial-canvas [data-target="point:O"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await pause();check(arrow('point:A'),'The arrow advances to the second construction point');
  q('#tutorial-canvas [data-target="point:A"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));q('#tutorial-skip').click();await pause(600);
  check(!q('#tutorial-dialog').open&&!q('#main-menu').open&&shelf.parentElement===parent,'Skip tutorial cancels advancement, restores the menus, and enters the game');
  check(JSON.stringify({index,state,saved,settings})===before,'Tutorial onboarding leaves the proposition, settings, and progress unchanged');
  openMainMenu();q('#continue-menu').click();await pause();check(!q('#tutorial-dialog').open&&!q('#main-menu').open,'Later Play clicks enter the game directly');
  openMainMenu();Tutorial.open(true);q('#tutorial-catalog').click();q('[data-lesson="D2.2-1"]').click();
  q('#tutorial-toolbox [data-tab="definitions"]').click();q('#tools [data-reference="D2.2"]').click();q('#tutorial-proof-line').click();await pause(600);
  check(!q('#tutorial-dialog').open&&!q('#main-menu').open,'Finishing the introductory tutorial enters the game automatically');
  openMainMenu();q('#tutorial-menu').click();await pause();check(q('#tutorial-dialog').open&&!q('#tutorial-home').hidden,'The Tutorial menu still opens the lesson catalog');
  q('[data-lesson="CN1-0"]').click();await pause();check(arrow('menu:notions'),'Common-notion lessons guide users to the Common notions menu');
  q('#tutorial-skip').click();await pause();check(PROOF_ENTRY_ERRORS.length===0,'No uncaught onboarding errors');
 }catch(error){check(false,error.message+'\n'+error.stack)}
 output();
});
