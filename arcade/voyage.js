'use strict';
// 지도 배경별로 실제 그려진 지형을 순서대로 배치. 탐색 순서는 과목별 고정.
const charts=[
 ['태엽 골짜기','공방장 아라','용광로 거인','용암 주먹',1,[[12,22,'풍차','바람을 받아 날개를 돌리는 곳'],[49,55,'붉은 다리','두 절벽을 이어 주는 길'],[76,40,'용광로','새빨간 금속이 흘러나오는 곳']]],
 ['유리숲 온실','정비사 이안','비취 사마귀','연속 베기',0,[[10,45,'수정','숲 가장자리에서 빛나는 보석'],[34,33,'유리 온실','투명한 지붕 아래 식물이 자라는 곳'],[78,42,'로봇 팔','물건을 집어 올리는 커다란 관절']]],
 ['뇌광 도시','전력 기사 보라','자력 문어','역전류',2,[[33,30,'첨탑','가장 높이 솟은 뾰족한 건물'],[19,58,'돔','지붕이 반구인 건물'],[66,64,'분수','광장에서 물줄기가 솟는 곳']]],
 ['산호 해안','기관사 도하','잠수 고래','파도 덮치기',1,[[30,48,'열차','철길 위를 달리는 긴 차체'],[82,28,'항구 기중기','부두에서 짐을 끌어 올리는 장치'],[58,75,'등대','밤바다에 길을 알려 주는 불빛']]],
 ['책의 정원','사서 다온','황동 부엉이','망각의 종',2,[[39,30,'책 탑','두꺼운 책이 층층이 쌓인 곳'],[24,74,'물레방아','흐르는 물이 바퀴를 돌리는 곳'],[76,48,'온실','식물이 자라는 유리 건물']]],
 ['별바람 항구','선장 하늘','창공 그리핀','돌풍 활강',0,[[11,24,'망원경','먼 별을 확대해 보는 장치'],[71,20,'비행선','하늘을 떠다니는 커다란 배'],[40,77,'분수','광장에서 물이 솟아오르는 곳']]]
];
const relicNames=['방향 나침반','루비 컴퍼스','회로 결정','에메랄드 집게','번개 휘장','전류 병','쪽빛 닻','해돋이 진주','붉은 장부','비취 만년필','태엽시계','날개별'];
const relicBuffs=['정답 피해 +2','최대 체력 +10','매 턴 방어 +3'];
const landmarks=['구조 요청','단서 해독','현장 실습','수호자전','귀환'];
const voyageOf=p=>p.voyage||{stage:0,path:-1,found:0,worn:-1,wrong:-1,medals:0};
const hasLoot=(v,i)=>!!(v.found&(1<<i));
const lootCount=v=>ramp(3).filter(i=>hasLoot(v,i)).length;
const findSpot=(k,n)=>toss(ramp(3),rnd(intSeed('spot-'+k)))[n];
const lootName=(a,n,k)=>n<2?relicNames[a*2+n]:saveTitle(k)+' 별';
const voyageBg=a=>'background-position:'+(a%2*100)+'% '+Math.floor(a/2)*50+'%';
const islander=(a,extra='')=>petArt(a,1,'islander '+extra);
const lootArt=(a,n)=>n<2?petArt(a*2+n,1,'relicArt'):'<i class="starGem" aria-hidden="true">✦</i>';
const routeReady=p=>p.wins>0||p.duel>0||p.cbt?.rounds>0;
function validVoyage(p){
 const v=p.voyage;if(v==null)return true;
 const ok=(n,max)=>n===-1||natural(n,max);
 if(v.final!=null&&(typeof v.final!=='string'||v.final.length>200))return false;
 if(!natural(v.stage,4)||!ok(v.path,1)||(v.path===-1)!==(v.stage===0)||!natural(v.found,7)||!ok(v.worn,2)||v.worn>=0&&!hasLoot(v,v.worn)||!ok(v.wrong,2)||!natural(v.medals,7))return false;
 const b=v.battle;if(b==null)return true;
 return v.stage===3&&natural(b.diff,2)&&natural(b.topic,31)&&natural(b.id,11)&&natural(b.form,3)&&natural(b.trait,2)&&ok(b.relic,2)&&['mixed','armor','spent'].every(f=>typeof b[f]==='boolean')&&natural(b.seed,0xffffffff)&&natural(b.turn)&&natural(b.hp,124)&&natural(b.foe,150)&&ok(b.choice,3)&&ok(b.move,3)&&typeof b.report==='string'&&b.report.length<=250
}
function cargo(p,x,m){
 p.metal+=m;p.xp+=x;gainCompanion(p,x)
}
function dig(k,p,n,i){
 const v=voyageOf(p);
 if(!natural(n,2)||v.stage<[1,2,4][n]&&!(n===2&&v.medals)||hasLoot(v,n)||i!==findSpot(k,n))return false;
 v.found|=1<<n;if(v.worn===-1)v.worn=n;cargo(p,10,4);return true
}
function mapProgress(p,cmd,i){
 const v=p.voyage??=voyageOf(p);
 if(cmd==='v-route'&&v.stage===0&&natural(i,1)){v.path=i;v.stage=1;cargo(p,10,4)}
 else if(cmd==='v-clue'&&v.stage===1&&v.wrong<0&&natural(i,2)){
  if(i===0){v.stage=2;cargo(p,15,6)}else v.wrong=i
 }else if(cmd==='v-study'&&v.stage===1&&v.wrong>0)v.wrong=-1;
 else if(cmd==='v-field'&&v.stage===2&&routeReady(p)){v.stage=3;cargo(p,15,5)}
 else if(cmd==='v-wear'&&natural(i,2)&&hasLoot(v,i))v.worn=i;
 else if(cmd==='v-again'&&v.stage===4){v.stage=3;delete v.battle}
 else return false;
 return true
}
const heroLimit=(v,b)=>100+(v.path===1?14:0)+(b.relic===1?10:0);
const guardLimit=b=>[74,105,144][b.diff];
function beginGuard(p,k,topic,diff){
 const v=voyageOf(p);
 if(v.stage!==3||v.battle||!natural(topic,practiceList(k).length-1)||!natural(diff,2))return false;
 const b=v.battle={topic,diff,id:p.active,form:personal(p),trait:specialOf(p),mixed:isFused(p),armor:hasMix(p,3),relic:v.worn,spent:false,seed:Math.floor(Math.random()*4294967296),turn:0,choice:-1,move:-1,report:''};
 b.hp=heroLimit(v,b);b.foe=guardLimit(b);return true
}
const guardMoves=['돌파','반격','충전'];
function guardTurn(a,b){
 const [,,,skill,counter]=charts[a],charged=(b.turn+2)%3===0;
 const hit=[10,14,18][b.diff]+(charged?[17,13,15,19,16,15][a]:0);
 return {counter,charged,skill:charged?skill:'일반 공격',hit}
}
function guardQuestion(k,b){
 const pack=practiceList(k)[b.topic]||practiceList(k)[0],roll=rnd(intSeed(b.seed+'-'+Math.floor(b.turn/4))),i=toss(ramp(4),roll)[b.turn%4];
 const q=practiceQuestion(pack,i,Math.min(2,Math.floor(b.turn/4)+(b.diff===2?1:0)));
 const order=toss([i,...toss(ramp(4).filter(x=>x!==i),roll).slice(0,b.diff+1)],roll);
 return {...q,order}
}
function guardStep(p,k,a,cmd,i){
 const v=voyageOf(p),b=v.battle;if(!b||v.stage!==3)return false;
 if(cmd==='v-retreat'){delete v.battle;return true}
 if(!b.hp||!b.foe)return false;
 if(cmd==='v-next'&&b.move!==-1){b.turn++;b.choice=-1;b.move=-1;b.report='';return true}
 if(b.move!==-1)return false;
 const q=guardQuestion(k,b);
 if(cmd==='v-answer'&&b.choice===-1&&q.order.includes(i)){b.choice=i;p.studyFocus=b.topic;fieldCredit(p,practiceList(k)[b.topic],[gameRight(q,i)?q.answer:-1-q.answer]);return true}
 const ok=gameRight(q,b.choice);
 if(cmd!=='v-move'||b.choice===-1||!natural(i,3)||i===3&&(!ok||b.spent||b.form!==3))return false;
 b.move=i;if(i===3)b.spent=true;
 const intent=guardTurn(a,b),block=intent.charged&&intent.counter===i;
 let [dmg,shield,heal]=i===3?signatures[b.id].slice(1):[[24,0,0],[14,13,0],[11,3,14]][i];
 if(!ok){dmg=0;shield=0;heal=0}
 else dmg+=2*(b.form-1)+(v.path===0?2:0)+(b.trait===1?4:0)+(b.relic===0?2:0);
 shield+=(b.trait===2?4:0)+(b.turn===0&&b.armor?8:0)+(b.relic===2?3:0);
 if(block&&ok){shield+=25;dmg+=9}
 b.foe=Math.max(0,b.foe-dmg);
 const loss=b.foe?Math.max(0,intent.hit-shield):0,got=Math.min(heal,heroLimit(v,b)-b.hp);
 b.hp=Math.max(0,b.hp+got-loss);
 b.report=(ok&&block?'약점 공략! · ':'')+'피해 '+dmg+' · 받은 피해 '+loss+(got?' · 회복 '+got:'');
 if(!b.foe){
  const first=!(v.medals&1<<b.diff);
  v.medals|=1<<b.diff;v.stage=4;delete v.battle;
  v.final=b.report+' · '+['입문','표준','도전'][b.diff]+' 승리'+(first?' · 경험치 +30 · ◆ +12':'');
  if(first)cargo(p,30,12)
 }
 return true
}
function regionMenu(group){
 return `<div class="regionMenu">${Object.entries(soloGroups).map(([key,title],a)=>{
  const ids=team.filter(k=>soloBooks[k][0]===key),done=ids.filter(k=>profiles[k].voyage?.medals).length;
  return `<a href="#solo/area/${key}" class="${group===key?'selected':''}"><i class="vThumb" style="${voyageBg(a)}"></i>${islander(a+6)}<span><b>${title}</b><small>${charts[a][0]} · ${done}/${ids.length}</small></span></a>`
 }).join('')}</div>`
}
function areaStories(a){
 const {k,id,t}=so;
 if(t)return `<div class="row">${tag('연결 과목 · '+saveTitle(id),id+'/map')}${tag('연습 시험',k)}</div>`;
 const ids=team.filter(key=>areaNumber(key)===a);
 return `<details class="sCard connections"><summary>${chapterNames[a]} · 이어지는 과목 ${ids.length}개</summary><small>배우는 과목부터 시작하세요. 각 과목에서 동료와 기록이 따로 자랍니다.</small>
 ${ids.map((key,i)=>`<a class="row ${k===key?'sActive':''}" href="#solo/${key}/map"><b>${profiles[key].voyage?.medals?'★':shortCode(i+1)}　${saveTitle(key)}</b><span>${islandStory[key][0]} ›</span></a>`).join('')}</details>`
}
function mapLink(){
 const {k,id,p,root}=so,a=areaNumber(id),v=voyageOf(p);
 return `<div class="vLinks"><a href="${root}/map"><i class="vThumb" style="${voyageBg(a)}"></i><span><b>${charts[a][0]} 탐험 ›</b><small>${landmarks[v.stage]} · 보물 ${lootCount(v)}/3</small></span></a>
 <a href="${root}/drill">${islander(a)}<span><b>반복 훈련 ›</b><small>개념 · 응용 · ${practiceList(k).some(x=>examTracks[x.track]?.title.includes('기능사'))?'기능사 유형':'실전 문제'}</small></span></a></div>`
}
function treasureShelf(){
 const {k,p,id}=so,a=areaNumber(id),v=voyageOf(p);
 if(k==='solo')return '';
 return `<div class="sectionTitle"><h2>숨은 보물　${lootCount(v)} / 3</h2>${tag('지도 열기',k+'/map')}</div><div class="treasureShelf">${ramp(3).map(n=>{
 const unlocked=v.stage>=[1,2,4][n]||n===2&&v.medals,found=hasLoot(v,n);
 return `<div class="sCard ${found?'':'veiled'}">${lootArt(a,n)}<b>${found?esc(lootName(a,n,k)):'보물 '+(n+1)}</b><small>${relicBuffs[n]}</small>${found?soloButton('v-wear',n,v.worn===n?'장착 중':'장착',v.worn===n?'sActive':'',v.worn===n):unlocked?`<a class="chip" href="#solo/${k}/map/${n+1}">찾기 ›</a>`:`<small>${['경로 선택','단서 해독','첫 승리'][n]} 후</small>`}</div>`
 }).join('')}</div><small>한 번에 한 개만 장착할 수 있어요. 다음 수호자전부터 적용됩니다.</small>`
}
function chartView(a,v,n){
 const {k,p}=so,hunt=n>=0,spots=charts[a][5],coords=[[10,69],[29,v.path===1?68:32],[50,50+10*(a%2)],[72,[30,25,70,27,66,28][a]],[90,[62,65,31,65,32,67][a]]];
 const point=(x,y)=>`left:${x}%;top:${y}%`;
 const path=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${coords.join(' ')}" fill="none" stroke="#202742" stroke-width="2"/><polyline points="${coords.join(' ')}" fill="none" stroke="#ffdd92" stroke-width="1" stroke-dasharray="1.6 1.4" /></svg>`;
 return `<div class="vChart" style="${voyageBg(a)}">${hunt?spots.map(([x,y,label],i)=>`<button class="vSpot" style="${point(x,y)}" data-solo="v-dig" data-i="${i}" aria-label="${label} 조사" title="${label}">✦</button>`).join(''):path+coords.map(([x,y],i)=>`<button style="${point(x,y)}" class="vPin ${v.stage===i?'here':v.stage>i?'passed':''}" data-solo="v-pin" data-i="${i}" aria-label="${landmarks[i]}">${i===v.stage?partnerArt(p):i===3?islander(a+6):v.stage>i?'✓':i+1}<small>${landmarks[i]}</small></button>`).join('')}</div>`
}
function guardSetup(a,v){
 const {k,p,root}=so,packs=practiceList(k),i=so.areaTopic??(packs[p.studyFocus]?p.studyFocus:0),pack=packs[i];
 return `<div class="guideTalk">${islander(a+6,'float')}<div><h2>${charts[a][2]}의 시험</h2><p>${charts[a][3]} 예고가 뜨면 정답 후 ‘${guardMoves[charts[a][4]]}’로 막아 보세요. 전투 중에도 이어할 수 있어요.</p></div></div>
 <div class="sNav">${packs.map((x,j)=>soloButton('v-topic',j,esc(x.name),i===j?'sActive':'')).join('')}</div>
 <div>${studyTable(pack.pairs)}</div><div class="row">${partnerArt(p)}<b>${partnerName(p)} · ${titles[personal(p)-1]}</b>${tag('진화',k+'/growth')}${tag('합성',k+'/fusion')}</div>
 <div class="row">${['입문 · 보기 2개','표준 · 보기 3개','도전 · 보기 4개'].map((name,j)=>soloButton('v-begin',j,(v.medals&1<<j?'★ ':'')+name,j===0?'prime':'')).join('')}</div>`
}
function guardScreen(a,v,b){
 const {k}=so,q=guardQuestion(k,b),intent=guardTurn(a,b),ok=gameRight(q,b.choice);
 const hp=(name,n,max)=>`<span><b>${name}　${n}/${max}</b><meter value="${n}" max="${max}"></meter></span>`;
 const [,,foe]=charts[a],name=b.mixed?mixNames[b.id]:crewNames[b.id];
 const next=b.hp&&b.move>=0?turnAdvance(ok,soloButton('v-next',0,'다음 턴 ›','prime'),(b.turn+1)+'턴'):'';
 const controls=b.move>=0?'':b.choice===-1?'문제를 풀고 동료에게 명령하세요.':!ok?soloButton('v-move',0,'공격을 받고 계속하기','prime'):
 guardMoves.map((m,i)=>soloButton('v-move',i,m+' · '+['공격 24','공격 14 방어 13','공격 11 회복 14'][i],intent.charged&&intent.counter===i?'prime':'')).join('')+(b.form===3?soloButton('v-move',3,b.spent?'기술 사용 완료':skillDesc(b.id),'sGold',b.spent):'');
 return next+`<section class="sCard vFight"><div class="vDuel ${b.move>=0?'striking':''}" style="${voyageBg(a)}"><div>${hp(name,b.hp,heroLimit(v,b))}${hp(foe,b.foe,guardLimit(b))}</div>
 ${petArt(b.id,b.form,b.mixed?'hybrid':'')}${islander(a+6)}<i class="vBolt"></i></div>
 <div class="vAlert ${intent.charged?'charged':''}">${b.turn+1}턴　${b.move>=0?b.report:intent.skill+' · 공격 '+intent.hit+(intent.charged?' · '+guardMoves[intent.counter]+' 선택 시 저지!':'')}</div>
 ${b.hp?`${controls?'<div class="row vCommands">'+controls+'</div>':''}<h2>${esc(q.prompt)}</h2>${q.art||''}${drillButtons(q,q.order,b.choice,'v-answer')}
 ${b.choice>=0?`<div class="sReview"><b>${ok?'정답!':'정답　'+esc(answerNames(q))}</b>　${esc(q.ex)}</div>${questionFeedback(k,q,ok,"",b.choice)}`:''}
 <small>${esc(practiceList(k)[b.topic]?.name||'')} · 반복 훈련 ${drillRank(so.p.study?.[practiceList(k)[b.topic]?.key])}/12</small><details><summary>전투 중단</summary>${soloButton('v-retreat',0,'이번 전투를 포기하고 준비로')}</details>`:
 `<h2>잠시 후퇴했어요</h2><p>${esc(q.ex)}</p>${soloButton('v-retreat',0,'다시 준비하기','prime')}${tag('약점 훈련',k+'/drill/'+b.topic)}`}</section>`
}
function voyagePage(){
 const {p,k,id,root,param,t}=so,v=voyageOf(p),a=areaNumber(id),[land,guide,foe,,,spots]=charts[a];
 const [intro,field,journal,prompt,yes,no,no2,ex,end]=incident(k),chapter=activeChapter(k,id),n=+param-1;
 const hunt=natural(n,2)&&!hasLoot(v,n)&&(v.stage>=[1,2,4][n]||n===2&&v.medals);
 const title=`<div class="sectionTitle"><h2>${land}　/　${t?.title||chapter[0]}</h2><div class="row">${tag('🎮 소단원 게임',k+'/field')}${taskButton()}</div></div>`;
 if(v.battle&&!hunt)return title+guardScreen(a,v,v.battle);
 const chart=chartView(a,v,hunt?n:-1);
 let body='';
 if(hunt){
  body=`<h2>보물 ${n+1} · 빛나는 곳을 조사하세요</h2><p>“${spots[findSpot(k,n)][3]}”</p><div class="row">${spots.map((pt,i)=>soloButton('v-dig',i,pt[2])).join('')}${tag('탐험으로',k+'/map')}</div>${so.hint?`<p role="status">${so.hint}</p>`:''}`
 }else if(!v.stage)body=`<p>${intro}</p><b>어디부터 살펴볼까요?</b><div class="row">${soloButton('v-route',0,'현장 먼저 · 정답 피해 +2','prime')}${soloButton('v-route',1,'기록 먼저 · 체력 +14')}</div>`;
 else if(v.stage===1){
  const q={choices:[yes,no,no2],answer:0};
  body=`<p>${esc(intro)}</p><p><b>현장</b>　${esc(field)}</p><p><b>기록</b>　${esc(journal)}</p><h2>${esc(prompt)}</h2>
  ${drillButtons(q,toss(ramp(3),rnd(intSeed(k+'case'))),v.wrong,'v-clue')}
  ${v.wrong>0?`<p>${ex}</p>${soloButton('v-study',0,'단서 다시 확인','prime')}`:''}`
 }else if(v.stage===2){
  const mini=soloBooks[id][4];
  body=`<h2>해독 성공 · ${yes}</h2><p>${ex}</p><p>${routeReady(p)?'이 과목의 훈련 기록을 찾았어요. 수호자를 만날 준비가 됐습니다.':'이 과목에서 소단원 게임 한 판, 반복 훈련 한 바퀴, 미니게임 한 판 또는 시험 제출 중 하나를 마치세요.'}</p>
  <div class="row">${routeReady(p)?soloButton('v-field',0,'수호자 만나기 ›','prime'):''}${tag('반복 훈련',k+'/drill')}${tag(soloTypes[mini][0]+' 1단계',k+'/play/'+mini+'/1')}${tag('과목으로',k)}</div>`
 }else if(v.stage===3)body=guardSetup(a,v);
 else{
  const next=team[team.indexOf(id)+1],linked=next&&areaNumber(next)===a;
  const onward=!t&&linked?`<p>다음 연락은 ${saveTitle(next)}에서 왔어요. “${incident(next)[0]}”</p>${tag('다음 이야기 ›',next+'/map')}`:tag('같은 분야 탐험','area/'+soloBooks[id][0]);
  body=`<h2 class="sGold">★ ${foe} 격파 · 귀환!</h2><small>${esc(v.final||'')}</small><p>${end}</p>
  ${resultActions('<div class="resultStep">'+onward+'</div>')}
  <div class="row">${soloButton('v-again',0,'다른 난이도에 도전')}${tag('합성 연구소',k+'/fusion')}${fieldLink(k,p.studyFocus||0,p)}</div>`
 }
 return title+chart+`<section class="sCard vStory">${v.stage!==3||hunt?`<div class="guideTalk">${islander(a)}<div><p class="eyebrow">${guide}　·　${landmarks[v.stage]}</p>${so.pinText?`<b>${so.pinText}</b>`:''}</div></div>`:''}${body}</section>`+treasureShelf()+areaStories(a)
}
function voyageAction(cmd,i){
 const {p,k,id,param,root}=so,a=areaNumber(id),v=voyageOf(p);
 if(cmd==='v-pin'){
  if(i===v.stage&&so.param){location.hash=root+'/map';return}
  if(i===v.stage){document.querySelector('.vStory')?.scrollIntoView({block:'center'});return}
  so.pinText=i>v.stage?'먼저 ‘'+landmarks[v.stage]+'’ 임무를 마쳐 주세요.':[incident(k)[0],incident(k)[v.path+1],'현장 훈련 완료','수호자 격파'][i];paintSolo();return
 }
 if(cmd==='v-topic'&&natural(i,practiceList(k).length-1)){so.areaTopic=i;paintSolo();return}
 if(cmd==='v-dig'){
  if(!dig(k,p,+param-1,i)){so.hint=charts[a][5][i][2]+' 주변에는 없어요. 다른 빛을 찾아보세요.';paintSolo();return}
  toast(lootName(a,+param-1,k)+' 발견!　◆ +4');ring(true);p.last=root+'/map';save(k);location.hash=p.last;return
 }
 if(cmd==='v-begin'){if(!beginGuard(p,k,so.areaTopic??(practiceList(k)[p.studyFocus]?p.studyFocus:0),i))return}
 else if(cmd==='v-clue'&&v.stage===1&&v.wrong<0)answerFlash(!i);
 if(cmd!=='v-begin'&&!guardStep(p,k,a,cmd,i)&&!mapProgress(p,cmd,i))return;
 if(cmd==='v-answer')answerFlash(gameRight(guardQuestion(k,v.battle),i));
 if(cmd==='v-move'&&v.stage===4)ring(true);
 delete so.pinText;p.last=root+'/map';save(k);paintSolo();
 if(['v-begin','v-move','v-next'].includes(cmd))scrollTo(0,0)
 if(cmd==='v-move'&&v.stage===4)showGameResult($('.vStory'))
}
