'use strict';
function practiceStart(pack,r,g){
 if(!pack.school)return soloButton('r-begin',g,r?.prize?'새 판 시작':'게임 시작','prime');
 const pool=practicePool(pack),k=pack.e.scope;
 const choices=pool.book&&vaultCourse(k)==='automation'&&!bookAllowed(k)?autoFields.map((title,i)=>[i,title,bookIndexes(pack,i).length]).filter(x=>x[2]>=3):[];
 const section=choices.some(v=>v[0]===so.section)?so.section:r?.section||0;
 const max=practiceMax(pack,section),suggest=Math.min(8,max),sizes=[...new Set([4,8,12,20,...(pool.book?[40,60]:[]),max].filter(n=>n<=max))].sort((a,b)=>a-b);
 const label=pool.book?'원문 '+bookIndexes(pack,section).length+'문항 · 무작위 · 중복 제외':pool.rows.length+'문항 후보 · 안 본 문제부터 무작위';
 const guide={h1:'먼저 개념을 확인하고 같은 단원의 판단 문제를 풀어요.',h2:'두 조건을 대조하고 작업 기록에서 오류를 찾아요.',h3:'수치와 조건을 함께 따져 판정하세요. 80점부터 다음 도전을 추천해요.'}[pack.tier];
 return '<section class="practiceChoose"><div class="practiceTop"><b>한 판의 문제 수</b><small>'+label+'</small></div>'+
  (choices.length?'<label>기출 범위 <select id="practiceSection">'+choices.map(([i,v,n])=>'<option value="'+i+'" '+(i===section?'selected':'')+'>'+v+' · '+n+'문항</option>').join('')+'</select></label>':'')+
  '<div class="practiceSizes">'+sizes.map(n=>soloButton('r-size',n,(n===suggest?(r?.prize?'새 판 시작':'게임 시작')+' · ':'')+n+'문제',n===suggest?'prime':'')).join('')+'</div>'+
  '<small>'+(pool.book?'문제와 보기는 원문 그대로입니다. 공백 차이만 있는 중복을 빼고, 선택한 범위를 한 바퀴 돌 때까지 새 문제를 냅니다.':guide+' 8문제부터 정답 4개당 경험치 +3. 완주하면 오답만 다시 풀 수 있어요.')+'</small></section>'
}
function practiceBoost(pack,r){
 if(!r.deck||r.count<8)return 0;
 const correct=r.answers.reduce((n,a,i)=>n+Number(gameRight(retroQ(pack,r,i),a)),0);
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
 const next=s.pick>=0?turnAdvance(gameRight(q,s.pick),soloButton('r-next',0,s.queue.length===1&&gameRight(q,s.pick)?'복습 마치기':'다음 문제','prime')):'';
 return next+'<section class="sCard rQuiz practiceMend"><div class="row"><b>오답 복습 · 남은 문제 '+s.queue.length+'개</b>'+soloButton('r-return',0,'결과로')+'</div><small>다시 틀리면 한 번 더 나와요. 처음 받은 점수는 그대로입니다.</small>'+
 (q.source?'<p>'+esc(q.grade?'오답 · '+practiceLabels[q.grade]:q.source)+'</p>':'')+taskContext(q)+'<h2>'+esc(q.prompt)+'</h2>'+caseView(q)+(q.art||'')+diagram+answers+
 (s.pick>=0?answerRecord(q,s.pick,s.mask)+'<p>'+esc(q.ex)+'</p>'+questionFeedback(pack.e.scope,q,gameRight(q,s.pick),pack.title,s.pick,s.mask,pack)+slideReview(pack,q):'')+'</section>'
}
function practiceReviewAction(cmd,n,pack,r,mask=0){
 if(!pack.school||!r?.prize)return;
 if(cmd==='r-review'){
  const queue=ramp(r.count).filter(i=>!gameRight(retroQ(pack,r,i),r.answers[i]));
  if(!queue.length)return;
  so.mend={queue,pick:-1,attempts:0};so.mended=false
 }else if(cmd==='r-return')so.mend=null;
 else if(so.mend){
  const s=so.mend,q=retroQ(pack,r,s.queue[0]);
  if(cmd==='r-mend'&&s.pick<0&&natural(n,q.choices.length-1)){
   s.pick=n;s.mask=mask;answerFlash(gameRight(q,n))
  }else if(cmd==='r-next'&&s.pick>=0){
   const i=s.queue.shift();if(!gameRight(q,s.pick))s.queue.push(i);
   s.pick=-1;s.attempts++;
   if(!s.queue.length){so.mend=null;so.mended=true}
  }else return
 }else return;
 paintSolo();
 if(so.mend)document.querySelector('.practiceMend')?.scrollIntoView({block:'start'});
 else showGameResult()
}
