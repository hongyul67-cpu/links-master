'use strict';
// 공용 결과수집 창을 사용한다. 수신지, 학급 및 학생 정보는 게임 진도에 넣지 않는다.
const taskButton=()=>'<button type="button" data-task="make" class="chip">교사용 · 과제 링크 만들기</button>';
const taskSlot=()=>'<section class="assignment"><b>과제 제출</b><small id="taskStatus" role="status">제출 창을 준비하고 있어요.</small></section>';
const taskEndpoint=s=>/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec\/?(?:\?sec=[^#\s]+)?$/.test(s);
function taskRoute(hash){
 return /^#(?:solo\/[a-z0-9-]+\/(?:main\/[st][a-z0-9]+\/h[123]|retro\/[st][a-z0-9]+\/[0-5]-[1-5](?:-h[123]|-book)?|field\/[st][a-z0-9]+|map|drill\/\d+(?:\/s[a-z0-9]+)?|(?:play|s[a-z0-9]+)\/[a-z]+\/\d+)|(?:forge|fab|pulse|port)\/[a-z0-9-]+\/[a-z0-9-]+(?:\/[012]-[012]-[0-3])?)$/.test(hash)
}
function taskURL(page,addr,route,cls){
 if(!taskEndpoint(addr)||!taskRoute(route)||cls&&!/^(?:[1-9]|10)$/.test(cls))return '';
 const link=new URL(page);
 link.search='';link.hash=route;link.searchParams.set('rc',addr);
 if(cls)link.searchParams.set('fixcls',cls);
 link.searchParams.set('task',route.slice(1));
 return link.href
}
function makeTask(routeOverride,heading){
 const hash=routeOverride||(so.mode==='field'&&so.pack&&location.hash===so.hash?islandPath(so.k,so.pack.e.sid,soTier(so.pack.e,so.lev)):ctx.u?pathOf(ctx.u.id)+'/'+[$('#diff')?.value??ctx.d,$('#speed')?.value??ctx.speed,$('#variant')?.value??ctx.variant].join('-'):location.hash.replace(/\/select$/,''));
 if(!taskRoute(hash))return toast('과제에 사용할 게임이나 단원을 먼저 선택해 주세요.');
 modal(`<h2>게임 과제 만들기</h2><b>${esc(heading||ctx.u?.name||(so.mode==='retro'&&so.pack?so.pack.title+' · '+cabinets[so.g][0]+' '+so.stage+'단계':so.pack?.title)||saveTitle(so.k))}</b>
 <p>선생님의 구글 시트 결과수집 주소를 넣어 주세요. 제출용 주소와 QR코드에는 수신 주소가 포함되므로 해당 반에만 공유하세요.</p>
 <form id="taskForm"><label>결과수집 주소<input id="taskAddr" type="url" required placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"></label>
 <label>학급 <select id="taskClass"><option value="">학생이 선택</option>${ramp(10).map(n=>`<option value="${n+1}">${n+1}반</option>`).join('')}</select></label>
 <small>공장섬 시트에 과목·단원과 결과가 들어갑니다. 학생이 완주 후 직접 제출해야 전송됩니다.</small>
 <button type="submit" class="prime">과제 링크와 QR 만들기</button><small id="taskInfo" role="status"></small>
 <div id="taskOut" hidden><input id="taskURL" aria-label="학생 과제 주소" readonly><button type="button" id="taskCopy">학생 과제 링크 복사</button><p id="taskQR"></p></div></form>`);
 const addr=$('#taskAddr'),out=$('#taskOut'),msg=$('#taskInfo'),field=$('#taskURL');
 const prev=new URLSearchParams(location.search).get('rc');
 if(taskEndpoint(prev))addr.value=prev;
 else try{
  const saved=localStorage.getItem('rc_endpoint_v1');
  if(taskEndpoint(saved))addr.value=saved
 }catch{}
 $('#taskForm').oninput=()=>{out.hidden=true;msg.textContent=''};
 $('#taskForm').onsubmit=e=>{
  e.preventDefault();
  let url=taskURL(location.href,addr.value.trim(),hash,$('#taskClass').value);
  const sec=new URLSearchParams(location.search).get('sec');
  if(url&&sec&&addr.value.trim()===prev){const u=new URL(url);u.searchParams.set('sec',sec);url=u.href}
  if(!url){msg.textContent='구글 Apps Script 웹 앱의 /exec로 끝나는 주소를 확인해 주세요.';return}
  field.value=url;out.hidden=false;msg.textContent='이 단원의 과제 링크가 준비됐어요.';$('#taskQR').textContent='';
  try{
   const qr=qrcode(0,'M');qr.addData(url);qr.make();
   const image=new Image();image.src=qr.createDataURL(6,24);image.alt='학생 과제 QR코드';$('#taskQR').append(image)
  }catch{msg.textContent='QR을 표시할 수 없어 주소를 복사해 주세요.'}
 };
 $('#taskCopy').onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);msg.textContent='학생 과제 주소를 복사했어요.'}
  catch{field.select();msg.textContent='선택된 주소를 복사해 주세요.'}
 }
}
document.addEventListener('click',e=>{if(e.target.closest('[data-task="make"]'))makeTask()});
function taskMatch(target,route,choose=false){
 if(!target)return true;
 if(!taskRoute('#'+target))return false;
 if('#'+target===route)return true;
 // 오늘 수업은 선택한 한 장 안에서만 조작 게임과 복습 게임 중 하나를 허용한다.
 if(!choose||!taskRoute(route))return false;
 const [kind,subject,page,sid]=target.split('/');
 return kind==='solo'&&page==='field'&&['retro','main'].some(m=>route.startsWith('#solo/'+subject+'/'+m+'/'+sid+'/'))
}
function attachTask(route,course,unit,title,record){
 const el=$('#taskStatus');if(!el)return;
 const collector=window.ResultCollector,query=new URLSearchParams(location.search),addr=query.get('rc'),target=query.get('task');
 const error=s=>{el.textContent=s;const b=document.createElement('button');b.type='button';b.textContent='과제 제출 안내';b.onclick=()=>alert(s);el.after(b)};
 if(!taskMatch(target,route,query.get('play')==='choose')){
  error('지정받은 게임과 달라요. 선생님의 과제 링크에서 해당 게임을 마치세요.');return
 }
 if(!collector?.supportsWorksheet)return error('제출 도구를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 열어 주세요.');
 if(addr&&!taskEndpoint(addr))return error('수신 주소를 확인할 수 없어요. 선생님이 보내 주신 원래 링크를 이용하세요.');
 el.textContent=addr?'과제용 링크입니다. 반·번호와 이름을 확인하고 선생님께 제출하세요.':'연습용 링크입니다. 제출하려면 선생님의 과제 링크로 이 게임을 여세요.';
 const {fields,...score}=record;
 const mode=[course,unit,title].filter((x,i,a)=>x!==a[i-1]).join(' · ').slice(0,80);
 const btn=collector.attach(el,()=>({...score,worksheet:{course,unit,title,fields},onSubmitted(){
  if(!btn.isConnected)return;
  btn.disabled=true;btn.textContent='✓ 제출 완료';el.textContent='시트에서 저장 확인을 받았습니다.'
 }}),{mode,id:'gameTaskSend',className:addr?'prime':'taskOffer'});
 if(btn)btn.textContent=addr?'선생님께 과제 제출':'과제 제출 안내'
}
function soloTask(){
 if(!$('#taskStatus'))return;
 const {p,k,pack,run,lesson,hash,mode,param}=so,course=saveTitle(k);
 if(mode==='main'){
  const r=so.arc;if(r?.prize)attachTask(hash,course,pack.name,pack.title+' · '+WORLDS[islandFor(k)][1]+' · '+tierName(r.tier),islandScore(pack,r))
 }else if(mode==='retro'){
  const r=so.arc;attachTask(hash,course,pack.name,pack.title+' · '+cabinets[r.g][0]+' '+r.stage+'단계 · '+tierName(r.tier),retroScore(pack,r))
 }else if(mode==='field'){
  const r=so.fieldResult||p.field.run;
  attachTask(hash,course,pack.name,pack.title+' · '+fieldTitle[r.map],fieldScore(pack,r))
 }else if(run?.reward){
  attachTask(hash,course,lesson?.name||'미니게임',([lesson?.row[0],soloTypes[run.kind][0],run.stage+'단계'].filter(Boolean)).join(' · '),
   {fields:[{label:'완주',value:'별 '+run.stars+'개'},{label:'동작과 실수',value:run.steps+'회 동작 · 실수 '+run.errors+'회'}]})
 }else if(mode==='map'){
  attachTask(hash,course,charts[areaNumber(so.id)][0],'수호자전',{fields:[{label:'결과',value:p.voyage.final||'귀환 완료'}]})
 }else if(mode==='drill'){
  const topic=practiceList(k)[+param],d=p.study[topic.key];
  attachTask(hash,course,topic.name,'반복 훈련 · 실전 통과',{fields:topic.pairs.map(([n],i)=>({label:n,value:'3단계 달성 · 훈련 오답 '+d.errors[i]+'회'})).concat({label:'실전',value:d.testsThis+'회 응답 · 오답 복습 완료'})})
 }
}
// 수업용 출제 화면도 학생이 여는 것과 같은 공개 목차와 주소를 사용한다.
async function assignmentPlanner(){
 document.title='게임 과제 만들기 · 공장섬';
 const options=keys=>keys.map(k=>`<option value="${k}">${esc(saveTitle(k))}</option>`).join('');
 const groups=Object.entries(soloGroups).map(([id,name])=>`<optgroup label="${name}">${options(team.filter(k=>soloBooks[k][0]===id))}</optgroup>`).join('');
 const extra=Object.values(practiceGroups).map(([name,type])=>`<optgroup label="${name} · 게임 연습">${options(Object.keys(examTracks).filter(k=>examTracks[k].type===type))}</optgroup>`).join('');
 $main.innerHTML=`<nav class="sNav"><a href="#">← 공장섬</a>${tag('과목별 게임','')}<a class="chip" href="class.html">기본 게임 60단원</a><a class="chip" href="../feedback/studio.html" target="_blank" rel="noopener noreferrer">학생 피드백 작성 ↗</a></nav>
 <div class="sectionTitle"><h1>게임 과제 만들기</h1><span>선생님용</span></div>
 <section class="sCard taskPlan">
 <p>수업 중인 장을 선택하세요. 학생은 앞 단원을 하지 않아도 이 장만 완주해 제출할 수 있어요.</p>
 <label>1　교과 · 자격증 연습<select id="planCourse">${groups}${extra}</select></label>
 <label>2　단원<select id="planUnit"></select></label>
 <label>3　수업 장<select id="planSlide"></select></label>
 <label>4　게임<select id="planGame"><option value="main">대표 게임 · 과목별 공장섬</option><option value="">복습 게임 · 신호 복구 또는 수호자 대결</option>${cabinets.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
 <label id="planLevel" style="display:none">게임 단계<select id="planStage">${ramp(5).map(i=>`<option value="${i+1}">${i+1}단계</option>`).join('')}</select></label>
 <label id="planGrade" style="display:none">학습 난이도<select id="planTier">${Object.entries(levelsSchool).map(([value,title])=>`<option value="${value}">${title}</option>`).join('')}</select></label>
 <div id="planExample" aria-live="polite"></div></section>
 <section class="sCard taskHelp"><h3>결과는 어떻게 확인하나요?</h3>
 <p>‘과제 링크 만들기’에서 구글 시트 결과수집 주소와 반을 설정하고 생성된 링크나 QR코드를 학생에게 전달하세요. 제출 주소는 수업에 참여하는 학생에게만 알려 주세요.</p>
 <p>학생은 완주 후 ‘선생님께 과제 제출’을 누르고 반·번호·이름을 확인합니다. 시트의 ‘공장섬’ 탭에 첫 답 점수, 오답, 소요 시간, 문항별 응답이 남아요. 수업 연습용 기록이며 재도전하면 새 행으로 제출할 수 있어요.</p>
 <div class="row"><a class="chip" href="https://hongyul67-cpu.github.io/links/link-builder.html" rel="noopener noreferrer" target="_blank">기존 결과수집 설정 ↗</a><small>시험식 CBT는 기존 방식으로 진행하세요.</small></div></section>`;
 const course=$('#planCourse'),unit=$('#planUnit'),slide=$('#planSlide'),box=$('#planExample');
 let s,list,token=0;
 const show=()=>{
  const e=list?.find(x=>x.sid===slide.value);if(!e)return;
  const pack=fieldPack(s,e),a=areaNumber(s.id);
  const game=$('#planGame').value,stage=+$('#planStage').value;
  $('#planGrade').style.display=game===''?'none':'grid';
  $('#planLevel').style.display=game===''||game==='main'?'none':'grid';
  const picker=$('#planTier'),option=picker.querySelector('[value="book"]');
  option.disabled=option.hidden=game==='main'||!vaultFor(e.scope);
  const base=picker.querySelector('[value="base"]');
  base.disabled=base.hidden=game==='main';
  if(game==='main'&&!/^h[123]$/.test(picker.value))picker.value=schoolDefault(e.scope);
  if(picker.dataset.key!==e.scope){picker.dataset.key=e.scope;picker.value=schoolDefault(e.scope)}
  const tier=picker.value;
  const link=game==='main'?islandPath(e.scope,e.sid,tier):game===''?fieldPath(e.scope,e.sid):retroPath(e.scope,e.sid,+game,stage,tier);
  const follow=game==='main'?link:fieldPath(e.scope,e.sid)+'/select';
  const feedback='../feedback/studio.html'+follow+'?topic='+encodeURIComponent(pack.title);
  const title=saveTitle(e.scope)+' · '+pack.title+(game==='main'?' · '+WORLDS[islandFor(e.scope)][1]+' · '+tierName(tier):game===''?'':' · '+cabinets[+game][0]+' '+stage+'단계 · '+tierName(tier));
  box.innerHTML=`<div class="fIntro">${fieldScene(a,0,a*2,0)}<div><p class="eyebrow">${esc(saveTitle(e.scope))} · 과제 미리보기</p><h2>${esc(pack.title)}</h2>
  ${game==='main'?`<b>${WORLDS[islandFor(e.scope)][1]} · ${tierName(tier)} · 4문제 또는 8문제</b>`:game!==''?`<b>${cabinets[game][0]} ${stage}단계 · ${tierName(tier)} · ${tier==='base'?pack.pairs.length+'문제':tier==='book'?'원문 수에 따라 최대 60문제':'4~20문제 선택'}</b><small>${tier==='book'?'수업 코드는 학생에게 따로 알려 주세요. 링크에 포함되지 않습니다.':cabinets[game][2]}</small>`:`<b>신호 복구 ${pack.pairs.length}문제 · 수호자 대결 ${pack.pairs.length+2}문제</b><small>학생이 두 게임 중 하나를 골라 제출해요.</small>`}</div></div>
  <div class="row"><button class="prime" id="buildGameTask">과제 링크 만들기</button><a class="chip" target="_blank" rel="noopener noreferrer" href="${link}">학생 화면 미리보기 ↗</a><a class="chip" target="_blank" rel="noopener noreferrer" href="${esc(feedback)}">이 장 피드백 쓰기 ↗</a>${e.pack?'':outLink('이 장 수업 자료',e.row[1])}</div>
  <details><summary>학습 개념과 정답 확인</summary>${studyTable(pack.pairs)}</details>`;
  $('#buildGameTask').onclick=()=>makeTask(link,title)
 };
 const change=()=>{
  const rows=list.filter(e=>e.u===+unit.value);
  slide.replaceChildren(...rows.map(e=>new Option(shortCode(e.i+1)+'　'+e.row[0],e.sid)));
  slide.disabled=rows.length<2;show()
 };
 const load=async()=>{
  const k=course.value,t=examTracks[k],id=t?.parent||k,serial=++token;
  list=null;unit.disabled=slide.disabled=$('#planGame').disabled=$('#planStage').disabled=true;box.textContent='수업 목차를 불러오고 있어요…';
  try{
   if(!soloCache.has(id)){
    const res=await fetch('../teach/trail/'+id+'.json');
    if(!res.ok)throw Error();soloCache.set(id,unpack(await res.json()))
   }
   const data=soloCache.get(id),entries=data.entries.filter(x=>!t||x.scope===k);
   const chapters=t?.type==='cert'?null:await fieldChapters(id,data);
   if(serial!==token||!course.isConnected)return;
   s={k,id,t,data,entries,chapters};list=fieldRows(s);$('#planGame').disabled=$('#planStage').disabled=false;
   const unique=new Map(list.map(e=>[e.u,e]));
   unit.replaceChildren(...[...unique].map(([u,e])=>new Option(shortCode(u+1)+'　'+e.name+' · '+e.book,String(u))));
   unit.disabled=false;change()
  }catch{
   if(serial===token){box.innerHTML='<button id="planRetry">목차 다시 불러오기</button>';box.querySelector('button').onclick=load}
  }
 };
 course.onchange=load;unit.onchange=change;slide.onchange=show;$('#planGame').onchange=$('#planStage').onchange=$('#planTier').onchange=show;
 await load()
}
function battleTask(c,u,k,r){
 const wrong=[],fields=[],route=pathOf(u.id)+'/'+[r.d,r.s,r.mode||0].join('-');
 r.queue.forEach((n,i)=>{
  const item=r.paper?.[i],q=item&&trialQuestion(u,{...r,i,order:item.slice(1)}),label=q?.prompt||u.pairs[n%4][0],ok=item?gameRight(q,item[0],n%4):r.practice?.[i]>=0;
  const value=item?q.choices[item[0]]+(ok?' (정답)':' → '+q.choices[n%4]):ok?'정답':'다시 확인';
  if(!ok)wrong.push((i+1)+'번 '+(q?.variant?u.name:u.pairs[n%4][0])+' · '+value);
  fields.push({label:(i+1)+'. '+label,value})
 });
 const record={score:Math.round(100*r.points/r.queue.length),correct:r.points,total:r.queue.length,wrong,fields};
 if(r.startedAt)record.durationSec=Math.max(1,Math.round((Date.now()-r.startedAt)/1000));
 const anchor=document.querySelector('.result.panel .gameContinue');
 if(anchor)anchor.insertAdjacentHTML('afterend',finishFeedback(ctx.s,record,u.name));
 attachTask(r.review?'':route,c.title,u.name,WORLDS[k][1]+' · '+(r.review?'오답 복습':modeNames[r.mode||0]),record)
}
