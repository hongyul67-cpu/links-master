'use strict';
// 실습 회차의 고정 시드로 장치와 부하를 다시 구성한다. 계정에는 조작한 번호만 남긴다.
function bwMake(kind,e,tier,seed,rand,pins=null){
 if(Object.hasOwn(stNames,kind))return stModel(kind,e,tier,rand);
 if(Object.hasOwn(dlKinds,kind))return dlMake(kind,e,tier,rand);
 const hard=tier==='h3',easy=tier==='h1',perm=n=>toss(ramp(n),rand);
 const pair=(parts,targets,count,options={})=>{
  const ids=perm(parts.length).slice(0,count),order=toss(ids,rand);
  if(order.every((v,i)=>v===ids[i]))order.push(order.shift());
  return {...options,ids,left:ids.map(n=>parts[n]),right:order.map(n=>targets[n]),goal:ids.map(n=>order.indexOf(n)),start:ids.map(()=>-1)}
 };
 if(kind==='wire'){
  const points=hard?5:easy?3:4;
  const inputs=[['S1','기동 버튼'],['S2','정지 요청'],['B1','소재 감지'],['B2','전진 확인'],['B3','후진 확인']];
  const addr=perm(points).map(i=>'X0'+i);
  const p=pair(inputs.slice(0,points).map(t=>t[0]+' · '+t[1]),addr,points);
  p.start[0]=p.goal[1];p.start[1]=p.goal[0];if(!easy)p.start[2]=p.goal[2];
  return {...p,kind,name:'신호선 복구',brief:'뒤바뀐 입력선과 빠진 선을 고치세요. 각 센서를 하나씩 작동시켜 입력 주소를 대조합니다.',
   plan:inputs.slice(0,points).map(([a,b],i)=>[a,b,addr[i]]),tip:'왼쪽 신호를 누르고 오른쪽 주소를 누르세요. 사용 중인 주소를 고르면 두 선의 끝이 바뀝니다.',
   explain:'각 버튼과 센서는 지정한 입력 한 곳에만 도착해야 합니다. 접속표와 개별 입력 시험을 함께 확인했습니다.'}
 }
 if(kind==='air'){
  const aSide=hard&&rand(2)===1,outs=['1 · 공급구','2 · 작업구','4 · 작업구'];
  const p=pair(['공급원','실린더 뒤쪽','로드 쪽'],[outs[0],outs[aSide?2:1],outs[aSide?1:2]],3);
  const a=aSide?4:2,d=aSide?2:4;
  return {...p,kind,name:'복동 실린더 · 5포트 2위치 밸브',brief:'전진할 때 피스톤 뒤쪽에 공기가 들어가고 복귀할 때는 로드 쪽에 들어가도록 세 호스를 연결하세요.',
   a,d,plan:[['전진','1 → '+a,'반대쪽 배기'],['복귀','1 → '+d,'반대쪽 배기']],
   tip:'왼쪽 호스를 누르고 오른쪽 포트를 고르세요. 가상 밸브의 배기구 3·5는 연결되어 있습니다.',
   explain:'전진은 '+a+'번에서 실린더 뒤쪽으로, 복귀는 '+d+'번에서 로드 쪽으로 공기가 흐릅니다. 반대쪽 공기가 빠져야 움직입니다.'}
 }
 if(kind==='plc'){
  const inv=hard&&!pins?rand(2):1,flags=[0,inv,hard&&!pins?1:0,1],labels=pins||['X0','X1','X2'];
  const start=flags.slice();for(const i of perm(4).slice(0,easy?1:hard?3:2))start[i]=1-start[i];
  const stop=inv?'정지 요청':'운전 허가',empty=flags[2]?'소재 없음':'소재 있음';
  const test=[[0,inv?0:1,1-flags[2]],[1,1-inv,1-flags[2]],[0,1-inv,1-flags[2]],[0,inv,1-flags[2]],[1,1-inv,flags[2]],[1,1-inv,1-flags[2]],[0,1-inv,flags[2]],[0,1-inv,1-flags[2]]];
  return {kind,labels,name:'자기 유지 회로 수리',brief:(pins?'배선 실습과 같은 입력 주소를 씁니다. ':'')+'소재가 있고 정지 요청이 없을 때만 기동합니다. 기동을 놓아도 운전을 유지하고 정지·소재 이탈 시 꺼져야 합니다.'+(inv?'':' X1은 운전 허가가 있을 때 1입니다.'),
   fields:[labels[0]+' 기동',labels[1]+' '+stop,labels[2]+' '+empty,'Y0 자기 유지'].map((name,i)=>[name,i===3?['분기 끊김','분기 연결']:['a접점','b접점']]),goal:flags,start,test,
   tip:'아래 설정을 눌러 접점을 바꾸세요. a접점은 입력 1, b접점은 입력 0에서 통합니다. 아래 분기는 직전 Y0을 읽습니다.',
   explain:'기동과 직전 출력은 병렬입니다. 두 허가 조건은 직렬이므로 하나라도 만족하지 않으면 자기 유지가 풀립니다.'}
 }
 if(kind==='timer'){
  const opts=[[8,12,16,20],[2,3,4,5],['또는','그리고']],goal=[rand(4),rand(4),1];
  const target=opts[0][goal[0]],cnt=opts[1][goal[1]];
  return {kind,name:'지연 출력과 계수 조건 수정',brief:'가동 신호가 '+(target/10).toFixed(1)+'초 이상 유지되고 부품이 '+cnt+'개 이상일 때만 배출 표시등을 켜세요. 타이머는 한 눈금이 0.1초입니다.',
   fields:['시간 설정값','계수 설정값','출력 논리'].map((v,i)=>[v,opts[i]]),goal,start:[(goal[0]+1)%4,(goal[1]+3)%4,0],
   test:[[target-1,cnt],[target,cnt-1],[target,cnt],[target+1,cnt+1]],
   tip:'두 입력 중 하나만 충족한 경우부터 비교하세요. 표시값은 가동한 시간과 감지된 개수입니다.',
   explain:'설정 시간과 누적 개수를 모두 만족한 때에만 표시등이 켜집니다. 경계 바로 전과 경계에서의 출력을 구별하세요.'}
 }
 if(kind==='gate'){
  const goal=[rand(3),rand(2),rand(2)],start=[(goal[0]+1)%3,1-goal[1],goal[2]];
  return {kind,name:'논리 회로 편집',brief:'네 입력 조합에서 관측 출력이 요구 출력과 같도록 논리 게이트와 신호 반전을 편집하세요.',
   fields:[['논리 게이트',['AND','OR','XOR']],['입력 A',['원신호','반전']],['출력 Y',['원신호','반전']]],goal,start,test:[[0,0],[0,1],[1,0],[1,1]],
   tip:'AND는 모두 1, OR는 하나 이상 1, XOR는 두 입력이 다를 때 1입니다. 반전하면 0과 1이 바뀝니다.',
   explain:'네 가지 입력을 전부 검증했습니다. 같은 진리표를 만드는 다른 회로도 정상입니다.'}
 }
 if(kind==='line'){
  const ids=perm(4),goal=ids.map(x=>x),start=goal.map(x=>(x+1+rand(3))%4);
  return {kind,name:'축 부품 도면 선 복원',brief:'부품의 바깥 윤곽, 내부 구멍의 가려진 모서리, 회전 중심, 길이 치수선의 선종을 각각 복원하세요.',
   fields:ids.map((x,i)=>['ABCD'[i]+' 구간',['굵은 실선','가는 파선','가는 1점 쇄선','가는 실선']]),goal,start,
   tip:'그림의 문자와 조절 칸을 맞추세요. 화살표와 치수 보조선, 회전축의 위치를 먼저 찾으세요.',
   explain:'바깥 윤곽은 굵은 실선, 숨은 모서리는 가는 파선, 중심은 가는 1점 쇄선, 치수선은 가는 실선입니다.'}
 }
 if(kind==='path'){
  const axes=['X +1','Y +1','X −1','Y −1'],d=rand(4),goal=[d,(d+(rand(2)?1:3))%4,(d+2)%4];
  const drone=e.scope==='drones';
  return {kind,name:drone?'모의 비행 경로 수정':'증분 좌표 복구',brief:'원점에서 A, B, C를 차례로 통과하세요. 각 이동은 직전 위치 기준이며 한 칸은 1단위입니다.',
   fields:['A로 이동','B로 이동','C로 이동'].map(x=>[x,axes]),goal,start:goal.map(i=>(i+1)%4),
   tip:'오른쪽은 +X, 위는 +Y입니다. 목표와 달라진 첫 위치부터 고쳐 보세요.',
   explain:'각 지점의 좌표에서 바로 전 지점의 좌표를 빼면 이동 명령이 됩니다.'}
 }
 if(kind==='desk')return bwDispatch(e.scope,rand,tier);
 if(kind==='audit')return bwDispatch('audit',rand);
 if(kind==='steps'){
  const x=rand(2)?'A':'B',y=x==='A'?'B':'A',stack=hard||!!rand(2);
  const order=[x+'+',y+'+',...(stack?[y+'−',x+'−']:[x+'−',y+'−'])];
  const signals=perm(4).map(i=>['a0','a1','b0','b1'][i]),codes=order.map(op=>op[0].toLowerCase()+(op[1]==='+'?1:0));
  const goal=codes.map(v=>signals.indexOf(v)),start=goal.slice();
  if(easy)[start[0],start[1]]=[start[1],start[0]];
  else for(let i=0;i<4;i++)start[i]=(start[i]+1+rand(3))%4;
  return {kind,name:'전환 센서로 스텝 제어 복원',brief:'A와 B는 모두 후진 끝에서 출발합니다. '+order.join(' → ')+' 순서대로 움직이도록, 각 동작을 마친 직후의 완료 센서를 지정하세요.',
   tip:'＋는 전진, −는 후진입니다. a는 A축, b는 B축이며 0은 후진 끝, 1은 전진 끝입니다. 이미 켜진 다른 축의 신호는 완료 근거가 아닙니다.',
   order,fields:order.map((op,i)=>[(i+1)+'단계  '+op,signals]),goal,start,
   explain:'출력 명령과 해당 축의 도착 신호는 다릅니다. 매 단계에서 움직인 축의 완료 신호를 확인해야 다음 명령으로 넘어갑니다.'}
 }
 const k=bwMachine(e),s=machineOptions(k);
 if(!s)throw Error('실습대 미지정 '+k);
 if(s.memo){
  const [story,i,j,reason]=s.rows[rand(s.rows.length)];
  return {kind:'memo',name:s.name,brief:story,tip:s.rule,fields:[[s.labelX,s.xs],[s.labelY,s.ys]],goal:[i,j],start:[-1,-1],explain:reason}
 }
 const q=machineTrial(k,seed,tier),cell=s.cells[q.answer],goal=[cell.i,cell.j],start=[(cell.i+1+rand(3))%4,(cell.j+1+rand(3))%4];
 return {kind:'tune',s,q,name:s.name,brief:q.prompt,tip:s.rule,fields:[[s.labelX,s.xs],[s.labelY,s.ys]],goal,start,explain:q.ex}
}
function bwOutputs(p,v){
 const out=[];let y=0;
 for(const [a,b,c] of p.test){
  if(p.kind==='plc')y=Number(((a^v[0])||(v[3]&&y))&&(b^v[1])&&(c^v[2]));
  if(p.kind==='timer'){
   const t=a>=p.fields[0][1][v[0]],n=b>=p.fields[1][1][v[1]];
   y=Number(v[2]?t&&n:t||n)
  }
  if(p.kind==='gate'){
   const x=a^v[1];y=[x&b,x|b,x^b][v[0]]^v[2]
  }
  out.push(y)
 }
 return out
}
function bwCoordinates(v){
 let x=0,y=0;
 return v.map(d=>[x+=[1,0,-1,0][d],y+=[0,1,0,-1][d]])
}
// 한정된 인력·시간·검사 자료를 근거로 실무 안건을 배정한다.
const bwJobs={
 'audit':['안전 점검표 대조','모의 실습장의 점검 기록을 읽고 지적 사항이 빠진 보고서 칸을 채우세요.',[
 ['통로에 자재 적치','이동 경로 장애물'],['점검표의 확인자 누락','담당자 기록 미비'],['회전부 덮개 파손','방호 장치 이상'],['바닥의 유출 흔적','미끄러짐 위험']]],

 'ncs-comm':['생산일보 교정','이상 보고를 읽고 누락된 근거를 각각 배정하세요.',[
 ['“불량이 많이 늘었다”','비교 기간과 비율'],['“검사를 마쳤다”','검사 항목과 결과'],['“곧 조치한다”','담당자와 완료 기한'],['“센서 탓이다”','원인을 입증할 시험']]],
 'ncs-math':['로트별 양품 집계','검사 수량에서 불량품 수를 제외한 양품 수를 출하표에 연결하세요.',[
 ['400개 · 불량률 2%','392개'],['450개 · 불량률 4%','432개'],['360개 · 불량률 5%','342개'],['500개 · 불량률 3%','485개']]],
 'ncs-problem':['공정 정지 원인 분리','관찰한 이상마다 원인을 좁힐 수 있는 비교 기록을 하나씩 배정하세요.',[
 ['기록 시각만 어긋남','장치별 기준 시각'],['특정 자재 묶음만 불량','같은 설비의 다른 로트'],['교체한 부품만 치수 불일치','부품 번호와 도면 개정판'],['수집 자료만 행 중복','전송 번호와 재전송 내역']]],
 'ncs-resource':['공정 작업 배치','한 사람에게 한 작업만 맡기세요. 아래 네 사람이 가능한 시간에 작업 전체가 끝나야 합니다.',[
 ['조립 09:00–10:30','민 · 09:00–10:30'],['검사 10:10–11:20','현 · 10:00–11:30'],['포장 10:30–12:00','진 · 10:30–12:00'],['입고 09:30–10:00','서 · 09:20–10:10']]],
 'ncs-self':['훈련 계획 수립','자기 평가에서 드러난 약점을 확인할 수 있는 다음 훈련 지표를 배정하세요.',[
 ['계산 단위가 자주 바뀜','단위 환산 오류율'],['조립 순서를 잊음','누락 단계 수'],['작업 지시 전달이 모호함','재확인 요청 건수'],['시간 안에 검사를 못 끝냄','검사 1건당 평균 시간']]],
 'ncs-relation':['팀 조정 보드','갈등 사례마다 직접적인 조정 수단을 배정하세요.',[
 ['서로 다른 검사 기준 사용','공통 판정표 합의'],['재작업 담당이 두 명 중복','역할과 책임 재배정'],['개선 회의에서 한 명만 발언','순환 발언 기회'],['작업자와 검사자가 서로 비난','사람과 관찰 사실 분리']]],
 'ncs-info':['생산 데이터 정제','각 오류에 맞는 정제 규칙을 연결하세요. 원본은 따로 남겨 둡니다.',[
 ['길이가 mm와 cm로 섞임','단위 변환'],['동일한 전표가 두 번 집계','고유 번호로 중복 검토'],['검사 날짜 빈칸','원자료에서 결측 보완'],['010번을 숫자 10으로 불러옴','코드 열을 문자 형식으로 지정']]],
 'ncs-tech':['검사 도구 선정','검사 목적만 보고 알맞은 계측 수단을 하나씩 배정하세요.',[
 ['회전체 1분당 회전수','회전계'],['한 바퀴의 축 흔들림','다이얼 게이지'],['주변 공기의 상대 습도','습도계'],['모형 부품의 질량','전자저울']]],
 'ncs-org':['업무 의뢰 배분','이 공장은 구매·품질·생산계획·출하 담당을 나눕니다. 안건을 해당 담당에게 보내세요.',[
 ['협력사 단가 재견적','구매'],['검사표 합격 기준 개정','품질'],['다음 주 생산 순서 조정','생산계획'],['납품 차량 배차','출하']]],
 'ncs-ethic':['업무 기록 감사','부적절한 업무 기록을 바로잡을 조치를 배정하세요.',[
 ['동료 작업을 단독 실적으로 기록','기여자와 역할 정정'],['측정하지 않은 값을 평균으로 기입','미측정 표시 후 다시 측정'],['검사 사진에 개인 연락처 노출','공유본의 개인정보 가림'],['단가 비교표에서 친족 업체 심사','이해관계 공개와 심사 회피']]]
};
function bwDispatch(k,rand,tier){
 let [name,brief,items]=bwJobs[k],lots=null;
 if(k==='ncs-math'){
  const h=tier==='h3',basic=tier==='h1';
  lots=ramp(4).map(i=>{
   const qty=100*(3+2*i+rand(2)),bad=2+rand(6),repair=basic?0:1+rand(5),retained=h?2+rand(7):0;
   const release=qty-qty*bad/100+repair-retained;
   return {qty,bad,repair,retained,release}
  });
  brief='로트별 출하 가능 수를 연결하세요. '+(basic?'불량품은 모두 제외합니다.':'불량 중 재검 합격품은 다시 포함합니다.'+(h?' 보관 시료는 합격품에서 따로 빼세요.':''));
  items=lots.map(({qty,bad,repair,retained,release})=>[qty+'개 · 불량 '+bad+'%'+(basic?'':' · 재검 합격 '+repair+'개')+(h?' · 보관 '+retained+'개':''),release+'개'])
 }
 const left=toss(ramp(items.length),rand),right=toss(ramp(items.length),rand);
 if(left.every((i,j)=>i===right[j]))right.push(right.shift());
 return {kind:'desk',name,brief,lots,left:left.map(i=>items[i][0]),right:right.map(i=>items[i][1]),start:items.map(()=>-1),goal:left.map(i=>right.indexOf(i)),tip:'왼쪽 기록을 누른 뒤 오른쪽 처리 칸을 고르세요. 각 처리 칸은 한 번만 사용합니다.',explain:lots?'출하 가능 수는 검사 수량에서 불량 수를 빼고 재검 합격 수를 더한 뒤 보관 시료 수를 뺀 값입니다.': '네 건의 근거와 처리 결과를 대조했습니다. 연결선을 따라 각 판단을 설명해 보세요.'}
}
