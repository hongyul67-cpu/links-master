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
 if(Object.hasOwn(classFigures,key))return '<figure class="classCircuit">'+classFigures[key]+'</figure>';
 const [alt,body]=quizSketches[key];
 return `<svg viewBox="0 0 330 96" role="img" aria-label="${alt}" style="display:block;width:min(100%,390px);margin:10px auto;background:#edf7ff;border-radius:10px;color:#12314b;font:bold 16px sans-serif"><g stroke="#184763" fill="none" stroke-width="1.5">${body.replaceAll('<text ','<text fill="#12314b" stroke="none" ')}</g></svg>`
}
// 이전 판은 당시에 저장한 문항 순서 그대로 복원한다.
function withClassQuestions(pack,base,previous=false){
 const cache=previous?'previousLessons':'withLessons';
 if(base.book||pack[cache])return pack[cache]||base;
 const {scope:k,u,i}=pack.e,id=examTracks[k]?.parent||k;
 const slides=previous?lessonQuiz[id]||[]:[...lessonQuiz[id]||[],...lessonChecks[id]||[]];
 if(pack.e.pack)return base;
 const rows=base.rows.slice(),ids=new Map(rows.map((q,n)=>[questionKey(q),n]));
 const match=practiceAffinity(pack);
 for(const [rawUnit,rawSlide,prompt,choices,answer,ex,sketch,kind] of slides){
  const [unit,slide]=(!previous&&lessonPins[id]?.[prompt])||[rawUnit,rawSlide];
  if(scopeOf(id,unit,slide)!==k||!previous&&unit!==u)continue;
  const q={prompt,choices,answer,ex},affinity=match(q);
  if(unit!==u&&affinity<6)continue;
  const depth=unit!==u?1:slide===i?3:2;
  if(sketch==='rail-time')q.table={
   head:['환승역','출발','환승역 도착','환승역 출발','최종 도착'],
   rows:[['바다역','10:04','10:16','10:23','10:40'],['한빛역','10:06','10:19','10:28','10:43'],['정원역','10:08','10:20','10:25','10:36']]
  };
  const key=questionKey(q),idx=ids.get(key);
  const caption=kind==='발문'?'수업 발문':kind==='주제'?'수업 주제 문제':kind==='형성평가'?'수업 형성평가':kind==='연습'?'수업 연습 문제':'수업 확인 문제';
  const source=previous?'수업 확인 문제':caption+(depth===3?' · 이 장':' · 같은 단원');
  if(sketch&&sketch!=='rail-time')q.art=lessonArt(sketch);
  const origin=previous?{}:{slide,unit};
  if(idx!=null){
   const old=rows[idx];
   if(old.choices[old.answer]===choices[answer]){
    rows[idx]=previous?{...old,lesson:depth,source}:
     {...q,...origin,lesson:depth,source,group:'lesson',topic:pack.name,affinity,grade:ratePractice(q,'lesson'),family:practiceCluster(q)}
   }
   continue
  }
  ids.set(key,rows.length);
  rows.push({...q,...origin,lesson:depth,topic:pack.material?.chapters?.[unit]?.[0],group:'lesson',affinity,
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
 if(rows.length===base.rows.length&&(previous||!rows.some(q=>q.slide!=null)))return pack[cache]={...base,rows};
 const signature=previous?rows.slice(base.rows.length):rows.filter(q=>q.lesson);
 const sig=intSeed((previous?'slides-1|':'slides-2|')+base.sig+'|'+JSON.stringify(signature));
 return pack[cache]={sig,rows,book:false}
}
// 활동지 문항은 현재 단원에만 보탠다. 수업 목차가 바뀌면 같은 주소의 장만 연결한다.
function withSheetQuestions(pack,prior){
 if(prior.book||pack.e.pack||typeof sheetLessons==='undefined'||typeof worksheetSketch!=='function')return prior;
 if(pack.sheetPool)return pack.sheetPool;
 const {scope:k,u,i}=pack.e,id=examTracks[k]?.parent||k;
 // 장 전용 문제는 수업 주소로만 찾는다. 옆 장의 출제·복습 기록과 섞지 않는다.
 const personal=typeof pageLessons!=='undefined'&&pageLessons[id]?.find(v=>v[7]===pack.e.sid);
 const source=personal?[personal]:sheetLessons[id];
 if(!source)return prior;
 const unitRows=so.data?.id===id&&so.data.units[u]?.[2];
 const items=source.filter(v=>v[0]===u&&scopeOf(id,u,v[1])===k);
 if(!items.length)return pack.sheetPool=prior;
 const added=[],match=practiceAffinity(pack);
 for(const [unit,index,prompt,choices,answer,reason,spec,sid] of items){
  const slide=unitRows&&lessonId(unitRows[index]?.[1]||'')!==sid?unitRows.findIndex(row=>lessonId(row[1])===sid):index;
  if(slide<0||scopeOf(id,unit,slide)!==k||personal&&slide!==i)continue;
  const lesson=slide===i?3:2,art=worksheetSketch(spec);
  if(spec&&!art)continue;
  const q={unit,slide,lesson,prompt,choices,answer,ex:reason,art,group:'lesson',topic:pack.name,
   source:(spec?'그림·자료 판독':'수업 활동지 응용')+(personal?' · 이 장 전용':lesson===3?' · 이 장':' · 같은 단원')};
  added.push({...q,affinity:match(q),grade:ratePractice(q,'lesson'),family:practiceCluster(q)})
 }
 if(!added.length)return pack.sheetPool=prior;
 const base=personal?prior.rows.filter(q=>q.slide==null||q.slide===i):prior.rows;
 const sig=intSeed((personal?'page-1|':'sheet-1|')+prior.sig+'|'+JSON.stringify(added.map(q=>[q.slide,q.prompt,q.choices,q.answer])));
 return pack.sheetPool={rows:base.concat(added),book:false,sig}
}
// 최초의 한 문항 판도 그때의 배열로 복구한다. 추가 문제는 장 주소가 일치할 때만 붙인다.
function withPageDrills(pack,prior){
 if(prior.book||pack.e.pack||typeof pageDrills==='undefined')return prior;
 if(pack.pagePool)return pack.pagePool;
 const {sid,u:unit,i:slide}=pack.e,extra=pageDrills[sid];
 if(!extra)return prior;
 const anchor=prior.rows.find(q=>q.unit===unit&&q.slide===slide&&q.lesson===3);
 if(!anchor)return prior;
 const match=practiceAffinity(pack);
 const added=extra.map(([prompt,choices,answer,ex,spec])=>{
  const art=worksheetSketch(spec);
  const q={unit,slide,lesson:3,prompt,choices,answer,ex,art,group:'lesson',topic:pack.name,
   source:(spec?'그림·자료 판독':'활동지 적용')+' · 이 장 전용'};
  return {...q,affinity:match(q),grade:ratePractice(q,'lesson'),family:practiceCluster(q)}
 });
 const sig=intSeed('drills-1|'+prior.sig+'|'+JSON.stringify(extra));
 return pack.pagePool={rows:prior.rows.concat(added),book:false,sig}
}
// 아직 보지 않은 문제 중 이 장의 문항을 우선한다.
function lessonPriority(q){
 if(q.slide!=null)return q.lesson===3?4:3;
 if(q.lesson||q.group==='focus'||q.group==='local')return 2;
 return q.group==='unit'?1:0
}
// 채점 후에만 장 제목과 링크를 공개한다. 코드 원문은 일반 슬라이드 문항과 섞지 않는다.
function slideReview(pack,q){
 if(pack.tier==='book'||pack.e.pack)return '';
 const e=pack.e;
 const ref=q.slide!=null?so.data?.units[q.unit]?.[2]?.[q.slide]:e.row;
 if(!ref?.[1])return '';
 const label=q.slide!=null?'문제가 나온 수업':lessonPriority(q)?'단원 수업':'선택한 수업';
 return '<div class="classBack">'+outLink(label+' · '+ref[0],ref[1])+(ref[2]&&q.slide!=null?outLink('이 장의 활동지',ref[2]):'')+'</div>'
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
   const selected=mix(fresh).sort((a,b)=>lessonPriority(rows[b])-lessonPriority(rows[a]))[0],at=r.deck.indexOf(selected);
   if(at>=0)r.deck[at]=r.deck[i];
   r.deck[i]=selected
  }
 }
 const code=drawKey(rows[r.deck[i]]);
 p.drawLog=[...history.filter(x=>x!==code),code].slice(-4096);
 r.shown=i;
 save(pack.e.scope)
}
