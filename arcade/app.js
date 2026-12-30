'use strict';
const $main=$('#main'),popup=$('#popup');
let ctx={},noteTimer,sound=false;
function toast(s){
 clearTimeout(noteTimer);$('#toast').textContent=s;
 noteTimer=setTimeout(()=>$('#toast').textContent='',3200)
}
function modal(s){
 popup.innerHTML='<button class="close" data-cmd="close" aria-label="닫기">×</button>'+s;
 if(!popup.open)popup.showModal()
}
function closeModal(){popup.close()}
function ring(ok){
 if(!sound)return;
 try{
 const ac=ring.ac??=new AudioContext();ac.resume();
 (ok?[523,659,784]:[277,220]).forEach((hz,i)=>{
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.075*i;
  o.frequency.value=hz;o.type='triangle';o.connect(g).connect(ac.destination);
  g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.start(t);o.stop(t+.27)
 })
 }catch{}
}
function stick(){
 return `<svg class="stick" viewBox="0 0 115 122" aria-hidden="true">
 <ellipse cx="55" cy="112" rx="38" ry="6" fill="#14394c99"/>
 <g stroke="#101a2a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="M53 72L32 94 22 108H32M53 72L69 88 77 108H87M52 45L53 74M52 50L28 60 27 75"/>
 <g class="arm"><path d="M51 52L72 69 94 53"/><path d="M85 36L104 76" stroke="#faf0ad"/><path d="M74 43L98 30" stroke="#53519b" stroke-width="16"/></g>
 <circle cx="52" cy="27" r="20" fill="white" stroke-width="5"/><path d="M56 24v4m10-4v4" stroke-width="3"/>
 <path d="M30 18Q46 -9 74 15L80 21 30 21Z" fill="#ffcb52" stroke-width="3"/>
 <path d="M52 48Q33 45 19 36L3 41" stroke="#ff634d" stroke-width="6"/>
 </g></svg>`
}
function hero(k,p){
 if(k==='fab')return stick();
 return sprite(k==='port'?p.pet:k==='pulse'?2:0)
}
function xp(p){
 const lv=level(p),base=60*(lv-1)**2,range=60*lv**2-base;
 return `<div class="xp"><strong>Lv.${lv}</strong><meter value="${p.xp-base}" min="0" max="${range}"></meter><small>${p.xp-base} / ${range} XP</small></div>`
}
function home(){
 $main.innerHTML=`<section class="welcome"><div><p class="eyebrow">FACTORY ISLAND</p><h1>어느 분야로 갈까요?</h1></div>${islandLookup()}</section>
 <section class="posters">${parts.map((k,i)=>{
 const [name,title,type,desc,color]=WORLDS[k],p=profiles[k],u=allUnits.find(u=>u.id===p.last),resume=resumeIsland(k);
 return `<article style="--tone:${color}">
 <a class="poster" href="#${k}" aria-label="${name} · ${title}">${sky(k)}<div class="cast">${hero(k,p)}</div>
 <div class="posterText"><small>0${i+1}　${type}</small><div><b>${title}</b><h2>${name}</h2><span>${team.filter(id=>soloBooks[id][0]===k).slice(0,3).map(id=>COURSES[id]?.title||saveTitle(id)).join(" · ")}</span></div></div><i class="enter">↗</i></a>
 <div class="row progress">${xp(p)}${resume|| (u&&p.runs[u.id]?`<a href="${pathOf(u.id)}${p.runs[u.id]?'/play':''}">${u.name} ${p.runs[u.id]?'이어서':'다시'} ›</a>`:`<a href="#${k}">과목 선택 ›</a>`)}</div>
 </article>`}).join('')}</section><footer>${user?'동기화 완료 후 다른 기기에서 같은 아이디로 로그인하세요.':'가입 없이 바로 시작해요. 손님 진도는 이 브라우저에만 남아요.'} <a class="chip" href="#assign">교사용 · 게임 과제 만들기</a><a href="class.html" target="_blank" rel="noopener">60개 단원 수업 링크표 ↗</a><a href="../master.html">링크 허브 ↗</a></footer>`
}
function select(label,key,val,list){
 return `<label><span>${label}</span><select id="${key}" aria-label="${label}">${list.map(([key,text])=>`<option value="${key}" ${String(val)===String(key)?'selected':''}>${text}</option>`).join('')}</select></label>`
}
function choices(k){return Object.entries(COURSES).filter(([_,c])=>c.part===k)}
function gameNav(){
 const {k,p,s,c,u,playing}=ctx;
 return `<nav class="crumbs">${stageBack(s,u)}
 ${select('게임','island',k,parts.map(id=>[id,WORLDS[id][0]]))}
 ${select('분야','subject',s,[['','분야 선택'],...choices(k).map(([id,c])=>[id,c.title])])}
 ${c?select('단원','unit',u?.id||'',[['','단원 선택'],...c.units.map(v=>[v.id,v.name])]):''}
 <span class="spacer"></span><button data-cmd="shop">정비소 · 도감</button>
 ${playing?`<a class="chip" href="${pathOf(u.id)}">단원 설정</a><button data-cmd="motion">모션 ${useMotion?'켬':'끔'}</button><button data-cmd="sound" aria-label="효과음">소리 ${sound?'켬':'끔'}</button>`:'<a class="chip" href="#">전체 게임</a>'}
 </nav>`
}
function library(){
 const {k,p,s,c,u}=ctx,[name,title,type,desc]=WORLDS[k];
 if(!c)return islandCourses(k);
 const choicesHere=choices(k);
 const banner=`<div class="banner">${sky(k)}<div class="cast">${hero(k,p)}</div><div><b>${name}　/　${type}</b><h1>${title}</h1>${xp(p)}</div></div>`;
 const list=c?c.units.map((v,i)=>{
  const t=p.stats[v.id],r=p.runs[v.id];
  return `<a href="${pathOf(v.id)}"><small>🎮 UNIT ${String(i+1).padStart(2,'0')}</small>${t?.rounds?'<span class="gameStamp">✓ 게임 완료</span>':''}<h3>${v.name}　›</h3><span>${r?'진행 중 '+(r.i+1)+' / '+r.queue.length:t?.rounds?'★ '+(t.stars||1)+' · '+t.rounds+'회 완료':'4~8문제'} ${t?.missed.length?' · 오답 '+t.missed.length:''}</span></a>`
 }):choicesHere.map(([id,f])=>`<a href="#${k}/${id}"><small>🎮 ${f.units.length}개 단원 · ${f.units.filter(q=>p.stats[q.id]?.rounds).length}개 완료</small><h3>${f.title}　›</h3><span>${f.units.map(q=>q.name).join(' · ')}</span></a>`);
 const resume=p.last&&p.runs[p.last]?`<a href="${pathOf(p.last)}/play">${allUnits.find(t=>t.id===p.last).name} 이어서 ›</a>`:'';
 return gameNav()+banner+`<div class="row soloShortcut"><a class="chip" href="#solo/${s||'area/'+k}">🎮 전체 소단원 · 혼자 도전 ›</a>${s?`<a class="chip" href="#solo/${s}/crew">${c.title} 동료 도감</a>`:''}</div>`+(u?lesson():`<div class="sectionTitle"><h2>${c?c.title+' · 단원 선택':'분야 선택'}</h2>${resume}</div><section class="options">${list.join('')}</section>`)
}
function lessonLink(u){return `<a class="chip" href="https://hongyul67-cpu.github.io${u.path}" target="_blank" rel="noopener noreferrer">수업 자료 ↗</a>`}
function lesson(){
 const {k,p,c,u,d,speed}=ctx,t=p.stats[u.id],r=p.runs[u.id];
 return `<div class="sectionTitle"><h2>${u.name}</h2><div class="row">${lessonLink(u)}<button data-cmd="copy">수업 링크 복사</button>${taskButton()}</div></div>
 <div class="row">${fieldLink(ctx.s,c.units.indexOf(u),profiles[ctx.s])}${battleStudyLinks(ctx.s,u)}<a class="chip" href="#solo/${ctx.s}/map">과목 탐험 지도</a></div>
 <div class="setup">
 <section class="panel"><p class="eyebrow">01　먼저 배우기</p>
 ${u.pairs.map(([a,b],i)=>`<div class="fact"><strong>${a}${u.id==='lines'?sample(i):''}</strong><span>${b}</span></div>`).join('')}
 <p class="sub">${u.id==='ohm'?'전압 = 전류 × 저항　·　직류 전력 = 전압 × 전류':u.id==='truth'?'AND는 두 입력 모두 1, OR는 하나 이상 1이면 1입니다. 반전은 0과 1을 바꿉니다.':u.id==='scale'?'그림 길이 = 실제 길이 × 척도 비율':'정답으로 경험치를 모으세요. 단원을 바꿔도 이 게임의 레벨은 이어집니다.'}</p></section>
 <section class="panel settings"><p class="eyebrow">02　게임 수업</p><p>최고 ${t?.best||0}/8 · OX ${t?.oxBest||0}/4 · 완료 ${t?.rounds||0}회　·　오답 ${t?.missed.length||0}개</p>
 ${r?`<a class="prime" href="${pathOf(u.id)}/play">${r.review?'오답 ':''}${difficulty[r.d]} ${r.i+1}/${r.queue.length} 이어서 →</a>`:''}
 ${select('플레이 방식','variant',ctx.variant,modeNames.map((x,i)=>[i,x]))}
 <small id="modeHelp"></small>
 <div class="row">${select('난이도','diff',d,difficulty.map((x,i)=>[i,x]))}${select('성장 속도','speed',speed,speeds.map((x,i)=>[i,x]))}</div>
 <small id="rules"></small>
 ${k==='port'?select('첫 동료','pet',p.pet,names.map((n,i)=>[i,n+' · '+types[i]])):''}
 <button data-cmd="start" class="${r?'':'prime'}">${r?'새로 시작':'8문제 시작 →'}</button>
 ${t?.missed.length?`<button data-cmd="review">오답 ${t.missed.length}개만 복습</button>`:''}
 <small>설정은 새 판에 적용돼요. 오답은 두 번 맞히면 졸업합니다.${t?.missed.length?'　1회 성공 '+t.missed.filter(n=>t.repair?.[n]===1).length+'개':''}</small></section></div>`
}
function rules(){
 const d=+$('#diff').value,s=+$('#speed').value,v=+$('#variant').value;
 $('#modeHelp').textContent=['용어와 설명을 번갈아 연결합니다.','후반부에 단원별 실습과 기존 게임의 현장 사례를 풀어요.','두 항목이 맞게 연결됐는지 판정합니다.','OX와 현장 문제에 강한 적이 나옵니다. 6개 이상 맞히고 승리하면 트로피를 받아요.'][v]+' 과목 기술은 '+powerText(ctx.k,ctx.s)+'입니다.';
 const launch=$('[data-cmd="start"]');if(launch)launch.textContent=(ctx.p.runs[ctx.u.id]?'새 판 · ':'')+(v===2?4:8)+'문제 시작 →';
 $('#rules').textContent=(v===2?'OX · '+difficulty[d]:['보기 2개 · 약한 적','보기 4개 · 보통 적','보기 4개 · 강한 적'][d])+' · 정답당 '+Math.ceil(gain[s]*[.75,1,1.4][d])+' XP + 연속 보너스'
}
function tower(i,n){
 return `<div class="tower t${i} ${n?'built':''}"><b>${['속사','쌍열','파쇄'][i]} ${n}</b><svg viewBox="0 0 90 86"><g stroke="#1e2337" stroke-width="4" fill="${['#ffb341','#69f3ed','#ff8068'][i]}"><path d="M15 72L20 50 28 46H56L66 54 70 72Z"/><path d="M8 70H77V80H8Z" fill="#9e9cac"/><path d="M44 32L80 24 84 36 48 46Z"/>${i===1?'<path d="M41 22L78 12 82 23 48 32Z"/>':''}<path d="M17 48V32L28 23H48L58 32V48Z"/><circle cx="37" cy="37" r="8" fill="#fef6c7"/></g></svg></div>`
}
function arena(context=ctx){
 const {k,p,u,site}=context,r=context.lessonRun||p.runs[u.id],forge=k==='forge',fab=k==='fab',port=k==='port',pulse=k==='pulse';
 const skyView=site?fxBackdrop(site):sky(k);
 if(bonusRound(r)||r.shot>=0)return bonusView(k,p,r).replace(sky(k),skyView);
 const player=port?r.pet:2,enemy=port?r.enemy:3,foeId=opponent(k,r);
 const heroName=port?names[player]:fab?'졸라맨 +'+p.gear:pulse?'볼트 덱':'기지';
 const hp=(name,v,m)=>`<div class="life"><strong>${name}　${v}/${m}</strong><i><em style="width:${v/m*100}%"></em></i></div>`;
 const ready=r.answer>=0&&!r.acted,hit=r.acted&&!!r.log&&!r.log.includes('남은 문제');
 const info=forge?`${['일반','군집','중장갑'][armorKind(r)]} 장갑 ${swarm(r)} · 방어력 ${fort(r)+Math.ceil(boost(p)/2)+inventory(p).rank[0]+(r.burst||0)}`:port?`${types[enemy]} · ${['불리','동일','유리'][1+advantage(r.pet,r.enemy)]} · 적 공격 ${incoming(r)}`:`적 공격 ${incoming(r)} · ${fab?'생산 중':r.active?'공진 +12':'이번 턴'}`;
 const intent=['돌진','충격파','조준 사격','강타'][r.i%4];
 const opts=controls(k,p,r),power=powerText(k,context.s);
 return `<section class="battle ${k} ${site?'routeBattle':''} ${hit?'hit':''} ${hit&&r.counter?'counter':''} ${r.mode===3?'bossFoe':''}">
 <div class="field">${skyView}
 <div class="hud">${hp(heroName,r.hp,forge?5:100)}<b>${r.acted?r.hp?(r.foe?'턴 완료':'승리!'):'전투 종료':info.replace('적 공격',intent)}</b>${forge?`<div>${site?site.enemy:rivalNames[foeId]} ${r.i+1} / ${r.queue.length}</div>`:hp(site?site.enemy:rivalNames[foeId],r.foe,r.max)}</div>
 ${site&&forge?'<div class="routeFort">'+routeHero(r.fx.rank,r.fx.chip)+'</div>':''}
 ${forge?r.towers.map((n,i)=>tower(i,n)).join(''):`<div class="ally">${site?routeHero(r.fx.rank,r.fx.chip,r.pet):fab?stick():sprite(player)}</div>`}
 <div class="rival ${r.foe?'':'gone'}">${site?fxEnemy(site):opponentSprite(foeId)}</div>
 ${hit?`<div class="flash"></div><i class="impactNum">−${r.dmg||0}</i>${r.counter?`<i class="backFire"></i><i class="impactNum returnHit">−${r.counter}</i>`:''}`:''}
 <div class="badge">${site?site.place+'　·　'+routeRankNames()[r.fx.rank]:'Lv.'+level(p)+'　·　'+p.xp+' XP'}　·　⚡ ${r.charge}</div>
 ${fab?`<button class="upgrade" data-cmd="gear"></button>`:''}
 </div>
 ${bossWarn(k,r)}<div class="hint"><span>${r.mode===3?'보스 · ':''}${difficulty[r.d]}</span> <b>${r.acted?esc(r.log):site?(site.boss?'보스 · ':'')+routeHint(k,r)+(r.practice[r.i]===-1?(forge?' · 오답 장갑 +3':' · 오답 공격력 35%'):''):ready?'아래에서 행동을 고르세요.':({forge:'문제를 풀고 포탑을 강화해 기지를 지키세요.',fab:'자동으로 코인을 모아요. 훈련하면 공격력이 올라가요.',pulse:'정답 +3 전력 · 카드를 한 장 고르세요.',port:'물결 → 불꽃 → 덩굴 → 물결 순으로 강해요.'})[k]}</b>${!r.acted?`<button class="power" data-cmd="power" ${!ready||r.used||!(r.focus>=2)?'disabled':''}>${r.used?'사용 완료':'✦ '+Math.min(2,r.focus||0)+'/2'} ${power}</button>`:''}</div>
 ${r.acted?'':`<div class="moves">${opts.map(([label,text,cost],i)=>`<button ${ready&&r.charge>=cost&&!(port&&i===2&&r.cool)?'':'disabled'} class="${site&&routeHit(k,r,i)?'routeMatch':''}" data-cmd="act" data-val="${i}">${pulse&&i<3?`<span class="art art${r.cards[i]}">${['ϟ','⊕','⬡','◎','✷','✚'][r.cards[i]]}</span>`:''}<strong>${label} <i>⚡${cost}</i></strong><small>${text}</small></button>`).join('')}</div>`}
 </section>`
}
// 판정과 이동 버튼을 전투판 위에 둔다. 해설을 읽을 때도 같은 버튼이 화면 위에 남는다.
function turnAdvance(ok,buttons,progress=''){
 return `<div class="turnAdvance"><div class="turnStatus"><b class="${ok?'good':'miss'}">${ok?'✓ 정답':'✕ 오답'}</b>${progress?'<small>'+progress+'</small>':''}</div><div class="turnButtons">${buttons}</div></div>`
}
// 결과 카드가 길어도 점수와 다음 단원을 함께 보여 준다. 지정 과제는 제출을 우선한다.
function showGameResult(card=document.querySelector('.fFinal,.result.panel')){
 if(!card)return;
 const action=card.querySelector(assignedGame()?'.assignment':'.nextGame,.resultStep a');
 const top=card.getBoundingClientRect().top;
 if(top<0||action&&action.getBoundingClientRect().bottom>window.innerHeight){
  card.scrollIntoView({block:'start'});
  if(action&&action.getBoundingClientRect().bottom>window.innerHeight)action.scrollIntoView({block:'nearest'})
 }
}
function battlePage(){
 const {p,u}=ctx,r=p.runs[u.id],n=r.queue[r.i],a=r.answer,key=n%4,q=trialQuestion(u,r),correct=gameRight(q,a,key);
 const next=r.acted?turnAdvance(correct,`<button class="prime" data-cmd="next">${r.i+1<r.queue.length?(!r.hp||!r.foe?'보너스 포획전 →':'다음 문제 →'):'결과 보기 →'}</button>`, (r.i+1)+' / '+r.queue.length):'';
 return next+arena()+`<section class="quiz">
 <div class="row"><b>${r.review?'오답 복습 · ':['','현장 · ','OX · ','보스 · '][r.mode||0]}${u.name}　${r.i+1} / ${r.queue.length}</b><span>정답 ${r.points}　·　${r.combo} 연속</span></div>
 <div class="question"><strong>${q.prompt}</strong>${q.art||''}</div>
 ${a<0?`<div class="answers">${r.order.map((opt,i)=>`<button data-cmd="answer" data-val="${opt}"><i>${i+1}</i>${q.choices[opt]}</button>`).join('')}</div>`:
 `<div class="feedback ${correct?'right':'wrong'}" role="status"><b>${correct?'정답!　+'+r.reward+' XP　◆ +'+(r.combo===3?3:1):'✕ 오답 · 내 선택　'+q.choices[a]+' / 정답　'+q.choices[r.queue[r.i]%4]}</b> <span>${q.ex}</span></div>${questionFeedback(ctx.s,{...q,answer:r.queue[r.i]%4},correct,u.name,a)}
 ${r.acted?'':bonusRound(r)?(useMotion?'<div class="prompt">↑ 표시가 가운데에 올 때 포획하세요.</div>':'<div class="prompt">↑ 전력을 더하거나 안전 회수를 고르세요.</div>'):'<div class="prompt">↑ 위에서 행동을 하나 선택하세요.</div>'}`}
 </section><div class="row under"><a href="${pathOf(u.id)}">단원으로 나가기</a>${lessonLink(u)}</div>`
}
function refreshCoins(){
 const b=$('.upgrade'),p=profiles.fab;
 if(!b||!p)return;
 const available=income(p)+p.coins;
 b.textContent='● '+available+(p.gear===30?' · 최고 단계':'　훈련 ↑ '+cost(p));
 b.disabled=p.gear>=30||available<cost(p);b.title='1초마다 코인 생산 · 자리를 비우면 최대 1시간 적립'
}
function draw(){
 const {playing,u,p}=ctx;
 $main.innerHTML=playing?gameNav()+battlePage():library();
 if(playing)refreshCoins();else if(u)rules();
}
window.addEventListener('pagehide',()=>{
 if(unlockedSchool&&so?.pack?.tier==='book')$main.replaceChildren();
 closeSchoolBook()
});
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
function route(){
 if(loading)return;
 ctx={};syncLabel();scrollTo(0,0);document.body.classList.toggle('calm',!useMotion);
 const [k,s0,id,mode]=location.hash.slice(1).split('/');
 if(unlockedSchool&&(k!=='solo'||vaultCourse(s0)!==unlockedSchool.key))closeSchoolBook();
 const w=Object.hasOwn(WORLDS,k)?WORLDS[k]:null;
 document.body.style.setProperty('--tone',w?w[4]:'#74f5d0');
 document.title=(w?w[1]:'단원별 수업 게임')+' · 공장섬';
 if(issue==='불러오기 실패'){$main.innerHTML='<h2>진도를 불러오지 못했어요.</h2><p>저장된 내용을 보호하기 위해 잠시 멈췄습니다.</p><button data-cmd="pull">다시 불러오기</button><button data-cmd="logout">손님으로 전환</button>';return}
 if(k==='assign')return assignmentPlanner();
 if(k==='solo'&&!s0)return home();
 if(k==='solo'&&s0==='area'&&parts.includes(id)){location.replace('#'+id);return}
 if(k==='solo')return soloRoute();
 if(!w)return home();
 const p=profiles[k],s=COURSES[s0]?.part===k?s0:'',c=COURSES[s],u=c?.units.find(v=>v.id===id),settings=/^[012]-[012](-[0-3])?$/.test(mode);
 ctx={k,p,s,c,u,variant:settings&&mode.length===5?+mode[4]:1,d:settings?+mode[0]:p.d,speed:settings?+mode[2]:p.s,playing:!!(u&&p.runs[u.id]&&mode==='play')};
 if(c&&!u){location.replace('#solo/'+s);return}
 if(u)document.title=u.name+' · '+w[1];
 draw()
}
function result(r){
 const {u,p,c,k}=ctx,t=p.stats[u.id],next=c.units[c.units.indexOf(u)+1];
 const onward=`<section class="gameContinue"><div class="gameDone"><b>✓ 게임 완료</b><span>${c.units.filter(q=>p.stats[q.id]?.rounds).length} / ${c.units.length}단원 완주</span></div><a class="nextGame" href="${next?pathOf(next.id):'#'+k+'/'+ctx.s}"><span>${next?'다음 단원':'단원 목록'} →</span><strong>${esc(next?next.name:c.title)}</strong></a></section>`;
 $main.innerHTML=gameNav()+`<section class="result panel"><div class="cast">${hero(k,p)}</div><p class="eyebrow">${r.hp&&!r.foe?'전투 승리':'학습 완료'}</p>
 <h1>${u.name}　${r.points} / ${r.queue.length}</h1><p>최고 ${r.peak}연속 정답　·　단원 오답 ${t.missed.length}개</p><p class="loot">완주 부품 ◆ +${r.loot}${r.bonusTotal?' · 드론 '+(r.catches||0)+'회 포획 ◆ +'+r.bonusTotal:''}　${'★'.repeat(t.stars||0)} ${t.boss?'🏆 보스 격파':''}</p>${t.missed.length?'<small>틀린 문항을 두 번 맞히면 오답 목록에서 졸업합니다.</small>':''}${xp(p)}
 ${resultActions(onward)}${r.discoveries?.length?`<p class="loot">상대 도감 등록　${r.discoveries.join(' · ')}</p>`:''}<div class="row">${t.missed.length?'<button class="prime" data-cmd="review">오답만 복습</button>':''}<a class="chip" href="${pathOf(u.id)}">다시 배우기</a>${r.learned?'훈련 진도 +'+r.learned:''}${fieldLink(ctx.s,c.units.indexOf(u),profiles[ctx.s])}${battleStudyLinks(ctx.s,u)}<a class="chip" href="#solo/${ctx.s}/map">수호자 만나기</a><a class="chip" href="#solo/${ctx.s}/crew">과목 동료 · 부품 +${r.petMetal} ›</a>${lessonLink(u)}</div></section>`;
 battleTask(c,u,k,r);showGameResult();ring(true)
}
document.addEventListener('change',e=>{
 const {k,s}=ctx;
 switch(e.target.id){
 case 'island':location.hash=e.target.value;break;
 case 'subject':location.hash=k+'/'+e.target.value;break;
 case 'unit':location.hash=k+'/'+s+'/'+e.target.value;break;
 case 'diff':case 'speed':case 'variant':rules();break;
 }
});
document.addEventListener('click',async e=>{
 if(e.target.closest('.shelf a'))closeModal();
 const b=e.target.closest('[data-cmd]');
 if(!b||b.disabled||loading)return;
 const cmd=b.dataset.cmd,v=b.dataset.val,{k,p,u}=ctx;
 if(cmd==='account')return accountDialog();
 if(cmd==='join')return accountDialog(true);
 if(cmd==='close'){closeModal();if(ctx.playing)draw();return}
 if(cmd==='status'){
  if(!user)return modal('<h2>손님으로 이용 중</h2><p>이 기기에서만 이어집니다. 브라우저 기록을 지우면 진도도 사라질 수 있어요. 공용 기기에서는 다른 사람에게 손님 기록이 보일 수 있습니다.</p><button data-cmd="account">로그인 · 가입</button>');
  if(issue==='기록 충돌')return modal('<h2>다른 기기에서 먼저 저장했어요.</h2><p>이 창의 변경은 아직 저장되지 않았습니다. 다른 기기의 기록을 불러와 계속하세요.</p><button data-cmd="pull">서버 기록 불러오기</button>');
  return accountDialog()
 }
 if(cmd==='logout'){closeSchoolBook();return signOut()}
 if(cmd==='pull')return resync();
 if(cmd==='import'){
  if(!user||versions[v]||pending.has(v)||issue||!saveKeys.includes(v))return;
  if(!confirm(saveTitle(v)+' 손님 진도가 본인 기록인가요? 이 계정에 복사합니다.'))return;
  profiles[v]=guest(v);save(v);closeModal();route();return
 }
 if(cmd==='shop')return workshop();
 if(cmd==='claim'||cmd==='upgrade')return purchase(cmd,+v);
 if(cmd==='motion'){useMotion=!useMotion;document.body.classList.toggle('calm',!useMotion);draw();return}
 if(cmd==='sound'){sound=!sound;b.textContent='소리 '+(sound?'켬':'끔');ring(true);return}
 if(cmd==='copy'){
  const url=location.origin+location.pathname+pathOf(u.id)+'/'+$('#diff').value+'-'+$('#speed').value+'-'+$('#variant').value;
  try{await navigator.clipboard.writeText(url);toast('단원과 플레이 방식, 난이도, 성장 속도가 담긴 주소를 복사했어요.')}
  catch{modal(`<h2>수업 링크</h2><input aria-label="수업 주소" readonly value="${esc(url)}">`);popup.querySelector('input').select()}
  return
 }
 if(!u)return;
 const r=p.runs[u.id];
 if(cmd==='start'||cmd==='review'){
  if(r&&!confirm('이 단원의 진행 중인 판을 새로 시작할까요? 누적 경험치와 오답은 유지됩니다.'))return;
  if($('#pet'))p.pet=+$('#pet').value;
  start(p,k,u,cmd==='review',+($('#diff')?.value??p.d),+($('#speed')?.value??p.s),+($('#variant')?.value??0));save(k);
  const h=pathOf(u.id)+'/play';if(location.hash===h)route();else location.hash=h;return
 }
 if(!r)return;
 if(cmd==='answer'){
  const lv=level(p);if(r.answer>=0)return;mark(p,k,u,+v);answerFlash(gameRight(trialQuestion(u,r),r.answer,r.queue[r.i]%4));
  if(level(p)>lv)toast('레벨 업!　Lv.'+level(p)+'　성장 완료!')
 }else if(cmd==='catch'||cmd==='collect'||cmd==='charge'){
  if(!bonusRound(r)||r.answer<0)return;
  let accuracy=0;
  if(cmd==='charge')accuracy=+v===chargePuzzle(r).b?2:0;
  else if(cmd==='catch'){
   const track=$('.catchTrack').getBoundingClientRect(),point=$('.catchDot').getBoundingClientRect();
   const gap=Math.abs(point.left+point.width/2-track.left-track.width/2)/track.width;
   accuracy=gap<=.055?2:gap<=catchRatio(r)?1:0;
  }else accuracy=r.practice?.[r.i]>=0?1:0;
  catchDrone(p,r,accuracy);if(cmd==='charge'&&accuracy===2)r.log='충전 성공! · 보너스 부품 +6';ring(accuracy>0)
 }else if(cmd==='power'){
  powerUp(k,p,r,ctx.s);ring(true)
 }else if(cmd==='act'){
  action(p,k,r,+v);ring(true)
 }else if(cmd==='gear'){
  collect(p);if(p.coins>=cost(p)&&p.gear<30){p.coins-=cost(p);p.gear++;toast('훈련 완료 · 공격력 +2')}
 }else if(cmd==='next'){
  const ended=finishOrNext(p,u.id);
  if(ended){creditBattle(ctx.s,ended,u.id);save(k);ctx.playing=false;result(ended);return}
 }else return;
 save(k);draw()
});
// 문제 파일을 못 받은 상태로 시작하면 현재 장의 퀴즈나 저장된 순서가 달라질 수 있다.
async function startWithQuestions(){
 const assets=[
  ['episodes.js',()=>typeof islandCases],['lesson-quiz.js',()=>typeof lessonQuiz],
  ['lesson-checks.js',()=>typeof lessonChecks],['slide-bank.js',()=>typeof sheetLessons],
  ['page-bank.js',()=>typeof pageLessons],['page-drills.js',()=>typeof pageDrills],['slide-figures.js',()=>typeof worksheetSketch],
  ['question-draw.js',()=>typeof withSheetQuestions]
 ];
 const missing=assets.filter(([,type])=>type()==='undefined');
 if(missing.length){
  $main.innerHTML='<p role="status">빠진 수업 문제를 다시 불러오고 있어요…</p>';
  // 처음 요청에 쓴 버전을 유지한다. 같은 파일을 중복 실행하지 않는다.
  await Promise.all(missing.map(([file])=>new Promise(done=>{
   const tag=document.querySelector('script[src^="'+file+'"]');
   if(!tag)return done();
   const src=new URL(tag.src);
   src.searchParams.set('retry','1');
   const script=document.createElement('script');
   script.onload=script.onerror=done;
   script.src=src.href;
   document.head.append(script);
  })));
  if(missing.some(([,type])=>type()==='undefined')){
   $main.innerHTML='<p role="alert">수업 문제를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p><button type="button" id="retryQuestions">다시 불러오기</button>';
   $('#retryQuestions').onclick=()=>location.reload();
   return;
  }
 }
 addEventListener('hashchange',()=>{if(!loading){closeModal();route()}});
 setInterval(refreshCoins,1000);
 initSync().then(route);
}
startWithQuestions();
