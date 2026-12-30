'use strict';
// 선행 진도 없이 들어가는 장별 모험. 계정에는 공개 목차의 식별자와 선택 번호만 저장한다.
const chapterCache=new Map();
const landscapes=[
 ['빙하 제철소','눈표범 설필','서리 매머드','물레방아','톱니문','제철소','얼어붙은 수로를 녹여 공방에 다시 열기를 보내자.'],
 ['붉은 수정 협곡','천산갑 토크','굴착 골렘','시추탑','푸른 수정','절벽 성채','암석을 두드리는 소리가 갱도에 울린다. 광차가 돌아올 길을 열자.'],
 ['무지개 해안','물범 웨이','해파리 루멘','유리 돔','빛의 탑','조립 팔','무지개 결정을 모아 멈춰 버린 조립 팔을 깨우자.'],
 ['초록 수력 기지','도마뱀 렌치','집게 대장','이송로','저수지','동력 기어','수문이 막혀 동력이 끊겼다. 숲의 톱니바퀴를 다시 돌리자.'],
 ['해넘이 발전소','레서판다 솔','일광 사자','태양광 밭','축전탑','바람 언덕','해가 지기 전에 등대에 보낼 전기를 모아 두자.'],
 ['네온 회로 시티','카멜레온 비트','회로 아르마딜로','코일 거리','중앙 칩','전파탑','거리의 불빛이 한 칸씩 지워진다. 전파탑까지 신호를 복구하자.'],
 ['구름 활주로','비행사 코기','질풍 송골매','관제소','비행장','착륙탑','안갯속에서 길을 잃은 화물기에 유도등을 밝혀 주자.'],
 ['심해 정거장','해달 잠수','강철 귀상어','수중 기지','잠수정','산호 정원','심해 탐사선의 통신이 끊겼다. 구조 신호가 나는 곳까지 길을 뚫자.'],
 ['하늘 도서관','알파카 셈','비취 스핑크스','구름 주판','도형 신전','푸른 지구본','바람에 흩어진 기록을 모아 하늘 지도의 빈칸을 채우자.'],
 ['잉크 정원','문어 잉키','활자 공작','만년필 숲','인쇄소','물감 연못','서로 뒤바뀐 활자를 되찾아 정원의 마지막 책을 완성하자.'],
 ['노을 우편항','다람쥐 우편','선장 큰곰','창고','시계탑','우편선','배가 떠나기 전에 실습생들의 편지를 모아 부두로 가자.'],
 ['은하 관측소','족제비 별눈','별그물 거미','천구의','망원경','천문대','먼 별에서 날아온 답장이 그물에 걸렸다. 별자리의 암호를 풀자.']
];
const scoutPerks=['별빛 수집 · 경험치 +4','자석 장갑 · 부품 +3','방어막 · 첫 실수 때 기력 보존'];
const fieldTitle=['신호 복구','수호자 대결'];
const scoutStage=x=>x>=60?3:x>=20?2:1;
const scoutArt=(n,x=0,style='')=>petArt(n,scoutStage(x),'scout '+style);
const sentinel=n=>petArt(n,1,'sentinel');
const fieldSave=(p,a)=>p.field||{selected:2*a,levels:ramp(12).map(i=>(i>>1)===a?0:-1),medals:{},wins:0};
const lessonWon=(p,sid)=>!!p?.island?.won?.[sid]||!!p?.field?.medals[sid]||Object.values(p?.retro||{}).some(v=>v.won[sid])||p?.proof[sid]===3;
const fieldBadge=(p,sid)=>lessonWon(p,sid)?' <span class="gameStamp">✓ 게임 완료</span>':'';
const fieldPath=(k,sid)=>'#solo/'+k+'/field'+(sid?'/'+sid:'');
const gamePill=(k,sid,label='게임')=>`<a class="fPill" href="${fieldPath(k,sid)+(sid?'/select':'')}">🎮 ${lessonWon(profiles[k],sid)?'게임 다시 열기':label} ›</a>`;
const fieldSid=s=>typeof s==='string'&&/^(s[a-z0-9]{1,8}|t[0-9]{1,2})$/.test(s);
// 게임 완료는 수업 장별로 저장된 완주 기록에서 읽는다. 자격증과 NCS는 자기 과목 안에서만 이동한다.
function unitGames(list){
 const groups=new Map();
 for(const e of list){
  const id=e.scope+'/'+e.u;
  if(!groups.has(id))groups.set(id,{first:e,rows:[],done:0});
  const block=groups.get(id);
  block.rows.push(e);
  if(lessonWon(profiles[e.scope],e.sid))block.done++
 }
 return [...groups.values()]
}
function unitGameStatus(rows){
 const done=rows.filter(e=>lessonWon(profiles[e.scope],e.sid)).length;
 if(!done)return '';
 return '<span class="gameStamp">✓ 게임 완료'+(rows.length===1?'':' · '+done+'/'+rows.length+'장')+'</span>'
}
function nextGameFor(e){
 const units=unitGames(fieldRows(so).filter(x=>x.scope===e.scope));
 const index=units.findIndex(b=>b.first.u===e.u);
 if(index<0)return null;
 const group=units[index],at=group.rows.findIndex(x=>x.sid===e.sid);
 if(at<0)return null;
 return {units,next:units[index+1]?.first,page:group.rows[at+1],total:units.filter(b=>b.done).length}
}
function gameProgress(list){
 const units=unitGames(list),done=units.filter(b=>b.done).length;
 if(!units.length||!done)return '';
 const unplayed=units.find(b=>!b.done)?.first;
 return '<section class="gameProgress"><div><strong>✓ 게임 완료 '+done+' / '+units.length+'단원</strong><progress aria-label="게임을 완주한 단원" value="'+done+'" max="'+units.length+'"></progress><small>단원 안에서 한 장이라도 게임을 완주하면 표시돼요.</small></div>'+
 (unplayed?'<a class="chip" href="'+fieldPath(unplayed.scope,unplayed.sid)+'/select">아직 안 한 단원 · '+esc(unplayed.name)+' ›</a>':'<b>모든 단원에서 게임을 마쳤어요!</b>')+'</section>'
}
function assignedGame(){
 return typeof location!=='undefined'&&/[?&](?:task|rc)=/.test(location.search)
}
function resultActions(next){
 return assignedGame()?taskSlot()+next:next+taskSlot()
}
function gameResultLinks(e,r=null,feedback=''){
 return resultActions(gameContinue(e,r)+feedback)
}
function gameContinue(e,r=null){
 const route=nextGameFor(e);if(!route)return '';
 const {units,next,page,total}=route;
 const dest=x=>r?.island?islandPath(e.scope,x.sid,r.tier):r?retroPath(e.scope,x.sid,r.g,r.stage,r.tier):fieldPath(e.scope,x.sid)+'/select';
 const other=!next&&units.find(b=>!b.done)?.first;
 const target=next||other;
 const label=next?'다음 단원':other?'아직 안 한 단원':'단원 목록';
 const href=target?dest(target):fieldPath(e.scope);
 const title=target?target.name:'전체 단원 다시 보기';
 const note=r?.island?WORLDS[islandFor(e.scope)][1]+' · '+tierName(r.tier):r?cabinets[r.g][0]+' · '+tierName(r.tier)+' · '+r.stage+'단계':'게임 선택';
 return `<section class="gameContinue" aria-label="게임 완료와 다음 단원">
 <div class="gameDone"><b>✓ 게임 완료</b><span>${total} / ${units.length}단원 완주</span></div>
 <a class="nextGame" href="${href}"><span>${label} →</span><strong>${esc(title)}</strong>${target?'<small>'+esc(note)+(lessonWon(profiles[e.scope],target.sid)?' · 완료한 장':'')+'</small>':''}</a>
 <div class="gameShortcuts">${page?'<a href="'+dest(page)+'">이 단원 다음 장 · '+esc(page.row[0])+' ›</a>':''}
 ${target?'<a href="'+fieldPath(e.scope)+'">단원 목록 ›</a>':''}</div></section>`
}
function validField(f){
 if(f==null)return true;
 if(!natural(f.selected,11)||!natural(f.wins)||!Array.isArray(f.levels)||f.levels.length!==12||!f.levels.every(x=>x===-1||natural(x))||f.levels[f.selected]<0)return false;
 if(!f.medals||Array.isArray(f.medals)||typeof f.medals!=='object'||Object.keys(f.medals).length>600||Object.entries(f.medals).some(([s,x])=>!fieldSid(s)||!natural(x,3)))return false;
 if(f.recent!=null&&(!Array.isArray(f.recent)||f.recent.length>10||!f.recent.every(r=>r?.prize&&validFieldRound(f,r))))return false;
 return f.run==null||validFieldRound(f,f.run)
}
function validFieldRound(f,r){
 const item=x=>natural(x,7);
 return (r.applied==null||typeof r.applied==='boolean')&&fieldSid(r.sid)&&natural(r.ver,0xffffffff)&&natural(r.seed,0xffffffff)&&natural(r.map,1)&&natural(r.scout,11)&&f.levels[r.scout]>=0&&natural(r.hp,4)&&natural(r.power,3)&&natural(r.count,8)&&r.count>=3&&natural(r.turn)&&natural(r.mistakes)&&natural(r.combo)&&natural(r.peak)&&natural(r.start,1e14)&&natural(r.elapsed)&&natural(r.prize,50)&&natural(r.bonus,50)&&natural(r.before,3)&&natural(r.finalXp??0)&&natural(r.last,r.count-1)&&(r.pick===-1||natural(r.pick,3))&&Array.isArray(r.queue)&&r.queue.length<=r.count&&r.queue.every(i=>item(i)&&i<r.count)&&new Set(r.queue).size===r.queue.length&&Array.isArray(r.answers)&&r.answers.length===r.count&&r.answers.every(x=>x===-1||natural(x,3))&&(!r.prize||!r.queue.length)
}
async function fieldChapters(id,data){
 if(!chapterCache.has(id)){
  const res=await fetch('chapters/'+id+'.json?v=1');
  if(!res.ok)throw Error();
  const chapters=await res.json();
  if(!data.units.every((u,i)=>chapters[i]?.[0]===u[1]&&[3,4].includes(chapters[i][1].length)))throw Error();
  chapterCache.set(id,chapters)
 }
 return chapterCache.get(id)
}
function fieldRows(s){
 if(s.t?.type==='cert')return practiceList(s.k).map((p,i)=>({sid:'t'+i,scope:s.k,book:s.t.title,name:p.name,u:i,i:0,row:[p.name],pack:p}));
 return s.entries
}
function fieldPack(s,e){
 const direct=basicLesson(e.row),packs=practiceList(e.scope);
 const chapter=s.chapters?.[e.u],pairs=direct||e.pack?.pairs||chapter[2]?.[e.i]||chapter[1];
 const related=e.pack?null:relatedUnits(s.id,e)[0];
 const drill=packs.findIndex(v=>v.key===e.pack?.key||v.pairs===pairs||related&&v.key===related.id);
 const ver=intSeed(JSON.stringify(pairs));
 return {e,pairs,drill,ver,title:e.row[0],name:e.name,material:{chapters:s.chapters}}
}
function fieldSequence(pack,seed,map){
 const {pairs,title}=pack;
 const rank=i=>pairs[i][0].length>1&&title.includes(pairs[i][0])?1:0;
 const ids=toss(ramp(pairs.length),rnd(seed)).sort((a,b)=>rank(b)-rank(a));
 return map?ids.concat(ids.slice(0,2)):ids
}
function fieldBegin(p,a,pack,map){
 const f=p.field??=fieldSave(p,a),seed=Math.floor(Math.random()*4294967296),n=f.selected;
 if(f.run?.prize)f.recent=[f.run,...(f.recent||[]).filter(old=>old.sid!==f.run.sid)].slice(0,10);
 const count=fieldSequence(pack,seed,map).length;
 return f.run={applied:!!schoolNCS[pack.e.scope],sid:pack.e.sid,ver:pack.ver,seed,map,scout:n,hp:4,power:0,count,queue:ramp(count),turn:0,mistakes:0,combo:0,peak:0,answers:Array(count).fill(-1),start:Date.now(),elapsed:0,prize:0,bonus:0,before:scoutStage(f.levels[n]),pick:-1,last:0}
}
function fieldQuestion(pack,r,pos){
 if(r.applied&&schoolNCS[pack.e.scope])return {...ncsFour(pack.e.scope,r.seed)[pos],order:ramp(4)};
 const ids=fieldSequence(pack,r.seed,r.map),i=ids[pos],pairs=pack.pairs,[term,def]=pairs[i];
 const reverse=r.map?pos<pairs.length:pos%2===1;
 const prompt=reverse?'‘'+term+'’에 맞는 설명은?':def;
 const choices=pairs.map(a=>a[+reverse]);
 const order=toss(ramp(choices.length),rnd(intSeed([r.seed,pos,r.turn-Number(r.pick>=0)].join('/'))));
 return drawingAnswers({prompt,choices,answer:i,order,ex:term+' · '+def})
}
// 틀린 문제는 끝에 다시 넣고 첫 답을 유지한다. 패배한 경우에도 한 문항씩 복습 가능.
function fieldMark(p,pack,r,n,mask=0){
 if(!r||r!==p.field?.run||r.ver!==pack.ver||r.sid!==pack.e.sid||r.pick>=0||!r.queue.length||!r.hp||!natural(n,3))return false;
 const pos=r.queue[0],q=fieldQuestion(pack,r,pos),ok=gameRight(q,n),role=r.scout%3;
 if(!q.order.includes(n))return false;
 if(mask)r.lastMask=mask;else delete r.lastMask;
 if(r.answers[pos]<0){
  r.answers[pos]=n;
  if(mask)(r.marked??={})[pos]=mask
 }
 r.last=r.queue.shift();r.pick=n;r.turn++;
 if(ok){
  r.peak=Math.max(r.peak,++r.combo);
  if(r.map)r.power=Math.min(3,r.power+1)
 }else{
  r.queue.push(pos);r.combo=0;
  if(r.map&&(role!==2||r.mistakes>0))r.hp--;
  r.mistakes++
 }
 if(!r.hp||!r.queue.length)r.elapsed=Math.min(1e8,Math.max(1,Math.round((Date.now()-r.start)/1000)));
 if(!r.queue.length){
  const f=p.field,mask=1<<r.map,old=f.medals[r.sid]||0,first=!(mask&old);
  f.medals[r.sid]=old|mask;f.wins++;p.wins++;
  if(team.includes(pack.e.scope)&&!p.done.includes(pack.e.scope))p.done.push(pack.e.scope);
  r.bonus=(first?9:4)+(role===1?3:0)+r.map*2;
  r.prize=(first?14:9)+(role===0?4:0)+r.map*4+(!r.mistakes?2:0);
  f.levels[r.scout]+=r.prize;r.finalXp=f.levels[r.scout];cargo(p,r.prize,r.bonus);
 }
 return true
}
function fieldNext(r,heal=false){
 if(!r||r.pick<0||!r.hp||!r.queue.length)return false;
 if(heal){
  if(!r.map||r.power<2||r.hp>=4)return false;
  r.power-=2;r.hp++
 }
 r.pick=-1;return true
}
function fieldScore(pack,r){
 const wrong=[],fields=[];let correct=0;
 r.answers.forEach((ans,i)=>{
  const q=fieldQuestion(pack,r,i),ok=gameRight(q,ans),choice=markedNames(q,ans,r.marked?.[i]);
  if(ok)correct++;else wrong.push((i+1)+'번 '+choice+' → '+answerNames(q));
  fields.push({label:(i+1)+'. '+q.prompt,value:choice+(ok?' (정답)':' → '+answerNames(q))})
 });
 fields.push({label:'다시 풀기',value:'오답 재도전 '+Math.max(0,r.turn-r.count)+'회 · 최고 '+r.peak+'연속 정답'});
 return {score:Math.round(100*correct/r.count),correct,total:r.count,wrong,fields,durationSec:r.elapsed}
}
function fieldScene(a,map,n,x,r=null,extra=''){
 const key=a*2+map,world=landscapes[key],progress=r?r.count-r.queue.length:0;
 const pct=r?progress/r.count:0,hit=r&&r.pick>=0&&r.combo>0;
 return `<div class="fScene ${map?'duel':'signal'} ${extra} ${r?.prize?'clear':hit?'strike':r?.pick>=0?'bump':''}" style="${voyageBg(a)};--step:${map?16:13+Math.round(70*pct)}%">
 ${r?`<div class="fBar"><b>${map?'♥'.repeat(r.hp)+'♡'.repeat(4-r.hp):'☀ '+world[3+Math.min(2,Math.floor(pct*3))]}</b><b>${map?world[2]+'　'+r.queue.length+'/'+r.count:'신호 '+progress+'/'+r.count}</b></div>`:''}
 ${map?sentinel(key):`<div class="fPosts">${ramp(3).map(j=>`<i class="${pct*3>=j+1?'on':''}">${pct*3>=j+1?'★':j+1}</i>`).join('')}</div>`}
 ${scoutArt(n,x,'trailPet')}${hit?'<i class="fFlash">✦</i>':''}
 </div>`
}
function fieldEntry(){
 const {id,p,k,t}=so,a=areaNumber(id),f=fieldSave(p,a);
 return `<a class="fEntry" href="${fieldPath(k)}">${scoutArt(f.selected,f.levels[f.selected])}<div><b>🎮 ${t?'게임 연습':'소단원 게임'}</b><small>원하는 단원 하나로 완주 · 탐사대 ${f.levels.filter(x=>x>=0).length}/12 · 과제 제출</small></div><strong>›</strong></a>`
}
function scoutRoster(f,p){
 return `<details class="sCard fRoster" ${so.roster?'open':''}><summary>${scoutArt(f.selected,f.levels[f.selected])} ${landscapes[f.selected][1]} · ${scoutStage(f.levels[f.selected])}단계　<span>탐사대 교체 / 영입 ${f.levels.filter(x=>x>=0).length}/12</span></summary>
 <p>이 과목에서 번 부품으로 영입해요. 같은 단원을 반복해도 경험치 20과 60에서 진화해요. 출발한 대원은 완주할 때까지 그대로예요.</p>
 <div class="fCollection">${f.levels.map((x,i)=>`<div>${scoutArt(i,x,x<0?'grey':'')}<b>${landscapes[i][1]}</b><small>${scoutPerks[i%3]}</small>
 ${x<0?'':`<small>${scoutStage(x)}단계 · ${x>=60?'최종 진화':x+' / '+(x>=20?60:20)}</small>`}
 ${soloButton('f-scout',i,x<0?'영입 ◆ 12':i===f.selected?'선택 중':'함께 가기',i===f.selected?'prime':'',i===f.selected||x<0&&p.metal<12)}</div>`).join('')}</div></details>`
}
function historyLinks(f,list,k){
 const items=(f.recent||[]).filter(r=>r.sid!==f.run?.sid).map(r=>{
  const e=list.find(x=>x.sid===r.sid);
  return e?tag(e.row[0]+' · '+fieldTitle[r.map],k+'/field/'+r.sid+'/review'):''
 }).join('');
 return items?`<details class="sCard"><summary>최근 완주한 장 · 과제 제출</summary><div class="sNav">${items}</div><small>과목마다 최근 10개 장의 결과를 다시 열 수 있어요.</small></details>`:''
}
function fieldMenu(list){
 const {id,k,p,t}=so,a=areaNumber(id),f=fieldSave(p,a),groups=new Map();
 for(const e of list){const key=e.scope+'/'+e.u;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e)}
 const lessons=new Map();
 const simplify=['drafting','projection','drawing-symbols','cad'].includes(k);
 for(const [index,rows] of [...groups.values()].entries()){
  const e=rows[0],id=simplify?JSON.stringify([e.scope,e.book,e.name]):index;
  if(!lessons.has(id))lessons.set(id,[]);
  lessons.get(id).push(rows)
 }
 const cards=[...lessons.values()].map((sub,u)=>{
  const rows=sub[0];
  const e=rows[0];
  const rowLink=x=>`<a href="${fieldPath(x.scope,x.sid)}/select"><small>${shortCode(x.i+1)}</small> ${esc(x.row[0])} ${fieldBadge(profiles[x.scope],x.sid)} ›</a>`;
  const activity=x=>x.pack?'':'<details><summary>수업 장 선택 · '+x.lessons.length+'장</summary>'+x.lessons.map(rowLink).join('')+'</details>';
  if(sub.length>1){
   const entries=sub.flat(),filter=[e.book,e.name,...entries.flatMap(x=>[x.row[0],factorySite(x)?.place,factorySite(x)?.enemy,...bwPlan(x).map(z=>bwTitle(x,z))])].join(' ');
   const inner=sub.map(lessons=>{
    const x=lessons[0],label=x.row[0].split(' — ')[0];
    return '<div class="dlModule"><a href="'+fieldPath(x.scope,x.sid)+'/select">'+esc(label)+' ›</a><small>'+esc(bwPlan(x).map(z=>bwTitle(x,z)).join(' · '))+'</small>'+fxUnit(x)+unitGameStatus(lessons)+gamePill(x.scope,x.sid,'게임 시작')+activity({...x,lessons})+'</div>'
   }).join('');
   return '<article class="sCard fUnit" data-filter="'+esc(filter)+'"><small>'+shortCode(u+1)+'　'+esc(e.book)+'</small><h3>'+esc(e.name)+'</h3>'+inner+'</article>'
  }
  return `<article class="sCard fUnit" data-filter="${esc([e.book,e.name,factorySite(e)?.place,factorySite(e)?.enemy,...bwPlan(e).map(z=>bwTitle(e,z)),...rows.map(x=>x.row[0])].join(' '))}"><small>${shortCode(u+1)}　${esc(e.book)}</small><h3><a href="${fieldPath(e.scope,e.sid)}/select">${esc(e.name)} ›</a></h3>
  ${simplify?'<small class="dlKind">'+esc(bwPlan(e).map(z=>bwTitle(e,z)).join(' → '))+'</small>':''}${fxUnit(e)}${unitGameStatus(rows)}${gamePill(e.scope,e.sid,'게임 시작')}${e.pack?'':`<details><summary>수업 장 선택 · ${rows.length}장</summary>${rows.map(rowLink).join('')}</details>`}</article>`
 }).join('');
 return subjectMenu(list,groups,cards,f,lessons.size)
}
function fieldLinks(pack){
 const {e}=pack,{k}=so;
 const drill=pack.drill>=0?pack.drill:'list';
 return `<div class="row">${tag('다른 단원',k+'/field')}${e.pack?tag('연습실로',k):tag('이 장의 활동',k+'/'+e.sid+'/activities')+outLink('수업 설명',e.row[1])}${tag('반복 훈련 → 실전',k+'/drill/'+drill+(e.pack?'':'/'+e.sid))}</div>`
}
function fieldPage(){
 const {id,p,k,param}=so,a=areaNumber(id),f=fieldSave(p,a),list=fieldRows(so);
 const e=list.find(x=>x.sid===param&&x.scope===k);
 if(!e)return fieldMenu(list);
 const pack=so.pack=fieldPack(so,e);
 const query=typeof location!=='undefined'?new URLSearchParams(location.search):null;
 const thisScene=query?.get('task')===fieldPath(k,param).slice(1);
 const assigned=thisScene&&query.get('play')!=='choose';
 const r=so.fieldResult=[f.run,...(f.recent||[])].find(v=>v?.sid===e.sid&&v.ver===pack.ver&&v.count===pack.pairs.length+2*v.map);
 const stored=r!==f.run;
 const n=f.selected,x=f.levels[n];
 if(!r||so.prep||(!assigned&&!so.lev&&!so.fieldActive)||['select','more'].includes(so.lev)||Object.hasOwn(levelsSchool,so.lev)){
  return `<div class="sectionTitle"><h2>${esc(pack.title)}</h2>${fieldBadge(p,param)}${taskButton()}</div>
  ${!assigned?islandLaunch(e,so.lev):''}
  ${studyFold(pack)}
  ${assigned?'':activityStrip(e)}
  ${!assigned&&k==='automation'&&e.row[0]==='그림보다 글자를 먼저 읽는다'?noteCheck():''}
  <details class="islandPanel" ${assigned||so.lev==='more'||Object.hasOwn(levelsSchool,so.lev)?'open':''}><summary>복습 · 다른 게임</summary>
  ${r?tag(r.prize?'복습 결과 · 제출':'진행 중인 복습으로 돌아가기',k+'/field/'+e.sid+'/review'):''}
  ${assigned?'<b class="sGold">선생님이 지정한 복습 게임 중 하나를 선택하세요.</b>':retroPicker(pack)+'<h2>복습 게임</h2>'}<div class="fPaths">${fieldTitle.map((title,i)=>{
   const world=landscapes[2*a+i],won=f.medals[e.sid]&1<<i;
   return `<article>${fieldScene(a,i,n,x)}<div><small>${world[0]} · ${i?'체력 4칸':'횟수 제한 없음'} · ${pack.pairs.length+i*2}문제</small><h3>${won?'★ ':''}${title}</h3><p>${world[6]}</p>${soloButton('f-begin',i,(i?'☾ 대결':'☀ 복구')+' 시작',i?'':'prime')}</div></article>`
  }).join('')}</div>${scoutRoster(f,p)}</details>${fieldLinks(pack)}`
 }
 const world=landscapes[a*2+r.map],scene=fieldScene(a,r.map,r.scout,r.prize?(r.finalXp??f.levels[r.scout]):f.levels[r.scout],r);
 if(r.prize||!r.hp){
  const score=fieldScore(pack,r),next=scoutStage(r.finalXp??f.levels[r.scout]),win=!!r.prize;
  return `<section class="sCard fFinal"><div class="row"><div><p class="eyebrow">${esc(pack.title)} · ${fieldTitle[r.map]}</p><h1>${win?(stored?'★ 이전 완주 기록':'★ 이 장 완주!'):'잠시 후퇴했어요'}</h1></div>${win?`<b class="sGold">경험치 +${r.prize}　부품 ◆ +${r.bonus}</b>`:''}</div>
  <div class="fResult"><b>첫 답 ${score.correct}/${r.count} · ${score.score}점</b><span>최고 ${r.peak}연속 · ${r.turn}회 응답</span></div>
  ${win?gameResultLinks(e,null,finishFeedback(k,score,pack.title,score.correct<score.total)):''}${scene}
  <p>${win?(r.map?world[2]+' 격파! ':world[3]+'에서 '+world[5]+'까지 모든 신호를 복구했어요. ')+esc(incident(k)[8]):'설명을 다시 읽고 복구 임무로 시작할 수 있어요.'}</p>
  ${win&&r.before!==next?`<h2 class="sGold">${landscapes[r.scout][1]} · ${next}단계 진화!</h2>`:''}
  ${r.marked?.[r.last]?answerRecord(fieldQuestion(pack,r,r.last),r.pick,r.lastMask):''}
  ${score.wrong.length?`<details><summary>첫 답 다시 보기 · ${score.wrong.length}개</summary>${score.wrong.map(v=>`<p>${esc(v)}</p>`).join('')}</details>`:''}
  <div class="row">${soloButton('f-prepare',0,'다시 배우기 · 지도 선택',win?'':'prime')}${win?tag('탐사대 · 다른 단원',k+'/field')+tag('과목 이야기 계속하기',k+'/map'):''}</div>
  ${fieldLinks(pack)}</section>${retroPicker(pack)}`
 }
 const picked=r.pick>=0,q=fieldQuestion(pack,r,picked?r.last:r.queue[0]),ok=gameRight(q,r.pick),redo=r.answers[r.queue[0]]>=0;
 const next=picked?turnAdvance(ok,`${r.map&&r.power>=2&&r.hp<4?soloButton('f-heal',0,'체력 회복 후 진행'):''}${soloButton('f-next',0,redo?'오답 다시 풀기':'다음 문제 ›','prime')}`):'';
 return `<section class="fPlay">${next}<div class="row"><b>${world[0]}　·　${fieldTitle[r.map]}</b>${tag('다른 게임',k+'/field/'+pack.e.sid+'/select')}${tag('잠시 나가기',k+'/field')}</div>${scene}
 <div class="row"><b>${landscapes[r.scout][1]}　${r.map?'기력 '+'◆'.repeat(r.power)+'◇'.repeat(3-r.power):r.combo+'연속 정답'}</b><small>${r.map?'기력 2로 체력 1 회복':'신호 세 곳을 밝히세요'}</small></div>
 <section class="sCard"><p class="eyebrow">${picked?'결과 확인':redo?'오답 재도전':'문제 '+(r.queue[0]+1)+' / '+r.count}</p>
 <h2>${esc(q.prompt)}</h2>${caseView(q)}${drillButtons(q,q.order,r.pick,'f-pick')}
 ${picked?`${answerRecord(q,r.pick,r.lastMask)}<div role="status" class="sReview"><b>${ok?r.map?'명중!':'신호 연결!':'다시 확인해요'}</b>　${esc(q.ex)}</div>${questionFeedback(k,q,ok,pack.title,r.pick,r.lastMask,pack)}`:''}</section></section>`
}
function fieldAction(cmd,i,mask=0){
 const {p,k,id,hash,pack}=so,a=areaNumber(id),f=p.field??=fieldSave(p,a),r=f.run;
 if(cmd==='f-scout'&&natural(i,11)){
  if(f.levels[i]<0){if(p.metal<12)return;f.levels[i]=0;p.metal-=12}
  f.selected=i;so.roster=true;save(k);paintSolo();return
 }
 if(!pack)return;
 if(cmd==='f-begin'&&natural(i,1)){
  if(r?.hp&&r.queue.length&&!confirm('이 과목에서 진행 중인 한 판을 새 게임으로 바꿀까요? 획득한 메달은 유지됩니다.'))return;
  fieldBegin(p,a,pack,i);so.fieldActive=true;so.prep=false;if(so.lev){so.hash=fieldPath(k,pack.e.sid);so.lev='';history.replaceState(null,'',so.hash)}scrollTo(0,0)
 }else if(cmd==='f-prepare'&&so.fieldResult&&(!so.fieldResult.hp||so.fieldResult.prize)){so.prep=true;scrollTo(0,0);paintSolo();return}
 else if(!r||r.sid!==pack.e.sid||r.ver!==pack.ver)return;

 else if(cmd==='f-pick'&&fieldMark(p,pack,r,i,mask)){answerFlash(!!r.combo);if(r.prize||!r.hp)scrollTo(0,0)}
 else if(!['f-next','f-heal'].includes(cmd)||!fieldNext(r,cmd==='f-heal'))return;
 p.last=so.hash;save(k);paintSolo()
 if(cmd==='f-pick'&&r.prize)showGameResult()
}
