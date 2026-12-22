// 기존 수업 링크와 네 분야 입구 모두 같은 과목 목차를 사용한다.
const sharedGroups=[['area/lab','정보·기초'],['area/work','진로·취업'],['exams','자격증'],['ncs','NCS'],['basic','기초 국영수']];
const courseHints={automation:'PLC 자동화설비기능사 시퀀스 래더',drafting:'도면 제도 선읽기 선 읽기',cad:'CAD 3D 오토캐드',cnc:'CNC 선반 밀링',electrical:'전기기능사',semiconductor:'반도체', 'career-ncs':'NCS 직업기초능력'};
function areaURL(area){
 return parts.includes(area)?'#'+area:'#solo/area/'+area
}
function islandLookup(){
 return '<div class="islandLookup"><input type="search" autocomplete="off" id="islandFind" aria-label="전체 과목 검색" placeholder="과목 검색   예) 자동화, 제도, NCS"><div id="islandHits" hidden></div></div>'
}
function islandMatches(value){
 const simple=s=>s.toLowerCase().normalize('NFC').replace(/[\s·-]+/g,'');
 const needle=simple(value);
 if(!needle)return '';
 const rows=[...team,...Object.keys(examTracks)].map(id=>{
  const t=examTracks[id],area=soloBooks[t?.parent||id][0],name=saveTitle(id);
  const label=t?t.type==='cert'?'자격증':t.type==='ncs'?'NCS':'기초 국영수':soloGroups[area];
  const title=simple(name),search=simple([name,label,courseHints[id]||'',...(COURSES[id]?.units||[]).map(u=>u.name)].join(' '));
  return {id,name,label,rank:title===needle?0:title.startsWith(needle)?1:title.includes(needle)?2:search.includes(needle)?3:4}
 }).filter(x=>x.rank<4).sort((a,b)=>a.rank-b.rank);
 return rows.map(x=>'<a href="#solo/'+x.id+'"><b>'+esc(x.name)+'</b><small>'+esc(x.label)+' ›</small></a>').join('')||'<p>일치하는 과목이 없습니다.</p>'
}
document.addEventListener('input',e=>{
 if(e.target.id!=='islandFind')return;
 const hits=$('#islandHits');
 hits.innerHTML=islandMatches(e.target.value);hits.hidden=!hits.innerHTML
});
document.addEventListener('keydown',e=>{
 if(e.target.id!=='islandFind'||e.isComposing)return;
 if(e.key==='Escape')$('#islandHits').hidden=true;
 if(e.key==='Enter'&&!$('#islandHits').hidden)$('#islandHits a')?.click()
});
document.addEventListener('click',e=>{
 const hits=$('#islandHits');
 if(!hits)return;
 if(!e.target.closest('.islandLookup'))hits.hidden=true;
 else if(e.target.id==='islandFind'&&hits.innerHTML)hits.hidden=false
});
function commonShelf(){
 return '<nav class="islandCommon" aria-label="공통 과목"><b>공통 과목</b>'+sharedGroups.map(([path,title])=>tag(title,path)).join('')+tag('자유 게임','solo/games')+'</nav>'
}
function courseTile(id){
 const p=profiles[id],t=examTracks[id],record=soloBooks[id],part=COURSES[id]?.part;
 const battles=COURSES[id]?.units||[],completed=battles.filter(u=>profiles[part]?.stats[u.id]?.rounds).length;
 const active=p.island?.run&&!p.island.run.prize||Object.values(p.retro||{}).some(v=>v.run&&!v.run.prize)||p.field?.run?.queue?.length||battles.some(u=>profiles[part]?.runs[u.id]);
 const played=new Set([...Object.keys(p.island?.won||{}),...Object.keys(p.field?.medals||{}),...Object.values(p.retro||{}).flatMap(v=>Object.keys(v.won||{})),...Object.keys(p.proof||{}).filter(s=>p.proof[s]===3)]).size;
 const info=t?(t.type==='cert'?'자격증':'문제 연습')+' · '+examBank(id).length+'문제':record[2]+'단원 · '+WORLDS[islandFor(id)][1];
 return `<a class="subjectTile" href="#solo/${id}"><div>${partnerArt(p)}<div><small>${info}</small><h2>${esc(saveTitle(id))}</h2></div><b>›</b></div>
 <span>${active?'이어서 하기':played||completed?'✓ '+[played?'게임 '+played+'장':'',completed?'전투 '+completed+'개':''].filter(Boolean).join(' · ')+' 완료':t?'학습 · 게임 · 시험 연습':battles.map(x=>esc(x.name)).join(' · ')||'단원 선택'}</span></a>`
}
function resumeIsland(part){
 const k=[...team,...Object.keys(examTracks)].filter(id=>islandFor(id)===part&&profiles[id]?.island?.run&&!profiles[id].island.run.prize)
  .sort((a,b)=>profiles[b].island.run.startedAt-profiles[a].island.run.startedAt)[0];
 if(!k)return '';
 const r=profiles[k].island.run;
 return '<a href="'+islandPath(k,r.sid,r.tier)+'">'+esc(saveTitle(k))+' 이어서 ›</a>'
}
function islandCourses(k){
 const [name,title,type]=WORLDS[k],ids=team.filter(id=>soloBooks[id][0]===k),p=profiles[k];
 return `<nav class="islandPath"><a href="#">‹ 공장섬</a><b>${name}</b><button class="chip" data-cmd="shop">정비소 · 도감</button></nav>
 <div class="banner islandBanner">${sky(k)}<div class="cast">${hero(k,p)}</div><div><b>${title}　·　${type}</b><h1>${name}</h1>${xp(p)}</div></div>
 <div class="sectionTitle"><h2>과목 선택</h2>${islandLookup()}</div>
 <section class="subjectTiles">${ids.map(courseTile).join('')}</section>${commonShelf()}`
}
function courseTools(){
 const {k,id,t,p,root}=so,area=soloBooks[id]?.[0],name=saveTitle(k);
 return `<nav class="islandPath"><a href="#">‹ 공장섬</a>${area?'<a href="'+areaURL(area)+'">'+esc(soloGroups[area])+'</a>':''}${t?'<a href="#solo/'+id+'">'+esc(saveTitle(id))+'</a>':''}
 <a class="current" href="${root}">${esc(name)}</a>
 ${k==='solo'?'':`<details class="islandTools"><summary>내 기록 · 더보기</summary><div>
 ${tag('단원 목록',k)}${tag('도감 '+friendCount(p)+'/12',k+'/crew')}${tag('탐험 지도',k+'/map')}${tag('반복 훈련',k+'/drill')}${tag('미니게임',k+'/games')}${tag('작업실',k+'/room')}${tag('동료 키우기',k+'/growth')}
 </div></details>`}</nav>`
}
function mainBattles(id){
 const c=COURSES[id];if(!c)return '';
 const p=profiles[c.part];
 return `<section class="islandBattles"><strong>${WORLDS[c.part][1]} <small>핵심 전투</small></strong><div>${c.units.map(u=>{
  const active=p.runs[u.id],won=p.stats[u.id]?.rounds;
  return '<a class="chip" href="'+pathOf(u.id)+(active?'/play':'')+'">'+(won?'✓ ':'')+esc(u.name)+(active?' 이어서':'')+' ›</a>'
 }).join('')}</div></section>`
}
function subjectMenu(list,groups,cards,f,cardCount=groups.size){
 const {k,id,p,t,root}=so;
 const {k:part,p:account}=islandContext(k);
 const linked=Object.keys(examTracks).filter(x=>examTracks[x].parent===k&&examTracks[x].type==='cert');
 const title=saveTitle(k),last=p.last&&p.last.startsWith(root+'/')&&p.last!==root+'/field'?p.last:'';
 const run=p.island?.run;
 const open=run?islandPath(k,run.sid,run.tier):'';
 const after=run?list.findIndex(e=>e.sid===run.sid&&e.scope===k):-1;
 const remaining=[...list.slice(after+1),...list.slice(0,after+1)];
 const next=remaining.find(e=>!lessonWon(profiles[e.scope],e.sid))||list[0];
 const quick=run&&!run.prize?'<a href="'+open+'" class="prime">이어서 하기 · '+(run.i+1)+'/'+run.count+' ›</a>':next?'<a href="'+fieldPath(next.scope,next.sid)+'/select" class="prime">'+(run?'다음 장 열기':'첫 단원 열기')+' ›</a>':'';
 const recent=run?.prize?'<a class="chip" href="'+open+'">지난 결과 · 제출</a>':last&&!run?'<a class="chip" href="'+esc(last)+'">최근 활동</a>':'';
 const controls=t?'<details class="islandPanel"><summary>시험 연습 · CBT</summary>'+examControls(k,p)+'</details>':'';
 const links=linked.length?'<div class="islandCert">'+linked.map(x=>tag('자격증 · '+saveTitle(x),x)).join('')+'</div>':'';
 const records=(p.island?.recent||[]).map(r=>{
  const e=list.find(e=>e.sid===r.sid&&e.scope===k);
  return e?tag(e.row[0]+' · '+tierName(r.tier),islandPath(k,r.sid,r.tier).slice(6)):''
 }).join('');
 const activities=activityStrip(null),past=retroHistory(k,p,list)+historyLinks(f,list,k);
 return `<div class="sectionTitle subjectTitle"><h1>${esc(title)}</h1><div class="row">${quick}${links}</div></div>
 <div class="islandBar" style="--tone:${WORLDS[part][4]}"><strong>${WORLDS[part][1]}</strong><small>분야 레벨 ${level(account)}</small>${recent}</div>${controls}
 ${k==='drafting'?dlAcademy():''}
 ${list.some(e=>e.scope===k)?fxLocker(p):''}
 ${gameProgress(list)}${dlShortcuts(list,k)}
 <div class="sectionTitle"><h2>수업 단원 선택 <small>${cardCount===groups.size?cardCount+"개":cardCount+"묶음 · "+groups.size+"단원"}</small></h2><input id="soloFilter" aria-label="단원 또는 장 검색" type="search" placeholder="단원 또는 장 검색"></div>
 <section class="sGrid islandUnits">${cards}</section><p hidden id="noSolo">일치하는 단원이 없습니다.</p>
 <details class="islandPanel"><summary>과목 이야기 · 동료와 실습</summary>${!t?mainBattles(id):''}${storyPanel()}${activities}${!t?sideQuestLink(id,p):''}${mapLink()}${roomSceneHeader(k,p,id)}${companionLinks(k,p)}${scoutRoster(f,p)}${retroGallery(k,p)}</details>
 ${records?'<details class="islandPanel"><summary>지난 대표 게임 결과 · 과제 제출</summary><div class="row">'+records+'</div></details>':''}
 ${retroResume(p,k)}${past}`
}
