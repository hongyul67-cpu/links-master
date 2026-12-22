'use strict';
const soloTypes={
 robot:['운반 로봇','방향키로 경로를 예약한 뒤 출발하세요. 벽을 피해 깃발에 도착합니다.','↱','#68efd3'],
 shop:['공장 경영','하루에 한 주문을 받습니다. 자재가 부족하면 입고를 선택하세요. 근무일 안에 목표 이익을 채우세요.','▥','#ffbd64'],
 wire:['전력 복구','타일을 눌러 90도씩 돌리세요. 왼쪽 위 전원부터 오른쪽 아래 램프까지 선이 이어지면 켜집니다.','ϟ','#d0a7ff'],
 inspect:['불량 검출','기준판과 검사판을 비교하고 달라진 칸만 오른쪽에서 찾으세요.','⌕','#ff927d'],
 press:['점등 제어','누른 칸과 상하좌우가 동시에 반전됩니다. 모든 칸의 불을 켜세요.','✦','#7de9ff'],
 crane:['부품 운반','기둥을 골라 맨 위 부품을 집고 놓을 기둥을 고르세요. 작은 부품 위에 큰 부품을 놓을 수 없습니다. 오른쪽으로 모두 옮기세요.','≋','#ffbc77'],
 scale:['납품 저울','여러 상자를 골라 주문 무게를 정확히 맞추세요. 다시 누르면 뺄 수 있습니다.','◈','#85ed9a'],
 memory:['부품 짝맞추기','카드 두 장을 뒤집어 같은 모양을 짝지으세요. 다른 짝이면 다음 카드를 고를 때 닫힙니다.','❖','#fea5d3'],
 signal:['신호 기억','신호 보기를 누르고 켜지는 번호를 기억하세요. 같은 순서로 다시 입력합니다.','∿','#89cafc'],
 match:['개념 연결','먼저 용어와 뜻을 익히고 오른쪽의 설명을 왼쪽 용어와 하나씩 연결하세요.','⛓','#8af1da'],
 restore:['수업 기록 복원','설명 자료를 확인한 뒤 섞인 제목 조각을 원래 순서대로 모으세요.','▤','#ffe58e']
};
const freeTypes=Object.keys(soloTypes).filter(k=>k!=='restore'&&k!=='match');
const totalStages=12;
const starterSave=()=>({schema:1,solo:true,xp:0,last:'',xpPet:[0,...Array(11).fill(-1)],active:0,metal:0,stars:{},proof:{},done:[],jobs:{},paid:{},wins:0,team:0,duel:0,rank:1});
const stageOf=x=>x>=100?3:x>=32?2:1;
const terrain=id=>Object.keys(soloGroups).indexOf(soloBooks[id]?.[0]);
const personal=(s)=>stageOf(s.xpPet[s.active]);
const heroPrice=i=>i===11?58:i>=8?34:i>=4?21:12;
const validSolo=p=>{
 const o=x=>x&&typeof x==='object'&&!Array.isArray(x), small=a=>Array.isArray(a)&&a.length<=100&&a.every(i=>natural(i,4096));
 return o(p)&&validCourseTest(p.courseTest)&&p.schema===1&&p.solo===true&&Array.isArray(p.xpPet)&&p.xpPet.length===12&&p.xpPet.every(n=>natural(n)||n===-1)&&natural(p.active,11)&&p.xpPet[p.active]>=0&&[p.xp,p.metal,p.wins].every(n=>natural(n))&&Array.isArray(p.done)&&p.done.length<=43&&p.done.every(k=>team.includes(k))&&(!p.foes||o(p.foes)&&Object.entries(p.foes).every(([k,n])=>/^(?:[0-9]|10|11)$/.test(k)&&natural(n)))&&(!p.room||Array.isArray(p.room)&&p.room.length===3&&p.room.every(i=>i===-1||natural(i,11)))&&validGrowth(p)&&validVoyage(p)&&validStudy(p)&&(!p.island||islandValid(p.island))&&validField(p.field)&&validRetro(p.retro)&&(p.drawLog==null||Array.isArray(p.drawLog)&&p.drawLog.length<=4096&&p.drawLog.every(n=>natural(n,0xffffffff)))&&(p.bookTurns==null||o(p.bookTurns)&&Object.entries(p.bookTurns).every(([key,v])=>/^[0-6]$/.test(key)&&Array.isArray(v)&&v.length===3&&v.every(n=>natural(n,0xffffffff))))&&validMachineRecord(p.labMarks)&&o(p.proof)&&Object.entries(p.proof).every(([key,n])=>/^s[a-z0-9]{1,8}$/.test(key)&&natural(n,3))&&o(p.stars)&&Object.entries(p.stars).every(([key,n])=>/^[a-z]+\d{1,2}$/.test(key)&&natural(n,3))&&o(p.jobs)&&Object.entries(p.jobs).every(([k,r])=>Object.hasOwn(soloTypes,k)&&o(r)&&r.kind===k&&typeof r.path==='string'&&/^#solo\/[a-z0-9/-]{1,105}$/.test(r.path)&&natural(r.stage,12)&&r.stage>0&&natural(r.seed,0xffffffff)&&natural(r.steps)&&natural(r.errors)&&natural(r.reward)&&natural(r.stars,3)&&(!r.reward||(natural(r.pet,11)&&natural(r.xp)&&natural(r.after,3)&&natural(r.before,3)))&&small(r.log))&&o(p.paid)&&Object.values(p.paid).every(n=>natural(n))&&typeof p.last==='string'&&(!p.last||/^#solo\/[a-z0-9/-]{1,105}$/.test(p.last));
};
function intSeed(text){
 let n=17;
 for(const c of text)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 return n
}
const lessonId=url=>'s'+intSeed(url).toString(36);
function rnd(seed){
 let n=seed;
 return bound=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return Math.floor(n/4294967296*bound)}
}
const ramp=n=>Array.from({length:n},(_,i)=>i);
function toss(a,random){
 const out=a.slice();for(let i=out.length-1;i>0;i--){const j=random(i+1);[out[i],out[j]]=[out[j],out[i]]}return out;
}
const direction=['↑','→','↓','←'];
function step(pos,d,n){
 if(pos<0||pos>=n*n||d===3&&pos%n===0||d===1&&pos%n===n-1)return -1;
 const v=pos+[-n,1,n,-1][d];return v<0||v>=n*n?-1:v
}
function shortest(n,blocked){
 const queue=[[0,[]]],seen=new Set([0,...blocked]);
 for(let i=0;i<queue.length;i++){
  const [pos,path]=queue[i];
  if(pos===n*n-1)return path;
  for(let d=0;d<4;d++){
   const v=step(pos,d,n);if(v<0||seen.has(v))continue;
   seen.add(v);queue.push([v,path.concat(d)])
  }
 }
}
function routePath(n,blocked,log){
 const path=[0];for(const d of log){const v=step(path.at(-1),d,n);if(v<0||blocked.includes(v))return {path,crash:true};path.push(v)}
 return {path,crash:false}
}
function cross(n,i){return [i,...ramp(4).map(d=>step(i,d,n)).filter(j=>j>=0)]}
const rotate=m=>(m<<1&15)|(m>>3);
function powered(cells,n){
 const q=cells[0]&8?[0]:[],on=new Set(q);
 for(let p=0;p<q.length;p++)for(let d=0;d<4;d++){
  const i=q[p],j=step(i,d,n);if(j<0||on.has(j))continue;
  if(cells[i]&(1<<d)&&cells[j]&(1<<((d+2)%4))){on.add(j);q.push(j)}
 }
 return on
}
function factorySetup(stage,rand){
 const days=5+Math.floor(stage/3),stock=4+rand(4),supply=4+rand(3);
 const orders=ramp(days).map((_,day)=>ramp(3).map((_,i)=>{
  const units=1+i*2+rand(2);
  return [units,4+rand(5)+units*(2+rand(3))]
 }));
 const cache=new Map();
 function best(d,left){
  if(d===days)return [0,[]];
  const id=d*100+left;if(cache.has(id))return cache.get(id);
  let found=[-1,[]];
  for(const [i,[need,profit]] of [...orders[d],[-supply,0]].entries()){
   if(need>left)continue;
   const [gain,tail]=best(d+1,left-need);
   if(gain+profit>found[0])found=[gain+profit,[i,...tail]]
  }
  cache.set(id,found);return found
 }
 const [max,solution]=best(0,stock);
 return {days,stock,supply,orders,solution,max,target:Math.ceil(max*(.6+.032*stage))}
}
const quizPairs={
 'computer-skills-1':[['기본 키','테이블에서 한 행을 식별'],['쿼리','정해진 조건으로 자료를 조회'],['폼','입력 화면 구성'],['보고서','조회 결과를 인쇄 형식으로 정리']],
 'computer-skills-2':[['SUM','수량 합계'],['AVERAGE','수치의 평균'],['MAX','가장 큰 값'],['COUNT','숫자가 들어 있는 셀의 수']],
 'basic-skills':[['quantity','수량'],['weight','무게'],['width','너비'],['length','길이']],
 'geometry':[['원점','좌표 (0, 0)'],['중점','선분을 같은 길이로 나누는 점'],['반지름','원의 중심부터 원 위 한 점까지의 거리'],['기울기','가로 변화량에 대한 세로 변화량의 비']],
 'industry':[['원자재','제품의 바탕이 되는 재료'],['가공','소재의 모양이나 성질을 변경'],['조립','부품들을 결합'],['검사','제품이 요구 조건에 맞는지 판정']],
 'railway-transfer':[['출발 시각','첫 열차가 떠나는 시각'],['환승 이동','내린 곳에서 다음 승강장까지 이동'],['대기 시간','환승 이동을 마치고 다음 열차를 기다리는 시간'],['도착 시각','목적지에 이른 시각']],
 'itq-hangul':[['문단 모양','들여쓰기나 줄 간격 설정'],['글자 모양','글꼴과 글자 크기 설정'],['머리말','쪽 위쪽에 반복되는 내용'],['쪽 번호','문서의 쪽 순서를 표시하는 숫자']],
 'itq-excel':[['상대 참조','복사 위치에 따라 행과 열이 변하는 A1'],['절대 참조','행과 열을 모두 고정한 $A$1'],['열 고정','열만 고정한 $A1'],['행 고정','행만 고정한 A$1']],
 'itq-presentation':[['전환','슬라이드가 바뀔 때 효과'],['애니메이션','한 슬라이드 안 개체의 움직임'],['슬라이드 마스터','여러 장에 적용할 공통 서식'],['발표자 노트','화면과 별도로 적는 발표 메모']],
 'work-life':[['인수인계','다음 근무조에 남은 일 전달'],['직무','맡아서 수행하는 일'],['협업','공동 목표를 위해 역할 분담'],['피드백','수행 결과에 대한 의견 전달']],
 'career-ncs':[['증가량','현재 수량에서 이전 수량을 뺀 값'],['달성률','실적을 목표로 나눈 백분율'],['불량률','불량 수량을 검사 수량으로 나눈 백분율'],['평균','수치의 합을 개수로 나눈 값']],
 interview:[['상황','어떤 문제가 있었는가'],['과제','자신에게 주어진 목표'],['행동','직접 실행한 방법'],['결과','실행 후 확인한 변화']],
 'social-life':[['예산','앞으로 쓸 돈의 계획'],['수입','들어온 돈'],['지출','실제로 쓴 돈'],['잔액','쓰고 난 뒤 남은 돈']],
 'ai-steps':[['사실','작업 시간이 10분이었다'],['의견','작업대가 좁다고 생각한다'],['요청','재고를 확인해 주세요'],['예측','내일은 주문이 늘어날 것 같다']],
 'ai-literacy':[['입력','모델에 보내는 자료나 지시'],['출력','모델이 생성한 응답'],['교차 확인','독립적인 다른 근거와 대조'],['수정','확인한 오류를 고치는 과정']],
 capstone:[['문제 정의','누구의 어떤 어려움인지 명확히 하기'],['시제품','시험하기 위해 먼저 만든 모델'],['성능 시험','목표 기준에 도달했는지 측정'],['개선','시험 결과를 반영해 설계를 바꾸기']]
};
function pieces(title){
 const clean=title.trim().replace(/\s+/g,' ');
 let words=clean.split(' ').filter(a=>/[가-힣A-Za-z0-9ㄱ-ㅎ一-龥]/.test(a));
 if(words.length<2)words=Array.from(clean.replace(/\s/g,''));
 if(words.length<2)return [clean,'완료'];
 const group=Math.ceil(words.length/8);
 return ramp(Math.ceil(words.length/group)).map(i=>words.slice(i*group,(i+1)*group).join(group>1?' ':''))
}
function design(r,context={}){
 const {stage:s,kind:k}=r,rand=rnd(r.seed),tier=Math.floor((s-1)/4);
 if(k==='robot'){
  const n=5+tier,grid=toss(ramp(n*n-2).map(i=>i+1),rand);
  let walls=grid.slice(0,Math.floor(n*n*.33)),solution=shortest(n,walls);
  while(!solution){walls.pop();solution=shortest(n,walls)}
  return {n,walls,solution,par:solution.length}
 }
 if(k==='shop')return {...factorySetup(s,rand),par:5+Math.floor(s/3)};
 if(k==='wire'){
  const n=4+tier,route=toss([...ramp(n-1).map(()=>1),...ramp(n-1).map(()=>2)],rand);
  const cells=ramp(n*n).map(()=>[5,3,6,9,10,12][rand(6)]);
  let prev=3,pos=0;const path=[];
  for(const d of [...route,1]){
   cells[pos]=(1<<prev)|(1<<d);path.push(pos);pos=step(pos,d,n);prev=(d+2)%4
  }
  let solution=[];
  for(let i of path){let turns=rand(4);if(!i)turns=1;
   const correct=cells[i];
   for(let t=0;t<turns;t++)cells[i]=rotate(cells[i]);
   let mask=cells[i];while(mask!==correct){solution.push(i);mask=rotate(mask)}
  }
  return {n,cells,solution,par:solution.length+3}
 }
 if(k==='press'){
  const n=3+tier,cells=ramp(n*n).map(()=>true);
  let solution=toss(ramp(n*n),rand).slice(0,2+Math.floor(s/2));
  const flip=i=>cross(n,i).forEach(j=>cells[j]=!cells[j]);
  solution.forEach(flip);if(cells.every(Boolean)){flip(0);solution=[0]}
  return {n,cells,solution,par:solution.length+1}
 }
 if(k==='crane'){
  const n=3+tier,solution=[];
  const move=(n,a,b,c)=>{if(!n)return;move(n-1,a,c,b);solution.push(a,b);move(n-1,c,b,a)};
  move(n,0,2,1);return {n,solution,par:solution.length/2}
 }
 if(k==='scale'){
  const n=6+tier*3,weights=toss(ramp(n*3).map(i=>i+2),rand).slice(0,n),solution=toss(ramp(n),rand).slice(0,2+tier);
  return {weights,solution,target:solution.reduce((v,i)=>v+weights[i],0),par:solution.length}
 }
 if(k==='inspect'){
  const n=4+tier,base=ramp(n*n).map(()=>rand(4)),solution=toss(ramp(n*n),rand).slice(0,2+tier);
  const check=base.map((v,i)=>solution.includes(i)?(v+1+rand(3))%4:v);
  return {n,base,check,solution,par:solution.length}
 }
 if(k==='memory'){
  const n=4+2*tier,tiles=toss([...ramp(n),...ramp(n)],rand);
  return {n,tiles,par:n*2,solution:ramp(n).flatMap(i=>[tiles.indexOf(i),tiles.lastIndexOf(i)])}
 }
 if(k==='signal'){
  const solution=ramp(3+Math.floor(s/2)).map(()=>rand(6));return {solution,par:solution.length}
 }
 if(k==='restore'){
  const words=pieces(context.title),tiles=toss(words,rand);
  if(tiles.join('')===words.join(''))tiles.push(tiles.shift());
  const pool=tiles.slice(),solution=words.map(w=>{const i=pool.indexOf(w);pool[i]=null;return i});
  return {words,tiles,solution,par:words.length}
 }
 if(k==='match'){
  const set=context.pairs,order=toss(ramp(4),rand);
  return {set,order,solution:ramp(4).flatMap(i=>[i,4+order.indexOf(i)]),par:4}
 }
}
function gameState(r,m){
 const {kind:k,log:q}=r,n=m.n,len=q.length;
 if(k==='shop'){
  let left=m.stock,cash=0;
  for(const [day,i] of q.entries()){
   if(day>=m.days||i>3)throw Error('order');
   if(i===3)left+=m.supply;else{left-=m.orders[day][i][0];cash+=m.orders[day][i][1]}
   if(left<0)throw Error('stock')
  }
  return {left,cash,won:cash>=m.target,failed:len>=m.days&&cash<m.target}
 }
 if(k==='robot'){
  const {path,crash}=routePath(n,m.walls,q);
  return {path,crash,won:!crash&&path.at(-1)===n*n-1}
 }
 if(k==='wire'){
  const cells=m.cells.slice();q.forEach(i=>cells[i]=rotate(cells[i]));
  const on=powered(cells,n);return {cells,on,won:on.has(n*n-1)&&!!(cells.at(-1)&2)}
 }
 if(k==='crane'){
  const stacks=[ramp(n).map(i=>n-i),[],[]];
  for(let i=1;i<len;i+=2){
   const a=stacks[q[i-1]],b=stacks[q[i]];
   if(!a?.length||!b||b.at(-1)<a.at(-1))throw Error('crane');
   b.push(a.pop())
  }
  return {stacks,selected:len%2?q.at(-1):-1,won:stacks[2].length===n}
 }
 if(k==='scale'){
  const mass=q.reduce((v,i)=>v+m.weights[i],0);
  return {mass,won:mass===m.target}
 }
 if(k==='signal'||k==='restore')return {won:len===m.solution.length};
 if(k==='inspect')return {won:len===m.solution.length};
 if(k==='press'){
  const cells=m.cells.slice();q.forEach(i=>cross(n,i).forEach(j=>cells[j]=!cells[j]));
  return {cells,won:cells.every(Boolean)}
 }
 if(k==='match'||k==='memory'){
  const found=[],bad=[];
  for(let i=1;i<len;i+=2){
   const a=q[i-1],b=q[i];
   if(k==='match'?(m.order[b-4]===a||m.set[a]?.[1]===m.set[m.order[b-4]]?.[1]||m.set[a]?.[0]===m.set[m.order[b-4]]?.[0]):m.tiles[a]===m.tiles[b])found.push(a,b);
   else if(i===len-1)bad.push(a,b)
  }
  return {found,bad,selected:len%2?q.at(-1):-1,won:found.length===(k==='match'?8:2*n)}
 }
}
function applyPlay(r,m,i){
 const {kind:k,log:q}=r,state=gameState(r,m);
 if(r.reward||state.failed||!natural(i,63))return;
 const bad=msg=>{r.errors++;return msg};
 if(k==='robot'){
  if(i>3||q.length>=48)return '경로를 줄이거나 다시 작성하세요.';
 }else if(k==='shop'){
  if(i>3||i!==3&&m.orders[q.length][i][0]>state.left)return '자재가 부족해요. 하루를 써서 입고하세요.';
 }else if(k==='crane'){
  if(i>=3)return;
  const from=state.selected;
  if(from===i){q.pop();return}
  if(from<0&&!state.stacks[i].length)return '부품이 있는 기둥을 먼저 고르세요.';
  if(from>=0&&state.stacks[i].at(-1)<state.stacks[from].at(-1))return bad('큰 부품은 작은 부품 위에 놓을 수 없어요.');
 }else if(k==='scale'){
  if(i>=m.weights.length)return;
  if(q.includes(i)){q.splice(q.indexOf(i),1);r.steps++;return}
 }else if(k==='match'||k==='memory'){
  if(i>=(k==='match'?8:m.tiles.length)||state.found.includes(i))return;
  if(state.selected===i){q.pop();return}
  if(k==='match'&&((state.selected<0)!==(i<4)))return '왼쪽에서 용어를 고른 뒤 오른쪽 설명을 고르세요.';
 }else if(k==='inspect'){
  if(q.includes(i))return;
  if(!m.solution.includes(i))return bad('두 판에서 같은 위치의 모양을 다시 확인하세요.');
 }else if(k==='signal'){
  if(i!==m.solution[q.length]){r.log=[];return bad('순서가 달라요. 신호를 다시 본 뒤 처음부터 입력하세요.')}
 }else if(k==='restore'){
  if(i>=m.tiles.length||q.includes(i))return;
  if(m.tiles[i]!==m.words[q.length])return bad('앞뒤 문맥을 다시 읽어 보세요. 필요하면 원래 제목을 확인하세요.')
 }else if(!['wire','press'].includes(k)||i>=m.n*m.n)return;
 if(q.length>=96)return '이동 한도에 닿았습니다. 한 수 되돌리거나 이 판을 다시 시작하세요.';
 q.push(i);r.steps++;
 if((k==='memory'||k==='match')&&gameState(r,m).bad.length)r.errors++;
}
function newRun(kind,stage,seed,path){
 return {kind,stage,seed,path,steps:0,errors:0,log:[],started:!['restore','match'].includes(kind),reward:0,stars:0,seen:0}
}
function awardGame(p,r,m,lesson){
 if(r.reward||!gameState(r,m).won)return false;
 const k=r.kind,score=personal(p),role=p.active%4,key=k+r.stage;
 const spent=Math.ceil(r.steps/(['crane','memory','match'].includes(k)?2:1));
 const grace=(role===3?score:0)+(hasMix(p,2)?2:0),full=spent<=m.par+grace&&r.errors<=grace;
 r.stars=full?3:r.errors<4+grace?2:1;
 const previous=p.stars[key]||0;
 if(!lesson)p.stars[key]=Math.max(previous,r.stars);
 let flag=0,storyBonus=false;
 if(lesson){
  const {id,sid}=lesson;
  flag=p.proof[sid]||0;
  p.proof[sid]=flag|(k==='restore'?1:2);
  if(!p.done.includes(id)&&p.proof[sid]===3){
   p.done.push(id);storyBonus=true
  }
 }
 const repeat=lesson?(flag&(k==='restore'?1:2))>0:previous>0;
 r.reward=(repeat?2:4+r.stars)+(role===0?score:0)+(storyBonus?8:0)+(hasMix(p,0)?2:0);
 r.promoted=storyBonus;r.pet=p.active;r.xp=5+r.stars*2+(role===1?3*score:0);
 r.before=score;p.metal+=r.reward;p.wins++;p.xp+=r.xp;gainCompanion(p,r.xp+(role===2?4*score:0));
 r.after=personal(p);return true
}
function buyFriend(p,i){
 if(!natural(i,11))return false;
 if(p.xpPet[i]===-1){
  if(p.metal<heroPrice(i))return false;
  p.metal-=heroPrice(i);p.xpPet[i]=0
 }
 p.hybrid=-1;p.active=i;return true
}
