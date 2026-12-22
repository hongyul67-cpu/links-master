'use strict';
// 게임용 공개 연습과 코드로 연 원문을 분리. 저장 기록에는 문항 번호, 회전 위치, 첫 답만 남긴다.
const practiceArchives={
 automation:['plc','drawing','symbol','elements'],sequence:['plc'],electromechanics:['plc'],
 drafting:['drawing','projection','symbol'],projection:['projection','drawing'],
 'drawing-symbols':['symbol','material','welding'],cad:['drawing','projection','symbol'],
 materials:['metal','material'],welding:['welding'],machining:['symbol','metal'],cnc:['symbol','drawing'],
 assembly:['elements','symbol'],'machine-elements':['elements','symbol'],'heat-treatment':['heat','metal']
};
const classPracticeCache=new Map();
function practiceGroupsFor(k){
 if(classPracticeCache.has(k))return classPracticeCache.get(k);
 const id=examTracks[k]?.parent||k,units=practiceList(k);
 const bank=[],items=new Set();
 function put(q,type,source,topic=''){
  if(!q?.prompt||!q.ex||!Array.isArray(q.choices)||!q.choices[q.answer]||q.choices.length<3||q.choices.length>5||new Set(q.choices).size!==q.choices.length)return;
  const sig=practiceIdentity(q);
  if(items.has(sig))return;
  items.add(sig);
  bank.push({...q,group:type,topic:q.topic||topic,source:q.source||source})
 }
 for(const q of [...practiceCasesFor(k),...shiftPractice(k)])put(q,'work',q.source);
 for(const name of practiceArchives[id]||[])for(const [prompt,choices,answer,ex,src] of classArchive[name]){
  put({prompt,choices,answer,ex},'legacy',src+' · 기존 게임',src)
 }
 for(const u of units){
  const ps=u.pairs;
  if(!ps||ps.length!==4)continue;
  if(u.u)for(const q of [...stationPapers(u.u),...crossChecks(u.u)])put(q,'work',q.source,u.name);
  for(let i=0;i<4;i++){
   if(u.u&&scenes[u.key]){
    const q=trialQuestion(u.u,{mode:1,i:0,queue:[i+4]});
    put({...q,answer:i},'case',u.name+' · 적용',u.name)
   }
   if(u.u)for(const n of [i,i+4]){
    const q=question(u.u,n);
    put({...q,answer:i},n>=4&&['ohm','scale','truth'].includes(u.key)?'work':'concept',u.name+' · 단원 전투',u.name)
   }
   else for(const q of practicePairQs(ps,i))put(q,'concept',u.name+' · 복습',u.name)
  }
 }
 const keys=examTracks[k]?[k]:Object.keys(examTracks).filter(x=>examTracks[x].type==='cert'&&examTracks[x].parent===k);
 for(const key of keys){
  const label=examTracks[key].title;
  for(const q of examBank(key)){
   if(q.case||q.work||q.trade||q.shift||q.lab)put(q,'exam',label+' · 연습',label)
  }
 }
 for(const q of machinePapers(k))put(q,'work',machineName(k)+' · 실습');
 for(const q of labQuestions(labPages[k]||shopCases[k]?k:id))put(q,'case',saveTitle(k)+' · 현장');
 classPracticeCache.set(k,bank);return bank
}
function practiceIdentity(q){
 return [q.prompt,q.cond||'',q.table?JSON.stringify(q.table):'',q.art||''].join('|').replace(/\s+/g,'').toLowerCase()
}
function practicePairQs(pairs,i){
 const [term,def]=pairs[i],ex=term+' · '+def;
 return [{pairKey:term,prompt:def+' — 이 설명에 맞는 항목은?',choices:pairs.map(p=>p[0]),answer:i,ex},
 {pairKey:term,reverseOf:[pairs,i],prompt:'‘'+term+'’에 맞는 설명은?',choices:pairs.map(p=>p[1]),answer:i,ex}]
}
function practiceAffinity(pack){
 const words=new Map();
 function note(str,n){
  const parts=String(str).toLowerCase().match(/[가-힣a-z0-9]{2,}/g)||[];
  for(const x of parts){
   if(/^(작업|관찰|정리|수업|기초|기본|설명|실습|찾기|읽기|확인|이론|단계|시작|단원|마무리|자동화설비|모듈)$/.test(x))continue;
   words.set(x,Math.max(n,words.get(x)||0))
  }
 }
 note(pack.title,6);note(pack.name,3);for(const p of pack.pairs)note(p[0],4);
 return q=>{
  let s=0;
  const text=[q.topic,q.prompt,q.cond,q.choices?.[q.answer]].join(' ').toLowerCase().replace(/\s/g,'');
  for(const [w,n] of words)if(text.includes(w))s+=n;
  if(lineLessons(pack)&&/선읽기|외형선|숨은선|중심선|일점쇄선|선의 굵기/.test(text))s+=14;
  return s
 }
}
function oldPracticePool(pack){
 if(pack.expanded)return pack.expanded;
 const k=pack.e.scope;
 if(pack.tier==='book'){
  const rows=pack.school.bank;
  // 같은 과목의 다른 장에서도 원문 회전 위치를 유지한다.
  const sig=intSeed('book-v1|'+JSON.stringify(rows));
  return pack.expanded={rows,sig,book:true}
 }
 const rows=[],seen=new Set(),match=practiceAffinity(pack);
 function add(q,group,source){
  if(!q?.prompt||!q.ex||!q.choices?.[q.answer]||q.choices.length<3||q.choices.length>5||new Set(q.choices).size!==q.choices.length)return;
  const id=practiceIdentity(q);
  if(seen.has(id))return;
  seen.add(id);rows.push({...q,group,source:source||q.source,affinity:match(q)})
 }
 const ncs=schoolNCS[k];
 if(ncs){
  const hard=new Set(curatedNCS(k));
  for(const q of [...newNCS(k),...pack.school.data,...hard,...ncs]){
   const advanced=hard.has(q)||q.shift||q.table||q.cond?.length>75||q.lab;
   add(q,advanced?'exam':'concept',q.source||saveTitle(k)+' · 자료 해석')
  }
 }else{
  const used=new Set();
  function concepts(ps,src,group){
   const id=JSON.stringify(ps);if(!ps||used.has(id)||ps.length<3||ps.length>4)return;
   used.add(id);
   for(let i=0;i<ps.length;i++)for(const q of practicePairQs(ps,i))add(q,group,src);
  }
  concepts(pack.pairs,pack.name+' · 핵심','focus');
  // 같은 단원의 연결·오류 찾기 문제를 과목 전체 문제보다 앞에 배치한다.
  const seed=intSeed(pack.e.sid+'|'+pack.name);
  const applied=lessonCase(pack,seed,pack.tier);
  add(applied,'local',pack.name+' · 수업 기록');
  if(pack.tier!=='h1')add(labRecords(pack,seed),'local',pack.name+' · 인수 검사');
  const material=pack.material;
  if(material?.chapters&&!pack.e.pack){
   const unit=material.chapters[pack.e.u];
   if(!examTracks[k]){
    concepts(unit[1],pack.name+' · 단원','unit');
    for(const ps of Object.values(unit[2]||{}))concepts(ps,pack.name+' · 같은 단원','unit')
   }
  }
  for(const q of practiceGroupsFor(k))add(q,q.group,q.source);
  for(const q of pack.school.bank)add(q,'case',saveTitle(k)+' · 적용');
  for(const q of pack.school.trade||[])add(q,'exam',saveTitle(k)+' · 자격 연습');
  if(material?.chapters&&!examTracks[k]){
   // 같은 수업 묶음 또는 공통 개념이 있는 단원으로 넓힌다.
   const near=material.chapters.map(([title,ps],i)=>({title,ps,i,rank:match({prompt:title+' '+ps.map(p=>p[0]).join(' ')})}))
    .filter(c=>c.i!==pack.e.u&&c.rank>0).sort((a,b)=>b.rank-a.rank).slice(0,4);
   for(const entry of near)concepts(entry.ps,entry.title+' · 연결 단원','near')
  }
 }
 const sig=intSeed('practice-2|'+pack.ver+'|'+rows.map(q=>practiceIdentity(q)+'~'+q.choices.join('|')+'~'+q.answer).join('\n'));
 return pack.expanded={rows,sig,book:false}
}
// 원본 회차와 기존 진도의 번호는 유지한다. 새 원문 연습은 같은 자료·보기·정답의 공백 차이만 합친다.
// 기호, 소수점, H/h, O/X와 같은 유의미한 차이를 보존한다. 띄어쓰기 문항은 원형을 비교한다.
function bookSelection(rows,section=0){
 const indices=[],known=new Set();
 for(let i=0;i<rows.length;i++){
  const q=rows[i];
  if(section&&bookTopics.get(q)!==section)continue;
  const sensitive=/띄어|띄워|공백|수식|입력식|[a-z]{3,}\s+[a-z]{2,}/i.test(q.prompt);
  const clean=v=>sensitive?cleanPractice(v):String(v??'').normalize('NFC').replace(/\s+/g,'');
  const options=q.choices.map(clean);
  const id=JSON.stringify([clean(q.prompt),clean(q.cond),q.table,q.figures,options[q.answer],options.sort()]);
  if(!known.has(id)){known.add(id);indices.push(i)}
 }
 return indices
}
function bookIndexes(pack,section){
 const pool=practicePool(pack);
 const lists=pool.lists??=new Map();
 if(!lists.has(section))lists.set(section,bookSelection(pool.rows,section));
 return lists.get(section).slice()
}
function practiceMax(pack,section=0){
 const c=practicePool(pack);
 return c.book?Math.min(60,bookIndexes(pack,section).length):Math.min(20,c.rows.length+Number(hasMachine(pack.e.scope)))
}
function validPracticeRun(r){
 if(r.deck==null)return r.count<=4;
 return !!r.tier&&Array.isArray(r.deck)&&r.deck.length===r.count&&new Set(r.deck).size===r.count&&
  natural(r.catalog,0xffffffff)&&natural(r.section,6)&&natural(r.cursor,100000)&&natural(r.cycle,0xffffffff)&&
  (r.tier==='book'||r.count<=20)&&r.deck.every((x,i)=>r.lab&&i===(r.tier==='h3'?0:1)?x===-1:natural(x,100000))&&
  (r.seen==null||Array.isArray(r.seen)&&r.seen.length<=80&&r.seen.every(x=>natural(x,100000)))
}
function practiceCompatible(pack,r){
 if(!r.deck)return schoolCount(pack)===r.count;
 if(!pack.school||!validPracticeRun(r))return false;
 const pool=restoredPool(pack,r);
 return r.catalog===pool.sig&&r.deck.every(n=>n<pool.rows.length&&(n<0||!r.section||bookTopics.get(pool.rows[n])===r.section))
}
function choosePractice(p,pack,r,want,section=0){
 const {rows,book,sig}=practicePool(pack),k=pack.e.scope;
 if(!book||!natural(section,6)||bookIndexes(pack,section).length<3)section=0;
 const count=Math.min(practiceMax(pack,section),Math.max(3,want));
 const rand=rnd(r.seed);
 r.catalog=sig;r.section=section;r.cycle=r.seed;r.cursor=0;r.shuffle=true;
 const {list,seen}=drawOrder(p,pack,practicePool(pack),section);
 if(book){
  const used=new Set(seen),last=seen.at(-1);
  const order=toss(list,rand).sort((a,b)=>Number(used.has(a))-Number(used.has(b))||Number(a===last)-Number(b===last));
  r.deck=order.slice(0,count)
 }else{
  const deck=chooseReviewed(rows,pack,count-Number(!!r.lab),seen,rand);
  if(r.lab)deck.splice(pack.tier==='h3'?0:1,0,-1);
  r.deck=deck
 }
 r.count=r.deck.length;r.answers=Array(r.count).fill(-1)
}
// 과목이 다른데 발문이 같았던 네 쌍은 화면에서 작업 맥락을 구분한다.
// 문제를 뽑은 후에만 적용해 저장한 판과 출제 기록, 정답 위치를 유지한다.
const lessonWording={
 'itq-excel':{
  '답안 전송 직전에 반드시 해야 하는 것은?':'엑셀 생산일보에서 합계 수식을 고쳤다. 수정한 값까지 답안 파일에 반영하려면 전송 직전에 무엇을 해야 하는가?',
  '막대가 그려지는 안쪽 네모 영역의 이름은?':'엑셀 생산량 차트에서 제목과 범례는 그대로 두고 막대 뒤쪽의 바탕색만 바꾸려 한다. 어느 영역을 선택할까?'
 },
 'itq-presentation':{
  '답안 전송 직전에 반드시 해야 하는 것은?':'발표 자료의 마지막 슬라이드에서 오탈자를 바로잡았다. 이전 파일이 제출되지 않도록 전송 전에 할 작업은?',
  '막대가 그려지는 안쪽 네모 영역의 이름은?':'발표 슬라이드에서 차트 전체 크기를 유지한 채 막대가 놓이는 안쪽 공간을 넓히려면 어느 부분의 크기를 조절해야 할까?',
  '차트 제목의 그림자를 지정하는 곳은?':'파워포인트 슬라이드에서 차트 제목에만 오른쪽 아래 방향으로 그림자를 주려 한다. 어느 메뉴를 열까?'
 },
 'itq-hangul':{
  '차트 제목의 그림자를 지정하는 곳은?':'한글 문서의 차트 제목을 선택했다. 제목에 그림자 효과를 넣을 때 사용할 설정 경로는?'
 },
 'computer-skills-1':{
  '매크로 이름으로 쓸 수 없는 것은?':'분기별 판매량 집계를 자동화하려 한다. 다음 중 매크로를 기록할 때 이름 규칙에 어긋나는 것은?'
 },
 'computer-skills-2':{
  '매크로 이름으로 쓸 수 없는 것은?':'인쇄 준비 과정을 매크로로 저장하려 한다. 다음 이름 후보 중 수정해야 하는 것은?'
 }
};
function practiceQuestionAt(pack,r,i){
 const n=r.deck[i],raw=n===-1?labSchedule(pack,r,i):restoredPool(pack,r).rows[n];
 const base=pack.tier==='book'?raw:incidentPractice(pack.e.scope,raw);
 const prompt=base.lesson&&pack.tier!=='book'&&lessonWording[pack.e.scope]?.[base.prompt];
 const q=typeof prompt==='string'?{...base,prompt}:base;
 const order=q.fixed?ramp(q.choices.length):toss(ramp(q.choices.length),rnd(intSeed([r.seed,i,r.stage].join('/'))));
 // 진행 중인 판의 식별값은 건드리지 않고 다섯 팀의 검사 순서를 읽기 쉽게 표시한다.
 if(q.checkedItem&&/^[1-5]번째 순서는\?$/.test(q.prompt)&&q.cond.includes('다섯 팀이')){
  const place=['첫','두','세','네','다섯'][Number(q.prompt[0])-1]+' 번째';
  const cond=q.cond.replaceAll('은(는)','는').replaceAll('이(가)','가');
  const prompt=place+'로 검사를 받는 팀은?';
  return {...q,order,cond,prompt,ex:q.ex.split('. ')[0]+'. '+place+'로 검사를 받는 팀은 '+q.choices[q.answer]+'팀이다.'}
 }
 return {...q,order}
}
