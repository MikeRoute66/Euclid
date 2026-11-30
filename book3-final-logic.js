/* Book III tangent, arc, segment, and power rules. All tests use recorded
 * membership/order, accepted facts, and earlier theorems, never plot metrics. */
const BookThreeFinalLogic=(()=>{
 const sort=s=>[...s].sort().join(''),pair=(a,b)=>[a,b].sort().join('|');
 function parse(s){let m;
  if((m=s.match(/^([A-Z]{2}) TOUCHES CIRCLE (C\d+) AT ([A-Z])$/)))return {kind:'tangent',line:m[1],circle:m[2],at:m[3]};
  if((m=s.match(/^CIRCLE (C\d+) (?:EQUALS|=) CIRCLE (C\d+)$/)))return {kind:'equalCircles',circles:[m[1],m[2]].sort()};
  if((m=s.match(/^(MINOR |MAJOR )?ARC ([A-Z]{2,3}) OF CIRCLE (C\d+) (=|>) (MINOR |MAJOR )?ARC ([A-Z]{2,3}) OF CIRCLE (C\d+)$/)))return {kind:'arcRelation',left:{part:m[1]?.trim().toLowerCase()||null,name:m[2],circle:m[3]},relation:m[4],right:{part:m[5]?.trim().toLowerCase()||null,name:m[6],circle:m[7]}};
  if((m=s.match(/^SEGMENT ([A-Z]{3}) OF CIRCLE (C\d+) IS (SIMILAR|EQUAL|COINCIDENT|ALIGNED|UNEQUAL) (?:TO|WITH) SEGMENT ([A-Z]{3}) OF CIRCLE (C\d+)$/)))return {kind:'segmentRelation',left:{name:m[1],circle:m[2]},relation:m[3].toLowerCase(),right:{name:m[4],circle:m[5]}};
  if((m=s.match(/^SEGMENT ([A-Z]{3}) OF CIRCLE (C\d+) CANNOT (NEST UNEQUALLY|CROSS) WITH SEGMENT ([A-Z]{3}) OF CIRCLE (C\d+) AFTER ALIGNMENT$/)))return {kind:'segmentExclusion',left:{name:m[1],circle:m[2]},relation:m[3].startsWith('NEST')?'nest':'cross',right:{name:m[4],circle:m[5]}};
  if((m=s.match(/^SEGMENT ([A-Z]{3}) OF CIRCLE (C\d+) IS (LESS THAN|GREATER THAN|EQUAL TO) A SEMICIRCLE$/)))return {kind:'segmentSize',name:m[1],circle:m[2],order:m[3]};
  if((m=s.match(/^CIRCLE (C\d+) HAS BEEN COMPLETED$/)))return {kind:'completedCircle',circle:m[1]};
  if((m=s.match(/^([A-Z]) BISECTS ARC ([A-Z]{3}) OF CIRCLE (C\d+)$/)))return {kind:'arcBisection',point:m[1],name:m[2],circle:m[3]};
  if((m=s.match(/^A SEGMENT ON ([A-Z]{2}) OF CIRCLE (C\d+) ADMITS ANGLE ([A-Z]{3})$/)))return {kind:'segmentAdmission',line:m[1],circle:m[2],angle:m[3]};
  if((m=s.match(/^([A-Z]) IS A (PERPENDICULAR CROSSING|GAP WITNESS) OF CIRCLE (C\d+)$/)))return {kind:'circleHypothesis',point:m[1],mode:m[2].toLowerCase(),circle:m[3]};
  if((m=s.match(/^([A-Z]{2}) LEAVES CIRCLE (C\d+) AT ([A-Z])$/)))return {kind:'lineOutside',line:m[1],circle:m[2],at:m[3]};
  if((m=s.match(/^NO STRAIGHT LINE FITS BETWEEN ([A-Z]{2}) AND CIRCLE (C\d+) AT ([A-Z])$/)))return {kind:'noGap',line:m[1],circle:m[2],at:m[3]};
  if((m=s.match(/^THE (SEMICIRCLE|HORN) ANGLE AT ([A-Z]) OF CIRCLE (C\d+) (EXCEEDS|IS LESS THAN) EVERY ACUTE STRAIGHT ANGLE$/)))return {kind:'curvedBound',part:m[1].toLowerCase(),at:m[2],circle:m[3],order:m[4]};
  if((m=s.match(/^THE RADIUS TO ([A-Z]) OF CIRCLE (C\d+) IS PERPENDICULAR TO ([A-Z]{2})$/)))return {kind:'radiusNormal',at:m[1],circle:m[2],line:m[3]};
  if((m=s.match(/^THE CURVED ANGLE OF SEGMENT ([A-Z]{3}) OF CIRCLE (C\d+) IS (GREATER|LESS) THAN A RIGHT ANGLE$/)))return {kind:'curvedSegmentBound',name:m[1],circle:m[2],order:m[3]};
  return null;
 }
 function names(t){if(t.kind==='arcRelation'||t.kind==='segmentRelation'||t.kind==='segmentExclusion')return [...t.left.name,...t.right.name];return [...((t.line||'')+(t.at||'')+(t.point||'')+(t.name||'')+(t.angle||''))]}
 function key(t){
  const endpoint=n=>n.length===2?sort(n):[n,[...n].reverse().join('')].sort()[0];
  if(t.kind==='arcRelation'||t.kind==='segmentRelation'||t.kind==='segmentExclusion'){const a=t.left.circle+':'+(t.left.part||'')+':'+endpoint(t.left.name),b=t.right.circle+':'+(t.right.part||'')+':'+endpoint(t.right.name);return t.kind+':'+t.relation+':'+(t.relation==='>'?a+'|'+b:pair(a,b))}
  const copy={...t};if(copy.line)copy.line=sort(copy.line);if(copy.name)copy.name=endpoint(copy.name);return JSON.stringify(copy);
 }
 function centers(c,id){return [...new Set([...BookThreeFinalGeometry.knownCenters(c.state,c.lesson,id),...c.facts.filter(f=>f.kind==='circleCenter'&&f.circle===id).map(f=>f.point),...(c.state.scopedCenters||[]).filter(f=>f.circle===id).map(f=>f.point)])]}
 const member=(c,id,n)=>BookThreeCircles.member(c.state,id,n);
 function arc(c,a){
  const circle=BookThreeCircles.circle(c.state,a.circle),name=a.name;if(!circle||new Set(name).size!==name.length||![...name].every(n=>member(c,a.circle,n)))return null;
  const ends=name[0]+name.at(-1);let part=a.part||circle.arcParts?.[name]||circle.arcParts?.[[...name].reverse().join('')];
  let selected;for(const center of centers(c,a.circle)){if(c.d.between(ends[0],center,ends[1])){selected='semicircle';break}if(name.length===3){const sign=c.d.turn(ends[0],ends[1],center)*c.d.turn(ends[0],ends[1],name[1]);if(sign){selected=sign>0?'major':'minor';break}}}
  if(!selected&&circle.diameters?.some(line=>sort(line)===sort(ends)))selected='semicircle';
  if(name.length===3&&selected&&part&&selected!=='semicircle'&&part!==selected)return null;
  if(selected==='semicircle')part=selected;else if(!part)part=name.length===2?'minor':selected;
  return part?{...a,ends,part}:null;
 }
 function equalCircles(c,a,b){return a===b||c.facts.some(f=>f.kind==='equalCircles'&&pair(...f.circles)===pair(a,b))}
 function arcEqual(c,a,b){const x=arc(c,a),y=arc(c,b);if(!x||!y)return false;const id=a=>a.circle+':'+sort(a.ends)+':'+a.part,graph=new Map(),put=(a,b)=>{if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b)};for(const f of c.facts)if(f.kind==='arcRelation'&&f.relation==='='){const a=arc(c,f.left),b=arc(c,f.right);if(a&&b){put(id(a),id(b));put(id(b),id(a))}}const queue=[id(x)],seen=new Set();while(queue.length){const n=queue.shift();if(n===id(y))return true;if(seen.has(n))continue;seen.add(n);queue.push(...graph.get(n)||[])}return false}
 function segment(c,a){if(a.name.length!==3||new Set(a.name).size!==3||![...a.name].every(n=>member(c,a.circle,n)))return null;return arc(c,a)||{...a,ends:a.name[0]+a.name[2],part:'selected'}}
 function contextKey(t,c){
  const arcId=a=>{const x=arc(c,a);return x?x.circle+':'+sort(x.ends)+':'+x.part:null},segmentId=a=>{const x=segment(c,a);return x?x.circle+':'+sort(x.ends)+':'+c.d.turn(...sort(x.ends),a.name[1]):null};
  if(['arcRelation','segmentRelation','segmentExclusion'].includes(t.kind)){const fn=t.kind==='arcRelation'?arcId:segmentId,a=fn(t.left),b=fn(t.right);if(a&&b)return t.kind+':'+t.relation+':'+(t.relation==='>'?a+'|'+b:pair(a,b))}
  if(t.kind==='arcBisection'){const a=segmentId(t);if(a)return t.kind+':'+a+':'+t.point}
  if(t.kind==='segmentSize'){const a=segmentId(t);if(a)return t.kind+':'+a+':'+t.order}
  return key(t);
 }
 function relation(c,kind,a,b,rel){return c.facts.some(f=>f.kind===kind&&f.relation===rel&&pair(f.left.circle+':'+[f.left.name,[...f.left.name].reverse().join('')].sort()[0],f.right.circle+':'+[f.right.name,[...f.right.name].reverse().join('')].sort()[0])===pair(a.circle+':'+[a.name,[...a.name].reverse().join('')].sort()[0],b.circle+':'+[b.name,[...b.name].reverse().join('')].sort()[0]))}
 function tangentFacts(c,id){return c.facts.filter(f=>f.kind==='tangent'&&(!id||f.circle===id))}
 function diameter(c,id,line){const s=BookThreeCircles.circle(c.state,id);return !!s&&[...line].every(n=>member(c,id,n))&&(s.diameters?.some(t=>sort(t)===sort(line))||c.facts.some(f=>f.kind==='diameter'&&f.circle===id&&c.d.collinear(...f.line,line[0])&&c.d.collinear(...f.line,line[1]))||centers(c,id).some(o=>c.d.between(line[0],o,line[1]))||c.facts.some(f=>f.kind==='centerLine'&&f.circle===id&&[...line].every(n=>c.d.collinear(...f.line,n))))}
 function assume(t,value,c,givens){
  if(t.kind==='gt'){for(const rule of value.topology.conditionalOrders||[])if(c.key(BookOneLogic.parse(rule.when))===c.key(t))Object.assign(value.topology.turns,rule.turns);givens.push(t);return true}
  if(t.kind==='circleHypothesis'){
   const r=(c.lesson.circleCases||[]).find(r=>r.mode===t.mode&&r.point===t.point&&r.circle===t.circle);if(!r||!value.points[r.point]||!centers(c,t.circle).includes(r.center)||!member(c,t.circle,r.at))return false;
   value.scopedCirclePoints??=[];
   if(t.mode==='perpendicular crossing'){if(!c.perpendicular(r.tangent,r.center+r.at))return false;value.scopedCirclePoints.push({circle:t.circle,point:t.point});value.topology.lines.push(r.at+r.tangent.replace(r.at,'')+t.point)}
   else{if(!c.perpendicular(r.center+r.foot,r.at+r.point))return false;value.scopedCirclePoints.push({circle:t.circle,point:r.cross});value.topology.lines.push(r.center+r.cross+r.foot);for(const [a,b] of [[r.center,r.cross],[r.cross,r.foot],[r.center,r.foot]])value.topology.directions[sort(a+b)]=a<b?1:-1}
   value.scopedCircleCase=r;givens.push(t);return true;
  }
  if(t.kind==='segmentRelation'&&t.relation==='unequal'){
   const r=(c.lesson.segmentCases||[]).find(r=>key(r.condition)===key(t));if(!r)return false;for(const line of r.lines)value.topology.lines.push(line);givens.push(t);return true;
  }
  return false;
 }
 function check(t,ref,c){
  if(ref==='Given')return null;
  const ok=(explanation,deps=[],steps=[])=>({ok:true,error:'',explanation,sourcePropositions:deps,derivation:steps.length?{name:explanation,dependencies:deps.map(EuclidBooks.dependency),steps}:null}),has=s=>c.posted(BookOneLogic.parse(s)),earlier=EuclidBooks.earlier(ref,c.lesson),failures=c.facts.filter(f=>f.kind==='conditional'&&f.body.kind==='contradiction');
  for(const r of BookThreeFinalGeometry.records(c.state,c.lesson))if(EuclidBooks.earlier(r.rule,c.lesson)&&ref===r.rule&&r.claims.some(s=>c.key(BookOneLogic.parse(s))===c.key(t)))return ok('Recorded circle construction.',[r.rule]);
  if(ref==='P3'&&t.kind==='circleCenter'&&BookThreeCircles.circle(c.state,t.circle)?.constructedCenter===t.point)return ok('The recorded circle was drawn about this center.');
  if(ref==='Logic'&&t.kind==='eq'&&t.left.length===1&&t.right.length===1&&t.left[0].kind==='product'&&t.right[0].kind==='product'&&t.left[0].coefficient===1&&t.right[0].coefficient===1){const a=t.left[0].term.split('*'),b=t.right[0].term.split('*');if([b,[...b].reverse()].some(b=>a.every((s,i)=>c.equal(s,b[i]))))return ok('Products of corresponding equal nonnegative lengths are equal.');}
  if(earlier&&ref==='E3.18'&&t.kind==='right')for(const f of tangentFacts(c))for(const o of centers(c,f.circle))if(t.angle[1]===f.at&&[[t.angle[0],t.angle[2]],[t.angle[2],t.angle[0]]].some(([a,b])=>c.d.collinear(o,f.at,a)&&c.d.collinear(...f.line,b)))return ok('The contact radius is perpendicular to its tangent.',['E3.18']);
  if(ref==='D3.11'&&t.kind==='eq')for(const f of c.facts)if(f.kind==='segmentRelation'&&f.relation==='similar'&&c.key(t)===c.key(BookOneLogic.parse('angle '+f.left.name+' = angle '+f.right.name)))return ok('Similar circular segments admit equal angles.');
  if(ref==='Logic'&&t.kind==='contradiction'){
   if(c.facts.some(f=>f.kind==='arcRelation'&&f.relation==='>'&&arcEqual(c,f.left,f.right)))return ok('A proper arc cannot equal the containing arc.');
  }
  if(ref==='D3.1'){
   if(t.kind==='equalCircles')for(const a of centers(c,t.circles[0]))for(const b of centers(c,t.circles[1]))if(c.d.names.some(x=>member(c,t.circles[0],x)&&c.d.names.some(y=>member(c,t.circles[1],y)&&c.equal(a+x,b+y))))return ok('Circles with equal radii are equal.');
   if(t.kind==='eq'&&t.left.length===1&&t.right.length===1&&[...t.left,...t.right].every(v=>v.kind==='length'&&v.coefficient===1))for(const f of c.facts.filter(f=>f.kind==='equalCircles'))for(const ids of [f.circles,[...f.circles].reverse()])if(centers(c,ids[0]).some(a=>centers(c,ids[1]).some(b=>{const x=t.left[0].term.includes(a)?t.left[0].term.replace(a,''):'',y=t.right[0].term.includes(b)?t.right[0].term.replace(b,''):'';return x.length===1&&y.length===1&&member(c,ids[0],x)&&member(c,ids[1],y)})))return ok('Radii of the two established equal circles are equal.');
  }
  if(ref==='D3.2'&&t.kind==='tangent'&&member(c,t.circle,t.at)&&c.facts.some(f=>f.kind==='lineOutside'&&f.circle===t.circle&&f.at===t.at&&sort(f.line)===sort(t.line)))return ok('The line meets the circle at its only contact and otherwise lies outside.');
  if(earlier&&ref==='E3.16'&&t.kind==='tangent'&&member(c,t.circle,t.at)&&c.d.drawn(...t.line)&&centers(c,t.circle).some(o=>c.perpendicular(o+t.at,t.line)))return ok('A perpendicular at the end of a radius touches the circle.',['E3.16']);
  if(earlier&&ref==='E3.18'&&t.kind==='perpendicular')for(const f of tangentFacts(c))for(const o of centers(c,f.circle))if([[t.a,t.b],[t.b,t.a]].some(([a,b])=>[o,f.at].every(n=>c.d.collinear(...a,n))&&[...f.line].every(n=>c.d.collinear(...b,n))))return ok('The contact radius is perpendicular to the tangent.',['E3.18']);
  if((earlier&&ref==='E3.19'||ref==='Logic')&&t.kind==='centerLine')for(const f of tangentFacts(c,t.circle))if(c.d.collinear(...t.line,f.at)&&c.perpendicular(t.line,f.line)&&(ref==='E3.19'||failures.some(q=>q.condition.kind==='circleCenter'&&q.condition.circle===t.circle)))return ok('The perpendicular at the contact contains the center.',['E3.18'],['An off-normal proposed center would give a second contact radius perpendicular to the tangent.','Equal right angles would then be unequal whole and part.','Only the constructed normal can contain the center.']);
  if(ref==='Logic'&&t.kind==='radiusNormal'&&tangentFacts(c,t.circle).some(f=>f.at===t.at&&sort(f.line)===sort(t.line))&&failures.some(f=>f.condition.kind==='circleCenter'&&f.condition.circle===t.circle))return ok('Only the contact radius can be the perpendicular.',['I17','I19'],['A different perpendicular foot would form a right triangle.','Its hypotenuse radius exceeds its perpendicular leg.','The circle crossing makes that leg a whole containing an equal radius, a contradiction.']);
  if(ref==='Logic'&&t.kind==='lineOutside'&&member(c,t.circle,t.at)&&failures.some(f=>f.condition.kind==='circleHypothesis'&&f.condition.mode==='perpendicular crossing'&&f.condition.circle===t.circle)&&centers(c,t.circle).some(o=>c.perpendicular(o+t.at,t.line))&&c.d.drawn(...t.line))return ok('The endpoint perpendicular has no second circle crossing.',['I5','I17'],['A second crossing would form an isosceles triangle with the center.','Both its base angles would be right, contrary to the triangle angle bound.']);
  if(ref==='Logic'&&t.kind==='noGap'&&failures.some(f=>f.condition.kind==='circleHypothesis'&&f.condition.mode==='gap witness'&&f.condition.circle===t.circle)&&has(t.line+' leaves circle '+t.circle+' at '+t.at))return ok('No straight ray can lie between the tangent and the circumference.',['I19'],['Drop a center perpendicular to a proposed intervening ray.','The right triangle makes its radius greater than that perpendicular.','The assumed circle crossing would make the equal radius a proper part of that perpendicular.']);
  if(ref==='Logic'&&t.kind==='curvedBound'&&c.facts.some(f=>f.kind==='noGap'&&f.circle===t.circle&&f.at===t.at)&&((t.part==='semicircle'&&t.order==='EXCEEDS')||(t.part==='horn'&&t.order==='IS LESS THAN')))return ok('The non-interposition result bounds the curvilinear angle.',['I19'],['Any acute straight angle violating this bound would insert a straight ray in the excluded gap.','These are curvilinear angle bounds, not measured rectilinear angles.']);
  if(ref==='Logic'&&t.kind==='diameter'&&diameter(c,t.circle,t.line))return ok('The chord passes through the established center line.');
  if(ref==='E3.9'&&earlier&&t.kind==='circleCenter'){
   const ends=c.d.names.filter(n=>n!==t.point&&member(c,t.circle,n)&&c.d.drawn(t.point,n));if(ends.some(a=>ends.some(b=>ends.some(d=>new Set(a+b+d).size===3&&!c.d.collinear(a,b,d)&&c.equal(t.point+a,t.point+b)&&c.equal(t.point+b,t.point+d)))))return ok('Three equal distances identify the center of the completed circle.',['E3.9']);
  }
  if(ref==='Logic'&&t.kind==='completedCircle'&&c.facts.some(f=>f.kind==='circleCenter'&&f.circle===t.circle&&BookThreeCircles.circle(c.state,t.circle)?.constructedCenter===f.point))return ok('The circle is drawn about the proved center through the segment.',['E3.9']);
  if(ref==='Logic'&&t.kind==='segmentSize'){
   const a=segment(c,t);if(a)for(const o of centers(c,t.circle))if(c.facts.some(f=>f.kind==='circleCenter'&&f.circle===t.circle&&f.point===o)){
    const sign=c.d.turn(a.ends[0],a.ends[1],o)*c.d.turn(a.ends[0],a.ends[1],t.name[1]);
    if(t.order==='EQUAL TO'&&c.d.collinear(...a.ends,o)||t.order==='LESS THAN'&&sign<0||t.order==='GREATER THAN'&&sign>0)return ok('The proved center position classifies the given circular segment.');
   }
  }
  if(ref==='D3.11'&&t.kind==='segmentRelation'&&t.relation==='similar'&&segment(c,t.left)&&segment(c,t.right)&&c.equal('\u2220'+t.left.name,'\u2220'+t.right.name))return ok('The segments admit the established equal inscribed angles.');
  if(ref==='CN4'&&t.kind==='segmentRelation'&&segment(c,t.left)&&segment(c,t.right)){
   const a=t.left.name,b=t.right.name,equalBase=c.equal(a[0]+a[2],b[0]+b[2]);
   if(t.relation==='aligned'&&equalBase)return ok('Superpose the equal bases, preserving the selected segment sides.');
   if(t.relation==='equal'&&relation(c,'segmentRelation',t.left,t.right,'coincident'))return ok('Coincident segments are equal.');
  }
  if(earlier&&ref==='E3.24'&&t.kind==='segmentRelation'&&t.relation==='equal'&&relation(c,'segmentRelation',t.left,t.right,'similar')&&c.equal(t.left.name[0]+t.left.name[2],t.right.name[0]+t.right.name[2]))return ok('Similar segments on equal chords are equal.',['E3.24']);
  if(earlier&&t.kind==='segmentExclusion'&&relation(c,'segmentRelation',t.left,t.right,'aligned')&&relation(c,'segmentRelation',t.left,t.right,'similar')&&(ref==='E3.23'&&t.relation==='nest'||ref==='E3.10'&&t.relation==='cross'))return ok(t.relation==='nest'?'Unequal nested similar segments are impossible.':'Another crossing would give three shared circle points.',[ref]);
  if(ref==='Logic'&&t.kind==='segmentRelation'&&t.relation==='coincident'){
   if(failures.some(f=>f.condition.kind==='segmentRelation'&&f.condition.relation==='unequal'&&key({...f.condition,relation:'coincident'})===key(t))||relation(c,'segmentRelation',t.left,t.right,'aligned')&&relation(c,'segmentExclusion',t.left,t.right,'nest')&&relation(c,'segmentExclusion',t.left,t.right,'cross'))return ok('The unequal nesting and crossing alternatives are excluded.',relation(c,'segmentRelation',t.left,t.right,'aligned')?['E3.23','E3.10']:['I16'],['Unequal nesting would equate an exterior angle to an opposite interior angle.','Crossing after aligning the bases would give three common circle points.','The selected similar segments must coincide.']);
  }
  if(t.kind==='arcRelation'){
   const a=arc(c,t.left),b=arc(c,t.right);if(!a||!b)return null;
   if(ref==='CN1'&&t.relation==='='&&arcEqual(c,t.left,t.right))return ok('Combine established arc equalities.');
   if(ref==='CN5'&&t.relation==='>'&&a.circle===b.circle&&a.part===b.part&&a.part==='minor')for(const center of centers(c,a.circle))for(const common of [...a.ends].filter(n=>b.ends.includes(n))){const x=a.ends.replace(common,''),y=b.ends.replace(common,'');if(c.d.angleInside(common,center,y,x))return ok('The smaller selected arc is a proper part of the larger arc.')}
   if(t.relation==='='&&equalCircles(c,a.circle,b.circle)&&a.part===b.part){
    if(earlier&&ref==='E3.28'&&c.equal(a.ends,b.ends))return ok('Equal chords in equal circles cut off equal corresponding arcs.',['E3.28']);
    if(earlier&&ref==='E3.26')for(const x of centers(c,a.circle))for(const y of centers(c,b.circle))if(c.equal('\u2220'+a.ends[0]+x+a.ends[1],'\u2220'+b.ends[0]+y+b.ends[1]))return ok('Equal central angles in equal circles stand on equal arcs.',['E3.26']);
    if(ref==='CN3'){
     if(c.facts.some(f=>f.kind==='arcRelation'&&f.relation==='='&&arcEqual(c,{...a,name:a.ends,part:a.part==='minor'?'major':'minor'},{...b,name:b.ends,part:b.part==='minor'?'major':'minor'})))return ok('Subtract corresponding equal arcs from equal whole circumferences.');
     if(c.facts.some(f=>f.kind==='segmentRelation'&&f.relation==='equal'&&[[f.left,f.right],[f.right,f.left]].some(([l,r])=>{const x=segment(c,l),y=segment(c,r);return x&&y&&x.circle===a.circle&&y.circle===b.circle&&sort(x.ends)===sort(a.ends)&&sort(y.ends)===sort(b.ends)&&x.part!==a.part&&y.part!==b.part})))return ok('Subtract the equal segment circumferences from the equal circles.');
    }
   }
  }
  if(ref==='Logic'&&t.kind==='arcBisection'&&member(c,t.circle,t.point)&&c.d.turn(t.name[0],t.name[2],t.point)*c.d.turn(t.name[0],t.name[2],t.name[1])>0&&arcEqual(c,{name:t.name[0]+t.point,circle:t.circle},{name:t.point+t.name[2],circle:t.circle}))return ok('The recorded point divides the selected arc into equal parts.',['E3.28']);
  const atomic=t.kind==='eq'&&t.left.length===1&&t.right.length===1&&[...t.left,...t.right].every(v=>v.coefficient>0);
  if(atomic&&earlier&&ref==='E3.29'&&t.left[0].coefficient===t.right[0].coefficient&&t.left[0].kind==='length'&&t.right[0].kind==='length')for(const a of BookThreeCircles.objects(c.state))for(const b of BookThreeCircles.objects(c.state))if(equalCircles(c,a.id,b.id)&&arcEqual(c,{name:t.left[0].term,circle:a.id},{name:t.right[0].term,circle:b.id}))return ok('Equal arcs in equal circles have equal chords.',['E3.29']);
  if(atomic&&[...t.left,...t.right].every(v=>v.kind==='angle'&&v.term.startsWith('\u2220'))){
   const x=t.left[0].term.slice(1),y=t.right[0].term.slice(1);
   if(earlier&&ref==='E3.20')for(const [a,b,k] of [[x,y,t.right[0].coefficient/t.left[0].coefficient],[y,x,t.left[0].coefficient/t.right[0].coefficient]])if(k===2&&sort(a[0]+a[2])===sort(b[0]+b[2]))for(const circle of BookThreeCircles.objects(c.state))if(centers(c,circle.id).includes(a[1])&&[...b].every(n=>member(c,circle.id,n))&&c.d.turn(a[0],a[2],a[1])*c.d.turn(a[0],a[2],b[1])>0)return ok('The central angle is double the inscribed angle on the same selected minor arc.',['E3.20']);
   if(earlier&&ref==='E3.21'&&t.left[0].coefficient===t.right[0].coefficient&&sort(x[0]+x[2])===sort(y[0]+y[2]))for(const circle of BookThreeCircles.objects(c.state))if([...x,...y].every(n=>member(c,circle.id,n))&&c.d.turn(x[0],x[2],x[1])*c.d.turn(x[0],x[2],y[1])>0)return ok('The two inscribed angles stand on the same chord in the same segment.',['E3.21']);
   if(earlier&&ref==='E3.27'&&t.left[0].coefficient===t.right[0].coefficient)for(const a of BookThreeCircles.objects(c.state))for(const b of BookThreeCircles.objects(c.state))if(equalCircles(c,a.id,b.id)){
    if(arcEqual(c,{name:x[0]+x[2],circle:a.id},{name:y[0]+y[2],circle:b.id})&&centers(c,a.id).includes(x[1])&&centers(c,b.id).includes(y[1]))return ok('Equal arcs in equal circles subtend equal central angles.',['E3.27']);
    const u=arc(c,{name:x,circle:a.id}),v=arc(c,{name:y,circle:b.id});if(u&&v&&['minor','major','semicircle'].includes(u.part)&&['minor','major','semicircle'].includes(v.part)&&arcEqual(c,{name:u.ends,part:u.part==='semicircle'?'semicircle':u.part==='minor'?'major':'minor',circle:a.id},{name:v.ends,part:v.part==='semicircle'?'semicircle':v.part==='minor'?'major':'minor',circle:b.id}))return ok('Equal intercepted arcs give equal inscribed angles in corresponding segments.',['E3.27']);
   }
   if(ref==='Logic'&&t.left[0].coefficient===t.right[0].coefficient&&failures.some(f=>f.condition.kind==='gt'&&c.key(f.condition)===c.key(BookOneLogic.parse('angle '+x+' > angle '+y))))return ok('Trichotomy and the symmetric greater-angle contradiction leave equality.',['E3.26'],['If either central angle were greater, copy the smaller angle inside it.','Equal central angles give equal arcs, making a proper arc equal its whole.','Exchange the circle names for the other inequality. Both alternatives are excluded.']);
   if(earlier&&ref==='E3.32'&&t.left[0].coefficient===t.right[0].coefficient)for(const [a,b] of [[x,y],[y,x]])for(const tangent of tangentFacts(c))if(a[1]===tangent.at&&[a[0],a[2]].some(n=>c.d.collinear(...tangent.line,n))){const end=[a[0],a[2]].find(n=>!c.d.collinear(...tangent.line,n));if(end&&sort(tangent.at+end)===sort(b[0]+b[2])&&[...b].every(n=>member(c,tangent.circle,n))){const ray=[a[0],a[2]].find(n=>c.d.collinear(...tangent.line,n));if(c.d.turn(tangent.at,end,ray)*c.d.turn(tangent.at,end,b[1])<0)return ok('The tangent-chord angle equals the angle in its alternate segment.',['E3.32'])}}
  }
  if(earlier&&ref==='E3.22'&&t.kind==='eq')for(const [sum,total] of [[t.left,t.right],[t.right,t.left]])if(sum.length===2&&sum.every(v=>v.kind==='angle'&&v.term.startsWith('\u2220')&&v.coefficient===1)&&total.length===1&&total[0].term==='RIGHT'&&total[0].coefficient===2){const a=sum[0].term.slice(1),b=sum[1].term.slice(1);if(sort(a[0]+a[2])===sort(b[0]+b[2]))for(const circle of BookThreeCircles.objects(c.state))if([...a,...b].every(n=>member(c,circle.id,n))&&c.d.turn(a[0],a[2],a[1])*c.d.turn(a[0],a[2],b[1])<0)return ok('Opposite angles of the cyclic quadrilateral sum to two right angles.',['E3.22'])}
  if(earlier&&ref==='E3.31'&&t.kind==='right')for(const circle of BookThreeCircles.objects(c.state))if([...t.angle].every(n=>member(c,circle.id,n))&&diameter(c,circle.id,t.angle[0]+t.angle[2]))return ok('An angle standing on a diameter is right.',['E3.31']);
  if(ref==='Logic'&&t.kind==='curvedSegmentBound'){
   const a=segment(c,t);if(a&&c.facts.some(f=>f.kind==='right'&&f.angle.includes(a.ends[0])&&f.angle.includes(a.ends[1]))&&(a.part==='major'&&t.order==='GREATER'||a.part==='minor'&&t.order==='LESS'))return ok('The curved segment boundary extends beyond, or falls short of, the proved right angle.',[]);
  }
  if(ref==='D3.8'&&t.kind==='segmentAdmission')for(const n of c.d.names)if(n!==t.line[0]&&n!==t.line[1]&&[...t.line,n].every(p=>member(c,t.circle,p))&&c.equal('\u2220'+t.line[0]+n+t.line[1],'\u2220'+t.angle))return ok('The constructed segment admits the established inscribed angle.');
  if(earlier&&ref==='E3.35'&&t.kind==='eq'&&t.left.length===1&&t.right.length===1&&[...t.left,...t.right].every(v=>v.kind==='product'&&v.coefficient===1)){
   const [a,b]=t.left[0].term.split('*'),[d,e]=t.right[0].term.split('*'),common=[...a].find(n=>b.includes(n)&&d.includes(n)&&e.includes(n));if(common){const ends=[a,b,d,e].map(s=>s.replace(common,''));for(const circle of BookThreeCircles.objects(c.state))if(ends.every(n=>n.length===1&&member(c,circle.id,n))&&c.d.between(ends[0],common,ends[1])&&c.d.between(ends[2],common,ends[3]))return ok('The two recorded intersecting chords have equal segment products.',['E3.35'])}
  }
  if(earlier&&ref==='E3.36'&&t.kind==='eq')for(const [product,square] of [[t.left,t.right],[t.right,t.left]])if(product.length===1&&square.length===1&&product[0].coefficient===square[0].coefficient&&product[0].kind==='product'&&square[0].kind==='square'){const sides=product[0].term.split('*'),common=[...sides[0]].find(n=>sides[1].includes(n)&&square[0].term.slice(0,2).includes(n));if(common){const ends=sides.map(s=>s.replace(common,'')),touch=square[0].term.slice(0,2).replace(common,'');for(const f of tangentFacts(c))if(f.at===touch&&c.d.collinear(...f.line,common)&&ends.every(n=>member(c,f.circle,n))&&(c.d.between(common,ends[0],ends[1])||c.d.between(common,ends[1],ends[0])))return ok('The whole secant times its external part equals the tangent square.',['E3.36'])}}
  return null;
 }
 return {parse,names,key,contextKey,centers,arc,arcEqual,segment,diameter,assume,check};
})();
