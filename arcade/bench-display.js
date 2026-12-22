'use strict';
const bwInks=['#6af1cd','#ffb055','#a69cff','#70cfff','#ff81b2'];
const bwSvg=(drawing,size='0 0 440 164')=>`<svg class="bwDiagram" viewBox="${size}" aria-hidden="true" fill="none" stroke="#90acc6" stroke-width="2">${drawing}</svg>`;
const bwText=(x,y,t,color='#d7eeff',z=13)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" stroke="none" font-size="${z}" font-weight="700">${esc(t)}</text>`;
function bwHarness(p,b){
 const n=p.left.length,a=b.a,sel=so.bwSel;
 const col=i=>bwInks[i]||'#6d85a0',flag=i=>b.verdict===1&&a[i]!==p.goal[i];
 const line=a.map((v,i)=>v<0?'':`<path class="bwCable" stroke="${col(i)}" d="M0 ${i*60+30}C66 ${i*60+30} 34 ${v*60+30} 100 ${v*60+30}"/>`).join('');
 const pin=(title,i,to)=>{
  const s=to?a.indexOf(i):i,hot=natural(sel,n-1)&&s===sel;
  return `<button type="button" data-solo="i-bw-${to?'to':'from'}" data-i="${i}" class="bwPin ${hot?'active':''} ${!to&&flag(i)?'bwRed':''}" style="--ink:${col(s)}" ${!to?'aria-pressed="'+hot+'"':!natural(sel,n-1)?'disabled':''}><i>${s>=0?s+1:'·'}</i><span>${esc(title)}</span>${!to&&flag(i)?'<b>!</b>':''}</button>`
 };
 return `<div class="bwHarness ${p.kind==='desk'?'bwAssignments':''}">
 <div>${p.left.map((t,i)=>pin(t,i,false)).join('')}</div>
 <svg viewBox="0 0 100 ${n*60}" preserveAspectRatio="none" aria-hidden="true">${line}</svg>
 <div>${p.right.map((t,i)=>pin(t,i,true)).join('')}</div></div>
 <div class="bwState"><span role="status">${natural(sel,n-1)?esc(p.left[sel])+' → 오른쪽을 선택하세요':a.filter(i=>i>=0).length+' / '+n+' 연결 · 왼쪽부터 선택'}</span>${natural(sel,n-1)&&a[sel]>=0?bwButton('cut',sel,'선 빼기'):''}</div>`
}
function bwLights(p,b){
 const pick=so.bwSel,active=natural(pick,p.left.length-1),out=active?b.a[pick]:-1;
 return '<div class="bwLights"><b>입력 모니터</b>'+p.right.slice().sort().map(v=>'<span class="'+(p.right[out]===v?'lit':'')+'">'+v+'</span>').join('')+'</div><small>'+(active?p.left[pick]+' 작동 → '+(out===-1?'미접속':p.right[out]+' 감지'):'왼쪽을 누르면 연결된 입력에 불이 켜집니다.')+'</small>'
}
function bwPorts(p,b){
 const [supply,front,rod]=[0,1,2].map(id=>Number(p.right[b.a[p.ids.indexOf(id)]]?.[0]||0));
 const feed=supply===1,ready=!!(feed&&front&&rod);
 return {feed,front,rod,ready,right:ready&&front===p.a&&rod===p.d}
}
function bwAir(p,b){
 const {feed,front,rod,ready,right}=bwPorts(p,b);
 const flow=ready?(right?'전진 → 복귀':'복귀 → 전진'):feed?'작업구 확인':'공급 대기';
 return bwSvg(`<defs><pattern id="bwGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#14385b"/></pattern></defs>
 <path d="M0 0H440V174H0Z" fill="url(#bwGrid)" stroke="none"/>
 <path d="M66 86V106H161V121M293 86V106H238V121" stroke="#50738c" stroke-width="5"/>
 <path d="M66 86V106H161V121M293 86V106H238V121" class="${ready?'bwFlow':''}" stroke="${ready?'#72ffdd':'#58728a'}"/>
 <rect x="43" y="32" width="272" height="57" rx="7" fill="#153851" stroke-width="4"/>
 <rect x="50" y="38" width="258" height="45" rx="5" fill="${ready?'#146163':'#12334e'}" />
 <g class="${ready?right?'bwRod':'bwRod bwReverse':''}"><rect x="80" y="55" width="248" height="12" rx="2" fill="#99b9d1"/><rect x="71" y="37" width="16" height="48" rx="3" fill="#f6d385"/></g>
 ${bwText(92,22,'뒤쪽 · '+(front||'–'))}${bwText(273,22,'로드 쪽 · '+(rod||'–'))}
 <rect x="115" y="119" width="165" height="33" rx="5" fill="#193d60"/>${bwText(196,140,'5/2 밸브 · 3, 5 배기')}
 <path d="M42 135H114" class="${feed?'bwFlow':''}" stroke="${feed?'#79ffca':'#687f95'}" stroke-width="4"/>
 ${bwText(53,123,'공급 1')}${bwText(360,135,flow,ready&&right?'#80ffcf':'#ffc67b',14)}`)
}
function bwLadder(p,b){
 const a=b.a,[start,stop,material]=p.labels;
 const contact=(x,y,v,label)=>`<g transform="translate(${x} ${y})"><rect x="-15" y="-14" width="30" height="28" fill="#081a2d" stroke="none"/><path d="M-15 0H-9M9 0H15M-9 -14V14M9 -14V14${v?'M-14 15L14 -15':''}" stroke="${v?'#ffbc72':'#7affd8'}" stroke-width="3"/>${bwText(0,-20,label)}</g>`;
 return bwSvg(`<path stroke-width="4" d="M16 15V146M422 15V146"/><path d="M16 52H350M392 52H422"/><path d="M37 52V119H141V52" stroke="${a[3]?'#79ebd1':'#627587'}" stroke-dasharray="${a[3]?'none':'4 7'}"/>
 ${contact(89,52,a[0],start)+contact(196,52,a[1],stop)+contact(291,52,a[2],material)}
 ${a[3]?contact(89,119,0,'Y0'):'<rect x="71" y="112" width="36" height="15" fill="#0a1825" stroke="none"/>'+bwText(89,109,'끊김','#ff9480')}
 <path d="M361 36Q338 52 361 68M381 36Q404 52 381 68" stroke="#ffd272" stroke-width="3"/>${bwText(371,30,'Y0')}${bwText(272,115,'Y0 · 운전 출력', '#a9bdda',15)}`)
}
function bwTrace(p,b){
 const real=bwOutputs(p,b.a),req=bwOutputs(p,p.goal);
 const line=(name,vals,c)=>'<div><b>'+name+'</b>'+vals.map((v,i)=>'<span class="'+(c&&req[i]!==v?'different':'')+'">'+v+'</span>').join('')+'</div>';
 const chart=p.kind==='plc'?bwLadder(p,b):'';
 const header=p.kind==='plc'?p.labels:p.kind==='gate'?['입력 A','입력 B']:['유지(초)','부품 수'];
 return chart+'<div class="bwTrace" style="--nc:'+req.length+'">'+line(p.kind==='plc'?'스캔 순서':'시험 번호',req.map((_,i)=>i+1))+header.map((label,i)=>line(label,p.test.map(row=>p.kind==='timer'&&i===0?(row[i]/10).toFixed(1):row[i]))).join('')+line('요구 출력',req)+line('모형 출력',real,true)+'</div>'
}
function bwPrint(p,a){
 const points=[[63,49],[63,90],[63,112],[63,21]];
 return bwSvg(`<path d="M84 11V59M356 11V59" stroke-width="1"/>
 ${p.goal.map((role,i)=>{
  const line=['M84 48H356V152H84Z','M84 91H356M84 133H356','M74 112H366','M84 21H356'][role],v=a[i];
  return '<path d="'+line+'" stroke="'+bwInks[i]+'" stroke-width="'+[4,1.7,1.7,1.6][v]+'" stroke-dasharray="'+['none','11 6','36 5 4 5','none'][v]+'"/>'+bwText(...points[role],'ABCD'[i],bwInks[i],16)
 }).join('')}<path d="M84 21l12 -4v8ZM356 21l-12 -4v8Z" fill="#cce4f7" stroke="none"/><path fill="#0b2036" stroke="none" d="M199 7H241V34H199Z"/>${bwText(220,25,'120')}`)
}
function bwPath(p,a){
 const loc=([x,y])=>[215+26*x,96-26*y],goal=bwCoordinates(p.goal),actual=bwCoordinates(a);
 return bwSvg(`<path d="${ramp(7).map(i=>'M137 '+(18+i*26)+'h156M'+(137+i*26)+' 18v156').join('')}" stroke="#264a63" stroke-width="1"/>
 <path d="M124 96H306M215 5V185" stroke="#5e8ba0"/>
 ${bwText(325,99,'+X')}${bwText(235,14,'+Y')}${bwText(204,109,'O')}
 <polyline points="215,96 ${actual.map(v=>loc(v).join(',')).join(' ')}" stroke="#56ffcf" stroke-width="4"/>
 ${goal.map((v,i)=>{const [x,y]=loc(v);return '<circle cx="'+x+'" cy="'+y+'" r="10" fill="#192e42" stroke="#ffcf69"/>'+bwText(x,y+4,'ABC'[i],'#ffcf69')+bwText(58,54+i*28,'ABC'[i]+' ('+v.join(', ')+')','#ffd77e')+bwText(383,54+i*28,'ABC'[i]+' ('+actual[i].join(', ')+')','#67fddb')}).join('')}
 ${bwText(58,26,'목표')+bwText(383,26,'이동 결과')}`,'0 0 440 190')
}
function bwFigure(p,b){
 if(p.kind==='wire'||p.kind==='air')return (p.kind==='air'?bwAir(p,b):bwLights(p,b))+'<div class="bwMap">'+p.plan.map(([name,desc,pin])=>'<div><b>'+name+'</b><span>'+desc+'</span><strong>'+pin+'</strong></div>').join('')+'</div>';
 if(p.kind==='steps'){
  let stopped=false;
  return '<div class="bwSteps">'+p.order.map((op,i)=>{
   const wrong=p.goal[i]!==b.a[i],state=stopped?'대기':wrong?'정지':'완료',v=p.fields[i][1][b.a[i]];
   stopped=stopped||wrong;
   return '<div><b>'+(i+1)+' · '+op+'</b><span>감시 '+v+'</span><strong>'+state+'</strong></div>'
  }).join('')+'</div>'
 }
 if(p.test)return bwTrace(p,b);
 if(p.kind==='path')return bwPath(p,b.a);
 if(p.kind==='line')return bwPrint(p,b.a);
 if(p.kind==='tune'){
  const s=p.s,v=s.cells[b.a[0]*4+b.a[1]].val;
  return '<div class="bwWorkbench">'+machineDraw(s,b.a,'h2',p.q.plan).split('</svg>')[0]+'</svg></div><div class="bwGauges">'+[s.a,s.b].map((x,i)=>'<div><small>'+esc(x)+'</small><strong>'+reading(v[i])+'</strong></div>').join('')+'</div><small>최종 수치는 소수 셋째 자리까지 반올림합니다.</small>'
 }
 return ''
}
function bwKnobs(p,b){
 return '<div class="bwKnobs">'+p.fields.map(([name,opts],i)=>{
  const pos=b.a[i],cur=pos<0?'설정 선택':opts[pos];
  return `<div class="${b.verdict===1&&p.goal[i]!==pos?'bwRed':''}"><b>${esc(name)}</b><div>${bwButton('prev',i,'<span aria-label="'+esc(name)+' 이전">−</span>')}${bwButton('edit',i,esc(cur),'bwValue')}${bwButton('next',i,'<span aria-label="'+esc(name)+' 다음">＋</span>')}</div></div>`
 }).join('')+'</div>'
}
function bwFault(p,b){
 if(p.studio)return dlFault(p,b.a);
 const {misses}=bwCheck(p,b.a);
 const i=misses[0];
 if(p.station)return p.fields[i][0]+'에서 기준과 다른 기록을 확인하세요.';
 if(p.kind==='wire'){
  const v=b.a[i];return p.left[i]+(v<0?' 신호가 도착하지 않았습니다.':' 신호가 '+p.right[v]+'에 들어왔습니다. 접속표와 대조하세요.')
 }
 if(p.kind==='air')return b.a.includes(-1)?'연결하지 않은 호스가 있습니다.':!bwPorts(p,b).feed?'공급원이 밸브의 공급구에 연결되지 않았습니다.':'피스톤이 반대로 움직입니다. 양쪽 작업구를 대조하세요.';
 if(p.test){
  const y=bwOutputs(p,b.a),target=bwOutputs(p,p.goal),n=y.findIndex((v,j)=>v!==target[j]);
  return (n+1)+'번째 '+(p.kind==='plc'?'스캔':'시험')+'에서 요구값은 '+target[n]+', 모형은 '+y[n]+'입니다. 그 전에 바뀐 조건을 추적하세요.'
 }
 if(p.kind==='steps')return (i+1)+'단계에서 '+p.order[i]+' 명령 뒤의 전환 신호를 확인하세요.';
 if(p.kind==='desk')return '“'+p.left[i]+'” 처리 칸을 다시 확인하세요.';
 if(p.kind==='tune')return '측정값이 요구 조건과 다릅니다. '+p.fields[i][0]+'의 설정부터 검토하세요.';
 return p.fields[i][0]+' 항목을 다시 확인하세요.'
}
function bwView(pack,r){
 const b=r.bench,p=bwPuzzle(pack,r),site=factorySite(pack.e),end=b.at===b.plan.length-1,ok=b.status===2;
 const verdict=ok?(p.kind==='desk'||p.kind==='memo'?'기록 검토 통과 · ':p.studio?'도면 검사 통과 · ':'동작 시험 통과 · ')+p.explain:b.verdict===1?'재점검 · '+bwFault(p,b):b.verdict===2?'한 곳을 함께 고쳤습니다. 다시 시험하세요.':'';
 const shown=ok?'<div class="bwPass">✓ '+(end?'방어막 해제':'다음 장치 준비')+'</div>':'';
 const intro=`<div class="bwStrip ${ok?'bwSuccess':''}">${fxBackdrop(site,'board')}<div>${fxEnemy(site)}<div><small>${esc(site.place)} · ${site.boss?'보스전':'현장 실습'}</small><b>${esc(site.enemy)}　${ok?'✓ 통과':'방어막 작동'}</b></div><span>${b.at+1} / ${b.plan.length}</span></div></div>`;
 const figure=p.station?stPanel(p,b,ok):bwFigure(p,b);
 const hint=b.misses>=2&&!ok?bwButton('hint',0,'한 곳 도움','',bwCheck(p,b.a).ok):'';
 const report=ok&&p.left?'<div class="bwReport">'+p.left.map((v,i)=>'<span>'+esc(v)+' → '+esc(p.right[b.a[i]])+'</span>').join('')+'</div>':'';
 const ctrl=p.studio||p.station?'':ok?report:p.left?bwHarness(p,b):stControls(p,b);
 return `<section id="bwBoard">${intro}<div class="bwArea">
 <div class="bwHead"><h2>${esc(p.name)}</h2><small>가상 실습 · 실제 장비 연결 없음</small></div><p>${esc(p.brief)}</p>
 ${p.studio?dlBoard(p,b,ok):''}<div class="bwSplit ${figure?'':'one'}">${figure?'<div class="bwDiagramBox">'+figure+'</div>':''}
 <div class="bwConsole">${p.studio?'':'<p class="bwTip">'+esc(p.tip)+'</p>'}${ctrl}${shown}
 ${verdict?'<div role="status" class="bwNotice '+(ok?'good':b.verdict===1?'fail':'')+'">'+esc(verdict)+'</div>':''}
 <div class="bwActions">${ok?bwButton('continue',0,end?'전투 시작 · 전력 +'+(b.help?1:2)+' ›':'다음 실습 · '+esc(bwTitle(pack.e,b.plan[b.at+1]))+' ›','prime'):
 bwButton('test',0,b.verdict===1?'수정 후 다시 시험':p.kind==='desk'||p.kind==='memo'?'기록 검토':p.studio?'도면 검사':'동작 시험','prime',b.verdict===1)+bwButton('reset',0,'다시 구성')+hint+(!b.required?bwButton('back',0,'문제로 돌아가기'):'')}</div>
 <small>${ok&&end?'게임 완주 시 실습 경험치 +'+(b.help?1:3):'누적 시험 '+b.tests+'회'+(ok?'':' · 이 단계 실패 '+b.misses+'회 (2회부터 도움)')} · 문제 점수와 별도</small></div></div></div></section>`
}
