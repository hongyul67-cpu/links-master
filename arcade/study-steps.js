'use strict';
// 채점된 한 문항에서만 읽는다. 문제 본문, 정답과 게임용 서명은 바꾸지 않는다.
const StudySteps=(()=>{
 const concept={
  view:'정면도와 평면도에서 같은 가로 길이를 먼저 찾으세요. 옆에서 보면 앞뒤 거리가 가로로 보입니다.',
  cut:'자르는 면이 지나가는 자리를 손가락으로 따라가세요. 재료가 있던 곳과 비어 있던 곳을 나눠 봅니다.',
  scale:'종이에 그린 길이와 실제 길이는 다를 수 있어요. 두 길이를 먼저 같은 단위로 맞춰요.',
  fit:'가장 큰 부품과 가장 작은 부품을 따로 그려 보세요. 틈새는 구멍에서 축의 크기를 뺀 값입니다.',
  measure:'눈금의 시작점에 표시하세요. 두 위치 사이의 간격과 눈금에 적힌 숫자를 구분해요.',
  hole:'원의 한가운데를 점으로 찍으세요. 중심까지의 거리와 가장자리까지의 거리는 반지름만큼 달라요.',
  gear:'서로 맞물린 기어가 같은 시간에 통과시키는 이의 수는 같아요. 잇수가 많은 쪽은 더 천천히 돕니다.',
  path:'위치는 기준점에서 읽고, 이동량은 출발점에서 읽어요. 방향을 바꿀 때는 부호를 확인하세요.',
  feed:'이송은 공구와 재료가 서로 움직이며 가공하는 과정입니다. 한 바퀴 기준과 1분 기준을 구별하세요.',
  chip:'막이 남아 있는 부분과 걷어 낸 부분을 서로 다른 색으로 표시하면 공정 전후를 비교하기 쉬워요.',
  latch:'직전 상태를 기억하는 회로입니다. 이번 입력을 읽기 전에 바로 앞 칸에서 무엇이 켜져 있었는지 봅니다.',
  scan:'제어기는 정해진 순간마다 신호를 읽어요. 실제 신호가 먼저 바뀌어도 다음에 읽을 때까지 모를 수 있어요.',
  pulse:'신호 하나를 한 걸음으로 그려 보세요. 출발 위치와 첫 신호가 들어온 뒤의 위치를 다른 칸에 적습니다.',
  time:'두 작업이 겹치면 같은 시간을 두 번 세지 않도록 한 줄에 표시하세요. 기다리는 시간도 따로 표시해요.',
  gate:'0과 1을 조건의 거짓과 참으로 읽어요. AND는 모두 참일 때, OR는 하나 이상 참일 때 1입니다. 반전은 0과 1을 맞바꿉니다.',
  flip:'저장된 한 자리를 바꿀 때는 입력을 읽는 순간이 중요해요. 그 순간마다 바꾸기 전과 후를 한 줄에 적어요.',
  binary:'두 상태를 한 자리로 표시할 수 있어요. 두 자리는 00, 01, 10, 11로 네 가지입니다.',
  dc:'저항은 전류의 흐름을 방해하는 정도입니다. 같은 저항이라면 양 끝의 전압이 커질수록 전류도 커집니다.',
  net:'보낼 자료의 양과 1초에 보낼 수 있는 양을 다른 칸에 적으세요. 대문자 B는 바이트이고 1바이트는 8비트입니다.',
  test:'시험하기 전을 기준으로 놓고 시험 뒤의 기록을 비교하세요. 길이, 힘, 면적은 단위부터 구별합니다.',
  lot:'먼저 한 묶음의 크기와 묶음 수를 구분하세요. 전체에서 한 번만 빼는 수량인지 묶음마다 빼는 수량인지 확인합니다.',
  power:'전력은 전기를 쓰는 빠르기이고 전력량은 일정 시간에 쓴 양입니다. W와 Wh를 구별해요.',
  heat:'들어온 양과 나간 양에 화살표를 붙이세요. 두 상태의 온도 차이와 온도 자체는 서로 다릅니다.',
  gas:'같은 양의 기체인지 먼저 보세요. 바뀌기 전과 후를 두 줄로 쓰고 각 줄의 압력과 부피 단위를 맞춰요.',
  weld:'용접 기호의 화살표가 가리키는 쪽을 먼저 표시해요. 길이와 반복되는 구간의 간격을 따로 읽습니다.',
  file:'파일 하나와 여러 파일의 합을 구별하세요. 크기 단위를 바꿀 때는 문제에 적힌 환산 기준을 씁니다.',
  sheet:'표의 한 줄을 제품 한 건으로 보고 조건을 만족하는 곳에 표시하세요. 개수를 세는지 값을 더하는지 구별해요.',
  db:'두 표를 이어 주는 번호를 먼저 찾으세요. 한 번호에 기록이 여러 건이면 결과도 여러 줄이 될 수 있어요.',
  layout:'전체 크기에서 빈 공간을 먼저 표시하세요. 물건 세 개를 한 줄로 놓으면 물건 사이는 두 곳입니다.',
  rail:'시각은 시계가 가리키는 때이고 소요 시간은 두 시각 사이입니다. 한 시간을 넘으면 60분씩 바꾸어 비교해요.',
  project:'먼저 끝나야 하는 일과 동시에 해도 되는 일을 구분하세요. 같은 자원을 쓰는지도 확인합니다.',
  evidence:'관찰한 사실과 해석을 나누세요. 두 기록의 조건과 기준이 같은지 확인한 뒤 비교합니다.',
  talk:'발표에 쓸 수 있는 시간과 따로 정해진 시간을 나눠 보세요. 기록에 있는 사실을 근거로 판단합니다.',
  air:'압력은 단위 면적에 작용하는 힘이고 유량은 단위 시간에 지나간 양입니다. 단위를 보고 무엇을 구하는지 정해요.'
 };
 // 수식의 숫자·괄호와 사칙 연산만 읽고 중간 계산은 반올림하지 않는다.
 function calculate(proof){
  const [src,mode,last]=proof;
  if(!/^[0-9.()+*/-]+$/.test(src))return [];
  const tokens=src.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+*/-]/g)||[],lines=[];
  let i=0;
  const fmt=x=>String(+x.toFixed(6)).replace('-','−');
  const result=x=>(Math.abs(+x.toFixed(6)-x)>1e-10?' ≈ ':' = ')+fmt(x);
  function atom(){
   const t=tokens[i++];
   if(t==='-')return -atom();
   if(t!=='(')return Number(t);
   const v=expr();if(tokens[i++]!==')')return NaN;return v
  }
  function expr(min=0){
   let a=atom();
   while(i<tokens.length){
    const op=tokens[i],prec=({'+':1,'-':1,'*':2,'/':2})[op];
    if(!prec||prec<min)break;
    i++;const b=expr(prec+1);
    const v=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b;
    const approx=[a,b].some(x=>Math.abs(+x.toFixed(6)-x)>1e-10);
    lines.push(fmt(a)+' '+({'+':'+','-':'−','*':'×','/':'÷'})[op]+' '+(b<0?'('+fmt(b)+')':fmt(b))+(approx?' ≈ '+fmt(v):result(v)));
    a=v
   }
   return a
  }
  const v=expr(),n=mode==='↑'?Math.ceil(v-1e-10):mode==='↓'?Math.floor(v+1e-10):v;
  if(!Number.isFinite(n)||i!==tokens.length||Math.abs(n-last)>0.00051)return [];
  if(mode)lines.push((mode==='↑'?'모자라지 않게 정수로 올림':'온전히 채운 수만 세어 소수점 아래 버림')+' → '+last);
  else if(Math.abs(n-last)>1e-9)lines.push('마지막에 반올림 → '+last);
  return lines
 }
 const tableTask={
  4:'조건을 먼저 찾고 같은 줄의 결과를 읽습니다.',
  5:'왼쪽에 적힌 조건에서 시작해 그 조건이 성립할 때의 결과를 찾아요.',
  6:'이번에는 결과에서 출발해 그 결과가 나오는 조건으로 거슬러 올라가요.',
  7:'오른쪽 칸을 바꾸기 전에 그대로 두어도 맞는 한 줄에 동그라미를 쳐요.',
  8:'각 조건의 짝을 찾아 카드를 한 장씩 지우세요. 끝까지 지워지지 않은 카드가 남습니다.',
  9:'왼쪽은 원자료입니다. 같은 줄 오른쪽의 기록이 기준과 다른 곳을 한 곳 찾습니다.',
  10:'질문에 나온 두 조건의 결과를 각각 한 장씩 찾아요. 두 장에 적힌 기호가 필요한 답입니다.',
  11:'지금 설명 중인 단원과 관련 실습의 이름을 구별하세요. 문제에서 지정한 표의 짝을 봅니다.',
  12:'오른쪽에 적힌 내용과 연결되는 왼쪽의 조건을 차례로 확인합니다.',
  13:'모든 줄을 고칠 필요는 없어요. 두 칸이 이미 올바르게 연결된 한 줄을 남깁니다.',
  17:'빈칸에 들어갈 내용을 먼저 말해 보세요. 그 내용을 가리키는 행 기호를 답으로 적습니다.',
  18:'두 기록을 각각 확인하고 물어본 순서에 맞춰 두 개의 답을 적어요.',
  20:'화살표로 연결된 두 칸을 한 쌍으로 읽으세요. 양쪽이 모두 맞아야 해요.',
  21:'왼쪽 질문의 첫째 조건을 먼저 읽고 첫째 답을 구합니다. 둘째 조건도 같은 방법으로 확인해요.',
  22:'윗줄의 내용이 그대로 들어간 곳을 찾고 그 줄의 조건에도 맞는 값인지 확인해요.',
  23:'화살표의 출발점부터 짝을 찾을 때마다 기호를 적으세요. 기호를 가나다순으로 다시 정렬하지 않아요.',
  24:'㉠은 같은 줄 오른쪽에서 왼쪽으로, ㉡은 왼쪽에서 오른쪽으로 읽어 채워요.',
  25:'주어진 두 조건의 결과를 표에서 찾아 각각의 기호를 표시하세요.',
  26:'한 줄에서 잘못된 칸을 찾아도 한 건만 셉니다. 고쳐야 하는 줄의 수를 구해요.',
  27:'원래 기록과 변경안을 따로 봐요. 원래 옳은 줄은 유지하고 잘못된 줄만 고칩니다.',
  28:'위에서부터 한 줄씩 비교하세요. 처음 다르게 적힌 곳을 찾은 뒤 멈춥니다.',
  29:'틀린 행마다 건수에 한 건의 감점을 곱합니다. 점수를 가장 많이 되찾을 수 있는 행부터 고쳐요.',
  35:'틀린 줄만 찾아 그 줄의 수정 시간을 더하세요. 이미 맞는 줄은 0분입니다.',
  45:'첫 교환으로 문제에서 지정한 한 줄을 먼저 맞춰요. 표를 다시 적고 남은 두 줄을 바꿔요.',
  46:'한 줄에 두 사람의 답을 각각 표시하세요. 둘 다 틀린 줄의 기호와 둘 다 맞은 줄의 수를 구분합니다.',
  47:'먼저 변경 전에 맞았던 줄만 남겨요. 그중 변경 후 틀린 줄을 찾아 원래의 값으로 되돌립니다.'
 };
 const quantity={
  4:'쉼표로 나눈 값이 무엇을 뜻하는지 차례로 확인해 식에 넣어요.',
  5:'각 행에서 계산을 먼저 끝내고 결과가 작은 순서대로 행 기호를 씁니다.',
  6:'기준에 정확히 닿는 값도 포함하는지 부등호를 먼저 확인하세요.',
  7:'같은 값이 적힌 줄을 찾고 각 줄의 원자료로 따로 계산해요.',
  8:'두 결과를 따로 적고 질문이 지정한 순서가 바뀌지 않았는지 보세요.',
  9:'한 줄씩 계산한 뒤 제시된 결과와 일치하는 행을 찾으세요.',
  10:'작은 값부터 늘어놓고 양 끝을 하나씩 지우면 가운데 값이 남아요.',
  11:'표에 입력된 첫 수가 커도 결과는 작을 수 있어요. 두 행을 모두 계산해 비교합니다.',
  12:'가장 작은 결과를 찾은 뒤 단위와 행 기호 중 무엇을 묻는지 확인하세요.',
  13:'행 기호를 각 계산 결과 옆에 적어 두어야 정렬한 다음에도 찾을 수 있어요.',
  17:'찾을 값에 밑줄을 긋고 각 행의 계산 결과와 비교하세요.',
  18:'제시된 수를 항목 이름 순서대로 식에 대입합니다.',
  20:'먼저 결과를 모두 구해요. 가장 큰 값이 적힌 행의 기호를 읽습니다.',
  21:'두 행에서 각각 결과를 구한 뒤 큰 값에서 작은 값을 빼요.',
  22:'기준을 넘는지 확인하세요. ‘보다 큰’에는 같은 값이 들어가지 않아요.',
  23:'작은 순서로 적은 뒤 양 끝의 차이를 구하세요.',
  24:'기록값을 손으로 가리고 계산하세요. 원래 기록을 다시 보며 일치하는 한 줄을 찾아요.',
  25:'가장 큰 결과를 하나 지우고 두 번째로 큰 결과를 찾습니다.'
 };
 const gCode={
  4:'기능을 먼저 읽었다면 기능 칸에서 출발해 왼쪽의 지령을 찾습니다.',
  11:'기준 지령과 같은 그룹 번호가 적힌 줄마다 하나씩 세세요. 기준 지령 자체도 포함해요.',
  17:'같은 그룹 안에도 여러 기능이 있어요. 지령 번호와 실제 기능을 한 쌍으로 확인해요.',
  18:'그룹 번호와 지령 번호를 구분하세요. 문제에 적힌 지령의 기능을 해당 기계의 표에서 찾아요.',
  20:'지령표의 기능을 먼저 확인한 뒤 문제의 작업 목록에서 그 기능이 적힌 칸을 찾아요.'
 };
 const extra={
  swap:'옮겨진 두 칸을 원래 자리로 돌려 보세요. 옮기기 전부터 맞았던 줄을 고릅니다.',
  unused:'쓴 카드를 한 장씩 지우세요. 세 줄을 다 연결하고도 남는 카드가 답입니다.',
  order:'작은 결과부터 행 기호를 붙여 읽어요. 기호를 가나다순으로 쓰면 계산 순서와 달라져요.',
  limit:'‘이하’와 ‘이상’에는 경계에 놓인 값도 포함합니다. 해당하는 행 하나를 한 건으로 세요.',
  copy:'두 줄의 결과가 똑같다고 둘 다 틀린 것은 아니에요. 각 줄에서 식에 넣은 결과를 다시 확인해요.',
  middle:'다섯 값을 정렬한 다음 처음과 마지막을 지우세요. 남은 세 개 중 가운데 값은 전체에서 세 번째입니다.'
 };
 function paired(c,q){
  const {j,code,numeric,bits,rows,pairs}=c;
  const answer=q.choices[q.answer].split(' ｜ ')[0],norm=x=>String(x).replace(/\s+/g,'').replaceAll('−','-');
  const hit=(x,col=0)=>pairs.find(p=>norm(p[col])===norm(x))?.[1-col];
  const detail=[],changes=[],good=[],results=[];
  for(const row of rows){
   const [letter,x,y]=row;
   if(!/^[가나다라마바사아자차]$/.test(letter))continue;
   const right=hit(x);
   if(right==null)continue;
   if(numeric&&Number.isFinite(parseFloat(right)))results.push([letter,parseFloat(right),right]);
   if(y!=null){
    if(norm(right)===norm(y))good.push(letter);
    else changes.push([letter,y,right,row])
   }
  }
  let how=extra[q.caseKey]||(numeric?quantity[j]:code&&gCode[j])||tableTask[j]||'조건을 한 줄씩 나누고 제시된 기준과 대조합니다.';
  if(j===18&&bits)how='입력 한 묶음마다 출력 한 묶음을 적고 화살표 순서대로 이어 읽습니다.';
  if(j===13&&numeric)how='나행의 계산값을 구해 기준에 표시하세요. 기준보다 어느 쪽에 놓이는지 읽습니다.';
  if(j===12&&code)how='해당 기능을 하는 지령을 거꾸로 찾아요. 같은 그룹에 있는 다른 지령과 번호를 비교하세요.';
  if(j===11&&bits)how='출력 신호열에서 출발해 같은 결과가 생기는 입력 신호열을 찾아요.';
  if(j===22)how='같은 기록이 보이면 두 줄의 조건을 따로 대조하세요. 조건과 맞지 않는 쪽만 고쳐요.';
  if(j===26||j===28||j===35||j===29||j===7||j===9||j===13||j===22||j===24){
   if(changes.length+good.length===rows.length&&changes.length&&rows.length&&
      (j!==24||numeric)&&(j!==35||rows.every(r=>r.length===4))&&(j!==13||!numeric)&&(j!==9||!numeric)){
    const [l,old,correct]=changes[0];
    detail.push(l+'행의 기록은 「'+old+'」이고, 이 줄의 조건에 맞는 값은 「'+correct+'」입니다.');
    if(j===35)detail.push('고칠 행의 시간만 합치면 '+changes.map(t=>t[3][3]).join(' + ')+' = '+answer+'입니다.');
    if(j===29)detail.push('행별 감점은 '+changes.map(([a,,,r])=>a+'행 '+r[3]+' × '+r[4]+' = '+Number(r[3])*Number(r[4])+'점').join(', ')+'입니다.');
    if(j===26)detail.push('수정할 곳은 '+changes.map(v=>v[0]).join('·')+'행입니다.');
   }
  }
  if(j===46||j===47||j===27){
   for(const r of rows){
    const want=hit(r[1]);
    if(want==null||r.length!==4)continue;
    const left=norm(want)===norm(r[2]),right=norm(want)===norm(r[3]);
    if(j===46&&!left&&!right||j===47&&left&&!right||j===27){
     detail.push((j===27?r[0]+'번':r[0]+'행')+'의 기준은 「'+want+'」입니다. '+(j===46?'두 기록 모두 이 값과 달라요.':j===47?'뒤에 적힌 「'+r[3]+'」만 고쳐야 해요.':left?'처음 기록을 남겨요.':'변경안을 대조하세요.'))
    }
   }
  }
  if(numeric&&results.length===rows.length&&results.length>=2&&[5,6,10,11,12,13,17,20,21,22,23,25].includes(j)){
   detail.push('작은 값부터 읽으면 '+results.sort((a,b)=>a[1]-b[1]).map(([l,,v])=>l+' '+v).join(' → ')+'입니다.')
  }
  if(!detail.length&&[4,5,6,10,11,12,17,18,20,21,23,24,25].includes(j)&&!numeric){
   const terms=[...q.prompt.matchAll(/「([^」]+)」/g)].map(m=>m[1]);
   const first=terms.find(x=>hit(x)!=null||hit(x,1)!=null);
   if(first){
    const value=hit(first)??hit(first,1);
    if(q.ex.includes(value)||answer.includes(value))detail.push('먼저 찾은 항목은 「'+first+'」이고 짝은 「'+value+'」입니다.')
   }
  }
  if(j===45)detail.push('답에서 화살표 앞은 먼저 바꿀 상대이고, 뒤는 다음에 서로 바꿀 두 행입니다.');
  return [how,...detail]
 }
 const support={
  evidence:'직접 본 내용에 밑줄을 긋고, 아직 확인하지 않은 원인이나 추측에는 물음표를 붙여 보세요.',
  talk:'자신이 맡은 일과 팀이 이룬 결과를 구분하세요. 확인할 수 있는 사실로 뒷받침한 설명을 찾아요.',
  db:'조건을 만족한 행만 남기고 같은 번호로 이어지는 기록을 한 건씩 짝지어 보세요.',
  air:'밸브에서 화살표가 시작되는 곳과 끝나는 곳을 짚고 압력이 전달되는 쪽과 빠지는 쪽을 구별해요.'
 };
 function get(q){
  if(!q.studyRef||typeof ChoiceGuide==='undefined')return '';
  const c=ChoiceGuide.source(q);
  if(!c.record)return '';
  const {j}=c,key=q.caseKey,answer=q.choices[q.answer],message=[];
  if(q.proof){
   const calc=calculate(q.proof);
   const cue=key==='project'&&q.proof[1]?concept.lot:key==='talk'&&!/발표|시간|초|분/.test(q.prompt)?support.talk:concept[key];
   if(cue)message.push(cue);
   if(calc.length>1)message.push('계산 순서  '+calc.join('  →  '));
   else if(calc.length===1)message.push('검산  '+calc[0]+'  ·  단위까지 붙인 답은 「'+answer.split(' ｜ ')[0]+'」입니다.');
  }else if(concept[key]){
   message.push(support[key]||concept[key]);
   if(key==='gate'&&/반전|NOT/.test(q.prompt))message.push('반전 표시가 식 전체에 있는지 특정 입력 한 곳에만 있는지 괄호를 확인해요.');
   if(key==='flip'&&/토글|반전/.test(q.prompt))message.push('토글은 현재 값이 1이면 0으로, 0이면 1로 바꾸는 동작입니다.');
  }else if([0,1,2,16].includes(j)){
   const main=answer.split(' ｜ ')[0];
   if(c.code)message.push('이 장의 지령표에서 기계 이름을 먼저 확인해요. G 뒤의 숫자와 그룹 번호는 구분해서 읽습니다.');
   else if(c.bits)message.push('화살표로 연결한 값은 시간 순서입니다. 각 시점의 입력과 그때의 출력을 같은 칸에 나란히 적어 보세요.');
   else if(c.numeric)message.push('계산할 때 적용한 기준은 다음과 같아요. '+c.rule);
   else message.push('「'+main+'」에 해당하는 상황을 수업 장면에서 찾아요. 위 해설에서 그 상황을 알아볼 수 있는 단어를 한 가지 골라 보세요.');
  }else message.push(...paired(c,q));
  if(q.joint!=null){
   const [x,y]=c.data[q.joint%c.data.length],last=answer.split(' ｜ ')[1];
   message.push('세로선 뒤의 추가 기록도 확인해야 한 문제를 맞힐 수 있어요. 「'+x+'」에 맞는 기록은 「'+y+'」입니다. '+(last==='유지'?'추가 기록과 일치하므로 그대로 둡니다.':'추가 기록과 달라서 고쳐야 해요.'))
  }
  return message.join(' ')
 }
 return {get,calculate}
})();
