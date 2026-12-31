'use strict';
// 수업 한 장만 복습한다. 시험·과제·게임 저장소와 별도로 이 화면 안에서만 첫 선택을 보관한다.
const SheetRound=(()=>{
 const path=(k,sid,tier)=>islandPath(k,sid,tier)+'/review';
 function link(pack){
  const {e,tier}=pack;
  if(!lessonIslandPool(pack)?.rows?.length)return '';
  return '<a class="srOpen" href="'+path(e.scope,e.sid,tier)+'">한 장 복습 · '+tierName(tier)+' 16문제 ›</a>'
 }
 function begin(pack,pool){
  const draw={lessonDeck:1,island:true,stage:1,catalog:pool.sig,seed:Math.floor(Math.random()*4294967296),deck:toss(ramp(pool.rows.length),n=>Math.floor(Math.random()*n))};
  const deck=draw.deck.map((_,i)=>retroQ(pack,draw,i));
  return {deck,first:[],turn:0,list:ramp(deck.length),retry:false,miss:[],pick:null}
 }
 function render(pack){
  const pool=lessonIslandPool(pack);
  if(!pool||pool.rows.length!==16)return '';
  so.sheetRound??=begin(pack,pool);
  const {e,tier}=pack;
  return '<section class="sheetRound sCard" aria-label="한 장 복습"><div class="srHead"><a class="chip" href="'+islandPath(e.scope,e.sid,tier)+'">‹ 게임으로</a><b>'+esc(pack.title)+'</b><span>'+tierName(tier)+' · 한 장 복습</span></div><div class="srBody">'+body(pack,so.sheetRound)+'</div></section>'
 }
 function button(action,title,cls=''){return '<button type="button" class="'+cls+'" data-sr="'+action+'">'+title+'</button>'}
 function total(s){return s.first.filter((x,n)=>gameRight(s.deck[n],x)).length}
 function body(pack,s){
  if(s.turn===s.list.length){
   const {e,tier}=pack;
   return '<div class="srResult"><small>'+tierName(tier)+' · 한 장 복습 완료</small><h2 tabindex="-1">첫 답 '+total(s)+' / '+s.deck.length+'</h2><p>'+(s.miss.length?'다시 생각할 문제 '+s.miss.length+'개가 있어요. 틀린 문제만 다시 풀어도 첫 점수는 유지됩니다.':s.retry?'틀린 문제를 모두 다시 풀었어요.':'모든 문제를 첫 시도에 맞혔어요.')+'</p><div class="row">'+(s.miss.length?button('retry','오답만 다시 풀기','prime'):'')+button('again','새 순서로 다시 풀기')+'<a class="chip" href="'+islandPath(e.scope,e.sid,tier)+'">게임으로</a></div><p>이 연습은 게임 진도와 과제 점수에 반영되지 않아요.</p></div>'
  }
  const q=s.deck[s.list[s.turn]];
  return '<div class="srBar"><b>'+(s.retry?'오답 복습':'첫 풀이')+' · '+(s.turn+1)+' / '+s.list.length+'</b><progress value="'+s.turn+'" max="'+s.list.length+'"></progress>'+button('next',s.turn+1===s.list.length?'결과 보기 →':'다음 문제 →','prime')+'</div>'+
   '<div class="srTask">'+taskContext(q)+'<h2 tabindex="-1">'+esc(q.prompt)+'</h2>'+caseView(q)+(q.art||'')+'</div>'+
   '<div class="srStatus">한 번만 채점합니다. 게임 진도와 별도로 연습해요.</div>'+
   '<div class="srChoices">'+q.order.map((v,n)=>button(n,'<span>'+'①②③④⑤'[n]+'</span><span>'+esc(q.choices[v])+'</span>')).join('')+'</div><div class="srReply" aria-live="polite"></div>'
 }
 function paint(root,pack,s){
  root.querySelector('.srBody').innerHTML=body(pack,s);
  root.querySelector('h2')?.focus({preventScroll:true});window.scrollTo(0,0)
 }
 function handle(b,root){
  const s=so.sheetRound,pack=so.pack;
  if(!s||!pack||location.hash!==so.hash)return;
  const act=b.dataset.sr,at=s.list[s.turn],q=s.deck[at];
  if(!q){
   if(act==='again')so.sheetRound=begin(pack,lessonIslandPool(pack));
   else if(act==='retry'&&s.miss.length)Object.assign(s,{retry:true,list:s.miss,miss:[],turn:0,pick:null});
   else return;
   paint(root,pack,so.sheetRound);return
  }
  if(act==='next'){
   if(s.pick==null)return;
   s.turn++;s.pick=null;paint(root,pack,s);return
  }
  if(!/^[0-4]$/.test(act))return;
  const pick=q.order[Number(act)],initial=s.pick==null;
  if(pick==null)return;
  const ok=gameRight(q,pick);
  if(initial){
   s.pick=pick;
   if(!s.retry)s.first[at]=pick;
   if(!ok)s.miss.push(at);
   root.querySelector('.srBar progress').value=s.turn+1;
   root.querySelector('.srBar button').hidden=false;
   root.querySelector('.srBar').classList.add('answered');
   root.querySelector('.srStatus').textContent='첫 선택 '+('①②③④⑤'[q.order.indexOf(pick)])+(ok?' 정답':' 오답')+' · 다른 보기도 눌러 이유를 비교하세요.';
  }
  const buttons=root.querySelectorAll('.srChoices button');
  buttons.forEach((node,n)=>{
   node.setAttribute('aria-pressed',String(node===b));
   node.classList.toggle('srKey',gameRight(q,q.order[n]))
  });
  const reply=root.querySelector('.srReply');
  reply.innerHTML=(s.pick===pick?'':'<strong class="srCompare">보기 비교 · 점수는 그대로예요</strong>')+
   (s.pick===pick?answerRecord(q,pick):answerRecord(q,pick).replace('<b>내 선택</b>','<b>비교 보기</b>'))+'<p class="srEx">'+esc(q.ex)+'</p>'+questionFeedback(pack.e.scope,q,ok,pack.title,pick,0,pack)+slideReview(pack,q);
  if(reply.getBoundingClientRect().top>innerHeight-118)root.querySelector('.srStatus').scrollIntoView({block:'start'})
 }
 if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',event=>{
  const b=event.target.closest?.('[data-sr]'),root=b?.closest('.sheetRound');
  if(root)handle(b,root)
 });
 return {link,render}
})();
