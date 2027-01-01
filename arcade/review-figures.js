'use strict';
// 채점 후 펼치는 그림. 수업 기준표(c.pairs)와 학생에게 제시했던 기록을 분리한다.
const ReviewFigures=(()=>{
 const white='#eff7ff',sky='#9cd5ff',mint='#7ce8cc',gold='#ffcc7b',muted='#aac1d5',ink='#11283b',slate='#1c3b53',green='#164846',amber='#483629',grid='#47677c';
 const norm=v=>String(v).replace(/\s/g,'').replace(/−/g,'-'),same=(a,b)=>norm(a)===norm(b);
 const num=v=>parseFloat(norm(v));
 const text=(x,y,s,c=white,f=13,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="'+f+'">'+esc(String(s))+'</text>';
 const path=(d,c=muted,w=1.7,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const box=(x,y,w,h,fill=slate,edge='none',r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+edge+'"/>';
 const dot=(x,y,r,fill=mint,edge='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="1.6"/>';
 const arrow=(x,y,to,c=mint)=>path('M'+x+' '+y+'H'+to+'m'+(to>x?-5:5)+' -5L'+to+' '+y+'l'+(to>x?-5:5)+' 5',c,2);
 const frame=(alt,h,body)=>'<div class="wrPicture"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(alt)+'" viewBox="0 0 320 '+h+'" font-family="system-ui,sans-serif" font-weight="600">'+box(0,0,320,h,ink)+body+'</svg></div>';
 const cost=c=>/[ ilI:.,'|]/.test(c)?.38:/[MW@%]/.test(c)?1.04:/[a-z0-9]/.test(c)?.67:/[A-Z]/.test(c)?.82:1.08;
 const width=s=>Array.from(String(s)).reduce((n,c)=>n+cost(c),0);
 function wrap(value,w,f=13){
  const lines=[];let line='';
  for(const part of String(value).trim().split(/\s+/)){
   const s=line?line+' '+part:part;
   if(width(s)*f<=w){line=s;continue}
   if(line)lines.push(line);
   line='';
   for(const ch of part){
    if(width(line+ch)*f>w&&line){lines.push(line);line=''}
    line+=ch
   }
  }
  return [...lines,line]
 }
 const lines=(x,y,a,c=white,f=13)=>a.map((s,i)=>text(x,y+4.5+(i-(a.length-1)/2)*(f+4),s,c,f)).join('');
 const head=s=>text(160,19,s,sky);
 function pairs(title,entries,left=125){
  let y=30,s=head(title);
  // [왼쪽, 오른쪽, 상태, 행 이름, 역방향]
  for(const [a,b,t,tag,back] of entries){
   const start=tag?38:6,end=start+left,w=314-end-26;
   const one=wrap(a,left-9),two=wrap(b,w-9),h=Math.max(one.length,two.length)*17+10,m=y+h/2;
   const color=t==='fix'?gold:t==='pass'?mint:muted;
   if(tag)s+=text(19,m+4,tag,color,12);
   s+=box(start,y,left,h,slate)+lines(start+left/2,m,one)+box(end+26,y,w,h,t==='fix'?amber:t==='pass'?green:slate,color)+lines(end+26+w/2,m,two,color);
   s+=back?arrow(end+22,m,end+4,color):arrow(end+4,m,end+22,color);
   y+=h+5
  }
  return frame(title+'。'+entries.map(([a,b,t,tag,back])=>(tag||'')+' '+a+(back?' ← ':' → ')+b).join(', '),y+1,s)
 }
 const row=(label,value,result,tone='')=>({label,value,result,tone});
 function swap(d,c){
  const rows=c.rows.map(r=>r[0]),states=[rows.slice()],moves=d.rows.filter(r=>r.value.includes(' ↔ ')).map(r=>r.value.split(' ↔ '));
  let s=head('칸 속 글자 = 원래 값이 있던 행'),h=rows.length*32+75;
  for(const [a,b] of moves){
   const prev=states.at(-1),next=prev.slice(),i=rows.indexOf(a),j=rows.indexOf(b);
   next[i]=prev[j];next[j]=prev[i];states.push(next)
  }
  const y=i=>60+i*32;
  for(const [n,state] of states.entries()){
   const x=58+n*108;
   s+=text(x,39,['처음','1차 뒤','2차 뒤'][n],muted,12);
   for(const [i,v]of state.entries()){
    const yy=y(i),change=n&&v!==states[n-1][i],col=change?gold:mint;
    if(n)s+=path('M'+(x-88)+' '+y(states[n-1].indexOf(v))+' L'+(x-19)+' '+yy,change?gold:grid,change?2.5:1.2);
    else s+=text(18,yy+4,rows[i]+'행',muted,11);
    s+=box(x-19,yy-12,38,24,change?amber:green,col)+text(x,yy+4,v,col)
   }
  }
  return frame('처음 칸의 값을 선으로 따라가세요. '+moves.map(m=>m.join('행과 ')+'행 교환').join(', '),h,s+text(160,h-8,'주황색 두 선이 교차하면 맞교환',gold,12))
 }
 function marks(d,c){
  const j=c.j,both=j===46,change=j===47;
  const title=both?'두 사람이 모두 맞거나 모두 틀린 행':change?'맞던 기록이 틀린 기록으로 바뀐 행':'처음 값이 틀렸을 때만 제안 채택';
  let s=head(title)+text(75,41,both?'첫째':'원래',muted)+text(156,41,both?'둘째':change?'변경 뒤':'제안',muted)+text(252,41,'판정',sky);
  c.rows.forEach(([name,ask,x,y],i)=>{
   const b=c.get(ask),p=same(b,x),q=same(b,y),top=49+32*i,focus=both?p===q:change?p&&!q:!p;
   const label=both?p===q?(p?'둘 다 맞음':'둘 다 틀림'):'한 명만':change?p&&!q?'새 오류':!p&&q?'고침':p?'계속 맞음':'계속 틀림':p?'유지':'변경';
   s+=text(19,top+17,name)+box(203,top,103,25,focus?amber:slate)+text(254,top+17,label,focus?gold:muted);
   for(const [k,v]of [p,q].entries()){
    const cx=75+81*k;
    s+=v?dot(cx,top+12,8,green,mint):path('M'+(cx-7)+' '+(top+5)+'l14 14m0 -14l-14 14',gold,2.4)
   }
   if(!both)s+=arrow(98,top+12,130,muted)
  });
  const h=74+c.rows.length*32;
  return frame(title+' · '+d.rows.map(r=>r.label+' '+r.result).join(', '),h,s+text(160,h-9,'○ 기준과 같음     × 기준과 다름',muted,12))
 }
 function bars(title,data,cut){
  const vals=data.map(a=>a[1]),lo=Math.min(0,...vals,cut??0),hi=Math.max(0,...vals,cut??0),pos=n=>50+152*(n-lo)/(hi-lo||1);
  const base=pos(0),btm=30+30*data.length;
  let s=head(title);
  for(const [i,[label,n,v,t]]of data.entries()){
   const y=42+30*i,x=pos(n),col=t==='pass'?mint:t==='fix'?gold:sky;
   s+=text(22,y+4,label,col,12)+box(49,y-9,155,18,slate,'none',2)+box(Math.min(x,base),y-8,Math.max(.7,Math.abs(x-base)),16,col,'none',2);
   s+=text(261,y+4,v,col,Math.min(13,99/Math.max(width(v),1)))
  }
  s+=path('M'+base+' 28V'+btm,white,1);
  if(cut!=null)s+=path('M'+pos(cut)+' 27V'+btm,gold,2,'3 3')+text(160,btm+16,'점선은 기준값 '+cut+' · 초록은 포함',gold,12);
  return frame(title+' · '+data.map(r=>r[0]+' '+r[2]).join(', '),btm+(cut!=null?24:2),s)
 }
 function records(q,c,d){
  const {j,rows}=c;
  if(j===45){d.help+=' 그림의 가·나·다는 처음에 각 값이 있던 행 이름이에요.';return swap(d,c)}
  if([27,46,47].includes(j))return marks(d,c);
  if(j===29||j===35&&q.caseKey==='review'){
   const vals=rows.map(r=>same(c.get(r[1]),r[2])?0:+r[3]*(j===29?+r[4]:1));
   return bars(j===29?'감점 비교 · 가장 긴 막대 찾기':'수정 시간 · 0분인 행은 건너뛰기',vals.map((v,i)=>[rows[i][0]+'행',v,v+(j===29?'점':'분'),!v?'':j===29&&v===Math.max(...vals)?'fix':'pass']))
  }
  if(j===24&&!c.numeric){
   const [x,y]=d.rows;
   return pairs('㉠은 왼쪽으로, ㉡은 오른쪽으로',[[x.result.slice(4),x.value.replace('오른쪽 단서 · ',''),'pass','㉠',true],[y.value.replace('왼쪽 단서 · ',''),y.result.slice(5),'pass','㉡']])
  }
  if(j===28||j===26||[7,9,13,22,24].includes(j)&&(!c.numeric||j===7||j===24)){
   const end=d.rows.length;
   const list=rows.slice(0,end).map(r=>[r[2],c.get(r[1]),same(r[2],c.get(r[1]))?'pass':'fix',r[0]+(same(r[2],c.get(r[1]))?'○':'×')]);
   if(j===28){
    const [name,ask,given]=rows[end-1],expected=c.get(ask);
    d.rows.unshift(row('확인 순서','표의 첫 행부터 조건을 읽기','왼쪽 조건에 맞는 값을 먼저 떠올려요.'));
    d.conclusion=name+'행에서 ‘'+ask+'’에 맞는 값은 ‘'+expected+'’입니다. 적힌 값 ‘'+given+'’과 다르므로 여기서 멈춰요.'
   }
   return pairs('기록 → 수업 기준  ·  ×만 고쳐요',list,123)
  }
  if(c.numeric&&rows.length){
   const sign=q.prompt.match(/결과가 (.+?)(이상|이하|보다 큰)/);
   const cut=sign?num(sign[1]):null;
   const title=j===8?'아래에서 위로 · 양 끝 행 읽기':sign?'결과 비교 · '+sign[1]+' '+sign[2]:[21,23].includes(j)?'가장 큰 값과 작은 값의 차이':j===5?'가장 작은 값부터 차례로 보기':'행마다 계산한 결과 비교';
   return bars(title,rows.map((r,i)=>[r[0]+'행',num(c.get(r[1])),c.get(r[1]),d.rows[i].tone]),cut)
  }
 }


 // 같은 폭의 한 칸은 한 번의 읽기. 각 파형은 같은 시점의 값끼리 세로로 정렬한다.
 function signals(title,channels,labels,focus=[],foot=''){
  const w=242/labels.length,x=i=>69+i*w,btm=48+channels.length*42;
  let s=head(title);
  labels.forEach((a,i)=>{
   if(focus.includes(i))s+=box(x(i)+1,25,w-2,btm-27,amber,gold,4);
   else s+=path('M'+x(i)+' 44V'+btm,grid,1,'3 4');
   s+=text(x(i)+w/2,40,a,focus.includes(i)?gold:muted,Math.min(12,w/(width(a)+.25)))
  });
  for(const [k,[tag,values]] of channels.entries()){
   const y=48+k*42,col=[sky,mint,gold,white][k%4];
   s+=text(34,y+24,tag,col,12);
   let stroke='';
   values.forEach((bit,i)=>{
    const h=y+(+bit?4:20);
    stroke+=(i?'V':'M'+x(i)+' ')+h+'H'+x(i+1);
    s+=text(x(i)+w/2,y+35,bit,col,12)
   });
   s+=path(stroke,col,2.3)
  }
  const f=foot?wrap(foot,302,12):[],h=btm+f.length*16+7;
  return frame(title+' · '+labels.join(', ')+' 순서. '+channels.map(([k,a])=>k+' '+a.join(' ')).join(', ')+' '+foot,h,s+lines(160,btm+f.length*8,f,muted,12))
 }
 function logic(q,d){
  const rows=d.rows,first=rows[0],a=rows.map(r=>r.label),v=rows.map(r=>r.value),r=rows.map(r=>r.result),bits=arr=>arr.map(s=>s.match(/[01](?!.*[01])/)?.[0]);
  if(first.label==='첫째'){
   const m=first.result,op=d.help.split('는')[0],stop=rows[1].value.at(-1);
   return pairs('먼저 M을 만든 뒤 C를 확인해요',[[first.value,op+' → '+m,'pass'],['C='+stop+'의 b접점',stop==='1'?'열림 · 차단':'닫힘 · 통과',stop==='1'?'fix':'pass'],[m+'과 b접점',rows[1].result,'pass']])
  }
  if(a[0].startsWith('AB '))return signals('AB 조합별로 측정값을 뒤집어요',[['측정',bits(v)],['반전 전',bits(r)]],a.map(s=>s.slice(3)),[],'윗줄과 아랫줄이 서로 반대입니다.');
  const key=a[0].startsWith('ABC')?a:v;
  const labels=key.map(s=>s.match(/[01]{3}/)[0]);
  if(r[0].startsWith('Y='))return signals('입력 ABC마다 M에서 Y까지 읽기',[['M',bits(v)],['Y',bits(r)]],labels,labels.flatMap((s,i)=>s[2]==='1'?[i]:[]),'C가 1인 칸에서는 M이 1이어도 Y는 0이에요.');
  const tag=r[0].split(' ')[0];
  return signals('입력 ABC가 같을 때 두 출력 비교',[['정상',bits(v)],[tag,bits(r)]],labels,r.flatMap((s,i)=>s.includes('다름')?[i]:[]),'테두리는 두 출력이 다른 칸입니다.')
 }
 function timing(q,d){
  const r=d.rows;
  if(r[0].value.includes('~')){
   const list=r.map(l=>[...l.value.match(/\d+/g).map(Number),parseInt(l.result)]),max=Math.max(...list.flat()),x=t=>75+t*211/max;
   let s=head('주황 막대가 켜진 동안에만 1로 읽어요');
   list.forEach(([a,b,t],i)=>{
    const y=39+i*32,on=t>=a&&t<b;
    s+=text(34,y+4,a+'~'+b,muted,12)+path('M75 '+y+'H286',grid)+box(x(a),y-5,x(b)-x(a),10,gold,'none',0)+dot(x(a),y,4,gold)+dot(x(b),y,4,ink,gold)+path('M'+x(t)+' '+(y-12)+'v24',mint,2)+text(304,y+4,on?'1':'0',on?mint:white)
   });
   return frame('펄스 구간과 신호 읽기 시각. '+r.map(v=>v.value+' '+v.result).join(', '),177,s+text(160,165,'구간(ms)  ·  세로선은 읽기  ·  ○ 끝은 꺼짐',mint,12))
  }
  let s=head('시각을 따라 한 단계씩 내려가요');
  r.forEach((l,i)=>{
   const y=41+i*33,dt=i?parseInt(l.label)-parseInt(r[i-1].label):0;
   if(i)s+=path('M88 '+(y-33)+'v33',sky,2);
   s+=dot(88,y,5,i===r.length-1?gold:mint)+text(42,y+4,l.label,white)+text(102,y+4,l.value,sky,12,'start')+text(271,y+4,i?'+'+dt+' ms':'시작',gold,12)
  });
  return frame('시간 순서. '+r.map(l=>l.label+' '+l.value).join(', '),38+r.length*33,s+text(160,29+r.length*33,'오른쪽은 바로 전 단계부터 지난 시간',muted,12))
 }
 function memory(q,c,d){
  const r=d.rows,vals=r.map(x=>x.value),out=r.map(x=>x.result.at(-1)),ix=r.map((_,i)=>i+1),changed=r.flatMap((z,i)=>z.tone?[i]:[]);
  if(q.caseKey==='latch'){
   if(r[0].label==='누름'){
    return frame('기동 단추와 유지 접점 두 갈래가 모두 열리면 코일에 전류가 흐르지 않습니다.',136,head('손을 뗀 직후 · 두 경로가 모두 열림')+
     path('M12 75H46V42H110M134 42H205V106H134M110 106H46V75M205 75H256M292 75H307',sky,2.5)+
     path('M110 42l22 -13M110 106l22 -13',gold,3)+dot(274,75,18,slate,muted)+text(274,79,'Q')+text(122,64,'기동 단추',sky,12)+text(122,127,'유지 접점 고장',gold,12)+text(274,113,'꺼짐',muted))
   }
   if(r[0].label.startsWith('시험'))return signals('시험별 마지막 출력 비교',[['정지 우선',r.map(z=>z.result.match(/우선 (\d)/)[1])],['기동 우선',out]],ix,r.flatMap((v,i)=>v.tone?[i]:[]),'같은 시험에서 마지막 두 값이 달라야 구별돼요.');
   return signals('왼쪽부터 한 주기씩 · S와 R을 함께 읽기',[['기동 S',vals.map(s=>s[3])],['정지 R',vals.map(s=>s.at(-1))],['출력 Q',out]],ix,vals.flatMap((s,i)=>s[3]==='1'&&s.at(-1)==='1'?[i]:[]),'S와 R이 모두 0인 칸에서는 앞의 Q를 이어받아요.')
  }
  if(q.caseKey==='flip'){
   if(r[0].label==='1단')return bars('한 단을 지날 때마다 주파수는 절반',[['입력',num(vals[0]),vals[0].split(' ÷')[0]],...r.map(z=>[z.label,num(z.result),z.result,'pass'])]);
   if(vals[0].startsWith('첫째'))return signals('둘째 칸은 한 박자 늦게 저장',[['첫째 칸',vals.map(s=>s.at(-1))],['둘째 칸',out]],ix,changed,'첫째 칸을 오른쪽으로 한 칸 옮기고 맨 앞에 0을 넣어요.');
   return signals('입력에 따라 저장값 Q가 변하는 순간',[['직전 Q',r.map(z=>z.result[2])],['직후 Q',out]],vals.map(s=>s.split(' · ')[0]),changed,'테두리는 저장된 값이 바뀐 순간입니다.')
  }
  if(r[0].label==='회전 수')return bars('감속 전과 후의 분당 회전수',[['입력',num(r[2].result),r[2].result],['출력',num(r[3].result),d.key,'pass']]);
  if(r[0].label==='유효 신호'){
   const [total,used]=r[3].value.match(/\d+/g).map(Number),w=280/total;
   return frame('한 묶음 '+total+'개 중 남은 수가 '+used+'개입니다. 빈칸을 채우면 다음 묶음이 됩니다.',99,head('다음 묶음에 들어간 개수 세기')+Array.from({length:total},(_,i)=>box(20+i*w,34,w-3,28,i<used?mint:ink,i<used?mint:gold)).join('')+text(160,86,'채운 칸 '+used+'개  +  빈칸 '+(total-used)+'개',white))
  }
  if(r[0].label==='상자 하나'){
   const n=parseInt(vals[0]);
   return signals('상자 한 개 · 날개마다 두 번 변화',[['입력',[0,...Array.from({length:n},()=>[1,0]).flat()]]],['전',...Array.from({length:n},()=>['↑','↓']).flat()],[],'올라갈 때와 내려갈 때를 모두 세면 '+n+' × 2 = '+n*2+'회예요.')
  }
  const input=c.id===15&&c.j===35?'011001101'.split(''):vals.map(v=>v[4]);
  const rise=input.flatMap((b,i)=>b==='1'&&input[i-1]!=='1'&&!vals[i]?.includes('리셋')?[i]:[]);
  const reset=r.some(v=>v.value.includes('리셋'));
  const ch=[['입력',input]];
  if(reset)ch.push(['리셋',vals.map(v=>+v.includes('리셋'))]);
  return signals('0에서 1로 바뀔 때 한 번 세요',ch,input.map((_,i)=>i+1),rise,'테두리 안에서 1개씩 더해요.'+(reset?' 리셋이 1이면 세지 않고 0개로 돌아가요.':' 연속한 1은 다시 세지 않아요.'))
 }
 function cylinder(q,d){
  const air=d.rows[0].value.includes('P →'),both=air||d.rows[0].label==='전진',reverse=q.prompt.includes('후진')&&!both;
  let s=head('전진은 전체 면, 후진은 막대를 뺀 면');
  for(let k=0;k<1+both;k++){
   const back=reverse||k===1,y=32+k*88;
   s+=box(64,y,197,54,slate,white,1)+box(back?161:65,y+1,back?99:82,52,green,'none',0)+box(147,y,14,54,muted,white,1)+box(161,y+19,111,16,ink,white,0);
   s+=text(39,y+30,'A',back?muted:mint)+text(291,y+30,'B',back?mint:muted)+arrow(back?232:86,y+10,back?172:137,gold);
   s+=text(160,y+74,(back?'후진 ← ':'전진 → ')+(air?(back?'P → B  ·  A → R':'P → A  ·  B → S'):both?d.rows[k].result:back?'막대 쪽에서 밀기':'막대 반대쪽에서 밀기'),mint)
  }
  const h=both?206:118;
  return frame('실린더 단면. 왼쪽이 전체 면이고 오른쪽에는 막대가 있어 밀 수 있는 면적이 작아요. '+d.key,h,s)
 }


 // 자동화설비 첫 사례는 입력과 실제 움직임을 다른 단계로 보여 준다.
 function automation(c,d){
  const {id,j}=c;
  if(id===6&&j===0)return bars('목표에서 실온을 빼면 편차',[['목표',65,'65 ℃'],['실온',58,'58 ℃'],['차이',7,'+7 ℃','pass']]);
  if(id===9&&j===35)return signals('같은 AB에서 B가 차단하는 경우 찾기',[['정상',[0,0,1,0]],['관찰',[0,0,1,1]]],['00','01','10','11'],[3],'11에서도 켜졌어요. B가 1일 때 끊기지 않았어요.');
  if(id===13&&j===35)return signals('방향이 바뀌는 두 칸 사이를 확인',[['정회전',[1,0,0]],['역회전',[0,1,1]]],[1,2,3],[0,1],'10 다음에 00이 한 칸 있어야 하는데 바로 01이 됐어요.');
  if(id===14&&j===35)return signals('기동 유지 중에도 정지 입력이 우선',[['X0',[1,0,1,0,1]],['X1',[0,0,1,0,0]],['Y0',[1,1,0,0,1]]],[1,2,3,4,5],[2,3,4],'세 번째부터 마지막까지 Y0을 이어 읽어요.');
  if(id===21&&j===35){
   let s=head('한 줄에 16비트씩 37개를 채워요');
   for(let n=0;n<48;n++)s+=box(11+n%16*19,33+Math.floor(n/16)*24,16,19,n<37?mint:ink,n<37?mint:gold,2);
   return frame('앞 두 줄에 32개, 마지막 줄에 5개를 담으면 빈칸은 11개입니다.',130,s+text(160,118,'16 + 16 + 5 = 37    ·    빈칸 11개',gold))
  }
  if(id===22&&j===35)return signals('수정 전후를 기대값과 세로로 비교',[['기대',[0,0,1,1,0]],['수정 전',[0,1,1,1,0]],['수정 후',[0,0,1,0,0]]],[1,2,3,4,5],[1,3],'2번째는 같아졌지만 4번째에 새 차이가 생겼어요.');
  if(id===23&&j===2)return pairs('시간을 다시 재기',[['처음 신호 끊김','잰 시간은 0초','fix'],['8초에 다시 켜짐','8 + 3 = 11초','pass']]);
  if(id===28&&j===35)return bars('세로로 읽고 두 시각 비교',[['해제',0,'0초'],['출력',4,'4초','fix'],['기동',6,'6초','pass']]);
  if(id===21&&j===0)return pairs('한 칸의 시간부터 확인',[['1칸','0.1초'],['5초 ÷ 0.1초','50칸','pass']]);
  if(id===21&&j===1)return bars('목표에서 센 개수를 빼요',[['목표',20,'20개'],['현재',13,'13개'],['부족',7,'7개','pass']]);
  if(id===20&&j===35)return signals('왼쪽부터 명령을 적용한 직후의 값',[['결과',[0,1,0,0]]],['LOAD','OR','AND NOT','OUT'],[1,3],'OR에서 1이 되어도 다음 조건에서 막히면 출력은 0이에요.');
  const choices={
   6:[['목표와 실온 비교','가열량 결정'],['온도 측정','비교기로 돌아감'],['목표보다 높음','가열 줄이기']],
   7:[['수위 기준','도달 신호'],['시간 기준','타이머 완료'],['단계 유지','전환 조건 대조']],
   8:[['M · 전동기','회전'],['MC · 전자 접촉기','회로 연결'],['PL · 표시등','빛으로 알림']],
   9:[['a · 평소 열림','누르면 연결'],['b · NC 평소 닫힘','누르면 차단'],['c · 공통 단자','연결 경로 전환']],
   10:[['AND · 직렬','둘 다 1이어야 1'],['OR · 병렬','하나라도 1이면 1']],
   11:[['P · 공급','밸브로 들어옴'],['A와 B · 작동','실린더 양쪽 방'],['R과 S · 배기','밖으로 나감']],
   12:[['기동 경로','누를 때 연결'],['유지 경로','놓은 뒤에도 연결'],['공통 정지 조건','두 경로 모두 차단']],
   13:[['정회전 동작','역회전 쪽 차단'],['역회전 동작','정회전 쪽 차단'],['기계적 잠금','동시 투입 방지']],
   14:[['기동과 자기접점','둘 중 하나로 유지'],['정지 요청','두 경로 모두 차단']],
   16:[['EOCR','부하 전류 감시'],['MC','동력 회로 개폐'],['M','회전하는 부하']],
   17:[['입력부','버튼 읽기'],['연산부','조건 판단'],['출력부','표시등에 신호']],
   18:[['접점과 코일','래더도 LD'],['단계 이동','전이 조건'],['문자 수식','구조적 텍스트 ST']],
   19:[['X · 입력','감지 신호'],['Y · 출력','기기에 보낸 명령']],
   20:[['LOAD X0','처음 값 읽기'],['OR Y0','병렬로 유지'],['AND NOT X1','정지를 반대로 읽기'],['OUT Y0','결과 출력']],
   21:[['T · 시간','타이머'],['C · 횟수','카운터'],['D · 수치','데이터 저장']],
   22:[['같은 초기 상태','같은 입력 재생'],['기대와 관찰','첫 차이 기록']],
   23:[['켜질 때부터 대기','ON 지연'],['꺼진 뒤에도 유지','OFF 지연']],
   24:[['A+ 뒤 B+','둘 다 전진 끝'],['A− 뒤 B−','차례로 복귀']],
   25:[['누른 버튼','입력 주소 확인'],['입력과 허가','중간 결과 비교'],['출력 명령','실제 동작 별도 확인']],
   26:[['Y가 1','명령 발생'],['움직임','부하에서 따로 관찰'],['끝 위치 도착','끝 감지 입력 확인']],
   27:[['시험 전','기대값 정하기'],['모의 실행','같은 조건으로 대조'],['실제 장치','동작 확인과 구분']],
   28:[['정지 조건 해제','초기화 대기'],['초기화 완료','새 기동 대기']]
  };
  if(choices[id]&&j!==35&&!d.rows.some(r=>r.label==='그림')){
   const a=choices[id],ix=({8:j,9:j,10:0,11:j,12:j,16:j,17:j,18:j,20:[0,1,3][j],21:j,23:j===0?1:0,26:j===0?0:j===1?2:-1})[id];
   return pairs('신호와 역할을 연결해요',a.map(([l,v],n)=>[l,v,n===ix?'pass':'']))
  }
 }
 function vocabulary(c,d){
  const r=d.rows.filter(l=>l.label!=='추가 기록');
  if(r[0].label==='구별하기'||r.at(-1).label==='찾은 짝'){
   const rev=d.title.startsWith('결과에서');
   return pairs(rev?'오른쪽 단서에서 왼쪽 조건으로':'다른 짝과 비교 · 초록이 찾는 짝',r.map(l=>{
    const v=l.label==='구별하기'?l.result.replace(/에 해당$/,''):l.result;
    return rev?[v,l.value,l.tone,'',true]:[l.value,v,l.tone]
   }),135)
  }
  if(d.title==='앞부분을 고정하고 뒷부분 확인'){
   return pairs('제시된 연결 → 실제로 맞는 뒷부분',r.map(l=>[l.value,l.result.replace(/^기준 · /,''),l.label==='일치'?'pass':'fix']),157)
  }
  if(d.title==='쓴 카드부터 지우기')return pairs('세 장을 먼저 쓰고 남은 카드 찾기',r.map((l,i)=>i===3?['남은 한 장',l.result,'pass']:[l.value,l.result.replace(/ 사용$/,''),'',String(i+1)]));
  if(d.title==='두 조건을 두 카드에 연결하기')return pairs('조건에 해당하는 카드만 남겨요',r.map(l=>[l.value,l.result.replace(/ · 선택$/,''),l.tone,l.label[0]]));
  if(d.title==='빈칸 순서대로 한 쌍씩 찾기'||d.title==='결과에서 시작해 행으로 돌아가기')return pairs('문제에 나온 순서대로 연결해요',r.map((l,i)=>[l.value,l.result,l.tone,String(i+1)]),148);
  if(d.title==='사례와 이름을 짝지어 보기')return pairs('기준과 연결되는 짝 찾기',r.map(l=>[l.value,l.result,l.tone]));
  if(d.title==='요구 작업에서 행으로')return pairs('같은 기능이 있는 행을 찾아요',r.map(l=>[l.value,l.result,l.tone,l.label]));
  if(d.title==='주어진 수를 식에 넣는 순서'){
   const n=num(d.key);
   if(c.id===342)return bars('주파수가 한 단마다 절반으로',r[1].value.split(' → ').map((x,i)=>[i?i+'단':'입력',+x,x+' kHz',+x===n?'pass':'']));
   if(c.id===343)return frame('한 칸씩 '+n+'번 옮겨 제자리',113,head('한 펄스에 한 칸씩 오른쪽으로')+Array.from({length:n},(_,i)=>box(10+300*i/n,35,300/n-4,35,i?slate:green,i?muted:mint)+text(8+300*(i+.5)/n,57,i+1)).join('')+path('M289 72v18H28V72l-5 6m5 -6 5 6',gold,2));
   if(c.id===319||c.id===330)return bars(c.id===319?'변수 한 개를 더 없애면 두 배':'입력 한 비트마다 출력 수가 두 배',Array.from({length:num(r[0].result)+1},(_,i)=>[i+(c.id===319?'개':'비트'),2**i,2**i+(c.id===319?'칸':'개'),2**i===n?'pass':'']));
   return bars('비트가 하나 늘면 경우의 수는 두 배',Array.from({length:n},(_,i)=>[(i+1)+'비트',2**(i+1),2**(i+1)+'가지',i+1===n?'pass':'']))
  }
 }


 // 제도에서 치수를 읽는 곳과 빗금을 넣는 곳을 구분한다. 도식 자체를 자로 재지 않는다.
 function drawing(q,c,d){
  const {id,j}=c;
  function hatch(x,y,w,h,rev=false){
   let s=box(x,y,w,h,slate,white,0);
   const X=t=>x+(rev?w-t:t);
   for(let n=7;n<w+h;n+=9)s+=path('M'+X(Math.max(0,n-h))+' '+(y+Math.min(h,n))+'L'+X(Math.min(w,n))+' '+(y+Math.max(0,n-w)),mint,1.1);
   return s
  }
  if(q.caseKey==='view'){
   const [a,b]=d.rows[0].result.match(/\d+/g).map(Number),v=d.rows[1].result,scale=Math.min(83/a,130/b),x=48+b*scale,y=122-a*scale;
   return frame('높이 '+a+'와 수평 길이 '+b+'의 직각삼각형. 빗변의 길이는 '+v,155,head('두 변으로 빗변을 구한 뒤 축척 적용')+
    path('M48 '+y+'V122H'+x,sky,2)+path('M48 113h9v9',muted)+path('M48 '+y+'L'+x+' 122',gold,3)+
    text(25,(122+y)/2+5,a,sky)+text((x+48)/2,143,b,sky)+text(250,45,'실제 빗변',muted)+text(250,67,v,gold,15)+text(250,103,d.rows[2].value,muted)+text(250,126,d.key,mint,15))
  }
  if(q.caseKey==='cut'&&d.rows[0].label==='볼트'){
   return frame('두 판의 빗금은 서로 반대로 긋고, 길이 방향으로 자른 볼트에는 긋지 않아요.',165,head('조립도 · 서로 다른 판의 빗금 구분')+
    hatch(28,55,146,36)+hatch(28,91,146,36,true)+box(85,39,32,108,ink,white,0)+box(66,32,70,23,ink,white,0)+path('M101 25V157',sky,1,'12 3 2 3')+
    path('M117 47H201',gold)+text(257,51,'볼트는 비움',gold)+text(244,80,'윗판  /',mint)+text(244,117,'아랫판  \\',mint))
  }
  if(q.caseKey==='cut'||id===58&&j===35){
   return frame('중심선 왼쪽은 외형, 오른쪽은 단면. 축 구멍에는 빗금을 넣지 않습니다.',166,head('한쪽 단면도 · 구멍 안은 비워요')+
    box(15,45,76,86,slate,white,0)+box(91,45,38,86,ink,white,0)+hatch(129,45,38,86)+path('M91 27V151',gold,1.6,'13 3 2 3')+text(52,90,'외형',white)+
    path('M108 67H197',sky)+path('M146 106H197',mint)+text(251,71,'빈 구멍',sky)+text(251,110,'잘린 재료',mint)+text(160,158,id===58&&j===35?'반지름 12~20 mm만 빗금':'가운데 경계는 중심선',gold))
  }
  if(id===1&&j!==16){
   if(j===35)return frame('양의 오차를 빼서 8.016으로 옮긴 뒤 한계와 비교합니다.',139,head('표시값에서 양의 오차를 빼요')+box(31,66,216,18,green,mint,0)+path('M31 62v26M247 62v26',mint)+text(36,105,'7.982',mint)+text(247,105,'8.018',mint)+dot(259,75,5,gold)+dot(235,75,5,white)+arrow(259,51,235)+text(269,40,'표시 8.020',gold,12)+path('M235 75L176 49H167',white)+text(108,52,'실제 8.016')+text(156,130,'허용 범위 안 · 단위 mm',muted,12));
   return frame('키홈 양쪽 벽 사이가 폭입니다. 8은 기준 폭, Js는 공차 위치, 9는 등급입니다.',154,head('홈의 양쪽 벽 사이가 폭이에요')+
    path('M54 51A56 56 0 1 0 104 51',white,2)+path('M54 51V80H104V51',mint,3)+path('M79 31V148',muted,1,'9 3 2 3')+
    arrow(78,46,55,gold)+arrow(80,46,103,gold)+text(79,39,'8',gold)+text(223,55,'8  ·  기준 폭',gold)+text(223,85,'Js  ·  공차 위치',sky)+text(223,115,'9  ·  공차 등급',mint))
  }
  if(id===2){
   const n=j===35?4:3,r=48;
   let s=head('구멍 중심을 잇는 원을 똑같이 나눠요')+dot(77,90,59,slate,white)+dot(77,90,r,'none',sky);
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,x=77+r*Math.sin(a),y=90-r*Math.cos(a);
    s+=path('M77 90L'+x+' '+y,gold,1.4,'5 3')+dot(x,y,8,ink,mint)
   }
   return frame('등간격 구멍 '+n+'개, 이웃 중심각 '+360/n+'도',161,s+text(227,62,'360° ÷ '+n+' = '+360/n+'°',gold)+text(227,97,n===3?'세 구간이 같은 각':'지름 = 80 − 68')+text(227,122,n===3?'합하면 한 바퀴':'구멍 하나가 Ø12',mint))
  }
  if(id===5&&j===35)return bars('기준 길이 ÷ 출력 길이로 보정',[['기준',80,'80 mm','pass'],['출력',76,'76 mm','fix']]);
  if(id===30&&j===35)return pairs('같은 폭인 두 끝은 마지막에 나눠요',[['가운데 22칸','50 × 22 = 1100'],['양 끝의 합','1167 − 1100 = 67'],['한쪽 끝','67 ÷ 2 = 33.5','pass']]);
  if(id===32)return frame('A와 A가 같은 절단 위치를 표시하며 화살표가 보는 방향을 알려 줍니다.',148,head('절단선과 화살표의 역할 구별')+
   box(62,43,196,75,slate,sky,0)+dot(160,80,25,ink,mint)+path('M33 80H287',gold,2,'17 4 2 4')+path('M33 114V80l-5 7m5 -7 5 7M287 114V80l-5 7m5 -7 5 7',white,2.5)+text(33,68,'A')+text(287,68,'A')+text(160,139,'화살표가 가리키는 방향으로 봐요',muted));
  if([34,35].includes(id)&&!q.art&&j!==35)return pairs('표제란 · 물건 이름과 도면 번호 구별',[['품명','무엇을 그렸는지'],['도번','어느 도면인지'],['개정','몇 번째 수정본인지']]);
  if(id===37&&j===35)return bars('재검사 중인 2개는 따로 빼요',[['지시',12,'12개'],['인계',7,'9 − 2 = 7개'],['확정',10,'7 + 3 = 10개','pass'],['부족',2,'12 − 10 = 2개','fix']]);
  if(id===40&&j===35)return frame('파선은 0에서 12, 33에서 50까지만 남고 41에서 만나는 중심선은 폭을 빼지 않아요.',133,head('겹친 길이만 빼고 교차점은 그대로')+
   path('M20 67H87.2M204.8 67H300',mint,2,'8 4')+path('M87.2 67H204.8',gold,3)+path('M249.6 29V95',sky,1,'11 3 2 3')+[0,12,33,41,50].map(n=>text(20+5.6*n,55,n)).join('')+text(146,91,'외형선 21',gold)+text(158,119,'남은 파선 12 + 17 = 29',mint));
  if(id===44)return frame('보이는 암나사의 작은 원 전체는 굵은 선, 큰 원 약 4분의 3은 가는 선.',155,head('암나사를 끝에서 볼 때')+dot(75,90,33,'none',mint).replace('1.6','4')+path('M10 90H140M75 27V150',muted,1,'10 3 2 3')+path('M75 37A53 53 0 1 0 128 90',sky,1.4)+text(222,71,'작은 원 · 굵은 선',mint)+text(222,105,'큰 원 · 가는 선',sky)+text(222,130,'약 3/4바퀴',muted));
  if(id===42&&j===35||id===49&&j===35){
   const first=id===42;
   return frame('지름을 반으로 나누면 반지름입니다.',158,head('반지름은 중심부터 한쪽 끝까지만')+dot(76,88,53,slate,sky)+dot(76,88,first?35:26.5,ink,mint)+dot(76,88,3,gold)+arrow(76,88,129,gold)+text(224,56,first?'바깥 R12 고정':'원도 R5',gold)+text(224,86,first?'벽 두께 3 → 4':'Ø5의 반은 2.5')+text(224,116,first?'새 지름 8 × 2':'2.5만큼 부족',mint))
  }
  if(id===46&&j===35||id===47&&j===35){
   const single=id===46;
   return pairs('외접할 때마다 회전 방향이 바뀌어요',single?[['구동 20잇 ↻','900 rpm'],['종동 60잇 ↺','900 ÷ 3 = 300 rpm'],['10초간 회전','300 ÷ 6 = 50회','pass']]:[['18잇 ↻ → 36잇 ↺','600 ÷ 2 = 300 rpm'],['같은 축 12잇 ↺','300 rpm 유지'],['출력 48잇 ↻','300 ÷ 4 = 75 rpm','pass']])
  }
  if(id===55&&j===35)return frame('투상면에 수직인 선의 양 끝은 한 점에 겹쳐요.',149,head('물체 길이와 보이는 길이는 달라요')+path('M30 76H140',gold,3)+dot(30,76,4)+dot(140,76,4)+dot(236,76,4)+text(85,49,'면과 평행')+text(236,49,'면에 수직')+text(85,105,'50 mm',mint)+text(236,105,'한 점 · 0 mm',mint)+text(160,135,'실제 선은 두 경우 모두 50 mm',muted,12));
  if(id===66&&j===35)return frame('세 축에 같은 축척을 적용해 15, 10, 5를 더해요.',160,head('세 모서리 모두 절반으로')+path('M158 93V53M158 93l104 60M158 93l-69 40',sky,3)+dot(158,93,4)+text(158,42,'10 ÷ 2 = 5')+text(67,108,'20 ÷ 2 = 10',mint)+text(253,110,'30 ÷ 2 = 15',gold));
  if(id===78&&j===35)return pairs('단위를 μm로 맞춰 상한과 비교',[['설치면 1.8','1.6 초과','fix'],['바깥면 3.0','3.2 이하','pass']]);
 }


 // 수업 그림을 그대로 인용할 때에도 수업의 기본 도형과 글자 속성만 다시 조립한다.
 function sourceArt(q,d){
  const match=String(q.family||'').match(/<svg [^>]*viewBox="0 0 340 (\d+)"[^>]*><g [^>]*>(.+)<\/g><\/svg>/);
  if(!match)return;
  const height=+match[1],body=match[2],target=norm(d.key);
  let svg='',hit=0;
  for(const m of body.matchAll(/<(text|rect|path|circle) ([^<>]*?)(?:\/>|>([^<>]*)<\/text>)/g)){
   const [,kind,attrs,label]=m;
   let a='';
   for(const [,name,val]of attrs.matchAll(/([\w-]+)="([^"]+)"/g)){
    if(!/^(x|y|width|height|rx|cx|cy|r|d|transform|stroke|stroke-width|stroke-dasharray|fill|font-size|text-anchor)$/.test(name)||!/^[#\w ,().+-]+$/.test(val))continue;
    a+=' '+name+'="'+val+'"'
   }
   if(kind==='text'){
    if(!label)continue;
    if(norm(label)===target){a=a.replace(/fill="[^"]*"/,'fill="#99390b"');hit++}
    svg+='<text'+a+'>'+esc(label.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&'))+'</text>'
   }else svg+='<'+kind+a+'/>'
  }
  const h=Math.ceil(height*.9),top=29+h,answer=wrap(d.key,257);
  return frame(d.rows[0].value+' · '+d.key,top+answer.length*17+24,head(hit?'그림 속 갈색 글자와 조건을 대조해요':'문제의 그림에서 근거를 다시 짚어요')+box(5,26,310,h+4,'#f2f8fe')+
   '<g transform="translate(7 28) scale(.9)" font-weight="700" stroke-linejoin="round">'+svg+'</g>'+
   path('M21 '+top+' v16h16m-5 -5 5 5 -5 5',gold,2)+lines(175,top+10+answer.length*8.5,answer,mint))
 }
 function clarify(q,c,d){
  const {id,j}=c;
  if(id===38&&j<3)return pairs('1대2 · 도면 한 칸이 실제 두 칸',[['도면을 두 배 복사','1대1로 돌아옴'],['도면 36 mm','실제 36 × 2 = 72 mm','pass']]);
  if(id===42&&j!==35)return frame('지름은 같은 반지름 두 개를 합친 길이입니다.',160,head('원 전체를 가로지르면 지름 Ø')+dot(73,89,51,slate,sky)+path('M22 89H124',white,2)+arrow(73,89,124,gold)+dot(73,89,3,white)+text(73,78,'R',gold)+text(73,113,'Ø = 2 × R')+text(224,73,'R6과 Ø12는 같음',mint)+text(224,103,'Ø8은 R4와 같음',gold));
  if(id===65&&j===0||id===65&&j===2){
   const w=j===0?37:25;
   return frame('중심선을 기준으로 양쪽 폭이 같습니다.',123,head('한쪽 폭을 두 번 더하면 전체 폭')+box(18,37,142,46,slate,sky,0)+box(160,37,142,46,green,mint,0)+path('M160 26V97',gold,1,'8 4 2 4')+text(88,65,w+' mm')+text(232,65,w+' mm')+text(160,114,j===0?'37 + 37 = 74 mm':'양쪽이 2 mm씩 늘어 모두 4 mm 증가',gold,12))
  }
  if(id===70&&j!==35){
   const a=j===16?40:j===2?36:64;
   return bars('같은 물체의 깊이를 그리는 두 방법',[['전체',a,'카발리에 '+a],['절반',a/2,'캐비닛 '+a/2,'pass']])
  }
  if(id===78&&j<3){
   const [x,v]=[[3.2,3.2],[1.6,2],[1.6,1.2]][j];
   return bars('작거나 같으면 통과 · 단위 μm',[['상한',x,x+' μm'],['측정',v,v+' μm',v>x?'fix':'pass']])
  }
  if(id===83&&j===16)return pairs('늘어난 길이와 처음 길이 구별',[['파단 후 − 처음','62 − 50 = 12 mm'],['증가량 ÷ 처음','12 ÷ 50 = 0.24'],['백분율','0.24 × 100 = 24%','pass']]);
  if(id===98&&j<3)return pairs('무엇을 재는지부터 구분해요',[['흡수 에너지','J · 줄'],['시험 온도','℃ · 섭씨 도'],['노치 깊이','mm · 밀리미터']].map(([a,b],i)=>[a,b,i===j?'pass':'']));
  if(id===142&&j<3){
   const a=['A','B','C'];let s=head('끊긴 곳과 영향을 받는 범위를 비교')+box(103,66,114,30,slate,j===1?gold:muted)+text(160,86,'중앙 스위치',j===1?gold:white)+text(160,44,'상위망',j===2?gold:sky)+path('M160 49V66',j===2?gold:sky,2);
   a.forEach((v,i)=>{const x=50+i*110,color=j===0&&i===0?gold:mint;s+=path('M160 96V113H'+x+'V132',color)+dot(x,143,13,slate,color)+text(x,147,v,color)});
   return frame('별형 연결에서 분기, 중앙, 상위망을 나누어 봅니다.',163,s)
  }
  if(id===171&&j<3)return pairs('속도는 유량을 단면적으로 나눈 값',[['유량만 2배','2 ÷ 1 = 2배'],['면적만 4배','1 ÷ 4 = 0.25배'],['둘 다 2배','2 ÷ 2 = 1배']].map(([a,b],i)=>[a,b,i===j?'pass':'']));
  if(id===196&&j<3)return pairs('대기압 0.10 MPa를 기준으로 환산',[['절대압 → 계기압','0.70 − 0.10 = 0.60'],['계기압 → 절대압','0.20 + 0.10 = 0.30'],['대기와 같을 때','0 + 0.10 = 0.10']].map(([a,b],i)=>[a,b,i===j?'pass':'']));
  if(id===261&&j!==35){
   const steps={0:[['곱셈 먼저','4 × 5 = 20'],['덧셈','2 + 20 = 22']],1:[['괄호 먼저','2 + 4 = 6'],['곱셈','6 × 5 = 30']],2:[['곱셈 먼저','4 × 4 = 16'],['덧셈','2 + 16 = 18'],['18 > 20','거짓 · FALSE']],16:[['곱셈 먼저','3 × 4 = 12'],['비교 직전','2 + 12 = 14']]}[j];
   return pairs('수식에서 먼저 계산할 부분 찾기',steps.map(([a,b],i)=>[a,b,i===steps.length-1?'pass':'']))
  }
  if(id===307&&j!==35){
   const v=[.8,1.4,2][j]??1.3,x=20+v*100;
   return frame('0.8 V 이하는 0, 2.0 V 이상은 1. 중간은 논리값을 보장할 수 없습니다.',126,head('두 경계 사이에서는 확정할 수 없어요')+box(20,62,80,25,green,'none',0)+box(100,62,120,25,amber,'none',0)+box(220,62,80,25,green,'none',0)+text(58,79,'0',mint)+text(160,79,'미정',gold)+text(261,79,'1',mint)+text(100,110,'0.8 V')+text(220,110,'2.0 V')+text(x,41,v+' V',sky)+path('M'+x+' 46v15l-5 -6m5 6 5 -6',sky,2))
  }
 }
 function concept(q,c,d){
  const rows=d.rows,first=rows[0];
  const compare=rows.find(r=>r.label==='구별하기');
  if(compare){
   const ask=first.result.replace(/\?$/,'');
   compare.label='비교 조건';
   rows.splice(rows.indexOf(compare),0,row('이번 조건',ask,d.key,'pass'));
   return pairs('이번 조건과 비교 조건을 따로 읽어요',[[ask,d.key,'pass','이번'],[compare.value,compare.result.replace(/에 해당$/,''),'','비교']],145)
  }
  const proof=rows.find(r=>r.label==='근거')||rows.find(r=>r.label==='생각 순서');
  const clue=proof?proof.value:first.label==='주어진 것'?first.value:c.record[2];
  const middle=proof?proof.result:rows.at(-1).value;
  const pieces=[['단서',clue],['대조',middle],['판단',d.key]];
  let y=6,s='';
  for(const [k,[a,b]]of pieces.entries()){
   const data=wrap(b,236),h=17*data.length+13,col=[sky,gold,mint][k];
   s+=box(60,y,253,h,k===2?green:slate,col)+lines(186,y+h/2,data,col)+dot(28,y+h/2,18,ink,col)+text(28,y+h/2+4,a,col,12);
   if(k)s+=path('M28 '+(y-10)+'V'+(y+h/2-19)+'m-4 -5l4 5 4 -5',muted);
   y+=h+10
  }
  return frame(pieces.map(a=>a.join(' ')).join('. '),y-4,s)
 }
 function add(q,c,d,original){
  if(!d||d.picture)return d;
  let pic;
  if(original){
   switch(q.caseKey){
    case 'scan':pic=timing(q,d);break;
    case 'gate':pic=logic(q,d);break;
    case 'pulse':case 'flip':case 'latch':pic=memory(q,c,d);break;
    case 'air':pic=cylinder(q,d);break;
    case 'cut':case 'view':pic=drawing(q,c,d);break;
    default:pic=records(q,c,d)
   }
  }else if([0,1,2,16,35].includes(c.j)){
   if(c.id===15&&c.j===35)pic=memory(q,c,d);
   else pic=(c.id>=6&&c.id<=28?automation(c,d):drawing(q,c,d))||clarify(q,c,d)||sourceArt(q,d)||vocabulary(c,d)||concept(q,c,d)
  }else pic=vocabulary(c,d)||records(q,c,d);
  if(pic)d.picture=pic;
  if(q.caseKey==='gate'&&d.title==='두 회로를 구별하는 입력'&&d.rows.length<4)d.help+=' 보기에서 같은 입력은 한 번만 비교합니다.';
  if(c.j===24&&!c.numeric)d.help+=' 왼쪽 빈칸은 오른쪽에 적힌 말에서 출발해 거꾸로 찾으세요.';
  if(original&&[26,29,35,46,47].includes(c.j)&&c.rows.length>=3&&d.rows.length===c.rows.length&&d.rows.every(l=>l.label.endsWith('행'))){
   const first=c.rows.find(r=>!same(c.get(r[1]),r[2]))||c.rows[0];
   const example=first[0]+'행의 조건 ‘'+first[1]+'’';
   d.rows.unshift(row('기준 찾기',example,'수업 기준은 ‘'+c.get(first[1])+'’입니다.'));
  }
  if(c.j===45)d.conclusion='첫 교환이 끝나면 고친 행은 그대로 두세요. 남은 두 행을 맞바꾸고 왼쪽 조건과 다시 짝지어 보세요.';
  return d
 }
 return {add}
})();
