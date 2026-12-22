'use strict';
// 대체 정답은 원래 보기 번호로 기록한다. 보기 순서가 섞여도 같은 기준을 사용한다.
// 동일한 문구는 공백만 정리한다. 단위의 대소문자, 부호 및 숫자는 구별한다.
function correctOptions(q,key=q.answer){
 const choices=q.choices;
 if(!Number.isInteger(key)||key<0||key>=choices.length)return [];
 if(q.singleKey)return [key];
 const keys=new Set([key,...(Array.isArray(q.accepted)?q.accepted:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<choices.length));
 const clean=x=>String(x).normalize('NFC').trim().replace(/\s+/g,' ');
 const names=new Set([...keys].map(i=>clean(choices[i])).filter(Boolean));
 return choices.flatMap((x,i)=>keys.has(i)||names.has(clean(x))?[i]:[])
}
function gameRight(q,pick,key=q.answer){
 return Number.isInteger(pick)&&pick>=0&&correctOptions(q,key).includes(pick)
}
function answerNames(q,key=q.answer){
 return [...new Set(correctOptions(q,key).map(i=>q.choices[i]))].join(' / ')
}
function markedOptions(q,pick,mask){
 return mask>0&&(mask&(1<<pick))?(q.order||q.choices.map((_,i)=>i)).filter(i=>mask&(1<<i)):[pick]
}
function markedNames(q,pick,mask){
 return markedOptions(q,pick,mask).map(i=>q.choices[i]??'미응답').join(' / ')
}
function checkSelection(q,ids){
 if(!ids.length||ids.some(i=>!Number.isInteger(i)||i<0||i>=q.choices.length))return null;
 // 기존 저장 기록의 단일 번호는 오답이 섞이면 그 오답, 모두 맞으면 첫 선택이다.
 return {pick:ids.find(i=>!gameRight(q,i))??ids[0],mask:ids.reduce((bits,i)=>bits|(1<<i),0)}
}
function drawingAnswers(q){
 const meaning='도형만으로 표시하기 힘든 추가 작업 조건';
 const right=q.choices[q.answer];
 if(q.singleKey||q.station||q.choices.length!==3||!(right==='주기'&&q.prompt.includes(meaning)||right===meaning&&q.prompt.includes('주기')))return q;
 const direct=right==='주기';
 const prompt=direct?'도면에서 도형만으로 표시하기 힘든 추가 작업 조건을 글로 지시하는 부분을 이르는 말은?':'제도에서 주기(註記)에 해당하는 설명이나 예는?';
 const choices=[...q.choices,direct?'주서':'예시 도면에서 따로 표시하지 않은 모따기를 C1로 정하는 공통 지시'];
 const order=(q.order||[0,1,2]).slice();
 order.splice((order[0]+order[1]*2)%4,0,3);
 return {...q,prompt,choices,order,accepted:[3],ex:'이 도면에서는 주기(註記)와 주서(NOTE)가 모두 글로 덧붙인 작업 지시를 뜻합니다. 따로 지시가 없는 모따기는 주서를 따르고, 2-C4로 표시한 두 곳은 개별 지시 C4를 따릅니다.'}
}
const WORLDS = {
 forge:['도면·가공','용광로 방어전','타워 디펜스','포탑을 키워 드릴 전차를 막아요.','#ffbc65',0],
 fab:['자동화·반도체','졸라맨 팩토리','방치형 키우기','자동 생산과 훈련으로 로봇을 돌파해요.','#5ce8cc',1],
 pulse:['전기·전자','볼트 덱','전략 카드 대전','전력을 모아 카드를 연계해요.','#c6adff',2],
 port:['설비·운송','파도섬 리그','속성 기술 대전','동료를 교체하고 상성으로 승부해요.','#7dd9ff',3]
};
const parts=Object.keys(WORLDS), allUnits=Object.values(COURSES).flatMap(c=>c.units);
const difficulty=['기초','적용','심화'], speeds=['차근차근','기본','빠르게'], gain=[6,12,24];
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const natural=(n,max=1e8)=>Number.isInteger(n)&&n>=0&&n<=max;
const level=p=>1+Math.floor(Math.sqrt(p.xp/60));
const boost=p=>Math.min(8,level(p)-1);
const mix=xs=>{
 const a=xs.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
};
const findSubject=id=>Object.keys(COURSES).find(k=>COURSES[k].units.some(u=>u.id===id));
const pathOf=id=>'#'+COURSES[findSubject(id)].part+'/'+findSubject(id)+'/'+id;
const sprite=(n,cls='')=>`<i class="bot s${n} ${cls}" aria-hidden="true"></i>`;
const sky=k=>`<i class="sky s${WORLDS[k][5]}"></i>`;
const names=['화로게','물결가오리','새싹풍뎅이'], types=['불꽃','물결','덩굴'];
const fresh=()=>({schema:1,xp:0,stats:{},runs:{},last:'',gear:0,stamp:Date.now(),coins:0,pet:1,d:1,s:1});
function validProfile(p,k){
 if(!p||!validInventory(p)||p.schema!==1||!natural(p.xp)||!natural(p.gear,50)||!natural(p.stamp,1e14)||!natural(p.coins)||![p.d,p.s,p.pet].every(i=>natural(i,2))||!p.stats||!p.runs)return false;
 const valid=id=>COURSES[findSubject(id)]?.part===k, ns=(a,n)=>Array.isArray(a)&&a.length<=8&&a.every(i=>natural(i,n));
 if(p.last!==''&&!valid(p.last))return false;
 for(const [id,t] of Object.entries(p.stats))if(!valid(id)||!t||!natural(t.oxBest??0,4)||!natural(t.best,8)||!natural(t.stars??0,3)||t.repair!=null&&(typeof t.repair!=="object"||Object.values(t.repair).some(n=>!natural(n,2)))||![t.play,t.correct,t.rounds,t.best].every(i=>natural(i))||!ns(t.missed,7))return false;
 for(const [id,r] of Object.entries(p.runs)){
  if(!valid(id)||!p.stats[id]||!r||!natural(r.encounters??0,4095)||!natural(r.target??0,2)||!natural(r.mode??0,3)||!natural(r.focus??0,4)||!natural(r.burst??0,16)||!ns(r.queue,7)||!r.queue.length||!natural(r.i,r.queue.length-1)||!ns(r.order,3)||r.order.length<2||!r.order.includes(r.queue[r.i]%4)||!(r.answer===-1||natural(r.answer,3))||!ns(r.towers,9)||r.towers.length!==3||!ns(r.cards,5)||r.cards.length!==3||![r.d,r.s,r.pet,r.enemy].every(i=>natural(i,2)))return false;
  if(r.variants!=null&&(!r.variants||typeof r.variants!=='object'||!Object.entries(r.variants).every(([n,v])=>/^[4-7]$/.test(n)&&natural(v,0xffffffff))))return false;
  if(r.startedAt!=null&&!natural(r.startedAt,1e14)||r.paper!=null&&(!Array.isArray(r.paper)||r.paper.length>r.queue.length||!r.paper.every(v=>v===null||ns(v,3)&&v.length>=3&&v.length<=5)))return false;
  if(r.practice!=null&&(!Array.isArray(r.practice)||r.practice.length>r.queue.length||!r.practice.every(x=>Number.isInteger(x)&&x>=-4&&x<=3)))return false;
  if(![r.points,r.combo,r.hits,r.hp,r.foe,r.max,r.charge,r.guard,r.cool,r.peak,r.reward,r.active].every(i=>natural(i,9999))||typeof r.log!=='string'||r.log.length>300)return false;
 }
 return true;
}
function sample(i){
 return `<svg class="sample" viewBox="0 0 200 26" aria-label="보기 선"><path d="M12 13H188" stroke="currentColor" stroke-width="${i?1.6:4}" stroke-dasharray="${['none','11 6','30 5 3 5','none'][i]}"/>${i===3?'<path d="M12 13l14 -4v8zM188 13l-14 -4v8z" fill="currentColor"/>':''}</svg>`;
}
function question(u,n){
 const i=n%4,reverse=n>3,[word,def]=u.pairs[i],ex=word+' · '+def;
 if(u.id==='lines'&&!reverse)return {prompt:'그림의 선은 무엇일까요?',art:sample(i),choices:u.pairs.map(p=>p[0]),ex};
 const calc={
  ohm:[['전류 2 A가 6 Ω의 저항을 통과합니다. 전압은?', '12 V','V = I × R = 2 × 6 = 12 V'],['12 V에 6 Ω을 연결하면 전류는?','2 A','I = V ÷ R = 12 ÷ 6 = 2 A'],['9 V에서 3 A가 흐르는 저항값은?','3 Ω','R = V ÷ I = 9 ÷ 3 = 3 Ω'],['직류 6 V에서 3 A를 쓰는 모터의 입력 전력은?','18 W','P = V × I = 6 × 3 = 18 W']],
  truth:[['두 입력 A, B에 OR를 적용한 출력이 0인 조합은?','00','둘 다 0일 때만 OR 출력이 0입니다.'],['A를 반전한 뒤 B와 AND를 적용한 출력이 1인 조합은?','01','A가 0이고 B가 1이어야 합니다.'],['A와 B의 반전값을 AND로 연결했습니다. 출력이 1인 (A,B)는?','10','A가 1이고 B가 0이어야 합니다.'],['두 입력 A, B에 AND를 적용한 출력이 1인 조합은?','11','모든 입력이 1일 때만 AND 출력이 1입니다.']],
  scale:[['실물 길이 60 mm를 현척으로 그린 길이는?','60 mm','현척은 1 대 1입니다.'],['실물 길이 60 mm를 2 대 1로 확대해 그린 길이는?','120 mm','배척은 여기서 60 × 2입니다.'],['실물 길이 60 mm를 1 대 2로 축소해 그린 길이는?','30 mm','축척은 여기서 60 ÷ 2입니다.'],['1 대 4 도면에서 실제 길이 60 mm인 선분의 그림 길이는?','15 mm','그림 길이 60 ÷ 4 = 15 mm입니다. 치수는 실물값을 씁니다.']]
 }[u.id];
 if(calc&&reverse){
  const [prompt,answer,ex]=calc[i];
  const choices=u.id==='ohm'?[12,2,3,18].map(x=>x+' '+answer.split(' ')[1]):calc.map(x=>x[1]);
  return {prompt,choices,ex}
 }
 return {prompt:reverse?'‘'+word+'’의 설명을 고르세요.':'무엇을 설명하나요?　'+def,choices:u.pairs.map(p=>p[reverse?1:0]),ex};
}
const questionMode=r=>r.review?r.formats?.[r.queue[r.i]]||0:r.mode||0;
function pick(r){
 const answer=r.queue[r.i]%4;
 r.order=mix([answer,...mix([0,1,2,3].filter(x=>x!==answer)).slice(0,r.d===0||questionMode(r)===2||questionMode(r)===3&&r.queue[r.i]<4?1:3)]);
 r.answer=-1;r.acted=false;r.used=false;r.burst=0;r.shot=-1;r.counter=0;r.dmg=0;r.reward=0;r.log='';
}
function newBattle(p,k,queue,review,d,s,mode){
 const max=Math.ceil([10,150,114,126][WORLDS[k][5]]*[.72,1,1.2][d]*queue.length/8*(mode===3?1.23:1));
 return {queue,mode,paper:[],startedAt:Date.now(),focus:0,i:0,d,s,review,points:0,combo:0,peak:0,hits:0,hp:k==='forge'?5:100,max,foe:max,charge:2+(['forge','pulse'].includes(k)?inventory(p).rank[2]:0),guard:0,cool:0,pet:p.pet,enemy:Math.floor(Math.random()*3),active:0,towers:[1,0,0],cards:mix([0,1,2,3,4,5]).slice(0,3)};
}
function start(p,k,u,review,d,s,mode=0){
 if(review)mode=0;
 const t=p.stats[u.id]??={play:0,correct:0,rounds:0,best:0,missed:[]};
 const queue=review?mix(t.missed):mode===2?mix([0,1,2,3]):[...mix([0,1,2,3]),...mix([4,5,6,7])];
 if(!queue.length)return;
 const r=newBattle(p,k,queue,review,d,s,mode);
 if(review)r.formats={...t.wrongMode};
 if(typeof battleVariants==="function")battleVariants(u,r,t);
 pick(r);p.d=d;p.s=s;p.last=u.id;p.runs[u.id]=r;
}
// 일찍 쓰러진 적 뒤에는 드론이 등장한다. 본 전투의 승패와 분리한다.
const bonusRound=r=>!r.acted&&(!r.hp||!r.foe);
function catchDrone(p,r,accuracy){
 if(!bonusRound(r)||r.answer<0||![0,1,2].includes(accuracy))return;
 const loot=[1,3,6][accuracy];
 inventory(p).metal+=loot;
 r.bonusTotal=(r.bonusTotal||0)+loot;r.catches=(r.catches||0)+Number(accuracy>0);
 r.acted=true;r.shot=accuracy;r.log=['고철 회수','드론 포획!','정중앙 포획!'][accuracy]+' · 보너스 부품 +'+loot;
}
function mark(p,k,u,n){
 const r=p.runs[u.id],t=p.stats[u.id];
 if(!r||r.answer!==-1||!r.order.includes(n))return;
 const q=r.queue[r.i],ok=gameRight(trialQuestion(u,r),n,q%4);
 (r.paper??=[])[r.i]=[n,...r.order];r.answer=n;t.play++;p.last=u.id;
 // 이번 판에서 맞힌 개념만 모아 완주 시 과목 훈련에 한 번 반영한다.
 (r.practice??=[]).push(ok?q%4:-1-q%4);
 if(ok){
  t.correct++;r.points++;r.combo++;r.peak=Math.max(r.peak,r.combo);

 }else{
  r.combo=0;
  if(!r.review&&!(t.missed.includes(q)&&t.revisit?.[q]&&!r.variants?.[q])){
   (t.wrongMode??={})[q]=r.mode||0;
   if(r.variants?.[q])(t.revisit??={})[q]=r.variants[q];
   else if(t.revisit)delete t.revisit[q]
  }
  if(!t.missed.includes(q))t.missed.push(q);
 }
 r.reward=ok?Math.ceil(gain[r.s]*[.75,1,1.4][r.d])+Math.min(6,r.combo-1):0;
 earn(p,r,t,q,ok);
 p.xp+=r.reward;
 r.charge=Math.min(9,r.charge+(ok?3:1));
 if(k==='fab')p.coins+=ok?35:5;
 r.shot=-1;
}
function finishOrNext(p,id){
 const r=p.runs[id],t=p.stats[id];if(!r?.acted)return;
 if(r.i+1<r.queue.length){r.i++;pick(r);return}
 award(p,r,t);
 if(!r.review){t.rounds++;if(r.mode===2)t.oxBest=Math.max(t.oxBest||0,r.points);else t.best=Math.max(t.best,r.points)}
 delete p.runs[id];return r;
}
function income(p,now=Date.now()){
 const dt=Math.max(0,Math.floor((now-p.stamp)/1000));
 return Math.min(3600,dt)*(1+Math.floor(p.gear/4)+inventory(p).rank[1]);
}
function collect(p){
 const amount=income(p);
 if(amount){p.coins=Math.min(999999,p.coins+amount);p.stamp=Date.now()}
}
const cost=p=>Math.ceil(22*1.35**Math.min(28,p.gear));
const deck=[['낙뢰','피해 22',3,22,0],['축전','피해 10 · 충전 2',0,10,0],['차폐','피해 9 · 방어 20',2,9,20],['공진','피해 13 · 다음 공격 +12',2,13,0],['과부하','피해 37',5,37,0],['정비','피해 8 · 회복 16',1,8,0]];
// 긴 카드전과 기술전은 체력 100을 끝까지 나눠 쓴다. 연속 정답일 때만 적 공격을 제한한다.
function lessonGuard(r){
 if(!r.island||r.count<=8||!['pulse','port'].includes(r.fx?.kind)||r.practice[r.i]!==1||r.combo<2)return 0;
 return Math.floor(96/r.count)
}
function incoming(r){
 const hit=(r.mode===3?3:0)+[10,20,12,24][r.i%4]+(r.d-1)*4+(r.fx?.boss&&r.i>=r.count/2?4:0);
 return Math.min(hit,lessonGuard(r)||hit)
}
const armorKind=r=>r.fx?.kind==='forge'?routePattern(r):r.i%3;
const swarm=r=>Math.max(2,Math.ceil((r.i+1)*[1.4,1.88,2.22][r.d]))+(armorKind(r)===2?2:0)+(r.mode===3||r.fx?.boss?2:0)+(r.fx?.kind==='forge'&&r.practice[r.i]===-1?3:0);
const fort=r=>r.towers[0]*(armorKind(r)===1?3:1)+r.towers[1]*2+r.towers[2]*(armorKind(r)===2?5:1)+(r.fx?.defense||0);
const advantage=(a,b)=>a===b?0:(a-b+3)%3===1?1:-1;
const controls=(k,p,r)=>{

 if(k==='forge')return [['속사포','군집 +3 · 보통 +1',1],['쌍열포','공격 +2',2],['파쇄포','중장갑 +5 · 보통 +1',3],['긴급 수리','기지 +'+(1+inventory(p).rank[1]),1]];
 if(k==='fab')return [['자동 조립','피해 '+(12+p.gear*2)+' · 코인 +10',0],['연속 타격','피해 '+(22+p.gear*2),3],['과속 생산','피해 '+(36+p.gear*2),5]];
 if(k==='pulse')return r.cards.map(n=>deck[n]).concat([['기본 전류','피해 7',0]]);
 return [[types[r.pet]+'탄','기본 17 · 상성 적용',1],['강철 방어','피해 10 · 방어 20',0],['특수기',r.cool?'대기 '+r.cool+'턴':'기본 35 · 상성 적용',4],['동료 교체',names[(r.pet+1)%3]+' · 피해 9',0]];
};
function action(p,k,r,n){
 if(r.answer<0||r.acted)return;
 if(bonusRound(r))return catchDrone(p,r,0);
 const option=controls(k,p,r)[n];
 if(!option||option[2]>r.charge||k==='port'&&n===2&&r.cool)return;
 const match=r.fx?.kind&&routeHit(k,r,n);
 const skill=bossIntent(k,r),blocked=skill?.counter===n,extra=skill&&!blocked;
 const note=skill?skill.name+(blocked?' 차단! · ':' 발동 · '):'';
 r.target=r.enemy;r.encounters=(r.encounters||0)|(1<<opponent(k,r));
 r.charge-=option[2];r.acted=true;
 const power=boost(p),mods=inventory(p).rank;
 if(k==='forge'){
  if(n===3)r.hp=Math.min(5,r.hp+1+mods[1]);else r.towers[n]++;
  const capacity=fort(r)+Math.ceil(power/2)+mods[0]+(r.burst||0)+(blocked?2:0)+(match?2:0),needed=swarm(r)+(extra?2:0),leak=Math.max(0,needed-capacity);
  const loss=Math.min(2,leak);
  r.counter=loss;r.dmg=capacity;r.hp=Math.max(0,r.hp-loss);r.hits+=!leak?1:0;
  r.log=note+`공격 ${capacity} / 적 장갑 ${needed} · ${leak?'기지 체력 −'+loss:'방어 성공!'}`;
  if(r.i===r.queue.length-1&&r.hp)r.foe=0;
  return
 }
 let dmg=0,shield=0,bonus='';
 if(k==='fab'){
  dmg=[12,22,36][n]+p.gear*2+mods[0]*2;shield=mods[2];
  if(!n)p.coins+=10;
  if(r.combo>=3){dmg+=6;bonus='콤보 +6 · '}
 }else if(k==='pulse'){
  const card=r.cards[n],def=deck[card];
  dmg=(def?.[3]||7)+r.active+(option[2]?mods[0]*2:0);shield=(def?.[4]||0)+mods[1];
  if(r.active)bonus='공진 +12 · ';
  r.active=card===3?12:0;
  if(card===1)r.charge=Math.min(9,r.charge+2);
  if(card===5)r.hp=Math.min(100,r.hp+16);
  if(n<3)r.cards[n]=mix([0,1,2,3,4,5].filter(x=>!r.cards.includes(x)))[0];
 }else{
  r.cool=Math.max(0,r.cool-1);
  if(n===3){r.pet=(r.pet+1)%3;p.pet=r.pet;dmg=9;r.hp=Math.min(100,r.hp+4*mods[1])}
  else if(n===1){dmg=10;shield=20}
  else{
   const a=advantage(r.pet,r.enemy);
   dmg=(n===0?17:35)+a*6+(a>0?mods[0]*3:0);
   bonus=['상성 불리 · ','','상성 유리 · '][1+a];
   if(n===2)r.cool=2
  }
  shield+=mods[2];
  if(r.i%3===2)r.enemy=(r.enemy+1)%3;
 }
 dmg+=power+(r.burst||0)+(blocked?8:0);
 if(r.fx?.kind){
  dmg+=r.fx.rank+(match?7:0)+(r.fx.rank&&r.fx.chip===0?3:0);
  if(r.practice[r.i]===-1)dmg=Math.max(1,Math.floor(dmg*.35));
  if(r.fx.rank&&r.fx.chip===1)shield+=5
 }
 r.foe=Math.max(0,r.foe-dmg);
 const hit=r.foe?Math.max(0,incoming(r)+(extra?7:0)-shield):0;
 r.counter=hit;r.dmg=dmg;r.hp=Math.max(0,r.hp-hit);
 r.log=note+bonus+`피해 ${dmg} · ${!r.foe?'승리!':!r.hp?'전투 종료':'받은 피해 '+hit}`;
}
