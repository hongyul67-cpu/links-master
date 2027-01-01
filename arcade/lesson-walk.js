'use strict';
// 한 장 복습의 채점 뒤에만 사용한다. 학습자 기록은 읽거나 바꾸지 않는다.
const LessonWalk=(()=>{
 const row=(label,value,result,tone='')=>({label:String(label),value:String(value),result:String(result),tone});
 const make=(title,help,rows,key,conclusion='',picture='')=>({title,help,rows,key:String(key),conclusion,picture});
 const yes='pass',no='fix',primary=q=>q.choices[q.answer].split(' ｜ ')[0];
 const num=n=>String(+Number(n).toFixed(6)).replace('-','−');
 const trim=s=>String(s).replace(/\s+/g,' ').trim();
 const norm=s=>trim(s).replace(/\s/g,'').replaceAll('−','-');
 const eq=(a,b)=>norm(a)===norm(b);
 const pair=([a,b])=>a+' → '+b;
 const steps=[[3,14,15],[19,30,31],[32,33,34],[36,39,42],[37,40,43],[38,41,44]];
 const slot=j=>steps.findIndex(a=>a.includes(j));
 const doc=q=>(q.cond||'').split('추가 판정')[0].trim();
 const nums=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
 const compact=s=>String(s).replaceAll(' → ','→').replaceAll(' · ','·');
 const ink='#eaf5ff',warm='#ffd083',cool='#83e5ce',faint='#99b8cf',bg='#102538';
 const px=s=>Array.from(String(s)).reduce((n,a)=>n+(/[ -~]/.test(a)?.57:1),0);
 const txt=(x,y,s,color=ink,font=13,max=304)=>{
  const fit=px(s)*font>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+font+'" fill="'+color+'"'+fit+'>'+esc(String(s))+'</text>'
 };
 const rect=(x,y,w,h,fill,edge=fill,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+edge+'"/>';
 const circle=(x,y,r,fill,edge=faint)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+edge+'" fill="'+fill+'"/>';
 const path=(d,col=faint,width=1.5,dash='')=>'<path d="'+d+'" fill="none" stroke-width="'+width+'" stroke="'+col+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const arrow=(x,y,end,col=cool)=>path('M'+x+' '+y+'H'+end+'m-6 -5 6 5 -6 5',col,2);
 const plot=(label,h,body)=>'<div class="wrPicture"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(label)+'" viewBox="0 0 320 '+h+'" font-family="system-ui,sans-serif" font-weight="600">'+body+'</svg></div>';
 const box=(x,y,w,label,highlight=false)=>rect(x,y,w,29,highlight?'#154844':'#203e56',highlight?cool:'#7199b6')+txt(x+w/2,y+19,label,highlight?cool:ink,13,w-8);
 // 줄과 카드를 잇는 행렬. 글자가 너무 긴 조건은 줄이지 않고 본문 표에서 읽는다.
 function matchPic(data,head=['조건','연결되는 값']){
  if(!data.length||data.some(([a,b])=>px(a)>12||px(b)>12))return '';
  const lines=data.map(([a,b],i)=>box(1,24+i*36,143,compact(a))+arrow(149,39+i*36,170)+box(176,24+i*36,143,compact(b),true)).join('');
  return plot(head.join(' → ')+'. '+data.map(pair).join(', '),26+36*data.length,txt(72,15,head[0],warm,12,140)+txt(248,15,head[1],cool,12,140)+lines)
 }
 function timingPic(list,tag='초'){
  const sum=list.reduce((s,v)=>s+v[1],0);
  if(!sum||list.length>4)return '';
  let x=6,out='';
  for(const [i,[name,v]] of list.entries()){
   const width=308*v/sum,mid=310*(i+.5)/list.length+5;
   out+=rect(x,6,width-1,17,['#7cd9cc','#f7c876','#78bafd','#cfa3ed'][i],bg,2)+path('M'+(x+width/2)+' 23V29L'+mid+' 37')+txt(mid,52,name,ink,13,300/list.length-5)+txt(mid,71,num(v)+tag,cool,13,300/list.length-5);x+=width
  }
  return plot(list.map(([label,t])=>label+' '+t+tag).join(', '),78,out)
 }
 function bars(labels,values,unit){
  const cap=Math.max(...values);
  if(!(cap>0)||values.some(n=>!(n>=0)))return '';
  return plot(labels.map((s,i)=>s+' '+values[i]+unit).join(', '),values.length*31+5,values.map((n,i)=>{
   const y=5+31*i;
   return txt(43,y+15,labels[i],ink,12,80)+rect(91,y,137,21,'#213e53')+rect(91,y,137*n/cap,21,i%2?'#67cebf':'#ffc574')+txt(274,y+15,num(n)+unit,i%2?cool:warm,13,84)
  }).join(''))
 }
 function flange(d,p,hole,count=6){
  if(!(d>p&&p>hole&&count>1&&count<=18))return '';
  const f=62/d*2,r=p*f/2;
  let img=circle(78,73,62,'#214357',faint)+circle(78,73,r,'none',warm);
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count,x=78+r*Math.cos(a),y=73+r*Math.sin(a);
   img+=circle(x,y,hole*f/2,bg,cool)+path('M'+(x-4)+' '+y+'h8m-4 -4v8',cool,1)
  }
  img+=path('M78 73h'+r+' M78 73l'+(r*Math.cos(2*Math.PI/count))+' '+(r*Math.sin(2*Math.PI/count)),warm,1.5,'3 2')+circle(78,73,2,warm,warm);
  img+=txt(231,28,'바깥지름 '+d+' mm',ink)+txt(231,57,'피치원 지름 '+p+' mm',warm)+txt(231,86,'구멍 지름 '+hole+' mm',cool)+txt(231,115,count+'곳에 같은 간격',ink);
  return plot('구멍 중심을 따라 그린 원이 피치원입니다. 지름 '+p+' mm, 구멍 '+count+'개.',146,img)
 }
 function scalePic(w,h,r){
  if(!(w>0&&h>0&&r>=1))return '';
  const f=Math.min(126/w,92/h),u=f*w,v=f*h;
  return plot('실물 치수와 1 대 '+r+' 도면 길이 비교',152,
   txt(76,16,'실제 길이',ink)+txt(245,16,'도면 1:'+r,cool)+rect(76-u/2,118-v,u,v,'#274862',ink,1)+rect(245-u/(2*r),118-v/r,u/r,v/r,'#19484c',cool,1)+
   arrow(150,74,184,warm)+txt(167,61,'÷ '+r,warm)+txt(76,141,w+' × '+h+' mm',ink)+txt(245,141,num(w/r)+' × '+num(h/r)+' mm',cool,13,147))
 }
 function referencePic(low,high,offset,what){
  if(!(low<0&&high>0&&offset>=0))return '';
  const start=36,end=280,x=v=>start+(v-low)/(high-low)*(end-start);
  return plot('실제 허용 편차 구간과 기준 0의 위치',106,
   txt(160,15,what,warm,13)+path('M14 52H306')+path('M36 52H280',cool,8)+[low,0,high].map(v=>path('M'+x(v)+' 37v26',v===0?ink:warm,2)+txt(x(v),79,(v>0?'+':'')+num(v),ink)).join('')+
   txt(160,100,'단위 μm · 계기는 실제보다 '+offset+' μm 크게 표시',cool,12))
 }
 function gearPic(n,z){
  const [a,b,c]=z;
  if(!a||!b||!c)return '';
  const r=[a,b,c].map(t=>t*110/(a+b+c)),y=Math.max(...r)+16;
  let x=50,d='';
  r.forEach((v,i)=>{
   x+=v;d+=circle(x,y,v,'#213e53',i===1?warm:cool)+txt(x,y+5,z[i],ink,14,2*v-3)+txt(x,2*y+8,['입력','중간','출력'][i],i===1?warm:cool);x+=v
  });
  return plot('입력 '+a+'개, 중간 '+b+'개, 출력 '+c+'개의 잇수',2*y+38,d+txt(160,2*y+30,n===3?'기존 맞물림 2번 → 중간을 빼면 1번':'원 안의 수는 잇수 · 맞물릴 때마다 방향이 반대',ink,12))
 }
 function viewPic(){
  return plot('제3각법에서 정면, 평면, 왼쪽과 오른쪽의 대응 치수',140,[
   [110,5,'평면도','폭 × 깊이'],[110,78,'정면도','폭 × 높이'],[1,78,'좌측면도','깊이 × 높이'],[219,78,'우측면도','깊이 × 높이']
  ].map(([x,y,a,b])=>rect(x,y,99,54,'#214057',faint)+txt(x+49,y+21,a,ink)+txt(x+49,y+42,b,cool)).join('')+path('M110 59V78M209 59V78M100 78h10M209 78h10M100 132h10M209 132h10',warm,1.4,'3 2'))
 }
 function pulses(a,b){
  const samples=[a,b].map(x=>String(x).split(/\s*→\s*/));
  if(samples[0].length!==samples[1].length||samples[0].length<2||samples.some(r=>r.some(s=>!/^[01]{1,4}$/.test(s))))return '';
  const dx=240/samples[0].length;
  const lines=samples.map((seq,i)=>txt(29,47+44*i,i?'출력':'입력',i?cool:warm)+seq.map((v,j)=>box(63+dx*j,27+44*i,dx-9,v,!!i)+(i?'':txt(63+dx*j+(dx-9)/2,18,(j+1)+'번째',ink,12,dx-6))).join('')).join('');
  return plot('각 시점의 입력 '+a+'와 출력 '+b+'를 위아래로 읽습니다.',108,lines)
 }

 // 각 실습의 여섯 발문에서 실제로 묻는 양과 중간 계산의 의미를 대응시킨다.
 const stages={
  time:'A와 B/전체 시간|A와 B/세 단계/지연 포함/두 번의 합|반복 구간/누적 시간|검출 합/이송과 검사/재검사 포함/전체 시간|두 번째 구간/세 번째 구간/켜진 시간|제품 한 개/12개 처리/추가 지연/끝 시각',
  scale:'도면 길이|두 높이/축소 후/간격 포함|실제 넓이/축척 분모/도면 넓이/가로 배율/세로 배율/백분율 환산|출력 보정/원도 길이/실제 길이|이전 길이/바꾼 길이/차이|세 그림/종이 길이/남은 여백/한 구간',
  fit:'축의 공차|최소 틈새|최대 틈새/한쪽 편심|최대 틈새/틈새의 차|전체 최대/첫 구간 최소/남은 부분/둘째 최소/나머지 최대|위쪽 한계/최대 폭 차/μm로 환산',
  measure:'허용 폭|오차 보정/mm로 환산/실제 길이|표시 상한|원래 폭/두 끝 여유/관리 폭|두 값의 합/세 값의 합/표시 평균/실제 평균|표시값 차/환산 준비/100 mm당 차',
  hole:'중심각|두 지름 합/바깥 반경|지름 차/구멍 제외/한쪽 두께|중심 간격/재료 폭|구멍 수와 π/반지름 적용/전체 단면/제거 체적|중심원 조정/구멍 제외/추가 여유/한쪽 거리',
  gear:'피치원 지름|잇수 합/지름 합/중심 거리|입력 기준/출력 회전수/시간 적용/회전 횟수||첫 잇수비/중간 속도/둘째 잇수비/출력 속도|잇수 적용/출력 속도/회전당 거리/시간 적용/이동량',
  feed:'분당 이송|원둘레/분당 거리/m로 환산|접근과 이탈/전체 경로/분당 이송/분 단위/초로 환산|시간 환산/감속 회전/감속 이송/감속 시간/시간 환산/원래 이송/원래 시간/늘어난 시간|분당 이송/새 회전수/회전당 이송|두 번 이동/시간 환산/분당 날 수/분당 이송/총시간',
  test:'늘어난 길이|늘어난 길이/원래와 비교/늘어난 비율|줄어든 면적/원래와 비교/감소율|N으로 환산/인장 강도|N으로 환산/면적과 안전율/허용 응력|높이 차/흡수 에너지/면적당 에너지',
  lot:'검사 합계/A 불량 제외/B 불량 제외|불량 합계/검사 합계/불량 비율/백분율|남은 불량/B와 A 합/불량 비율/합격 비율/백분율|B 불량률/A 불량률/비율 차/퍼센트포인트|절약한 비용/재작업비/순절약액|기존 불량/추가 불량/새 검사 수/불량 비율/백분율',
  layout:'세로 비례값/바뀐 높이|가로 비례값/그림의 폭/남는 폭|세로 비례값/그림 높이/넘치는 높이/한쪽 분량|가로 비례값/그림 폭/남는 폭/남는 면적|여백 제외/간격 수/간격의 합/그림의 합/한 그림 폭|비례값/사진 높이/한 줄 높이/두 줄 합/간격 포함',
  weld:'빈 길이|피치 수/마지막 시작/끝까지 길이|양쪽 개수/용접 길이/시간 환산/걸린 시간|빈칸 수/한 칸 길이/빈 길이 합/피치 수/마지막 시작/전체 길이/빈 비율/백분율|피치 수/시작점 거리/오차 반영/구간 수/평균 간격|사각형 넓이/삼각형 넓이/단면 합/총체적',
  project:'A와 B/C 포함/D 포함|제작까지/시험 종료|시간 차|추가 작업|제품 필요량/예비 포함/보유 제외/입고 제외/묶음으로|구매분/보유 포함/입고 포함/예비 제외/완제품 수',
  evidence:'|누락 합계/확인 합계/누락 비율/백분율||||',
  gas:'절대 압력|절대 압력/압력 변화|절대 압력/온도 적용/새 절대압/게이지압|처음 절대압/부피와 압력/압력 적용/온도 적용/새 부피|공기 기준/기체 밀도/부피 적용/질량|두 값의 합/공기 두 몫/비중',
  chip:'노출 면적|남은 비율/백분율|정상 개방/증가 비율/백분율|두꺼운 곳/최소 시간|추가 제거/합한 두께|남은 두께/새 속도/필요 시간',
  net:'비트 수|초당 표본/바이트 수/비트 수/단위 환산|초당 표본/전체 표본/묶음 수/표본 크기/머리말 포함/전송량|초당 표본/바이트 수/비트 수/단위 환산/효율 보정|정상 표본/누락 제외/1분 표본|압축 결과/크기 차/센서 전체/초당 차이/1분 차이',
  binary:'두 자리/세 자리/네 자리/다섯 자리/여섯 자리|덧셈/저장된 값|첫 값 두 배/두 값의 합/두 바퀴/남은 값|최댓값/비트 반전/1 더하기/두 값의 합|펄스 수/순환 횟수|남은 횟수/단위 환산/시간',
  power:'손실 전력|전체 전력/사용량/kWh로 환산|새 입력/절감 전력|시간 적용/J로 환산/kJ로 환산|직렬 전압/한 줄 전력/두 줄 합/변환 출력|직렬 전압/한 줄 전력/시간 적용/Wh로 환산',
  heat:'kW로 환산|방출 열량|방출 열량/난방 성능|바뀐 동력/냉동 성능|질량과 비열/필요 열량/J로 환산/냉각 시간|첫 온도 가중/둘째 온도 가중/두 값의 합/혼합 온도',
  file:'전체 크기|사본 수/추가 크기/MiB로 환산|원래 용량/압축한 양/추가 정보/걸린 시간|본문 크기/본문 합계/머리말 하나|추가 파일/전체 파일/총용량|전체 횟수/한 번 전송/검증 포함/총시간',
  sheet:'조건 합계|행 금액|조건 금액|첫 행/둘째 행/두 행 합|첫 금액/둘째 금액/제외분 합|가의 합/가 평균/나의 합/나 평균/평균 차',
  db:'종류 수|일치한 행|일치한 행/미일치 포함|첫 합격 수/두 조 합산/불합격 제외/평균|부적합 합/결합 행 수|',
  path:'X 변화량|직선 거리|직선 거리/추가 이동/초로 환산/걸린 시간|새 X/새 Y/좌표 차|원주 계수/경로 반경/전체 둘레/4분의 1|반원 길이/경로 차',
  rail:'정시까지/도착까지|정시까지/시간 간격/첫 활동 제외/둘째 제외|정시까지/시간 간격/첫 활동 제외/둘째 제외/지연 차감/출발 보정|거리 환산/정차 합/총 소요 시간/평균 속력|정차 합/편도 시간/두 번 운행/대기 포함|출발 보정/정시까지/도착까지/도착 보정',
  talk:'두 구간/셋째 포함/총시간|처음 제외/마지막 제외/확보한 시간|||두 비율 합/두 조 누락/세 조 합계|'
 };
 function arithmeticTree(src){
  if(!/^[\d.()+*/-]+$/.test(src))return;
  const tokens=src.match(/\d*\.?\d+|[()+*/-]/g)||[],nodes=[];
  let cursor=0,leaves=0;
  function read(prec=0){
   const t=tokens[cursor++];let a;
   if(t==='('){
    a=read();if(tokens[cursor++]!==')')return
   }else{
    const v=t==='-'?-Number(tokens[cursor++]):Number(t);
    a={v,x:leaves++,depth:0}
   }
   while(a&&cursor<tokens.length){
    const k=tokens[cursor],p={'+':1,'-':1,'*':2,'/':2}[k];
    if(!p||p<prec)break;
    cursor++;const b=read(p+1);if(!b)return;
    const v=k==='+'?a.v+b.v:k==='-'?a.v-b.v:k==='*'?a.v*b.v:a.v/b.v;
    a={a,b,op:{'+':'+','-':'−','*':'×','/':'÷'}[k],v,depth:Math.max(a.depth,b.depth)+1,x:(a.x+b.x)/2};
    nodes.push(a)
   }
   return a
  }
  const root=read();
  if(!root||!Number.isFinite(root.v)||cursor!==tokens.length||!nodes.length)return;
  return {root,nodes,leaves}
 }
 function treePic(tree){
  const {root,leaves}=tree,step=312/leaves;
  let paths='',labels='';
  function visit(node){
   const x=4+(node.x+.5)*step,y=18+node.depth*42;
   const rough=Math.abs(+node.v.toFixed(3)-node.v)>1e-8;
   const label=(rough?'≈':'')+num(+node.v.toFixed(3));
   const w=Math.min(node.a?step*1.9-4:step-3,Math.max(30,px(label)*13+(node.op?36:13)),2*Math.min(x-1,319-x));
   if(node.a){
    for(const child of [node.a,node.b]){
     const [cx,cy]=visit(child);
     paths+=path('M'+cx+' '+(cy+13)+'V'+(y-22)+'L'+x+' '+(y-13),faint,1.5)
    }
   }
   const col=node===root?cool:node.op?warm:faint;
   labels+=rect(x-w/2,y-13,w,26,node===root?'#154844':'#213d52',col);
   if(node.op){
    const left=x-w/2+12;
    labels+=circle(left,y,9,col,col)+txt(left,y+4.6,node.op,bg,14)+txt(x+10,y+5,label,ink,13,w-27)
   }else labels+=txt(x,y+5,label,ink,13,w-6);
   return [x,y]
  }
  visit(root);
  return plot('위쪽 두 수를 왼쪽부터 원 안의 기호로 계산합니다. 원 옆은 결과입니다. '+srcText(tree),root.depth*42+38,paths+labels)
 }
 const srcText=tree=>tree.nodes.map(({a,b,op})=>num(a.v)+' '+op+' '+num(b.v)).join(', ');
 function sheetPic(rows,n){
  if(rows.length!==4||rows.some(r=>r.length!==4))return '';
  const labels=['‘가’인 행의 B열만 더해요.','수량 B4와 고정한 단가 C2를 곱해요.','‘나’이면서 C2보다 단가가 큰 행만 남겨요.','2~4행 중 3행을 빼고 남는 두 줄이에요.','필터로 보이지 않던 ‘나’의 금액만 남아요.','같은 색의 단가끼리 평균을 구해요.'];
  let art=['행','A 구분','B 수량','C 단가'].map((v,i)=>txt(34+80*i,17,v,faint,12)).join('');
  rows.forEach(([id,a,b,c],i)=>{
   const mark=[a==='가',id==='4'||id==='2',a==='나'&&Number(c)>Number(rows[0][3]),id==='2'||id==='4',a==='나',true][n];
   [id,a,b,c].forEach((v,j)=>{
    const y=23+31*i,x=1+80*j;
    const strong=mark&&(n===0?j===2:n===1?id==='2'?j===3:j===2:n===5?j===3:j>=2);
    const color=(n===5&&a==='나')||(n===1&&id==='2')?warm:cool;
    art+=rect(x,y,68,27,strong?'#214943':'#1d394d',strong?color:'#44657b',3)+txt(x+34,y+18,v,strong?color:ink)
   })
  });
  return plot(labels[n],173,art+txt(158,164,labels[n],ink,12))
 }
 function processPic(times){
  const [a,b,c]=times,m=Math.max(b,c),dx=300/(a+m);
  let body=rect(10,28,dx*a-4,60,'#214458',faint)+txt(8+dx*a/2,63,'A '+a+'초',ink,13,dx*a-8);
  for(const [i,v] of [b,c].entries())body+=rect(10+dx*a,28+i*34,v*dx,26,'#19464a',cool)+txt(10+(a+v/2)*dx,46+i*34,(i?'C ':'B ')+v+'초',cool,12,v*dx-3);
  return plot('A 단계 직후 나란히 시작하는 B와 C. 둘 다 끝난 뒤 한 주기가 끝납니다.',123,body+txt(161,17,'B와 C는 동시에 시작',warm)+txt(160,113,'한 주기 = '+a+'초 + 더 긴 쪽 '+m+'초',ink))
 }
 function decisionPic(q,c,entries,right){
  const ends=entries.map(v=>v.split(c.code?' · ':' → '));
  if(ends.some(r=>r.length!==2||r.some(s=>px(s)>10)))return '';
  let d=txt(64,17,'앞 칸',faint)+txt(236,17,'뒷 칸',faint);
  ends.forEach(([a,b],i)=>{
   const good=eq(entries[i],right),y=25+36*i;
   d+=box(1,y,125,compact(a))+box(173,y,125,compact(b),good)+arrow(131,y+14,168,good?cool:warm)+txt(310,y+19,good?'○':'×',good?cool:warm,16);
   if(!good)d+=path('M144 '+(y+20)+'l8 -12',warm,2)
  });
  return plot('보기의 앞뒤를 대조한 결과입니다. 일치하는 연결은 '+right+'입니다.',26+ends.length*36,d)
 }
 function diagram(q,n){
  const v=nums(doc(q)),r=q.table?.rows||[],k=q.caseKey;
  if(k==='sheet')return sheetPic(r,n);
  if(k==='time'&&[0,1,2,3].includes(n)){
   const vals=Array.from(doc(q).matchAll(/(\d+)초/g),m=>+m[1]).slice(0,3);
   if(vals.length===3&&vals.every(x=>x>0))return n===2?processPic(vals):timingPic(vals.map((a,i)=>['ABC'[i],a]))
  }
  if(k==='hole'&&n<5&&v[3]===6)return flange(...v.slice(0,4));
  if(k==='measure'&&n<=3&&v[1]&&v[2]&&v[3])return referencePic(-v[1],v[2],v[3],'허용되는 실제 편차');
  if(k==='scale'&&n<3&&v[2]===1&&v[3]&&v[0]%v[3]===0&&v[1]%v[3]===0)return scalePic(v[0],v[1],v[3]);
  if(k==='gear'&&n<4&&doc(q).includes('중간 ')&&v.length>=3)return gearPic(n,v);
  if(k==='lot'&&r.length===2&&n<4)return bars(['A조 검사','A조 불량','B조 검사','B조 불량'],r.flatMap(s=>s.slice(1,3).map(Number)),'개');
  if(k==='evidence'&&r.length===2&&n<4&&r[0].length===3)return bars(['변경 전 확인','변경 전 누락','변경 후 확인','변경 후 누락'],r.flatMap(s=>s.slice(1).map(Number)),'건');
  if(k==='power'&&n<=3&&v[0]>v[1])return bars(['전기 입력','기계 출력','손실'],[v[0],v[1],v[0]-v[1]],' W');
  if(k==='test'&&n<=2&&v[0]<v[1])return n<2?bars(['처음 길이','시험 뒤'],v.slice(0,2),' mm'):bars(['처음 단면','파단부'],v.slice(2,4),' mm²');
  if(k==='binary'&&n===0){
   const m=q.proof[0].split('*').length;
   return plot('각 비트는 0 또는 1입니다. 왼쪽부터 한 자리씩 늘릴 때 값의 수는 두 배입니다.',82,
    Array.from({length:m},(_,i)=>box(5+310*i/m,5,310/m-8,'0, 1')+txt(5+310*(i+.5)/m-4,55,'×2',warm)+txt(5+310*(i+.5)/m-4,75,2**(i+1)+'개',cool)).join(''))
  }
  if(k==='weld'&&n<=3&&v[0]===5&&v[2]>v[1]){
   const dx=60,b=dx*v[1]/v[2];
   return plot('용접 5구간과 시작점 사이 4간격',102,
    Array.from({length:5},(_,i)=>rect(10+dx*i,37,b,19,'#318c90',cool,2)+txt(10+b/2+dx*i,51,i+1,ink,12)).join('')+
    path('M10 34V17H70V34',warm)+txt(181,22,'시작점 간격 '+v[2]+' mm',warm)+txt(158,82,'한 구간 '+v[1]+' mm · 빈 곳은 '+(v[2]-v[1])+' mm',ink))
  }
 }
 function calculate(q,c){
  const n=slot(c.j),k=q.caseKey,tree=arithmeticTree(q.proof[0]),calc=StudySteps.calculate(q.proof);
  if(!tree||!calc.length)return;
  const [expr,mode,v]=q.proof,goal=StudySteps.field(q,c.j);
  const key=primary(q),unit=key.replace(/^[−+-]?\d+(?:\.\d+)?/,'').trim();
  const names=(stages[k]?.split('|')[n]||'').split('/');if(k==='binary'&&n===0)names.length=tree.nodes.length;
  const scene=diagram(q,n);
  const lines=calc.map((entry,i)=>{
   if(i>=tree.nodes.length){
    const [how,what]=entry.split(' → ');return row(mode==='↑'?'올림':mode==='↓'?'버림':'반올림',how,what,yes)
   }
   const [x,sign,y]=entry.split(/ (=|≈) /);
   return row(names.length===tree.nodes.length?names[i]:'계산 '+(i+1),x,(sign==='≈'?'약 ':'')+y,i===calc.length-1?yes:'')
  });
  const notation=expr.replaceAll('*',' × ').replaceAll('/',' ÷ ').replaceAll('+',' + ').replaceAll('-','−');
  const summary=mode==='↑'?'나머지가 조금이라도 있으면 한 묶음을 더 주문해야 해요.':mode==='↓'?'남는 양으로 한 개를 더 완성할 수 없으므로 완성한 개수만 세요.':unit==='%p'?'두 비율의 차이를 읽을 때는 퍼센트포인트(%p)를 붙입니다.':unit==='%'?'비율에 100을 곱했으므로 답에 %를 붙여요.':unit==='μm'?'1 mm는 1,000 μm예요. 마지막 수가 어느 단위인지 확인하세요.':unit==='mm²'?'길이끼리 곱한 넓이는 mm²로 적어요.':unit==='mm³'?'넓이에 두께를 곱한 부피는 mm³로 적어요.':'';
  const help=scene?(n===2&&k==='time'?'병렬인 두 단계가 끝나는 시각을 비교해요. 짧은 쪽은 긴 쪽을 기다립니다.':k==='sheet'?'강조된 칸이 식에 들어가요. 열 이름 뒤에 행 번호를 쓰면 셀 주소가 됩니다.':k==='measure'&&n===0?'가장 작은 편차부터 0까지의 거리와 0에서 가장 큰 편차까지의 거리를 더하면 전체 폭이에요.':'그림에서 식에 들어갈 두 양을 짚어요. 괄호가 있으면 그 안부터 계산하고, 중간 결과를 다음 줄에 사용하세요.'):
    '선을 따라 내려와 왼쪽 수부터 계산해요. 동그라미 안은 연산 기호, 옆의 수는 결과예요. 예를 들어 원 안의 −는 빼라는 뜻이에요. ≈는 가까운 값이고 반올림은 마지막에만 해요.';
  if(parseFloat(norm(key))!==v)return;
  const label=lines.length===1?'수 읽기':'식 세우기';
  const start=lines.length===1?[tree.root.a,tree.root.b].map(x=>num(x.v)).join('  ·  '):notation;
  const finish=lines.length===1?[row('결과',lines[0].label==='계산 1'?'단위를 붙인 값':lines[0].label,key,yes)]:[];
  return make('계산 순서 · '+goal,help,[row(label,start,unit?'답의 단위 '+unit:goal),...lines,...finish],key,summary||(!finish.length?'마지막 결과는 '+key+'입니다.':''),scene||treePic(tree))
 }

 // 수업 활동지의 계산 조건. a,b,c는 문제에 제시된 값의 순서다.
 const rules={
  2:'a/2',3:'a+b+c',5:'a/b',23:'b-(a+3)',33:'3.2-a',38:'a*b',39:'b/a*100',46:'360*a/b',
  65:'a*2',67:'a*b/100',72:'a*b',77:'a*b',78:'1.6-a',80:'a/100',83:'(b-a)/a*100',88:'a+a*b/100',
  92:'a*b',96:'a*b/2',103:'180-(a+b)',105:'800-(a+b)',109:'a-b',128:'a-12',130:'a-b',148:'1200*a/b',
  160:'b-(a+4)',163:'1000/a',169:'a+100',170:'a*b',171:'a/b',177:'36-a',182:'a/(a+b)*100',
  186:'a-b',190:'a*(b/60)',191:'a-b',192:'a-b',193:'a*(100-b)/100',195:'a-b',196:'a-b',198:'b-a',
  200:'b-(a+5)',202:'b-(a+2)',237:'a*60/b',262:'a/24',271:'a*b',274:'a*b',275:'b-a+1',276:'a*b',
  292:'b-a',295:'a*60/b',296:'600*a/b',300:'(a+b)/2',315:'a*4+b*2+c',327:'a*4',
  365:'9/a',368:'a-b',369:'10*b/(a+b)',370:'12/a',371:'6/a',372:'20*b/(a+b)',373:'15*b/(a+b)',
  374:'a-b',375:'a/10*100',376:'(10-a)/10*100',392:'a-b',407:'a-48',410:'a/b',413:'a*b',
  528:'(a-30)*1000',531:'a*(b/60)',532:'(a+b)*5/2',538:'(20-a)/20*100',541:'60-a+b',546:'60-a+b',
  547:'60-a+b-5',552:'3.7*a',556:'a-240',560:'a/250*100',562:'a/80*100',566:'a*2',583:'a*b',592:'a-b',
  593:'30-(a+b)',601:'a*b',604:'b-a+1',606:'24-(a+b)',609:'100-(a+b)',613:'36-(a+b)',615:'(a+b+c)/3',
  619:'b-a',621:'0.3-a',627:'a/25*100'
 };
 function quantity(q,c,keys){
  const {id,record,rule,j}=c;
  const input=j===4?keys[0]:c.rows[0][0],vals=id===315?[...input]:input.split(/,\s*/);
  const hit=c.data.find(x=>eq(x[0],input));if(!hit)return;
  const key=hit[1],r=[row('자료 읽기',record[3],input)];
  const f=rules[id]?.replace(/[abc]/g,z=>{const val=vals['abc'.indexOf(z)];return val?.startsWith('-')?'('+val+')':val});
  let picture='';
  if(f){
   const tree=arithmeticTree(f);
   if(!tree||Math.abs(tree.root.v-parseFloat(norm(key)))>.00051)return;
   const steps=StudySteps.calculate([f,'',parseFloat(norm(key))]);
   for(const [i,l] of steps.entries()){
    const [term,res]=l.split(/ = | ≈ | → /);
    r.push(row('계산 '+(i+1),term,(l.includes(' ≈ ')?'약 ':'')+res))
   }
   if(id===2)picture=plot('원 중심에서 원 위의 한 점까지가 반지름입니다.',136,
    circle(88,67,60,'#214357')+path('M28 67H148',warm,2)+path('M88 67V7',cool,3)+circle(88,67,3,ink)+txt(228,48,'지름 '+input+' mm',warm)+txt(228,84,'반지름 '+key,cool));
   else if(id===3)picture=timingPic(vals.map((v,i)=>['ABC'[i],+v]),' mm');
   else if(tree.leaves<=6)picture=treePic(tree)
  }else{
   const n=Number(input);
   if(id===138)r.push(row('두 배씩','한 비트로 2가지, 두 비트로 4가지',n+' = 2의 '+Math.log2(n)+'제곱'));
   else if(id===319||id===330)r.push(row('경우의 수',n===0?'시작은 한 칸':'1에서 '+n+'번 두 배로',String(2**n)));
   else if(id===342)r.push(row('절반씩',Array.from({length:n+1},(_,i)=>256/2**i).join(' → '),256/2**n+' kHz'));
   else if(id===343)r.push(row('한 바퀴','한 펄스에 한 칸 전진',n+'번 전진하면 처음 자리'));
   else return
  }
  r.push(row('답 읽기',record[4],key,yes));
  return make('주어진 수를 식에 넣는 순서',rule,r,key,'',picture)
 }
 function binaryDetail(id,input,output){
  const list=[],a=[...input],bits=x=>Number(x).toString(2).padStart(4,'0');
  const reverse=s=>[...s].map(v=>1-Number(v)).join('');
  if(id===310)for(const s of [input.slice(0,4),input.slice(4)]){
   const n=parseInt(s,2);
   list.push(row(s,[...s].map((b,i)=>b==='1'?8>>i:0).join(' + '),n<10?n:n+' → '+n.toString(16).toUpperCase()))
  }
  if(id===311){
   const flipped=reverse(input);
   list.push(row('반전',input,flipped),row('1 더하기',flipped+' + 1',(parseInt(flipped,2)+1).toString(2).padStart(5,'0').slice(-5)))
  }
  if(id===312||id===328){
   const value=input.split(' + ').reduce((s,x)=>s+Number(x),0);
   if(id===328)list.push(row('먼저 더함',input,value));
   list.push(row('십의 자리',Math.floor(value/10),bits(Math.floor(value/10))),row('일의 자리',value%10,bits(value%10)))
  }
  if(id===313){
   const n=a.filter(v=>v==='1').length;
   list.push(row('1의 개수',input,n+'개'),row('짝수 만들기',n%2?'홀수라서 1 추가':'이미 짝수라 0 추가',input+String(n%2)))
  }
  if(id===320){
   const cycle=['000','001','011','010','110','111','101','100'];
   list.push(row('현재 위치',input,cycle.indexOf(input)+1+'번째'),row('한 칸 이동',cycle.indexOf(input)===7?'맨 앞으로 돌아감':'오른쪽으로 한 칸',output))
  }
  if(id===329){
   const v=Number(input.slice(1));
   list.push(row('입력 번호',input,v),row('자리 가중치','8 · 4 · 2 · 1',bits(v)))
  }
  if(id===333){
   list.push(row('첫 자리',a[0],a[0]));
   for(let i=1;i<a.length;i++)list.push(row((i+1)+'번째',a[i-1]+'와 '+a[i],a[i-1]===a[i]?'같아서 0':'달라서 1'))
  }
  if(id===340){
   const once=input.slice(-1)+input.slice(0,-1);
   list.push(row('1회',input,once),row('2회',once,once.slice(-1)+once.slice(0,-1)))
  }
  return list
 }
 function glossary(q,c){
  const {j,code,bits,numeric,pairs,rows,record}=c;
  const p=q.prompt,keys=[...p.matchAll(/「(.+?)」/g)].map(m=>m[1]);
  if(numeric)return quantity(q,c,keys);
  const pairsFor=code&&!q.caseKey&&!doc(q).includes('관련 실습 · ')?record[3].map(([x,g,y])=>[x,y]):pairs;
  const from=(v,col=0)=>pairsFor.find(d=>eq(d[col],v))?.[1-col];
  const codeLabel=code?record[2]+'의 ':'';const label=v=>rows.find(r=>eq(r[1],v))?.[0];
  const byRow=(title,help,r,key,end='')=>make(title,help,r,key,end,matchPic(r.map(a=>[a.label,a.result]),['표의 위치','판정']));
  if(q.caseKey==='unused'){
   const used=rows.map(r=>from(r[1]));
   const left=q.choices.map(x=>x.split(' ｜ ')[0]).find(v=>!used.includes(v));
   return make('쓴 카드부터 지우기','표의 각 줄에 맞는 카드를 한 번씩만 써요. 보기에서 이미 쓴 카드는 남는 카드가 될 수 없어요.',
    [...rows.map(([a,x],i)=>row(a+'번',x,used[i]+' 사용')),row('남는 카드','보기에서 쓴 세 장을 제외',left,yes)],left,'',matchPic(rows.map(([a,x],i)=>[x,used[i]])))
  }
  if(code&&j===11){
   const group=rows[0][1],match=rows.filter(r=>r[1]===group);
   return byRow('그룹 번호로 다시 분류하기','지령 뒤의 숫자와 그룹 칸의 번호는 달라요. 기준 지령 '+rows[0][0]+'도 한 개로 세세요.',
    rows.map(([key,g])=>row(key,'그룹 '+g,g===group?'포함':'제외',g===group?yes:'')),match.length+'개',match.map(a=>a[0]).join(', ')+'까지 모두 '+match.length+'개입니다.')
  }
  if(code&&j===20){
   const [key,,v]=record[3][0];
   return make('기능에서 가공 순서 찾기',codeLabel+'기준 지령 '+key+'부터 보고 작업 이름이 같은 칸을 찾아요.',
    rows.map(([a,val])=>row(a+'칸',val,from(val,1),val===v?yes:'')),label(v),key+'의 기능은 '+v+'입니다.',matchPic(rows.map(([a,val])=>[a+'칸',from(val,1)]),['작업 위치','지령']))
  }
  if(j===10||j===25){
   const hits=keys.map(x=>label(from(x))).sort();
   return make('두 조건을 두 카드에 연결하기',j===10?'두 조건을 하나씩 읽고 대응하는 카드에 각각 표시하세요.':'각 줄에서 두 조건 중 한 가지라도 맞으면 남겨요. 한 줄이 둘을 모두 만족할 필요는 없어요.',
    rows.map(([a,x])=>row(a+' 카드',x,hits.includes(a)?from(x,1)+' · 선택':'해당 없음',hits.includes(a)?yes:'')),hits.join('·'),'표에서 고른 기호를 위에서부터 읽으면 '+hits.join('·')+'입니다.',
    matchPic(keys.map(x=>[x,label(from(x))+' 카드']),['찾는 조건','기호']))
  }
  if(j===17&&!code){
   const data=rows.map(([a,x])=>[a,from(x)]),key=label(from(keys[0],1));
   return make('같은 결과가 있는 행 찾기','먼저 「'+keys[0]+'」에 맞는 조건을 찾으세요. 그 조건 앞에 쓰인 행 기호가 답입니다.',
    rows.map(([a,x],i)=>row(a+'행',x,data[i][1],a===key?yes:'')),key,'',matchPic(data,['행 기호','조건에 맞는 결과']))
  }
  if(j===23){
   const r=keys.map(x=>[x,from(x,1),label(from(x,1))]);
   return make('결과에서 시작해 행으로 돌아가기','표의 위아래 순서가 아니라 문제에서 제시한 순서대로 찾아요.',
    r.map(([y,x,a],i)=>row((i+1)+'번째',y+' → '+x,a+'행',yes)),r.map(a=>a[2]).join(' → '),'',matchPic(r.map(([y,,a])=>[y,a+'행']),['찾는 결과','표 위치']))
  }
  if(j===20||code&&j===17){
   const groupBits=bits&&pairsFor[0][0].includes('→');
   const valid=([a,b])=>groupBits?'입력 ['+a+'] / 출력 ['+b+']':a+(code?' · ':' → ')+b;
   const entries=Array.from(new Set(q.choices.map(x=>x.split(' ｜ ')[0])));
   const right=entries.find(v=>pairsFor.some(x=>eq(valid(x),v)));
   const lines=entries.map(v=>{
    const x=groupBits?v.match(/^입력 \[(.+?)\]/)?.[1]:v.split(code?' · ':' → ')[0];
    const correct=from(x);
    return row(eq(v,right)?'일치':'대조',v,correct?'기준 · '+correct:'기준표 밖',eq(v,right)?yes:no)
   });
   return make('앞부분을 고정하고 뒷부분 확인',codeLabel+'각 보기에서 앞부분은 그대로 두고 뒤에 와야 할 값을 대조합니다.',lines,right,'앞과 뒤가 모두 맞는 연결만 선택하세요.',decisionPic(q,c,entries,right))
  }
  const reverse=[6,12].includes(j)||j===4&&code||j===11&&bits;
  const targets=code&&j===18?[p.match(/다른 그룹의 지령 (\S+?)의 기능/)[1]]:keys;
  const data=targets.map(x=>[x,from(x,+reverse)]);
  if(!data.length||data.some(r=>r[1]==null))return;
  const result=data.map(v=>v[1]).join(' / ');
  const signal=bits&&data.length===1;
  const headers=bits?reverse?['출력','입력']:['입력','출력']:code&&!doc(q).includes('관련 실습')?reverse?['기능','지령']:['지령','기능']:reverse?['결과','조건']:['조건','결과'];
  const r=data.map(([a,b],i)=>row((i+1)+'번째',a,b,yes));
  const title=bits?'입력과 출력의 짝 확인하기':reverse?'결과에서 조건으로 거꾸로 찾기':data.length>1?'빈칸 순서대로 한 쌍씩 찾기':'조건과 결과를 한 줄로 잇기';
  const help=bits?c.rule:doc(q).includes('관련 실습')?doc(q)+'에서 '+headers[0]+' 쪽부터 짚어 보세요.':codeLabel+headers[0]+'부터 찾고 같은 줄의 '+headers[1]+' 쪽으로 이동해요.';
  if(signal){
   const [input,output]=reverse?[data[0][1],data[0][0]]:data[0];
   const a=input.split(' → '),b=output.split(' → ');
   if(a.length===1){
    const lines=binaryDetail(c.id,input,output);
    if(lines.length)return make('한 묶음의 수를 변환하기',c.rule,lines,result,(reverse?'위 계산을 거꾸로 확인하면 입력은 ':'변환 결과는 ')+result+'입니다.',matchPic([[input,output]],['입력','출력']))
   }
   if(a.length===b.length&&a.length>1){
    const detail=a.map((v,i)=>row((i+1)+'번째','입력 '+v,'출력 '+b[i],yes));
    return make(title,help,detail,result,(reverse?'입력':'출력')+' 쪽을 순서대로 읽으면 '+result+'입니다.',pulses(input,output))
   }
  }
  if(data.length===1){
   const other=pairsFor.find(a=>q.choices.some(v=>eq(v.split(' ｜ ')[0],a[+!reverse]))&&!eq(result,a[+!reverse]));
   if(other){
    const a=other[+reverse],b=other[+!reverse];
    r.unshift(row('구별하기',a,b+'에 해당',no));
    data.unshift([a,b])
   }else r.unshift(row('출발점',headers[0]+'에서 찾을 내용',targets[0]))
   r[r.length-1].label='찾은 짝'
  }
  return make(title,help,r,result,data.length>1&&targets.length>1?'빗금 앞뒤의 순서는 '+result+'입니다.':'',matchPic(data,headers))
 }
 function reason(q,c){
  const n=slot(c.j),key=primary(q),rows=c.rows,k=q.caseKey;
  if(k==='gear'){
   return make('맞물리는 곳마다 회전 방향 바꾸기','기어 하나를 건널 때마다 회전 방향은 반대가 됩니다. 처음과 끝의 잇수는 그대로예요.',[
    row('기존','입력 → 중간 → 출력','두 번 반대이므로 입력과 같은 방향'),
    row('변경','입력 → 출력','한 번 반대이므로 입력과 반대 방향'),
    row('속도','입력 잇수 ÷ 출력 잇수','두 기어의 잇수비는 그대로',yes)
   ],key,'회전 속도의 크기와 회전 방향은 나눠 비교하세요.',matchPic([['두 번 맞물림','입력과 같은 방향'],['한 번 맞물림','입력과 반대 방향']],['경로','출력축']))
  }
  if(k==='db')return make('중복 없이 설비 이름 고치기','설비 한 대에 여러 검사 기록이 연결될 수 있어요. 어느 값이 계속 같은지부터 찾으세요.',[
   row('변하지 않음','설비를 구별하는 번호','검사 기록과 연결하는 열'),
   row('변경 대상','설비의 이름','설비 표의 해당 행만 수정',yes),
   row('다시 조회','두 표의 설비번호를 맞춤','검사마다 같은 새 이름이 보임')
  ],key,'검사마다 이름을 복사해 두면 하나만 고쳤을 때 서로 다른 이름이 남을 수 있어요.',matchPic([['검사 기록 1','같은 설비번호'],['검사 기록 2','같은 설비번호']],['검사 표','설비 표 연결 기준']));
  if(k==='evidence'&&(n===0||n===3)||k==='talk'&&n===3){
   const numbers=nums(doc(q)),talk=k==='talk';
   const [[,a,u],[,b,v]]=talk?[['',numbers[0],numbers[1]],['',numbers[0],numbers[2]]]:rows;
   const x=+(u/a*100).toFixed(5),y=+(v/b*100).toFixed(5);
   const lines=[row('변경 전',u+' ÷ '+a+' × 100',x+'%'),row('변경 후',v+' ÷ '+b+' × 100',y+'%')];
   if(talk)lines.push(row('관찰 범위','한 조, 같은 검사 수','다른 조로 넓혀 말할 수 없음',yes));
   else if(n===0)lines.push(row('건수 확인',u+'건과 '+v+'건','건수가 같아도 전체 수가 달라짐',yes));
   else lines.push(row('비율 차이',x+'% − '+y+'%',num(x-y)+'%p'),row('상대 감소율',num(x-y)+' ÷ '+x+' × 100',num((x-y)/x*100)+'%',yes));
   return make('누락된 수와 누락률 나눠 읽기','분모는 확인한 전체 수예요. 누락 건수를 해당 시점의 전체 수로 나눈 다음 100을 곱합니다.',lines,key,'막대가 짧아진 비율과 두 백분율 사이의 차이는 나누어 읽어요.',bars(['변경 전','변경 후'],[x,y],'%'))
  }
  if(k==='evidence'&&n===2)return make('조건 한 가지씩 바꾸기','담당자와 작업 방식을 동시에 바꾸면 무엇 때문에 결과가 달라졌는지 알 수 없어요.',[
   row('고정','담당자와 작업 난이도','비슷한 조건을 유지'),
   row('바꿀 것','기존 방식과 새 방식','같은 사람이 번갈아 시험',yes),
   row('비교','각 방식의 누락 수 ÷ 검사 수','같은 기준으로 누락률 비교')
  ],key,'',matchPic([['같은 담당자','기존 방식'],['같은 담당자','새 방식']],['고정한 조건','바꿔 볼 조건']));
  if(k==='evidence'&&n===4){
   const t=nums(doc(q)),stamp=(h,m)=>h+'시 '+String(m).padStart(2,'0')+'분';
   const [h,m,delay,h2,m2]=t,min=h2*60+m2-delay,correct=stamp(Math.floor(min/60),min%60);
   return make('시계 오차와 설비 식별 분리하기','영상 시계가 앞서 간 분만큼 빼면 실제 시각을 알 수 있어요.',[
    row('영상 보정',stamp(h2,m2)+' − '+delay+'분',correct),
    row('기록 대조',stamp(h,m)+' / '+correct,'멈춘 시각 일치',yes),
    row('설비 확인','설비 번호 등 식별 정보가 없음','같은 설비인지는 보류')
   ],key,'시각이 같은 것만으로 대상을 확정할 수 없어요.',matchPic([[stamp(h2,m2),correct]],['영상 시계','보정 후']))
  }
  if(k==='talk'&&n===2)return make('누가 무엇을 바꿨는지 찾기','배경과 결과 사이에 들어갈 본인의 행동을 찾으세요.',[
   row('사람','질문에서 묻는 대상','팀 전체가 아닌 발표자'),
   row('행동','누락된 줄을 찾음','대조하는 열을 추가'),
   row('근거','누가 어느 부분을 바꾸었는가','수정한 사람과 내용이 남은 이력',yes)
  ],key,'',matchPic([['본인의 역할','변경 이력'],['변화한 결과','전후 집계']],['확인할 내용','자료']));
  const talk=k==='talk';
  return make('서로 다른 주장에 근거 붙이기','내가 수정했다는 말과 결과가 좋아졌다는 말은 따로 확인해야 해요.',[
   row('담당자','누가 어느 부분을 바꿨나?',talk?'작성 이력':'작업별 변경 이력'),
   row('결과','실제로 얼마나 달라졌나?',talk?'전후 대조표':'원래 측정 자료와 팀 결과 비교'),
   row('범위','두 자료가 모두 있는가?','역할과 결과를 각각 검증',yes)
  ],key,'결과 수치만으로는 누가 수정했는지 알 수 없어요.',matchPic([['본인 기여','변경 이력'],['성과','측정 결과 비교']],['질문','근거']))
 }

 // 도면과 자동화 수업에서 학생이 직접 살펴볼 위치와 비교 기준.
 const look=[
 '정면에 폭과 높이, 평면에 폭과 깊이를 적어요.|두 그림에서 이름이 같은 변을 선으로 이어 보세요.',
 '8 Js9를 크기와 공차로 나눠요.|8은 기준 폭이고 Js는 공차 위치, 뒤의 9는 등급이에요. 깊이 치수의 양 끝도 따로 확인하세요.',
 '구멍의 가장자리가 아니라 중심에 점을 찍어요.|중심을 이은 원의 지름을 반으로 나누면 축부터의 거리이고 한 바퀴는 360°예요.',
 '괄호로 묶인 전체 길이를 따로 표시하세요.|이어진 구간만 더하고 괄호 속 수는 합과 대조할 때 써요.',
 '구멍 지시에서 개수와 Ø 뒤의 숫자를 분리해요.|크기가 같아도 끝이 막혔는지 관통했는지는 따로 봐야 해요.',
 '도면 위의 기준선과 실제 길이를 같은 단위로 적어요.|출력 길이 ÷ 실제 길이로 배율을 구해요. 1대1이면 두 길이가 같아요.',
 '온도계에서 돌아오는 값과 설정한 목표를 나눠 적어요.|이 모형의 편차는 목표에서 실온을 뺀 값이에요. 양수면 목표에 못 미친 상태예요.',
 '현재 단계와 그 단계를 끝내는 신호를 표시하세요.|시간이 지나도 지정한 전환 조건이 맞지 않으면 현재 단계를 유지해요.',
 '동력을 쓰는 기기와 동력을 연결하는 기기를 따로 짚어요.|M은 전동기, MC는 전자 접촉기, PL은 표시등이에요.',
 '누르기 전과 동작한 뒤의 길을 각각 그려요.|a접점은 동작하면 닫히고 b접점은 열려요. c접점은 공통 단자의 연결 상대가 바뀌어요.',
 '전류가 지나갈 수 있는 길을 손가락으로 따라가요.|직렬은 모든 길이 이어져야 하고 병렬은 한 갈래 이상 이어지면 돼요.',
 '밸브의 외부 연결구와 사각형 칸 수를 나눠 세요.|P는 공급, A와 B는 작동부 연결, R과 S는 배기입니다.',
 '누르는 동안의 길과 손을 뗀 뒤의 길을 나란히 보세요.|기동 버튼을 놓은 뒤에는 유지 접점이 길을 만들어요. 두 길 앞이 끊기면 모두 멈춰요.',
 '한쪽 코일이 켜진 장면에서 반대쪽 회로를 따라가요.|상대 코일의 b접점은 전기적 차단에 쓰고 기구가 직접 막으면 기계적 차단이에요.',
 '병렬 분기를 먼저 한 값으로 만들고 정지 조건을 확인해요.|한 갈래가 이어져도 그 뒤의 정지 조건이 길을 끊으면 출력은 0이에요.',
 '입력 앞에 직전 상태를 한 칸 더 적어요.|0에서 1로 올라간 곳만 한 번씩 세세요. 1이 계속되면 새로 세지 않아요.',
 '과부하 신호가 제어 회로의 어느 접점에 전달되는지 찾아요.|계전기가 감지하고 접촉기가 전동기 전원 경로를 여닫는 역할을 나눠요.',
 '버튼에서 제어기를 거쳐 표시등까지 화살표를 그려요.|상태를 읽는 입력, 조건을 따지는 연산, 기기로 보내는 출력 순으로 나눠요.',
 '명령이 사다리 모양인지 문장인지 살펴요.|표현 언어와 다음 단계로 넘어가게 하는 조건은 서로 다른 정보예요.',
 '실제 기기 이름을 표에서 찾고 그 행의 주소까지 따라가요.|이 수업표에서 X는 입력, Y는 출력입니다. 뒤의 번호만 보고 짝을 정하면 안 돼요.',
 '첫 조건, 병렬 갈래, 마지막 코일을 그림에서 나눠요.|처음은 LOAD, 병렬은 OR, 마지막 결과를 보내는 명령은 OUT이에요.',
 '단위가 시간인지 횟수인지 일반 수치인지 확인해요.|T는 시간, C는 횟수, D는 저장할 숫자에 써요.',
 '버전 이름을 확인한 뒤 같은 입력을 같은 순서로 넣어 봐요.|단계마다 예상한 값과 관찰한 값을 한 칸씩 맞춰야 달라진 곳을 찾을 수 있어요.',
 '입력이 켜진 때와 꺼진 때를 시간선에 각각 표시해요.|어느 순간부터 기다려야 하는지 정한 뒤 지연 시간을 더하세요.',
 '한 단계에서 움직이는 실린더와 멈춘 실린더를 구분해요.|이동시키는 명령과 이동을 마친 뒤 들어오는 감지 신호를 구분하세요.',
 '명령을 내린 시점 앞의 조건부터 확인해요.|입력 주소, 판단 결과, 동작 순서 중 처음 예상과 갈린 지점을 찾으세요.',
 '제어기의 출력 표시와 실제 움직임을 서로 다른 줄에 적어요.|출력이 켜진 사실만으로 이동이 끝났다고 볼 수 없어요.',
 '모의 실행의 예상값과 관찰한 값을 같은 번호에 맞춰요.|화면에서 시험한 범위와 실제 부하를 확인해야 하는 범위를 구분해요.',
 '정지 해제, 초기화 완료, 새 기동 입력에 따로 표시해요.|이 수업 모형에서는 마지막으로 필요한 조건까지 갖춘 때를 읽어요.',
 '부품 이름과 그 부품을 자른 방향을 먼저 확인해요.|어느 규격인지 찾는 일과 길이 방향 단면에 빗금을 넣는 판단을 나눠요.',
 '용지의 긴 변과 짧은 변에 해당하는 구역을 나눠요.|구역 개수는 칸으로, 길이와 여백은 mm로 읽어요.',
 '모양이 실선으로 잘 보이는 방향을 찾으세요.|구멍 축을 따라 보면 입구가 원으로 보이고 옆에서 보면 깊이 방향을 볼 수 있어요.',
 '절단선 양 끝의 문자와 화살표를 따로 짚어요.|선은 자르는 위치, 화살표는 보는 방향, 문자는 대응하는 단면 이름이에요.',
 '측정한 값과 허용된 Ra 값을 같은 단위로 맞춰요.|상한을 넘는지 먼저 보고 차이는 큰 값에서 작은 값을 빼요.',
 '표제란에서 이름과 식별 번호, 변경 표시를 나란히 찾아요.|같은 품명이라도 도번과 개정이 같은지 다시 확인해요.',
 '도면 오른쪽 아래에서 번호 칸과 개정 칸을 짚어요.|도번의 일부가 비슷해도 번호 전체와 개정을 각각 대조해요.',
 '출고 기록 옆에 검사에 쓴 도면을 놓아요.|도번이 먼저 맞아야 같은 도면의 개정을 비교할 수 있어요.',
 '작업 번호와 품번을 먼저 맞춰요.|같은 작업의 계획 수량에서 실제 수량이 얼마나 달라졌는지 확인해요.',
 '종이에서 잰 길이 옆에 척도 1대몇인지 적어요.|실물로 돌아갈 때는 분모를 곱하고 도면에 줄여 그릴 때는 나눠요.',
 '인쇄 설정값과 출력된 기준선을 나란히 적어요.|출력된 길이를 원래 설정한 길이로 나누면 인쇄 비율이에요.',
 '두 선에 공통인 부분이 한 점인지 구간인지 보세요.|겹친 구간에서는 보이는 윤곽과 숨은 모서리의 우선순위를 따져요.',
 '모서리가 보이기 시작하고 끝나는 곳에 표시하세요.|가리는 범위가 끝나는 지점부터 선의 종류가 바뀔 수 있어요.',
 'Ø는 중심을 가로지르는 전체 길이이고 R은 중심에서 끝까지예요.|모두 반지름으로 바꿔 비교하면 Ø 뒤의 수는 반으로 줄어요.',
 '전체 치수 아래에 겹치지 않는 구간을 나열해요.|빠진 구간은 전체에서 이미 아는 구간만 빼서 찾아요.',
 '암나사 구멍에서 작은 원과 큰 원을 짚어요.|안지름과 바깥지름을 확인한 뒤 위치별로 선의 굵기를 대조해요.',
 '키의 호칭에서 폭, 높이, 길이를 순서대로 봐요.|핀은 조립 위치를 맞추는지 이탈을 막는지 구분해요.',
 '구동과 종동 기어의 잇수를 구분해 적어요.|같은 시간 동안 맞물리는 이의 수는 같아요. 한 번 맞물릴 때 방향은 반대예요.',
 '입력축부터 출력축까지 맞닿은 곳마다 표시해요.|두 번 맞물리면 방향이 두 번 바뀌어 처음 방향과 같아져요.',
 '지시선이 가리키는 곳을 먼저 찾으세요.|같은 구멍이 몇 곳인지 개수와 지름을 구분해서 읽어요.',
 '바뀐 지시 한 곳씩 이전 도면과 대조해요.|수량과 지름이 같아도 구멍이 관통하는지 다시 봐요.',
 '좌표를 잴 기준점을 먼저 고르세요.|가로 이동량은 X, 세로 이동량은 Y의 차로 계산해요.'
 ];
 const drawing=[
 '제3각법에서는 물체를 보는 쪽과 그림이 놓이는 쪽이 같아요.','기준으로 삼을 정면을 고르고 위에서 본 모습과 옆에서 본 모습을 배치해요.','두 그림에 공통인 변을 연결하면 빠진 치수 방향을 알 수 있어요.','오른쪽과 왼쪽에서 각각 바라볼 때 가까운 면을 다시 정해요.','투상선은 투상면에 수직입니다. 시선과 평행한 선분은 한 점에 겹쳐요.','눈금선 개수가 아니라 두 끝 사이의 칸 수를 세어요.',
 '절단면에서 빈 구멍을 지우고 재료가 남은 자리만 표시해요.','대칭 중심선을 경계로 겉모양과 안쪽을 나눠요.','구멍 두 가장자리 사이의 중심선 한 개가 어느 구멍에 속하는지 짚어요.','부분단면을 나누는 선은 실제 모서리와 구분해야 해요.','꺾인 절단면은 펼쳐 보이므로 원래 각도는 절단 위치에서 읽어요.','얇은 두 부재가 맞닿을 때 나눠 보이는 경계를 찾으세요.','같은 문자끼리 짝지은 뒤 화살표가 가리키는 쪽을 봐요.','길이 방향으로 자른 축과 축을 둘러싼 부품을 따로 봐요.','가운데 대칭선을 짚고 한쪽 치수와 전체 치수를 구분해요.',
 '등각도의 세 축에 같은 척도를 쓰고 원이 놓인 면의 기울기를 보세요.','먼저 깊이 축을 찾고 그 축에 적용한 비율로 바꿔요.','실제 깊이와 그려진 깊이의 비율부터 확인하세요.','기울어진 면을 똑바로 볼 때의 길이와 투상된 길이를 구분해요.','깊이 방향을 그대로 그리면 카발리에, 반으로 그리면 캐비닛이에요.','눈높이 선에 소실점을 표시하고 멀어지는 모서리의 방향을 보세요.','옆면을 이어 놓으면 가로 길이 합은 밑면 둘레와 같아요.','관찰할 면과 나란한 보조 투상면을 고르면 실제 모양이 보여요.','접는 모서리를 축으로 옆 칸을 올려 같은 자리에 겹치는지 보세요.',
 '표면이 하는 역할과 거칠기 수치의 크기를 연결하세요.','먼저 화살표 끝으로 이음을 찾고 어느 기준선에 기호가 놓였는지 확인해요.','용접 단면의 크기와 한 구간의 길이, 반복 수를 따로 적으세요.','지시선 끝이 닿은 면을 찾고 그 면의 기준만 적용해요.','기호에 붙은 원이 재료를 깎아도 된다는 의미인지 확인하세요.','재료 기호의 두 자리 수를 읽고 이 수업의 탄소량 표시 기준을 적용해요.','재료 이름과 강도 숫자, 강도 단위를 나누어 대조해요.','선종류 무늬의 한 주기 길이와 인쇄된 선의 길이를 비교하세요.'
 ];

 function lessonFacts(q,c){
  const items=typeof pageDrills!=='undefined'?pageDrills[c.sid]:null;
  if(!items||c.j>=3)return;
  const item=items[c.j],p=q.prompt,a=primary(q),readGrid=s=>(s||'').startsWith('grid ')?s.split(' ').slice(2).map(r=>r.replaceAll('_',' ').split(',')):[];
  if(c.code){
   const [cmd,g,job]=c.record[3][0],group='그룹 '+g;
   const grid=readGrid(item[4]);
   if(c.j===0)return make('지령 번호와 그룹 구별',c.record[2]+'의 같은 행을 가로로 읽어요. G 뒤 숫자를 그룹 칸에 그대로 옮기지 않아요.',[
    row('지령 확인',cmd,job),row('분류 확인',cmd+'의 그룹 칸',group,yes)
   ],group,'',matchPic([[cmd,group]],['지령','분류 번호']));
   if(c.j===1&&grid.length)return make('요구 작업에서 행으로',cmd+'의 기능은 '+job+'입니다. 표에서 이 기능을 가리키는 작업을 찾아요.',
    grid.map(([l,...v])=>row(l+'행',v.join(' '),l===a?cmd+'에 해당':'다른 작업',l===a?yes:'')),a,'',matchPic(grid.map(([k,...s])=>[k+'행',s.join(' ')]),['위치','작업']));
   if(c.j===2){
    const list=item[4]?.startsWith('flow ')?item[4].slice(5).split(' '):[];
    if(list.length&&p.includes('서로 다른 그룹 수')){
     const groups=q.ex.match(/각각 ([0-9, ]+)/)?.[1]?.split(', ');
     if(groups?.length===list.length)return make('그룹 번호를 한 번씩만 세기','코드의 숫자 대신 수업표의 그룹 번호를 확인하세요. 같은 그룹이면 한 번만 세요.',list.map((s,i)=>row(s,'분류표 대조','그룹 '+groups[i],yes)),new Set(groups).size+'개','',matchPic(list.map((s,i)=>[s,groups[i]]),['지령','그룹']))
    }
    if(list.length&&p.includes('그룹별 마지막')){
     const same=[...q.ex.matchAll(/(G\d+(?:\.\d+)?)/g)].slice(0,2).map(m=>m[1]);
     const kept=list.filter(x=>same.includes(x)),key=kept.at(-1);
     return make('같은 그룹의 마지막 카드',cmd+'의 그룹은 '+g+'입니다. 다른 그룹의 지령이 뒤에 나와도 이 그룹을 지우지 않아요.',
      list.map((x,i)=>row((i+1)+'번',x,same.includes(x)?x===key?'마지막까지 남음':'뒤에서 교체':'다른 그룹',x===key?yes:'')),key,
      '같은 그룹만 읽으면 '+kept.join(' → ')+'입니다.',matchPic(list.map((x,i)=>[(i+1)+'번 '+x,same.includes(x)?group:'다른 그룹']),['나온 순서','분류']))
    }
    if(list.length&&p.includes('횟수')){
     const hits=list.filter(x=>x===cmd);
     return make('한 줄씩 지령 세기','이 연습에서는 '+group+'의 지령이 다음 줄로 이어지지 않아요. '+cmd+'가 직접 쓰인 블록에만 표시해요.',
      list.map((v,i)=>row((i+1)+'번',v,v===cmd?'한 번 셈':'제외',v===cmd?yes:'')),hits.length+'회','',matchPic(list.map((v,i)=>[(i+1)+'번',v]),['블록','기재된 지령']))
    }
   }
  }
  const term=p.match(/‘(.+?)’/)?.[1];
  if(!term)return;
  const defs=items.map(([task,opts,pos,why,spec])=>{
   const v=opts[pos].split(' ｜ ')[0],name=task.match(/‘(.+?)’/)?.[1];
   if(!name)return;
   if(task.includes('에 맞는 항목은?'))return [name,v];
   if(task.includes('에 해당하는 사례는?'))return [v,name];
   if(task.includes('에 해당하는 행은?')){
    const data=readGrid(spec).find(z=>z[0]===v);
    if(data)return [data.slice(1).join(', '),name]
   }
  }).filter(Boolean);
  const selected=x=>defs.find(v=>eq(v[0],x))?.[1];
  if(c.j===2&&p.includes('에 해당하는 행은?')){
   const raw=readGrid(item[4]),table=raw.map(([l,...data])=>[l,data.join(', '),selected(data.join(', '))]);
   if(table.length<2||table.some(r=>!r[2]))return;
   const answer=table.find(z=>eq(z[2],term))?.[0];if(!answer)return;
   return make('표의 각 줄에 이름 붙이기','각 행의 사례를 읽고 알맞은 이름을 붙여요. 「'+term+'」와 같은 줄의 왼쪽 기호를 골라요.',
    table.map(([l,x,y])=>row(l+'행',x,y,l===answer?yes:'')),answer,'',matchPic(table.map(([a,,v])=>[a+'행',v]),['위치','분류 결과']))
  }
  if(!defs.length||c.j>1)return;
  const reverse=c.j===1,ref=defs.find(z=>eq(z[+reverse],term));
  if(!ref)return;
  const data=defs.map(z=>reverse?[z[1],z[0]]:z);
  if(data.length<2)return;
  return make('사례와 이름을 짝지어 보기','먼저 찾을 말은 「'+term+'」입니다. '+(reverse?'그 이름에 알맞은 사례를 찾으세요.':'그 사례를 가리키는 이름을 찾으세요.'),
   data.map(([x,y])=>row(eq(x,term)?'해당':'비교',x,y,eq(x,term)?yes:'')),ref[+!reverse],'',matchPic(data,reverse?['이름','사례']:['사례','이름']))
 }
 function specific(q,c){
  const {id,j}=c,key=primary(q),t=(a,b,r)=>row(a,b,r,yes);
  if(id===0){
   const views=[['정면도','폭과 높이'],['평면도','폭과 깊이'],['좌측면도','깊이와 높이']];
   if(j<3){
    const test=[[0,1],[0,2],[1,2]][j];
    return make('두 그림에 함께 나타나는 치수','각 그림의 가로와 세로 치수를 적어요. 두 줄에서 같은 치수를 찾으세요.',[
     ...test.map((i,n)=>row((n+1)+'번',...views[i])),t('겹치는 말','두 줄에서 같은 치수',key)
    ],key,'',viewPic())
   }
   if(j===16)return make('정면도에서 시선 옮기기','가운데 정면도를 기준으로 ㉠과 ㉡의 방향을 차례로 읽어요.',[t('㉠ 위','물체 위에서 내려다봄','평면도'),t('㉡ 왼쪽','물체의 왼쪽에서 바라봄','좌측면도')],key,'',viewPic());
   if(j===35)return make('옆면 두 변을 반으로','정면의 폭 60은 우측면의 가로 길이가 아니에요. 깊이와 높이를 각각 축척에 맞춰요.',[row('가로','42 ÷ 2','21 mm'),row('세로','35 ÷ 2','17.5 mm'),t('순서','가로 × 세로',key)],key,'',viewPic())
  }
  if(id===2&&j!==35){
   const cases=[['안쪽 지름','57 ÷ 2','28.5 mm'],['구간 수','360° ÷ 3','120°'],['지름 차','(100 − 57) ÷ 2','21.5 mm'],['바깥 지름','100 ÷ 2','50 mm']];
   const [name,expr,result]=cases[j===16?3:j];
   const fig=plot('동심원 두 개와 각 원의 반지름 비교',136,circle(77,67,60,'#1d3953',cool)+circle(77,67,34,'#102538',warm)+path('M77 67H137',cool,2)+path('M77 67V33',warm,2)+txt(226,54,'바깥 지름 100 mm',cool)+txt(226,83,'안쪽 지름 57 mm',warm));
   return make('구멍 중심이 놓인 원 읽기',look[2].split('|')[0],[row('기준',name,j===1?'한 바퀴를 세 구간으로':'반지름은 지름의 절반'),t('계산',expr,result)],key,'',j===1?'':fig)
  }
  if(id===6&&j===35)return make('목표와 실온 차이로 상태 읽기','매 시점에 60에서 실온을 빼요. 경계 사이에 있으면 바로 앞 상태를 이어 갑니다.',[
    row('첫째','60 − 57 = +3','가열 시작 · 1'),row('둘째','60 − 61 = −1','이전 상태 유지 · 1'),t('셋째','60 − 62 = −2','중지 경계 · 0')
  ],key,'',matchPic([['57 ℃','가열'],['61 ℃','유지'],['62 ℃','중지']],['측정값','동작']));
  if(id===7&&j===35)return make('정상 조건과 실제 신호 대조','두 입력이 모두 1이어야 통과하는 AND와 하나만 1이어도 통과하는 OR를 비교해요.',
   ['00','10','01','11'].map((s,i)=>row('LD '+s,'정상 '+Number(i===3),'기록 '+Number(i!==0),[1,2].includes(i)?no:yes)),key,'한 신호만 켜진 10과 01에서도 통과했어요. 둘 중 하나만 1이어도 허용하는 OR입니다.',matchPic([['00','0'],['10','1'],['01','1'],['11','1']],['입력 LD','관찰한 허가']));
  if(id===10&&j===35)return make('괄호에 따른 출력 비교','입력 001은 A=0, B=0, C=1이에요.',[row('원회로','(0 AND 0) OR 1','0 OR 1 = 1'),row('사본','0 AND (0 OR 1)','0 AND 1 = 0'),t('차이','맨 앞의 0이 막는 범위','사본에서는 전체가 차단')],key,'',matchPic([['원회로','출력 1'],['사본','출력 0']]));
  if(id===15&&j===35)return make('입력 앞에 0을 붙여 상승 찾기','지금까지 센 개수는 2개예요. 연속한 1은 처음만 세요.',[row('2주기','0 → 1','2 + 1 = 3'),row('6주기','0 → 1','3 + 1 = 4'),t('9주기','0 → 1','4 + 1 = 5 · 설정 도달')],key);
  if(id===17&&j===35)return make('네 번 읽은 순간만 남기기','두 펄스 3~7 ms와 15~19 ms 안에 읽는 순간이 들어가는지 표시해요.',
   [0,8,16,24].map(n=>row(n+' ms',n===16?'두 번째 펄스 안':'펄스 밖',n===16?'1로 상승':'0',n===16?yes:'')),key,'입력열은 0010이고 0에서 1이 된 곳은 한 번입니다.',matchPic([['0 ms','0'],['8 ms','0'],['16 ms','1'],['24 ms','0']],['읽는 시각','기록']));
  if(id===20&&j===35)return make('명령 한 줄마다 결과 적기','직전 출력 Y0의 값은 1이에요. NOT은 입력을 반대로 읽어요.',[
   row('LOAD','X0 읽기','0'),row('OR','0 OR 1','1'),row('AND NOT','1 AND (NOT 1)','1 AND 0 = 0'),t('OUT','현재 결과를 Y0에 보냄','0')
  ],key);
  if(id===23&&j===35)return make('매번 처음부터 3초 재기','입력이 0이면 기다린 시간은 사라져요. 켜진 각 구간의 시작에 다시 3초를 더해요.',[
   row('0~2초','2초로는 부족','출력 0초'),row('4~10초','4 + 3 = 7초에 시작','10 − 7 = 3초'),row('12~16초','12 + 3 = 15초에 시작','16 − 15 = 1초'),t('합계','3초 + 1초','4초')
  ],key,'',matchPic([['0~2초','켜지지 않음'],['4~10초','7~10초'],['12~16초','15~16초']],['입력','출력']));
  if(id===28&&j===35)return make('필요한 마지막 조건 확인','이 모의 순서에서 운전 허가 시점은 세 조건이 전부 갖춰진 뒤예요.',[
   row('0초','정지 해제','초기화 전'),row('4초','초기화 완료','새 기동 전인데 출력 켜짐',no),t('6초','새 기동 입력','6 − 4 = 2초 차이')
  ],key);
  if(id===32&&j===35)return make('절단 위치를 고정한 채 시선 바꾸기','A–A를 그대로 두고 화살표만 바꿔 볼게요.',[
   row('그대로','절단선이 지나는 자리','잘라 낸 면의 위치는 동일'),t('변경','반대편에서 바라봄','절단면 뒤로 보이는 부분이 달라질 수 있음')
  ],key,'',plot('같은 선을 위쪽과 아래쪽에서 바라보는 모습',112,rect(28,37,264,36,'#21445b',faint)+path('M18 55H302',warm,2,'8 4')+path('M94 4V32l-6 -7m6 7 6 -7M222 106V78l-6 7m6 -7 6 7',cool,3)+txt(201,22,'위에서 보기')+txt(116,98,'아래에서 보기')));
  if(id===46&&j<3)return make('잇수와 회전 방향을 따로 보기','24잇 기어와 36잇 기어가 한 번 맞물려요.',[
   row('잇수','36잇 쪽이 한 바퀴 도는 데 더 많은 이가 필요','같은 시간에 더 적게 회전'),
   j===1?row('속도','90 × 24 ÷ 36','60 rpm'):row('방향','맞물림 한 번','서로 반대 방향'),
   t('선택',j===2?'구동이 반시계 방향일 때':'질문이 요구한 값',key)
  ],key,'',bars(['구동','종동'],[24,36],'잇'));
 }

 function intro(q,c){
  const special=specific(q,c)||lessonFacts(q,c);
  if(special)return special;
  const {id,j}=c,answer=primary(q);
  const p=trim(q.prompt.split(' · ').at(-1)),theme=c.record[2];
  const script=look[id]?.split('|'),drawingTip=drawing[id-51];
  const fig=String(q.family||'').match(/aria-label="([^"]+)"/)?.[1]?.replaceAll('_',' ').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').replaceAll('&quot;','"');
  const ex=trim(q.ex.split(' 추가 기록은 ')[0].replace(/ 이 조건에 맞는 답은 .*?이다\.$/,''));
  const clean=ex.startsWith(answer+' · ')?ex.slice(answer.length+3):ex;
  const sections=clean.split(/(?<=다\.|요\.)\s+/).filter(Boolean);
  const note=LessonReason.note(q),formula=note.match(/계산식은 (.+?) = /)?.[1];
  const title=c.code?'지령과 기능을 함께 읽기':j===35?'조건을 나누어 검토하기':fig?'그림에서 판단 근거 찾기':formula?'단위부터 맞춰 계산하기':'단서에서 결론까지';
  const lines=[],example=doc(q);
  const clues=p.replace(/\?$/,'').split(/(?<=다\.|요\.)\s+/);
  const last=clues.at(-1);
  const guide=script?.[0]||drawingTip||(c.code?c.record[2]+'에서 코드와 기능을 먼저 연결한 뒤 다음 블록에 남아 있는 조건을 보세요.':
   j===35?'마지막으로 요구한 값을 확인한 다음, 각 조건을 따로 적용하고 순서대로 합쳐 보세요.':
   fig?'그림에서 먼저 이름과 단위를 짚어요. 빈칸이 있으면 같은 행과 같은 열의 표시를 함께 읽어 보세요.':
   '‘'+theme+'’ 문제예요. 보기를 가리고 주어진 조건에서 알 수 있는 사실을 먼저 말해 보세요.');
  let picture='';
  if(fig&&fig.length<=164)lines.push(row('그림',fig,clues.length>1?clues[0]:last));
  else if(clues.length>1)lines.push(row('주어진 것',clues.slice(0,-1).join(' '),last));
  else if(example&&example.length<141)lines.push(row('주어진 것',example,last));
  else lines.push(row('찾을 것',theme,p));
  if(script&&script[1]!==lines[0].result)lines.push(row('읽는 기준','먼저 확인할 점',script[1]));
  if(id>=51&&id<=53)picture=viewPic();
  if(formula){
   const expression=formula.replaceAll(' ','').replaceAll(',','').replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/');
   const tree=arithmeticTree(expression);
   if(tree){
    for(const [i,{a,b,op,v}]of tree.nodes.entries())lines.push(row('계산 '+(i+1),num(a.v)+' '+op+' '+num(b.v),num(v)));
    picture=treePic(tree)
   }
  }
  if(!picture&&fig?.includes(' → ')){
   const steps=fig.split(' → ');
   if(steps.length>=2&&steps.length<=5)picture=matchPic(steps.map((s,i)=>[(i+1)+'번째',s]),['순서','기록'])
  }
  if(j<3&&!c.code&&!formula&&!fig){
   const defs=(pageDrills[c.sid]||[]).slice(0,3).map(([ask,options,index])=>[ask.split(' · ').at(-1).replace(/\?$/,''),options[index]]);
   const compare=defs.find(([ask,v])=>v!==answer&&q.choices.includes(v)&&ask!==p&&ask.length<48);
   if(compare)lines.push(row('구별하기',compare[0],compare[1]+'에 해당'));
  }
  const parts=answer.split(' · ');
  if(!script&&!drawingTip&&!formula&&note&&j===16&&sections.length===1&&note!==clean){
   const cues=note.split(/(?<=다\.|요\.)\s+/).filter(Boolean);
   if(cues.length>1&&cues.every(x=>x.length<95))lines.push(row('생각 순서',cues[0],cues.slice(1).join(' ')))
  }
  if(sections.length>1)lines.push(row('근거',sections[0],sections.slice(1).join(' ')));
  else if(c.code)lines.push(row('기준 코드',c.record[3][0][0],c.record[3][0][2]));
  const basis=sections.length===1&&clean!==answer?clean:last;
  if(parts.length===2&&j===35){
   if(sections.length===1)lines.push(row('근거',theme,basis));
   lines.push(row('답의 순서','앞 · '+parts[0],'뒤 · '+parts[1],yes))
  }else lines.push(row('판단',basis||last,answer,yes));
  return make(title,guide,lines,answer,'',picture)
 }

 function build(q,c){
  if(!c?.record)return;
  let d;
  if(q.proof)d=calculate(q,c);
  else if([0,1,2,16,35].includes(c.j))d=intro(q,c);
  else if(['evidence','talk','db','gear'].includes(q.caseKey))d=reason(q,c);
  else d=glossary(q,c);
  return withJudgment(q,c,d)
 }
 function withJudgment(q,c,d){
  if(!d)return;
  if(q.joint!=null){
   const [x,y]=c.data[q.joint%c.data.length];
   const expected=c.bits&&x.includes('→')?'입력 ['+x+'] / 출력 ['+y+']':x+' → '+y;
   const given=q.cond.match(/\n기록 「(.+)」/)?.[1];
   const action=eq(given,expected)?'유지':'수정';
   d.rows.push(row('추가 기록',given,action==='유지'?'기준과 일치':'기준 · '+expected,action==='유지'?yes:no));
   d.conclusion=(d.conclusion?d.conclusion+' ':'')+'세로선 앞은 '+d.key+', 뒤는 ‘'+action+'’입니다.'
  }
  return d
 }
 return {build,withJudgment}
})();
