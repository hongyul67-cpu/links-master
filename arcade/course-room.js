'use strict';
// 학생용 과목 입구. 이 과목의 공개 목차와 단원 식별자를 그대로 쓴다.
function classLinks(fromClass=false){
 const {k,t,p,root}=so;
 if(t?.type==='cert')return '';
 const games=courseActivities(),a=p.courseTest;
 const badge=validCourseTest(a)&&a?(a.answers.length===a.size?'결과 '+a.score+'/'+a.size:a.answers.length+'/'+a.size+' 이어서'):'';
 return `<nav class="campLinks" aria-label="과목 활동">
 ${fromClass?'<a href="'+root+'/field" class="prime">대표 게임 · 단원 선택 ›</a>':tag('수업 슬라이드 · 차시',k+'/class')}
 ${games.length?tag('실습 훈련 '+games.length+'개',activityList(k,'all')):''}
 ${k==='drafting'?'':tag('종합시험'+(badge?' · '+badge:''),k+'/check')}
 </nav>`
}
function courseHome(){
 const {k,entries,root}=so,sets=new Map();
 for(const e of entries){
  if(!sets.has(e.book))sets.set(e.book,new Map());
  const book=sets.get(e.book);
  if(!book.has(e.u))book.set(e.u,[]);
  book.get(e.u).push(e)
 }
 const goto=e=>fieldPath(e.scope,e.sid)+'/select';
 const books=[...sets].map(([book,units],index)=>{
  const content=[...units.values()].map(rows=>{
   const first=rows[0],done=rows.filter(e=>lessonWon(profiles[e.scope],e.sid)).length;
   const slides=rows.map((e,i)=>`<div class="campLine"><strong>${lessonWon(profiles[e.scope],e.sid)?'✓ ':''}${shortCode(i+1)}　${esc(e.row[0])}</strong><div class="row">${outLink('슬라이드',e.row[1])}${e.row[2]?outLink('활동지',e.row[2]):''}${e.row[3]&&e.row[3]!==e.row[2]?outLink('인쇄',e.row[3]):''}<a class="chip" href="${goto(e)}">이 장 게임 ›</a></div></div>`).join('');
   return `<div class="campUnit"><div class="campLine"><b>${esc(first.name)}</b><div class="row">${outLink('수업 시작',first.row[1])}<a class="chip" href="${goto(first)}">단원 게임 ›</a></div></div><details><summary>차시별 자료 · ${rows.length}장${done?'　✓ '+done+'장 완료':''}</summary>${slides}</details></div>`
  }).join('');
  return `<details class="campBook" ${sets.size===1?'open':''}><summary><span>${shortCode(index+1)}　${esc(book)}</span> · ${units.size}단원</summary>${content}</details>`
 }).join('');
 const next=entries.find(e=>!lessonWon(profiles[e.scope],e.sid))||entries[0];
 return `<section class="sCard campus"><small>교사 슬라이드　/　학생 실습</small><h1>${esc(saveTitle(k))}</h1>
 ${next?'<div class="campLine"><div><small>수업 바로 열기</small><h3>'+esc(next.row[0])+'</h3></div><div class="row">'+outLink('수업 슬라이드',next.row[1])+'<a href="'+goto(next)+'" class="chip">같은 장 게임 ›</a></div></div>':''}
 ${classLinks(true)}${k==='drafting'?dlAcademy():''}
 <h2>수업 목차 <small>· ${new Set(entries.map(e=>e.u)).size}단원　${entries.length}장</small></h2>
 <p>필요한 단원부터 시작하세요. 차시별 자료를 펼치면 원하는 장과 활동지를 바로 열 수 있어요.</p>
 ${books||tag('영역 선택',k+'/field')}</section>`
}
// 공개 연습 은행에서만 출제. 각 단원을 골고루 뽑고 풀이 전에는 출처에 포함된 답을 가린다.
function courseDeck(s,seed){
 const random=rnd(seed),units=new Map(),seen=new Set(),rows=[],used=new Set();
 for(const e of s.entries){
  const key=e.u+'|'+e.scope;
  if(!units.has(key))units.set(key,[]);
  units.get(key).push(e)
 }
 const lists=toss([...units.values()],random).slice(0,15).map(group=>{
  const e=group[random(group.length)];
  const pack=applySchoolPack(fieldPack(s,e),e.scope,'h2');
  if(!pack)return [];
  return toss(practicePool(pack).rows.filter(q=>!q.station&&q.choices.length>=2&&q.choices.length<=8&&correctOptions(q).length&&q.prompt&&q.ex),random).map(q=>({q,e}))
 });
 function add(group,strict=true){
  for(const list of lists){
   if(rows.length>=30)return;
   for(const {q,e} of list){
    if(group&&!group.includes(q.group))continue;
    const id=practiceIdentity(q),family=q.pairKey||q.family;
    if(seen.has(id)||strict&&family&&used.has(family))continue;
    seen.add(id);if(family)used.add(family);
    const order=q.fixed?ramp(q.choices.length):toss(ramp(q.choices.length),random);
    rows.push({q,e,order});break
   }
  }
 }
 add(['local','focus','unit']);add(['exam','work','case','legacy']);add(['focus','case','work']);add(null);
 for(let n=0;n<30&&rows.length<30;n++){
  const before=rows.length;add(null,false);if(rows.length===before)break
 }
 const sig=intSeed(JSON.stringify(rows.map(({q,e,order})=>[e.sid,practiceIdentity(q),q.choices,correctOptions(q),order])));
 return {rows,sig}
}
function validCourseTest(a){
 return a==null||typeof a==='object'&&natural(a.seed,0xffffffff)&&natural(a.sig,0xffffffff)&&natural(a.size,30)&&a.size>0&&Array.isArray(a.answers)&&a.answers.length<=a.size&&a.answers.every(i=>natural(i,7))&&natural(a.score,a.answers.length)&&natural(a.best,100)
}
function courseTrial(s,seed){
 const deck=courseDeck(s,seed);if(!deck.rows.length)return;
 s.deck=deck;
 return {seed,sig:deck.sig,size:deck.rows.length,answers:[],score:0,best:s.p.courseTest?.best||0}
}
function coursePick(s,index,pick){
 const a=s.p.courseTest,item=s.deck?.rows[index];
 if(!item||!a||a.sig!==s.deck.sig||a.answers.length!==index||!item.order.includes(pick))return false;
 a.answers.push(pick);
 if(gameRight(item.q,pick))a.score++;
 if(a.answers.length===a.size)a.best=Math.max(a.best,Math.round(100*a.score/a.size));
 return true
}
function courseCheck(){
 const {k,p,root}=so;
 let a=p.courseTest;
 if(!so.deck&&a)so.deck=courseDeck(so,a.seed);
 const valid=a&&a.sig===so.deck.sig&&a.size===so.deck.rows.length;
 const header=`<div class="row">${tag('‹ 단원 게임',k+'/field')}${tag('수업 목차',k+'/class')}</div><h2>${esc(saveTitle(k))} · 종합시험</h2>`;
 const action=(label,key,n='')=>`<button type="button" class="prime" data-campus="${key}" data-at="${n}">${label}</button>`;
 if(!valid){
  so.newTest ||= courseTrial(so,Math.floor(Math.random()*4294967296));
  const n=so.newTest?.size;
  return '<section class="sCard campus">'+header+(n?`<p>${a?'문제가 바뀌어 새 시험으로 시작합니다. ':''}과목 전체에서 ${n}문제를 뽑아요. ${Math.ceil(n*.7)}개 이상 맞히면 통과합니다.</p><p>답을 하나 고른 뒤 확정하세요. 확정한 답은 바꿀 수 없고 마지막에 풀이를 함께 봅니다.</p>${action('종합시험 시작','go')}`:'<p>이 과목의 단원 게임에서 연습해 주세요.</p>')+'</section>'
 }
 const n=a.answers.length,rows=so.deck.rows;
 if(n===a.size){
  const wrong=rows.map(({q,e},i)=>{
   const answer=a.answers[i];if(gameRight(q,answer))return '';
   const local=['focus','local','unit'].includes(q.group);
   const href=local?fieldPath(e.scope,e.sid)+'/select':fieldPath(e.scope);
   return `<section class="sReview wrong"><b>${i+1}. ${esc(q.prompt)}</b>${caseView(q)}${q.art||''}<p>내 답　${esc(q.choices[answer])}</p><strong>정답　${esc(answerNames(q))}</strong><p>${esc(q.ex)}</p><a class="chip" href="${href}">${local?'해당 단원 게임':'과목 복습'} ›</a></section>`
  }).join('');
  return `<section class="sCard campus">${header}<h2>${a.score>=Math.ceil(n*.7)?'★ 통과':'한 번 더 도전'}　${a.score} / ${n}</h2><p>최고 기록　${a.best}%</p><div class="row">${action('새 문제로 다시 도전','again')}${tag('단원 게임으로',k+'/field')}</div>${wrong?'<h3>틀린 문제와 풀이</h3>'+wrong:'<p>모두 맞혔습니다!</p>'}</section>`
 }
 const {q,order}=rows[n];
 const choices=order.map((i,j)=>`<label><input type="radio" name="campPick" value="${i}"><span>${j+1}.　${esc(q.choices[i])}</span></label>`).join('');
 return `<section class="sCard campus">${header}<p>문제 ${n+1} / ${a.size}　·　${n}개 확정</p><progress max="${a.size}" value="${n}"></progress><h2 tabindex="-1" id="campPrompt">${esc(q.prompt)}</h2>${caseView(q)}${q.art||''}<fieldset aria-labelledby="campPrompt">${choices}</fieldset><button type="button" class="prime" disabled data-campus="answer" data-at="${n}">${n===a.size-1?'확정하고 결과 보기':'답 확정 · 다음 문제'}</button></section>`
}
document.addEventListener('change',ev=>{
 if(so.mode==='check'&&ev.target.matches('.campus input[name=campPick]'))ev.target.closest('.campus').querySelector('[data-campus=answer]').disabled=false
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('.campus [data-campus]');
 if(!b||!b.isConnected||so.mode!=='check'||so.hash!==location.hash)return;
 const {p,k}=so;
 if(b.dataset.campus==='answer'){
  const checked=b.closest('.campus').querySelector('input:checked');
  if(!checked||!coursePick(so,+b.dataset.at,+checked.value))return
 }else{
  const a=b.dataset.campus==='go'?so.newTest:courseTrial(so,Math.floor(Math.random()*4294967296));
  if(!a)return;p.courseTest=a;so.newTest=null
 }
 p.last=so.hash;save(k);paintSolo();scrollTo(0,0);document.querySelector('#campPrompt')?.focus({preventScroll:true})
});
