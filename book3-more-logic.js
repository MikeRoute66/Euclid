/* Circle lemmas for the second reviewed release. Rules consume records and
 * accepted premises; no lesson number, goal, or teaching recipe is consulted. */
const BookThreeMoreLogic=(()=>{
 const sort=s=>[...s].sort().join('');
 function parse(s){let m;
  if((m=s.match(/^CIRCLE (C\d+) TOUCHES CIRCLE (C\d+) (INTERNALLY|EXTERNALLY) AT ([A-Z])$/)))return {kind:'circleMeeting',circles:[m[1],m[2]].sort(),relation:'touches',place:m[3]==='INTERNALLY'?'internal':'external',points:m[4]};
  if((m=s.match(/^([A-Z]) IS OUTSIDE CIRCLE (C\d+)$/)))return {kind:'circleExterior',point:m[1],circle:m[2]};
  if((m=s.match(/^CIRCLE (C\d+) AND CIRCLE (C\d+) (MEET AT AT MOST TWO POINTS|TOUCH AT AT MOST ONE POINT)$/)))return {kind:'circleBound',circles:[m[1],m[2]].sort(),relation:m[3].startsWith('MEET')?'meet':'touch'};
  if((m=s.match(/^([A-Z]) IS AN? (INTERNAL|EXTERNAL) CONTACT OF CIRCLE (C\d+) AND CIRCLE (C\d+) OFF ([A-Z]{2})$/)))return {kind:'contactCase',point:m[1],place:m[2].toLowerCase(),circles:[m[3],m[4]].sort(),line:m[5]};
  if((m=s.match(/^([A-Z]) AND ([A-Z]) ARE (INTERNAL|EXTERNAL) CONTACTS OF CIRCLE (C\d+) AND CIRCLE (C\d+)$/)))return {kind:'contactPair',points:m[1]+m[2],place:m[3].toLowerCase(),circles:[m[4],m[5]].sort()};
  if((m=s.match(/^([A-Z]{2}) PASSES THROUGH THE CONTACT OF CIRCLE (C\d+) AND CIRCLE (C\d+)$/)))return {kind:'contactLine',line:m[1],circles:[m[2],m[3]].sort()};
  if((m=s.match(/^([A-Z]{2}) LIES OUTSIDE CIRCLE (C\d+)$/)))return {kind:'chordOutside',chord:m[1],circle:m[2]};
  if((m=s.match(/^([A-Z]{2}) AND ([A-Z]{2}) ARE EQUALLY DISTANT FROM THE CENTER OF CIRCLE (C\d+)$/)))return {kind:'chordDistance',a:m[1],b:m[2],circle:m[3]};
  if((m=s.match(/^([A-Z]{2}) IS NEARER THAN ([A-Z]{2}) TO THE CENTER OF CIRCLE (C\d+)$/)))return {kind:'chordNear',a:m[1],b:m[2],circle:m[3]};
  if((m=s.match(/^([A-Z]{2}) IS THE GREATEST CHORD OF CIRCLE (C\d+)$/)))return {kind:'greatestChord',line:m[1],circle:m[2]};
  return null;
 }
 const centers=(c,id)=>[...(typeof BookThreeFinalGeometry!=='undefined'?BookThreeFinalGeometry.knownCenters(c.state,c.lesson,id):[]),...(BookThreeCircles.circle(c.state,id)?.constructedCenter?[BookThreeCircles.circle(c.state,id).constructedCenter]:[]),...BookThreeCircles.centerRecords(c.state).filter(r=>r.circle===id&&EuclidBooks.earlier('E3.1',c.lesson)).map(r=>r.output),...c.facts.filter(f=>f.kind==='circleCenter'&&f.circle===id).map(f=>f.point),...(c.state.scopedCenters||[]).filter(r=>r.circle===id).map(r=>r.point)];
 const sameCircles=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
 function assume(t,value,c,givens){
  value.scopedCirclePoints??=[];
  if(t.kind==='circleMember'){
   if(!BookThreeCircles.circle(value,t.circle)||!value.points[t.point])return false;
   value.scopedCirclePoints.push({circle:t.circle,point:t.point});return true;
  }
  if(t.kind==='contactCase'){
   const r=(c.lesson.contactCases||[]).find(r=>r.kind===t.place&&r.point===t.point&&sort(r.centers)===sort(t.line)&&sameCircles(r.circles,t.circles));
   if(!r||!c.facts.some(f=>f.kind==='circleMeeting'&&f.relation==='touches'&&sameCircles(f.circles,t.circles))||!r.centers.split('').every((n,i)=>centers(c,r.circles[i]).includes(n))||!c.d.drawn(...r.centers))return false;
   const [h,i]=r.crossings;
   for(const [circle,point] of [[r.circles[0],t.point],[r.circles[1],t.point],[r.circles[0],t.place==='internal'?i:h],[r.circles[1],t.place==='internal'?h:i]])value.scopedCirclePoints.push({circle,point});
   value.scopedContact=t;givens.push(t);return true;
  }
  if(t.kind==='contactPair'){
   const r=(c.lesson.contactPairs||[]).find(r=>sort(r.points)===sort(t.points)&&sameCircles(r.circles,t.circles));
   if(!r||!r.centers.split('').every((n,i)=>centers(c,r.circles[i]).includes(n))||!c.d.drawn(...t.points))return false;
   for(const circle of r.circles)for(const point of t.points)value.scopedCirclePoints.push({circle,point});
   value.scopedContact=t;givens.push(t);return true;
  }
  return false;
 }
 function check(t,ref,c){
  if(ref==='Given')return null;
  const ok=(explanation,dependencies=[],steps=[])=>({ok:true,error:'',explanation,sourcePropositions:dependencies,derivation:steps.length?{name:explanation,dependencies:dependencies.map(EuclidBooks.dependency),steps}:null});
  const has=s=>c.posted(BookOneLogic.parse(s)),member=(id,n)=>BookThreeCircles.member(c.state,id,n),failures=c.facts.filter(f=>f.kind==='conditional'&&f.body.kind==='contradiction');
  const feet=(id,line,center)=>[...line].every(n=>member(id,n))?c.d.names.filter(n=>n!==center&&c.d.collinear(...line,n)&&c.perpendicular(center+n,line)&&c.d.drawn(center,n)):[];
  const earlier=EuclidBooks.earlier(ref,c.lesson),meeting=circles=>c.facts.find(f=>f.kind==='circleMeeting'&&sameCircles(f.circles,circles));
  if(earlier&&ref==='E3.9'&&t.kind==='circleCenter'&&has(t.point+' is inside circle '+t.circle)){
   const ends=c.d.names.filter(n=>n!==t.point&&member(t.circle,n)&&c.d.drawn(t.point,n));
   if(ends.some(a=>ends.some(b=>ends.some(d=>new Set([a,b,d]).size===3&&!c.d.collinear(a,b,d)&&c.equal(t.point+a,t.point+b)&&c.equal(t.point+b,t.point+d)))))return ok('Three equal distances to distinct circle points determine the center.',['E3.9']);
  }
  if(earlier&&t.kind==='circleBound'&&(ref==='E3.10'&&t.relation==='meet'||ref==='E3.13'&&t.relation==='touch')&&meeting(t.circles)&&(t.relation==='meet'||meeting(t.circles).relation==='touches'))return ok('Apply the established bound on distinct circle intersections.',[ref]);
  if(earlier&&['E3.11','E3.12'].includes(ref)&&t.kind==='contactLine'){
   const m=meeting(t.circles),place=ref==='E3.11'?'internal':'external';
   if(m?.relation==='touches'&&m.place===place&&t.circles.every((id,i)=>centers(c,id).includes(t.line[i])||centers(c,id).includes(t.line[1-i])))return ok('The contact lies on the line joining the two established centers.',[ref]);
  }
  if(earlier&&ref==='E3.14'&&t.kind==='chordDistance'&&c.equal(t.a,t.b)&&centers(c,t.circle).some(center=>feet(t.circle,t.a,center).length&&feet(t.circle,t.b,center).length))return ok('Equal chords are equally distant from the established center.',['E3.14']);
  if(earlier&&ref==='E3.15'&&t.kind==='greatestChord'&&BookThreeCircles.circle(c.state,t.circle)?.diameters?.some(line=>sort(line)===sort(t.line)))return ok('The diameter is the greatest chord.',['E3.15']);
  if(earlier&&ref==='E3.15'&&t.kind==='gt'&&t.left.length===1&&t.right.length===1&&t.left[0].coefficient===t.right[0].coefficient&&t.left[0].kind==='length'&&t.right[0].kind==='length'){
   if(c.facts.some(f=>f.kind==='chordNear'&&sort(f.a)===sort(t.left[0].term)&&sort(f.b)===sort(t.right[0].term)))return ok('The chord nearer the center is greater.',['E3.15']);
  }
  if(earlier&&ref==='E3.8'&&t.kind==='circlePair'&&has(t.point+' is outside circle '+t.circle)&&t.a!==t.b&&member(t.circle,t.a)&&member(t.circle,t.b)&&c.equal(t.point+t.a,t.segment)&&c.equal(t.point+t.b,t.segment)&&centers(c,t.circle).some(center=>c.d.turn(center,t.point,t.a)*c.d.turn(center,t.point,t.b)<0))return ok('The two established equal distances on opposite sides are the only such distances.',['E3.8']);
  if(ref==='Logic'&&t.kind==='eq'&&t.left.length===1&&t.right.length===1&&[...t.left,...t.right].every(v=>v.kind==='length'&&v.coefficient===1)&&c.equal(t.left[0].term+'^2',t.right[0].term+'^2'))return ok('Nonnegative lengths with equal squares are equal.');
  if(ref==='CN5'&&t.kind==='gt'&&t.left.length===1&&t.left[0].coefficient===1){
   if(t.left[0].kind==='angle'&&t.right.length===1&&t.right[0].kind==='angle'&&t.right[0].coefficient===1){
    const a=t.left[0].term.slice(1),b=t.right[0].term.slice(1);
    if(a[1]===b[1]&&c.d.drawn(a[1],a[0])&&c.d.drawn(a[1],a[2])&&[b[0],b[2]].every(n=>c.d.drawn(b[1],n)&&c.d.angleInside(a[0],a[1],n,a[2])))return ok('Both rays of the smaller angle lie strictly inside the larger angle.');
   }
   if(t.left[0].kind==='length'&&t.right.length===2&&t.right.every(v=>v.kind==='length'&&v.coefficient===1)){
    for(const whole of [t.left[0].term,[...t.left[0].term].reverse().join('')])for(const pieces of [t.right,[...t.right].reverse()]){
     const [a,b]=whole,p=pieces[0].term.includes(a)?pieces[0].term.replace(a,''):'',q=pieces[1].term.includes(b)?pieces[1].term.replace(b,''):'';
     if(p.length===1&&q.length===1&&c.d.drawn(a,b)&&c.d.between(a,p,q)&&c.d.between(p,q,b))return ok('The whole includes the two end pieces and a positive intervening gap.');
    }
   }
  }
  if(ref==='Logic'&&t.kind==='inside'&&c.d.proper(t.triangle)){
   const a=[...t.triangle].map((n,i)=>c.d.turn(n,t.triangle[(i+1)%3],t.point));if(a.every(n=>n&&n===a[0]))return ok('Recorded sidedness places the point inside the triangle.');
  }
  if(ref==='E3.1'&&EuclidBooks.earlier(ref,c.lesson)&&t.kind==='centerLine'){
   for(const raw of c.state.facts)if(raw.startsWith('book:')){let r;try{r=JSON.parse(raw.slice(5))}catch{continue}
    if(r.operation==='midpoint'&&EuclidConstruction.certificate(r,c.state.points)&&r.inputs.every(n=>member(t.circle,n))&&c.d.collinear(...t.line,r.outputs[0])&&c.perpendicular(t.line,r.inputs.join('')))return ok('A chord perpendicular bisector contains the center.',['E3.1'],['The chord is bisected by a recorded midpoint operation.','The proposed line is perpendicular to that chord at its midpoint.','The corollary of E3.1 puts the center on that line.']);
   }
  }
  if(ref==='Logic'&&t.kind==='circleCenter'){
   const lines=c.facts.filter(f=>f.kind==='centerLine'&&f.circle===t.circle&&c.d.collinear(...f.line,t.point));
   if(lines.some(a=>lines.some(b=>[...b.line].some(n=>!c.d.collinear(...a.line,n)))))return ok('The two distinct center lines meet at this point.',['E3.1'],['Each perpendicular bisector contains the center.','Two distinct straight lines have at most one common point.','Their recorded intersection is therefore the center.']);
  }
  if(ref==='Logic'&&t.kind==='contradiction'){
   if(c.facts.some(f=>f.kind==='differentCenters'&&c.facts.some(a=>a.kind==='circleCenter'&&a.circle===f.circles[0]&&c.facts.some(b=>b.kind==='circleCenter'&&b.circle===f.circles[1]&&a.point===b.point))))return ok('A common center contradicts the established different centers.');
   if(c.facts.some(a=>a.kind==='chordInside'&&c.facts.some(b=>b.kind==='chordOutside'&&a.circle===b.circle&&sort(a.chord)===sort(b.chord))))return ok('The same open chord cannot be both inside and outside.');
  }
  if(ref==='Logic'&&t.kind==='circleBound'){
   if(t.relation==='meet'&&failures.some(f=>f.condition.kind==='circleMember'&&t.circles.includes(f.condition.circle)&&t.circles.some(id=>id!==f.condition.circle&&member(id,f.condition.point)))&&c.facts.some(f=>f.kind==='circleMeeting'&&f.relation==='cuts'&&sameCircles(f.circles,t.circles)))return ok('A third common point would force a shared center.',['E3.1','E3.5'],['Bisect two chords through the three proposed common points.','Their perpendiculars contain each circle center by E3.1.','Both centers would be their unique intersection, contrary to E3.5.']);
   if(t.relation==='touch'&&['internal','external'].every(place=>failures.some(f=>f.condition.kind==='contactPair'&&f.condition.place===place&&sameCircles(f.condition.circles,t.circles))))return ok('Both two-contact alternatives have been contradicted.',['E3.11','E3.2'],['Internal contacts would both lie on the centers line, contradicting equal radii.','For external contacts, their open chord would be inside both circles yet outside one by the definition of touching.']);
  }
  if(ref==='Logic'&&t.kind==='contactLine'&&failures.some(f=>f.condition.kind==='contactCase'&&sameCircles(f.condition.circles,t.circles)&&sort(f.condition.line)===sort(t.line)))return ok('The contact cannot be off the centers line.',['I20'],['Assume a contact off the line and join it to the two centers.','Equal radii and the triangle inequality contradict the axial whole-and-part order.','Discharge the off-line case.']);
  if(ref==='E3.11'&&EuclidBooks.earlier(ref,c.lesson)&&t.kind==='collinear'){
   const contact=c.state.scopedContact,r=(c.lesson.contactPairs||[]).find(r=>contact?.kind==='contactPair'&&contact.place==='internal'&&sameCircles(r.circles,contact.circles));
   if(r&&sort(t.points)===sort(r.points+r.centers))return ok('Each internal contact lies on the centers line.',['E3.11']);
  }
  if(ref==='D3.3'&&t.kind==='chordOutside'){
   const contact=c.state.scopedContact;
   if(contact?.kind==='contactPair'&&contact.place==='external'&&contact.circles.includes(t.circle)&&sort(contact.points)===sort(t.chord)&&contact.circles.some(id=>id!==t.circle&&has(t.chord+' lies inside circle '+id)))return ok('For external touching, the first circle interior is outside the second.');
  }
  if((ref==='D3.4'&&t.kind==='chordDistance')||(ref==='E3.14'&&EuclidBooks.earlier(ref,c.lesson)&&t.kind==='eq'&&t.left.length===1&&t.right.length===1&&t.left[0].coefficient===t.right[0].coefficient&&t.left[0].kind==='length')){
   const [a,b]=t.kind==='chordDistance'?[t.a,t.b]:[t.left[0].term,t.right[0].term];
   for(const circle of BookThreeCircles.objects(c.state))if(!t.circle||circle.id===t.circle)for(const center of centers(c,circle.id))if(feet(circle.id,a,center).some(f=>feet(circle.id,b,center).some(g=>c.equal(center+f,center+g))))return ok('Equal perpendicular distances determine equal chord distances.'+(ref==='E3.14'?' Equal-distance chords are equal.':''),ref==='E3.14'?['E3.14']:[]);
  }
  if(ref==='D3.5'&&t.kind==='gt'&&t.left.length===1&&t.right.length===1&&t.left[0].coefficient===1&&t.right[0].coefficient===1){
   for(const f of c.facts.filter(f=>f.kind==='chordNear'))for(const center of centers(c,f.circle))if(feet(f.circle,f.a,center).some(a=>feet(f.circle,f.b,center).some(b=>c.key(t)===c.key(BookOneLogic.parse(center+b+' > '+center+a)))))return ok('The more remote chord has the longer center perpendicular.');
  }
  if(ref==='Logic'&&t.kind==='greatestChord'){
   const circle=BookThreeCircles.circle(c.state,t.circle);
   if(circle?.diameters?.some(s=>sort(s)===sort(t.line))&&c.facts.some(f=>f.kind==='gt'&&f.left.length===1&&f.left[0].kind==='length'&&c.equal(f.left[0].term,t.line))&&c.facts.some(f=>f.kind==='gt'&&f.left.length===2&&f.right.length===1&&f.left.every(v=>v.kind==='length')&&centers(c,t.circle).some(center=>f.left.every(v=>v.term.includes(center)&&member(t.circle,v.term.replace(center,''))))))return ok('The diameter exceeds every non-diameter chord.',['I20'],['Join an arbitrary chord endpoint pair to the center.','The two equal radii sum to the diameter.','For a non-diameter chord, the strict triangle inequality makes its length smaller.']);
  }
  if((ref==='Logic'||ref==='E3.8'&&earlier)&&t.kind==='circleExtreme'&&has(t.point+' is outside circle '+t.circle)){
   const circle=BookThreeCircles.circle(c.state,t.circle),end=t.segment.replace(t.point,'');
   if(circle&&end.length===1)for(const center of centers(c,t.circle))for(const diameter of circle.diameters||[])if(diameter.includes(end)&&c.d.collinear(...diameter,t.point)){
    const other=diameter.replace(end,''),correct=t.order==='longest'?c.d.between(end,center,t.point)&&c.d.between(center,other,t.point):c.d.between(center,end,t.point);
    if(correct&&(ref==='E3.8'||c.facts.some(f=>f.kind==='gt'&&f.left.length===1&&f.right.length===1&&f.left[0].kind==='length'&&f.right[0].kind==='length'&&(t.order==='longest'?c.equal(f.left[0].term,t.segment):c.equal(f.right[0].term,t.segment)))))return ok('The diameter gives the extreme outside-point distance.',ref==='E3.8'?['E3.8']:['I20'],['Use the triangle inequality with an arbitrary circumference point and the center.','Replace its radius by the equal diameter radius.','The far endpoint is the upper bound; the near endpoint is the lower bound.']);
   }
  }
  return null;
 }
 return {parse,assume,check};
})();
