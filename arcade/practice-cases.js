'use strict';
// 수업용 시뮬레이션과 직접 만든 계산·판단 문제. 원문 문제은행은 별도 인증 후에만 연다.
function practiceCasesFor(k){
 const rows=[],id=examTracks[k]?.parent||k;
 const add=(topic,prompt,choices,ex,cond='',table=null,level=2)=>rows.push({topic,prompt,choices,answer:0,ex,cond,table,level,source:topic+' · 응용 연습'});
 const num=(topic,prompt,answer,others,unit,ex,cond='',level=2)=>{
  const values=[...new Set([answer,...others].map(x=>Math.round(x*1000)/1000))];
  if(values.length>=4)add(topic,prompt,values.slice(0,4).map(n=>n+unit),ex,cond,null,level)
 };
 if(['automation','sequence','smart-factory','electromechanics','digital-logic'].includes(id)){
  for(let i=0;i<6;i++){
   const delay=[3,8,15,12,7,9][i],ms=[100,10,100,10,100,10][i];
   const n=delay*1000/ms;
   num('PLC 타이머','설정값 칸에 넣을 정수는?',n,[delay,delay*1000,n/2,n*2],'','목표 시간을 ms로 바꾸고 한 눈금의 시간으로 나눈다. '+delay+' × 1000 ÷ '+ms+' = '+n+'이다.','컨베이어 부품을 감지하고 '+delay+'초 뒤 램프를 켠다. 타이머 한 눈금은 '+ms+' ms이다.');
   const x=3+i,y=i%3+1,z=2+i%2;
   num('PLC 입출력','최소 몇 점의 디지털 출력이 필요한가?',y+2*z,[y+z,x+y+2*z,x,y+z+1,2*y+2*z],'점','센서는 입력이다. 램프는 각각 1점, 양솔 밸브는 각각 2점이므로 '+y+' + 2 × '+z+' = '+(y+2*z)+'점이다.','센서 '+x+'개, 표시등 '+y+'개, 양솔 밸브 '+z+'개를 사용한다. 각 코일과 표시등은 개별 제어한다.');
   const a=i+2,b=2*i+4,c=i+3;
   num('공정 시간','한 시간에 이론상 완성 가능한 개수는? 소수점 이하는 버린다.',Math.floor(3600/(a+b+c)),[Math.floor(3600/b),Math.floor(3600/(a+b)),Math.floor(3600/(b+c)),a+b+c],'개','공정이 겹치지 않으므로 한 개에 '+(a+b+c)+'초가 필요하다. 3600 ÷ '+(a+b+c)+'의 정수 부분만 센다.','한 대의 설비가 공급 '+a+'초, 가공 '+b+'초, 배출 '+c+'초를 차례로 수행한다. 별도 대기 시간은 없다.',3);
   const limit=6+i,cur=i+2,goal=i+4;
   num('PLC 카운터','목표 상자 수를 채우려면 센서의 상승 신호가 몇 번 더 필요한가?',limit*goal-cur,[limit*goal,limit-cur,(goal-1)*limit,limit*goal+cur],'번','상자당 수량 × 목표 상자 수에서 이미 센 수량을 뺀다. '+limit+' × '+goal+' − '+cur+' = '+(limit*goal-cur)+'회이다.','상자당 '+limit+'개씩 '+goal+'상자를 채운다. 누적 수량은 현재 '+cur+'개이며 한 부품에 상승 신호가 한 번 발생한다.');
  }
  for(const a of [0,1])for(const b of [0,1])for(const c of [0,1]){
   const y=(a||b)*(1-c),z=a*(1-b);
   add('접점 논리','한 번 연산한 뒤 출력 (Y, Z)는?',[[y,z],[1-y,z],[y,1-z],[1-y,1-z]].map(p=>p.join(', ')),'Y는 A와 B의 논리합에 C의 반전을 곱한다. Z는 A가 1이고 B가 0일 때만 1이다. 따라서 ('+y+', '+z+')이다.','Y = (A OR B) AND (NOT C)\nZ = A AND (NOT B)',{head:['입력 A','입력 B','입력 C'],rows:[[a,b,c]]});
  }
  const runs=['10001','11010','10100','01011','01110','11101'];
  for(const [idx,bits] of runs.entries()){
   const stop=[2,3,1,4,3,2][idx],names=['가','나','다','라','마'];
   let held=0;
   const seq=[...bits].map((x,i)=>{held=+(i!==stop&&(x==='1'||held));return held}).join('');
   const out=[seq,bits,'00000','11111','01010','10101'].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4);
   add('자기유지','가부터 마까지 각 주기가 끝난 직후의 출력 M을 차례대로 적은 것은?',out,'정지 요구가 있으면 기동과 관계없이 0이 된다. 정지 요구가 없으면 기동 또는 직전 M이 1일 때 유지된다. 순서는 '+seq+'이다.','초기 M은 0이다. 한 주기에 한 번 M ← (기동 OR 직전 M) AND NOT 정지요구 를 연산한다.',{head:['주기',...names],rows:[['기동',...bits],['정지 요구',...names.map((_,i)=>+(i===stop))]]},3)
  }
  add('실린더 전환','다음 단계로 넘어가지 않는 원인을 찾으려면 어느 신호를 먼저 확인해야 하는가?',['전진 끝 검출 X1','후진 끝 검출 X0','가공 완료 X3','기동 요청 X4'],'전환 조건은 X1이다. 실린더가 전진해도 입력표의 X1이 0이면 다음 단계 조건은 성립하지 않는다.','모의 장치에서 공급 실린더가 전진 끝에 도달했다. 현재 단계 S1에서 S2로 넘어가는 조건은 X1 = 1이다.',{head:['X0','X1','X3','X4'],rows:[[0,0,1,1]]});
  add('정역 인터록','모의 회로에서 정회전이 동작하는 동안 역회전 명령을 금지하려 한다. 역회전 조건에 직렬로 추가할 접점은?',['정회전 출력의 b접점','역회전 출력의 a접점','정회전 출력의 a접점','기동 버튼의 a접점'],'정회전 중에는 정회전 출력의 b접점 조건이 거짓이 되어 역회전 논리 경로가 끊어진다. 이 문제는 논리식 해석만 다룬다.');
  add('PLC 스캔','두 번째 줄 연산 직후 내부 비트 (M1, M2)는?',['1, 0','0, 1','1, 1','0, 0'],'첫 줄에서는 아직 M1이 0이므로 M2가 0이다. 둘째 줄에서 M1만 1이 된다. 다음 주기에 M2가 바뀐다.','내부 비트는 명령을 실행하는 즉시 갱신된다. 초기 M1 = M2 = 0, X0 = 1이다.\n첫째 줄 M2 ← M1\n둘째 줄 M1 ← X0',null,3);
 }
 if(['drafting','cad','projection','drawing-symbols','automation','machine-elements','machining','cnc','assembly','3d-printing','geometry'].includes(id)){
  for(let i=0;i<6;i++){
   const n=[2,4,5,2,5,10][i],d=[30,15,12,45,18,25][i],v=n*d;
   num('척도','표제란의 척도가 1 : '+n+'이고 종이 위 선 길이가 '+d+' mm라면 실물 길이는?',v,[d/n,d,v+n,d+n],' mm','축척에서는 그림 길이에 배율의 분모를 곱한다. '+d+' × '+n+' = '+v+' mm이다.','',1);
   num('치수 기입','이 구멍에 기입할 지름 치수의 수치는?',d,[d*n,d/n,d/2,2*d,n*d+1],'','척도는 그림 크기에만 영향을 준다. 실물 지름 '+d+' mm를 기입한다.','지름 '+d+' mm인 관통 구멍을 '+n+' : 1로 확대해 나타냈다. 단위는 mm이다.');
   const b=20+i*5,hi=11+i*3,lo=4+i;
   num('치수 공차','허용되는 전체 치수 공차는?',(hi+lo)/1000,[hi/1000,lo/1000,(hi-lo)/1000,(hi+lo)/100],' mm','최대 허용 치수에서 최소 허용 치수를 뺀다. ('+hi+' − (−'+lo+')) μm = '+(hi+lo)+' μm이다.','기준 치수 '+b+' mm, 위 치수 허용차 +'+hi+' μm, 아래 치수 허용차 −'+lo+' μm. 1 mm = 1000 μm.',3);
   const under=5+i*2;
   num('끼워맞춤','이 부품쌍에서 가능한 최대 틈새는?',hi+under+lo,[under,under+lo,hi+under,hi+lo],' μm','가장 큰 구멍과 가장 작은 축을 조합한다. 기준 치수가 같으므로 +'+hi+' − (−'+(under+lo)+') = '+(hi+under+lo)+' μm이다.','구멍과 축의 기준 지름은 모두 '+b+' mm이다. 구멍 허용차는 0~+'+hi+' μm, 축은 −'+(under+lo)+'~−'+under+' μm이다.',3);
   const w=60+10*i,h=32+i,dep=20+2*i;
   add('투상도','기준 방향에서 본 우측면도의 가로와 세로 길이는?',[[dep,h],[w,h],[w,dep],[h,dep]].map(([x,y])=>x+' × '+y+' mm'),'우측면도는 앞뒤 깊이와 높이를 보여 준다. 평면도의 깊이 '+dep+' mm와 정면도의 높이 '+h+' mm를 사용한다.','모서리가 투상면에 평행한 직육면체이다. 현척으로 그렸다.',{head:['투상도','가로(mm)','세로(mm)'],rows:[['정면도',w,h],['평면도',w,dep]]});
   num('구멍 위치','첫 구멍 중심에서 마지막 구멍 중심까지 거리는?',(i+3)*d,[(i+4)*d,(i+2)*d,(i+3)*d+20,d],' mm','구멍 수보다 간격 수가 하나 적다. '+(i+3)+' × '+d+' = '+((i+3)*d)+' mm이다.','일렬로 배치된 구멍 '+(i+4)+'개의 중심 간격은 모두 '+d+' mm이다. 양끝 여백은 각 10 mm이다.');
  }
  const styles=['굵은 실선','가는 파선','가는 1점 쇄선','가는 실선'];
  const jobs=[['직접 보이는 판재의 바깥 모서리',0,'외형선은 보이는 윤곽을 나타낸다.'],['정면에서 보이지 않는 안쪽 홈의 모서리',1,'숨은선은 부품 뒤나 내부의 보이지 않는 모서리를 나타낸다.'],['원형 구멍의 축 위치',2,'중심선으로 구멍의 축 위치를 표시한다.'],['화살표 사이에 치수 수치를 표시하는 선',3,'치수선은 윤곽과 구별한다.'],['외형선과 중심선이 같은 구간에 겹칠 때 남는 선',0,'외형선을 중심선보다 우선해서 나타낸다.'],['숨은선과 중심선이 같은 구간에 겹칠 때 남는 선',1,'숨은선을 중심선보다 우선한다.'],['부품의 기준 위치에서 치수선까지 연장하는 치수 보조선',3,'보조선과 치수선은 같은 굵기의 가는 실선으로 그린다.']];
  for(const [text,n,ex] of jobs)add('선 읽기',text+'에 적절한 선은?',[styles[n],...styles.filter((_,i)=>i!==n)],ex+' 이 경우에는 '+styles[n]+'을 사용한다.','',null,1);
  for(const [v,hint] of [['평면도','위쪽'],['우측면도','오른쪽'],['좌측면도','왼쪽'],['저면도','아래쪽']])add('제3각법','제3각법에서 '+v+'를 정면도에 대해 어느 쪽에 배치하는가?',[hint,...['위쪽','아래쪽','왼쪽','오른쪽'].filter(s=>s!==hint)],'제3각법에서는 보는 쪽에 해당 투상도를 놓는다. '+v+'의 위치는 '+hint+'이다.','',null,1);
 }
 return rows
}
