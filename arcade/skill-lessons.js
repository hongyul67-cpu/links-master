'use strict';
// 건별 수업 색인. 앞의 과제부터 해당 차시와 직접 관련된 실습이다.
// 자료가 서로 다른 과목에서 같은 수업 번호를 쓰지 않도록 슬라이드 고유 번호로 연결한다.
const skillTopics=[
 ['0 31 51-56 66-71 73','view scale cut hole'],
 ['1 29 44 45','fit cut measure gear'],
 ['2 4 42 50','hole measure fit cut'],
 ['3 5 30 34-39 41 43 48 49 81 82','scale measure fit hole'],
 ['6 7 17 18 22 25 27 28 112 115 117 118 156','scan time gate pulse latch'],
 ['8 9 12-14 16 173-176 199','latch gate scan dc'],
 ['10 20 114 157-159','gate latch scan pulse'],
 ['11 24 26 111 116 131-134 168-172 187 412-417','air time gate scan pulse'],
 ['15 19 21 23 113 160 198 200-202','pulse scan time latch gate'],
 ['32 40 57-65','cut view hole scale'],
 ['33 75 78 79 86 87 93 94 97-101 407','measure lot test fit'],
 ['46 47 148 295-300','gear feed measure fit'],
 ['72 74','scale view layout cut'],
 ['76 77 418-426','weld cut measure gas'],
 ['80 83-85 88-92 95 96 405 406 408','test measure lot heat'],
 ['102 307-309 314 316-318 321-326 331 332 344-361','gate binary flip latch'],
 ['103 104 119-122 151-153 409','project time evidence lot'],
 ['105-108 110 129 130 161 162 411 526 528 556','measure fit cut hole'],
 ['109 128','gas measure air lot'],
 ['123-127','chip measure lot'],
 ['135-146 154','net binary file lot'],
 ['147 149 150 155 163-167 287-294 301-306','gear pulse time gate scan'],
 ['177-182','power dc lot time'],
 ['183-186 188-197 203-206','heat time power gas'],
 ['207-220 242-254','file net binary evidence'],
 ['221-229 239 240 255-270 272-284 560-565','sheet lot file db'],
 ['230-235 241','db sheet file lot'],
 ['236-238 285 286','sheet time lot evidence'],
 ['271','sheet lot file'],
 ['310-313 315 319 320 327-330 333 340 342 343','binary gate flip net'],
 ['334-339 341','flip gate binary pulse'],
 ['362-384','dc power measure gate'],
 ['385-397','gas heat measure evidence'],
 ['398-404','evidence gas time measure'],
 ['410','test fit measure gear'],
 ['427-430 471 527','path feed gear measure'],
 ['431-470 472-525','feed path measure fit gear hole time'],
 ['529-531','time lot evidence pulse'],
 ['532-548','rail evidence time project'],
 ['549-555','power dc pulse net'],
 ['557-559 566-576','layout file sheet talk'],
 ['577-589','evidence project talk lot'],
 ['590-597','talk evidence project lot'],
 ['598-600 607 628','evidence file talk project'],
 ['601-606 608-613 616 629 630 632 634','project talk evidence lot'],
 ['614 615 617-627 631 633','lot evidence time measure pulse']
];
const skillByIndex=new Map();
for(const [range,tags] of skillTopics){
 for(const part of range.split(' ')){
  const [first,last=first]=part.split('-').map(Number);
  for(let n=first;n<=last;n++)skillByIndex.set(n,tags.split(' '))
 }
}
const skillTitle={
 view:'입체와 투상도',scale:'도면 출력',cut:'단면 판독',fit:'공차와 조립',measure:'계기 보정',hole:'구멍 배치',gear:'기어 전달',path:'경로 해석',feed:'가공 조건',chip:'감광막·식각',air:'실린더',latch:'자기유지',scan:'입출력 시점',pulse:'계수기',time:'공정 시간',gate:'접점과 논리',flip:'기억 회로',binary:'자료 표현',dc:'분압 회로',net:'신호 전송',test:'재료 시험',lot:'검사 성적',power:'에너지 환산',heat:'열수지',gas:'기체 물성',weld:'용접 도면',file:'파일 관리',sheet:'생산일보',db:'관계형 자료',layout:'그림 배치',rail:'이동 기록',project:'일정과 자재',evidence:'검증 기록',talk:'발표와 면접'
};
function skillLabel(record){
 return record[0]==='c'?record[2]+' '+record[3][0][0]:record[2]
}
// 단순히 정답 행을 외우지 못하도록 오류 위치와 우선순위를 수업마다 바꾼다.
function skillReview(record,grade){
 const [kind,id,topic,...args]=record,title=skillLabel(record);
 const [rule,rows]=kind==='n'?[args[0]+' · '+args[1]+' · '+args[3],args[4].map(([x,y])=>[x.replaceAll(',',', '),y+(args[2]?' '+args[2]:'')])]:
  kind==='c'?['수업의 '+topic+' 기준이다. 실제 장비의 작동이나 지령 실행을 가정하지 않는다.',args[0].map(([code,g,meaning])=>[code,meaning+' (그룹 '+g+')'])]:[args[0],args[1]];
 const head=kind==='n'?[args[0],args[1]]:kind==='c'?['지령','기능과 그룹']:kind==='b'?['입력','결과']:['관찰·조건','기록'];
 const t=(headers,body)=>({head:headers,rows:body.map(row=>row.map(String))});
 const L='가나다라마',arr=rows.slice(0,1).concat(toss(rows.slice(1),rnd(intSeed(title+'@'+id+grade)))).slice(0,5);
 const out=[],word=i=>L[i],pair=(a,b)=>a+' / '+b;
 const why=(list)=>list.map(([a,b])=>a+' → '+b).join(' / ')+'.';
 function q(prompt,answer,choices,ex,table,condition=''){
  out.push({prompt:title+' · '+prompt,answer:0,choices:[...new Set([answer,...choices].map(String))].slice(0,4),ex,table,cond:[rule,condition].filter(Boolean).join('\n'),caseKey:'review'})
 }
 const shuffle=(items,s)=>toss(items.slice(),rnd(intSeed(id+'r'+s)));
 const order=shuffle([0,1,2,3,4],grade);
 const names=order.map(word);
 const alt=(a,b,c,d)=>[pair(a,c),pair(d,b),pair(b,a),pair(d,c)];
 const [a,b,c,d,e]=order;
 const A=arr.map(v=>v[0]),B=arr.map(v=>v[1]);
 if(grade===2){
  q('검토 요청 두 건의 오른쪽 칸이 비었다. 요청 순서대로 채우면?',pair(B[0],B[2]),alt(B[0],B[2],B[4],B[3]),why([arr[0],arr[2]]),t(['요청',head[0]],[[1,A[0]],[2,A[2]]]));
  q('조건이 하나씩 밀려 입력된 구간의 시작을 찾는다. 처음 불일치하는 행은?',word(b),names,why(arr)+' 위에서부터 확인하면 '+word(b)+'행에서 처음 어긋난다.',t(['행',...head],arr.map(([x,y],i)=>[word(i),x,i<b?y:B[(i+1)%5]])));
  const edits=arr.map(([x,y],i)=>[word(i),x,i===a?B[b]:i===c?B[e]:y]);
  q('한 건만 먼저 재검토할 수 있다. 기록이 틀린 행 중 예상 손실이 큰 행은?',word(a),names,why([arr[a],arr[c]])+' 두 불일치 중 '+word(a)+'행이 '+word(c)+'행보다 손실이 크다.',t(['행',...head,'손실(점)'],edits.map((r,i)=>[...r,[8,4,3,9,10][order.indexOf(i)]])));
 }else{
  const cost=order.map((_,j)=>[2,3,5,7,11][(j+id)%5]),w=cost[a]+cost[d];
  const wrong=arr.map(([x,y],i)=>[word(i),x,i===a?B[b]:i===d?B[e]:y,cost[i]]);
  q('오류가 있는 행만 수정한다. 한 행당 표에 적힌 시간이 걸린다면 총 수정 시간은?',w+'분',[cost[b]+cost[e],cost[a]+cost[c],cost[d]+cost[c],28-w,28].map(z=>z+'분'),why(arr)+` ${word(a)}와 ${word(d)}가 달라 ${cost[a]}+${cost[d]}=${w}분이다.`,t(['행',...head,'분'],wrong));

  const shift=Array.from({length:5},(_,i)=>i);shift[a]=b;shift[b]=c;shift[c]=a;
  q('세 행의 오른쪽 칸이 순환 이동했다. 먼저 '+word(a)+'행을 어느 행과 맞바꾸고, 이어 남은 어느 두 행을 바꾸면 모두 복구되는가? 첫 교환에서 '+word(a)+'행을 확정한다.',
   word(c)+' → '+[word(b),word(c)].sort().join('·'),[word(b)+' → '+[word(b),word(c)].sort().join('·'),word(c)+' → '+[word(a),word(b)].sort().join('·'),word(d)+' → '+[word(a),word(c)].sort().join('·')],
   why([arr[a],arr[b],arr[c]])+' '+word(a)+'에 필요한 값은 현재 '+word(c)+'에 있다. 둘을 바꾸고 '+word(b)+'와 '+word(c)+'를 맞바꾼다.',t(['행',...head],arr.map(([x,y],i)=>[word(i),x,B[shift[i]]])));
  const preds=arr.map(([x,y],i)=>[word(i),x,i===a||i===b?B[c]:y,i===a||i===d?B[e]:y]);
  q('두 검토자가 동시에 틀린 행과 두 검토자가 모두 맞은 행의 수를 각각 고르면?',word(a)+' / 2개',[word(b)+' / 2개',word(d)+' / 1개',word(a)+' / 3개'],
   why(arr)+' 첫 검토자는 '+word(a)+'·'+word(b)+', 둘째는 '+word(a)+'·'+word(d)+'가 틀렸다. 공통 오류는 '+word(a)+', 모두 맞은 곳은 '+word(c)+'·'+word(e)+'다.',t(['행',head[0],'첫째','둘째'],preds));
  const before=arr.map(([x,y],i)=>[word(i),x,i===a||i===b?B[c]:y,i===a||i===e?B[d]:y]);
  q('변경 전에는 맞았지만 변경 후에 틀린 행과 그 행의 올바른 값은?',pair(word(e),B[e]),[pair(word(a),B[a]),pair(word(b),B[b]),pair(word(e),B[d])],
   why([arr[a],arr[b],arr[e]])+' 두 번 모두 틀린 '+word(a)+'와 고쳐진 '+word(b)+'를 제외하면 새 오류는 '+word(e)+'다.',t(['행',head[0],'변경 전','변경 후'],before));
 }
 return out
}



// 같은 사례가 다른 장에 있으면 이 장 활동지에서 독립된 판정 근거를 하나 더 요구한다.
// 한쪽을 알아도 다른 한쪽을 판별해야 하므로 보기는 두 판단의 네 조합으로 제시한다.
function jointCheck(record,q,index){
 const [kind,id,name,...args]=record;
 const values=kind==='c'?args[0].map(([x,g,y])=>[x,y+' (그룹 '+g+')']):
   kind==='n'?args.at(-1).map(([x,y])=>[x.replaceAll(',',', '),y+(args[2]?' '+args[2]:'')]):args.at(-1);
 const size=values.length,which=index%size,second=(which+1+Math.floor(index/size)%(size-1))%size;
 const [x,y]=values[which],bad=values[second][1];
 const test=((index+intSeed(q.prompt+'~'+id))%2)===1;
 const guess=test?bad:y;
 const ref=kind==='c'?name:kind==='n'?args[0]+' → '+args[1]:kind==='b'?args[0]:name;
 if(q.prompt.includes('「'+x+'」')||q.prompt.includes('「'+y+'」'))return null;
 const next=[q.choices[q.answer],q.choices[(q.answer+1+second%(q.choices.length-1))%q.choices.length]];
 const result=test?'수정':'유지',opposite=test?'유지':'수정';
 const decision='추가 판정 · '+ref+'\n기록 「'+x+' → '+guess+'」';
 const cond=[q.cond,decision,kind==='n'?args[3]:'','두 번째 답은 이 기록이 옳으면 유지, 틀리면 수정이다.'].filter(Boolean).join('\n');
 const choices=next.flatMap(c=>[c+' ｜ '+result,c+' ｜ '+opposite]);
 const ex=q.ex.trim()+' 추가 기록은 '+x+' → '+y+'이므로 '+result+'한다.'+(test?' 혼동한 짝은 '+values[second][0]+' → '+bad+'이다.':'');
 return {...q,cond,choices,answer:0,ex,joint:index}
}
function revisedLessonRows(record,grade,legacy,annotate){
 const [kind,id]=record,label=skillLabel(record),pool=skillByIndex.get(id);
 if(!pool)throw Error('실습 분야 누락 '+id);
 const random=rnd(intSeed('course-v1-'+id));
 const keys=[pool[0],...toss(pool.slice(1),random).slice(0,2)];
 const field=keys.map(key=>workshopCase(key,id,grade).map(q=>annotate({...q,caseKey:key,prompt:label+' · '+skillTitle[key]+' 실습 · '+q.prompt})));
 const items=grade===1?[]:skillReview(record,grade).map(annotate);
 const keep=grade===1?[0,1,2,3,4,5,6,7,8,9,10,11,14]:grade===2?[0,1,2,3,5,7,8,10,11,13]:[];
 const old=keep.map(pos=>{
  const q=legacy[pos],answer=q.choices[q.answer],line=q.ex.trim();
  const edited={...q,oldIndex:pos};
  if(id===634&&grade===1){
   const correct=s=>typeof s==='string'?s.replaceAll('남은3개','예비2개'):s;
   edited.prompt=correct(q.prompt);edited.choices=q.choices.map(correct);
   if(q.art)edited.art=correct(q.art);
   if(q.table)edited.table={...q.table,rows:q.table.rows.map(r=>r.map(correct))};
   edited.ex='인계서에서 220 Ω은 규격, 2개는 예비 수량, 부품함 2번 칸은 위치다. 부품 종류별로 숫자 뒤의 단위를 구별한다.';
  }else if(pos>=3||grade===2&&pos>=1){
   const extra=kind==='b'?record[3]:kind==='n'?record[6]:'';
   const pairs=kind==='n'?[]:record.at(-1);
   let ref='';
   if(pairs.length&&pos<8&&grade===1){
    const at=pos-3,other=pairs[(at+1)%pairs.length];
    ref='비교할 항목은 '+other[0]+' → '+other.at(-1)+'이다.';
   }
   edited.ex=[extra&&!line.includes(extra)?extra:'',line,ref,q.table?'따라서 선택할 답은 '+answer+'이다.':''].filter(Boolean).join(' ');
  }else if(!line.includes(answer)&&line.length<90&&q.choices.length>=3){
   edited.ex=line+' 이 조건에 맞는 답은 '+answer+'이다.'
  }
  return edited
 });
 // 도입 네 칸에도 사례를 넣어 4문제 판에서 새 내용이 보이게 한다.
 const rows=grade===3?[...field.map(s=>s[0]),items[0],...field.flatMap(s=>s.slice(1)),...items.slice(1)]:
  [...old.slice(0,3),field[0][0],...old.slice(3),...items,...field.slice(1).flat()];
 if(grade===3&&skillFocus[id]){
  const [prompt,a,b,c,d,ex]=skillFocus[id];
  rows[3]=annotate({prompt,choices:[a,b,c,d],answer:0,ex,caseKey:'focus'})
 }
 // 번호는 난이도별 16개씩 기초 0~15, 적용 16~31, 심화 32~47이다.
 for(const [position,rule] of skillLinks[id]||[]){
  const j=position-(grade-1)*16;
  if(j>=0&&j<16)rows[j]=jointCheck(record,rows[j],rule)
 }
 return rows
}
