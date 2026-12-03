// Supply unusual statement wording only after the ordinary checker proves it.
// Record ordinary statement events so ranked replay uses the same proof rules.
const AutomaticStatements=(()=>{
 const ordinaryKinds=new Set(['eq','gt','right','shape','congruence','parallel','perpendicular','collinear','intersection','sameSide','inside','pointEqual']);
 const suppressed=new WeakMap(),endings=new WeakMap();let queued=false;
 const signature=value=>JSON.stringify([constructionGeometry(value),value.lines.map(l=>[l.s,l.j]),settings.skipProof,settings.skipJustifications]);
 const special=step=>{let ast=BookOneLogic.parse(step.s);while(ast?.kind==='conditional')ast=ast.body;return step.j!=='Given'&&!!ast&&!ordinaryKinds.has(ast.kind)};
 const statementKey=s=>{const ast=BookOneLogic.parse(s);return ast?BookThreeLogic.key(ast):null};
 function conclusionKey(lesson){const step=(lesson.proofGuide||lesson.hintSteps||[]).at(-1);if(!step)return null;const cached=endings.get(lesson);if(cached?.text===step.s)return cached.key;const key=special(step)?statementKey(step.s):null;endings.set(lesson,{text:step.s,key});return key}
 function isConclusion(s,lesson){const key=conclusionKey(lesson);return key!==null&&statementKey(s)===key}
 function conclusionIndex(value,lesson){if(!conclusionKey(lesson))return -1;return value.lines.findLastIndex(line=>isConclusion(line.s,lesson))}
 function insertionIndex(value,lesson,s){const end=conclusionIndex(value,lesson);return end<0?value.lines.length:end}
 function insert(value,line,lesson){const at=insertionIndex(value,lesson,line.s);value.lines.splice(at,0,line);return at}
 function label(at,value=state,lesson=LESSONS[index]){return at===conclusionIndex(value,lesson)?'the conclusion':'line '+(at+1)}
 function normalize(value,lesson){const at=conclusionIndex(value,lesson);if(at<0||at===value.lines.length-1)return;const edited=value===state&&editingLine!==null?value.lines[editingLine]:null;value.lines.push(value.lines.splice(at,1)[0]);if(edited)editingLine=value.lines.indexOf(edited)}
 function suppress(value){suppressed.set(value,signature(value))}
 function schedule(){
  if(queued||buildingPractice)return;
  queued=true;
  queueMicrotask(()=>{
   queued=false;
   if(buildingPractice||settings.skipProof||editingLine!==null||typeof Tutorial!=='undefined'&&Tutorial.usingMenus())return;
   const lesson=LESSONS[index],steps=(lesson.proofGuide||[]).filter(special);
   if(!steps.length||suppressed.get(state)===signature(state)||!constructionProgress(state,lesson).complete)return;
   const context=BookOneLogic.context(structuredClone(state),lesson);
   const end=conclusionIndex(state,lesson);
   for(const line of end<0?state.lines:state.lines.slice(0,end)){const ast=BookOneLogic.parse(line.s);if(line.valid&&ast)context.accept(ast,line.j||line.autoJustification)}
   for(const step of steps){
    const ast=BookOneLogic.parse(step.s);
    if(state.lines.some(line=>context.key(BookOneLogic.parse(line.s))===context.key(ast))||!context.check(ast,step.j).ok)continue;
    snapshot();const statement=readableStatement(step.s);
    const length=state.lines.length,at=insert(state,{s:statement,j:null},lesson);
    if(typeof Ranked!=='undefined')Ranked.record({kind:'statement',statement,line:null,...(at<length?{before:at}:{})});
    render();break;
   }
  });
 }
 return {schedule,suppress,special,isConclusion,conclusionIndex,insertionIndex,insert,label,normalize};
})();
