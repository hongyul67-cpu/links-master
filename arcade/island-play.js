'use strict';
// 네 공장섬의 전투 엔진과 장별 연습 문제를 연결한다. 수업 내용이나 답안 원문은 저장하지 않는다.
function islandFor(k){
 const id=examTracks[k]?.parent||k,area=soloBooks[id]?.[0];
 if(parts.includes(area))return area;
 if(['geometry','industry','capstone','basic-math','ncs-math','ncs-problem'].includes(id)||['basic-math','ncs-math','ncs-problem'].includes(k))return 'forge';
 if(['itq-excel','computer-skills-1','computer-skills-2','ai-steps','ai-literacy'].includes(id)||['ncs-info','ncs-tech'].includes(k))return 'fab';
 if(['work-life','interview','social-life'].includes(id)||['ncs-relation','ncs-org','ncs-resource'].includes(k))return 'port';
 return 'pulse'
}
const islandPath=(k,sid,tier)=>'#solo/'+k+'/main/'+sid+'/'+tier;
function islandValid(x){
 if(!x)return true;
 const r=x.run;
 if(!x.won||typeof x.won!=='object'||Array.isArray(x.won)||Object.keys(x.won).length>600||!Object.entries(x.won).every(([sid,v])=>fieldSid(sid)&&natural(v,101)&&v>0))return false;
 return fxValidData(x.factory)&&(!r||validIslandRun(r))&&(x.recent==null||Array.isArray(x.recent)&&x.recent.length<=4&&x.recent.every(v=>v?.prize&&validIslandRun(v)))
}
function validIslandRun(r){
 const vector=(a,n,max)=>Array.isArray(a)&&a.length===n&&a.every(i=>natural(i,max));
 return validBench(r.bench)&&fxValidRun(r.fx)&&r.island===true&&fieldSid(r.sid)&&['h1','h2','h3'].includes(r.tier)&&[4,8,12,16].includes(r.count)&&validPracticeRun(r)&&!r.lab&&r.deck&&
 natural(r.seed,0xffffffff)&&natural(r.ver,0xffffffff)&&natural(r.i,r.count-1)&&natural(r.d,2)&&natural(r.s,2)&&r.mode===0&&
 vector(r.queue,r.count,r.count-1)&&vector(r.towers,3,r.count+1)&&vector(r.cards,3,5)&&natural(r.pet,2)&&natural(r.enemy,2)&&natural(r.charge,9)&&
 [r.hp,r.foe,r.max,r.points,r.focus,r.peak,r.combo,r.active,r.cool,r.hits,r.reward].every(v=>natural(v,9999))&&
 typeof r.acted==='boolean'&&typeof r.log==='string'&&r.log.length<300&&natural(r.startedAt,1e14)&&
 Array.isArray(r.answers)&&r.answers.length===r.count&&r.answers.every((n,i)=>i>r.i?n===-1:natural(n,4)||n===-1&&i===r.i&&!r.acted)&&
 r.answer===r.answers[r.i]&&Array.isArray(r.practice)&&r.practice.length<=r.count&&r.practice.every(n=>n===-1||n===1)&&
 (!r.prize||r.prize===4+2*r.points&&r.i===r.count-1&&r.acted)
}
function islandContext(k){
 const part=islandFor(k),base=examTracks[k]?.parent||k;
 const s=Object.hasOwn(subjectPowers,base)?base:Object.keys(COURSES).find(key=>COURSES[key].part===part);
 return {k:part,p:profiles[part],s}
}
function islandNew(pack,duration){
 const {k,p}=islandContext(pack.e.scope),d=Number(pack.tier[1])-1;
 const r=newBattle(p,k,ramp(duration),false,d,p.s,0);
 Object.assign(r,{island:true,tier:pack.tier,stage:1,lab:false,seed:Math.floor(Math.random()*4294967296),sid:pack.e.sid,ver:pack.ver,start:r.startedAt,practice:[],retries:0});
 const student=profiles[pack.e.scope];
 if(!startLessonDeck(student,pack,r,duration))choosePractice(student,pack,r,duration);
 fxStart(pack,r,p);bwInit(pack,r);
 // 실습 기록이 차지할 자리에는 우선순위가 낮은 문제부터 보관한다.
 // 미출제 전용 문제는 실제로 보이는 1번과 실습 직후 자리부터 채운다.
 // 새 판에서만 순서를 바꾼다. 이미 저장된 판의 문제와 답 위치는 그대로 둔다.
 if(pack.pagePool&&r.bench.required){
  // 저장한 판의 문항과 복습 답은 해당 판을 시작한 버전으로 재구성한다.
  if(typeof benchCases!=='undefined'&&benchCases[r.sid])r.caseVersion=1;
  const slots=r.bench.plan.map((_,j)=>j+1).filter(i=>i<r.deck.length&&bwFollow(pack,r,i));
  if(slots.length){
   const visible=ramp(r.deck.length).filter(i=>!slots.includes(i)),order=r.deck.slice();
   visible.concat(slots).forEach((pos,j)=>{r.deck[pos]=order[j]})
  }
 }
 pick(r);return r
}
function studyFold(pack){
 const e=pack.e;
 return '<details class="islandPanel" open><summary>먼저 배우기 · '+esc(pack.name)+'</summary>'+(levelRecords[e.sid]||benchRecords[e.sid]?'<button type="button" class="chip" data-lesson-start="'+esc(e.sid)+'">처음 배우기 · 예시와 혼자 풀기</button>':'')+studyTable(pack.pairs)+(e.pack?'':outLink('수업 설명',e.row[1]))+'</details>'
}
function soTier(e,level){
 const r=profiles[e.scope].island?.run;
 return ['h1','h2','h3'].includes(level)?level:r?.sid===e.sid?r.tier:schoolDefault(e.scope)
}
function findIslandRun(p,sid,tier){
 return [p.island?.run,...(p.island?.recent||[])].find(r=>r?.sid===sid&&r.tier===tier)
}
function classLongGames(k,tier){
 const prepared=applySchoolPack(so.pack,k,tier);
 if(!prepared)return '';
 const total=(lessonIslandPool(prepared)||practicePool(prepared)).rows.length;
 return [12,16].filter(n=>n<=total).map(n=>soloButton('i-start',n,n+'문제')).join('')+(typeof SheetRound==='undefined'?'':SheetRound.link(prepared))
}
function islandLaunch(e,level){
 const site=factorySite(e),k=e.scope,{k:part,p}=islandContext(k),[name,title,type,help]=WORLDS[part];
 const tier=soTier(e,level),saved=findIslandRun(profiles[k],e.sid,tier)||profiles[k].island?.run,here=saved?.sid===e.sid;
 const path=islandPath(k,e.sid,tier),same=here&&saved.tier===tier;
 const showRun=same&&so.mode!=='main'&&saved.ver===applySchoolPack(so.pack,k,tier)?.ver;
 return `<section class="islandLaunch" style="--tone:${WORLDS[part][4]}">
 ${site?fxPreview(site,profiles[k]):`<div class="banner islandBanner">${sky(part)}<div class="cast">${hero(part,p)}</div><div><b>${name}　·　${type}</b><h2>${title}</h2>${xp(p)}</div></div>`}
 <div class="islandPick"><div class="row"><span>학습 난이도</span><div class="levelTabs">${['h1','h2','h3'].map(t=>'<a href="'+islandPath(k,e.sid,t)+'" '+(tier===t?'aria-current="page"':'')+'>'+tierName(t)+'</a>').join('')}</div></div>
 <p>${site?site.mission:help}</p>${bwInfo(e)}<div class="row">
 ${showRun?'<a class="prime" href="'+path+'">'+(saved.prize?'완주 결과 보기':'이어서 하기 · '+(saved.i+1)+'/'+saved.count)+' ›</a>':''}
 ${soloButton('i-start',4,showRun?'4문제 새 판':'게임 시작 · 4문제',showRun?'':'prime')}${soloButton('i-start',8,'8문제')}${classLongGames(k,tier)}
 </div><small>${!e.pack&&(levelRecords[e.sid]||benchRecords[e.sid])?'기초·적용·심화마다 다른 16문제 · 같은 난이도에서는 안 본 문제부터 나옵니다.'+(bwRequired(e)?' 실습 뒤에는 실습 기록 문제도 나옵니다.':''):'한 바퀴 동안 본 문제를 빼고 무작위로 출제합니다.'} ${saved&&!saved.prize&&!same?'<a href="'+islandPath(k,saved.sid,saved.tier)+'">진행 중인 판으로 ›</a>':''}</small></div></section>${site?fxLocker(profiles[k]):''}`
}
function islandRunOK(pack,r){
 return !!r&&r.sid===pack.e.sid&&r.ver===pack.ver&&r.tier===pack.tier&&practiceCompatible(pack,r)&&bwCompatible(pack,r)
}
function islandScore(pack,r){
 const result=schoolGrade(pack,{...r,g:0});
 result.fields.pop();result.fields.push({label:WORLDS[islandFor(pack.e.scope)][1],value:r.points+'개 정답 · 최고 '+r.peak+'연속'});
 if(r.bench?.status===3)result.fields.push({label:'현장 실습',value:bwRecord(r.bench,pack.e)});
 return result
}
function islandPage(){
 const {k,p,param,lev}=so,e=fieldRows(so).find(x=>x.sid===param&&x.scope===k);
 if(!e||!['h1','h2','h3'].includes(lev))return fieldMenu(fieldRows(so));
 const base=fieldPack(so,e),pack=so.pack=applySchoolPack(base,k,lev);
 if(!pack)return fieldMenu(fieldRows(so));
 if(so.hash?.split('/')[5]==='review'&&typeof SheetRound!=='undefined'){
  const study=SheetRound.render(pack);
  if(study)return study
 }
 const world=islandContext(k),part=world.k,r=findIslandRun(p,e.sid,lev);
 const head=`<div class="row islandHead"><a class="chip" href="${fieldPath(k,e.sid)}/select">‹ 이 장으로</a><b>${esc(pack.title)}</b>${taskButton()}</div>`;
 if(!islandRunOK(pack,r))return head+islandLaunch(e,lev)+studyFold(base)+'<a class="chip" href="'+fieldPath(k,e.sid)+'/more">복습 · 다른 게임 ›</a>';
 so.arc=r;
 if(r.prize){
  if(so.mend)return head+practiceReview(pack,r);
  const score=islandScore(pack,r);
  return head+`<section class="sCard fFinal"><div><p class="eyebrow">${WORLDS[part][1]} · ${tierName(r.tier)}</p><h1>${r.hp&&!r.foe?'전투 승리':'학습 완주'}　${score.score}점</h1></div>
  <div class="fResult"><b>첫 답 ${score.correct} / ${r.count}</b><b>최고 ${r.peak}연속</b><span>동료 경험치 +${r.prize} · 부품 +${r.loot}</span></div>
  ${gameResultLinks(e,r,finishFeedback(k,score,pack.title,so.mended,pack,r))}
  <div class="row">${score.wrong.length?soloButton('r-review',0,'오답만 다시 풀기','prime'):''}${soloButton('i-start',r.count,'한 판 더')}${tag('복습 · 다른 게임',k+'/field/'+e.sid+'/more')}</div>
  ${fxResult(p,e,r)}${bwRecap(r,e)}${k==='drafting'?'<button type="button" data-workshop="final">종합시험 · 30문제 ›</button>':''}${r.fx?fxLocker(p):''}${schoolReview(pack,r)}</section>`
 }
 if(r.bench?.status===1||r.bench?.status===2)return head+bwView(pack,r);
 showDraw(p,pack,r,r.i);
 const q=retroQ(pack,r,r.i);
 const site=factorySite(e);
 const board=(r.fx&&site&&part==='fab'?fxArena(site,world.p,r):arena({...world,lessonRun:r,site:r.fx?site:null})).replaceAll('data-cmd="','data-solo="i-').replaceAll('data-val="','data-i="');
 const next=r.acted?turnAdvance(gameRight(q,r.answer),soloButton('i-next',0,r.i+1===r.count?'완주 결과 보기 →':'다음 문제 →','prime'),(r.i+1)+' / '+r.count):'';
 const cue=r.answer<0?'':questionFeedback(k,q,gameRight(q,r.answer),pack.title,r.answer,r.marked?.[r.i],pack);
 return head+next+(r.acted?'':cue)+board+bwPrompt(pack,r)+`<section class="quiz islandQuiz"><div class="row"><b>${WORLDS[part][1]} · ${tierName(r.tier)}　${r.i+1} / ${r.count}</b><span>정답 ${r.points}　·　${r.combo}연속</span></div>
 ${q.lesson?'<small class="sGold">'+esc(q.source)+'</small>':''}${taskContext(q)}<h2>${esc(q.prompt)}</h2>${caseView(q)}${q.art||''}
 ${r.answer<0?drillButtons(q,q.order,-1,'i-pick'):answerRecord(q,r.answer,r.marked?.[r.i])+'<p>'+esc(q.ex)+'</p>'+(r.acted?cue:'')+slideReview(pack,q)+(r.acted?'':'<b class="sGold">↑ 위에서 '+(bonusRound(r)?'드론을 회수하세요.':'행동을 고르세요.')+'</b>')}</section>`
}
function islandAct(cmd,n,mask=0){
 if(cmd==='i-chip')return fxEquip(n);
 const {k,p,pack,hash}=so;if(!pack||!['field','main'].includes(so.mode))return;
 const world=islandContext(k),part=world.k,account=world.p,current=p.island?.run,r=so.mode==='main'?findIslandRun(p,pack.e.sid,so.lev):current;
 if(cmd==='i-start'){
  if(![4,8,12,16].includes(n))return;
  const tier=soTier(pack.e,so.lev);
  if(current&&!current.prize&&!confirm('이 과목의 대표 게임에 진행 중인 판이 있어요. 새 판으로 바꿀까요? 완료 기록은 유지돼요.'))return;
  const prepared=pack.tier===tier?pack:applySchoolPack(pack,k,tier);
  if(!prepared||n>8&&n>(lessonIslandPool(prepared)||practicePool(prepared)).rows.length)return;
  const holder=p.island??={won:{}};
  const started=islandNew(prepared,n);
  holder.recent=[current,...(holder.recent||[])].filter(v=>v?.prize&&(v.sid!==started.sid||v.tier!==tier)).slice(0,4);
  holder.run=started;p.last=islandPath(k,pack.e.sid,tier);save(k);
  if(hash===p.last){so.mended=false;so.mend=null;paintSolo();scrollTo(0,0)}
  else location.hash=p.last;
  return
 }
 if(so.mode!=='main'||!islandRunOK(pack,r))return;
 if(cmd.startsWith('r-')&&r.prize)return practiceReviewAction(cmd,n,pack,r,mask);
 if(r.prize||r!==current)return;
 if(cmd.startsWith('i-bw-'))return bwAct(pack,r,cmd,n);
 if(r.bench?.status===1||r.bench?.status===2)return;
 if(cmd==='i-pick'){
  const q=retroQ(pack,r,r.i);if(r.answer!==-1||!q.order.includes(n))return;
  const ok=gameRight(q,n);
  r.answer=n;r.answers[r.i]=n;if(mask)(r.marked??={})[r.i]=mask;
  r.practice.push(ok?1:-1);r.combo=ok?r.combo+1:0;r.peak=Math.max(r.combo,r.peak);r.points+=Number(ok);
  r.reward=ok?Math.ceil(gain[r.s]*[.75,1,1.4][r.d])+Math.min(6,r.combo-1):0;
  earn(account,r,{missed:[]},r.i,ok);account.xp+=r.reward;r.charge=Math.min(9,r.charge+(ok?3:1));
  if(part==='fab')account.coins+=ok?35:5;
  answerFlash(ok)
 }else if(cmd==='i-next'&&r.acted){
  if(r.i+1<r.count){r.i++;pick(r)}
  else{
   award(account,r,{});fxAward(p,r);r.prize=4+2*r.points;r.elapsed=Math.max(1,Math.round((Date.now()-r.startedAt)/1000));
   p.island.won[r.sid]=Math.max(p.island.won[r.sid]||0,1+Math.round(100*r.points/r.count));
   p.wins++;p.metal+=r.loot;p.xp+=r.prize;gainCompanion(p,r.prize);
   if(team.includes(k)&&!p.done.includes(k))p.done.push(k);
   ring(true)
  }
 }else if(cmd==='i-gear'&&part==='fab'){
  collect(account);if(account.gear<30&&account.coins>=cost(account)){account.coins-=cost(account);account.gear++}
 }else if(r.answer<0||r.acted)return;
 else if(cmd==='i-power')powerUp(part,account,r,world.s);
 else if(cmd==='i-act'&&natural(n,3)&&!bonusRound(r)){
  if(r.fx?.kind)routeAct(account,part,r,n);
  else if(r.fx&&factorySite(pack.e))fxAct(account,factorySite(pack.e),r,n);
  else action(account,part,r,n)
 }
 else if(bonusRound(r)&&['i-charge','i-catch','i-collect'].includes(cmd)){
  let accuracy=r.practice[r.i]>0?1:0;
  if(cmd==='i-charge')accuracy=n===chargePuzzle(r).b?2:0;
  if(cmd==='i-catch'){
   const bar=$('.catchTrack').getBoundingClientRect(),dot=$('.catchDot').getBoundingClientRect();
   const distance=Math.abs(dot.left+dot.width/2-bar.left-bar.width/2)/bar.width;
   accuracy=distance<=.055?2:distance<=catchRatio(r)?1:0
  }
  catchDrone(account,r,accuracy)
 }else return;
 p.last=hash;save(part);save(k);paintSolo();
 if(cmd==='i-next'||cmd==='i-pick')scrollTo(0,0)
 if(cmd==='i-next'&&r.prize)showGameResult()
}
