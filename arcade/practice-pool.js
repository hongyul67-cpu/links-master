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
 return [{prompt:def+' — 이 설명에 맞는 항목은?',choices:pairs.map(p=>p[0]),answer:i,ex},
 {prompt:'‘'+term+'’에 맞는 설명은?',choices:pairs.map(p=>p[1]),answer:i,ex}]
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
function practicePool(pack){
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
function bookIndexes(pack,section){
 const rows=practicePool(pack).rows;
 return ramp(rows.length).filter(i=>!section||bookTopics.get(rows[i])===section)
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
 const pool=practicePool(pack);
 return r.catalog===pool.sig&&r.deck.every(n=>n<pool.rows.length&&(n<0||!r.section||bookTopics.get(pool.rows[n])===r.section))
}
function choosePractice(p,pack,r,want,section=0){
 const {rows,book,sig}=practicePool(pack),k=pack.e.scope;
 if(!book||!natural(section,6)||bookIndexes(pack,section).length<3)section=0;
 const count=Math.min(practiceMax(pack,section),Math.max(3,want));
 const prior=Object.values(p.retro||{}).map(v=>v.run).filter(x=>x?.deck&&x.catalog===sig&&x.section===section&&x.tier===pack.tier).sort((x,y)=>y.start-x.start)[0];
 const rand=rnd(r.seed);
 r.catalog=sig;r.section=section;r.cycle=prior?.cycle??r.seed;r.cursor=0;
 if(book){
  const progress=p.bookTurns??={},last=progress[section];
  const saved=last?.[0]===sig&&natural(last[1],0xffffffff)&&natural(last[2],100000);
  if(saved)r.cycle=last[1];
  const ids=toss(bookIndexes(pack,section),rnd(r.cycle)),start=(saved?last[2]:prior?.cursor||0)%ids.length;
  r.deck=ramp(count).map(i=>ids[(start+i)%ids.length]);r.cursor=(start+count)%ids.length;
  progress[section]=[sig,r.cycle,r.cursor];
 }else{
  const prev=prior?.seen||[],order=toss(ramp(rows.length),rand);
  const age=new Map(prev.map((x,i)=>[x,i+1]));
  const rank=i=>(rows[i].affinity||0)+(rows[i].level===Number(pack.tier.slice(1))?4:0)+rand(8);
  const ranks=ramp(rows.length).map(rank);
  const familiesByRow=rows.map(q=>q.topic||q.source||q.group);
  const stems=rows.map(q=>(q.prompt+'|'+(q.cond||'')).replace(/[0-9.,]+/g,'#').replace(/\s/g,''));
  const patterns=new Set();
  const deck=[],families=new Map();
  const sequence={
    h1:['focus','focus','legacy case unit','work unit','focus concept','legacy case','unit work','exam work'],
    h2:['focus','legacy case','work','unit focus','case exam','legacy work','near concept','exam work'],
    h3:['case work','exam','work legacy','focus unit','exam work','legacy case','work','exam']
  }[pack.tier];
  for(let n=0;n<count-Number(r.lab);n++){
   const preferred=sequence[n%sequence.length].split(' '),used=new Set(deck);
   let best=-Infinity,take;
   for(const i of order){
    if(used.has(i))continue;
    const q=rows[i],group=q.group,topic=familiesByRow[i];
    const bias=schoolNCS[k]?pack.tier==='h3'?group==='exam'?200:0:pack.tier==='h2'&&group==='exam'?22:0:
      (preferred.includes(group)?35:0)+(group==='focus'&&n===0&&pack.tier!=='h3'?400:0);
    const closelyRelated=q.affinity>=5||group==='focus'||group==='unit'||group==='local';
    const difficulty=pack.tier==='h1'&&q.level===3?-15:pack.tier==='h3'&&group==='concept'?-15:0;
    const localBonus=group==='local'&&!age.has(i)&&n===(pack.tier==='h3'?0:1)?320:0;
    const score=bias+difficulty+localBonus+Math.min(28,ranks[i])+(closelyRelated?17:0)-(age.get(i)||0)*.3-(age.has(i)?90:0)
      -Math.min(16,(families.get(topic)||0)*4)-(patterns.has(stems[i])?58:0);
    if(score>best){best=score;take=i}
   }
   if(take==null)throw Error('practice pool');
   deck.push(take);patterns.add(stems[take]);const tag=familiesByRow[take];families.set(tag,(families.get(tag)||0)+1)
  }
  r.seen=[...prev.filter(n=>!deck.includes(n)),...deck].slice(-80);
  if(r.lab)deck.splice(pack.tier==='h3'?0:1,0,-1);
  r.deck=deck
 }
 r.count=r.deck.length;r.answers=Array(r.count).fill(-1)
}
function practiceQuestionAt(pack,r,i){
 const n=r.deck[i],q=n===-1?labSchedule(pack,r,i):practicePool(pack).rows[n];
 const order=q.fixed?ramp(q.choices.length):toss(ramp(q.choices.length),rnd(intSeed([r.seed,i,r.stage].join('/'))));
 return {...q,order}
}
