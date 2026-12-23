'use strict';
// 시운전 때의 주소, 포트, 수치로 후속 문제를 다시 만든다. 오답 복습과 채점에도 같은 회차를 사용한다.
function bwFollow(pack,r,i){
 // 선택 실습을 해도 이 장의 난이도별 문제를 공통 실습 문항으로 교체하지 않는다.
 if(r.lessonDeck===1&&!r.bench.required)return null;
 const p=bwPuzzle(pack,{...r,bench:{...r.bench,at:i-1}});
 const rand=rnd(intSeed([r.seed,i,'report'].join('/')));
 function question(prompt,cond,choices,answer,ex,table){
  const order=toss(ramp(choices.length),rand);
  return {prompt,cond:'실습 기록 · '+p.name+'\n'+cond,choices,answer,ex,table,order}
 }
 const lesson=r.caseVersion===1?benchCases[r.sid]?.[i-1]:null;
 const variant=lesson?.variant;
 if(lesson){
  const item=lesson[r.tier];
  if(item){
   const [prompt,cond,choices,ex,table]=item;
   return question(prompt,'새 사례 · '+cond,choices,0,ex,table)
  }
 }
 if(p.station)return stQuestion(p,rand,question);
 if(p.studio)return dlFollow(p,rand,question);
 if(p.kind==='wire'){
  const n=variant??rand(p.plan.length),entry=p.plan[n],other=(n+1+rand(p.plan.length-1))%p.plan.length,wrong=p.plan[other];
  const choices=p.plan.map(([id,label])=>id+' · '+label);
  return question('두 선의 끝이 서로 뒤바뀌었다면 함께 잘못 연결된 신호는?',
   entry[0]+'만 눌렀는데 '+wrong[2]+'만 켜집니다. 아래는 복구 전후를 비교할 기준 접속표입니다.',choices,other,
   wrong[2]+'는 '+wrong[0]+'의 주소입니다. '+entry[0]+'과 '+wrong[0]+'의 도착점을 서로 바꿔야 합니다.',
   {head:['기호','신호','정상 주소'],rows:p.plan})
 }
 if(p.kind==='plc'){
  const stop=p.goal[1],lost=p.goal[2],trip=rand(2);
  const active=[1,1-stop,1-lost],hold=[0,1-stop,1-lost];
  const restart=rand(2),readings=[active,hold,trip?[0,stop,1-lost]:[0,1-stop,lost],restart?active:hold];
  const choices=['1 → 1 → 0 → 0','1 → 0 → 0 → 0','1 → 1 → 0 → 1','1 → 1 → 1 → 1'];
  const answer=choices.indexOf(bwOutputs({...p,test:readings},p.goal).join(' → '));
  return question('처음 Y0이 꺼져 있었다면 스캔별 운전 출력은?',
   '기동 신호는 '+p.labels[0]+' = 1입니다. '+p.labels[1]+' = '+stop+'이면 정지하고 '+p.labels[2]+' = '+lost+'이면 소재가 없습니다. 복구한 자기 유지 회로의 입력을 순서대로 읽으세요.',
   choices,answer,'두 번째는 기동을 놓아도 유지됩니다. 세 번째에 '+(trip?'정지 요청이 들어와':'소재가 빠져')+' 출력이 꺼집니다. 네 번째는 '+(restart?'기동 신호가 다시 들어와 운전을 시작합니다.':'조건만 복구되고 기동 신호가 없어 정지 상태입니다.'),
   {head:['순서',...p.labels],rows:readings.map((v,j)=>[j+1,...v])})
 }
 if(p.kind==='air'){
  const back=rand(2),port=back?p.d:p.a,side=back?'로드 쪽':'실린더 뒤쪽';
  const choices=['2번 → 실린더 뒤쪽','4번 → 실린더 뒤쪽','2번 → 로드 쪽','4번 → 로드 쪽'];
  return question('밸브가 '+(back?'복귀':'전진')+' 위치일 때 공급 압력이 전달되는 경로는?',
   '공급구는 1번입니다. 이 모형의 전진 위치에서 1번은 '+p.a+'번과, 복귀 위치에서는 '+p.d+'번과 연결됩니다. 두 배기구는 열려 있습니다.',
   choices,choices.indexOf(port+'번 → '+side),port+'번에서 '+side+'으로 공기가 들어갑니다. 반대쪽은 배기됩니다.')
 }
 if(p.kind==='timer'){
  const time=p.fields[0][1][p.goal[0]],cnt=p.fields[1][1][p.goal[1]];
  const values=[[time-1,cnt+1],[time+1,cnt-1],[time,cnt],[time-1,cnt-1]];
  return question('배출 표시등이 켜지는 기록은?',
   '한 눈금은 0.1초입니다. 시간 설정 '+time+'눈금과 계수 설정 '+cnt+'개를 모두 만족해야 합니다.',
   values.map(([t,n])=>(t/10).toFixed(1)+'초 · '+n+'개'),2,'설정값과 같은 순간도 조건을 만족합니다. 한쪽의 초과분으로 다른 쪽의 부족분을 채울 수 없습니다.')
 }
 if(p.kind==='steps'){
  const j=rand(3),op=p.order[j],choices=p.fields[j][1];
  return question((j+2)+'단계로 넘어갈 때 새로 확인해야 하는 신호는?',
   '모의 순서 '+p.order.join(' → ')+'\n두 축은 후진 끝에서 시작합니다. a와 b는 각각 A축과 B축이고, 1은 전진 끝, 0은 후진 끝입니다.',
   choices,p.goal[j],(j+1)+'단계 '+op+'의 완료 센서는 '+choices[p.goal[j]]+'입니다. 이미 켜져 있는 다른 축 신호를 쓰면 순서를 건너뛸 수 있습니다.')
 }
 if(p.kind==='gate'){
  const output=bwOutputs(p,p.goal),mask=rand(2)?2:1;
  const expected=output.map((_,n)=>1-output[n^mask]);
  const choices=[0,1,4,15].map(bits=>expected.map((v,j)=>v^((bits>>j)&1)).join(' → '));
  return question('두 반전기를 추가한 뒤, 표의 첫 행부터 새 출력을 순서대로 고르면?',
   '입력 '+(mask===2?'A':'B')+'에 반전기 하나를 추가하고 출력 Y에도 반전기 하나를 추가합니다. 나머지 배선은 그대로입니다.',
   choices,0,'먼저 '+(mask===2?'A':'B')+'만 반대인 행의 기존 출력을 찾고 그 값을 뒤집습니다. 새 출력은 '+choices[0]+'입니다.',
   {head:['A','B','현재 Y'],rows:p.test.map((v,j)=>[...v,output[j]])})
 }
 if(p.kind==='line'){
  const taken=rand(2),names=['바깥 윤곽','가려진 모서리','회전 중심','치수선'],letters=['A','B','C','D'];
  return question('두 선이 한 위치에서 완전히 겹치면 어느 구간의 선종을 남길까요?',
   names[taken]+'와 회전 중심을 표시하는 선이 겹칩니다. 복원한 도면의 구간 기호로 답하세요.',
   letters,p.goal.indexOf(taken),names[taken]+'를 표시하는 '+p.fields[0][1][taken]+'이 중심선보다 우선합니다.',
   {head:['구간','선종'],rows:p.goal.map((n,j)=>[letters[j],p.fields[0][1][n]])})
 }
 if(p.kind==='path'){
  const [x,y]=bwCoordinates(p.goal)[2],choices=p.fields[0][1],answer=x===1?2:x===-1?0:y===1?3:1;
  return question('마지막 지점에서 원점으로 바로 돌아오는 증분 명령은?', 'C에 도착한 현재 위치는 ('+x+', '+y+')입니다. 한 칸은 1단위입니다.',
   choices,answer,'목표 좌표 (0, 0)에서 현재 좌표를 빼면 ('+(-x)+', '+(-y)+')이 됩니다.')
 }
 if(p.lots){
  const [a,b]=p.lots,total=a.release+b.release,qty=a.qty+b.qty,bad=(a.qty*a.bad+b.qty*b.bad)/100;
  const vals=[total,total-1,qty,qty+bad];
  return question('두 로트의 출하 가능 수를 합치면?', '재검 합격품은 불량 수에서 제외하고 보관 시료는 출하하지 않습니다. 단위는 개입니다.',vals.map(n=>n+'개'),0,
   '각 로트는 검사 수량 − 최초 불량 수 + 재검 합격 − 보관 시료로 계산합니다. '+a.release+' + '+b.release+' = '+total+'개입니다.',
   {head:['검사','최초 불량률','재검 합격','보관'],rows:[a,b].map(x=>[x.qty,x.bad+'%',x.repair,x.retained])})
 }
 if(p.kind==='desk'){
  const [x,y,u,v]=toss(ramp(4),rand),pair=(j,k)=>[j+1,k+1].sort().join('번 · ')+'번';
  const rows=p.left.map((title,j)=>[j+1,title,p.right[p.goal[j===x?y:j===y?x:j]]]);
  return question('인계표에서 처리 칸이 서로 바뀐 두 행은?',p.brief+' 각 행의 기록을 확인하고 두 칸만 맞바꾸세요.',
   [pair(x,y),pair(x,u),pair(y,v),pair(u,v)],0,
   [x,y].map(j=>p.left[j]+' → '+p.right[p.goal[j]]).join(' / '),{head:['행','기록','인계된 처리 칸'],rows})
 }
 if(p.kind==='memo'){
  const s=machineOptions(bwMachine(pack.e)),cases=s.rows.filter(row=>row[0]!==p.brief);
  const [story,x,y,reason]=cases[rand(cases.length)],otherX=(x+1+rand(s.xs.length-1))%s.xs.length,otherY=(y+1+rand(s.ys.length-1))%s.ys.length;
  const choices=[[x,y],[x,otherY],[otherX,y],[otherX,otherY]].map(([a,b])=>s.xs[a]+' · '+s.ys[b]);
  return question('다음 기록에 맞는 두 항목을 순서대로 고르면?',s.rule+'\n'+story+'\n검토 순서  '+s.labelX+' → '+s.labelY,choices,0,reason)
 }
 if(p.kind==='tune'){
  // 원래 설정이 같아도 이웃 장은 서로 다른 계기, 조절 항목, 변경 폭을 사용한다.
  const s=p.s,at=p.goal.slice();
  const axis=variant==null?rand(2):variant%2;
  const change=variant==null?rand(2):Math.floor(variant/2)%2;
  const delta=variant==null?rand(3):Math.floor(variant/4);
  at[change]=(at[change]+1+delta)%4;
  const cell=s.cells[at[0]*4+at[1]],v=reading(cell.val[axis]);
  const alt=toss([...new Set(s.cells.map(x=>reading(x.val[axis])))].filter(x=>x!==v),rand).slice(0,3);
  if(alt.length<2)return null;
  const note=p.fields.map(([key,list],j)=>key+' '+list[p.goal[j]]).join(' · ');
  return question('설정을 한 곳 바꾼 뒤 '+[s.a,s.b][axis]+' 값은?',
   s.rule+'\n복구 당시 '+note+'\n'+p.fields[change][0]+'만 '+p.fields[change][1][at[change]]+'로 바꿉니다. 최종 수치는 소수 셋째 자리까지 반올림하세요.',
   [v,...alt],0,s.labelX+' '+cell.x+' 및 '+s.labelY+' '+cell.y+' 조건에서 '+s.a+' '+reading(cell.val[0])+', '+s.b+' '+reading(cell.val[1])+'입니다.')
 }
 return null
}
