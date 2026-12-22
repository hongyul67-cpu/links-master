'use strict';
// 실습마다 조작 부품과 기록 형식이 다르다. 버튼에 표시한 번호만 기존 저장 형식으로 넘긴다.
const stNames={chips:'웨이퍼 검사',branch:'분기 스위치 운전',train:'환승 운행표 편성',ledger:'조건별 전표 집계',slice:'단면 적층',beads:'간격 배치',gearbox:'두 단 기어 조립'};
function stPlan(e){
 const k=e.scope,t=e.name,boss=factorySite(e)?.boss;
 const task=(kind,re)=>boss||re.test(t)||e.u%3===0?[kind]:null;
 if(/안전|논리 게이트|진리표|끼워맞춤|공차/.test(t))return null;
 if(['electrical','cert-electric','cert-renewable'].includes(k))return task('branch',/전류|저항|회로|전압/);
 if(['semiconductor','cert-semi'].includes(k))return task('chips',/웨이퍼|검사|측정|수율|공정/);
 if(['railway','railway-transfer','cert-railway'].includes(k))return task('train',/시간|환승|노선|운행/);
 if(['3d-printing','cert-printer'].includes(k))return task('slice',/적층|모델|형상|슬라이/);
 if(['welding','airframe','cert-weld'].includes(k))return task('beads',/접합|이음|리벳|결합|용접부/);
 if(['machine-elements','electromechanics','cert-design','cert-train'].includes(k))return task('gearbox',/기어|동력|감속|회전/);
 if(['computer-skills-1','computer-skills-2','cert-com1','cert-com2','itq-excel','cert-sheet','industry','basic-math','smart-factory','cert-factory'].includes(k)&&!/통신|제어|PLC/.test(t))return task('ledger',/집계|생산|데이터|조건|조회|필터|자료/);
 return null
}
const stTime=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
const stPoint=i=>'ABC'[i%3]+(Math.floor(i/3)+1);
function stModel(kind,e,tier,rand){
 const d=Number(tier[1])-1;
 function station(fields,goal,brief,tip,explain,extras={}){
  return {kind,station:true,d,name:stNames[kind],brief,tip,explain,fields,goal,start:goal.map(()=>0),...extras}
 }
 const binary=(label,n=9)=>ramp(n).map(i=>[label(i),['해제','선택']]);
 if(kind==='chips'){
  const min=90+rand(7),max=min+5+d,items=toss([min-1,max+1,min,max,min+2,min-2,max+3,min+3,max-1],rand);
  const reject=rand(9),goal=items.map((x,i)=>Number(x<min||x>max||d===2&&i===reject));
  return station(binary(stPoint),goal,'검사 전압 '+min+'~'+max+' mV 안에 있는 칩만 합격입니다. 불량 칩을 모두 눌러 격리하세요.'+(d===2?' ×는 외관 불량으로 값과 무관하게 제외합니다.':''),
   '모의 공정의 검사 기준입니다. 하한과 상한도 합격 범위입니다. 잘못 표시한 칩은 다시 누르세요.',
   '규격 범위와 외관을 대조했습니다. 양품은 '+(9-goal.reduce((a,v)=>a+v,0))+'개입니다.',{items,min,max,reject})
 }
 if(kind==='branch'){
  const voltage=d===0?12:24,ohms=toss(d===0?[12,6,3]:[24,12,6,3],rand);
  const need=2+Number(d===2),selected=toss(ramp(ohms.length),rand).slice(0,need);
  const goal=ohms.map((_,i)=>+selected.includes(i)),amps=ohms.map(v=>voltage/v),target=goal.reduce((sum,on,i)=>sum+amps[i]*on,0);
  return station(binary(i=>'S'+(i+1),ohms.length),goal,'직류 '+voltage+' V 모형에서 스위치 '+need+'개를 닫아 전체 전류 '+target+' A를 만드세요.',
   '병렬 가지의 전압은 같습니다. 각 가지 전류는 전압 ÷ 저항입니다. 스위치를 눌러 열거나 닫으세요.',
   '닫힌 가지의 전류 '+amps.filter((v,i)=>goal[i]).join(' + ')+' = '+target+' A입니다.',{ohms,amps,target,voltage,need})
 }
 if(kind==='train'){
  let prior=8*60+rand(16),startAt=prior;
  const routes=['공장역 → 중앙역','중앙역 → 산단역','산단역 → 전시관'].slice(0,d===0?2:3);
  const rows=routes.map((title,i)=>{
   const transfer=i?3+rand(4):0,travel=8+rand(10),first=prior+transfer+rand(3);
   const times=[first-5,first,first+5];
   prior=first+travel;
   return {title,transfer,travel,times}
  });
  // 역마다 한 칸씩 더 빠르거나 늦은 편성도 섞어 가운데 칸만 고르는 풀이를 피한다.
  rows.forEach(r=>{const pos=rand(3),first=r.times[1];r.times=ramp(3).map(i=>first+(i-pos)*5);r.best=pos+1});
  return station(rows.map(r=>[r.title,['미배정',...r.times.map(stTime)]]),rows.map(r=>r.best),
   '공장역 도착은 '+stTime(startAt)+'입니다. 구간마다 탈 수 있는 가장 빠른 열차를 차례로 배정하세요.',
   '직전 도착에 환승 시간을 더한 시각부터 탑승 가능합니다. 표에서 출발 시각을 누르면 실제 도착이 계산됩니다.',
   '매 구간에서 환승 시간을 확보한 뒤 첫 열차를 탔습니다. 최종 도착은 '+stTime(prior)+'입니다.',{rows,startAt,arrival:prior})
 }
 if(kind==='ledger'){
  const rows=toss(ramp(6),rand).map(i=>{
   const team=i%2?'야간':'주간',code=i===2||i===5?'보류':'승인',qty=5+rand(9),cost=100*(2+rand(6));
   return {team,code,qty,cost}
  });
  const team=rand(2)?'주간':'야간',goal=rows.map(x=>+(x.team===team&&(!d||x.code==='승인')));
  const sum=rows.reduce((n,x,i)=>n+goal[i]*x.qty*x.cost,0);
  const need=d===2?2:1;
  return station([...binary(i=>(i+1)+'번 전표',6),['계산 열',['미선택','수량 합계','공급 금액 합계']]],goal.concat(need),
   team+'조의 '+(d?'승인된 ':'')+'전표만 선택한 뒤 '+(d===2?'공급 금액':'수량')+' 합계를 구하세요.',
   '표의 행을 눌러 포함하거나 제외합니다. 공급 금액은 행마다 수량 × 단가로 계산하세요.',
   '대상 행은 '+goal.map((v,i)=>v?i+1:null).filter(Boolean).join(', ')+'번입니다. 해당 행의 공급 금액은 '+sum.toLocaleString('ko-KR')+'원입니다.',{rows,sum})
 }
 if(kind==='slice'){
  const level=2+rand(2),heights=toss([0,1,1,2,2,3,3,4,4],rand);
  const goal=heights.map(h=>+(h>=level));
  return station(binary(stPoint),goal,'각 위치의 전체 층수를 보고 바닥에서 '+level+'번째 층에 재료가 있어야 하는 칸을 칠하세요.',
   '첫 층은 1층입니다. 왼쪽 높이 지도의 열과 행을 맞추세요. 0은 비어 있는 자리입니다.',
   '전체 높이가 '+level+'층 이상인 칸만 현재 층에 출력됩니다.',{heights,level})
 }
 if(kind==='beads'){
  const rivet=e.scope==='airframe',spacing=2+rand(2),first=rand(2),goal=ramp(9).map(i=>Number(i>=first&&(i-first)%spacing===0));
  const pitch=spacing*10;
  return station(binary(i=>i*10+' mm'),goal,'연습 도판에 '+(rivet?'리벳 중심':'단속 용접 구간의 중심')+'을 '+(first*10)+' mm부터 '+pitch+' mm 간격으로 80 mm 이내까지 찍으세요.',
   '아래 눈금은 중심 위치입니다. 첫 위치에서 중심 간격을 더하세요. 모의 도판이며 실제 작업 지시값이 아닙니다.',
   '위치는 '+goal.map((v,i)=>v?i*10:null).filter(v=>v!==null).join(', ')+' mm입니다.',{rivet,pitch,first})
 }
 const axis1=[1.5,2,3],axis2=[1,2.5,4],speed=1200;
 const ratios=[axis1,axis2].map(a=>toss(a,rand)),goal=[1+rand(3),1+rand(3)];
 const train=ratios.map(a=>a.map(v=>[20,Math.round(20*v)])),mid=speed/ratios[0][goal[0]-1],target=mid/ratios[1][goal[1]-1];
 return station(train.map((row,i)=>[(i+1)+'단 기어',['미장착',...row.map(t=>t.join(' → '))]]),goal,
  '입력 '+speed+' rpm에서 중간축 '+mid+' rpm, 최종축 '+target+' rpm이 되도록 기어 쌍을 장착하세요.',
  '카드의 숫자는 구동 → 종동 잇수입니다. 종동 회전수는 구동 회전수 × 구동 잇수 ÷ 종동 잇수입니다.',
  '1단의 출력이 곧 2단의 입력입니다. '+speed+' → '+mid+' → '+target+' rpm으로 전달됩니다.',{train,speed,mid,target})
}
function stQuestion(p,rand,question){
 const ask=(prompt,cond,answer,options,why)=>question(prompt,cond,[answer,...options].map(String),0,why);
 const count=p.goal.reduce((s,v)=>s+v,0);
 if(p.kind==='chips'){
  const yieldPct=n=>(100*n/9).toFixed(1)+'%';
  return ask('양품 수율을 소수 첫째 자리까지 구하면?', '검사한 9개 중 격리한 칩은 '+count+'개입니다.',yieldPct(9-count),[8-count,10-count,11-count].map(yieldPct),
   '양품 수 '+(9-count)+'개를 전체 검사 수 9개로 나눠 백분율로 바꿉니다.')
 }
 if(p.kind==='branch'){
  const n=p.goal.indexOf(1),lost=p.amps[n],v=p.target-lost;
  return ask('해당 가지를 열면 남은 전체 전류는?',p.voltage+' V 병렬 모형에서 전체 전류는 '+p.target+' A입니다. 닫혀 있던 '+p.ohms[n]+' Ω 가지 하나만 엽니다.',v+' A',[p.target,p.target+lost,p.target+2*lost].map(t=>t+' A'),
   '분기 전류 '+lost+' A만큼 줄어서 '+v+' A가 됩니다.')
 }
 if(p.kind==='train'){
  const m=p.arrival-p.startAt;
  return ask('공장역 도착부터 최종 목적지 도착까지 몇 분 걸렸나요?',stTime(p.startAt)+'에 공장역에 도착해 '+stTime(p.arrival)+'에 최종 목적지에 도착했습니다.',m+'분',[m+5,m-5,m+10].map(v=>v+'분'),'환승과 대기를 포함해 두 시각의 차이는 '+m+'분입니다.')
 }
 if(p.kind==='ledger'){
  const v=p.rows[p.goal.indexOf(1)],x=v.qty*v.cost;
  return ask('선택했던 전표 한 건이 취소됐다면 남은 공급 금액은?','집계한 총액 '+p.sum+'원에서 수량 '+v.qty+'개, 단가 '+v.cost+'원인 전표를 제외하세요.',(p.sum-x)+'원',[p.sum,p.sum+x,p.sum-v.cost].map(v=>v+'원'),'해당 전표 '+x+'원을 뺍니다.')
 }
 if(p.kind==='slice'){
  const total=p.heights.reduce((s,v)=>s+v,0);
  return ask('이 3D 모형의 모든 층을 출력하는 데 필요한 단위 블록은?', '각 위치의 층수는 '+p.heights.join(', ')+'입니다. 한 칸에 한 층씩 쌓습니다.',total+'개',[total-2,total+2,total+4].map(v=>v+'개'),'각 위치의 층수를 전부 더합니다. 빈 칸은 0입니다.')
 }
 if(p.kind==='beads'){
  const length=(count-1)*p.pitch;
  return ask('첫 중심에서 마지막 중심까지의 거리는?','중심 '+count+'개를 간격 '+p.pitch+' mm로 배치했습니다.',length+' mm',[length+p.pitch,length-p.pitch,length+2*p.pitch].map(v=>v+' mm'),'중심이 '+count+'개이면 간격은 '+(count-1)+'개입니다.')
 }
 return ask('두 기어 쌍이 같고 입력만 절반으로 낮아지면 최종 회전수는?',p.speed+' rpm 입력일 때 '+p.target+' rpm이었습니다.',p.target/2+' rpm',[p.target,p.target*2,p.target/4].map(v=>v+' rpm'),'기어비가 바뀌지 않으면 출력도 입력과 같은 비율로 변합니다.')
}
function stPanel(p,b,ok){
 const a=b.a,button=(j,k,text,cl='')=>bwButton('set',10*j+k,text,cl+(a[j]===k?' mounted':'')+(b.verdict===1&&a[j]!==p.goal[j]?' offspec':''),ok);
 const toggle=(i,t,cl='')=>button(i,1-a[i],t,cl+(a[i]?' lit':'')),count=a.reduce((n,t)=>n+t,0);
 let body='';
 if(p.kind==='branch'){
  const current=p.amps.reduce((s,v,i)=>s+a[i]*v,0);
  body='<div class="stMeter"><b>'+p.voltage+' V</b><span>투입 '+count+'개</span><strong>'+current+' A</strong></div><div class="stBus">'+p.ohms.map((R,i)=>toggle(i,
   bwSvg('<path d="M40 0V23M40 57V82M40 132V163" stroke="currentColor" stroke-width="3"/><path stroke-width="4" stroke="currentColor" d="M40 57L'+(a[i]?'40 23':'15 28')+'"/><circle cx="40" cy="23" r="4"/><circle cx="40" cy="57" r="4"/><rect x="14" y="82" width="52" height="50" rx="7" fill="#183757"/>'+bwText(40,112,R+'Ω','#fff',17),'0 0 80 163')+'<b>S'+(i+1)+' · '+(a[i]?'닫힘':'열림')+'</b>','stSwitch')).join('')+'</div>'
 }else if(p.kind==='chips'||p.kind==='slice'){
  const chips=p.kind==='chips';
  body='<div class="stMatrix">'+(chips?'':'<div><b>전체 높이</b><div class="stGrid">'+p.heights.map((v,i)=>'<span style="--z:'+v+'"><small>'+stPoint(i)+'</small>'+v+'층</span>').join('')+'</div></div>')+
   '<div><b>'+(chips?'웨이퍼 · 격리 '+count+'개':p.level+'층 · '+count+'칸')+'</b><div class="stGrid '+(chips?'stWafer':'')+'">'+ramp(9).map(i=>toggle(i,'<small>'+stPoint(i)+(chips&&p.d===2&&p.reject===i?' ×':'')+'</small>'+(chips?p.items[i]+'':a[i]?'▦':'·')+(a[i]&&chips?' ✓':''))).join('')+'</div></div></div>'
 }else if(p.kind==='train'){
  let next=p.startAt;
  body=p.rows.map((r,j)=>{
   const at=next==null?null:next+r.transfer,slot=a[j]?r.times[a[j]-1]:null,bad=at==null||slot==null||slot<at;
   next=bad?null:slot+r.travel;
   return '<div class="stStop"><b>'+r.title+'</b> · 소요 '+r.travel+'분'+(j?' · 환승 '+r.transfer+'분':'')+'<div>'+r.times.map((n,k)=>button(j,k+1,stTime(n))).join('')+'</div><small>'+(next!==null?'도착 '+stTime(next):at==null?'앞 열차를 먼저 배정하세요.':slot==null?'미배정':'환승 시간이 부족합니다.')+'</small></div>'
  }).join('')
 }else if(p.kind==='ledger'){
  const total=p.rows.reduce((s,r,i)=>s+(a[i]&&a[6]?r.qty*(a[6]===2?r.cost:1):0),0);
  body='<div class="stSheet"><div><span>번호</span><span>근무</span><span>구분</span><span>수량</span><span>단가</span></div>'+p.rows.map((r,i)=>toggle(i,[i+1+(a[i]?' ✓':''),r.team,r.code,r.qty,r.cost].map(v=>'<span>'+v+'</span>').join(''))).join('')+'</div><div class="stSum">'+button(6,1,'수량 합계')+button(6,2,'금액 합계')+'<b>'+total.toLocaleString('ko-KR')+(a[6]===2?'원':'개')+'</b></div>'
 }else if(p.kind==='beads'){
  body='<div class="stRail">'+a.map((v,i)=>toggle(i,'<i>'+(v?p.rivet?'⊙':'━':'·')+'</i><span>'+i*10+'</span>')).join('')+'</div>'
 }else{
  let speed=p.speed;
  body=p.train.map((row,i)=>{
   speed=a[i]&&speed?speed*row[a[i]-1][0]/row[a[i]-1][1]:0;
   return '<div class="stStop"><b>'+(i+1)+'단 · '+(speed?reading(speed)+' rpm':'미연결')+'</b><div>'+row.map(([x,y],k)=>button(i,k+1,stWheels(x,y)+x+' → '+y)).join('')+'</div></div>'
  }).join('')
 }
 return '<div class="stPanel">'+body+'</div>'
}
function stWheels(x,y){
 const wheel=(cx,r,n)=>'<g transform="translate('+cx+' 35)"><g class="stCog"><circle r="'+r+'" fill="#173d58" stroke="#a4dfe4" stroke-width="5" stroke-dasharray="4 3"/><circle r="4"/><path d="M0 -5V-'+(r-2)+'"/></g></g>';
 return bwSvg(wheel(36,12,x)+wheel(48+y*.31,y*.31,y),'0 0 110 70')
}
function stControls(p,b){
 const type=p.s?.scene||p.kind,labels={gauge:'측정 눈금',time:'시간표',gear:'부품 선택',wave:'신호 설정',data:'입력값 조합',layers:'공정 단계',paper:'배치 조정',circuit:'저항 부품',solar:'발전 모듈',piston:'설정 눈금',memo:'검토 의견',wafer:'검사 조건',plot:'좌표 설정'};
 if(!labels[type])return bwKnobs(p,b);
 const band=['gauge','time','piston','wave'].includes(type);
 const one=(i,label,options)=>'<div class="stField '+(b.verdict===1&&b.a[i]!==p.goal[i]?'offspec':'')+'"><b>'+esc(label)+'</b><div>'+options.map((v,k)=>{
  const icon=type==='gear'?'<i class="stPart" style="--r:'+(15+4*k)+'px"></i>':type==='layers'||type==='solar'?'<i class="stStack">'+'▰'.repeat(k+1)+'</i>':'';
  return bwButton('set',i*10+k,icon+(k===b.a[i]?'✓ ':'')+esc(String(v)),(k===b.a[i]?'mounted ':'')+(band?'tick':''))
 }).join('')+'</div></div>';
 if(type==='data'){
  const [c,r]=p.fields,cell=(x,y)=>bwButton('pair',x*4+y,b.a[0]===x&&b.a[1]===y?'✓':'·',b.a[0]===x&&b.a[1]===y?'mounted':'');
  return '<div class="stPair"><b>가로 '+esc(c[0])+' · 세로 '+esc(r[0])+'</b><div><span></span>'+c[1].map(x=>'<span>'+esc(String(x))+'</span>').join('')+r[1].map((y,j)=>'<span>'+esc(String(y))+'</span>'+c[1].map((x,i)=>cell(i,j)).join('')).join('')+'</div><small>가로와 세로가 만나는 칸을 눌러 두 조건을 함께 변경하세요.</small></div>'
 }
 return '<div class="stTools '+(type==='memo'?'stMemo':'')+'"><small>'+labels[type]+'</small>'+p.fields.map(([label,opts],i)=>one(i,label,opts)).join('')+'</div>'
}
