'use strict';
// 답을 고른 후에만 연다. 기록표의 입력과 수업 기준을 대조하고 원래 문항과 응답은 그대로 둔다.
const WorkedReview=(()=>{
 const norm=x=>String(x).replace(/\s/g,'').replace(/−/g,'-');
 const same=(x,y)=>norm(x)===norm(y);
 const num=x=>parseFloat(norm(x));
 const decide=(title,help,rows,key,conclusion='',picture='')=>({title,help,rows,key,conclusion,picture});
 const tag=(label,value,result,tone='')=>({label,value,result,tone});
 const names=list=>list.map(a=>a[0]).join('·');
 const pair=(x,y)=>x+' → '+y;
 const label=(a,j)=>a[0]+(j===27?'번':'행');
 const errors='fix',pass='pass';
 function records(q,c){
  const {j,numeric,rows,pairs,rule}=c;
  if(!rows.length||!pairs?.length)return;
  const get=(x,col=0)=>pairs.find(p=>same(p[col],x))?.[1-col];
  const rhs=r=>get(r[1]),ok=(r,col=2)=>same(rhs(r),r[col]);
  const basis=r=>pair(r[1],rhs(r));
  if(j===24&&!numeric){
   const a=rows.find(r=>r[0]==='㉠'),b=rows.find(r=>r[1]==='㉡');
   if(!a||!b)return;
   const first=get(a[1],1),last=get(b[0]);
   if(first==null||last==null)return;
   return decide('빈칸 두 곳을 찾는 방향','표의 맨 위 제목을 보고 어느 쪽이 비었는지 먼저 확인해요.',[
     tag('㉠','오른쪽 단서 · '+a[1],'왼쪽에 '+first),
     tag('㉡','왼쪽 단서 · '+b[0],'오른쪽에 '+last)
   ],first+' / '+last,'답은 ㉠, ㉡ 순서로 읽어요.')
  }
  if(!rows.every(r=>r.length>=2&&rhs(r)!=null))return;
  const wrong=rows.filter(r=>!ok(r)),right=rows.filter(r=>ok(r));
  const standard=(description,goal,key,last='')=>decide(description,goal,rows.map(r=>tag(label(r,j),basis(r),
    ok(r)?'기록 일치':'기록은 '+r[2],ok(r)?pass:errors)),key,last);
  if(j===7){
   const r=numeric?wrong[0]:right[0];
   return standard(numeric?'옮겨 적은 값 찾기':'그대로 둘 행 찾기',numeric?rule:'화살표 뒤가 원래 짝이에요. 기록과 다른 두 줄만 서로 바꾸세요.',
    r[0]+' / '+rhs(r),numeric?r[0]+'행을 '+rhs(r)+'로 바로잡아요.':r[0]+'행은 바꾸지 않아요.')
  }
  if((j===9||j===22)&&!numeric)return standard('어느 줄이 어긋났을까?','화살표 뒤가 이 조건에 맞는 값이에요. 표에 적힌 값과 대조하세요.',wrong[0][0],wrong[0][0]+'행만 바로잡으면 돼요.');
  if(j===13&&!numeric||j===24&&numeric)return standard('원래 짝과 한 줄씩 비교',numeric?rule:'화살표 뒤가 기준이에요. 표에서 그대로 둬도 맞는 한 줄을 찾으세요.',right[0][0],right[0][0]+'행만 원래 짝과 일치해요.');
  if(j===26)return standard('틀린 줄만 세기','입력 옆에 올바른 짝을 적어 봐요. 서로 다른 줄마다 한 번만 셉니다.',wrong.length+'곳','고칠 곳은 '+names(wrong)+'행, 모두 '+wrong.length+'곳이에요.');
  if(j===27){
   const action=r=>ok(r)?'유지':'변경';
   return decide('원래 기록과 변경안 비교','두 건은 따로 판단해요. 원래 기록이 맞으면 변경안을 쓰지 않아도 돼요.',rows.map(r=>tag(label(r,j),basis(r),'원래 '+r[2]+' / 제안 '+r[3]+' · '+action(r),ok(r)?pass:errors)),rows.map(action).join(' / '))
  }
  if(j===28){
   const r=wrong[0],end=rows.indexOf(r);
   return decide('처음 달라지는 줄 찾기','위에서부터 살피다가 처음 어긋나면 멈춰요. 그 아래에도 틀린 곳이 있을 수 있어요.',
    rows.slice(0,end+1).map(x=>tag(label(x,j),basis(x),ok(x)?'기록 일치':'첫 불일치 · '+x[2],ok(x)?pass:errors)),r[0])
  }
  if(j===29||j===35&&q.caseKey==='review'){
   const loss=j===29;
   const amount=r=>ok(r)?0:Number(r[3])*(loss?Number(r[4]):1);
   const largest=wrong.reduce((a,b)=>amount(a)>amount(b)?a:b);
   const total=wrong.reduce((s,r)=>s+amount(r),0);
   return decide(loss?'어느 행의 감점이 클까?':'고치는 시간 합치기',loss?'틀린 줄에서만 건수와 한 건당 감점을 곱해요. 맞는 줄은 건수가 많아도 0점이에요.':'고쳐야 하는 곳마다 걸리는 시간을 한 번씩만 더해요.',
    rows.map(r=>tag(label(r,j),basis(r),ok(r)?'맞음 · '+(loss?'0점':'0분'):(loss?r[3]+'건 × '+r[4]+'점 = ':'수정 ')+amount(r)+(loss?'점':'분'),ok(r)?pass:errors)),
    loss?largest[0]:total+'분',loss?'가장 큰 감점은 '+largest[0]+'행의 '+amount(largest)+'점이에요.':wrong.map(r=>amount(r)+'분').join(' + ')+' = '+total+'분')
  }
  if(j===45){
   const start=q.prompt.match(/먼저 (.)행/)?.[1],target=rows.find(r=>r[0]===start);
   if(!target)return;
   const take=rows.find(r=>same(r[2],rhs(target)));
   if(!take)return;
   const after=r=>r===target?take[2]:r===take?target[2]:r[2],rest=rows.filter(r=>!same(after(r),rhs(r)));
   if(rest.length!==2)return;
   const [x,y]=rest;
   return decide('두 번 바꾸는 순서','오른쪽 칸만 바꿔요. 먼저 고친 '+start+'행은 두 번째에 건드리지 않아요.',[
    tag('처음',start+'행에 필요한 값 · '+rhs(target),'지금은 '+take[0]+'행에 있어요.'),
    tag('1차',start+' ↔ '+take[0],start+'행에 '+rhs(target)+' 배치',pass),
    tag('남은 곳',names(rest)+'행',x[0]+'행에는 '+after(x)+', '+y[0]+'행에는 '+after(y)),
    tag('2차',x[0]+' ↔ '+y[0],x[0]+'행에 '+rhs(x)+', '+y[0]+'행에 '+rhs(y),pass)
   ],take[0]+' → '+names(rest))
  }
  if(j===46){
   const both=rows.filter(r=>ok(r)&&ok(r,3)),miss=rows.filter(r=>!ok(r)&&!ok(r,3));
   const mark=(r,i)=>ok(r,i)?'맞음':'틀림';
   return decide('두 사람의 채점표','조건 옆에 올바른 값을 먼저 적고, 두 답을 각각 채점했어요. 한 사람만 맞은 줄은 빗금 앞뒤 어디에도 넣지 않아요.',
    rows.map(r=>tag(label(r,j),basis(r),'첫째 '+mark(r,2)+' · 둘째 '+mark(r,3),both.includes(r)?pass:miss.includes(r)?errors:'')),
    names(miss)+' / '+both.length+'개','둘 다 틀린 곳은 '+names(miss)+'행이에요. '+(both.length?'둘 다 맞은 곳은 '+names(both)+'행으로 '+both.length+'개예요.':'둘 다 맞은 곳은 없으므로 0개예요.'))
  }
  if(j===47){
   const target=right.find(r=>!ok(r,3));
   if(!target)return;
   const change=r=>ok(r)?ok(r,3)?'계속 맞음':'맞음 → 틀림':ok(r,3)?'틀림 → 맞음':'계속 틀림';
   return decide('바꾸면서 새로 생긴 오류','먼저 변경 전부터 틀린 곳을 제외해요. 맞던 값이 잘못 바뀐 곳만 찾아요.',
    rows.map(r=>tag(label(r,j),basis(r),change(r),target===r?errors:ok(r,3)?pass:'')),
    target[0]+' / '+rhs(target),target[0]+'행의 '+target[3]+' 대신 '+rhs(target)+'로 되돌려요.')
  }
  if(!numeric||![5,6,8,9,10,11,12,13,17,20,21,22,23,25].includes(j))return;
  const ranked=rows.slice().sort((a,b)=>num(rhs(a))-num(rhs(b)));
  const low=ranked[0],high=ranked.at(-1);
  const show=(title,key,decision,marked=[],tail='')=>decide(title,rule,rows.map(r=>tag(label(r,j),basis(r),decision(r),marked.includes(r)?pass:'')),key,tail);
  const rank=r=>'작은 순서로 '+(ranked.indexOf(r)+1)+'번째';
  if(j===5)return show('작은 결과부터 차례로 읽기',ranked.map(r=>r[0]).join(' → '),rank,[low],'가장 작은 결과가 적힌 행부터 출발하세요.');
  if(j===6||j===22){
   const m=q.prompt.match(/결과가 (.+?)(이상|이하|보다 큰)/);
   if(!m)return;
   const cut=num(m[1]),sign=m[2],test=r=>sign==='이하'?num(rhs(r))<=cut:sign==='이상'?num(rhs(r))>=cut:num(rhs(r))>cut;
   const keep=rows.filter(test);
   return show('기준에 걸친 값도 셀까?',j===22?names(keep):keep.length+'행',r=>(test(r)?'포함':'제외')+(num(rhs(r))===cut?' · 기준과 같음':''),keep,'기준은 '+m[1]+'입니다. '+(sign==='보다 큰'?'같은 값은 빼요.':'같은 값도 포함해요.')+' 남는 행은 '+names(keep)+'입니다.')
  }
  if(j===8)return show('마지막 행을 먼저 쓰기',rhs(rows.at(-1))+' / '+rhs(rows[0]),r=>r===rows[0]?'두 번째 칸':r===rows.at(-1)?'첫 번째 칸':'건너뛰기',[rows[0],rows.at(-1)]);
  if(j===9||j===17){
   const v=rows.find(r=>q.prompt.includes('결과가 '+rhs(r)+'인'));
   if(v)return show('목표와 같은 결과 찾기',v[0],r=>r===v?'목표와 같음':num(rhs(r))>num(rhs(v))?'목표보다 큼':'목표보다 작음',[v])
  }
  if(j===10||j===11||j===12||j===20||j===25){
   const r=j===10?ranked[2]:j===25?ranked.at(-2):j===12||q.prompt.includes('가장 작은 기록')?low:high;
   return show('계산 결과의 순서 확인',j===11||j===20?r[0]:rhs(r),rank,[r],j===25?'맨 큰 값을 제외하고 바로 앞의 값을 골라요.':j===10?'양 끝을 빼도 가운데는 그대로예요.':r===low?'가장 작은 결과를 보세요.':'가장 큰 결과를 보세요.')
  }
  if(j===13)return show('나행을 기준과 비교',rows[1]===high?'큼':'작음',r=>r===rows[0]?'검산 기준':r===high?'기준보다 큼':'기준보다 작음',[rows[1]]);
  if(j===21||j===23){
   const difference=+(num(rhs(high))-num(rhs(low))).toFixed(6),suffix=String(rhs(high)).replace(/^[+\-−\d.]+/,'');
   const percent=suffix.trim()==='%',unit=percent?'%p':suffix;
   return show('두 값 사이의 간격',difference+unit,rank,[low,high],rhs(high)+' − '+rhs(low)+' = '+difference+unit+(percent?' · 백분율을 뺀 차이는 퍼센트포인트(%p)로 읽어요.':''))
  }
 }
 const mainOptions=q=>Array.from(new Set(q.choices.map(s=>s.split(' ｜ ')[0])));
 const ms=t=>t+' ms';
 const trace=(t,action,change,tone)=>tag(ms(t),action,change,tone);
 const plot=(alt,body,height)=>'<div class="wrPicture"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(alt)+'" viewBox="0 0 320 '+height+'" font-size="13" fill="#e3f2ff">'+body+'</svg></div>';
 function timing(q,n){
  const text=q.cond||'',unit='시간 단위 ms는 1초를 1,000칸으로 나눈 한 칸이에요. 제어기가 읽는 순간과 출력을 바꾸는 순간을 구분해요.';
  const t=Number((text.match(/(\d+) ms마다/)||text.match(/(?:간격은|주기는) (\d+) ms/))?.[1]);
  if(!t)return;
  const read=x=>Math.ceil(x/t)*t;
  if(n<=2){
   const values=text.match(/센서는 (\d+) ms에 켜지고 (\d+) ms에 꺼/);
   if(!values)return;
   const a=+values[1],b=+values[2],u=read(a),v=read(b),on=u+t,off=v+t;
   const steps=[trace(u-t,'입력을 읽음','센서 꺼짐'),trace(a,'센서 켜짐','다음 읽기까지 '+ms(u-a)),trace(u,'처음 1을 읽음','켜짐을 인식',pass)];
   if(n!==0)steps.push(trace(on,'출력이 켜짐','읽은 뒤 한 주기',pass));
   if(n===2)steps.push(trace(b,'센서 꺼짐','출력은 계속 켜짐'),trace(v,'처음 0을 읽음','꺼짐을 인식'),trace(off,'출력이 꺼짐','여기서 멈춰요',pass));
   const x=z=>62+z*242/(off+t/2),bar=(label,start,end,y,col)=>'<text x="5" y="'+(y+4)+'">'+label+'</text><path d="M62 '+(y+8)+' H'+x(start)+' v-17 H'+x(end)+' v17 H308" fill="none" stroke="'+col+'" stroke-width="3"/>';
   const ticks=Array.from({length:Math.floor(off/t)+1},(_,i)=>'<path d="M'+x(i*t)+' 9 v76" stroke="#65849c" stroke-dasharray="3 3"/><text x="'+x(i*t)+'" y="102" text-anchor="middle">'+(i*t)+'</text>').join('');
   const pic=plot('센서와 출력의 켜짐 구간 비교. 세로 점선은 입력 읽기 시각입니다.',ticks+bar('센서',a,b,26,'#ffcd76')+bar('출력',on,off,66,'#80e7d2')+'<text x="5" y="102">ms</text>',111);
   const end=n===0?'센서는 '+ms(a)+'에 켜져도 '+ms(u)+'가 되어야 처음 읽혀요.':n===1?'켠 뒤 기다린 시간은 '+ms(on)+' − '+ms(a)+' = '+ms(on-a)+'입니다.':'실제 출력이 켜져 있던 시간은 '+ms(off)+' − '+ms(on)+' = '+ms(off-on)+'입니다.';
   return decide('센서와 출력 시간선',unit+' 점선마다 입력을 읽고, 선이 올라간 동안 켜져 있어요.',steps,ms([u,on-a,off-on][n]),end,pic)
  }
  if(n===3){
   const list=mainOptions(q).map(v=>{const [l,h]=v.split('~').map(num);return [v,read(l),read(l)<h]});
   const target=list.filter(v=>!v[2]);if(target.length!==1)return;
   return decide('펄스마다 읽는 순간 찾기','짧게 켜진 신호를 펄스라고 해요. '+ms(t)+' 간격으로 읽을 때 시작점은 켜짐, 끝점은 꺼짐입니다.',
    list.map(([v,at,hit])=>tag(hit?'검출':'놓침',v,ms(at)+(hit?'에 1':'에는 이미 0'),hit?'':errors)),target[0][0],'펄스가 시작된 뒤 처음 읽은 시각이 끝점과 같거나 늦으면 놓쳐요.')
  }
  if(n===4){
   const a=+text.match(/입력은 (\d+) ms/)?.[1],delay=+text.match(/부터 (\d+) ms 연속/)?.[1];
   if(!a||!delay)return;
   const u=read(a),v=read(u+delay);
   return decide('타이머가 세기 시작한 때',unit,[trace(a,'입력 켜짐','아직 읽기 전'),trace(u,'처음 1을 읽음','여기서 시간 측정 시작'),trace(v,ms(delay)+' 경과','완료 판정'),trace(v+t,'출력 갱신','완료 신호가 보임',pass)],ms(v+t),'마지막 '+ms(t)+'는 완료를 확인하고 출력을 바꾸는 한 주기예요.')
  }
  const a=+text.match(/보다 (\d+) ms/)?.[1],delay=+text.match(/출력 후 (\d+) ms/)?.[1];
  if(!a||!delay)return;
  const u=read(a),end=u+t+delay;
  return decide('기계가 움직일 때까지','센서 변화부터 시간을 재요. 입력을 읽기 직전이 아니라 직후에 변해서 다음 주기까지 기다려요.',[
   trace(0,'입력 읽기','변화 전'),trace(a,'센서 변화','여기서 출발'),trace(u,'다시 입력 읽기','대기 '+ms(u-a)),trace(u+t,'출력 갱신','연산 '+ms(t)),trace(end,'기계부 작동','기계 지연 '+ms(delay),pass)
  ],ms(end-a),'세 구간의 합은 '+[u-a,t,delay].map(ms).join(' + ')+' = '+ms(end-a)+'입니다.')
 }
 function logic(q,n){
  const cond=(q.cond||'').split('추가 판정')[0],p=q.prompt;
  const type=cond.includes('병렬')?'OR':/한 쪽|한쪽|XOR/.test(cond)?'XOR':'AND';
  const run=(a,b,code=type)=>code==='AND'?(a&b):code==='OR'?(a|b):(a^b);
  const how={AND:'두 신호가 모두 1이어야',OR:'둘 중 하나 이상이 1이면',XOR:'정확히 하나만 1이어야'};
  const help=type+'는 '+how[type]+' M이 1입니다. C가 1이면 b접점이 열려 마지막 출력은 0이에요.';
  const row=s=>{const [a,b,c]=[...s].map(Number),m=run(a,b);return {s,m,y:m&(1-c),alt:m&c}};
  if(n===0){
   const seq=p.match(/A=([01]), B=([01]), C=([01])/);if(!seq)return;
   const {s,m,y}=row(seq.slice(1).join(''));
   return decide('접점을 두 번에 나눠 읽기',help,[tag('첫째','A='+s[0]+', B='+s[1],'M='+m),tag('둘째','M='+m+', C='+s[2],'Y='+y,pass)],String(m)+y,'앞자리는 M, 뒷자리는 Y예요. 두 수를 더하지 않아요.')
  }
  if(n===1||n===2){
   const values=n===1?p.match(/[01]{3}/g):Array.from({length:8},(_,i)=>i.toString(2).padStart(3,'0'));
   if(!values?.length)return;
   const seq=values.map(row);
   if(n===1)return decide('출력 네 자리를 만드는 순서',help,seq.map(({s,m,y},i)=>tag((i+1)+'번째','ABC '+s+' → M='+m,'Y='+y)),seq.map(r=>r.y).join(''),'Y만 위에서부터 한 자리씩 이어 읽어요.');
   const count=seq.filter(r=>r.y!==r.alt).length;
   return decide('정상 접점과 바꾼 접점 비교',help+' a접점은 C가 1일 때 닫혀요.',seq.map(({s,m,y,alt})=>tag('ABC '+s,'M='+m+' · 정상 '+y,'변경 '+alt+(y===alt?' · 같음':' · 다름'),y===alt?'':errors)),count+' 개','두 결과가 다른 줄만 세면 '+count+'개예요.')
  }
  if(n===3){
   const raw=cond.match(/단자에서 ([01]{4})/)?.[1];if(!raw)return;
   const seq=['00','01','10','11'],orig=[...raw].map(x=>1-Number(x)).join('');
   const kind=Object.keys(how).find(k=>seq.map(s=>run(+s[0],+s[1],k)).join('')===orig);
   if(!kind)return;
   return decide('반전 전의 출력으로 되돌리기','반전기를 한 번 지나면 0과 1이 서로 바뀌어요.',seq.map((s,i)=>tag('AB '+s,'측정값 '+raw[i],'반전 전 '+orig[i])),kind,orig+' 순서로 나오려면 '+how[kind]+' 출력이 1인 '+kind+'가 필요해요.')
  }
  if(n===4){
   const inputs=q.table?.rows?.[0]?.[1]?.split(' '),readings=q.table?.rows?.[1]?.[1]?.split(' ');
   if(!inputs||!readings)return;
   const seq=inputs.map(row),ix=seq.findIndex((r,i)=>r.y!==+readings[i]);
   return decide('잘못 측정된 한 칸 찾기',help,seq.map(({s,y},i)=>tag((i+1)+'번째','ABC '+s+' → 정상 '+y,'측정 '+readings[i]+(y===+readings[i]?'':' · 다름'),y===+readings[i]?'':errors)),(ix+1)+'번째')
  }
  const inputs=mainOptions(q);if(inputs.some(x=>!/^[01]{3}$/.test(x)))return;
  const list=inputs.map(s=>{const [a,b,c]=[...s].map(Number);return [s,(a|b)&(1-c),a|(b&(1-c))]});
  const target=list.filter(r=>r[1]!==r[2]);if(target.length!==1)return;
  return decide('두 회로를 구별하는 입력','정상 회로는 C가 1이면 모든 길이 막혀요. 잘못 연결한 회로에서는 A가 그 접점을 지나지 않아요.',
   list.map(([s,v,u])=>tag('ABC '+s,'정상 '+v,'오배선 '+u+(v!==u?' · 다름':' · 같음'),v!==u?errors:'')),target[0][0],'출력이 서로 달라지는 입력으로 시험해야 배선 차이가 드러나요.')
 }
 function memory(q,n){
  const p=q.prompt,c=(q.cond||'').split('추가 판정')[0];
  if(q.caseKey==='pulse'&&n<=2){
   const start=+c.match(/현재값(?:은)? (\d+)/)?.[1],goal=+c.match(/설정값은 (\d+)/)?.[1];
   const values=n===2?q.table?.rows[0][1]:p.match(/입력 ([01]+)/)?.[1],reset=n===2?q.table?.rows[1][1]:'';
   if(!Number.isFinite(start)||!values)return;
   let last=0,total=start,top=0;
   const lines=[...values].map((v,i)=>{
    const action=reset[i]==='1'?'리셋':!last&&v==='1'?'상승':v==='1'?'계속 1':'0 입력';
    if(action==='리셋')total=0;else if(action==='상승')total++;
    const step=tag((i+1)+'주기',last+' → '+v+' · '+action,'현재값 '+total,action==='리셋'?errors:action==='상승'?pass:'');
    top=Math.max(top,total);last=+v;return step
   });
   const result=[total+' 개',(goal-total)+' 회',(top-total)+' 개'][n];
   return decide('신호를 한 칸씩 세기','처음 기록은 '+start+'개예요. 바로 앞 칸이 0이고 지금이 1일 때만 하나 더해요.'+(n===2?' 리셋하면 현재값은 0이 되지만 그때의 입력은 다음 칸에 기억해요.':''),lines,result,n===2?'가장 큰 값에서 마지막 값을 빼요. '+top+' − '+total+' = '+(top-total):n===1?'목표에서 현재값을 빼요. '+goal+' − '+total+' = '+(goal-total):'끝까지 누적한 값은 '+total+'개입니다.')
  }
  if(q.caseKey==='latch'){
   const held=(s,initial,stop)=>+((+s[0]&&!stop)||((+s[0]||initial)&&!+s[1]));
   const follow=(arr,stop)=>arr.reduce((v,s)=>held(s,v,stop),0);
   if(n===5){
    const list=mainOptions(q).map(x=>[x,x.split(' → ')]);
    if(list.some(([,a])=>a.some(s=>!/^[01]{2}$/.test(s))))return;
    const grid=list.map(([x,a])=>[x,follow(a,true),follow(a,false)]);
    const detect=grid.filter(r=>r[1]!==r[2]);if(detect.length!==1)return;
    return decide('같은 신호를 두 회로에 넣어 보기','매번 출력 0에서 시작해요. 기동과 정지를 동시에 누른 뒤 마지막까지 두 출력이 다른지 확인해요.',grid.map(([s,v,u],i)=>tag('시험 '+(i+1),s,'정지 우선 '+v+' · 기동 우선 '+u,v!==u?pass:'')),detect[0][0],'중간에 달라도 마지막 값이 같아지면 구별할 수 없어요.')
   }
   if(n===3)return decide('버튼을 놓기 전과 후','버튼을 눌러 만든 길과 버튼을 놓은 뒤에도 전류가 지나는 유지 경로를 나누어 봐요.',[
    tag('누름','버튼을 통해 기동','출력이 켜져요.',pass),tag('손 뗌','버튼을 통하던 길이 끊김','유지 경로가 필요해요.'),tag('증상','즉시 출력이 꺼짐','유지 접점이 열려 있어요.',errors)
   ],'유지 접점이 열린 채 고정');
   const seq=n===0?['10','00']:n===1?['11','00']:n===2?q.table?.rows.map(r=>r[1]):c.match(/SR 기록은 ([01 /]+)/)?.[1]?.trim().split(' / ');
   const stop=!c.includes('기동 우선'),tick=+c.match(/간격 (\d+) ms/)?.[1];
   if(!seq?.length||seq.some(s=>!/^[01]{2}$/.test(s)))return;
   let value=0;const output=[];
   const lines=seq.map((s,i)=>{
    const before=value;value=held(s,value,stop);output.push(value);
    return tag((i+1)+'주기','기동 '+s[0]+' · 정지 '+s[1],'출력 '+before+' → '+value,s==='11'?errors:value?pass:'')
   });
   const key=n===0?value+' · 유지 경로 성립':n===1?output.join(''):n===2?output.slice(1,4).join(''):ms(tick*output.filter(Boolean).length);
   return decide('이전 출력을 다음 칸으로 옮기기','앞 숫자 S는 기동, 뒤 숫자 R은 정지예요. 둘 다 0이면 앞의 출력을 유지해요. 둘 다 1이면 '+(stop?'정지':'기동')+'가 먼저예요.',lines,key,n===4?'켜진 칸 '+output.filter(Boolean).length+'개 × '+ms(tick)+' = '+key:n===2?'둘째 줄부터 넷째 줄까지 바뀐 뒤의 출력만 읽어요.':'')
  }
  if(q.caseKey==='flip'&&n<5){
   if(n===4){
    const input=c.match(/2진수 ([01]+)/)?.[1];if(!input)return;
    const second=('0'+input).slice(0,-1);
    return decide('두 저장 칸의 한 박자 차이','신호가 0에서 1로 올라가는 순간에 저장해요. 둘째 칸은 그 순간이 오기 직전의 첫째 칸을 받아요.',[...input].map((v,i)=>tag((i+1)+'번째','첫째 칸 '+v,'둘째 칸 '+second[i],i>=2?pass:'')),second.slice(2,5),'세 번째 줄부터 둘째 칸만 위에서 아래로 읽으세요.')
   }
   const start=+c.match(/초기 Q=([01])/)?.[1],inputs=n<2?c.match(/왼쪽부터 ([01]+)/)?.[1]?.split(''):c.match(/JK의 순서는 ([01, ]+)/)?.[1]?.trim().split(', ');
   if(!inputs?.length||!Number.isFinite(start))return;
   let value=start,changes=0,sequence='';
   const lines=inputs.map((op,i)=>{
    const before=value,action=({'0':'유지','1':'반전','00':'유지','01':'0으로','10':'1로','11':'반전'})[op];
    if(action==='반전')value=1-value;else if(action==='0으로')value=0;else if(action==='1로')value=1;
    if(value!==before)changes++;
    sequence+=value;
    return tag((i+1)+'번째',(n<2?'T ':'JK ')+op+' · '+action,'Q '+before+' → '+value,value!==before?pass:'')
   });
   return decide('신호가 올라갈 때마다 저장한 값','처음 저장된 값은 Q='+start+'입니다. 반전이란 현재 값이 0이면 1로, 1이면 0으로 바꾸는 동작이에요.',lines,[sequence.slice(0,2),sequence.slice(2),sequence.slice(1,4),changes+'회'][n],['첫 두 줄의 바뀐 뒤 값을 읽어요.','첫 두 줄은 계산에 쓰고 셋째 줄부터 읽어요.','둘째 줄부터 넷째 줄까지 골라요.','화살표 양쪽의 숫자가 서로 다를 때만 세세요.'][n])
  }
 }
 const calcNum=x=>+Number(x).toFixed(3);
 function projection(q,n){
  const raw=q.cond||'',p=q.prompt;
  if(n<=2){
   const dims=raw.match(/가로 (\d+) mm, 세로 (\d+) mm, 평면도 세로 (\d+) mm/);if(!dims)return;
   const [w,h,d]=dims.slice(1).map(Number);
   const size=(x,y,l,v,name,desc)=>'<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+v+'" fill="#203f55" stroke="#85e3d0" rx="1"/><text x="'+(x+l/2)+'" y="'+(y+v/2-3)+'" text-anchor="middle">'+name+'</text><text x="'+(x+l/2)+'" y="'+(y+v/2+15)+'" fill="#fddb9c" text-anchor="middle">'+desc+'</text>';
   const picture=plot('제3각법. 정면도 바로 위에 평면도, 오른쪽에 우측면도가 위치합니다.',size(22,8,133,47,'평면도','폭 × 깊이')+size(22,79,133,59,'정면도','폭 × 높이')+size(187,79,110,59,'우측면도','깊이 × 높이')+'<path d="M22 55V79 M155 55V79 M155 79H187 M155 138H187" stroke="#9bc5dc" stroke-dasharray="4 3"/>',146);
   const rows=[tag('정면','폭 '+w+' mm','높이 '+h+' mm'),tag('평면','폭 '+w+' mm','깊이 '+d+' mm'),tag('우측면','깊이 '+d+' mm','높이 '+h+' mm')];
   let key,last;
   if(n===0){
    key=h*d+' mm²';last='옆에서 보이는 두 변을 곱해요. '+d+' × '+h+' = '+key
   }else if(n===1){
    const ratio=+p.match(/1:(\d+)/)?.[1],space=+p.match(/(\d+) mm 띄/)?.[1];if(!ratio||!space)return;
    key=calcNum((h+d)/ratio+space)+' mm';
    last='두 그림의 세로는 축소하고 간격은 마지막에 한 번 더해요. ('+h+' + '+d+') ÷ '+ratio+' + '+space+' = '+key
   }else{
    const offsets=p.match(/왼쪽에서 (\d+) mm, 평면도 앞쪽에서 (\d+) mm/);if(!offsets)return;
    const v=w-Number(offsets[1]),z=d-Number(offsets[2]);key=(v+z)+' mm';
    last='오른쪽까지 '+v+' mm, 뒤쪽까지 '+z+' mm를 더하면 '+key+'입니다.'
   }
   return decide('세 방향에서 같은 변 찾기','보는 방향이 바뀌어도 같은 변의 실제 길이는 같아요. 그림은 배치 설명용이며 실제 치수는 아래 값으로 읽어요.',rows,key,last,picture)
  }
  if(n===3||n===4){
   const grid=q.table?.rows;if(!grid?.length)return;
   const cols=q.table.head.slice(1).map((name,k)=>({name,vals:grid.map(r=>Number(r[k+1]))}));
   const max=Math.max(...cols.flatMap(c=>c.vals)),x=cols.find(c=>c.vals.includes(max));if(!x)return;
   const sizes=cols.map(c=>Math.max(...c.vals)),before=sizes.reduce((a,b)=>a+b,0);
   const smaller=Math.max(...x.vals.filter(a=>a!==max)),gap=max-smaller;
   const picture=plot('정면으로 본 열별 높이. 같은 열의 여러 기둥은 겹쳐 보입니다.',cols.map((c,i)=>{
    const h=sizes[i],step=Math.min(23,112/max),left=32+i*91;
    return Array.from({length:h},(_,r)=>'<rect x="'+left+'" y="'+(134-(r+1)*step)+'" width="73" height="'+(step-1)+'" fill="'+(n===4&&c===x&&r>=smaller?'#734231':'#37716e')+'" stroke="'+(n===4&&c===x&&r>=smaller?'#ffc68d':'#90decf')+'" />').join('')+'<text x="'+(left+37)+'" y="'+(127-h*step)+'" text-anchor="middle">'+h+'</text><text x="'+(left+37)+'" y="152" text-anchor="middle">'+esc(c.name)+'</text>'
   }).join(''),159);
   return decide('앞에서 보이는 블록 세기','각 열에서 가장 높은 기둥이 나머지를 가려요.'+(n===4?' 가장 높은 한 기둥을 치운 뒤 사라지는 부분이 주황색이에요.':''),cols.map((c,i)=>tag(c.name,'앞부터 '+c.vals.join(' / '),'높이 '+sizes[i]+(n===4&&c===x?' → '+smaller:''),n===4&&c===x?errors:pass)),(n===3?before:gap)+' 칸',n===3?sizes.join(' + ')+' = '+before+'칸':max+'칸 모두가 사라지지 않아요. 남은 '+smaller+'칸을 빼면 '+gap+'칸만 줄어요.',picture)
  }
  const m=p.match(/높이 차 (\d+) mm, 수평 이동 (\d+) mm.*?1:(\d+)/);
  if(!m)return;
  const [h,d,r]=m.slice(1).map(Number),v=Math.hypot(h,d);
  return decide('경사 길이와 도면 길이','두 변이 직각이므로 경사선은 직각삼각형의 빗변이에요.',[
   tag('실제','두 변의 제곱을 더해요.',h+'² + '+d+'² = '+(h*h+d*d)),
   tag('빗변','제곱하면 이 값이 되는 길이',calcNum(v)+' mm'),
   tag('도면','축척 1:'+r,calcNum(v)+' ÷ '+r+' = '+calcNum(v/r)+' mm',pass)
  ],calcNum(v/r)+' mm')
 }
 function section(q,n){
  const c=q.cond||'';
  if(n<=2){
   const vals=c.match(/바깥지름 (\d+) mm, 안지름 (\d+) mm, 관 길이 (\d+) mm/);if(!vals)return;
   const [a,b,l]=vals.slice(1).map(Number),half=(a-b)/2,end=calcNum(3.14*(a*a-b*b)/4);
   const pic=plot('빈 관의 끝면. 가운데 빈 원과 그 양쪽 관 벽을 구분하세요.',
    '<circle cx="70" cy="66" r="55" fill="#39827b" stroke="#90efdc"/><circle cx="70" cy="66" r="'+(55*b/a)+'" fill="#102538" stroke="#d0e9fc"/>'+
    '<path d="M15 66H125" stroke="#fff" stroke-dasharray="3 3"/><text x="144" y="36">바깥지름 '+a+' mm</text><text x="144" y="71">안지름 '+b+' mm</text><text x="144" y="106" fill="#ffda95">한쪽 벽 '+half+' mm</text>',130);
   const rows=[tag('양쪽 벽',a+' − '+b,(a-b)+' mm'),tag('한쪽 벽',(a-b)+' ÷ 2',half+' mm')];
   if(n===1)rows.push(tag('길이 방향','두 벽의 폭 × 관 길이',(a-b)+' × '+l+' = '+(a-b)*l+' mm²',pass));
   if(n===2)rows.push(tag('끝면','바깥 원에서 빈 원을 빼요.',end+' mm²',pass));
   return decide('빈 관에서 재료가 있는 곳','초록색은 관 벽이고 가운데는 뚫려 있어요. 그림은 축을 정면에서 바라본 모습이에요.',rows,[half+' mm',(a-b)*l+' mm²',end+' mm²'][n],
    n===2?'처음 제시한 세로 절단과 방향이 달라요. 질문처럼 축에 직각으로 잘랐으므로 관 길이는 쓰지 않아요.':n===1?'관을 길이 방향으로 자르면 긴 띠가 두 개 보여요. 한쪽 벽만 계산하면 절반이 빠져요.':'벽 · 빈 곳 · 벽의 세 길이를 더하면 바깥지름이에요.',pic)
  }
  if(n===3){
   const m=c.match(/판 두께 (\d+) mm, 절단선이 지나는 길이 (\d+) mm.*?지름 (\d+) mm/);if(!m)return;
   const [h,w,d]=m.slice(1).map(Number),used=w-3*d;
   const pic=plot('네 구멍 중 세 구멍의 중심을 지나는 절단선','<rect x="10" y="9" width="300" height="100" rx="4" fill="#285c68" stroke="#91e9d9"/>'+
    [[50,72],[160,72],[270,72],[105,31]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="15" fill="#102538" stroke="#deefff"/>').join('')+
    '<path d="M3 72H317" stroke="#ffcb7d" stroke-width="2" stroke-dasharray="13 3 2 3"/><text x="138" y="36">이 구멍은 지나지 않음</text>',116);
   return decide('실제로 자른 구멍만 빼기','주황색 선을 따라 왼쪽에서 오른쪽으로 읽어요. 위에 있는 구멍은 절단면과 만나지 않아요. 그림은 위치 설명용입니다.',[
    tag('빈 곳','지름 × 지나간 개수',d+' × 3 = '+(3*d)+' mm'),tag('남는 폭',w+' − '+(3*d),used+' mm'),tag('재료 면적',used+' × '+h,used*h+' mm²',pass)
   ],used*h+' mm²','재료가 있는 부분에만 빗금을 넣어요.',pic)
  }
  if(n===4)return decide('외형과 단면을 나누는 기준','대칭인 부품을 중심선에서 두 부분으로 나누어 한 장에 표시해요.',[
   tag('한쪽','바깥에서 본 모양','외형을 표시'),tag('다른 쪽','잘린 부분','재료만 해칭'),tag('가운데','두 표현의 경계','중심선',pass),tag('구멍','재료가 비어 있음','빗금 없음')
  ],'한쪽 단면 · 중심선 · 비움','해칭은 재료가 잘린 자리에 넣는 빗금이에요.');
  if(n===5)return decide('조립도에서 구별할 부품','이 문제에서는 절단면이 볼트의 길이 방향 중심을 지나갑니다.',[
   tag('볼트','길이를 따라 자른 경우','단면 표현 생략'),tag('두 판','서로 다른 부품','빗금의 방향 또는 간격을 다르게')
  ],'볼트는 단면 생략 · 두 판의 해칭 방향이나 간격 구별')
 }
 function counters(q,n){
  const c=q.cond?.split('추가 판정')[0]||'';
  if(q.caseKey==='flip'&&n===5){
   const m=q.prompt.match(/(\d+) Hz를 (\d+)단 분주한 뒤 (\d+)초/);if(!m)return;
   const [start,units,t]=m.slice(1).map(Number),out=start/(2**units),total=Math.floor(out*t);
   return decide('출력이 느려지는 과정','Hz는 1초에 반복하는 횟수예요. 여기서는 한 단계마다 두 번 들어와야 한 주기가 완성됩니다.',
    Array.from({length:units},(_,i)=>tag((i+1)+'단',start/2**i+' Hz ÷ 2',start/2**(i+1)+' Hz')),total+' 회',out+' Hz로 '+t+'초 동안 완성한 주기는 '+total+'회입니다.')
  }
  if(q.caseKey!=='pulse')return;
  if(n===3){
   const vals=c.match(/한 바퀴에 (\d+)펄스.*?(\d+)초 동안 (\d+)펄스.*?회전수의 1\/(\d+)/);if(!vals)return;
   const [unit,t,sum,k]=vals.slice(1).map(Number),turn=sum/unit,rpm=turn/t*60;
   return decide('펄스를 분당 회전수로 바꾸기','엔코더는 축이 얼마나 회전했는지 펄스로 알려 주는 장치예요.',[
    tag('회전 수',sum+' ÷ '+unit,turn+'바퀴'),tag('초당',turn+' ÷ '+t,turn/t+'바퀴'),tag('분당',turn/t+' × 60',rpm+' rpm'),tag('출력축',rpm+' ÷ '+k,rpm/k+' rpm',pass)
   ],rpm/k+' rpm','엔코더는 입력축에 있어요. 출력축은 감속기를 지난 뒤의 회전수로 답해요.')
  }
  if(n===4){
   const vals=c.match(/묶음은 (\d+)개.*?시작값 (\d+)에서.*?(\d+)번 상승.*?그중 (\d+)번/);if(!vals)return;
   const [unit,start,total,noise]=vals.slice(1).map(Number),sum=start+total-noise,left=sum%unit;
   return decide('다음 묶음에 모자란 수','잡음은 빼고 정상 신호만 묶어요. 완성된 묶음은 현재값에 남지 않아요.',[
    tag('유효 신호',total+' − '+noise,(total-noise)+'회'),tag('합계',start+' + '+(total-noise),sum+'개'),tag('묶기',sum+' ÷ '+unit,Math.floor(sum/unit)+'묶음, 남은 수 '+left+'개'),tag('다음 목표',unit+' − '+left,(unit-left)+'회 필요',pass)
   ],(unit-left)+' 회')
  }
  if(n===5){
   const vals=c.match(/날개 (\d+)개.*?상자 (\d+)개마다.*?상승 (\d+)회, 하강 (\d+)회/);if(!vals)return;
   const [wing,boxes,rise,fall]=vals.slice(1).map(Number),goal=2*wing*2*boxes;
   return decide('올라갈 때와 내려갈 때 모두 세기','날개 하나가 들어오고 나가면 신호가 두 번 변합니다.',[
    tag('상자 하나',wing+'개 × 2회',wing*2+'회'),tag('두 블록',2+' × '+boxes+' × '+(wing*2),goal+'회'),tag('이미 센 수',rise+' + '+fall,(rise+fall)+'회'),tag('남은 횟수',goal+' − '+(rise+fall),(goal-rise-fall)+'회',pass)
   ],(goal-rise-fall)+' 회')
  }
 }
 function electric(q,n){
  const m=q.cond?.match(/전원 (\d+) V, R1=(\d+) kΩ과 R2=(\d+) kΩ/);if(!m)return;
  const [v,r1,r2]=m.slice(1).map(Number);
  const u=n===2?r2:r1,d=n===2?r1:n===3?r2/2:n===5?r1/3:r2;
  const r=u+d,i=v/r,y=i*d,w=i*i*r2;
  const line=(x,k)=>calcNum(x)+' '+k;
  const key=[line(r,'kΩ'),line(i,'mA'),line(y,'V'),line(y,'V'),line(w,'mW'),line(d,'kΩ')][n];
  const rows=[];
  if(n===5){
   rows.push(tag('위쪽','전체에서 세 칸',r1+' kΩ'),tag('아래쪽','한 칸 · 위쪽의 1/3',key,pass))
  }else{
   if(n===0)rows.push(tag('기호 읽기','R1은 '+r1+' kΩ, R2는 '+r2+' kΩ','둘 다 같은 단위예요. kΩ은 킬로옴으로 읽어요.'),tag('연결 확인','위에서 아래로 R1과 R2를 차례로 지남','한 길에 놓인 직렬 저항은 더해요.'));
   if(n===3)rows.push(tag('나란히','같은 저항 두 개',r2+' ÷ 2 = '+d+' kΩ'));
   rows.push(tag('직렬 합',u+' + '+d,r+' kΩ'));
   if(n===1||n===4)rows.push(tag('전류',v+' ÷ '+r,line(i,'mA')));
   if(n===2||n===3)rows.push(tag('출력',v+' × '+d+' ÷ '+r,line(y,'V'),pass));
   if(n===4)rows.push(tag('R2 전력',calcNum(i)+' × '+calcNum(i)+' × '+r2,key,pass))
  }
  const help=['갈림길이 없어서 두 저항을 모두 지나요.','같은 직렬 회로에 흐르는 전류를 구하려면 전원 전압을 전체 저항으로 나눠요.','자리를 바꾸면 출력 단자 사이에 R1이 놓여요.','아래쪽 저항 두 개를 합친 값 하나로 바꿔서 봐요.','전류는 두 저항에 공통이에요. 전력은 R2에서 소비하는 몫만 구해요.','전체 전압 네 칸 중 아래쪽에 한 칸이 걸려요. 저항의 비율도 세 칸과 한 칸으로 나뉩니다.'][n];
  const box=(py,name)=>'<rect x="70" y="'+py+'" width="54" height="21" rx="2" stroke="#96eadb" fill="#184d52"/><text x="143" y="'+(py+15)+'">'+name+'</text>';
  const pic=plot('직렬로 연결된 두 저항. 위쪽과 아래쪽의 위치를 나타낸 그림입니다.','<path d="M97 8 V110" stroke="#d5e7ff" stroke-width="2"/><circle cx="97" cy="8" r="3"/><circle cx="97" cy="110" r="3"/><text x="7" y="18">'+v+' V</text><text x="7" y="111">0 V</text>'+box(22,'위쪽 '+line(u,'kΩ'))+box(72,'아래쪽 '+(n===5?'R2':line(d,'kΩ'))),119);
  return decide('저항 위치와 계산 순서',help,rows,key,n===4?'mA 단위의 전류를 제곱하고 kΩ 단위의 저항을 곱하면 mW가 나와요.':'',pic)
 }
 function cylinder(q,n){
  const c=q.cond?.split('추가 판정')[0]||'',p=q.prompt;
  if(n<=2){
   const m=c.match(/전체 면적 (\d+) mm², 로드 단면적 (\d+) mm², 공급 압력 ([\d.]+) MPa/);
   if(!m)return;
   const [a,b,k]=m.slice(1).map(Number),area=n?a-b:a,f=calcNum(k*area);
   const rows=[tag('유효 면적',n?a+' − '+b:'전체 면적',area+' mm²'),tag('이론 힘',k+' × '+area,f+' N')];
   if(n!==2)return decide('압력이 미는 넓이 구하기','1 MPa는 1 mm²마다 1 N을 미는 압력이에요. '+(n?'후진할 때는 막대가 가린 부분에 압력이 작용하지 않아요.':'전진할 때는 피스톤 전체를 밀어요.'),rows,f+' N');
   const m2=p.match(/효율이 (\d+)%.*?저항 (\d+) N/);if(!m2)return;
   const useful=calcNum(f*(+m2[1])/100),end=calcNum(useful-(+m2[2]));
   rows.push(tag('효율',f+' × '+m2[1]+'%',useful+' N'),tag('저항 제외',useful+' − '+m2[2],end+' N',pass));
   return decide('후진할 때 남는 힘','효율은 이론 힘 중 실제로 전달되는 비율이에요. 저항은 마지막에 한 번만 빼요.',rows,end+' N')
  }
  if(n===3)return decide('공기를 넣고 빼는 통로','P에서 시작하는 길이 공급이고 R이나 S로 빠지는 길은 배기예요.',[
   tag('처음','P → A, B → S','전체 면을 밀어 전진'),tag('전환 뒤','P → B, A → R','막대 쪽을 밀어 후진')
  ],'전진 뒤 후진 · 후진 힘이 작다','같은 압력이라면 공기가 미는 넓이가 작을수록 힘도 작습니다.');
  if(n===4){
   const m=c.match(/유량은 (\d+) cm³\/s, 전체 면적은 (\d+) cm², 로드 단면적은 (\d+) cm², 행정은 (\d+) cm/);
   if(!m)return;
   const [flow,a,b,h]=m.slice(1).map(Number),go=a*h,back=(a-b)*h;
   return decide('왕복할 때 채우는 부피','행정은 한 번 이동하는 길이예요. 채울 부피를 초당 들어오는 양으로 나누면 걸리는 시간이 나와요.',[
    tag('전진',a+' × '+h,go+' cm³'),tag('후진','('+a+' − '+b+') × '+h,back+' cm³'),tag('합계',(go+back)+' ÷ '+flow,calcNum((go+back)/flow)+'초',pass)
   ],calcNum((go+back)/flow)+' 초')
  }
  const m=c.match(/전면 (\d+) mm²에 ([\d.]+) MPa.*?유효 면적 (\d+) mm²에 배압 ([\d.]+) MPa.*?마찰은 (\d+) N/);
  if(!m)return;
  const [a,pa,b,pb,resist]=m.slice(1).map(Number),push=calcNum(a*pa),pull=calcNum(b*pb),end=calcNum(push-pull-resist);
  return decide('반대쪽 힘과 마찰 빼기','두 방향에 같은 면적을 쓰지 않도록 각각의 면적 옆에 압력을 적어요.',[
   tag('전진 방향',a+' × '+pa,push+' N'),tag('반대 방향',b+' × '+pb,pull+' N'),tag('남는 힘',push+' − '+pull+' − '+resist,end+' N',pass)
  ],end+' N')
 }
 function original(q){
  if(!q.studyRef||typeof ChoiceGuide==='undefined')return;
  const c=ChoiceGuide.source(q);
  if(!c.record)return;
  const slots=[[3,14,15],[19,30,31],[32,33,34],[36,39,42],[37,40,43],[38,41,44]];
  const n=slots.findIndex(list=>list.includes(c.j));
  if(n>=0){
   if(q.caseKey==='scan')return timing(q,n);
   if(q.caseKey==='gate')return logic(q,n);
   if(q.caseKey==='view')return projection(q,n);
   if(q.caseKey==='cut')return section(q,n);
   if(q.caseKey==='dc')return electric(q,n);
   if(q.caseKey==='air')return cylinder(q,n);
   if(['latch','pulse','flip'].includes(q.caseKey))return memory(q,n)||counters(q,n);
  }
  return records(q,c)
 }
 function build(q){
  const prior=original(q);
  if(!q.studyRef||typeof LessonWalk==='undefined'||typeof ChoiceGuide==='undefined')return prior;
  const c=ChoiceGuide.source(q),d=prior||LessonWalk.build(q,c);
  if(d&&!d.picture&&typeof ReviewFigures!=='undefined')ReviewFigures.add(q,c,d,!!prior);
  if(prior&&LessonWalk.withJudgment)LessonWalk.withJudgment(q,c,d);
  return typeof ReviewFigures!=='undefined'&&ReviewFigures.focus?ReviewFigures.focus(q,c,d):d
 }
 function render(q){
  const d=build(q);if(!d||!same(q.choices[q.answer].split(' ｜ ')[0],d.key))return '';
  return '<details class="workedReview"><summary>'+esc(d.title)+'</summary><div class="wrContent"><p>'+esc(d.help)+'</p>'+
    (d.picture||'')+'<ol>'+d.rows.map(({label,value,result,tone})=>
      '<li class="wrLine '+tone+'"><b>'+esc(label)+'</b><span>'+esc(value)+'</span><strong>'+esc(result)+'</strong></li>'
    ).join('')+'</ol>'+(d.conclusion?'<p class="wrEnd">'+esc(d.conclusion)+'</p>':'')+'</div></details>'
 }
 return {build,render}
})();
