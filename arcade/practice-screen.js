'use strict';
function practiceStart(pack,r,g){
 if(!pack.school)return soloButton('r-begin',g,r?.prize?'새 판 시작':'게임 시작','prime');
 const pool=practicePool(pack),k=pack.e.scope;
 const choices=pool.book&&vaultCourse(k)==='automation'&&!bookAllowed(k)?autoFields.map((title,i)=>[i,title,bookIndexes(pack,i).length]).filter(x=>x[2]>=3):[];
 const section=choices.some(v=>v[0]===so.section)?so.section:r?.section||0;
 const max=practiceMax(pack,section),suggest=Math.min(8,max),sizes=[...new Set([4,8,12,20,...(pool.book?[40,60]:[]),max].filter(n=>n<=max))].sort((a,b)=>a-b);
 const label=pool.book?'원문 '+bookIndexes(pack,section).length+'문항 · 순서대로 순환':pool.rows.length+'문항 후보 · 새 문제 우선';
 return '<section class="practiceChoose"><div class="practiceTop"><b>한 판의 문제 수</b><small>'+label+'</small></div>'+
  (choices.length?'<label>기출 범위 <select id="practiceSection">'+choices.map(([i,v,n])=>'<option value="'+i+'" '+(i===section?'selected':'')+'>'+v+' · '+n+'문항</option>').join('')+'</select></label>':'')+
  '<div class="practiceSizes">'+sizes.map(n=>soloButton('r-size',n,(n===suggest?(r?.prize?'새 판 시작':'게임 시작')+' · ':'')+n+'문제',n===suggest?'prime':'')).join('')+'</div>'+
  '<small>'+(pool.book?'원래 보기를 유지합니다. 선택한 범위에서 한 바퀴 돌 때까지 이미 뽑은 문항을 건너뜁니다.':'8문제 이상 도전하면 정답 4개당 경험치 3을 더 받아요. 틀린 문제는 완주 뒤 다시 풀 수 있어요. '+(schoolNCS[k]?'자료와 지문을 읽고 근거를 찾으세요.':'이 장의 핵심과 과목 안의 응용 문제를 함께 풀어요.'))+'</small></section>'
}
function practiceBoost(pack,r){
 if(!r.deck||r.count<8)return 0;
 const correct=r.answers.reduce((n,a,i)=>n+Number(a===practiceQuestionAt(pack,r,i).answer),0);
 return Math.min(30,Math.floor(correct/4)*3)
}
document.addEventListener('change',event=>{
 if(event.target.id!=='practiceSection'||so.pack?.tier!=='book'||!openBookRows(so.k))return;
 so.section=Number(event.target.value);
 const host=event.target.closest('.practiceChoose');
 if(host)host.outerHTML=practiceStart(so.pack,so.arc,so.g);
 document.getElementById('practiceSection')?.focus({preventScroll:true})
});
function practiceNext(pack,r,score){
 if(!pack.school)return '';
 const k=pack.e.scope,level=pack.tier,review=r.count-score.correct;
 const target=score.score>=80?({h1:'h2',h2:'h3',h3:vaultFor(k)?'book':null})[level]:null;
 const cert=examTracks[k]?.type==='cert'?k:Object.keys(examTracks).find(x=>examTracks[x].parent===k&&examTracks[x].type==='cert');
 const link=target?'<a class="chip" href="'+retroPath(k,r.sid,r.g,r.stage,target)+'">'+tierName(target)+' 도전 ›</a>':'';
 return '<section class="practiceEnd"><b>'+(review?'다시 볼 문제 '+review+'개':'첫 답 모두 정답')+'</b><p>'+(score.score>=80?'다음 난이도나 실전에서 확인해 보세요.':'오답의 근거를 확인한 뒤 새 문제에 도전하세요.')+'</p><div class="row">'+
 (review?soloButton('r-review',0,'오답만 다시 풀기','prime'):'')+link+
 (cert?tag(esc(examTracks[cert].title)+' · 시험 연습',cert+'/cbt'):'')+'</div></section>'
}
// 별도 복습에서는 게임의 첫 답, 점수, 보상, 과제 제출 기록을 바꾸지 않는다.
function practiceReview(pack,r){
 const s=so.mend,q=retroQ(pack,r,s.queue[0]);
 const diagram=q.station?'<div class="labGraphic">'+machineDraw(machineOptions(q.station),[-1,-1],pack.tier,q.plan)+'</div>':'';
 let answers=drillButtons(q,q.order,s.pick,'r-mend');
 if(q.station){
  const others=toss(ramp(q.choices.length).filter(x=>x!==q.answer&&x!==r.answers[s.queue[0]]),rnd(r.seed+s.queue[0])).slice(0,2);
  const ids=toss([q.answer,r.answers[s.queue[0]],...others],rnd(r.seed+s.attempts));
  answers=drillButtons(q,ids,s.pick,'r-mend')
 }
 return '<section class="sCard rQuiz practiceMend"><div class="row"><b>오답 복습 · 남은 문제 '+s.queue.length+'개</b>'+soloButton('r-return',0,'결과로')+'</div><small>다시 틀리면 한 번 더 나와요. 처음 받은 점수는 그대로입니다.</small>'+
 (q.source?'<p>'+esc(q.source)+'</p>':'')+'<h2>'+esc(q.prompt)+'</h2>'+caseView(q)+(q.art||'')+diagram+answers+
 (s.pick>=0?answerRecord(q,s.pick)+'<p>'+esc(q.ex)+'</p>'+soloButton('r-next',0,s.queue.length===1&&s.pick===q.answer?'복습 마치기':'다음 문제','prime'):'')+'</section>'
}
function practiceReviewAction(cmd,n,pack,r){
 if(!pack.school||!r?.prize)return;
 if(cmd==='r-review'){
  const queue=ramp(r.count).filter(i=>r.answers[i]!==retroQ(pack,r,i).answer);
  if(!queue.length)return;
  so.mend={queue,pick:-1,attempts:0};so.mended=false
 }else if(cmd==='r-return')so.mend=null;
 else if(so.mend){
  const s=so.mend,q=retroQ(pack,r,s.queue[0]);
  if(cmd==='r-mend'&&s.pick<0&&natural(n,q.choices.length-1)){
   s.pick=n;answerFlash(n===q.answer)
  }else if(cmd==='r-next'&&s.pick>=0){
   const i=s.queue.shift();if(s.pick!==q.answer)s.queue.push(i);
   s.pick=-1;s.attempts++;
   if(!s.queue.length){so.mend=null;so.mended=true}
  }else return
 }else return;
 paintSolo();document.querySelector('.practiceMend,.practiceEnd')?.scrollIntoView({block:'center'})
}
