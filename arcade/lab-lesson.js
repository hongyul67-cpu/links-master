'use strict';
// 제도에서 도면의 선을 읽는 장은 배치 계산 대신 빈 선 두 곳을 복구한다.
const lineLessons=pack=>pack.e.scope==='drafting'&&/외형선|숨은선|중심선|선 읽기|선의 종류|선 판독|겹친 선|보이는 모서리|보이지 않는 구멍|파선|실선|일점쇄선/.test(pack.title+' '+pack.name+' '+pack.e.name);
const lessonMachine=pack=>lineLessons(pack)?'line-board':pack.e.scope;
const lineChoices=['굵은 실선','가는 파선','가는 1점 쇄선','가는 실선'];
const lineRoles=['정면에서 직접 보이는 판의 밑면 모서리','판 내부의 원통 구멍 왼쪽 벽','원통 구멍의 축','전체 폭을 표시하는 치수선'];
labMachines['line-board']=memoLab('선 복구 작업대','수직으로 관통하는 원형 구멍이 있는 판을 정면에서 본다. 위쪽 화살표는 전체 폭, 윗면의 원은 평면도에만 나타난다.',[], 'A에 넣을 선','B에 넣을 선',lineChoices,lineChoices);
function lineTrial(seed,tier){
 const s=machineOptions('line-board'),[a,b]=toss(ramp(4),rnd((Math.imul(seed,2654435761)^9571)>>>0));
 const answer=a*4+b;
 const describe=n=>lineRoles[n]+' → '+lineChoices[n];
 const reason=n=>['외형선은 굵게 이어 그립니다.','구멍의 벽은 재료에 가려져 보이지 않아요.','위치와 대칭을 나타내는 중심선입니다.','치수선은 외형과 구별되도록 가늘게 그립니다.'][n];
 const extra=tier==='h1'?'\nA는 '+lineRoles[a]+', B는 '+lineRoles[b]+'입니다.':'';
 return {prompt:'정면도의 A와 B에 각각 어떤 선을 그려야 할까요?',cond:s.rule+extra,choices:s.cells.map(c=>c.label),answer,ex:'A　'+describe(a)+'. '+reason(a)+' B　'+describe(b)+'. '+reason(b),source:s.name+' · 도면 판독',station:'line-board',fixed:true,order:ramp(16),case:true,plan:{a,b}}
}
function labSchedule(pack,r,i){
 const k=pack.e.scope,tier=pack.tier,len=r.count,last=len-1;
 const seed=intSeed([r.seed,pack.e.sid,r.stage,'unit'].join('/')),draw=rnd(seed);
 const {bank,data,trade}=pack.school;
 const idx=tier==='h3'?0:1;
 if(i===idx)return lineLessons(pack)?lineTrial(seed,tier):machineTrial(k,seed,tier);
 if(i===(idx?0:1))return {...lessonCase(pack,seed,tier),source:pack.name+' · '+pack.title};
 if(i===last&&lineLessons(pack)){
  const tests=[
   ['구멍 벽의 투상과 실제 바깥 모서리가 같은 위치에 겹쳤다. 이 구간의 최종 표현은?','굵은 실선','외형선과 숨은선이 겹치면 외형선을 우선한다.'],
   ['구멍의 중심선과 다른 홈의 숨은선이 같은 구간에서 겹쳤다. 어떤 선으로 표시할까?','가는 파선','숨은선이 중심선보다 우선하며 겹치지 않는 구간은 중심선을 이어 그린다.'],
   ['원통의 축을 표시하던 선이 깎인 단면의 경계처럼 보인다. 원통의 축 자체는 어떤 선으로 구별할까?','가는 1점 쇄선','축의 위치는 중심선으로 표시한다.'],
   ['판 전체 폭의 치수선이 외형선처럼 굵게 출력됐다. 판의 윤곽과 혼동을 줄이려면 치수선을 무엇으로 바꿀까?','가는 실선','치수선은 가는 실선으로 그린다.']
  ];
  const [prompt,answer,ex]=tests[draw(4)];
  return {prompt,choices:lineChoices,answer:lineChoices.indexOf(answer),ex,source:'제도 · 출력 도면 검토'}
 }
 if(i===last&&tier!=='h1'&&draw(3)!==0){
  const list=machinePapers(k).filter(q=>!q.cond.includes(machineTrial(k,seed,tier).cond.split('\n').at(-1))||!machineOptions(k).memo);
  if(list.length)return {...list[draw(list.length)],source:machineName(k)+' · 조건 변경'}
 }
 if(i===last&&trade.length&&tier==='h3')return {...trade[0],source:saveTitle(k)+' · 자격 연습'};
 if(i===last&&tier==='h1')return {...data[0],source:saveTitle(k)+' · 자료 판독'};
 if(i!==last){
  if(tier==='h3'||bank.length<2)return labRecords(pack,seed);
  return {...bank[1+draw(bank.length-1)],source:pack.name+' · 관련 단원'}
 }
 const from=bank.length>1&&len===3&&draw(2)===0?bank.slice(1):data.slice(1);
 return {...from[draw(from.length)],source:saveTitle(k)+' · 현장 적용'}
}
// 같은 장의 실제 학습어 두 개와 작업 기록을 비교한다. 불일치가 없거나 한 곳 또는 두 곳일 수 있다.
function labRecords(pack,seed){
 const mix=rnd(seed^0x2d647),p=toss(pack.pairs,mix),pattern=mix(4);
 const x=pattern&1?2:0,y=pattern&2?0:1;
 const choices=['두 행 모두 적절','가만 수정','나만 수정','두 행 모두 수정'];
 return {prompt:'검토표에서 개념과 근거가 맞지 않아 고칠 행을 모두 고르면?',cond:pack.title,
 table:{head:['행','개념','작업 기록'],rows:[['가',p[0][0],p[x][1]],['나',p[1][0],p[y][1]]]},fixed:true,answer:pattern,choices,ex:p[0].join(' → ')+' / '+p[1].join(' → '),source:pack.name+' · 인수 검사'}
}
function machineReward(p,pack,r){
 if(!r.lab||!pack.school||!r.prize)return;
 const i=pack.tier==='h3'?0:1,q=retroQ(pack,r,i);if(!q.station)return;
 const v=p.labMarks??={done:0,good:0,skills:0,perfect:0};
 v.done++;
 if(gameRight(q,r.answers[i])){
  v.good++;
  const bit=1<<(r.stage-1);
  if(!(v.skills&bit)){v.skills|=bit;r.metal+=5}
 }
 if(r.answers.every((x,j)=>gameRight(retroQ(pack,r,j),x))){
  v.perfect++;r.prize+=4
 }
}
function validMachineRecord(v){
 return v==null||typeof v==='object'&&natural(v.done)&&natural(v.good,v.done)&&natural(v.skills,31)&&natural(v.perfect,v.good)
}
function machineAward(k,p){
 const v=p.labMarks;if(!v||!hasMachine(k))return '';
 const stars=ramp(5).filter(i=>v.skills&1<<i).length;
 const title=stars===5?'실습 마스터':stars>=3?'공정 검증원':stars?'장치 운용원':'실습 입문';
 return `<div class="labTrophy"><strong>${esc(machineName(k))} · ${title}</strong> <span aria-label="실습 단계 ${stars}개 획득">${ramp(5).map(i=>v.skills&1<<i?'◆':'◇').join(' ')}</span><progress max="5" value="${stars}"></progress><p>실습 첫 답 성공 ${v.good}/${v.done} · 전체 정답 완주 ${v.perfect}회</p><small>완주할 때 실습을 맞힌 조작 단계마다 첫 부품 5개를 얻어요. 모두 맞히면 추가 경험치 4를 얻어요.</small></div>`
}
function labTaskLine(k,sid){
 const v=examTracks[k],e=so.pack?.e;
 const url=e&&!e.pack?e.row[1]:v?'/'+v.url:'';
 return `<div class="row">${url?outLink(e?.pack?'관련 시험 자료':'이 장 수업으로',url):''}${tag('다른 단원',k+'/field')}${tag('같은 장 게임 선택',k+'/field/'+sid+'/select')}</div>`
}
