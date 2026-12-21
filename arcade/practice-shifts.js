'use strict';
// 원문에서 옮기지 않은 교실용 상황. 조건을 먼저 제시하고 계산 결과는 정수 또는 명시한 단위로 받는다.
function shiftPractice(k){
 const id=examTracks[k]?.type==='basic'?k:examTracks[k]?.parent||k,bank=[];
 const push=(topic,cond,prompt,choices,ex,level=2,table=null)=>bank.push({topic,prompt,choices,answer:0,cond,ex,table,level,source:topic+' · 수업 실전'});
 const case4=(topic,cond,prompt,a,b,c,d,ex)=>push(topic,cond,prompt,[a,b,c,d],ex);
 const calc=(topic,cond,prompt,n,unit,ex,wrong,level=2)=>{
  const choices=[...new Set([n,...wrong].filter(x=>Number.isFinite(x)&&x>=0).map(v=>reading(v)+unit))].slice(0,4);
  if(choices.length===4)push(topic,cond,prompt,choices,ex,level)
 };
 const has=(...ids)=>ids.includes(id);
 for(let i=0;i<5;i++){
  const a=i+2,b=4*i+8,c=2*i+3,n=5*a;
  if(has('assembly','machine-elements','machining','automation','cnc')){
   const pitch=[1,1.5,2,2.5,3][i],turns=i+3;
   calc('나사의 리드','피치 '+pitch+' mm, 2줄 나사를 '+turns+'바퀴 돌렸다.','축 방향으로 이동한 거리는?',2*pitch*turns,' mm','1회전당 리드는 피치 × 줄 수이다. '+pitch+' × 2 × '+turns+' = '+(2*pitch*turns)+' mm이다.',[pitch*turns,2*pitch,pitch*turns/2,turns+pitch,3*pitch*turns]);
   const rpm=a*120;
   calc('기어비','잇수 '+n+'인 구동 기어가 '+rpm+' rpm으로 잇수 '+(3*n)+'인 종동 기어를 직접 돌린다.','종동 기어의 회전수는?',rpm/3,' rpm','맞물린 기어는 잇수와 회전수의 곱이 같다. '+rpm+' × '+n+' ÷ '+(3*n)+' = '+rpm/3+'이다.',[rpm,rpm*3,rpm/2,rpm*2])
  }
  if(has('cnc','machining','cad','geometry','3d-printing')){
   const x=a*3,y=4*a;
   calc('좌표와 이동','공구 중심이 평면 좌표 ('+a+', '+a+')에서 ('+(a+x)+', '+(a+y)+')까지 직선 이동한다. 좌표 단위는 mm이다.','실제 직선 이동 거리는?',a*5,' mm','두 축의 차이는 '+x+' mm, '+y+' mm이다. 직각삼각형의 빗변은 √('+x+'² + '+y+'²) = '+a*5+' mm이다.',[x+y,x,y,y-x],3)
  }
  if(has('3d-printing','cad')){
   calc('적층 두께','모형 높이 '+b+' mm, 층 두께 0.2 mm로 첫 층부터 끝까지 동일하다. 별도 받침은 없다.','적층할 층수는?',b*5,'층','높이를 층 두께로 나눈다. '+b+' ÷ 0.2 = '+b*5+'층이다.',[b*2,b*10,b*4,b]);
  }
  if(has('electrical','electronics','electromechanics','renewable-energy','welding','automation','drones')){
   const v=6*a,h=a+1;
   calc('직류 전력','일정한 직류 전압 '+v+' V, 전류 '+c+' A로 '+h+'시간 작동하는 모형이다.','사용 전력량은?',v*c*h,' Wh','전력은 '+v+' × '+c+' = '+(v*c)+' W이다. 여기에 '+h+'시간을 곱해 '+v*c*h+' Wh를 얻는다.',[v*c,v*h,c*h,(v+c)*h,v*c*h*2],3);
   calc('직렬 회로','저항 '+a+' Ω과 '+b+' Ω을 직렬 연결하고 '+((a+b)*2)+' V를 걸었다.','큰 저항 양단의 전압은?',b*2,' V','합성저항은 '+(a+b)+' Ω이다. 회로 전류가 2 A이므로 '+b+' × 2 = '+(b*2)+' V이다.',[a*2,b+a,2*(a+b),2,b])
  }
  if(has('fluid-power','hvac','gas','semiconductor')){
   const liters=12*a,sec=5*(i+1);
   calc('유량','시험 모형의 유량계가 일정하게 '+liters+' L/min을 표시했다.','같은 조건에서 '+sec+'초 동안 통과한 체적은?',liters*sec/60,' L','1분은 60초이다. '+liters+' × '+sec+' ÷ 60 = '+(liters*sec/60)+' L이다.',[liters*sec,liters/60,liters*sec/6,liters,liters*sec/30]);
   calc('압력 단위','계기 A는 '+(a*100)+' kPa, 계기 B는 '+(a+1)/10+' MPa이다. 같은 기준의 압력이고 1 MPa = 1000 kPa이다.','두 계기의 압력을 kPa 단위로 더하면?',(2*a+1)*100,' kPa','계기 B는 '+(a+1)*100+' kPa이다. 단위를 맞춘 뒤 더한다.',[(a+1)*100,a*100,100,(2*a+1)*10])
  }
  if(has('materials','heat-treatment','welding','airframe','industry','smart-factory','semiconductor','capstone','work-life','basic-math')){
   const total=200*a,bad=2*a*(i+1),pct=100-i-1;
   calc('검사와 수율','생산일보에 완성 '+total+'개, 불합격 '+bad+'개가 기록되었다. 보류품은 없고 재검사 전이다.','이때 합격률은?',pct,' %','합격 수량 '+(total-bad)+'개를 전체 '+total+'개로 나누고 100을 곱한다. 불합격률과 혼동하지 않는다.',[i+1,pct-1,pct+1,100-i/2]);
   const m=4*a;
   calc('생산 소요 시간','동일한 설비 '+a+'대가 동시에 작업을 시작해 각각 1분에 '+c+'개를 만든다. 목표는 '+(m*c*a)+'개이다.','정지 시간이 없다면 필요한 시간은?',m,'분','분당 생산량은 '+a+' × '+c+' = '+a*c+'개이다. 목표를 이 값으로 나눈다.',[m*a,m*c,m/2,m*c*a])
  }
  if(has('railway','railway-transfer','drones','airframe')){
   const minutes=10+5*i,dist=minutes*(i+1);
   calc('평균 속력','이동 거리 '+dist+' km, 순수 이동 '+(minutes-3)+'분, 중간 정차 3분이다.','정차를 포함한 평균 속력은?',dist*60/minutes,' km/h','출발부터 도착까지 '+minutes+'분이다. '+dist+' ÷ ('+minutes+'/60) = '+(dist*60/minutes)+' km/h이다.',[dist*60/(minutes-3),dist/minutes,dist*2,dist,60]);
   calc('시간표 판독','09시 '+(10+i)+'분에 출발해 '+(18+i)+'분 이동한다. 일정상 09시 50분까지 도착하면 된다.','예정대로라면 마감 전에 남는 시간은?',22-2*i,'분','도착은 09시 '+(28+2*i)+'분이다. 50에서 '+(28+2*i)+'을 뺀다.',[40-i,32-i,28+2*i,50,10])
  }
  if(has('computer-skills-1','computer-skills-2','itq-excel')){
   const col='CDEFG'[i];
   case4('혼합 참조','B2 셀의 수식 ='+col+'2*$A$1 을 B'+(i+4)+'로 복사한다.','복사된 수식은?','='+col+(i+4)+'*$A$1','='+col+'2*$A$1','='+col+(i+4)+'*$A$'+(i+3),'=$'+col+'$2*A1','행이 상대 참조인 '+col+'2는 '+col+(i+4)+'로 변한다. 절대 참조 $A$1은 그대로다.');
   const limit=4*a;
   push('조건 집계','A열은 공정, B열은 수량이다.','수식 =SUMIF(A2:A5,"검사",B2:B5)의 결과는?',[limit+2*a,limit+2*a+b+1,limit,2*a].map(String),'검사 행의 수량 '+limit+'과 '+2*a+'만 합한다. 검사 횟수를 세는 함수와 구별한다.',3,{head:['행','A','B'],rows:[[2,'검사',limit],[3,'포장',b],[4,'검사',2*a],[5,'입고',1]]})
  }
  if(has('itq-hangul','itq-presentation','ai-steps','ai-literacy','social-life','interview','work-life','capstone')){
   const n=8+i*2,whole=4*n;
   push('보고 자료 검토','발표 자료에는 기록에서 직접 확인한 사실만 적는다. 원인이나 다른 조의 결과는 조사하지 않았다.','근거가 있는 보고 문장은?',['점검 누락은 '+n+'건 줄었다.','작업자 교체 덕분에 누락이 사라졌다.','다른 반도 같은 비율로 개선됐다.','점검 대상 설비 수가 줄었다.'],'같은 대상을 점검했다. 누락 '+(2*n)+'건에서 '+n+'건을 빼면 감소량은 '+n+'건이다. 이 표만으로 감소 원인은 모른다.',2,{head:['구분','점검 대상','점검 누락'],rows:[['전주',whole,2*n],['이번 주',whole,n]]})
  }
 }
 const read=(topic,cond,q,a,b,c,d,e)=>case4(topic,cond,q,a,b,c,d,e);
 if(has('ai-literacy','ai-steps','capstone','itq-presentation','itq-hangul','interview','social-life','work-life','basic-kor')){
  read('근거와 추론','검사 누락이 지난달 12건에서 이번 달 6건으로 줄었다. 같은 기간 점검표도 교체했다.','발표에서 자료가 뒷받침하는 범위는?','누락 건수가 절반으로 줄었다.','점검표 교체만이 원인이다.','생산량도 절반으로 줄었다.','다음 달 누락도 3건이다.','건수 변화는 계산할 수 있지만 비교 집단과 추가 기록이 없으므로 단일 원인이나 미래 값은 확정할 수 없다.');
  read('출처 확인','인공지능이 만든 설비 소개문에 제조사 자료에서 찾을 수 없는 숫자가 있다.','해당 수치를 발표 자료에 쓰기 전 가장 적절한 행동은?','해당 모델의 자료에서 단위와 조건까지 확인한다.','숫자를 반올림해 그대로 쓴다.','응답을 두 번 받아 같으면 확정한다.','모델명만 지우고 사용한다.','같은 답의 반복이 근거가 되지는 않는다. 실제 문서의 모델명, 단위, 측정 조건을 확인해야 한다.');
  read('인수인계','A조는 입고품 40개 중 32개만 검사하고 교대한다. 나머지의 합격 여부는 아직 모른다.','다음 조의 행동을 가장 분명히 하는 문장은?','입고품 40개 중 미검사 8개를 다음 조가 검사해 주세요.','아마 다 괜찮을 것입니다.','합격 32개, 불합격 8개로 처리했습니다.','작업은 거의 끝났습니다.','검사하지 않은 8개의 상태와 담당자의 후속 작업을 함께 제시해야 한다.');
  read('표와 제목','생산량은 100개에서 150개, 불량은 5개에서 6개로 바뀌었다.','표의 제목 아래에 덧붙일 설명으로 맞는 것은?','불량 수는 늘고 불량률은 낮아졌다.','불량 수와 불량률이 모두 높아졌다.','불량률은 5%로 같다.','불량률은 1%가 됐다.','5/100은 5%, 6/150은 4%이다. 개수와 비율은 방향이 다를 수 있다.')
 }
 if(has('interview','work-life','social-life','capstone')){
  read('면접 근거','면접관이 “조별 실습에서 본인이 직접 한 일은 무엇입니까?”라고 추가 질문했다.','질문에 바로 답한 문장은?','제가 센서 신호표를 대조해 누락된 입력 두 곳을 표시했습니다.','우리 팀은 발표를 잘했습니다.','저는 평소 노력하는 사람입니다.','전원이 만족했습니다.','본인의 행동과 확인 가능한 결과를 제시해야 팀 전체 성과와 구별된다.');
  read('문제 해결 과정','불량 원인을 찾았다는 답변에 “어떻게 확인했나요?”라는 질문을 받았다.','검증 과정을 가장 잘 보여 주는 답변은?','조건 하나만 바꿔 같은 수량을 다시 측정하고 두 기록을 비교했습니다.','결과가 좋아 매우 기뻤습니다.','개선한 사람이 저였습니다.','반드시 원인을 찾으려고 했습니다.','비교 조건과 기록이 있어야 가설을 어떤 방법으로 확인했는지 설명할 수 있다.')
 }
 if(has('basic-eng')){
  read('작업 지시 읽기','Check the labels before you move the boxes.','What should you do first?','Check the labels.','Move the boxes.','Print new labels.','Count the trucks.','before 뒤의 동작보다 먼저 하는 일은 라벨 확인이다.');
  read('시간 표현','The parts arrived yesterday. The team will inspect them tomorrow.','Which task is still planned?','Inspecting the parts','Shipping the products','Receiving the parts','Repairing the truck','will inspect와 tomorrow가 예정된 검사임을 나타낸다.')
 }
 return bank
}
