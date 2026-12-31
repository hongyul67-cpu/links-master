'use strict';
// 장마다 세 개의 독립된 목록을 만든다. 보기와 출제 순서는 판을 시작할 때 섞는다.
// 화면에 없는 긴 설명으로 정답을 정하지 않도록 필요한 비교 조건은 문항에 붙인다.
function longExercises(record,related,grade){
 const [kind,index,label,...args]=record;
 const result=[],L=i=>'가나다라마바사아자차'[i],T=(head,rows)=>({head,rows});
 const cycle=(a,n)=>a.slice(n%a.length).concat(a.slice(0,n%a.length));
 const join=a=>a.join(' → '), duo=(a,b)=>a+' / '+b,group=a=>a.slice().sort().join('·');
 const move=seq=>[seq,[seq[1],seq[0],...seq.slice(2)],seq.slice().reverse(),[seq[0],...seq.slice(1).reverse()]].map(join);
 const sets=(a,b,c,d)=>[[a,b],[b,c],[a,d],[c,d]].map(group);
 function put(prompt,choices,ex,table,cond){
  result.push({prompt:label+' · '+prompt,choices,answer:0,ex,table,cond})
 }
 if(kind==='n'){
  const [axis,value,unit,rule,records]=args;
  const fmt=x=>String(+x.toFixed(6))+(unit?' '+unit:'');
  const x=i=>records[i][0].replaceAll(',',', '),y=i=>records[i][1],v=i=>fmt(y(i));
  const calc=list=>list.map(i=>x(i)+' → '+v(i)).join(' / ')+'.';
  const tab=list=>T(['행',axis],list.map((i,j)=>[L(j),x(i)]));
  const row=(list,i)=>L(list.indexOf(i)),ascending=list=>list.slice().sort((a,b)=>y(a)-y(b));
  const ask=(q,list,choices,why='',table=tab(list))=>put(q,choices,calc(list)+' '+why,table,value+' · '+rule);
  const R=(a,b,c,d)=>cycle([a,b,c,d],index+a+b);
  const locate=(list,i)=>[i,...list.filter(a=>a!==i)].map(j=>row(list,j));
  const descending=list=>ascending(list).reverse().map(i=>row(list,i));
  const dif=(a,b)=>+Math.abs(y(a)-y(b)).toFixed(6);
  const options=n=>[n,n*2,n/2,n*3].map(v=>unit==='%'?String(+v.toFixed(6))+'%p':fmt(v));
  const range=(list,target)=>{const a=ascending(list);return sets(...target.concat(a.filter(i=>!target.includes(i))).map(i=>row(list,i)))};
  const check=(caption,list,invalid,keep,shift=1)=>{
   const bad=list.filter(i=>invalid.includes(i)),good=list.filter(i=>!invalid.includes(i));
   const table=T(['행',axis,'기록값'],list.map((i,j)=>[L(j),x(i),v(bad.includes(i)?list[(j+shift)%list.length]:i)]));
   const picks=(keep?good:bad).concat(keep?bad:good).map(i=>row(list,i));
   ask(caption,list,picks.length===4&&invalid.length===2?sets(...picks):picks,'다시 계산한 값이 기록값과 같은지 행별로 확인한다.',table)
  };
  const last=records.length-1;
  if(grade===1){
   const a=R(3,2,5,1),b=R(4,1,6,3),c=R(last,0,4,2),d=R(6,0,5,2);
   ask('처음 한 줄을 계산했다. 빈 결과 칸에 넣을 값은?',[2],[2,0,1,4].map(v));
   ask('두 번째 측정에서 「'+x(3)+'」을 대입하면 얼마인가?',[3],[3,6,2,4].map(v));
   ask('가와 나 중 가의 '+value+' 값만 읽으면?',[5,0],[5,0,3,4].map(v));
   ask('실습표에서 마지막 행의 값과 첫 행의 값을 차례로 쓰면?',a,[[3,0],[0,3],[1,0],[3,1]].map(([i,j])=>duo(v(a[i]),v(a[j]))));
   ask('결과가 '+v(6)+'인 행을 표시하면?',b,locate(b,6));
   ask('단위까지 포함해 '+row(c,last)+'행의 계산을 완성하면?',c,[last,0,1,4].map(v));
   ask('첫 두 행 중 어느 쪽이 더 큰가?',[1,4],y(1)>y(4)?['가','나','두 값이 같다']:['나','가','두 값이 같다']);
   ask('세 결과 중 가장 작은 값을 고르면?',[0,3,6],ascending([0,3,6]).map(v));
   check('한 곳에 잘못 옮긴 값을 찾으면?',d,[5],false);
   const p=R(3,5,4,1);
   ask('결과가 '+v(3)+'과 같은 조건을 원자료에서 찾으면?',p,[3,4,1,5].map(x));
   ask('검산값 '+v(4)+'보다 큰지 작은지 나행을 판정하면?',[4,2],y(2)>y(4)?['큼','같음','작음']:['작음','같음','큼']);
   ask('두 번 측정한 결과를 가, 나 순서로 적으면?',[6,1],[[6,1],[1,6],[6,4],[2,1]].map(([i,j])=>duo(v(i),v(j))))
  }else if(grade===2){
   const a=R(3,5,6,last),b=R(0,1,3,7),c=R(4,0,5,2),d=R(1,6,2,5);
   const sc=ascending(c),sd=ascending(d),sa=ascending(a),sb=ascending(b);
   ask('가장 작은 결과가 나온 행과 그 값은?',a,sa.map(i=>duo(row(a,i),v(i))));
   ask('가에서 나로 바뀌었을 때 변화의 크기는?',[3,5],options(dif(3,5)),'변화의 크기는 큰 값에서 작은 값을 빼서 구한다.');
   ask('계산값이 '+v(sc[1])+' 이하인 두 행은?',c,range(c,sc.slice(0,2)));
   ask('결과가 '+v(sd[1])+'보다 큰 두 기록은?',d,range(d,sd.slice(2)));
   ask('네 결과에서 최댓값과 최솟값의 간격은?',b,options(dif(sb[3],sb[0])),'양 끝 값의 차이를 구한다.');
   ask('위에서부터 세 행을 큰 값 순으로 정리하면?',a.slice(0,3),move(descending(a.slice(0,3))));
   check('검사표에서 기준식과 일치하는 유일한 행은?',c,c.slice(1),true,2);
   ask('최댓값만 제외한 뒤 남은 값 중 가장 큰 것은?',b,[sb[2],sb[3],sb[1],sb[0]].map(v));
   ask('원자료의 가와 라를 비교했다. 작은 쪽의 결과는?',d,ascending([d[0],d[3]]).concat([d[1],d[2]]).map(v));
   ask('각 칸에 결과를 적었다. 행과 값이 서로 맞는 짝은?',c,c.map((i,j)=>duo(L(j),v(j===0?i:c[j-1]))));
   ask('검산 기준 '+v(sa[2])+' 이상인 행 중 기준과 차이가 가장 작은 행은?',a,locate(a,sa[2]));
   const three=ascending([b[0],b[2],b[3]]);
   ask('가·다·라만 골랐다. 세 결과의 가운데 값은?',b,[three[1],three[2],three[0],b[1]].map(v),'세 값을 정렬해 양끝을 제외한다.')
  }else{
   const a=R(last,6,1,4),b=R(2,3,7,0),c=R(5,7,0,1),d=R(4,5,2,3);
   const sa=ascending(a),sb=ascending(b),sc=ascending(c),sd=ascending(d);
   check('인계한 결과 중 원자료와 달라 수정할 두 행은?',a,[a[1],a[3]],false,2);
   check('재입력 오류가 두 곳이다. 값이 맞아 보존할 행은?',b,[b[0],b[3]],true);
   ask('최솟값과 최댓값을 버리고 남은 두 값의 차이는?',d,options(dif(sd[2],sd[1])),'정렬 후 가운데 두 값을 비교한다.');
   ask('하한 '+v(sc[0])+' 초과, 상한 '+v(sc[3])+' 미만으로 선별하면?',c,range(c,sc.slice(1,3)),'두 경계값은 제외한다.');
   ask('큰 값부터 차례로 네 행의 기호를 기록하면?',b,move(descending(b)));
   ask('작은 값 두 건을 제외했다. 남은 두 값의 차이는?',a,options(dif(sa[3],sa[2])));
   const delta=dif(sc[3],sc[0]),pairs=[[sc[3],sc[0]],[sc[3],sc[1]],[sc[2],sc[1]],[sc[2],sc[0]]];
   ask('두 결과의 차이가 정확히 '+options(delta)[0]+'인 행을 묶으면?',c,pairs.map(p=>group(p.map(i=>row(c,i)))),'가장 큰 차이는 양 끝에서 생긴다.');
   const asc=ascending(d),seq=[asc[1],asc[3],asc[0],asc[2]];
   ask('나·다·라 세 행만 비교해 중간 크기인 결과를 고르면?',seq,[asc[2],asc[0],asc[3],asc[1]].map(v));
   const ab=[sb[0],sb[3],sb[1],sb[2]];
   ask('가와 나의 차이에서 다와 라의 차이를 빼면? (각 차이는 절댓값)',ab,options(dif(sb[3],sb[0])-dif(sb[2],sb[1])),'두 쌍의 차이를 각각 양수로 계산한 뒤 뺀다.');
   const goal=y(sa[3]),dist=goal-y(sa[0]);
   ask('모든 행을 '+v(sa[3])+'에 맞출 때 가장 큰 증가량은?',a,options(dist),'가장 작은 값과 목표의 차이다.');
   ask('가장 큰 행과 가장 작은 행의 결과를 맞바꾼 뒤, 큰 값 순서는?',c,move([sc[0],sc[2],sc[1],sc[3]].map(i=>row(c,i))),'양끝의 행 기호만 바뀐다.');
   const step=[sd[2],sd[0],sd[3],sd[1]];
   ask('가에서 라까지 결과가 어떻게 변하는가?',step,['감소 → 증가 → 감소','증가 → 감소 → 증가','감소 → 감소 → 증가','증가 → 증가 → 감소'],'바로 앞 행의 결과와 비교한다.')
  }
  return result
 }
 const cnc=kind==='c',logic=kind==='b';
 const first=cnc?args[0].map(t=>[t[0],t[2]]):args[1];
 const second=related?.[1],main=cnc?label+' '+first[0][0]:label;
 const desc=cnc?'수업에 사용한 '+label+' 기준으로 판단한다.':args[0]||'';

 // 주제별 사례를 섞을 때는 두 예제의 적용 범위를 따로 적는다.
 const A=first.map(([x,y])=>[x,y]);
 const B=second?toss(second.slice(),rnd(intSeed(main+'|'+index))):[A[5],A[6],A[7],A[0],A[4],A[2],A[3],A[1]];
 const context=(other=false)=>other?[desc,'관련 실습 · '+(related?.[0]||main)].filter(Boolean).join('\n'):desc;
 const name=cnc?'지령':logic?'입력':'조건',effect=cnc?'기능':logic?'출력':'판정';
 const Q=(prompt,choices,ex,table,other=false)=>{
  put(prompt,choices,ex,table,context(other));
  if(cnc)result.at(-1).prompt=main+' · '+prompt
 };
 const why=(data,list)=>[...new Set(list)].map(i=>logic?'입력 '+data[i][0]+'의 출력은 '+data[i][1]:data[i].join(' → ')).join(' / ')+'.';
 const order=(data,list)=>cycle(list,index+grade+data[0][0].length);
 const card=(data,list,reverse=false)=>T(['기호',reverse?effect:name],list.map((i,j)=>[L(j),data[i][reverse?1:0]]));
 function test(data,list,mask,question,answer,other=false,reverse=false){
  const mix=toss(ramp(list.length),rnd(intSeed(index+'|'+question)));
  list=mix.map(i=>list[i]);mask=mix.map(i=>mask[i]);
  const columns=list.map((i,j)=>[L(j),data[i][0],data[mask[j]][1]]);
  const wrong=list.map((i,j)=>i!==mask[j]?L(j):'').filter(Boolean);
  const right=list.map((i,j)=>i===mask[j]?L(j):'').filter(Boolean);
  const a=answer==='wrong'?wrong:right,b=answer==='wrong'?right:wrong;
  const options=answer==='count'?[wrong.length,...[0,1,2,3,4,5].filter(n=>n!==wrong.length).slice(0,3)].map(n=>n+'곳'):
    a.length===1?a.concat(b):sets(...a,...b);
  Q(question,options,why(data,list)+' 잘못 적은 행은 '+(wrong.join('·')||'없음')+'.',
   T(['행',...reverse?[effect,name]:[name,effect]],columns.map(([l,x,y])=>reverse?[l,y,x]:[l,x,y])),other)
 }
 const grid=(data,list)=>T(['행',name,effect],list.map((i,j)=>[L(j),data[i][0],data[i][1]]));
 const seq=(data,list,targets)=>targets.map(i=>L(list.indexOf(i)));
 const path=(data,list,targets,question,reverse,other)=>{
  const values=targets.map(i=>'「'+data[i][reverse?0:1]+'」');
  Q(question+' '+join(values)+' 순으로 찾은 기호는?',move(seq(data,list,targets)),why(data,targets),card(data,list,reverse),other)
 };
 const dual=(data,i,j,other=false,reverse=false)=>{
  const u=reverse?0:1,v=1-u,k=(j+2)%data.length===i?(j+1)%data.length:(j+2)%data.length;
  Q((reverse?'결과에서 짝을 찾는다. ':'두 칸을 완성한다. ')+'「'+data[i][v]+'」와 「'+data[j][v]+'」에 각각 대응하는 것은?',
   [[i,j],[j,i],[i,k],[k,j]].map(([a,b])=>duo(data[a][u],data[b][u])),why(data,[i,j]),null,other)
 };
 if(grade===1){
  const drill=(data,i,rev,other,prompt)=>{
   const options=[0,1,2].map(d=>data[(i+d)%data.length][rev?0:1]);
   Q('「'+data[i][rev?1:0]+'」'+prompt,options,why(data,[i]),null,other)
  };
  drill(A,1,false,false,'에 해당하는 '+effect+'은?');
  drill(A,2,true,false,'에 맞는 '+name+'을 찾으면?');
  drill(A,3,false,false,'에 맞게 빈칸에 넣을 내용은?');
  drill(A,4,true,false,'에 해당하는 '+name+'은?');
  const a=order(A,[2,0,4]),b=order(B,[0,1,2]),c=order(A,[1,3,4]),d=order(B,[1,2,3]);
  test(A,a,[a[0],a[1],a[0]],'세 행 중 잘못 적힌 한 곳은?','wrong');
  const pair=seq(A,c,[3,1,4]);
  Q('「'+A[3][0]+'」 및 「'+A[1][0]+'」에 맞는 카드 두 장은?',[[0,1],[1,2],[0,2]].map(p=>group(p.map(i=>pair[i]))),why(A,c),card(A,c,true));
  if(logic)dual(A,5,2,true,true);
  else if(cnc){
   const rows=args[0],g=rows[0][1],correct=rows.filter(r=>r[1]===g);
   const counts=[correct.length,...[1,2,3,4,5].filter(i=>i!==correct.length).slice(0,3)];
   Q('현재 지령과 그룹이 같은 코드는 기준 지령까지 포함해 몇 개인가?',counts.map(i=>i+'개'),
    '그룹 '+g+'에 속한 지령은 '+correct.map(r=>r[0]).join(', ')+'.',T(['지령','그룹'],rows.map(r=>r.slice(0,2))))
  }else drill(B,0,false,true,'의 짝을 관련 실습에서 고르면?');
  drill(B,1,true,true,'에 해당하는 기록을 거꾸로 추적하면?');
  drill(B,2,false,true,'에 대한 기록을 마저 쓰면?');
  Q('연습표에서 「'+B[3][1]+'」에 맞는 줄은?',[3,1,2].map(i=>L(d.indexOf(i))),why(B,d),card(B,d),true);
  test(B,b,[b[1],b[1],b[0]],'세 짝 가운데 올바르게 남은 한 쌍은?','right',true);
  if(logic||cnc)dual(A,7,3,false,true);
  else Q('복습표의 누락된 '+effect+' 한 칸은?',[4,0,3].map(i=>B[i][1]),why(B,[4]),
    T([name,effect],[[B[1][0],B[1][1]],[B[4][0],'㉠']]),true)
 }else if(grade===2){
  const a=order(A,[0,3,2,4]),b=order(B,[2,1,0,3]),c=order(A,[1,2,3,4]),d=order(B,[4,1,2,3]);
  dual(A,1,4,false,true);
  dual(B,3,1,true);
  test(A,a,[a[2],a[1],a[3],a[1]],'일치하는 한 줄만 남겨 인계한다. 어느 줄인가?','right');
  test(B,b,[b[0],b[2],b[2],b[3]],'관련 예제의 기록 하나가 다른 줄에서 복사되었다. 고칠 줄은?','wrong',true);
  path(A,c,[2,1,3],'기록을 역으로 대조한다.',false,false);
  path(B,d,[3,4,1],'교대별로 필요한 카드를 골라 보자.',true,true);
  const first=a[1],last=a[3];
  Q('㉠에 넣을 '+name+'과 ㉡에 넣을 '+effect+'을 차례로 고르면?',[[first,last],[last,first],[first,a[2]],[a[0],last]].map(([p,q])=>duo(A[p][0],A[q][1])),
   why(A,a),T([name,effect],a.map((i,j)=>[j===1?'㉠':A[i][0],j===3?'㉡':A[i][1]])));
  const choose=(data,list,keys,reverse,other)=>{
   const answer=seq(data,list,[...keys,...list.filter(i=>!keys.includes(i))]);
   Q((reverse?'결과표':'활동지')+'에서 「'+data[keys[0]][reverse?0:1]+'」 또는 「'+data[keys[1]][reverse?0:1]+'」에 해당하는 두 기호는?',sets(...answer),why(data,list),card(data,list,reverse),other)
  };
  choose(A,a,[2,0],true,false);choose(B,d,[2,4],false,true);
  test(B,d,[d[1],d[3],d[2],d[0]],'교정해야 하는 항목 수는 몇 곳인가?','count',true,true);
  dual(A,3,0);
  const z=order(B,[0,1,2,3,4]),missing=z[4];
  Q('다음 네 줄과 「'+B[missing][0]+'」을 합쳐 표를 완성한다. 마지막에 대응하는 값은?',z.slice().reverse().slice(0,4).map(i=>B[i][1]),why(B,[missing]),grid(B,z.slice(0,4)),true)
 }else{
  const a=order(A,[4,2,0,1]),b=order(B,[0,2,3,4]),c=order(A,[0,1,2,3,4]),d=order(B,[4,3,2,1,0]);
  const mismatch=(data,list,other)=>{
   const [i,j,k,l]=list;
   const answer=duo(data[j][1],data[l][1]);
   Q((other?'관련 표':'원자료')+'에서 나와 라가 잘못되었다. 둘을 바로잡은 결과는?',
   [answer,duo(data[l][1],data[j][1]),duo(data[j][1],data[i][1]),duo(data[k][1],data[l][1])],why(data,list),
   T(['행',name,effect],list.map((p,m)=>[L(m),data[p][0],data[[i,i,k,k][m]][1]])),other)
  };
  mismatch(A,a,false);mismatch(B,b,true);
  test(A,c,[c[0],c[3],c[2],c[4],c[4]],'다섯 줄 중 다른 행의 값을 잘못 복사한 두 곳은?','wrong');
  test(B,d,[d[1],d[2],d[2],d[4],d[4]],'반대로 적은 검토표에서 기준에 맞는 두 줄은?','right',true,true);
  path(A,c,[4,0,2,3],'네 단계에 필요한 조건을 복원한다.',false,false);
  path(B,d,[2,1,4,0],'네 개의 결과 카드를 고른다.',true,true);
  const patch=(data,list,other)=>{
   const shift=1+index%4,misplaced=cycle(list,shift),sources=list.slice(0,3).map(i=>L(misplaced.indexOf(i)));
   Q((other?'두 번째 사례의 ':'')+'맨 오른쪽 값들을 원래의 짝으로 되돌린다. 가·나·다에 옮길 값을 현재 어느 행에서 가져와야 하는가?',
    move(sources),why(data,list)+' 현재 위치는 '+join(sources)+' 순이다.',
    T(['행',name,effect],list.map((p,n)=>[L(n),data[p][0],data[misplaced[n]][1]])),other)
  };
  patch(A,c,false);
  test(B,b,[b[1],b[0],b[2],b[3]],'검토표에서 두 항목을 맞교환하면 모두 옳아진다. 어디인가?','wrong',true);
  const miss=(data,list,reverse,other)=>{
   const [i,j,k,l,m]=list,p=reverse?0:1;
   Q((reverse?'조건을 찾아 ':'결과를 찾아 ')+'㉠, ㉡, ㉢을 순서대로 복원하려면?',
    move([j,k,m].map(t=>data[t][p])),why(data,[j,k,m]),
    T([name,effect],list.map((t,n)=>data[t].map((v,h)=>h===p?['','㉠','㉡','','㉢'][n]||v:v))),other)
  };
  miss(A,c,true,false);miss(B,d,false,true);
  const z=order(A,[0,2,3,4,1]);
  test(A,z,[z[3],z[1],z[4],z[0],z[2]],'각 줄을 독립적으로 검토했다. 틀린 줄을 하나씩 다시 쓰면 몇 줄인가?','count',false,true);
  const [i,j,k,l]=b;
  Q('관련 실습 기록에서 가와 나의 '+effect+'만 서로 바꾼 뒤에도 틀린 곳은?',
    [L(3),L(2),L(1),L(0)],why(B,b)+' 맞바꾸면 가와 나는 맞고 라에는 다의 값이 남는다.',
    T(['행',name,effect],b.map((p,n)=>[L(n),B[p][0],B[[j,i,k,k][n]][1]])),true)
 }
 return result
}

function lessonIslandPool(pack,previous=false){
 const {sid,u:unit,i:slide}=pack.e,tier=pack.tier;
 if(!['h1','h2','h3'].includes(tier)||pack.e.pack||typeof benchRecords==='undefined')return null;
 const record=levelRecords[sid]||benchRecords[sid];
 if(!record)return null;
 const cache=previous==='skill02'?'firstReviewPool':previous==='skill01'?'skillOnePool':previous?'previousIslandPool':'islandPool';
 if(pack[cache]?.tier===tier&&pack[cache].sid===sid)return pack[cache];
 const base=practicePool(pack);
 if(!pack.pagePool||base.book)return null;
 const grade=Number(tier[1]),related=relatedTables[tableBySlide[sid]];
 const annotate=(q)=>({...q,grade,unit,slide,lesson:3,group:'lesson',topic:pack.name,source:'수업 활동지 · '+tierName(tier)+' · 이 장 전용'});
 let opening;
 if(levelRecords[sid]){
  if(base!==pack.levelPool)return null;
  opening=base.rows.slice(-4)
 }else{
  const core=pack.pagePool.rows.slice(-4),items=levelExercises(record);
  opening=grade===1?[...core.slice(1),annotate(items[0])]:
   grade===2?[core[0],...items.slice(1,4).map(annotate)]:items.slice(4).map(annotate)
 }
 if(!opening.every(q=>q.unit===unit&&q.slide===slide&&q.lesson===3))return null;
 const earlier=opening.concat(longExercises(record,related,grade).map(annotate));
 const version=previous===true?'island16a':previous==='skill01'?'skill01':'skill02';
 const first=previous===true?earlier:revisedLessonRows(record,grade,earlier,annotate);
 const rows=previous===true||previous==='skill01'?first:refinedSkillRows(record,grade,first,annotate,previous==='skill02');
 const sig=intSeed(version+'|'+sid+'|'+tier+'|'+JSON.stringify(rows.map(q=>[q.prompt,q.choices,q.answer,q.cond,q.table])));
 // 채점 후 수업 기준표를 찾는 용도. 문제 서명, 저장한 순서 및 이전 판에는 영향을 주지 않는다.
 // 세 번 측정한 신호열은 입력 세 칸과 출력 세 칸으로 복원한다.
 // 이전 판도 같은 보기 번호로 채점하도록 서명을 계산한 다음 표기만 바로잡는다.
 const triplet=record[0]==='b'&&record[4][0][0].split(' → ').length===3;
 const splitSignals=s=>s?.replace(/입력 \[([01]+ → [01]+)\] \/ 출력 \[([01]+) → ([01]+)\] → ([01]+ → [01]+)/g,'입력 [$1 → $2] / 출력 [$3 → $4]');
 const questions=rows.map((raw,i)=>{
  const q=triplet?{...raw,choices:raw.choices.map(splitSignals),cond:splitSignals(raw.cond),ex:splitSignals(raw.ex)}:raw;
  if(previous)return q;
  const current={...q,studyRef:[sid,(grade-1)*16+i]};
  return typeof LessonReason==='undefined'?current:LessonReason.prepare(current,record[1])
 });
 return pack[cache]={sid,tier,rows:questions,sig,book:false}
}
function startLessonDeck(p,pack,r,count){
 const pool=lessonIslandPool(pack);
 if(!pool)return false;
 const rand=rnd(r.seed),{list,seen}=drawOrder(p,pack,pool,0);
 // 같은 판의 네 문항은 짧게 복습할 때도 유지한다. 재도전은 열어 보지 않은 문항을 우선한다.
 const rank=new Map((seen.length===list.length?[]:seen).map((v,i)=>[v,i+1]));
 const band=i=>rank.has(i)?2+rank.get(i):i<4?0:1;
 const deck=spreadLessonDeck(toss(list,rand).sort((a,b)=>band(a)-band(b)),pool.rows,band).slice(0,count);
 Object.assign(r,{lessonDeck:1,deck,count,answers:Array(count).fill(-1),catalog:pool.sig,section:0,cycle:r.seed,cursor:0,shuffle:true});
 return true
}
