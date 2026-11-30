/* Visual arcs and curved angles. No display measurements enter proof checking. */
const BookThreeFinalVisual=(()=>{
 const unwrap=t=>{while(t?.kind==='conditional')t=t.body;return t};
 function entries(lesson){const result=[],seen=new Set();for(const step of lesson.proofGuide||[]){const t=unwrap(BookOneLogic.parse(step.s));if(!['curvedBound','curvedSegmentBound'].includes(t?.kind))continue;const id=BookThreeFinalLogic.key(t);if(seen.has(id))continue;seen.add(id);const [color,hex]=AngleVisual.colorAt(AngleVisual.catalog(lesson).length+result.length),text=step.s.replace(/^If .+? then /i,'').replace(/ (?:exceeds|is less than) every acute straight angle$/i,'').replace(/ is (?:greater|less) than a right angle$/i,'');result.push({id,color,hex,text,ast:t})}return result}
 function resolve(text,lesson){for(const entry of entries(lesson)){const pattern=new RegExp('(^|\\bthen\\s+)'+entry.color+'(?=\\s+(?:exceeds|is less than|is greater than))','gi');text=text.replace(pattern,(_,before)=>before+entry.text)}return text}
 function decorate(node,lesson){for(const entry of entries(lesson))for(const child of [...node.childNodes])if(child.nodeType===3){const source=child.textContent,at=source.toLowerCase().indexOf(entry.text.toLowerCase());if(at<0)continue;const span=document.createElement('span');span.className='curved-angle-reference';span.style.color=entry.hex;span.textContent=source.slice(at,at+entry.text.length);span.title=entry.color+' = '+entry.text;child.replaceWith(document.createTextNode(source.slice(0,at)),span,document.createTextNode(source.slice(at+entry.text.length)))}}
 function path(value,a){const circle=BookThreeCircles.circle(value,a.circle),name=a.name;if(!circle||![...name].every(n=>value.points[n]))return null;const start=value.points[name[0]],end=value.points[name.at(-1)],o=circle.plot.center,r=circle.plot.radius,theta=p=>Math.atan2(p[1]-o[1],p[0]-o[0]),tau=Math.PI*2,u=theta(start),v=theta(end),forward=(v-u+tau)%tau;let sweep,large;
  if(name.length===3){const through=(theta(value.points[name[1]])-u+tau)%tau;sweep=through<forward?1:0;large=(sweep?forward:tau-forward)>Math.PI?1:0}
  else{const minor=forward<=Math.PI;sweep=(a.part==='major'?!minor:minor)?1:0;large=a.part==='major'?1:0}
  return {d:'M '+start+' A '+r+' '+r+' 0 '+large+' '+sweep+' '+end,center:o};
 }
 function mount(svg,lesson,value){
  const wrap=svg.closest('.canvaswrap');wrap.querySelector('#case-focus')?.remove();
  if(lesson.caseViews?.length){const group=document.createElement('div');group.id='case-focus';group.setAttribute('role','group');group.setAttribute('aria-label','Focus a construction case');for(const [i,view] of [{name:'All diagrams'},...lesson.caseViews].entries()){const n=i-1,button=document.createElement('button');button.type='button';button.dataset.caseView=n;button.textContent=view.name;button.setAttribute('aria-pressed',String((Number.isInteger(value.caseView)?value.caseView:-1)===n));button.onclick=()=>{value.caseView=n;render();wrap.querySelector('[data-case-view="'+n+'"]')?.focus()};group.append(button)}wrap.append(group)}
  for(const entry of entries(lesson)){
   const t=entry.ast,circle=BookThreeCircles.circle(value,t.circle);if(!circle)continue;let shape;
   if(t.kind==='curvedSegmentBound'){const curve=path(value,{name:t.name,circle:t.circle});if(curve)shape=el('path',{d:curve.d+' Z'})}
   else if(value.points[t.at]){const a=value.points[t.at],o=circle.plot.center,r=circle.plot.radius,angle=Math.atan2(a[1]-o[1],a[0]-o[0]);
    if(t.part==='semicircle'){const opposite=[2*o[0]-a[0],2*o[1]-a[1]];shape=el('path',{d:'M '+a+' A '+r+' '+r+' 0 0 0 '+opposite+' Z'})}
    else{const end=[o[0]+r*Math.cos(angle-.6),o[1]+r*Math.sin(angle-.6)],v=[-Math.sin(angle),Math.cos(angle)],projection=(end[0]-a[0])*v[0]+(end[1]-a[1])*v[1],tip=[a[0]+v[0]*projection,a[1]+v[1]*projection];shape=el('path',{d:'M '+a+' L '+tip+' L '+end+' A '+r+' '+r+' 0 0 1 '+a+' Z'})}
   }
   if(shape){shape.setAttribute('class','curved-angle-sector');shape.setAttribute('data-curved-angle',entry.id);shape.setAttribute('fill',entry.hex);shape.setAttribute('stroke',entry.hex);const title=el('title',{});title.textContent=entry.color+' = '+entry.text;shape.append(title);svg.insertBefore(shape,svg.firstChild)}
  }
 }
 function highlight(svg,ast,value,lesson){const t=unwrap(ast);if(!t)return;
  const draw=(term,fill)=>{const curve=path(value,term);if(!curve)return;const shape=el('path',{d:curve.d+(fill?' Z':''),class:'proof-highlight proof-highlight-overlay named-arc-highlight',fill:fill?'#98d8af22':'none',stroke:'#98d8af',transform:'translate('+curve.center+') scale(1.1) translate('+curve.center.map(x=>-x)+')'});svg.append(shape)};
  if(t.kind==='arcRelation'){draw(t.left,false);draw(t.right,false)}
  if(['segmentRelation','segmentExclusion'].includes(t.kind)){draw(t.left,true);draw(t.right,true)}
  if(t.kind==='arcBisection')draw(t,false);
  if(t.kind==='segmentSize')draw(t,true);
  if(['curvedBound','curvedSegmentBound'].includes(t.kind))for(const entry of entries(lesson))if(entry.id===BookThreeFinalLogic.key(t)){const shape=[...svg.querySelectorAll('[data-curved-angle]')].find(node=>node.dataset.curvedAngle===entry.id);if(shape){shape.classList.add('proof-highlight');const o=BookThreeCircles.circle(value,t.circle).plot.center;shape.setAttribute('transform','translate('+o+') scale(1.1) translate('+o.map(x=>-x)+')')}}
 }
 return {entries,resolve,decorate,path,mount,highlight};
})();
