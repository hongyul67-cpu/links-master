'use strict';
// 과목 안에서도 기종마다 진행 중인 판, 마지막 성적, 5단계의 최고 기록을 분리한다.
const retroPath=(k,sid,g,stage,tier='')=>'#solo/'+k+'/retro/'+sid+'/'+g+'-'+stage+(tier&&tier!=='base'?'-'+tier:'');
function validRetro(b){
 if(b==null)return true;
 if(typeof b!=='object'||Array.isArray(b))return false;
 return Object.entries(b).every(([key,v])=>{
  if(!/^[0-5]$/.test(key)||!v||!natural(v.wins)||!Array.isArray(v.best)||v.best.length!==5||!v.best.every(x=>natural(x)))return false;
  if(!v.won||Array.isArray(v.won)||typeof v.won!=='object'||Object.keys(v.won).length>600||!Object.entries(v.won).every(([s,n])=>fieldSid(s)&&natural(n,31)))return false;
  if(v.recent!=null&&(!Array.isArray(v.recent)||v.recent.length>5||!v.recent.every(x=>x?.prize&&validRetroRound(x,+key))))return false;
  return validRetroRound(v.run,+key)
 })
}
const retroLimit=(r,i)=>r.lab&&i===(r.tier==='h3'?0:1)?15:r.tier?4:3;
function validRetroRound(r,key){
  return !!r&&(r.lab==null||r.lab===false||r.lab===true&&['h1','h2','h3'].includes(r.tier))&&(r.tier==null||['','h1','h2','h3','book'].includes(r.tier))&&(r.mods==null||Array.isArray(r.mods)&&r.mods.length===r.count&&r.mods.every(x=>natural(x,2)))&&r.g===+key&&fieldSid(r.sid)&&natural(r.stage,5)&&r.stage>0&&natural(r.seed,0xffffffff)&&natural(r.ver,0xffffffff)&&natural(r.scout,11)&&natural(r.start,1e14)&&natural(r.elapsed)&&natural(r.points)&&natural(r.retries)&&natural(r.prize,100)&&natural(r.metal,132)&&natural(r.wave,r.count)&&natural(r.count,60)&&validPracticeRun(r)&&r.count>=3&&Array.isArray(r.answers)&&r.answers.length===r.count&&r.answers.every((x,i)=>x===-1?i>=r.wave:natural(x,retroLimit(r,i))&&i<=r.wave)&&!!r.prize===(r.wave===r.count)
}
function retroStart(p,pack,a,g,stage,want=8,section=0){
 const b=p.retro??={},v=b[g]??={wins:0,best:[0,0,0,0,0],won:{}},f=p.field??=fieldSave(p,a);
 if(v.run?.prize)v.recent=[v.run,...(v.recent||[]).filter(last=>last.sid!==v.run.sid||last.stage!==v.run.stage||last.tier!==v.run.tier)].slice(0,5);
 const count=schoolCount(pack);
 const run={g,lab:hasMachine(pack.e.scope)&&['h1','h2','h3'].includes(pack.tier),tier:pack.tier||'',sid:pack.e.sid,stage,seed:Math.floor(Math.random()*4294967296),ver:pack.ver,scout:f.selected,start:Date.now(),elapsed:0,wave:0,count,answers:Array(count).fill(-1),points:0,retries:0,prize:0,metal:0}
 if(pack.school)choosePractice(p,pack,run,want,section);
 return v.run=run
}
function retroQ(pack,r,i=r.wave){
 if(pack.school){
  const q=schoolProblem(pack,r,i);
  return pack.tier==='book'?{...q,singleKey:true}:drawingAnswers(q)
 }
 return fieldQuestion(pack,{seed:r.seed,turn:i,pick:-1,map:0},i)
}
function retroPick(r,i){
 if(!r||r.prize||r.wave&&!r.mods?.[r.wave]||r.answers[r.wave]!==-1||!natural(i,r.tier?retroLimit(r,r.wave):r.count-1))return false;
 r.answers[r.wave]=i;return true
}
function retroModelFor(pack,r){
 const key=[r.seed,r.g,r.stage,r.wave].join('/');
 const m=retroModel(r.g,r.stage,intSeed(key),gameRight(retroQ(pack,r),r.answers[r.wave]));
 m.wave=r.wave;return retroMod(m,r)
}
function retroClaim(p,pack,r,m){
 const v=p.retro?.[r.g];
 if(v?.run!==r||r.prize||r.wave!==m.wave||!m.end||m.claimed||r.answers[r.wave]<0||r.ver!==pack.ver||r.sid!==pack.e.sid)return false;
 m.claimed=true;
 if(m.end<0){r.retries++;return true}
 r.wave++;r.points+=100+m.points+(m.boost?50:0)+(m.bounty?100:0);
 if(r.wave===r.count){
  const bit=1<<(r.stage-1),prior=v.won[r.sid]||0;
  v.won[r.sid]=prior|bit;v.best[r.stage-1]=Math.max(v.best[r.stage-1],r.points);
  v.wins++;p.wins++;
  if(team.includes(pack.e.scope)&&!p.done.includes(pack.e.scope))p.done.push(pack.e.scope);
  r.prize=10+2*r.stage+(prior&bit?0:8);
  r.metal=5+r.stage+2*(r.mods||[]).filter(x=>x===2).length+(prior&bit?0:4);
  machineReward(p,pack,r);
  if(r.deck)r.prize+=practiceBoost(pack,r);
  p.field.levels[r.scout]+=r.prize;cargo(p,r.prize,r.metal);
  r.elapsed=rClamp(Math.round((Date.now()-r.start)/1000),1,1e8)
 }
 return true
}
function retroScore(pack,r){
 if(pack.school)return schoolGrade(pack,r);
 const score=fieldScore(pack,{...r,turn:r.count,peak:0,map:0,pick:-1});
 score.fields.pop();
 score.fields.push({label:cabinets[r.g][0]+' '+r.stage+'단계',value:r.points+'점 · 조작 재도전 '+r.retries+'회'});
 return score
}
function retroRank(id){
 const n=areaNumber(id),fav=({projection:4,geometry:4,assembly:4,cad:4,'digital-logic':1,sequence:1,railway:3,drones:3,interview:2,'basic-skills':4,industry:1,gas:5})[id]??n;
 return [fav,...ramp(6).filter(i=>i!==fav)]
}
function retroPicker(pack){
 const {k,p,id}=so,sid=pack.e.sid,tier=Object.hasOwn(levelsSchool,so.lev)?so.lev:pack.tier||schoolDefault(k);
 return `<section class="rShelf"><div class="row"><h2>직접 조작하는 게임</h2><small>게임마다 별도 저장 · 원하는 단계부터</small></div>
 ${schoolNav(k,sid,tier)}<div class="rGrid">${[schoolGame(k),...retroRank(id).filter(x=>x!==schoolGame(k))].map((g,j)=>{
  const [name,genre,,,icon,color]=cabinets[g],v=p.retro?.[g],r=(v?.run?.tier||'base')===tier?v?.run:null,mask=v?.won[sid]||0;
  const level=r?.sid===sid?r.stage:1;
  return `<a class="rTicket" href="${retroPath(k,sid,g,level,tier)}" style="--ink:${color}"><i>${icon}</i><span><small>${j?'':'추천 · '}${genre}</small><b>${name}</b>${mask?'<span class="gameStamp">✓ 게임 완료</span>':''}<small>${r?.sid===sid&&!r.prize?'이어서 '+(r.wave+1)+' / '+r.count:ramp(5).map(i=>mask&1<<i?'★':'☆').join('')}</small></span><strong>›</strong></a>`
 }).join('')}</div></section>`
}
function retroResume(p,k){
 const rows=Object.values(p.retro||{}).map(v=>v.run).filter(r=>!r.prize);
 return rows.length?`<nav class="sNav"><b>이어서 하기</b>${rows.map(r=>tag(cabinets[r.g][0]+' '+r.stage+'단계 · '+r.wave+'/'+r.count,retroPath(k,r.sid,r.g,r.stage,r.tier).slice(6))).join('')}</nav>`:''
}
function retroPage(){
 const {id,k,p,param,lev}=so,match=/^([0-5])-([1-5])(?:-(h[123]|book))?$/.exec(lev),e=fieldRows(so).find(x=>x.sid===param&&x.scope===k);
 if(!match||!e)return fieldMenu(fieldRows(so));
 const g=+match[1],stage=+match[2],a=areaNumber(id),f=fieldSave(p,a);
 const tier=match[3]||'',pack=so.pack=so.pack&&so.pack.e.sid===param&&(so.pack.tier||'')===tier&&(tier!=='book'||openBookRows(k))?so.pack:applySchoolPack(fieldPack(so,e),k,tier);

 if(!pack)return schoolGate(k)+schoolNav(k,param,tier,g,stage);
 const v=p.retro?.[g],old=v?.run,r=so.arc=[old,...(v?.recent||[])].find(x=>x?.sid===param&&x.stage===stage&&x.ver===pack.ver&&(x.tier||'')===tier&&practiceCompatible(pack,x));
 const [name,genre,help,power,icon,color]=cabinets[g],world=landscapes[2*a+((stage+g)%2)];
 so.g=g;so.stage=stage;
 const top=(tier==='book'?bookStatus(k):'')+`<div class="row rHead"><a href="${fieldPath(k,param)+'/'+(tier||'base')}">‹ 게임 선택</a><b style="color:${color}">${icon} ${name}　${stage}단계 · ${tierName(tier)}</b>${taskButton()}</div>`;
 const nav=`<nav class="rLevels" aria-label="난이도">${ramp(5).map(i=>`<a aria-label="${i+1}단계" class="${i+1===stage?'active':''}" href="${retroPath(k,param,g,i+1,tier)}">${v?.won[param]&1<<i?'★ ':''}${i+1}단계</a>`).join('')}</nav>`;
 const updated=old?.sid===param&&old.stage===stage&&(old.tier||'')===tier&&old.ver!==pack.ver;
 const start=practiceStart(pack,r,g);
 if(so.mend&&r?.prize)return top+practiceReview(pack,r);
 const strip=`<div class="rStrip">${scoutArt(f.selected,f.levels[f.selected])}<div><small>${world[0]} · ${genre} · 최고 ${v?.best[stage-1]||0}점</small><h2>${esc(pack.title)}</h2>${!r&&(v?.won[param]&(1<<(stage-1)))?'<span class="gameStamp">✓ 이 단계 완료</span>':''}</div></div>`;
 if(!r)return top+`<section class="sCard rBox">${strip}${schoolNav(k,param,tier||'base',g,stage)}${nav}<p class="rStory">${esc(incident(k)[0])}</p>
 ${hasMachine(k)&&pack.school&&tier!=='book'?'<div class="labTrophy"><strong>'+esc(machineName(lessonMachine(pack)))+'</strong><p>두 설정을 함께 골라 확정하세요. 실습을 맞히고 완주한 단계마다 표식을 모읍니다.</p></div>':''}<p>${help}</p><p class="sGold">정답 보너스　${power}</p><small>${pack.school?'문제 수를 골라':schoolCount(pack)+'문항으로'} 한 판을 완주하면 과제를 제출할 수 있어요.</small>
 ${pack.school?'<details><summary>출발 단원 개념 복습</summary>'+studyTable(pack.pairs)+'</details>':studyTable(pack.pairs)}<div class="row">${start}${old&&!old.prize?updated?'<small>문제가 수정되어 이번 판은 새로 시작해요. 이전에 획득한 보상은 그대로예요.</small>':tag('진행 중인 판으로',retroPath(k,old.sid,g,old.stage,old.tier).slice(6)):''}</div></section>`;
 if(r.prize){
  const score=retroScore(pack,r);
  return top+`<section class="sCard rBox fFinal"><h1>★ ${name} 완주</h1>
  <div class="fResult"><b>게임 ${r.points}점</b><b>학습 ${score.correct}/${r.count} · ${score.score}점</b></div>
  ${gameResultLinks(e,r,finishFeedback(k,score,pack.title,so.mended,pack,r))}
  ${strip}<p>${esc(incident(k)[8])}</p><b class="sGold">${retroRelics[g]} · 이 장에서 완주한 단계 ${ramp(5).filter(i=>v.won[param]&1<<i).length}/5</b>
  <p class="sGold">${landscapes[r.scout][1]} · 경험치 +${r.prize}　◆ +${r.metal}　재도전 ${r.retries}회</p>
  ${pack.school?schoolReview(pack,r):score.wrong.length?'<details><summary>오답 다시 보기</summary>'+score.wrong.map(x=>'<p>'+esc(x)+'</p>').join('')+studyTable(pack.pairs)+'</details>':''}
  ${practiceNext(pack,r,score)}${r.lab?machineAward(k,p)+labTaskLine(k,param):''}${nav}<div class="row">${start}${tag('단원 목록',k+'/field')}</div></section>${retroPicker(pack)}`
 }
 if(!r.wave||r.mods?.[r.wave])showDraw(p,pack,r,r.wave);
 const picked=r.answers[r.wave],q=retroQ(pack,r),m=so.machine=retroModelFor(pack,r);
 const instructions=picked<0&&r.wave&&!r.mods?.[r.wave]?'장비 선택 후 다음 문제가 열려요.':picked<0?'아래 문제를 풀면 조작을 시작해요.':m.boost?'✓ 정답 · '+power:'✕ 오답 · 기본 장비로 도전해요. 조작은 다시 할 수 있어요.';
 return top+`<section class="rBox sCard" id="retroBox" style="--ink:${color}"><div class="row"><b>${picked<0&&q.grade?esc(saveTitle(k))+' · '+tierName(tier):esc(pack.title)}</b><small>${r.wave+1}/${r.count}　·　${r.points}점</small></div>
 <div id="retroBoard" class="rBoard" style="${voyageBg(a)}">
 <canvas id="retroCanvas" width="1200" height="540" aria-label="${name} 조작 화면"></canvas>
 <div id="rOverlay"></div></div>
 <div id="rState" role="status"></div>
 <div id="rControls"></div>
 <div class="rHint">${help} ${g===2?'직전 카드는 한 턴 쉬어요.':''}</div>
 ${r.wave&&picked<0&&!r.mods?.[r.wave]?`<div class="rUpgrade"><b>이번 임무에 쓸 장비를 고르세요</b>${retroChoices(r)}</div>`:r.mods?.[r.wave]?`<small>장착 · ${m.bounty?'완주 보너스':retroTools[g]}</small>`:''}
 <div class="rQuiz"><b class="sGold">${instructions}</b>
 ${picked<0&&r.wave&&!r.mods?.[r.wave]?'':picked<0?`${q.source?'<small>자료　'+esc(q.source)+'</small>':''}<h2>${esc(q.prompt)}</h2>${caseView(q)}${q.art||''}${q.station?machinePreview(q,tier):drillButtons(q,q.order,-1,'r-pick')}`:`${answerRecord(q,picked,r.marked?.[r.wave])}${machineSummary(q,picked)}<p>${esc(q.ex)}</p>${questionFeedback(k,q,gameRight(q,picked),pack.title,picked,r.marked?.[r.wave],pack)}${slideReview(pack,q)}`}
 </div></section>`
}
function retroAction(cmd,n,mask=0){
 const {p,pack,k,id,hash,g,stage,arc:r,machine:m}=so;
 if(!pack||pack.tier==='book'&&!openBookRows(k)){route();return}
 if(['r-review','r-return','r-mend','r-next'].includes(cmd))return practiceReviewAction(cmd,n,pack,r,mask);
 if(cmd==='r-begin'||cmd==='r-size'){
  const old=p.retro?.[g]?.run;
  if(old&&!old.prize&&!confirm('이 과목의 '+cabinets[g][0]+'에서 진행 중인 판을 새로 시작할까요? 다른 게임은 그대로예요.'))return;
  const section=Number(document.querySelector('#practiceSection')?.value||0);
  so.mend=null;so.mended=false;so.section=section;
  retroStart(p,pack,areaNumber(id),g,stage,cmd==='r-size'?n:8,section)
 }else if(cmd==='r-mod'&&retroSetMod(r,n)){}else if(cmd==='r-pick'&&r&&!r.prize&&natural(n,retroQ(pack,r).choices.length-1)&&retroPick(r,n)){
  if(mask)(r.marked??={})[r.wave]=mask;
  answerFlash(gameRight(retroQ(pack,r),n))
 }
 else if(cmd==='r-again'&&m?.end&&m.claimed){paintSolo();if(r?.prize){scrollTo(0,0);showGameResult()}else $('#retroBox')?.scrollIntoView({block:'start'});return}
 else return;
 p.last=hash;save(k);paintSolo();
 const box=$('#retroBox');if(box)box.scrollIntoView({block:'start'})
}
