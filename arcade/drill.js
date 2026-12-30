'use strict';
// 주제별 4개 개념. 앞 단계에서 맞힌 개념만 난이도가 오르며 오답은 대기열 뒤로 간다.
function tracksFor(k,topic){
 if(examTracks[k])return [k];
 const all=Object.keys(examTracks).filter(x=>examTracks[x].type==='cert');
 const priority={measure:'cert-metal',fit:'cert-design',weld:'cert-tig',wmark:'cert-tig',plc:'cert-auto',part:'cert-electric'}[topic];
 if(priority)return [priority];
 return all.filter(x=>examTracks[x].keys.includes(topic)&&examTracks[x].parent===k)
  .concat(all.filter(x=>examTracks[x].keys.includes(topic)&&examTracks[x].parent!==k),
          all.filter(x=>examTracks[x].parent===k&&!examTracks[x].keys.includes(topic)))
}
function practiceList(k){
 const t=examTracks[k],keys=t?.keys||COURSES[k]?.units.map(x=>x.id)||[k];
 const packs=keys.map(key=>{
  const u=allUnits.find(u=>u.id===key),pairs=topicPairs(key);
  return {key,u,pairs,name:u?.name||pairs.slice(0,2).map(pair=>pair[0]).join(' · '),track:tracksFor(k,key)[0]}
 });
 if(t?.type==='basic'){
  const n=['basic-kor','basic-eng','basic-math'].indexOf(k);
  const labels=['문장의 뼈대','맞춤법','띄어쓰기','중심 문장','낱말 뜻','문단 요약','단순현재','영어 어순','시제','의문문','전치사','문장 속 단어','분수와 백분율','계산 순서','일차방정식','넓이와 부피','비례와 단위','그래프'];
  for(let i=n*6;i<n*6+6;i++)packs.push({key:'lesson'+(i+1),pairs:basicLessons[i],name:labels[i],track:k})
 }
 return packs
}
const drillKey=(k,n)=>'#solo/'+k+'/drill/'+n;
const drillRank=d=>d?.rank.reduce((a,b)=>a+b,0)||0;
const newDrill=()=>({work:true,rank:[0,0,0,0],wait:[0,0,0,0],errors:[0,0,0,0],cursor:Math.floor(Math.random()*4),turn:0,pick:-1,rounds:0,tests:0,step:0,testsThis:0,redo:0,exam:-1,seed:Math.floor(Math.random()*4294967296)});
function validStudy(p){
 if(p.studyFocus!=null&&!natural(p.studyFocus,31))return false;
 if(p.study==null)return true;
 const vector=(a,max)=>Array.isArray(a)&&a.length===4&&a.every(x=>natural(x,max));
 return typeof p.study==='object'&&Object.keys(p.study).length<=32&&Object.entries(p.study).every(([key,d])=>/^[a-z0-9-]{1,28}$/.test(key)&&d&&(d.work==null||typeof d.work==='boolean')&&vector(d.rank,3)&&vector(d.wait)&&vector(d.errors)&&natural(d.cursor,3)&&natural(d.turn)&&natural(d.rounds)&&natural(d.tests)&&natural(d.testsThis)&&natural(d.step,2)&&natural(d.redo,7)&&natural(d.seed,0xffffffff)&&(d.pick===-1||natural(d.pick,3))&&(d.exam===-1||natural(d.exam,3)))
}
function practiceQuestion(pack,i,stage,reverse=false){
 const {pairs,u,key}=pack,[name,def]=pairs[i];
 if(!stage&&key==='lines')return {...question(u,i),answer:i};
 if(!stage)return {prompt:'설명에 맞는 항목은?　'+def,choices:pairs.map(a=>a[0]),answer:i,ex:name+' · '+def};
 if(reverse&&stage===2&&u&&scenes[key])return {prompt:'‘'+name+'’에 해당하는 현장 기록을 찾으세요.',choices:scenes[key],ex:name+' · '+def,answer:i};
 if(stage===2&&u&&scenes[key]&&key!=='scale')return {...trialQuestion(u,{mode:1,i:0,queue:[i+4]}),answer:i};
 if(stage===2&&u)return {...question(u,i+4),answer:i};
 if(stage===2){
  const options=pairs.map(([term,meaning],j)=>term+' — '+(i===j?meaning:pairs[ramp(4).filter(n=>n!==i)[(ramp(4).filter(n=>n!==i).indexOf(j)+1)%3]][1]));
  return {prompt:'작업 기록에서 서로 바르게 연결된 한 쌍을 찾으세요.',choices:options,ex:name+' · '+def,answer:i}
 }
 return {prompt:'‘'+name+'’에 알맞은 설명은?',choices:pairs.map(a=>a[1]),answer:i,ex:name+' · '+def}
}
function trialSet(pack,k,d){

 if(schoolNCS[k])return ncsFour(k,d.seed+d.rounds).slice(0,3);
 const track=pack.track,cases=[],include=q=>{if(q&&!cases.some(t=>t[0]===q[0]))cases.push(q)};
 let story;
 include(fieldCases[pack.key]);
 if(!track||!examTracks[k]&&!fieldCases[pack.key]){
  const [intro,field,journal,prompt,a,b,c,ex]=incident(k);
  story=[prompt,a,b,c,ex];story.cond=[intro,field,journal].join('\n');include(story)
 }
 if(track){
  const bank=practiceCases[track],idx=pack.key.startsWith('lesson')?(Number(pack.key.slice(6))-1)%6*2:(d.rounds-1);
  include(bank[Math.max(0,idx)%bank.length]);
  const rest=examTracks[track].keys.filter(t=>fieldCases[t]&&t!==pack.key);
  if(rest.length)include(fieldCases[rest[(d.rounds-1)%rest.length]]);
  if(bank.length>1)include(bank[(idx+1)%bank.length])
 }
 // 기초·NCS는 기능사 과목에 섞지 않는다. 두 번째 소재는 같은 연습실에서 고른다.
 if(cases.length<3&&track){
  const related=practiceList(track).filter(t=>t.key!==pack.key);
  for(const topic of related){
   if(cases.length===3)break;
   const q=practiceQuestion(topic,(d.rounds+cases.length)%4,topic.u?2:1);
   include([q.prompt,q.choices[q.answer],...q.choices.filter((_,i)=>i!==q.answer),q.ex])
  }
 }
 const drills=cases.slice(0,3).map(q=>({prompt:q[0],choices:q.slice(1,-1),answer:0,ex:q.at(-1),cond:q===story?story.cond:''}))
 if(d.work&&hasMachine(k)){
  const practice=toss(machinePapers(k),rnd(intSeed([k,pack.key,d.seed,d.rounds].join('/'))));
  return [drills[0],...practice.slice(0,2)]
 }
 return drills
}
const examTrial=(pack,k,d)=>trialSet(pack,k,d)[d.step];
function nextTrial(d,len){
 if(d.exam<0)return -1;
 if(d.step+1<len&&d.testsThis<=d.step+1)return d.step+1;
 return ramp(len).find(i=>d.redo&(1<<i))??-1
}
function requeue(d){
 const possible=ramp(4).filter(i=>d.rank[i]<3);
 if(!possible.length)return;
 // 남은 개념이 하나일 때는 바로 재도전할 수 있다.
 const priority=toss(ramp(4),rnd(intSeed(d.seed+'-'+d.turn)));
 const score=i=>Math.max(d.wait[i]-d.turn,0)*1000+d.rank[i]*10+priority.indexOf(i);
 d.cursor=possible.sort((a,b)=>score(a)-score(b))[0];d.pick=-1
}
function drillMark(p,d,i,q=null){
 if(!natural(i,3)||d.pick!==-1||drillRank(d)===12)return false;
 const idx=d.cursor;d.pick=i;d.turn++;
 if(q?gameRight(q,i):idx===i){
  d.rank[idx]++;d.wait[idx]=d.turn+1;p.xp+=3;p.metal++;gainCompanion(p,3);
  if(drillRank(d)===12){d.rounds++;p.wins++;p.metal+=4}
 }else{d.errors[idx]++;d.wait[idx]=d.turn+2}
 return true
}
function markTrial(p,d,i,q){
 if(d.exam!==-1||!natural(i,q.choices.length-1)||drillRank(d)!==12||d.pick!==-1)return false;
 d.exam=i;d.tests++;d.testsThis++;
 if(!gameRight(q,i))d.redo|=1<<d.step;
 else d.redo&=~(1<<d.step);
 if(gameRight(q,i)){p.metal+=6;p.xp+=10;gainCompanion(p,10)}
 return true
}
// 단원 전투·수호자전에서 익힌 개념도 같은 과목의 실전 도전에 반영한다.
function fieldCredit(p,pack,answers,reverse=false){
 if(!pack||!answers?.length)return 0;
 const records=p.study??={},d=records[pack.key]??=newDrill(),before=drillRank(d);
 if(before===12)return 0;
 if(reverse)d.reverse=true;
 for(const value of answers){
  const i=value>=0?value:-1-value;
  if(!natural(i,3)||d.rank[i]===3)continue;
  d.turn++;
  if(value>=0)d.rank[i]++;
  else d.errors[i]++;
  d.wait[i]=d.turn+1
 }
 if(drillRank(d)===12)d.rounds++;
 d.pick=-1;requeue(d);
 return drillRank(d)-before
}
function fieldLink(k,n,p){
 const pack=practiceList(k)[n];if(!pack||!p)return '';
 const d=p.study?.[pack.key],rank=drillRank(d),track=examTracks[pack.track];
 const label=rank===12?(d.exam>=0&&nextTrial(d,trialSet(pack,k,d).length)<0?'★ 실전 통과':'실전 열기 ›'):'반복 훈련 '+rank+'/12 ›';
 return `<a class="${rank===12?'prime':'chip'}" href="${drillKey(k,n)}">${esc(track?.title||pack.name)} · ${label}</a>`
}
function drillOrigin(){
 const item=so.entries?.find(e=>e.sid===so.lev&&e.scope===so.k);
 return item?{end:'/'+item.sid,html:`<div class="sNav">${tag('← 이 장으로',so.k+'/'+item.sid)}${outLink('수업 설명',item.row[1])}<small>${esc(item.row[0])}</small></div>`}:{end:'',html:''}
}
function drillMenu(){
 const {k,p,root}=so,packs=practiceList(k);
 return drillOrigin().html+`<section class="sCard"><h1>${saveTitle(k)} · 반복 훈련</h1><p>개념 찾기 → 뜻 설명 → 응용 → 실전 도전. 단원 전투 완주와 수호자전 정답도 인정해요. 맞힌 개념부터 단계가 올라갑니다. 틀린 문제는 다른 개념을 연습한 뒤 다시 등장해요.</p></section>
 <section class="sGrid">${packs.map((pack,i)=>{
  const d=p.study?.[pack.key];
  return `<a class="sCard" href="${drillKey(k,i)}${drillOrigin().end}"><small>🎮 ${shortCode(i+1)}　 ${pack.track?saveTitle(pack.track):'과목 실전'}</small><h3>${esc(pack.name)}</h3><meter value="${drillRank(d)}" max="12"></meter><span>${drillRank(d)} / 12　·　${d?.rounds||0}회 완주 ›</span></a>`
 }).join('')}</section>${tag('과목으로',k)}`
}
function multipleButtons(q,order,cmd){
 return '<fieldset class="multiPick"><legend>복수 정답 · 맞는 보기 하나 또는 여러 개를 선택하세요.</legend><small>고른 보기 중 틀린 답이 있으면 오답이에요.</small><div class="drillAnswers">'+
 order.map((v,j)=>'<label><input type="checkbox" value="'+v+'"><span>'+'①②③④⑤'[j]+'　'+esc(q.choices[v])+'</span></label>').join('')+
 '</div>'+soloButton(cmd,0,'선택한 답 확인','prime',true)+'</fieldset>'
}
document.addEventListener('change',e=>{
 if(!e.target.matches?.('.multiPick input'))return;
 const box=e.target.closest('.multiPick');
 box.querySelector('button').disabled=!box.querySelector('input:checked')
});
function noteCheck(){
 const q=noteQuestion(),picked=so.notePick;
 return '<div class="noteCheck"><b>도면 주기 확인 · 점수와 별도</b><p>'+esc(q.prompt)+'</p>'+
 (picked?answerRecord(q,picked.pick,picked.mask)+'<p>'+esc(q.ex)+'</p>':drillButtons(q,q.order,-1,'f-note'))+'</div>'
}
function noteQuestion(){
 return drawingAnswers({prompt:'도형만으로 표시하기 힘든 추가 작업 조건',choices:['형상','치수','주기'],answer:2,order:[1,2,0]})
}
function drillButtons(q,order,pick,cmd){
 if(pick<0&&['r-pick','r-mend','f-pick','f-note','i-pick'].includes(cmd)&&correctOptions(q).length>1)return multipleButtons(q,order,cmd);
 return `<div class="drillAnswers">${order.map((v,j)=>soloButton(cmd,v,'①②③④⑤'[j]+'　'+esc(q.choices[v]),pick<0?'':gameRight(q,v)?'sActive':v===pick?'drillBad':'',pick>=0)).join('')}</div>`
}
function drillPage(){
 const {k,p,param,root}=so,pack=practiceList(k)[+param];
 if(!param||!pack)return drillMenu();
 const d=p.study?.[pack.key],key=pack.track,track=examTracks[key],title=track?track.title:'과목 응용';
 const source=drillOrigin(),header=source.html+`<div class="sectionTitle"><h2>${esc(pack.name)}</h2><div class="row">${tag('다른 훈련',k+'/drill'+(source.end?'/list'+source.end:''))}${soloButton('share',0,'훈련 링크 복사')}${taskButton()}</div></div>`;
 if(!d)return header+`<section class="sCard"><p class="eyebrow">먼저 배우기</p><div>${studyTable(pack.pairs)}</div><p>4개 개념을 세 번씩 맞히면 ‘${title}’ 실전 도전이 열립니다.</p>${soloButton('d-start',0,'개념 훈련 시작','prime')}</section>`;
 const final=drillRank(d)===12&&d.pick===-1,i=d.cursor;
 const stage=d.rank[i]-(d.pick===i||d.pick>=0&&d.altCorrect?1:0),pick=final?d.exam:d.pick;
 const set=final?trialSet(pack,k,d):[],q=final?set[d.step]:practiceQuestion(pack,i,stage,d.reverse);
 const next=final?nextTrial(d,set.length):-1;
 const order=q.fixed?ramp(q.choices.length):toss(ramp(q.choices.length),rnd(intSeed(d.seed+'|'+(d.turn-Number(d.pick>=0))+'|'+final+'|'+(d.testsThis-Number(d.exam>=0)))));
 const label=final?title+' · 실전 '+(d.step+1)+'/'+set.length+(d.testsThis-Number(d.exam>=0)>=set.length?' · 오답 재도전':''):(stage+1)+'단계 · '+['개념 찾기','뜻 설명','응용'][stage];
 const advance=final?(next!==-1?soloButton('d-more',next,d.testsThis>=set.length?'틀린 문제 다시 풀기':'다음 실전 문제 ›','prime'):''):soloButton('d-next',0,drillRank(d)===12?'실전 문제 열기 ›':'다음 문제 ›','prime');
 return header+(pick>=0&&advance?turnAdvance(gameRight(q,pick),advance):'')+`<div class="sCard drillPanel"><div class="row">${partnerArt(p)}<div><p class="eyebrow">${label}</p><b>진도 ${drillRank(d)}/12　·　${final?'실전 오답 '+ramp(3).filter(j=>d.redo&1<<j).length+'개 남음':'훈련 오답 '+d.errors.reduce((a,b)=>a+b,0)+'번'}</b></div></div>
 <div class="drillRanks">${d.rank.map((r,j)=>`<div><small>개념 ${j+1}</small><b>${'●'.repeat(r)}${'○'.repeat(3-r)}</b></div>`).join('')}</div>
 ${final?'<small>자체 제작한 연습 문제입니다. 실제 시험의 출제 범위와 다를 수 있어요.</small>':''}
 <h2>${esc(q.prompt)}</h2>${caseView(q)}${q.art||''}${drillButtons(q,order,pick,final?'d-test':'d-pick')}
 ${pick>=0?`${answerRecord(q,pick)}<div class="sReview"><b>${gameRight(q,pick)?'정답 · ◆ +'+(final?6:1):'풀이 확인'}</b><p>${esc(q.ex)}</p></div>${questionFeedback(k,q,gameRight(q,pick),pack.name,pick,0,pack)}
 ${final&&next===-1?`<div class="row"><b class="sGold">★ 실전 통과</b>${key?`<a class="prime" href="#solo/${key}">${title} 연습실 ›</a>${outLink('기존 학습 자료','/'+track.url)}`:''}${tag('탐험 지도',k+'/map')}${soloButton('d-reset',0,'한 바퀴 더')}</div>${taskSlot()}`:''}`:''}
 </div>`
}
function drillAction(cmd,i){
 const {p,k,param}=so,pack=practiceList(k)[+param];if(!pack)return;
 const records=p.study??={},d=records[pack.key];
 if(cmd==='d-start'&&!d)records[pack.key]=newDrill();
 else if(!d)return;
 else if(cmd==='d-pick'){
  const q=practiceQuestion(pack,d.cursor,d.rank[d.cursor],d.reverse);
  if(!drillMark(p,d,i,q))return;
  d.altCorrect=i!==d.cursor&&gameRight(q,i);answerFlash(gameRight(q,i))
 }
 else if(cmd==='d-next'&&d.pick>=0){d.pick=-1;requeue(d)}
 else if(cmd==='d-test'){
  const q=examTrial(pack,k,d);if(!markTrial(p,d,i,q))return;answerFlash(gameRight(q,i))
 }else if(cmd==='d-more'&&d.exam>=0&&i>=0&&i===nextTrial(d,trialSet(pack,k,d).length)){d.step=i;d.exam=-1}
 else if(cmd==='d-reset'&&d.exam>=0&&nextTrial(d,trialSet(pack,k,d).length)===-1)records[pack.key]={...newDrill(),rounds:d.rounds,tests:d.tests};
 else return;
 p.studyFocus=+param;p.last=drillKey(k,+param)+drillOrigin().end;save(k);paintSolo()
}
