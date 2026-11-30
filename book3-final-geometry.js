/* Operations compute positions, then record incidence and theorem contracts.
 * Proof rules consume those records; plotting parameters are never premises. */
const BookThreeFinalGeometry=(()=>{
 const sort=s=>[...s].sort().join('');
 function afterConstruction(value,lesson,reference,inputs){
  if(reference!=='P3')return;
  const task=(lesson.construction||[]).find(t=>t.ref==='P3'&&t.circle&&t.inputs.join('')===inputs.join(''));
  const circle=task&&value.circles.find(c=>c.a===inputs[0]&&c.b===inputs[1]);if(circle)circle.name=task.circle;
 }
 function records(value,lesson){return (value.facts||[]).flatMap(raw=>{if(!raw.startsWith('circleop:'))return [];try{const r=JSON.parse(raw.slice(9));return valid(value,r,lesson)?[r]:[]}catch{return []}})}
 function valid(value,r,lesson){
  const modes={'E3.17':['tangentCircle',3],'E3.25':['completeCircle',3],'E3.30':['arcBisector',3],'E3.33':['segmentCircle',5],'E3.34':['cutSegment',6]},spec=modes[r?.rule];
  if(!(spec&&r.mode===spec[0]&&Array.isArray(r.inputs)&&r.inputs.length===spec[1]&&Array.isArray(r.outputs)&&r.outputs.length===(r.mode==='segmentCircle'?2:1)&&[...r.inputs,...r.outputs].every(n=>/^[A-Z]$/.test(n)&&value.points[n])&&Array.isArray(r.claims)&&r.claims.every(s=>!!BookOneLogic.parse(s))))return false;
  const [a,b,c,d,e,f]=r.inputs,[n,m]=r.outputs;let expected;
  if(r.mode==='segmentCircle'){const circle=value.circles.find(c=>c.a===n&&c.b===a);if(!circle||![b,m].every(p=>value.topology?.circles?.includes(n+':'+a+':'+p)))return false;expected=['angle '+a+m+b+' = angle '+c+d+e];}
  else{
   if(!BookThreeCircles.circle(value,r.circle))return false;
   if(r.mode==='tangentCircle'||r.mode==='cutSegment'){const declared=(lesson?.givens||[]).some(s=>{const t=BookOneLogic.parse(s);return t?.kind==='circleCenter'&&t.circle===r.circle&&t.point===b});if(!declared&&BookThreeCircles.circle(value,r.circle)?.constructedCenter!==b&&!BookThreeCircles.centerRecords(value).some(c=>c.circle===r.circle&&c.output===b))return false;}
   if(r.mode==='tangentCircle'){
    if(!BookThreeCircles.member(value,r.circle,c))return false;
    expected=BookThreeCircles.member(value,r.circle,a)?[a+n+' touches circle '+r.circle+' at '+a,b+a+' is perpendicular to '+a+n]:[a+n+' touches circle '+r.circle+' at '+n,b+n+' is perpendicular to '+a+n];
    if(!BookThreeCircles.member(value,r.circle,a)&&!BookThreeCircles.member(value,r.circle,n))return false;
   }else if(r.mode==='completeCircle'){if(!r.inputs.every(p=>BookThreeCircles.member(value,r.circle,p))||!value.circles.some(c=>c.a===n&&c.b===a))return false;expected=[n+' is the center of circle '+r.circle,'Circle '+r.circle+' has been completed'];}
   else if(r.mode==='arcBisector'){
    if(!BookThreeCircles.member(value,r.circle,n)||!r.inputs.every(p=>BookThreeCircles.member(value,r.circle,p)))return false;
    expected=[a+n+' = '+n+c,n+' bisects arc '+a+b+c+' of circle '+r.circle];
   }else {if(!BookThreeCircles.member(value,r.circle,a)||!BookThreeCircles.member(value,r.circle,n))return false;expected=['A segment on '+a+n+' of circle '+r.circle+' admits angle '+d+e+f];}
  }
  return expected.length===r.claims.length&&expected.every(s=>r.claims.includes(s));
 }
 function knownCenters(value,lesson,id){
  const result=BookThreeCircles.centerRecords(value).filter(r=>r.circle===id&&EuclidBooks.earlier(r.rule,lesson)).map(r=>r.output);
  const circle=BookThreeCircles.circle(value,id);if(circle?.constructedCenter)result.push(circle.constructedCenter);
  for(const text of (lesson.givens||[])) {const a=BookOneLogic.parse(text);if(a?.kind==='circleCenter'&&a.circle===id)result.push(a.point)}
  for(const r of records(value,lesson))if(r.mode==='completeCircle'&&r.circle===id&&EuclidBooks.earlier(r.rule,lesson))result.push(r.outputs[0]);
  return [...new Set(result)];
 }
 function construct(value,lesson,reference,mode,inputs){
  if(!EuclidBooks.earlier(reference,lesson))throw Error('Use an earlier construction.');
  const p=n=>value.points[n],edge=(a,b)=>{EuclidConstruction.edge(value,a,b);if(!value.edges.some(e=>sort(e)===sort(a+b)))value.edges.push(a+b)},point=q=>{const existing=Object.entries(value.points).find(([,p])=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-7);if(existing)return existing[0];const n='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').find(n=>!value.points[n]);if(!n)throw Error('All point names are used.');value.points[n]=q;EuclidConstruction.point(value,n);return n},mark=(id,n)=>EuclidConstruction.intersection(value,n,['given:'+id]);
  const [a,b,c,d,e,f]=inputs;let outputs=[],claims=[],circle;
  if(mode==='tangentCircle'||mode==='cutSegment'){
   circle=BookThreeCircles.objects(value).find(s=>BookThreeCircles.member(value,s.id,c)&&knownCenters(value,lesson,s.id).includes(b));
   if(!circle)throw Error('Choose a point, a known center, and a recorded circumference point.');
   const o=p(b),q=p(a),r=Math.hypot(p(c)[0]-o[0],p(c)[1]-o[1]),dx=q[0]-o[0],dy=q[1]-o[1],length=Math.hypot(dx,dy);if(length<r-1e-7)throw Error('The point must be on or outside the circle.');
   if(mode==='tangentCircle'){
    let contact;
    if(BookThreeCircles.member(value,circle.id,a)){contact=a;const tip=point([q[0]-dy/length*160,q[1]+dx/length*160]);outputs=[tip];edge(a,tip);claims=[a+tip+' touches circle '+circle.id+' at '+a,b+a+' is perpendicular to '+a+tip]}
    else{const k=r*r/(length*length),h=r*Math.sqrt(length*length-r*r)/(length*length);contact=point([o[0]+k*dx+h*dy,o[1]+k*dy-h*dx]);outputs=[contact];mark(circle.id,contact);edge(a,contact);claims=[a+contact+' touches circle '+circle.id+' at '+contact,b+contact+' is perpendicular to '+a+contact]}
   }else{
    if(!BookThreeCircles.member(value,circle.id,a))throw Error('The first point must be on the circle.');
    const u=[p(d)[0]-p(e)[0],p(d)[1]-p(e)[1]],w=[p(f)[0]-p(e)[0],p(f)[1]-p(e)[1]],angle=Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1])/(Math.hypot(...u)*Math.hypot(...w)))));if(!(angle>1e-6&&angle<Math.PI-1e-6))throw Error('Choose a proper straight-sided angle.');
    const tangent=[-dy/length,dx/length],choices=[angle,-angle].map(t=>[tangent[0]*Math.cos(t)-tangent[1]*Math.sin(t),tangent[0]*Math.sin(t)+tangent[1]*Math.cos(t)]),v=choices.find(v=>v[0]*dx+v[1]*dy<0);if(!v)throw Error('Choose a ray entering the circle.');
    const distance=-2*(v[0]*dx+v[1]*dy),end=point([q[0]+distance*v[0],q[1]+distance*v[1]]);outputs=[end];mark(circle.id,end);edge(a,end);claims=['A segment on '+a+end+' of circle '+circle.id+' admits angle '+d+e+f];
   }
  }else if(mode==='completeCircle'||mode==='arcBisector'){
   circle=BookThreeCircles.objects(value).find(s=>inputs.every(n=>BookThreeCircles.member(value,s.id,n)));if(!circle||new Set(inputs).size!==3)throw Error('Choose three distinct points on one circle.');
   const [u,v,w]=inputs.map(p),den=2*(u[0]*(v[1]-w[1])+v[0]*(w[1]-u[1])+w[0]*(u[1]-v[1]));if(Math.abs(den)<1e-7)throw Error('The three points must not be collinear.');const sq=q=>q[0]*q[0]+q[1]*q[1],o=[(sq(u)*(v[1]-w[1])+sq(v)*(w[1]-u[1])+sq(w)*(u[1]-v[1]))/den,(sq(u)*(w[0]-v[0])+sq(v)*(u[0]-w[0])+sq(w)*(v[0]-u[0]))/den];
   if(mode==='completeCircle'){const center=point(o);outputs=[center];if(!value.circles.some(c=>c.a===center&&c.b===a))value.circles.push({a:center,b:a});claims=[center+' is the center of circle '+circle.id,'Circle '+circle.id+' has been completed']}
   else{const radius=Math.hypot(u[0]-o[0],u[1]-o[1]),x=[(u[0]+w[0])/2-o[0],(u[1]+w[1])/2-o[1]],l=Math.hypot(...x);let direction=l>1e-7?x.map(t=>t/l):[-(u[1]-o[1])/radius,(u[0]-o[0])/radius];const side=(u,w,z)=>Math.sign((w[0]-u[0])*(z[1]-u[1])-(w[1]-u[1])*(z[0]-u[0])),candidate=()=>[o[0]+radius*direction[0],o[1]+radius*direction[1]];if(side(u,w,candidate())!==side(u,w,v))direction=direction.map(t=>-t);const mid=point(candidate());outputs=[mid];mark(circle.id,mid);edge(a,mid);edge(mid,c);claims=[a+mid+' = '+mid+c,mid+' bisects arc '+a+b+c+' of circle '+circle.id]}
  }else if(mode==='segmentCircle'){
   const u=p(a),v=p(b),q=p(d),x=[p(c)[0]-q[0],p(c)[1]-q[1]],y=[p(e)[0]-q[0],p(e)[1]-q[1]],angle=Math.acos(Math.max(-1,Math.min(1,(x[0]*y[0]+x[1]*y[1])/(Math.hypot(...x)*Math.hypot(...y))))),length=Math.hypot(v[0]-u[0],v[1]-u[1]);if(length<1e-7||!(angle>1e-6&&angle<Math.PI-1e-6))throw Error('Choose a nonzero base and proper angle.');
   const normal=[(v[1]-u[1])/length,-(v[0]-u[0])/length],offset=length/(2*Math.tan(angle)),o=[(u[0]+v[0])/2+normal[0]*offset,(u[1]+v[1])/2+normal[1]*offset],center=point(o),r=Math.hypot(u[0]-o[0],u[1]-o[1]),witness=point([o[0]+normal[0]*r,o[1]+normal[1]*r]);if(!value.circles.some(c=>c.a===center&&c.b===a))value.circles.push({a:center,b:a});const circ=value.circles.find(c=>c.a===center&&c.b===a);EuclidConstruction.onCircle(value,circ,b);EuclidConstruction.onCircle(value,circ,witness);outputs=[center,witness];edge(a,b);edge(a,witness);edge(b,witness);claims=['angle '+a+witness+b+' = angle '+c+d+e];
  }else throw Error('Unknown circle operation.');
  const record='circleop:'+JSON.stringify({rule:reference,mode,inputs:[...inputs],outputs,claims,circle:circle?.id});if(!value.facts.includes(record))value.facts.push(record);
 }
 function markExisting(value,lesson,name){
  const task=(lesson.construction||[]).find(t=>t.ref==='D1'&&t.inputs?.[0]===name&&t.supports&&!t.supports.every(s=>matchesConstructionSupport(value,name,s)));if(!task)return false;
  const q=value.points[name],on=s=>{if(s.startsWith('given:'))return BookThreeCircles.member(value,s.slice(6),name);if(s.startsWith('circle:')){const c=value.circles.find(c=>c.a+c.b===s.slice(7));return c&&Math.abs(Math.hypot(value.points[c.a][0]-q[0],value.points[c.a][1]-q[1])-Math.hypot(value.points[c.a][0]-value.points[c.b][0],value.points[c.a][1]-value.points[c.b][1]))<1e-6}const a=value.points[s[0]],b=value.points[s[1]];return a&&b&&Math.abs((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))<1e-6};
  if(!task.supports.every(on))return false;EuclidConstruction.intersection(value,name,task.supports);return true;
 }
 return {afterConstruction,records,valid,knownCenters,construct,markExisting};
})();
