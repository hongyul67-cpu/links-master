'use strict';
// 차시별 4문항 중 복습 3개는 기초, 활동지의 대표 사례는 적용에 쓴다.
// 각 장의 개념 대응표·계산식·코드표로 나머지 1개, 3개, 4개를 만든다.
// 항목의 위치는 판 복원에 쓰이므로 입력 순서대로 만들고 실제 출제 때 섞는다.
function levelExercises(record){
 const [type,variant,title,...details]=record;
 const out=[],letter=i=>'가나다라마바사아자차'[i];
 function add(prompt,choices,ex,table,cond){
  out.push({prompt:title+' · '+prompt,choices,answer:0,ex,table,cond})
 }
 const rotate=(xs,n)=>xs.slice(n%xs.length).concat(xs.slice(0,n%xs.length));
 const pair=(a,b)=>a+' / '+b;
 if(type==='n'){
  const [axis,name,unit,rule,data]=details;
  const x=i=>data[i][0].replaceAll(',',', '),y=i=>data[i][1];
  const fmt=n=>String(+n.toFixed(6))+(unit?' '+unit:'');
  const val=i=>fmt(y(i)),label=i=>'「'+x(i)+'」',items=idx=>idx.map(val);
  const explain=idx=>rule+' '+idx.map(i=>x(i)+' → '+val(i)).join(', ')+'.';
  const table=idx=>({head:['기록',axis],rows:idx.map((i,j)=>[letter(j),x(i)])});
  const cond=rule;
  add('기록 '+label(0)+'에서 구할 '+name+' 값은?',items([0,1,2]),explain([0]),null,'자료 항목 · '+axis+'\n'+cond);
  const b=rotate([1,2,3],variant);
  add(name+' 계산 결과가 '+val(1)+'인 기록은?',rotate(['가','나','다'],b.indexOf(1)),explain(b),table(b),cond);
  add('표의 자료에서 '+name+' 값을 구하면?',items([4,3,1,2]),explain([4]),{head:[axis],rows:[[x(4)]]},cond);
  const p=rotate([2,3,5],variant+1);
  const high=variant%2===0;
  const sorter=(a,b)=>high?y(b)-y(a):y(a)-y(b);
  const ranked=[...p].sort(sorter);
  add(name+' 값이 가장 '+(high?'큰':'작은')+' 기록은?',ranked.map(i=>letter(p.indexOf(i))),explain(p),table(p),cond);
  const compare=rotate([2,4,6],variant);
  const sorted=[...compare].sort((a,b)=>y(a)-y(b));
  const names=sorted.map(i=>letter(compare.indexOf(i)));
  add(name+' 기준으로 작은 값부터 배열하면?',[names,[names[1],names[0],names[2]],names.slice().reverse(),[names[0],names[2],names[1]]].map(row=>row.join(' → ')),explain(compare),table(compare),cond);
  const rev=rotate([7,0,3,6],variant);
  const bad=rev.indexOf(7);
  add('검산표의 '+name+' 중 틀린 한 칸을 고치려면?',rotate(rev.map((i,j)=>letter(j)+' → '+val(7)),bad),explain(rev),{head:['기록',axis,'적은 값'],rows:rev.map((i,j)=>[letter(j),x(i),val(i===7?2:i)])},cond);
  const z=[1,5,7],diff=+Math.abs(y(1)-y(7)).toFixed(6);
  const between=[...new Set([diff,Math.abs(y(1)-y(5)),Math.abs(y(5)-y(7)),diff/2,diff*2,diff*1.5].map(fmt))].slice(0,4);
  add('가와 다에서 구한 값의 차이는 얼마인가? (절댓값)',between,explain(z)+' 두 값 중 큰 값에서 작은 값을 빼면 '+fmt(diff)+'이다.',table(z),cond);
  const all=rotate([0,6,5,2],variant+2),order=[...all].sort((a,b)=>y(a)-y(b));
  const a=val(order[1]),c=val(order[2]),keys=order.map(i=>letter(all.indexOf(i)));
  add(name+' 값이 '+a+' 이상 '+c+' 이하인 두 기록은?',[[1,2],[0,1],[0,3],[2,3]].map(t=>t.map(i=>keys[i]).sort().join('·')),explain(all)+' 양끝 값도 포함해 판정한다.',table(all),cond);
  return out
 }
 if(type==='c'){
  // 서로 다른 기종의 지령이 섞이지 않도록 수업 코드표 한 개 안에서만 대조한다.
  const [entries]=details,cmd=i=>entries[i][0],family=i=>entries[i][1],mean=i=>entries[i][2];
  const show=arr=>arr.map(i=>cmd(i)+' · 그룹 '+family(i)+' · '+mean(i)).join(' / ');
  const sheet=(head,rows)=>({head,rows});
  const f=family(0),other=entries.findIndex(a=>a[1]!==f);
  const pos=rotate([0,2,4,6],variant);
  const name=i=>letter(pos.indexOf(i));
  add('기능표에서 「'+mean(0)+'」의 준비 기능 코드를 복원하면?',[0,1,2,3].map(cmd),show([0,1,2,3]));
  add(cmd(0)+' 주변 코드 중 기능까지 바르게 기록한 항목은?',[[2,2],[0,1],[1,3],[3,0]].map(([x,y])=>cmd(x)+' · '+mean(y)),show([0,1,2,3]));
  add(cmd(0)+'과 다른 그룹의 지령 '+cmd(other)+'의 기능은?',[other,0,6,7].map(mean),show([other,0]));
  const signed=rotate([0,1,2],variant+1);
  const bi=signed.indexOf(0);
  add('표의 작업을 위부터 읽었다. 이 장에서 다룬 '+cmd(0)+'을 넣을 칸은?',rotate(['가','나','다'],bi),show(signed),
   sheet(['칸','요구 기능'],signed.map((r,j)=>[letter(j),mean(r)])));
  add('작업 A와 B에 해당하는 코드를 차례로 고르면? (B의 기능은 '+mean(0)+')',[[3,0],[0,3],[3,6],[2,0]].map(([a,b])=>pair(cmd(a),cmd(b))),show([3,0,6,2]),
   sheet(['작업','기능'],[['A',mean(3)],['B',mean(0)]]));
  const swap=(a,b)=>[name(a),name(b)].sort().join('·');
  add(cmd(0)+' 등 네 지령 중 기능이 서로 바뀐 두 행은?',[swap(0,4),swap(0,2),swap(2,6),swap(4,6)],show(pos),
   sheet(['행','코드','기능'],pos.map((a,j)=>[letter(j),cmd(a),mean(a===0?4:a===4?0:a)])));
  const cmp=entries.filter((a,j)=>entries.findIndex(t=>t[1]===a[1])===j);
  const gr=cmp[1][1];
  add('「'+mean(0)+'」부터 두 작업의 그룹 번호를 차례로 기록하면?',[[f,gr],[gr,f],[f,f],[gr,gr]].map(([a,b])=>pair(a,b)),show([0,other]),
   sheet(['순서','작업'],[['첫째',mean(0)],['둘째',mean(other)]]));
  const route=[2,6,0],answers=route.map(name);
  add('검토 순서 '+route.map(cmd).join(' → ')+'에 맞게 기능 카드의 기호를 배열하면?',
   [answers,answers.slice().reverse(),[answers[1],answers[2],answers[0]],[answers[0],answers[2],answers[1]]].map(r=>r.join(' → ')),show(route),
   sheet(['기호','작업 카드'],pos.map((a,j)=>[letter(j),mean(a)])));
  return out
 }
 const [context,pairs]=details,logic=type==='b';
 const lhs=i=>pairs[i][0],rhs=i=>pairs[i][1];
 const show=i=>lhs(i)+' → '+rhs(i);
 const why=idx=>idx.map(show).join(' / ')+'.';
 const table=(head,rows)=>({head,rows});
 const head=logic?['입력','출력']:['조건·기록','판정'];
 const choices=idx=>idx.map(rhs);
 const c=i=>'「'+lhs(i)+'」';
 const v=i=>'「'+rhs(i)+'」';
 const key=logic?'신호 기록':'활동지';
 add(logic?c(0)+'의 출력은?':c(0)+'에 알맞은 항목은?',choices([0,2,3]),why([0]),null,context);
 const order=rotate([1,2,4],variant);
 const first=order.indexOf(1);
 add(key+'에서 '+v(1)+'에 해당하는 행은?',rotate(['가','나','다'],first),why(order),table(['행',head[0]],order.map((n,j)=>[letter(j),lhs(n)])),context);
 const ii=logic?5:2,jj=logic?6:3,kk=logic?7:4;
 if(logic)add('새 입력 기록 '+c(ii)+'에 맞는 출력은?',choices([ii,1,0,4]),why([ii]),null,context);
 else add('인계표에서 '+c(ii)+', '+c(jj)+'의 빈칸을 차례로 채우면?',[[ii,jj],[jj,ii],[1,jj],[ii,0]].map(([a,b])=>pair(rhs(a),rhs(b))),why([ii,jj]),null,context);
 const matches=[[jj,jj],[1,0],[0,1],[ii,jj]];
 add(key+'에서 두 칸의 연결이 옳은 것은?',matches.map(([a,b])=>lhs(a)+' → '+rhs(b)),why([jj,1,0,ii]),null,context);
 const left=kk,right=ii;
 add('두 기록 '+c(left)+', '+c(right)+'에 대응하는 항목을 차례대로 고르면?',[[left,right],[right,left],[1,right],[left,jj]].map(([a,b])=>pair(rhs(a),rhs(b))),why([left,right]),null,context);
 const test=rotate([0,1,2,3],variant);
 const swap=(j,k)=>[letter(test.indexOf(j)),letter(test.indexOf(k))].sort().join('·');
 add('오른쪽 열에서 서로 바뀐 두 행은?', [swap(1,3),swap(0,3),swap(0,2),swap(1,2)],why(test),
  table(['행',...head],test.map((a,k)=>[letter(k),lhs(a),rhs(a===1?3:a===3?1:a)])),context);
 const seq=rotate([1,kk,0,jj],variant+1);
 const steps=[jj,0,kk],loc=steps.map(i=>letter(seq.indexOf(i)));
 add(steps.map(c).join(', ')+' 순으로 바꿔 적을 때 알맞은 기호는?', [loc,[loc[1],loc[0],loc[2]],[loc[0],loc[2],loc[1]],loc.slice().reverse()].map(r=>r.join(' → ')),why(steps),
  table(['기호',head[1]],seq.map((n,j)=>[letter(j),rhs(n)])),context);
 const replaced=rotate([[kk,jj],[ii,ii],[1,1],[0,kk]],variant+2);
 const valid=replaced.map(([a,b],i)=>a===b?i:-1).filter(i=>i>=0),bad=replaced.map(([a,b],i)=>a!==b?i:-1).filter(i=>i>=0);
 const [validA,validB]=variant%2?[valid,bad]:[bad,valid];
 add('교차 검토 후 '+(variant%2?'그대로 유지할':'고쳐야 할')+' 두 행을 찾으면?', [validA,validB,[validA[0],validB[1]],[validA[1],validB[1]]].map(pair=>pair.map(letter).sort().join('·')),why(replaced.map(r=>r[0])),
  table(['행',...head],replaced.map(([a,b],j)=>[letter(j),lhs(a),rhs(b)])),context);
 return out
}

function levelPool(pack,pages){
 if(pack.levelPool?.tier===pack.tier&&pack.levelPool?.sid===pack.e.sid)return pack.levelPool;
 const {sid,u:unit,i:slide}=pack.e;
 const set=levelRecords[sid],tier=pack.tier;
 if(!set||pages!==pack.pagePool||!['h1','h2','h3'].includes(tier))return pages;
 const anchors=pages.rows.slice(-4);
 if(!anchors.every(q=>q.lesson===3&&q.unit===unit&&q.slide===slide))return pages;
 const stage=Number(tier[1]),model=levelExercises(set);
 const [from,to]=[[0,1],[1,4],[4,8]][stage-1],match=practiceAffinity(pack);
 const added=model.slice(from,to).map(q=>({...q,grade:stage,unit,slide,lesson:3,group:'lesson',
  topic:pack.name,affinity:match(q),family:practiceCluster(q),source:'수업 활동지 · '+['기초','적용','심화'][stage-1]+' · 이 장 전용'}));
 const retained=stage===1?anchors.slice(1):stage===2?anchors.slice(0,1):[];
 const rows=pages.rows.slice(0,-4).concat(retained,added);
 const sig=intSeed('level-a|'+pages.sig+'|'+tier+'|'+JSON.stringify(model.slice(from,to)));
 return pack.levelPool={rows,book:false,sig,tier,sid}
}
