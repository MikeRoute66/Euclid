/* Joint placement keeps every visible point nearest to one of its own names.
 * Coincident vertices are aliases at the same displayed position. */
function placeConstructionLabels(points,bounds,score){
 const overlap=(a,b,gap=3)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
 const square=(x,y)=>x*x+y*y;
 function compatible(a,b,i,j,spaced){
  if(spaced&&overlap(a,b))return false;
  const p=points[i],q=points[j],apart=square(p.x-q.x,p.y-q.y);if(apart<1e-8)return true;
  const margin=Math.min(.08,Math.sqrt(apart)*.1);
  return square(p.x-b.cx,p.y-b.cy)>a.radius2+2*a.radius*margin+margin*margin&&square(q.x-a.cx,q.y-a.cy)>b.radius2+2*b.radius*margin+margin*margin;
 }
 function domains(radii,angles,compact=false){return points.map(p=>{
  const result=[],seen=new Set();
  const add=(cx,cy,cost=0)=>{const x=Math.max(3,Math.min(bounds.w-p.w-3,cx-p.w/2)),y=Math.max(3,Math.min(bounds.h-p.h-3,cy-p.h/2)),box={x,y,w:p.w,h:p.h,cx:x+p.w/2,cy:y+p.h/2};
   const key=x.toFixed(3)+':'+y.toFixed(3);if(seen.has(key))return;seen.add(key);box.radius2=square(box.cx-p.x,box.cy-p.y);box.radius=Math.sqrt(box.radius2);box.cost=box.radius*.65+cost+score(box,p);result.push(box)};
  for(const radius of radii)for(let n=0;n<angles;n++){const angle=-Math.PI/4+n*Math.PI*2/angles;add(p.x+Math.cos(angle)*radius,p.y+Math.sin(angle)*radius,n*.003)}
  if(compact)add(p.x,p.y,100000);
  return result.sort((a,b)=>a.cost-b.cost);
 })}
 function solve(initial,spaced,budget){
  let visited=0;const chosen=Array(points.length).fill(null);
  function search(remaining){
   if(!remaining.length)return chosen.slice();
   let next=remaining[0];for(const item of remaining)if(item.options.length<next.options.length)next=item;
   if(!next.options.length)return null;
   const options=spaced?next.options:next.options.slice().sort((a,b)=>{const penalty=c=>chosen.reduce((n,d)=>n+(d&&overlap(c,d)?10000:0),0);return a.cost+penalty(a)-b.cost-penalty(b)});
   for(const candidate of options){
    if(++visited>budget)return null;
    const filtered=[];let possible=true;
    for(const item of remaining){if(item===next)continue;const options=item.options.filter(c=>compatible(candidate,c,next.index,item.index,spaced));if(!options.length){possible=false;break}filtered.push({index:item.index,options})}
    if(!possible)continue;chosen[next.index]=candidate;const result=search(filtered);if(result)return result;chosen[next.index]=null;
   }
   return null;
  }
  return search(initial.map((options,index)=>({index,options})));
 }
 const nearby=domains([25,34,50,70],16),first=solve(nearby,true,600);if(first)return {boxes:first,crowded:false};
 const expanded=domains([18,21,25,29,34,42,50,64,82,104,132,168],32),second=solve(expanded,true,1600);if(second)return {boxes:second,crowded:false};
 const compact=solve(domains([18,25,34,50,70],24,true),false,600);
 return {boxes:compact||points.map(p=>({x:p.x-p.w/2,y:p.y-p.h/2,w:p.w,h:p.h,cx:p.x,cy:p.y})),crowded:true};
}

/* Place labels in screen space, then map their positions back into the SVG. */
function constructionLabelLayout(svg,value=state){
 const matrix=svg.getScreenCTM(),rect=svg.getBoundingClientRect();if(!matrix||!rect.width||!rect.height)return;
 svg.querySelectorAll('.point-label-group,.point-hit,.label-leaders').forEach(n=>n.remove());
 const scale=Math.hypot(matrix.a,matrix.b),inverse=matrix.inverse(),project=p=>({x:matrix.a*p[0]+matrix.c*p[1]+matrix.e-rect.left,y:matrix.b*p[0]+matrix.d*p[1]+matrix.f-rect.top});
 const points=Object.entries(value.points).map(([name,p])=>({name,...project(p)})).filter(p=>p.x>=-6&&p.x<=rect.width+6&&p.y>=-6&&p.y<=rect.height+6);
 const segments=[...value.edges.map(e=>[project(value.points[e[0]]),project(value.points[e[1]])]),...value.rays.map(e=>{let a=value.points[e[0]],b=value.points[e[1]];return [project(a),project([a[0]+4*(b[0]-a[0]),a[1]+4*(b[1]-a[1])])]})];
 const circles=value.circles.map(c=>({...project(value.points[c.a]),r:distance(value.points[c.a],value.points[c.b])*scale}));if(typeof BookThreeCircles!=='undefined')for(const c of BookThreeCircles.objects(value))circles.push({...project(c.plot.center),r:c.plot.radius*scale});
 const overlaps=(a,b,gap=0)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
 const obstacles=[svg.closest('.canvaswrap')?.querySelector('#instruction'),svg.closest('.canvaswrap')?.querySelector('.angle-key'),svg.closest('.canvaswrap')?.querySelector('#case-focus'),...svg.querySelectorAll('.circle-name')].filter(Boolean).map(n=>n.getBoundingClientRect()).map(r=>({x:r.left-rect.left,y:r.top-rect.top,w:r.width,h:r.height}));
 function crosses(box,a,b){let low=0,high=1;for(let [origin,delta,min,max] of [[a.x,b.x-a.x,box.x-3,box.x+box.w+3],[a.y,b.y-a.y,box.y-3,box.y+box.h+3]]){if(Math.abs(delta)<1e-9){if(origin<min||origin>max)return false}else{let x=(min-origin)/delta,y=(max-origin)/delta;low=Math.max(low,Math.min(x,y));high=Math.min(high,Math.max(x,y));if(low>high)return false}}return true}
 const labels=[];
 for(let p of points){
  const text=el('text',{'data-label':p.name,'text-anchor':'middle',class:'point-label'});text.textContent=p.name;text.style.fontSize=((settings.largeLabels?21:17)/scale)+'px';svg.append(text);
  p.w=Math.max(10,text.getComputedTextLength()*scale)+10;p.h=settings.largeLabels?28:24;
  labels.push({text,ink:text.getBBox()});
 }
 const layout=placeConstructionLabels(points,{w:rect.width,h:rect.height},box=>{
  let cost=0;for(const p of points)if(overlaps(box,{x:p.x-8,y:p.y-8,w:16,h:16},2))cost+=3000;
  for(const other of obstacles)if(overlaps(box,other,4))cost+=10000;
  for(const [a,b] of segments)if(crosses(box,a,b))cost+=140;
  for(const c of circles){const dx=Math.max(box.x-c.x,0,c.x-box.x-box.w),dy=Math.max(box.y-c.y,0,c.y-box.y-box.h),near=Math.hypot(dx,dy),far=Math.max(...[[box.x,box.y],[box.x+box.w,box.y],[box.x,box.y+box.h],[box.x+box.w,box.y+box.h]].map(([x,y])=>Math.hypot(c.x-x,c.y-y)));if(c.r>=near-3&&c.r<=far+3)cost+=140}
  return cost;
 });
 svg.dataset.labelLayout=layout.crowded?'compact':'spaced';
 const leaders=el('g',{class:'label-leaders','aria-hidden':'true'});svg.insertBefore(leaders,svg.querySelector('.point,.tutorial-point'));
 for(let i=0;i<points.length;i++){
  const p=points[i],box=layout.boxes[i],{text,ink}=labels[i];
  const toSvg=(x,y)=>{let q=svg.createSVGPoint();q.x=x+rect.left;q.y=y+rect.top;return q.matrixTransform(inverse)},center=toSvg(box.x+box.w/2,box.y+box.h/2),corner=toSvg(box.x,box.y);
  const group=el('g',{'data-label':p.name,class:'point-label-group'}),background=el('rect',{x:corner.x,y:corner.y,width:box.w/scale,height:box.h/scale,rx:3/scale,class:'label-background'});
  const anchor=toSvg(Math.max(box.x,Math.min(box.x+box.w,p.x)),Math.max(box.y,Math.min(box.y+box.h,p.y))),vertex=value.points[p.name];leaders.append(el('line',{x1:vertex[0],y1:vertex[1],x2:anchor.x,y2:anchor.y,class:'label-leader','data-label-leader':p.name}));
  text.setAttribute('x',center.x-ink.x-ink.width/2);text.setAttribute('y',center.y-ink.y-ink.height/2);text.style.strokeWidth=(3/scale)+'px';group.append(background,text);svg.append(group);
 }
 // Transparent targets retain a constant physical size as the viewBox changes.
 for(let [name,p] of Object.entries(value.points)){let hit=el('circle',{cx:p[0],cy:p[1],r:16/scale,class:'point-hit','data-point':name});svg.insertBefore(hit,svg.querySelector('.point-label-group'))}
}

let labelResizeFrame;
window.addEventListener('resize',()=>{cancelAnimationFrame(labelResizeFrame);labelResizeFrame=requestAnimationFrame(()=>{const svg=document.querySelector('#canvas');if(!svg||typeof state==='undefined'||!state)return;svg.querySelectorAll('.point-label-group,.point-hit,.label-leaders').forEach(n=>n.remove());AngleVisual.clear(svg);svg.querySelector('.angle-sectors')?.remove();AngleVisual.mount(svg,LESSONS[index],state);constructionLabelLayout(svg)})});
