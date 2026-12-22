'use strict';
// 정오답 효과는 채점이 확정된 경우에만 실행한다. 소리·모션 설정과 별개로 판정 문구는 남는다.
function answerFlash(ok,kind=''){
 ring(ok);
 if(typeof document.createElement!=='function')return;
 const short=kind==='puzzle',word=short?ok?'임무 성공':'다시 도전':ok?'정답!':'오답';
 const msg=kind==='activity'?(ok?'실습 성공':'실습에서 풀이를 확인하세요'):short?'':ok?'근거를 잘 찾았어요':'내 선택과 정답을 비교하세요';
 const mark=ok?'M6 17l7 7L28 8':'M8 8l17 17M25 8L8 25';
 const old=document.getElementById('answerFlash');old?.remove();
 const n=document.createElement('div');n.id='answerFlash';n.className=ok?'judgeYes':'judgeNo';
 const move=typeof useMotion==='undefined'||useMotion;
 n.classList.toggle('still',!move);n.setAttribute('role','status');n.setAttribute('aria-live','polite');
 n.innerHTML=`<span class="judgeIcon"><svg viewBox="0 0 34 34" aria-hidden="true"><path d="${mark}" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${ok&&move?ramp(10).map(i=>'<i style="--rot:'+i*36+'deg"></i>').join(''):''}</span><div><b>${word}</b>${msg?'<small>'+msg+'</small>':''}</div>`;
 document.body.append(n);
 const close=()=>{n.remove();window.removeEventListener('hashchange',close)};
 window.addEventListener('hashchange',close,{once:true});
 setTimeout(close,ok?1450:1950);
 if(move)requestAnimationFrame(()=>{
  if(!n.isConnected)return;
  const area=document.querySelector('#retroBoard,.fPlay .sCard,.drillPanel,.feedback');
  if(area){area.classList.remove('judgeGlow','judgeShake');void area.offsetWidth;area.classList.add(ok?'judgeGlow':'judgeShake')}
 })
}
function answerRecord(q,n,mask=0){
 const ok=gameRight(q,n),keys=correctOptions(q),many=keys.length>1;
 const accepted=(q.order||keys).filter(i=>keys.includes(i));
 const solution=many?accepted.map(i=>'✓ '+esc(q.choices[i])).join('<br>'):esc(q.choices[q.answer]);
 return `<div class="answerRecord ${ok?'judgeYes':'judgeNo'}"><strong>${ok?'✓ 정답':'✕ 오답'}</strong><div><b>내 선택</b> ${esc(markedNames(q,n,mask))}</div>${ok&&!many?'':'<div class="judgeSolution"><b>'+(many?'인정 정답':'정답')+'</b> '+solution+'</div>'}</div>`
}
// 과목별 실습은 공개 수업 목록에서만 열며 임의 주소나 학급 정보를 넘기지 않는다.
function activityID(url){
 let n=17;for(const c of url)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 return 'g'+n.toString(36)
}
function courseActivities(){
 const {k,id,t,data}=so;
 if(!data||t?.type==='cert'||t?.type==='basic')return [];
 const groups={'문제해결능력':'problem','수리능력':'math','의사소통능력':'comm','자기개발능력':'self','자원관리능력':'resource','대인관계능력':'relation','정보능력':'info','기술능력':'tech','조직이해능력':'org','직업윤리':'ethic'};
 const games=(data.games||[]).filter(([name,path,hint])=>{
  if(!/^\/[a-z0-9-]+\//.test(path)||path.includes('..')||path.includes('\\')||!/(?:[?&]hubPlay=p\d+|\/line-mission\.html$)/.test(path))return false;
  return id!=='career-ncs'||!k.startsWith('ncs-')||'ncs-'+groups[hint]===k
 });
 const names=new Map();
 for(const [name] of games)names.set(name,(names.get(name)||0)+1);
 return games.map(([name,path,hint])=>{
  const caption=names.get(name)>1&&hint ? hint.split(' · ')[0]+' · '+name : name;
  return {name,caption,path,hint,key:activityID(path)}
 })
}
function activityRank(e,game){
 if(!e||e.pack)return 0;
 const clean=x=>x.toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
 const text=clean(e.name+' '+e.row[0]),hint=clean(game.hint||''),title=clean(game.name);
 const repo=game.path.split('/')[1],same=e.row[1].split('/')[1]===repo;
 if(so.id==='automation'){
  const n=Number(game.path.match(/hubPlay=p(\d+)/)?.[1]);
  const slot=repo==='sequence-plc-master'?(n?8+n:10):
    repo==='automation-practical-exam'?([0,1,24,7][n]??3):
    repo==='automation-plc-exam'?([0,35,41,42][n]??-1):-1;
  if(slot===e.u)return 50
 }
 if(so.id==='drafting'){
  const unit=/외형선|숨은선|중심선|선읽기|선의종류|겹친선|선판독|보이는모서리|파선/.test(text)?'선의종류':/척도|표제란|도면양식|도면의크기|용지/.test(text)?'도면양식':/치수|반지름|지름|공차/.test(text)?'치수기입읽기':/기계요소|나사|베어링|키홈/.test(text)?'기계요소약도':'';
  if(unit&&unit===hint)return 25+(text.includes(title)?5:0);
  if(unit)return 0
 }
 const terms=(game.name+' '+game.hint).split(/[^a-zA-Z0-9가-힣]+/).map(clean).filter(x=>x.length>=2&&!/실습|게임|수업|코드|입력|시작|문제|퀴즈|미션|현장|찾기|보기|맞추기/.test(x));
 return (same?1:0)+(title.length>1&&text.includes(title)?10:0)+(hint.length>=2&&text.includes(hint)?5:0)+terms.filter(x=>text.includes(x)).length*2
}
function workTier(){
 const level=so.mode==='workshop'?so.hash?.split('/')[5]:so.lev;
 return ['base','h1','h2','h3'].includes(level)?level:schoolDefault(so.k)
}
function activityList(k,sid){
 return k+'/workshop/'+sid+'/list/'+workTier()
}
function activityLink(game,sid,sub=true){
 return `<a class="workItem" href="#solo/${so.k}/workshop/${sid||'all'}/${game.key}/${workTier()}"><b>${esc(game.caption)} ›</b>${sub&&game.hint?'<small>'+esc(game.hint)+'</small>':''}</a>`
}
function activityStrip(e){
 const {k,id}=so,all=courseActivities(),sid=e?.sid||'all';
 const picks=all.map(g=>[g,activityRank(e,g)]).filter(([,v])=>v>1).sort((a,b)=>b[1]-a[1]).slice(0,4);
 const extra=e&&!e.pack?relatedUnits(id,e).slice(0,1):[];
 const story=extra.map(u=>`<a class="workItem" href="${pathOf(u.id)}" data-stage-from="${sid}"><b>${esc(u.name)} 전투 ›</b><small>단원 보너스</small></a>`).join('');
 if(!all.length&&!story)return '';
 return `<section class="workBar"><div class="row"><h3>${picks.length?'이 장과 연결된 실습':'과목 실습'}</h3>${all.length?tag('실습 전체 '+all.length+'개 ›',activityList(k,sid)):''}</div>${picks.length||story?'<div class="workGrid">'+picks.map(([g])=>activityLink(g,sid,false)).join('')+story+'</div>':''}</section>`
}
function activityRoom(){
 const {k,param,lev,entries}=so,e=entries.find(x=>x.scope===k&&x.sid===param),all=courseActivities();
 const g=all.find(x=>x.key===lev),sid=e?.sid||'all';
 const tier=workTier(),back=e?fieldPath(k,sid)+'/select':fieldPath(k),title=e?e.row[0]:saveTitle(k);
 const header=`<div class="workHead"><a class="chip" href="${back}">‹ ${e?'이 장 게임':'단원 선택'}</a><b>${esc(title)}</b>${e?outLink('수업 열기',e.row[1]):''}${g?tag('실습 바꾸기',activityList(k,sid)):''}</div>`;
 if(!g){
  const groups=new Map();
  for(const x of all){const key=x.hint||'과목 훈련';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x)}
  return header+`<section class="sCard"><h2>${esc(saveTitle(k))} · 실습 ${all.length}개</h2><p>실습을 마친 다음 단원 게임에서 문제를 풀면 동료가 성장해요. 수업 코드가 필요한 실습도 있어요.</p>${[...groups].map(([name,items])=>'<h3>'+esc(name)+'</h3><div class="workGrid">'+items.map(item=>activityLink(item,sid,false)).join('')+'</div>').join('')}</section>`
 }
 const ranked=entries.map(x=>[x,activityRank(x,g)]).filter(v=>v[1]>1).sort((a,b)=>b[1]-a[1]);
 const dest=e||ranked[0]?.[0],next=all[all.indexOf(g)+1];
 const test=dest?fieldPath(dest.scope,dest.sid)+'/select':back;
 return header+`<section class="sCard workRoom"><div class="row"><h2>${esc(g.caption)}</h2><a class="prime" href="${test}">${e?'이 장 게임으로':dest?'관련 단원 게임':'단원 게임 고르기'} ›</a>${next?tag('다음 훈련 · '+next.caption,k+'/workshop/'+sid+'/'+next.key+'/'+tier):''}<a class="chip" href="${esc(g.path)}" target="_blank" rel="noopener noreferrer">새 탭으로 열기 ↗</a></div>
 <iframe data-exercise title="${esc(g.caption)} 실습" src="${esc(g.path)}" referrerpolicy="no-referrer" allowfullscreen></iframe>
 <small>실습 기록은 각 도구에 남아요. 게임 진도와 과제 제출은 단원 게임에서 확인하세요.</small></section>`
}
let lastStageFrom=null;
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a[data-stage-from]');
 if(a&&so?.k&&so.pack?.e?.sid===a.dataset.stageFrom)lastStageFrom={k:so.k,sid:so.pack.e.sid,stage:a.hash}
});
// 실습이 자체적으로 표시한 판정만 반영한다. 문제, 답, 점수, 입력 값은 읽거나 복제하지 않는다.
window.addEventListener('message',event=>{
 const frame=document.querySelector('iframe[data-exercise]');
 if(!frame||event.source!==frame.contentWindow||event.origin!==location.origin||event.data?.action!=='drawing-workshop-return'||so.k!=='drafting'||so.mode!=='workshop')return;
 location.hash=so.param==='all'?fieldPath(so.k):fieldPath(so.k,so.param)+'/select';
});
function watchExercise(){
 const frame=document.querySelector('iframe[data-exercise]');
 if(!frame)return;
 frame.addEventListener('load',()=>{
  let doc;
  try{doc=frame.contentDocument}catch{return}
  if(!doc?.body||!frame.isConnected||doc.location.origin!==location.origin)return;
  if(!/[?&](hubPlay|practice)=p\d+/.test(doc.location.search)&&!doc.location.pathname.endsWith('/line-mission.html'))return;
  // 클릭한 보기 자체나 명시적인 피드백 영역의 판정이 바뀐 때만 반응한다.
  // 오답 직후 나란히 공개하는 다른 보기의 정답 표시는 무시한다.
  let clicked=null,deadline=0;
  doc.addEventListener('click',e=>{
   if(!e.isTrusted)return;
   clicked=e.target.closest('button,[role=button],.choice,.option,[data-answer]');
   deadline=clicked?performance.now()+1000:0
  },true);
  const judge=new MutationObserver(records=>{
   if(!clicked||performance.now()>deadline||!frame.isConnected)return;
   let bad=false,good=false;
   for(const r of records){
    const target=r.target;
    if(target!==clicked&&!target.matches('.feedback,.fb,.quiz-feedback,[data-feedback],[id$="-feedback"]'))continue;
    const positive=target.matches('.correct,.ok,.right,.good,.is-correct'),negative=target.matches('.wrong,.bad,.incorrect,.is-wrong,.wrongflash');
    if(!positive&&!negative)continue;
    const old=new Set((r.oldValue||'').split(/\s+/));
    if(negative&&!['wrong','bad','incorrect','is-wrong','wrongflash'].some(x=>old.has(x)))bad=true;
    if(positive&&!['correct','ok','right','good','is-correct'].some(x=>old.has(x)))good=true
   }
   if(good||bad){clicked=null;answerFlash(!bad,'activity')}
  });
  judge.observe(doc.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
  doc.defaultView.addEventListener('pagehide',()=>judge.disconnect(),{once:true})
 })
}
function stageBack(s,u){
 if(!s||!u)return '';
 const linked=lastStageFrom?.k===s&&lastStageFrom.stage===pathOf(u.id);
 return `<a class="chip" href="${linked?fieldPath(s,lastStageFrom.sid)+'/select':fieldPath(s)}">${linked?'‹ 이 장 게임':'소단원 게임'}</a>`
}
