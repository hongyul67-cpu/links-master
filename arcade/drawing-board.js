'use strict';
const dlPens=['외형선','숨은선','중심선'],dlDirs=['위쪽','아래쪽','왼쪽','오른쪽'];
const dlAt=i=>dlXY(i).map(t=>22+t*44);
function dlSVG(code,ink){
 const [i,j,k,value]=dlParts(code),[x,y]=dlAt(i),[u,v]=dlAt(j);
 if(!value)return `<path d="M${x} ${y}L${u} ${v}" stroke="${ink}" stroke-width="${[4.5,2.5,2][k]}" stroke-dasharray="${['none','11 6','31 5 4 5'][k]}"/>`;
 const hor=k<2,sign=k%2?1:-1;
 const [a,b,c,d]=hor?[x,y,u,v]:[y,x,v,u];
 const at=sign<0?Math.min(b,d)-35:Math.max(b,d)+35;
 const rotate=hor?'':'transform="matrix(0 1 1 0 0 0)"';
 const mid=(a+c)/2;
 return `<g stroke="${ink}" stroke-width="1.7"><g ${rotate}><path d="M${a} ${b+sign*6}V${at+sign*6}M${c} ${d+sign*6}V${at+sign*6}M${a} ${at}H${c}"/><path fill="${ink}" d="M${a} ${at}l10 -3v6Z M${c} ${at}l-10 -3v6Z"/></g><g transform="${hor?'translate('+mid+' '+(at-6)+')':'translate('+(at-6)+' '+mid+') rotate(-90)'}">${bwText(0,0,String(value),ink,17)}</g></g>`
}
function dlIso(p){
 const xy=(x,y,z)=>[95+x*24+z*18,134+x*8-y*23-z*11];
 const panel=(color,...points)=>'<polygon points="'+points.map(t=>xy(...t).join(',')).join(' ')+'" fill="'+color+'" stroke="#c4e8ff" stroke-linejoin="round"/>';
 const w=p.w,h=p.h,m=p.lip,g=h-p.rise,z=p.depth;
 const side=(x,a,b)=>panel('#215683',[x,a,0],[x,b,0],[x,b,z],[x,a,z]);
 const top=(x,u,y)=>panel('#68b3ce',[x,y,0],[u,y,0],[u,y,z],[x,y,z]);
 return bwSvg(`<g transform="translate(0 19)">${top(0,m,h)}${side(m,g,h)}${top(m,w,g)}${side(w,0,g)}
 ${panel('#30759e',[0,0,0],[w,0,0],[w,g,0],[m,g,0],[m,h,0],[0,h,0])}
 <path d="M90 177l30 -19 -12 1m12 -1 -6 10" stroke="#ffc762" stroke-width="3"/>${bwText(67,192,'정면','#ffcf7f',16)}</g>
 ${bwText(333,28,'가로 '+w+' · 깊이 '+z,'#ade8ff',16)}
 ${bwText(322,51,'높이 4칸','#ade8ff',16)}
 ${bwText(48,78,'윗턱 '+m,'#ffdb97',16)}
 ${bwText(334,198,'낮은 턱 높이 '+g,'#ffdb97',16)}`,'0 0 396 224')
}
function dlRefs(p){
 const inset=(j,x,y)=>{
  const lines=[p.front,p.top,p.right][j],title=['정면도','평면도','우측면도'][j],on=p.target===j;
  const draw=lines.map(code=>{
   const [i,k]=dlParts(code),[a,b]=dlXY(i),[u,v]=dlXY(k);
   return 'M'+((a-1)*17)+' '+((b-1)*17)+'L'+((u-1)*17)+' '+((v-1)*17)
  }).join('');
  return `<g transform="translate(${x} ${y})">${on?'<rect width="110" height="68" rx="5" stroke="#ffce77" stroke-dasharray="6 5"/>'+bwText(55,42,'?','#ffce77',26):'<path d="'+draw+'" stroke="#99e1fd" stroke-width="3"/>'}${bwText(51,90,title,on?'#ffd579':'#dbeaff',16)}</g>`
 };
 return bwSvg(inset(1,57,6)+inset(0,57,119)+inset(2,231,119)+bwText(289,40,'제3각법','#88e3cd',18)+bwText(289,66,'? 면을 그려요','#e7f9ff',15),'0 0 396 218')
}
function dlGuide(p){
 if(p.kind==='view')return dlIso(p)+dlRefs(p);
 if(p.kind==='ink')return bwSvg(`<g transform="translate(120 111)"><circle r="78" stroke="#deefff" stroke-width="4"/><circle r="39" stroke="#deefff" stroke-width="4"/><path d="M-95 0H95 M0 -95V95" stroke-dasharray="31 5 4 5" stroke="#7cded3"/></g>
 ${bwText(300,64,'우측면도','#90ecd2',19)}${bwText(300,99,'바깥지름 4칸','#d2e4fa',17)}${bwText(300,129,'구멍 지름 2칸','#d2e4fa',17)}${bwText(300,167,'중심 높이 2칸','#d2e4fa',17)}`,'0 0 396 222')+'<p class="dlKey">부시의 길이 방향이 정면도의 가로축입니다. 구멍은 양쪽으로 뚫려 있습니다.</p>';
 if(p.kind==='size')return '<div class="dlIso">'+dlIso(p)+'</div><div class="dlSpec">'+p.req.map(([name,,,,,dir])=>'<span>'+name+' <b>'+dlDirs[dir]+'</b></span>').join('')+'</div>';
 if(p.cell)return '<div class="dlLegend"><b>절단면 판독</b><span>▨　절단된 재료</span><span>□　관통 구멍</span><small>각 사각 칸을 눌러 해칭을 넣거나 지워 보세요.</small></div>';
 return '<div class="dlLegend"><b>경유점 지시표 · '+p.meas+'</b>'+p.coords.map(([x,y],j)=>'<span>'+'ABCDE'[j]+'　X '+x+'　 Y '+y+(j===0?'　출발':'')+'</span>').join('')+'</div>'
}
function dlSheet(p,b,state,ok){
 const a=b.a,{extra}=dlCheck(p,a),ink=v=>b.verdict===1&&extra.includes(v)?'#ff807a':'#74fcd8';
 const pins=[],labels='ABCDEFGHI';
 const control=(i,pick,title)=>{
  const [x,y]=dlAt(i),selected=state.from===i||state.to===i;
  return `<button type="button" class="dlPoint ${pick?'tile':''} ${selected?'picked':''}" style="left:${(x+(pick?22:0))*100/396}%;top:${(y+(pick?22:0))*100/308}%" aria-label="${title}" data-solo="i-bw-dot" data-i="${i}" aria-pressed="${pick?a.includes(i):selected}" ${ok?'disabled':''}></button>`
 };
 let plot=p.fixed.map(v=>dlSVG(v,'#deebfb')).join('');
 if(p.cell){
  const end=66+p.w*44,lip=66+p.stepEnd*44;
  plot+=`<defs><pattern id="dlStripes" patternUnits="userSpaceOnUse" width="12" height="12"><path d="M-2 2L2 -2M0 12L12 0M10 14L14 10" stroke="#71f5cc" stroke-width="2"/></pattern></defs>
  <path d="M66 66H${end}V110H${p.d?lip:66}${p.d?'v44H66':''}ZM66 198H${end}V242H66Z" stroke="#eef5ff" stroke-width="3"/>
  <path d="M${end+27} 175H${end-19}l10 -5m-10 5 10 5" stroke="#73cfff" stroke-width="2.5"/>`;
  for(const key of a){
   const [x,y]=dlAt(key);plot+='<rect x="'+x+'" y="'+y+'" width="44" height="44" fill="url(#dlStripes)" stroke="'+ink(key)+'" stroke-width="'+(extra.includes(key)&&b.verdict===1?4:0)+'"/>'
  }
  for(let y=1;y<=4;y++)for(let x=1;x<=p.w;x++)pins.push(control(dlPt(x,y),true,'절단 칸 '+x+'열 '+y+'행'))
 }else{
  if(p.route){
   const path=[p.nodes[0],...a];
   plot+='<path d="M198 272V13M12 242H378" stroke="#aac3da" stroke-width="2"/>'+bwText(210,259,'O')+bwText(370,232,'+X')+bwText(217,20,'+Y');
   path.forEach((n,j)=>{
    const [x,y]=dlAt(n);
    if(j)plot+=dlSVG(dlStroke(path[j-1],n),ink(n));
    plot+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="#ffd074"/>'+bwText(x-11,y-10,labels[j],'#ffda94',15)
   })
  }else plot+=a.map(v=>dlSVG(v,ink(v))).join('');
  for(let i=0;i<63;i++){
   const [x,y]=dlXY(i);
   if(p.kind!=='size'||p.front.some(v=>dlParts(v).slice(0,2).includes(i)))pins.push(control(i,false,'점 '+labels[x]+(y+1)))
  }
  if(p.kind==='view')plot+='<circle cx="66" cy="66" r="10" stroke="#ffce75" stroke-width="2"/>';
  if(state.from!=null){
   const [x,y]=dlAt(state.from),[u,v]=dlAt(state.to??state.from);
   plot+=' <path id="dlGuide" d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#ffce72" stroke-dasharray="6 4" stroke-width="3"/>'
  }
 }
 const numbers=p.cell?'':ramp(9).map(x=>bwText(22+x*44,12,labels[x],'#8cb2cf',12)).join('')+ramp(7).map(y=>bwText(8,27+y*44,y+1,'#8cb2cf',12)).join('');
 return `<div class="dlPaper" data-kind="${p.kind}"><svg aria-hidden="true" viewBox="0 0 396 308" fill="none">
 <defs><pattern id="dlGrid" width="44" height="44" x="22" y="22" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" stroke="#386184" stroke-width="1.4"/></pattern></defs>
 <rect width="396" height="308" fill="url(#dlGrid)"/>${numbers}${plot}</svg>${pins.join('')}</div>`
}
function dlBoard(p,b,ok){
 const s=so.dl??={pen:0},names=p.kind==='size'?dlDirs:p.kind==='ink'?dlPens:null;
 const tag=i=>'ABCDEFGHI'[i%9]+(Math.floor(i/9)+1);
 const tools=names&&!ok?'<div class="dlTools">'+names.map((name,i)=>bwButton('pen',i,(s.pen===i?'✓ ':'')+name,s.pen===i?'selected':'')).join('')+'</div>':'';
 const entry=p.kind==='size'&&!ok?'<form class="dlDim"><label>실제 치수 <input id="dlNum" type="text" aria-label="실제 치수" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="mm" value="'+(s.num||'')+'"> mm</label>'+bwButton('put',0,'치수 배치','',s.to==null)+'</form>':'';
 const pos=s.from==null?'':tag(s.from)+' → '+(s.to==null?'끝점 선택':tag(s.to));
 const hint=p.cell?'해칭 '+b.a.length+'칸':p.route?'경유점 '+(b.a.length+1)+' / '+p.nodes.length:((p.kind==='size'?'기입 ':'작도 ')+b.a.length+' / '+p.goal.length);
 return `<div class="dlWorkbench"><div class="dlDesk"><div class="dlTitle"><b>${p.label||({size:'정면도 · 치수 기입',ink:'정면도 · 선 복원',section:'종단면도'}[p.kind]||p.name)}</b><span>${hint}</span></div>${tools}${dlSheet(p,b,s,ok)}${entry}
 ${ok?'':'<div class="dlStatus"><span role="status">'+esc(s.msg||pos||'청록색은 내가 그린 부분입니다.')+'</span>'+bwButton('undo',0,'↶ 되돌리기','',!b.a.length&&s.from==null)+'</div>'}</div>
 <aside class="dlSource">${dlGuide(p)}<p class="bwTip">${esc(p.tip)}</p></aside></div>`
}
function dlAction(p,b,op,n){
 const s=so.dl??={pen:0},a=b.a;
 if(!['dot','pen','undo','put','drag'].includes(op))return false;
 s.msg='';
 if(p.kind==='size')s.num=String($('#dlNum')?.value||'').replace(/\D/g,'').slice(0,3);
 function add(line){
  const [x,y]=dlParts(line),index=a.findIndex(v=>v%10000===line%10000);
  if(x===y){s.msg='다른 끝점을 고르세요.';return}
  if(index!==-1){
   if(a[index]===line)a.splice(index,1);
   else{a.splice(index,1);a.push(line)}
  }else if(p.kind!=='size'&&p.fixed.some(v=>v%10000===line%10000))s.msg='이미 주어진 선입니다.';
  else if(a.length>=12)s.msg='먼저 불필요한 선을 지워 주세요.';
  else a.push(line);
  s.from=s.to=null;s.num='';b.verdict=0
 }
 if(op==='pen'){
  if(n<=(p.kind==='ink'?2:p.kind==='size'?3:0))s.pen=n
 }else if(op==='undo'){
  if(s.from!=null)s.from=s.to=null;else{a.pop();b.verdict=0}
 }else if(op==='put'){
  if(p.kind!=='size'||s.to==null||s.from==null)return false;
  const [x,y]=dlXY(s.from),[u,v]=dlXY(s.to);
  if(!Number(s.num))s.msg='치수를 양의 정수로 입력하세요.';
  else if(s.pen<2?y!==v:x!==u)s.msg='치수 방향과 평행한 두 점을 선택하세요.';
  else add(dlStroke(s.from,s.to,s.pen,Number(s.num)))
 }else{
  if(op==='drag'){
   if(!natural(n,6262)||p.cell||p.route)return false;
   s.from=Math.floor(n/100);s.to=null;n%=100
  }
  if(!natural(n,62))return false;
  if(p.cell){
   if(!dlValid(p,[n]))return false;
   if(a.includes(n))a.splice(a.indexOf(n),1);else a.push(n);b.verdict=0
  }else if(p.route){
   const prev=a.at(-1)??p.nodes[0],[x,y]=dlXY(prev),[u,v]=dlXY(n);
   if(a.length>=p.goal.length)s.msg='경유점을 수정하려면 되돌리기를 누르세요.';
   else if(prev===n||x!==u&&y!==v)s.msg='한 축만 이동하세요.';
   else{a.push(n);b.verdict=0}
  }else if(s.from==null||s.to!=null){s.from=n;s.to=null}
  else if(s.from===n)s.from=null;
  else if(p.kind==='size')s.to=n;
  else add(dlStroke(s.from,n,s.pen))
 }
 return true
}
function dlFault(p,a){
 const {missing,extra}=dlCheck(p,a);
 if(p.route)return '경유점 '+'ABCDE'[p.goal.findIndex((v,i)=>a[i]!==v)+1]+'의 좌표를 다시 확인하세요.';
 if(p.cell)return extra.length?'재료가 없는 부분에도 해칭이 있습니다. 빨간 테두리 칸을 확인하세요.':'잘린 재료 중 해칭이 빠진 칸이 있습니다.';
 if(!extra.length)return '아직 '+missing.length+(p.kind==='size'?'곳의 치수가 비었습니다.':'개의 선이 부족합니다.');
 const pair=missing.find(v=>v%10000===extra[0]%10000);
 if(p.kind==='size')return !pair?'치수 보조선이 시작되는 모서리를 확인하세요.':pair%100000!==extra[0]%100000?'치수를 외곽의 어느 쪽에 둘지 다시 보세요.':'축척에 맞춰 실제 길이를 다시 계산하세요.';
 return pair?'끝점은 맞습니다. 빨간 선의 선종을 확인하세요.':'빨간 선의 위치와 길이를 다시 보세요. 같은 두 점을 다시 이으면 지워집니다.'
}
// 터치·마우스는 가장 가까운 격자점에 스냅한다. 클릭과 키보드 조작도 같은 경로로 채점한다.
let dlDrag=null;
document.addEventListener('pointerdown',ev=>{
 const btn=ev.target.closest?.('.dlPoint'),paper=btn?.closest('.dlPaper');
 if(!paper||btn.disabled||ev.button!==0||['section','trace','flight'].includes(paper.dataset.kind))return;
 const from=Number(btn.dataset.i),rect=paper.getBoundingClientRect();
 dlDrag={paper,from,to:from,rect,id:ev.pointerId,btn,x:ev.clientX,y:ev.clientY};
 btn.setPointerCapture?.(ev.pointerId)
});
document.addEventListener('pointermove',ev=>{
 const z=dlDrag;if(!z||z.id!==ev.pointerId||!z.paper.isConnected)return;
 const {left,top,width,height}=z.rect;
 const x=Math.round((ev.clientX-left)*9/width-.5),y=Math.round((ev.clientY-top)*7/height-.5);
 const key=dlPt(x,y);
 if(x<0||x>8||y<0||y>6||!z.paper.querySelector('[data-i="'+key+'"]'))return;
 z.to=key;
 const svg=z.paper.querySelector('svg');
 let g=svg.querySelector('.dlDrag');
 if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','path');g.setAttribute('class','dlDrag');svg.append(g)}
 g.setAttribute('d','M'+dlAt(z.from).join(' ')+'L'+dlAt(z.to).join(' '))
});
document.addEventListener('pointercancel',()=>{dlDrag?.paper.querySelector('.dlDrag')?.remove();dlDrag=null});
document.addEventListener('pointerup',ev=>{
 const z=dlDrag;if(!z||ev.pointerId!==z.id)return;
 dlDrag=null;z.paper.querySelector('.dlDrag')?.remove();
 if(z.to===z.from||!z.paper.isConnected||so.hash!==location.hash)return;
 ev.preventDefault();islandAct('i-bw-drag',z.from*100+z.to)
});
document.addEventListener('submit',ev=>{
 if(!ev.target.matches?.('.dlDim'))return;
 ev.preventDefault();islandAct('i-bw-put',0)
});
