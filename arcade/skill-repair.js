'use strict';
// 이미 시작한 판은 당시의 보기·순서로 끝내야 하므로 새로 시작하는 수업에만 적용한다.
function refinedSkillRows(record,grade,prior,annotate){
 const [kind,id,title]=record,numeric=kind==='n',logic=kind==='b',code=kind==='c';
 const label=skillLabel(record),L='가나다라마',rows=prior.slice();
 const value=y=>String(y)+(record[5]?' '+record[5]:'');
 const source=numeric?record.at(-1).map(([x,y])=>[x.replaceAll(',',', '),value(y),y]):
  code?record[3].map(([x,g,y])=>[x,y+' (그룹 '+g+')']):record.at(-1);
 const head=numeric?[record[3],record[4]]:logic?['입력열','출력열']:code?['지령','기능과 그룹']:['조건','항목'];
 const cond=numeric?record[3]+' → '+record[4]+'. '+record[6]:code?'수업용 '+title+' 기준으로 기능과 그룹을 함께 대조한다.':record[3];
 const reason=([x,y])=>logic?'입력 ['+x+']의 출력은 ['+y+']':x+' → '+y;
 const explain=(v,ids)=>ids.map(i=>reason(v[i])).join(' / ')+'. ';
 const random=rnd(intSeed('lesson-check|'+id+'|'+grade));
 const indices=[0,1,2,3,4],perm=()=>toss(indices.slice(),random);
 const sample=()=>[source[0],...toss(source.slice(1),random).slice(0,4)];
 const word=i=>L[i],group=ix=>ix.slice().sort().map(word).join('·');
 const put=(at,question,choices,ex,heads,data,key='worksheet')=>{
  rows[at]=annotate({prompt:label+' · '+question,cond,answer:0,choices:[...new Set(choices.map(String))].slice(0,4),
   table:{head:heads,rows:data.map(r=>r.map(String))},ex,caseKey:key})
 };
 if(grade===1){
  if(numeric){
   const tab=v=>v.map(([x],i)=>[L[i],x]),axis=['행',head[0]];
   const sorted=v=>v.map((_,i)=>i).sort((i,j)=>v[i][2]-v[j][2]);
   let v=sample(),order=sorted(v);
   const [a,b,c,d,e]=order;
   put(5,'세 기록을 계산해 결과가 작은 것부터 나열하면?',[
    [a,b,c],[c,b,a],[a,c,b],[b,a,c]].map(seq=>seq.map(j=>L[[a,b,c].sort().indexOf(j)]).join(' → ')),
    explain(v,[a,b,c])+'입력의 크기가 아니라 계산한 결과를 비교한다.',axis,tab([a,b,c].sort().map(i=>v[i])),'order');
   v=sample();order=sorted(v);
   const cut=order[1+id%3],target=v[cut][1];
   const less=id%2===0,selected=order.filter(i=>less?v[i][2]<=v[cut][2]:v[i][2]>=v[cut][2]);
   put(6,'결과가 '+target+(less?' 이하':' 이상')+'인 기록만 남기면 몇 행인가?', [selected.length,selected.length-1,selected.length+1,5,1,2].map(z=>z+'행'),
    explain(v,order)+'기준과 같은 '+word(cut)+'행을 포함하므로 '+group(selected)+'까지 총 '+selected.length+'행이다.',axis,tab(v),'limit');
   v=sample();
   const bad=perm()[0]%4,other=(bad+2)%4;
   put(7,'한 행에 다른 행의 계산값을 옮겨 적었다. 고쳐야 하는 행과 바른 값은?',
    [bad,other,(bad+1)%4,(bad+3)%4].map((i,j)=>word(i)+' / '+v[j===1?bad:j===0?bad:(i+1)%4][1]),
    explain(v,[bad,other])+word(other)+'행의 값을 '+word(bad)+'행에 한 번 더 적었다.',
    ['행',...head],v.slice(0,4).map(([x,y],i)=>[word(i),x,i===bad?v[other][1]:y]),'copy');
   v=sample();order=sorted(v);
   const mid=order[2];
   put(10,'다섯 결과에서 양 끝의 한 개씩을 빼고 남은 세 값의 가운데 값은?', [mid,order[0],order[1],order[3]].map(i=>v[i][1]),
    explain(v,order)+'정렬한 다섯 값 중 세 번째인 '+word(mid)+'행은 양 끝을 제외해도 가운데에 남는다.',axis,tab(v),'middle')
  }else{
   const v=sample(),[a,b,c,d]=perm();
   const removed=[a,b,c].sort();
   const wanted=removed.indexOf(b),nums=[0,1,2];
   put(7,'표에서 두 행의 오른쪽 칸만 서로 뒤바뀌었다. 고치지 않아도 되는 행과 그 값은?',
    [wanted,...nums.filter(i=>i!==wanted)].map(i=>word(i)+' / '+v[removed[i]===a?c:removed[i]===c?a:b][1]),
    explain(v,[a,c,b])+'따라서 '+word(wanted)+'행은 그대로 둔다.',['행',...head],
    removed.map((i,j)=>[word(j),v[i][0],v[i===a?c:i===c?a:b][1]]),'swap');
   const w=sample(),[i,j,k,l]=perm();
   put(8,'표의 세 조건에 알맞은 카드를 한 번씩 쓴다. 보기 중 쓰지 않는 카드는?',
    [l,k,i,j].map(t=>w[t][1]),explain(w,[i,j,k])+'남는 카드의 짝은 '+w[l][0]+'이다.',
    ['순서',head[0]],[i,j,k].map((z,n)=>[n+1,w[z][0]]),'unused')
  }
 }
 if(grade===2){
  const v=sample(),s=perm(),wrong=s.slice(0,1+random(4));
  const offset=1+random(4);
  put(10,'원래 조건은 그대로 두고 오른쪽 기록만 정정한다. 몇 행을 고쳐야 하는가?',
   [wrong.length,1,2,3,4].map(z=>z+'곳'),explain(v,wrong)+'고칠 곳은 '+group(wrong)+'행이다.',
   ['행',...head],v.map(([x,y],i)=>[word(i),x,wrong.includes(i)?v[(i+offset)%5][1]:y]),'count');
  const w=sample(),[a,b,c,d,e]=perm();
  const valid=new Set([b,c].filter(()=>random(2)===1));
  const decision=[b,c].map(i=>valid.has(i)?'유지':'변경');
  put(11,'두 건을 검토한다. 1번과 2번 각각에서 제안대로 바꿀지, 원래 기록을 유지할지 순서대로 고르면?',
   [decision.join(' / '),'변경 / 변경','변경 / 유지','유지 / 변경','유지 / 유지'],
   explain(w,[b,c])+decision.map((v,j)=>(j+1)+'번은 '+(v==='유지'?'원래 기록이 맞다.':'변경안이 맞다.')).join(' '),
   ['번호',head[0],'원래 기록','변경안'],[b,c].map((i,j)=>[j+1,w[i][0],w[valid.has(i)?i:d][1],w[valid.has(i)?a:i][1]]),'proposal');
  const z=sample(),order=perm(),factors=toss([[3,4],[5,3],[2,5],[4,2],[2,9]],random);
  const list=order.slice(0,2+id%2),loss=i=>factors[i][0]*factors[i][1];
  list.sort((i,j)=>loss(j)-loss(i));
  const best=list[0];
  put(13,'틀린 기록 한 행만 먼저 바로잡는다. 건수와 건당 감점의 곱이 가장 큰 오류 행은?',
   [best,...order].map(word),explain(z,list)+'오류 행의 감점은 '+list.map(i=>word(i)+' '+factors[i].join('×')+'='+loss(i)+'점').join(', ')+'. 맞는 행은 감점하지 않는다.',
   ['행',...head,'건수','점/건'],z.map(([x,y],i)=>[word(i),x,list.includes(i)?z[(i+1)%5][1]:y,...factors[i]]),'priority')
 }
 if(grade===3){
  const v=sample(),[a,b,c,d,e]=perm(),left=[a,b],right=[a,d];
  if(id%3!==0)left.push(c);
  if(id%3===2)right.push(e);
  const good=indices.filter(i=>!left.includes(i)&&!right.includes(i));
  const match=good.length;
  const ans=(i,count)=>word(i)+' / '+count+'개';
  put(14,'두 사람의 판정을 따로 채점한다. 둘 다 틀린 행과 둘 다 맞은 행의 수를 순서대로 고르면?',
   [ans(a,match),ans(b,match),ans(a,(match+1)%3),ans(d,(match+2)%3)],
   explain(v,indices)+'첫째 오류는 '+group(left)+', 둘째 오류는 '+group(right)+'이다. 둘 다 틀린 행은 '+word(a)+'이고 '+(match?'둘 다 맞은 행은 '+group(good)+'로 '+match+'개다.':'둘 다 맞은 행은 없다.'),
   ['행',head[0],'첫째','둘째'],v.map(([x,y],i)=>[word(i),x,left.includes(i)?v[(i+1)%5][1]:y,right.includes(i)?v[(i+2)%5][1]:y]),'intersection')
 }
 return rows.map((q,i)=>{
  if(q!==prior[i])return q;
  let {prompt,cond='',ex,choices}=q;
  ex=ex.replace('켜짐은 세 번째 경계, 꺼짐은 다섯 번째에 읽고 여섯 번째 경계에 반영한다.','켜진 입력은 두 번째 경계에서 읽어 세 번째에 출력한다. 꺼진 입력은 다섯 번째에 읽어 여섯 번째에 출력한다.')
   .replace(/ 따라서 선택할 답은 .*?이다\.(?= 추가 기록은|$)/,'');
  if(logic){
   if(grade===1&&(i===6||i===12))prompt=prompt.replace(' · ',' · 보기의 입력열 중에서 ');
   if(grade===2&&i===4)choices=choices.map(s=>s.replace(/^([01]+ → [01]+) → ([01]+ → [01]+)/,'입력 [$1] / 출력 [$2]'));
   const separate=txt=>txt.replace(/([01]{2,} → [01]{2,}) → ([01]{2,} → [01]{2,})/g,'입력 [$1] / 출력 [$2]');
   cond=separate(cond);ex=separate(ex)
  }
  if(ex.length<15){
   const details={'전압 → V.':'전압은 두 점 사이의 전위차다. 단위는 볼트(V)이고, 전류를 나타내는 암페어(A)와 구별한다.',
    '저항 → Ω.':'전압을 전류로 나눈 값이 저항이다. 1 V에서 1 A가 흐를 때의 저항이 1 Ω이다.',
    '전류 → A.':'전류는 단위 시간에 이동하는 전하량이다. 단위는 암페어(A)이며 전압 단위 V와 구별한다.',
    'BZ → 부저.':'회로도에서 BZ는 소리로 상태를 알리는 부저다. 빛으로 표시하는 PL과 구별한다.',
    'PL → 표시등.':'수업 도면의 PL은 램프를 켜 상태를 눈으로 알린다. 소리로 알리는 부저 BZ와 역할이 다르다.',
    '준비 기능 → G.':'G는 준비 기능으로 이송 경로나 가공 방식을 지시한다. 공구 선택에 쓰는 T와 구별한다.',
    '공구 지령 → T.':'공구를 지정할 때는 공구 기능 T를 쓴다. 움직임의 종류를 정하는 준비 기능 G와 다르다.'};
   ex=details[ex]||ex
  }
  return {...q,prompt,cond,ex,choices}
 })
}
// 첫 네 칸과 미출제 우선순위는 유지하고 한 실습의 소문제가 줄줄이 붙는 경우만 줄인다.
function spreadLessonDeck(list,rows,band){
 const theme=i=>rows[i].caseKey||('base'+(i%3));
 for(let start=0;start<list.length;){
  let end=start+1;while(end<list.length&&band(list[end])===band(list[start]))end++;
  for(let i=start;i<end;i++){
   const prev=i?theme(list[i-1]):'',counts=new Map();
   for(let j=i;j<end;j++){const key=theme(list[j]);counts.set(key,(counts.get(key)||0)+1)}
   let best=i,n=0;
   for(let j=i;j<end;j++){
    const key=theme(list[j]);
    if(key!==prev&&counts.get(key)>n){best=j;n=counts.get(key)}
   }
   if(best!==i)list.splice(i,0,list.splice(best,1)[0])
  }
  start=end
 }
 return list
}
