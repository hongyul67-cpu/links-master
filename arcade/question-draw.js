'use strict';
// 강의의 공개 확인 문제만 같은 분야 안에서 합친다. 예전 판은 기존 목록과 번호로 복구한다.
const quizSketches={
 note:['도면의 주서',`<rect x="15" y="11" width="300" height="74"/><text x="32" y="39">주서　지시 없는 곳</text><text x="32" y="66">모따기 C1　·　필렛 R1</text>`],
 views:['제3각법 투상도 위치',`<path d="M36 6h108v34H36zM36 52h108v36H36zM159 52h143v36H159z"/><text x="66" y="29">평면도</text><text x="66" y="76">정면도</text><text x="198" y="76">우측면도</text>`],
 plc:['두 입력의 상태표',`<path d="M25 7h280v80H25zM25 34h280M25 60h280M115 7v80M208 7v80"/><text x="52" y="26">PB2</text><text x="150" y="26">S1</text><text x="226" y="26">동작</text><text x="40" y="53">누름</text><text x="136" y="53">켜짐</text><text x="226" y="53">허용</text><text x="40" y="80">누름</text><text x="136" y="80">꺼짐</text><text x="226" y="80">차단</text>`],
 and:['램프 점등 시험표',`<text x="24" y="23">버튼 A</text><text x="130" y="23">버튼 B</text><text x="245" y="23">램프</text><path d="M18 31H308"/><text x="30" y="54">누름</text><text x="141" y="54">놓음</text><text x="245" y="54">꺼짐</text><text x="30" y="80">누름</text><text x="141" y="80">누름</text><text x="245" y="80">켜짐</text>`],
 lines:['제도용 선의 굵기 비교',`<path d="M28 20H300" stroke-width="2"/><path d="M28 45H300" stroke-width="4"/><path d="M28 72H300" stroke-width="8"/>`]
};
function lessonArt(key){
 if(!key)return '';
 const [alt,body]=quizSketches[key];
 return `<svg viewBox="0 0 330 96" role="img" aria-label="${alt}" style="display:block;width:min(100%,390px);margin:10px auto;background:#edf7ff;border-radius:10px;color:#12314b;font:bold 16px sans-serif"><g stroke="#184763" fill="none" stroke-width="1.5">${body.replaceAll('<text ','<text fill="#12314b" stroke="none" ')}</g></svg>`
}
function withClassQuestions(pack,base){
 if(base.book||pack.withLessons)return pack.withLessons||base;
 const {scope:k,u,i}=pack.e,id=examTracks[k]?.parent||k;
 const slides=lessonQuiz[id]||[];
 if(pack.e.pack)return base;
 const rows=base.rows.slice(),ids=new Map(rows.map((q,n)=>[questionKey(q),n]));
 const match=practiceAffinity(pack);
 for(const [unit,slide,prompt,choices,answer,ex,sketch] of slides){
  if(scopeOf(id,unit,slide)!==k)continue;
  const q={prompt,choices,answer,ex},affinity=match(q);
  if(unit!==u&&affinity<6)continue;
  const depth=unit!==u?1:slide===i?3:2;
  const key=questionKey(q),idx=ids.get(key),source='수업 확인 문제';
  if(idx!=null){
   const old=rows[idx];
   if(old.choices[old.answer]===choices[answer])rows[idx]={...old,lesson:depth,source};
   continue
  }
  if(sketch)q.art=lessonArt(sketch);
  ids.set(key,rows.length);
  rows.push({...q,lesson:depth,topic:pack.material?.chapters?.[unit]?.[0],group:'lesson',affinity,
   source,grade:ratePractice(q,'lesson'),family:practiceCluster(q)})
 }
 // 별도 확인 퀴즈가 없는 장은 수업의 '기록 대조'에서 쓰는 실제 용어와 설명을 쓴다.
 if(!rows.some(q=>q.lesson>=2)&&!schoolNCS[k]&&pack.pairs?.length>=3){
  const ps=pack.pairs;
  for(const [a,[term,definition]] of ps.entries()){
   const prompt=definition+' — 이 설명에 맞는 항목은?',n=ids.get(questionKey({prompt}));
   if(n!=null&&rows[n].choices[rows[n].answer]===term){
    rows[n]={...rows[n],lesson:2,source:'수업 기록 대조'}
   }
   if(pack.tier==='h1')continue;
   const b=(a+1)%ps.length,c=(a+2)%ps.length;
   const options=[term,ps[b][0],ps[c][0]];
   if(new Set(options).size!==3||new Set([definition,ps[b][1],ps[c][1]]).size!==3)continue;
   const q={prompt:'‘'+definition+'’에 해당하는 항목과 다음 기록에 해당하는 항목을 차례로 고르면?',
    cond:'두 번째 기록 · '+ps[b][1],
    choices:[[a,b],[b,a],[a,c],[c,b]].map(([x,y])=>ps[x][0]+' → '+ps[y][0]),answer:0,
    ex:'첫째, '+term+' · '+definition+'\n둘째, '+ps[b].join(' · ')+'\n'+ps[c].join(' · ')};
   if(ids.has(questionKey(q))||new Set(q.choices).size!==4)continue;
   ids.set(questionKey(q),rows.length);
   rows.push({...q,grade:2,group:'lesson',lesson:2,topic:pack.name,affinity:50,kind:'match',source:'수업 기록 대조',family:'class-pair/'+pack.e.u})
  }
 }
 if(rows.length===base.rows.length)return pack.withLessons={...base,rows};
 const sig=intSeed('slides-1|'+base.sig+'|'+JSON.stringify(rows.slice(base.rows.length)));
 return pack.withLessons={sig,rows,book:false}
}
// 보기 위치가 바뀌어도 같은 문제다. 숫자·표·도형과 문제를 구별하는 조건은 남긴다.
const drawKeys=new WeakMap();
function drawKey(q){
 if(!drawKeys.has(q)){
  const parts=[cleanPractice(q.prompt),cleanPractice(q.cond),q.table||null,q.figures||null,q.lesson?'':q.art||''];
  if(q.singleKey||q.figures||q.source&&q.grade==null)parts.push(q.choices.map(cleanPractice).sort());
  drawKeys.set(q,intSeed(JSON.stringify(parts)))
 }
 return drawKeys.get(q)
}
function drawRange(pack,pool,section){
 return pool.book?bookIndexes(pack,section):ramp(pool.rows.length)
}
function drawOrder(p,pack,pool,section){
 const list=drawRange(pack,pool,section),history=p.drawLog||[],order=new Map(history.map((x,i)=>[x,i]));
 const seen=list.filter(i=>order.has(drawKey(pool.rows[i]))).sort((a,b)=>order.get(drawKey(pool.rows[a]))-order.get(drawKey(pool.rows[b])));
 return {list,seen}
}
// 실제로 열린 문항만 저장한다. 실습 기록 문제와 오답 복습에는 출제 순서가 없다.
function showDraw(p,pack,r,i){
 if(!r?.deck||!r.shuffle||r.prize||r.shown===i||r.answers[i]!==-1||r.deck[i]<0)return;
 const pool=restoredPool(pack,r),{rows}=pool;
 if(r.island&&r.bench?.status===3&&i>0&&i<=r.bench.plan.length&&bwFollow(pack,r,i))return;
 const {list,seen}=drawOrder(p,pack,pool,r.section),used=new Set(seen);
 let history=p.drawLog||[];
 if(seen.length===list.length){
  const reset=new Set(list.map(n=>drawKey(rows[n])));
  history=history.filter(x=>!reset.has(x));
  used.clear()
 }
 // 다른 게임을 중간에 진행한 경우에도 이미 본 문항을 건너뛴다.
 if(used.has(r.deck[i])){
  const earlier=new Set(r.deck.slice(0,i));
  const fresh=list.filter(n=>!used.has(n)&&!earlier.has(n));
  if(fresh.length){
   const selected=mix(fresh)[0],at=r.deck.indexOf(selected);
   if(at>=0)r.deck[at]=r.deck[i];
   r.deck[i]=selected
  }
 }
 const code=drawKey(rows[r.deck[i]]);
 p.drawLog=[...history.filter(x=>x!==code),code].slice(-4096);
 r.shown=i;
 save(pack.e.scope)
}
