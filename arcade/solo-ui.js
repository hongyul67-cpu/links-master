'use strict';
const soloCache=new Map(),shortCode=n=>String(n).padStart(2,'0');
let so={},pageSerial=0;
const soloButton=(action,n,label,cls='',disabled=false)=>`<button type="button" data-solo="${action}" data-i="${n}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`;
const outLink=(name,url)=>{
 if(!/^\/(?!\/)/.test(url))return '';
 const dest=new URL(url,'https://hongyul67-cpu.github.io');
 if(['bp-slide','bp-sheet','module-stage'].some(p=>dest.searchParams.has(p)))dest.searchParams.set('lesson-tab','1');
 return `<a class="chip" href="${esc(dest.href)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`
};
const petArt=(i=0,stage=1,cls='')=>`<i aria-hidden="true" class="sPet phase${stage} ${cls}" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></i>`;
const studyTable=pairs=>pairs.map(([a,b])=>`<div class="fact"><strong>${esc(a)}</strong><span>${esc(b)}</span></div>`).join('');
const areaStyle=['#74f5d0','#ffcf67','#b7afff','#77d6ff','#ffacaa','#aff08b'];
const trackIndex=id=>Object.keys(soloGroups).indexOf(soloBooks[id]?.[0]);
const friendCount=p=>p.xpPet.filter(n=>n>=0).length;
const tag=(t,s)=>`<a class="chip" href="#solo${s?'/'+s:''}">${esc(t)}</a>`;
function creditBattle(k,r,unit){
 const p=profiles[k];if(!p)return;
 const last=COURSES[k]?.units.findIndex(u=>u.id===(unit||profiles[COURSES[k].part]?.last));if(last>=0){p.studyFocus=last;r.learned=fieldCredit(p,practiceList(k)[last],(r.practice||[]).filter((_,n)=>!r.variants?.[r.queue[n]]),!!(r.mode===1||r.mode===3))}
 recordWin(k,p,r);r.petMetal=3+r.points+(r.catches||0);
 p.metal+=r.petMetal;p.xp+=2*r.points+2;gainCompanion(p,2*r.points+2);p.duel=(p.duel||0)+1;
 if(last>=0&&r.learned)p.last=drillKey(k,last);else if(!p.last)p.last='#solo/'+k+'/crew';save(k)
}
function scopeOf(k,u,i){
 if(k==='basic-skills'&&u<3)return ['basic-kor','basic-eng','basic-math'][u];
 if(k==='career-ncs'){
  const groups=['comm comm relation relation','math math problem problem','resource resource info info tech tech','self self org org ethic ethic','math math math math problem','info','comm math resource problem math math','self self self self self self','org org comm comm comm'];
  const a=groups[u]?.split(' ')[i];if(a)return 'ncs-'+a
 }
 return k
}
function unpack(data){
 const entries=data.units.flatMap(([book,name,rows],u)=>rows.map((row,i)=>({book,name,u,i,row,sid:lessonId(row[1]),scope:scopeOf(data.id,u,i)})));
 return {...data,entries}
}
async function soloRoute(){
 const [,k='',mode='',param='',lev='']=location.hash.slice(1).split('/'),hash=location.hash,serial=++pageSerial;
 so={};$main.innerHTML='<p class="sWait">과목 기록을 열고 있어요…</p>';
 if(!['solo',...team,...Object.keys(examTracks)].includes(k)){
  $main.innerHTML=soloLobby(k,mode);return
 }
 const t=examTracks[k],id=t?.parent||k;
 let data,chapters;
 if(id!=='solo'){
  try{
   if(!soloCache.has(id)){
    const res=await fetch('../teach/trail/'+id+'.json');
    if(!res.ok)throw Error();
    soloCache.set(id,unpack(await res.json()))
   }
   data=soloCache.get(id)
   if((mode==='field'||mode==='retro')&&param&&t?.type!=='cert')chapters=await fieldChapters(id,data)
  }catch{
   if(serial===pageSerial&&hash===location.hash)$main.innerHTML='<p class="sWait">수업 목차 연결을 확인해 주세요.</p><a class="chip" href="#solo">과목 목록</a> '+soloButton('reload',0,'다시 불러오기');
   return
  }
 }
 if(serial!==pageSerial||hash!==location.hash||!profiles[k])return;
 const p=profiles[k],root='#solo/'+k,lesson=data?.entries.find(x=>x.sid===mode);
 if(lesson&&lesson.scope!==k&&(k===id||t?.type!=='cert')){location.replace(hash.replace('#solo/'+k+'/', '#solo/'+lesson.scope+'/'));return}
 if(data&&mode==='field'&&k===id&&param.startsWith('unit-')){
  const key=param.slice(5),unit=COURSES[k]?.units.find(u=>u.id===key);
  if(unit){
   const list=data.entries.filter(x=>x.scope===k);
   const e=battleLesson(k,unit,list,chapters);
   if(e){location.replace(retroPath(k,e.sid,schoolGame(k),1,lev==='book'&&vaultFor(k)?'book':'h1'));return}
  }
 }
 if(data&&(mode==='field'||mode==='retro')&&k===id){
  const origin=data.entries.find(x=>x.sid===param);
  if(origin&&origin.scope!==k){location.replace(hash.replace('#solo/'+k+'/', '#solo/'+origin.scope+'/'));return}
 }
 const entries=data?.entries.filter(x=>!t||x.scope===k)||[];
 if(mode==='cbt'&&p.cbt?.run&&p.last!==hash){p.last=hash;save(k)}
 const area=soloBooks[id]?.[0];
 document.title=saveTitle(k)+' · 공장섬';document.body.style.setProperty('--tone',areaStyle[trackIndex(id)]||areaStyle[0]);
 so={k,id,p,t,data,chapters,entries,root,area,mode,param,lev,lesson,hash,serial};
 if((lesson||mode==='play')&&Object.hasOwn(soloTypes,param)&&(+lev>=1&&+lev<=12&&Number.isInteger(+lev))&&(param!=='restore'||lesson)&&(param!=='match'||data)){
  const seed=intSeed(k+'|'+mode+'|'+param+'|'+lev),stage=+lev;
  const bag=COURSES[id]?.units;
  const unit=relatedUnits(id,lesson)[0]||bag?.[seed%bag.length];
  const focused=basicLesson(lesson?.row);
  const pairs=focused|| (t?topicPairs(t.keys[seed%t.keys.length]):unit?.pairs||quizPairs[id]);
  let r=p.jobs[param],changed=false;
  if(!r||r.path!==hash){r=newRun(param,stage,seed,hash);changed=true}
  const m=design(r,{title:lesson?.row[0],pairs});
  try{gameState(r,m)}catch{r=newRun(param,stage,seed,hash);changed=true}
  so.run=r;so.model=m;so.topic=focused?lesson.row[0].split(' — ')[0]:t?saveTitle(k):unit?.name||saveTitle(k);
  p.jobs[param]=r;
  if(changed||p.last!==hash){p.last=hash;save(k)}
 }
 paintSolo()
}
function soloLobby(k,mode){
 let top=`<nav class="sNav"><a href="#">← 수업 게임</a>${tag('전체 모험','')}${Object.entries(practiceGroups).map(([id,g])=>tag(g[0],id)).join('')}${tag('자유 모험','solo/games')}<a class="chip" href="#assign">교사용 · 과제 만들기</a></nav>`;
 const current=Object.hasOwn(practiceGroups,k)?practiceGroups[k]:null,group=k==='area'&&Object.hasOwn(soloGroups,mode)?mode:'';
 const card=id=>{
  const p=profiles[id],entry=soloBooks[id],t=examTracks[id];
  return `<article class="sCard fCourse"><a href="#solo/${id}" class="sPick"><span>${t?examBank(id).length+'문제 · 최고 '+(p.cbt?.best||0)+'점':entry[2]+'개 단원 · '+entry[3]+'장'}</span>
  <h3>${saveTitle(id)}</h3><small>${t?soloBooks[t.parent][1]:islandStory[id][0]}</small>
  <div class="row">${partnerArt(p)}<b>도감 ${friendCount(p)}/12</b><small>${landmarks[voyageOf(p).stage]}</small> <b>›</b></div></a>${gamePill(id,null,vaultFor(id)?'실전 게임 · 🔒 원문':t?'게임 연습':'소단원 게임')}</article>`
 };
 const started=[...team,...Object.keys(examTracks),'solo'].filter(id=>profiles[id].last);
 let out=`<div class="sHero vista">${roomScene(current?k==='exams'?0:k==='basic'?4:5:group?Object.keys(soloGroups).indexOf(group):1)}<div><p class="eyebrow">공장섬　 /　 혼자 도전</p><h1>${current?current[2]:group?soloGroups[group]:'내 과목에서 키우는 동료'}</h1><p>${k==='ncs'?'영역별 실전과 원문 게임을 고르세요. 수업 코드는 원문을 열 때만 필요해요.':current?'과목마다 시험과 오답, 동료 도감이 따로 저장돼요.':'지도에서 과목을 고르세요. 한 과목만으로도 동료 12종을 모아 진화·합성할 수 있어요.'}</p></div>${petArt(current?6:11,3,'float')}</div>`;
 if(current)return top+out+`<section class="sGrid">${Object.keys(examTracks).filter(id=>examTracks[id].type===current[1]).map(card).join('')}</section>`;
 if(started.length&&!group)out+=`<div class="sNav"><b>이어서 하기</b>${started.map(id=>`<a class="chip" href="${esc(profiles[id].last)}">${saveTitle(id)} ›</a>`).join('')}</div>`;
 out+=regionMenu(group);
 return top+out+Object.keys(soloGroups).filter(x=>!group||x===group).map((x)=>`<div class="sHeadline" style="--tone:${areaStyle[Object.keys(soloGroups).indexOf(x)]}"><p class="eyebrow">${soloGroups[x]}</p><h2>${chapterNames[Object.keys(soloGroups).indexOf(x)]}</h2><section class="sGrid">${team.filter(id=>soloBooks[id][0]===x).map(card).join('')}</section></div>`).join('')
}
function soloNav(){
 const {k,t,area,p,root}=so;
 return `<div class="sNav">${tag('← 모험','')}${t?tag(practiceGroups[groupKey(k)][0],groupKey(k)):area?tag(soloGroups[area],'area/'+area):''}
 <a href="${root}" class="sName">${saveTitle(k)}</a>${k==='solo'?'':tag('🎮 소단원',k+'/field')+tag('탐험 지도',k+'/map')+tag('반복 훈련',k+'/drill')}${tag('혼자 놀기',k+'/games')}${tag('작업실',k+'/room')}<a class="chip sBuddy" href="${root}/crew">${partnerArt(p)}도감 ${friendCount(p)}/12　◆ ${p.metal}</a></div>`
}
function storyPanel(){
 const {k,id,p,root,t}=so,done=p.done.includes(id),next=team[team.indexOf(id)+1];
 const [title,mission,loot]=activeChapter(k,id)||['자유 모험','매 판마다 부품을 모아 함께할 동료를 찾아보자.',''];
 const earned=t?p.cbt?.perfect:done;
 return `<div class="sHero vista">${roomScene(areaNumber(id))}<div><p class="eyebrow">${t?t.title+'　 /　 연습실':k==='solo'?'자유 모험':chapterNames[trackIndex(id)]+'　 /　 '+saveTitle(k)}</p>
 <h1>${t?.type==='cert'?t.title+' 도전':title}</h1>
 <p>${t?.type==='cert'?'5문제부터 도전해요. 첫 만점으로 이 과목의 금빛 휘장을 완성하세요.':mission}</p>
 ${loot?`<b class="sGold">${earned?'★ 획득　':'☆ 목표　'}${t?t.title+' 휘장'+(earned?'':' · 만점 도전'):loot}</b>`:''}
 ${!t&&loot&&!done?'<small>원하는 장의 소단원 게임 한 판 또는 같은 장의 기록 복원과 실습을 마치세요.</small>':''}
 ${!t&&done&&next?`<a href="#solo/${next}">다음 이야기 · ${islandStory[next][0]} →</a>`:''}
 ${xp(p)}</div><a href="${root}/crew">${partnerArt(p,'float')}${partnerName(p)} · ${personal(p)}단계</a></div>`
}
function catalogue(){
 const {k,id,p,t,data,entries,root}=so;
 if(!data)return storyPanel()+roomSceneHeader(k,p,id)+companionLinks(k,p)+gameMenu();
 const related=Object.keys(examTracks).filter(x=>examTracks[x].parent===id);
 const lessonList=data.units.map(([book,name],u)=>{
  const rows=entries.filter(x=>x.u===u);if(!rows.length)return '';
  const done=rows.filter(x=>lessonWon(profiles[x.scope],x.sid)).length;
  return `<article class="sCard fUnit" data-filter="${esc([book,name,...rows.map(a=>a.row[0])].join(' '))}"><a href="${root}/u${u+1}"><small>${shortCode(u+1)}　 ${esc(book)}</small><h3>${esc(name)}</h3><span>${done} / ${rows.length}장 완료　›</span></a>${unitGameStatus(rows)}${gamePill(rows[0].scope,rows[0].sid,'게임 시작')}</article>`
 }).join('');
 return gameProgress(fieldRows(so))+schoolEntry(k,fieldRows(so))+storyPanel()+fieldEntry()+mapLink()+roomSceneHeader(k,p,id)+companionLinks(k,p)+`<div class="sNav">${p.last&&p.last!==root?`<a class="prime" href="${esc(p.last)}">이어서 하기 ›</a>`:''}${tag('동료 키우기',k+'/crew')}${tag('미니게임 10종',k+'/games')}
 ${!t&&COURSES[id]?`<a class="chip" href="#${COURSES[id].part}/${id}">단원 문제 · 전투 ›</a>`:''}
 ${t?tag('연결 과목 · '+saveTitle(id),id):related.map(x=>tag(saveTitle(x)+' 연습',x)).join('')}</div>`+
 (t?examControls(k,p):sideQuestLink(id,p))+
 (lessonList?`<div class="sectionTitle"><h2>수업 단원 선택</h2><input aria-label="단원 또는 장 검색" id="soloFilter" type="search" placeholder="단원 또는 장 검색"></div><section class="sGrid">${lessonList}</section><p hidden id="noSolo">일치하는 단원이 없습니다.</p>`:'')+
 activityStrip(null)
}
function unitMenu(){
 const {data,entries,mode,k}=so,u=Number(mode.slice(1))-1,rows=entries.filter(x=>x.u===u);
 if(!rows.length)return catalogue();
 return `<div class="sectionTitle"><h2>${esc(data.units[u][1])}</h2>${tag('다른 단원',k)}</div><section class="sGrid">${rows.map(({row,sid,i,scope})=>`<article class="sCard fUnit"><a href="#solo/${scope}/${sid}"><small>${shortCode(i+1)}　 ${saveTitle(scope)}</small><h3>${esc(row[0])}</h3><span>${lessonWon(profiles[scope],sid)?'★ 임무 완료':['도전 시작','기록 복원 완료','실습 완료'][profiles[scope].proof[sid]||0]} ›</span></a>${fieldBadge(profiles[scope],sid)}${gamePill(scope,sid,'이 장 게임')}</article>`).join('')}</section>`
}
function lessonRoom(){
 const {k,id,p,root,lesson:{row,name,u,i,sid},entries}=so,proof=p.proof[sid]||0;
 const next=entries[entries.findIndex(x=>x.sid===sid)+1],c=COURSES[id],first=so.t?({ 'basic-math':'scale','basic-eng':'memory','basic-kor':'match','ncs-resource':'shop','ncs-tech':'robot','ncs-info':'inspect' }[k]||'match'):soloBooks[id][4];
 const gameLink=(key,n)=>`<a class="${n?'chip':'prime'}" href="${root}/${sid}/${key}/${1+((i+u)%4)}">${soloTypes[key][0]} ›</a>`;
 const recommended=relatedUnits(id,so.lesson),focused=basicLesson(row);
 const point=focused?practiceList(k).findIndex(x=>x.pairs===focused):recommended.length?c.units.indexOf(recommended[0]):-1;
 return `<section class="sCard mission"><div class="row">${tag(name,k+'/u'+(u+1))}${soloButton('share',0,'이 장 링크 복사')}</div>
 <p class="eyebrow">${activeChapter(k,id)[0]}　 /　 ${shortCode(i+1)}장</p><h1>${esc(row[0])}</h1><p>${activeChapter(k,id)[1]}</p>
 <div class="row">${fieldBadge(p,sid)}${gamePill(k,sid,'이 장 게임')}${vaultFor(k)?tag('🔒 원문 게임',retroPath(k,sid,schoolGame(k),1,'book').slice(6)):''}${tag(point>=0?'반복 훈련 · '+practiceList(k)[point].name+' → 실전':'과목 훈련 선택 → 실전',k+'/drill/'+(point>=0?point:'list')+'/'+sid)}${tag('과목 탐험',k+'/map')}${outLink('이 장 설명',row[1])}${outLink(row[3]?'PC 활동지':'활동지',row[2])}${outLink('A4 인쇄',row[3])}</div></section>
 <div class="sExam"><div class="sCard"><h2>${proof&1?'✓':'01'}　수업 기록 복원</h2><p>설명을 읽은 뒤 이 장의 제목 조각을 순서대로 모아 보세요.</p>
 <a class="prime" href="${root}/${sid}/restore/1">제목 복원하기 ›</a>
 ${recommended.length?'<small>관련 단원 전투</small>'+recommended.map(v=>`<a class="chip" href="${pathOf(v.id)}">${v.name} ›</a>`).join(''):c?`<a class="chip" href="#${c.part}/${id}">관련 단원 문제 선택</a>`:''}</div>
 <div class="sCard"><h2>${proof&2?'✓':'02'}　보너스 실습</h2><p>과목 개념을 연결하거나 퍼즐 하나를 풀면 완료돼요.</p><div class="row">${[...new Set([first,'match',freeTypes[(u+i+2)%9]])].map(gameLink).join('')}</div></div></div>
 <div class="sNav">${lessonWon(p,sid)?'★ 이 장 완료':''}${tag('내 도감',k+'/crew')}${next?tag('다음 장 ›',next.scope+'/'+next.sid):tag('과목으로',k)}</div>`
}
function collectedLessons(){
 const {k,p,entries,id,t}=so;
 const rows=entries.filter(e=>e.scope===k&&lessonWon(p,e.sid));
 if(!entries.length&&!t)return '';
 const learned=new Set(p.cbt?.mastered||[]),topics=t?t.keys.map((key,i)=>{
  const start=practiceCases[k].length+8*i,progress=ramp(4).filter(j=>learned.has(start+j)||learned.has(start+j+4)).length;
  const labels=topicPairs(key).map(a=>a[0]).join(' · ');
  return `<details class="sCard ${progress===4?'sActive':''}"><summary>${progress===4?'★':'☆'} 개념 카드 ${shortCode(i+1)}　${progress}/4</summary><p>${esc(labels)}</p>${studyTable(topicPairs(key))}</details>`
 }).join(''):'';
 return `<div class="sectionTitle"><h2>${saveTitle(k)} 수집함</h2><small>${t?'시험에서 네 개념을 각각 맞히면 카드에 별이 붙어요.':'소단원 게임이나 기록과 실습을 마친 장이 수업 카드가 됩니다.'}</small></div>
 ${topics?`<div class="sGrid">${topics}</div>`:''}
 ${p.done.includes(id)?`<section class="sCard"><b class="sGold">★ ${activeChapter(k,id)[2]}</b><p>${activeChapter(k,id)[1]}</p></section>`:''}
 ${rows.length?`<details class="sCard" open><summary>완성한 수업 카드 ${rows.length}장</summary><div class="sGrid">${rows.map(e=>`<a class="sCard sActive" href="#solo/${k}/${e.sid}"><small>${esc(e.name)}</small><h3>${esc(e.row[0])}</h3><span>★ 다시 도전</span></a>`).join('')}</div></details>`:''}`
}
function crewRoom(){
 const {k,p,t,id}=so;
 const jobs=['클리어 부품 추가','함께 얻는 경험치 증가','동료 성장 가속','별 3개 판정 여유'];
 const achievements=[['첫 출동',p.wins,1],['숙련 기사',p.xp,100],['모험 원정대',friendCount(p),6],['동료 마스터',p.xpPet.filter(x=>x>=100).length,1],['별빛 상자',Object.values(p.stars).reduce((a,b)=>a+b,0),30],t?['만점 휘장',p.cbt?.perfect||0,1]:id==='solo'?['게임 탐험가',new Set(Object.keys(p.stars).map(a=>a.replace(/\d+/,''))).size,9]:[islandStory[id][2],+p.done.includes(id),1]];
 return storyPanel()+roomSceneHeader(k,p,id)+`<div class="sNav">${tag('과목으로',k)}${tag('부품 모으기',k+'/games')}<span>이 과목에서만 사용 · ◆ ${p.metal}개</span></div>
 <div class="sBadges">${achievements.map(([a,n,x])=>`<span class="${n>=x?'sGold':''}">${n>=x?'★':'☆'} ${a} ${Math.min(x,n)}/${x}</span>`).join('')}</div>
 <div class="sectionTitle"><h2>동료 도감　${friendCount(p)}/12</h2><small>함께하면 경험치 32 · 100에서 진화합니다. 특성은 미니게임에 적용돼요.</small></div>
 ${companionLinks(k,p)}<div class="sCrew">${p.xpPet.map((x,i)=>{
 const locked=x===-1,st=stageOf(x),on=i===p.active;
 return `<div class="sCard ${on?'sActive':''}"><small>NO. ${shortCode(i+1)}　 ${crewJobs[i%4]}</small>
 ${petArt(i,st,locked?'grey':on?'float':'')}<h3>${crewNames[i]} ${locked?'':('✦'.repeat(st))}</h3><span>${jobs[i%4]}</span>
 ${locked?'<small>부품 ◆ '+heroPrice(i)+'개</small>':`<small>${st}단계 · ${x} XP</small><meter min="0" max="${st===1?32:100}" value="${Math.min(100,x)}"></meter>`}
 <a class="chip" href="#solo/${k}/growth/${i}">진화 보기</a>${soloButton('friend',i,on?'함께하는 중':locked?'영입하기':'교대하기',on?'prime':'',on||locked&&p.metal<heroPrice(i))}</div>`
 }).join('')}</div>`
}
function gameMenu(){
 const {k,p,root}=so;
 return `<div class="sectionTitle"><h1>혼자 놀기</h1>${tag('동료 키우기',k+'/crew')}</div><p class="sub">단계를 자유롭게 고르세요. 각 게임은 마지막에 연 한 판을 이어서 할 수 있어요.</p>
 <div class="sGrid">${(k==='solo'?freeTypes:[...freeTypes,'match']).map(key=>{
 const [name,desc,icon,col]=soloTypes[key],r=p.jobs[key],next=ramp(12).find(i=>!p.stars[key+(i+1)]);
 return `<div class="sCard sGame" style="--accent:${col}"><div class="row">${exhibit(key==='match'?7:[3,4,2,5,8,0,6,11,10][freeTypes.indexOf(key)])}<h2>${name}</h2></div><p>${desc}</p>
 <a class="prime" href="${r&&!r.reward?esc(r.path):root+'/play/'+key+'/'+((next??0)+1)}">${r&&!r.reward?'이어서 하기':(next??0)+1+'단계 시작'} ›</a>
 <div class="sStages">${ramp(12).map(i=>`<a href="${root}/play/${key}/${i+1}">${i+1}<small>${'★'.repeat(p.stars[key+(i+1)]||0)||'·'}</small></a>`).join('')}</div></div>`
 }).join('')}</div>`
}
function boardGame(r,m){
 const state=gameState(r,m),q=r.log,n=m.n;
 const tile=(i,l,cls='',disable=false)=>soloButton('tile',i,l,cls,disable);
 const grid=(n,html,cls='')=>`<div class="sBoard ${cls}" style="--n:${n}">${html.join('')}</div>`;
 const symbols=['◆','✚','✿','▲','☀','✦','☂','★'];
 switch(r.kind){
 case 'robot':
  return grid(n,ramp(n*n).map(i=>`<i class="${m.walls.includes(i)?'sWall':state.path.includes(i)?'sTrail':''}">${i===n*n-1?'⚑':m.walls.includes(i)?'▨':''}${!i?partnerArt(so.p):''}</i>`),'robotGrid')+
  `<div class="orders">${q.map(i=>direction[i]).join(' ')||'방향을 눌러 이동 예약'}</div><div class="row">${direction.map((d,i)=>tile(i,d)).join('')}${soloButton('launch',0,'출발','prime',!q.length)}</div>`;
 case 'shop':
  return `<h2>${state.cash} / ${m.target}점　·　자재 ${state.left}개</h2><meter value="${state.cash}" max="${m.target}"></meter>`+(state.failed?'<p>근무일이 끝났어요. 수익이 큰 주문에 쓸 자재를 먼저 확보해 보세요.</p>':
   `<b>${q.length+1}일차 / ${m.days}일</b><div class="sOrders">${m.orders[q.length].map(([need,cash],i)=>tile(i,exhibit((q.length*3+i+r.seed)%12)+'<br>주문 '+(i+1)+'<br>자재 −'+need+'<br>이익 +'+cash,'',state.left<need)).join('')}</div>${tile(3,'오늘은 자재 입고 +'+m.supply)}`);
 case 'wire':
  return `<small>왼쪽 위 전원 → 오른쪽 아래 램프</small>`+grid(n,state.cells.map((mask,i)=>tile(i,`<svg viewBox="0 0 48 48" role="img" aria-label="${direction.filter((_,d)=>mask&1<<d).join(' ')}"><g fill="none" stroke="currentColor" stroke-width="6">${['24 0','48 24','24 48','0 24'].map((xy,d)=>mask&(1<<d)?`<path d="M24 24L${xy}"/>`:'').join('')}</g><circle cx="24" cy="24" r="5" fill="currentColor"/></svg>`,(state.on.has(i)?'lit ':'')+(i===0||i===n*n-1?'sCurrent':''))),'wireGrid');
 case 'press':return grid(n,state.cells.map((on,i)=>tile(i,on?'✦':'○',on?'lit':'')));
 case 'crane':
  return `<div class="sCranes">${state.stacks.map((stack,i)=>tile(i,stack.map(v=>`<i style="width:${v*17+12}%;background:hsl(${v*43} 74% 67%)">${v}</i>`).join('')+'<b>'+['출발','중간','도착'][i]+'</b>',state.selected===i?'sActive':'')).join('')}</div>`;
 case 'scale':
  return `<h2>${state.mass} kg　/　주문 ${m.target} kg</h2><div class="sBeam" style="transform:rotate(${Math.max(-10,Math.min(10,(m.target-state.mass)*.55))}deg)"></div><div class="sOrders">${m.weights.map((v,i)=>tile(i,v+' kg',q.includes(i)?'sActive':'')).join('')}</div>`;
 case 'inspect':
  return `<b>기준판　→　검사판　·　${q.length}/${m.solution.length}</b><div class="sCompare">`+grid(n,m.base.map(j=>`<i>${symbols[j]}</i>`))+grid(n,m.check.map((j,i)=>tile(i,symbols[j],q.includes(i)?'lit':'',q.includes(i))))+'</div>';
 case 'memory':
  return grid(4,m.tiles.map((v,i)=>tile(i,state.found.includes(i)||state.selected===i||state.bad.includes(i)?exhibit((v+r.seed)%12)+`<span class="sBlind">${exhibitNames[(v+r.seed)%12]}</span>`:'?',state.found.includes(i)?'lit':state.bad.includes(i)?'bad':state.selected===i?'sActive':'',state.found.includes(i))));
 case 'signal':
  return `<b>${q.length} / ${m.solution.length}　신호</b>${soloButton('replay',0,r.seen?'처음부터 신호 다시 보기':'신호 보기','prime')}`+grid(3,ramp(6).map(i=>tile(i,i+1,'',!r.seen)))+`<div class="orders">${q.map(x=>x+1).join('　')}</div>`;
 case 'restore':
  return `<p>${esc(so.lesson.name)}</p><div class="orders">${q.map(i=>esc(m.tiles[i])).join(' ')||'첫 조각을 선택하세요'}</div><div class="row">${m.tiles.map((a,i)=>tile(i,esc(a),q.includes(i)?'lit':'',q.includes(i))).join('')}</div>`;
 case 'match':
  const card=(i,label)=>tile(i,esc(label),state.found.includes(i)?'lit':state.bad.includes(i)?'bad':state.selected===i?'sActive':'',state.found.includes(i));
  return `<b>${esc(so.topic)} · 과목 개념</b><div class="sPair"><div>${m.set.map((v,i)=>card(i,v[0])).join('')}</div><div>${m.order.map((v,i)=>card(i+4,m.set[v][1])).join('')}</div></div>`;
 }
}
function playRoom(){
 const {p,root,k,run:r,model:m,lesson}=so;
 const [name,desc,icon,col]=soloTypes[r.kind],back=lesson?root+'/'+lesson.sid:root+'/games',leave=`<a class="chip" href="${back}">${lesson?'이 장으로':'게임 선택'}</a>`;
 if(r.reward){
  const evolved=r.before!==r.after;
  return `<section class="sCard sVictory">${petArt(r.pet,r.after,'float')}<p class="stars">${'★'.repeat(r.stars)}</p><h1>${evolved?crewNames[r.pet]+' 진화!':name+' 완료!'}</h1>
  <p>부품 ◆ +${r.reward}　경험치 +${r.xp}　·　${crewNames[r.pet]} ${r.after}단계</p>${taskSlot()}
  ${lesson&&lessonWon(p,lesson.sid)?gameContinue(lesson):''}
  ${r.promoted?`<h2>★ ${activeChapter(k,so.id)[2]} 획득</h2><p>${activeChapter(k,so.id)[0]} 임무를 완수했습니다.</p>`:''}
  <div class="row">${lesson?`<a class="prime" href="${back}">${lessonWon(p,lesson.sid)?'이 장으로 돌아가기':'남은 임무 도전'} ›</a>`:r.stage<12?`<a class="prime" href="${root}/play/${r.kind}/${r.stage+1}">다음 단계 →</a>`:''}
  ${tag('동료 키우기',k+'/crew')}${k==='solo'?'':tag('탐험으로',k+'/map')}${soloButton('again',0,'한 판 더')}${lesson?'':leave}</div></section>`
 }
 const ready=r.started;
 return `<section class="sCard sPlay" style="--accent:${col}"><div class="row"><h2>${icon}　${name}</h2><small>${lesson?'수업 임무':r.stage+' / 12단계'}</small>${taskButton()}${leave}</div><p>${desc}</p>
 <div class="sPuzzle">${ready?boardGame(r,m):`<h3>${r.kind==='restore'?'원래 제목을 읽어 보세요':esc(so.topic)+' · 먼저 배우기'}</h3>${r.kind==='restore'?`<h2>${esc(lesson.row[0])}</h2>${outLink('설명 자료',lesson.row[1])}`:'<div>'+studyTable(m.set)+'</div>'}${soloButton('begin',0,'기억했어요 · 도전 시작','prime')}`}</div>
 ${ready?`<div class="row"><small>동작 ${r.steps}회 · 실수 ${r.errors}회</small>${soloButton('undo',0,'되돌리기','',!r.log.length)}${soloButton('again',0,'처음부터')}${['restore','match'].includes(r.kind)?soloButton('learn',0,'다시 배우기'):''}</div>`:''}</section>`
}
function paintSolo(){
 const {p,k,hash,mode,run,t,data,lesson}=so;
 if(!p||p!==profiles[k]||hash!==location.hash)return;
 $main.innerHTML=soloNav()+(mode==='workshop'&&data?activityRoom():(mode==='retro'&&data)?retroPage():(mode==='field'&&data)?fieldPage():run?playRoom():k!=='solo'&&mode==='map'?voyagePage():k!=='solo'&&mode==='drill'?drillPage():mode==='growth'?growthPage():mode==='fusion'?fusionPage():mode==='room'?atelier():mode==='crew'?crewRoom()+(k==='solo'||k==='career-ncs'?'':retroGallery(k,p,true))+treasureShelf()+rivalGuide(k,p)+collectedLessons():mode==='games'?gameMenu():t&&mode==='cbt'?testPage(k,p):t&&mode==='learn'?learnExam(k,p):lesson?lessonRoom():data&&/^u\d+$/.test(mode)?unitMenu():catalogue())
 soloTask();if(mode==='workshop')watchExercise();if(mode==='retro'){if(so.pack?.tier==='book')hydrateSchoolPictures();retroMount()}
}
async function animatePuzzle(run,model){
 const current=so,bot=run.kind==='robot',pause=ms=>new Promise(res=>setTimeout(res,ms)),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const board=$('.sBoard'),seq=bot?gameState(run,model).path:model.solution;
 so.busy=true;
 if(!bot){run.log=[];run.seen++}
 for(const i of seq){
  if(current!==so||!board.isConnected)return;
  const cell=board.children[i];
  if(bot)cell.append(board.querySelector('.sPet'));else cell.classList.add('signalOn');
  await pause(bot?(reduced?0:160):550);
  cell.classList.remove('signalOn');if(!bot)await pause(170)
 }
 current.busy=false;return current===so&&board.isConnected&&profiles[so.k]===so.p
}
document.addEventListener('input',e=>{
 if(e.target.id!=='soloFilter')return;
 const clean=s=>s.toLowerCase().replace(/\s+/g,''),term=clean(e.target.value);
 let count=0;document.querySelectorAll('[data-filter]').forEach(a=>{a.hidden=!clean(a.dataset.filter).includes(term);if(!a.hidden)count++});$('#noSolo').hidden=!!count
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-solo]');if(!b||b.disabled||loading||so.busy)return;
 const {k,p,run:r,model:m,lesson,hash,id}=so,cmd=b.dataset.solo,i=+b.dataset.i;
 if(cmd==='reload')return route();
 if(!p||hash!==location.hash||profiles[k]!==p)return;
 const box=b.closest('.multiPick');
 if(box){
  if(!b.isConnected)return;
  const ids=Array.from(box.querySelectorAll('input:checked'),x=>Number(x.value));
  const q=cmd==='f-note'?noteQuestion():cmd==='f-pick'?fieldQuestion(so.pack,p.field.run,p.field.run.queue[0]):retroQ(so.pack,so.arc,cmd==='r-mend'?so.mend.queue[0]:so.arc.wave);
  const result=checkSelection(q,ids);if(!result)return;
  const {pick,mask}=result;
  if(cmd==='f-note'){
   if(so.notePick)return;
   so.notePick=result;box.outerHTML=answerRecord(q,pick,mask)+'<p>'+esc(q.ex)+'</p>';
   answerFlash(gameRight(q,pick));return
  }
  if(cmd==='f-pick')return fieldAction(cmd,pick,mask);
  if(cmd==='r-pick'||cmd==='r-mend')return retroAction(cmd,pick,mask);
  return
 }
 if(k!=='solo'&&so.mode==='retro'&&cmd.startsWith('r-'))return retroAction(cmd,i);
 if(k!=='solo'&&so.mode==='field'&&cmd.startsWith('f-'))return fieldAction(cmd,i);
 if(k!=='solo'&&cmd.startsWith('d-'))return drillAction(cmd,i);
 if(k!=='solo'&&cmd.startsWith('v-'))return voyageAction(cmd,i);
 if(['starter','training','style','combine','unmix','recruit','buddy','recipe'].includes(cmd))return growthAction(cmd,i);
 if(cmd==='place'&&natural(i,2)){so.place=i;paintSolo();return}
 if(cmd==='decorate')return moveItem(i);
 if(cmd==='share'){
  try{await navigator.clipboard.writeText(location.href);toast('현재 수업 링크를 복사했어요.')}
  catch{modal(`<h2>이 장 도전 링크</h2><input readonly value="${esc(location.href)}">`);popup.querySelector('input').select()}return
 }
 if(['test','pick','jump','submit','flag'].includes(cmd))return testAction(k,p,cmd,i);
 if(cmd==='friend'){
  if(!buyFriend(p,i))return;
  if(!p.last)p.last=hash;
  toast(crewNames[i]+' 동료를 선택했어요.');ring(true)
 }else if(!r)return;
 else if(cmd==='again'){so.run=p.jobs[r.kind]=newRun(r.kind,r.stage,r.seed,hash)}
 else if(r.reward)return;
 else if(cmd==='begin')r.started=true;
 else if(cmd==='learn')r.started=false;
 else if(cmd==='undo')r.log.pop();
 else if(cmd==='tile'||cmd==='launch'||cmd==='replay'){
  if(cmd==='tile'){
   const msg=applyPlay(r,m,i);if(msg){toast(msg);answerFlash(false,'puzzle')}
  }else{
   if(!await animatePuzzle(r,m))return;
   if(cmd==='launch'&&!gameState(r,m).won){r.errors++;answerFlash(false,'puzzle');toast(gameState(r,m).crash?'벽에 닿았어요. 경로를 고쳐 보세요.':'깃발까지 경로를 더 입력하세요.')}
  }
  if((r.kind!=='robot'||cmd==='launch')&&awardGame(p,r,m,lesson&&{...lesson,id})){answerFlash(true,'puzzle');scrollTo(0,0)}
 }else return;
 save(k);paintSolo()
})
