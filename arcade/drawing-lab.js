'use strict';
// 손으로 완성하는 도면. 점 번호는 9열 격자의 행 우선 순서이며 선의 시작 방향은 채점과 무관하다.
const dlKinds={ink:'부시 선 그리기',view:'빠진 투상도 완성',size:'치수 직접 기입',section:'절단면 해칭',trace:'가공 경로 그리기',flight:'비행 경로 설계'};
const dlPt=(x,y)=>y*9+x,dlXY=n=>[n%9,Math.floor(n/9)];
function dlStroke(i,j,pen=0,value=0){
 return Math.min(i,j)*100+Math.max(i,j)+pen*10000+value*100000
}
const dlParts=code=>[Math.floor(code/100)%100,code%100,Math.floor(code/10000)%10,Math.floor(code/100000)];
const dlLine=(x,y,u,v,p=0,num=0)=>dlStroke(dlPt(x,y),dlPt(u,v),p,num);
const dlChain=points=>points.slice(1).map((v,i)=>dlStroke(points[i],v));
const dlOutline=(x,y,u,v)=>dlChain([dlPt(x,y),dlPt(u,y),dlPt(u,v),dlPt(x,v),dlPt(x,y)]);
function dlPlan(e){
 const k=e.scope,t=e.name,n=e.u+1;
 if(k==='drafting'&&n===33||k==='cad'&&n===24)return ['ink','view','size'];
 if(k==='drafting'&&n===30)return ['ink','size'];
 if(k==='projection'&&n===47)return ['view','section'];
 if(k==='projection'&&n>=22&&n<=33||['drafting','projection','cert-draw'].includes(k)&&/단면|절단|해칭/.test(t))return ['section'];
 if(k==='projection')return [n<=5||n===44?'ink':'view'];
 if(k==='drafting'||k==='cert-draw'||k==='cad'){
  if(/투상|각법|입체|3D|모델링|3차원|전개/.test(t)&&!/치수/.test(t))return ['view'];
  if(/치수|도면의 크기|척도|크기|출력|시트형식/.test(t))return ['size'];
  if(k==='cad'&&/좌표|편집|명령/.test(t)||k==='cert-draw'&&n===6)return ['trace'];
  return ['ink']
 }
 if(k==='automation'&&[1,2,3,4,6,8,9,19,25,40].includes(n))return [n===4||n===40?'size':n===6||n===8?'view':'ink'];
 if(k==='drawing-symbols'&&/치수 공차|기하 공차|지시 위치/.test(t))return ['size'];
 if(k==='cert-design'&&/약도/.test(t))return ['ink'];
 if(k==='cnc'||['cert-mill','cert-cnc','cert-lathe','geometry'].includes(k)&&/경로|이동|좌표/.test(t))return ['trace'];
 if(k==='drones'&&!/안전|법규/.test(t))return ['flight'];
 return null
}
function dlMake(kind,e,tier,rand){
 const d=Number(tier[1])-1,steps=d+1;
 // 외곽의 높이 4칸, 단차는 왼쪽에 있는 직육면체 두 개의 합이다.
 const w=5+rand(2),h=4,depth=3+rand(2),lip=2+rand(2),rise=1+rand(3),r=1+w,m=1+lip,y=1+rise;
 const front=dlChain([10,dlPt(m,1),dlPt(m,y),dlPt(r,y),dlPt(r,5),46,10]);
 const top=[...dlOutline(1,1,r,depth+1),dlLine(m,1,m,depth+1)];
 const right=[...dlOutline(1,1,1+depth,5),dlLine(1,y,1+depth,y)];
 const base={kind,studio:true,name:dlKinds[kind],w,h,depth,lip,rise,d,start:[],fixed:[],front,top,right};
 const tip='격자점 두 개를 차례로 누르거나 한 점에서 다른 점으로 끌어 그리세요. 모서리 한 변을 선 하나로 잇습니다.';
 if(kind==='ink'){
  const edges=dlOutline(1,1,r,5),hole=[dlLine(1,2,r,2,1),dlLine(1,4,r,4,1)],axis=dlLine(0,3,r+1,3,2);
  const all=[...edges,...hole,axis],goal=[hole[rand(2)],axis,edges[rand(4)]];
  if(d===2)goal.push(hole.find(v=>v!==goal[0]));
  if(d===0)goal.pop();
  return {...base,goal,fixed:all.filter(v=>!goal.includes(v)),
   brief:'구멍이 축 방향으로 관통한 부시입니다. 우측면도를 보고 정면도에 빠진 선 '+goal.length+'개를 그리세요. 길이는 '+w+'칸입니다.',
   tip:'선 종류를 고르고 두 점을 이으세요. 회전 중심선은 양 끝에서 한 칸씩 더 뻗습니다. 겹친 선은 한 번만 그립니다.',
   explain:'가려진 구멍의 위아래 경계는 가는 파선입니다. 회전 중심은 윤곽 밖까지 연장한 가는 1점 쇄선으로 그립니다.'}
 }
 if(kind==='view'){
  const target=d?rand(3):0,views=[front,top,right],label=['정면도','평면도','우측면도'][target],lines=views[target];
  const need=d===2?lines.length:d===1?3:2;
  const goal=toss(lines,rand).slice(0,need);
  return {...base,target,label,goal,fixed:lines.filter(v=>!goal.includes(v)),
   brief:'제3각법 · '+label+'를 완성하세요. '+(d===2?'왼쪽 위 기준점에서 오른쪽·아래쪽으로 그립니다. ':'')+'격자 한 칸이 입체 한 칸입니다.',
   tip:tip+' 앞에서 보면 가로와 높이, 위에서 보면 가로와 깊이, 오른쪽에서 보면 깊이와 높이가 보입니다.',
   explain:'높은 턱이 왼쪽에 있습니다. 오른쪽에서 보면 낮은 턱의 윗모서리가 좌우로 끝까지 이어집니다.'}
 }
 if(kind==='size'){
  const scale=[1,2,2+rand(2)*3][d],spacing=d===2?2:5,unit=scale*spacing;
  const specs=[
   ['전체 길이',1,5,r,5,1,w*unit],
   ['전체 높이',1,1,1,5,2,4*unit],
   ['윗턱 너비',1,1,m,1,0,lip*unit],
   ['오른쪽 높이',r,y,r,5,3,(5-y)*unit]];
  const tasks=toss(specs.slice(2),rand);
  const req=[specs[0],specs[1],...tasks].slice(0,steps+1);
  return {...base,scale,unit,spacing,req,fixed:front,goal:req.map(([,x1,y1,x2,y2,side,value])=>dlLine(x1,y1,x2,y2,side,value)),
   brief:'축척 1:'+scale+' · 도면 한 칸은 '+spacing+' mm입니다. 표시된 위치에 실제 가공 치수를 기입하세요.',
   tip:'치수를 넣을 방향과 모서리 두 점을 고른 뒤 실제 길이(mm)를 입력하고 배치하세요. 전체 길이는 아래쪽 양 끝을 사용합니다.',
   explain:'도면 간격에 축척의 분모를 곱해 실제 길이를 구합니다. 한 칸은 실제 '+unit+' mm이고 치수선은 부품 외곽에 둡니다.'}
 }
 if(kind==='section'){
  const left=2+rand(2),goal=[];
  for(let x=1;x<=w;x++)for(let y=1;y<=4;y++){
   if(y===1||y===4||x<=left&&y===2&&d>0)goal.push(dlPt(x,y))
  }
  return {...base,goal,stepEnd:left,cell:true,
   brief:'축을 따라 자른 단면입니다. 재료가 잘린 칸만 눌러 45° 해칭을 넣으세요. 내부의 빈 통로에는 선을 넣지 않습니다.',
   tip:'굵은 윤곽의 안쪽을 확인하세요. 밝게 표시된 통로 입구에서 이어지는 빈 공간을 남깁니다. 같은 칸을 다시 누르면 지워집니다.',
   explain:'절단면에서 실제 재료를 통과한 부분에만 해칭합니다. 빈 구멍에는 해칭을 그리지 않습니다.'}
 }
 const fly=kind==='flight',turn=rand(2)?2:6,via=turn===2?6:2,level=2+rand(2);
 const nodes=[dlPt(turn,5),dlPt(turn,level),dlPt(via,level),dlPt(via,1)];
 if(d===0)nodes.pop();if(d===2)nodes.push(dlPt(4,1));
 const unit=fly?10:5,meas=fly?'m':'mm';
 const coords=nodes.map(i=>{const [x,y]=dlXY(i);return [(x-4)*unit,(5-y)*unit]});
 return {...base,unit,meas,nodes,coords,route:true,goal:nodes.slice(1),
  brief:(fly?'모의 비행':'좌표 이동')+' · 한 칸 '+unit+' '+meas+'입니다. 원점 O를 기준으로 출발점 A부터 지정한 순서대로 경로를 그리세요.',
  tip:'도착할 점을 순서대로 누르세요. 오른쪽은 +X, 위는 +Y입니다. 이동 한 번에 한 축만 바뀝니다.',
  explain:'각 이동량은 도착점에서 직전 점의 좌표를 뺀 값입니다. 이동 거리는 각 구간의 길이를 더합니다.'}
}
function dlCheck(p,a){
 const missing=p.goal.filter((v,i)=>p.route?a[i]!==v:!a.includes(v));
 const extra=a.filter((v,i)=>p.route?p.goal[i]!==v:!p.goal.includes(v));
 return {ok:!missing.length&&!extra.length,missing,extra}
}
function dlHint(p,a){
 const {ok,missing,extra}=dlCheck(p,a);if(ok)return false;
 if(p.route){const i=p.goal.findIndex((v,i)=>a[i]!==v);a[i]=p.goal[i];return true}
 if(extra.length)a.splice(a.indexOf(extra[0]),1);
 if(missing.length)a.push(missing[0]);
 return true
}
function dlValid(p,a){
 if(!Array.isArray(a)||a.length>(p.route?p.goal.length:p.cell?24:12))return false;
 if(!p.route&&new Set(a).size!==a.length)return false;
 return a.every(v=>{
  if(p.route)return natural(v,62);
  if(p.cell){const [x,y]=dlXY(v);return natural(v,62)&&x>=1&&x<=p.w&&y>=1&&y<=4}
  if(!natural(v,99999999))return false;
  const [x,y,pen,size]=dlParts(v);
  return x<y&&y<=62&&(p.kind==='size'?pen<=3&&size>0:pen<3&&size===0)
 })
}
function dlFollow(p,rand,question){
 if(p.kind==='ink')return question('부시의 관통 구멍을 막아 속이 꽉 찬 원기둥으로 바꾸면 정면도에서 함께 사라지는 두 선은?',
  '바깥지름과 길이는 그대로입니다. 원기둥의 축 위치를 계속 표시합니다.',
  ['두 숨은선','위아래 외형선','양 끝의 외형선','중심선과 위쪽 외형선'],0,'내부 구멍의 경계가 사라집니다. 바깥 윤곽과 회전 중심은 유지됩니다.');
 if(p.kind==='view'){
  const v=rand(3),values=[p.w,p.depth,p.h],str=x=>x+'칸';
  return question(['평면도의 외곽 가로는?','우측면도의 외곽 가로는?','우측면도의 전체 높이는?'][v],
   '완성한 부품의 정면도는 가로 '+p.w+'칸, 높이 '+p.h+'칸입니다. 평면도의 세로는 '+p.depth+'칸입니다.',
   [values[v],values[v]+1,values[v]-1,values[v]+2].map(str),0,['가로는 정면도와 평면도에서 같습니다.','깊이는 평면도의 세로, 우측면도의 가로로 나타납니다.','높이는 정면도와 우측면도에서 같습니다.'][v])
 }
 if(p.kind==='size'){
  const v=(p.w-p.lip)*p.unit;
  return question('윗턱 오른쪽 끝에서 부품 오른쪽 끝까지 가로로 남은 실제 길이는?',
   '도면상 전체 길이 '+p.w*p.spacing+' mm, 윗턱 너비 '+p.lip*p.spacing+' mm, 축척 1:'+p.scale+'입니다.',
   [v,v+p.unit,v+2*p.unit,v+3*p.unit].map(t=>t+' mm'),0,'('+p.w*p.spacing+' − '+p.lip*p.spacing+') × '+p.scale+' = '+v+' mm입니다.')
 }
 if(p.cell){
  const n=p.goal.length;return question('해칭 영역의 실제 단면적은?', '복원한 단면의 전체 윤곽은 '+p.w+' × 4칸이고 빈 곳은 '+(4*p.w-n)+'칸입니다. 한 칸의 실제 크기는 5 mm × 5 mm입니다.',
   [n,n-1,n+2,n+1].map(t=>t*25+' mm²'),0,'잘린 재료 '+n+'칸에 한 칸의 넓이 25 mm²를 곱합니다.')
 }
 const distance=p.coords.slice(1).reduce((n,[x,y],j)=>n+Math.abs(x-p.coords[j][0])+Math.abs(y-p.coords[j][1]),0);
 return question('출발점 A에서 마지막 지점까지의 총 이동 거리는?',p.coords.map((v,j)=>'ABCDE'[j]+' ('+v.join(', ')+')').join(' → ')+' · 단위 '+p.meas,
   [distance,distance-p.unit,distance+p.unit,distance+2*p.unit].map(n=>n+' '+p.meas),0,'구간별 이동량의 절댓값을 더하면 '+distance+' '+p.meas+'입니다.')
}
function dlShortcuts(list,key){
 const indices={drafting:[4,14,33],projection:[11,24,45],cad:[2,5,24]}[key];if(!indices)return '';
 const links=indices.map(n=>{
  const e=list.find(x=>x.scope===key&&x.u===n-1);if(!e)return '';
  const plan=bwPlan(e),label=plan.length>1?'종합 도면 보스':n===45?'입체로 3면도 연습':bwTitle(e,plan[0]);
  return '<a href="'+fieldPath(key,e.sid)+'/select">'+esc(label)+' ›</a>'
 }).join('');
 return '<nav class="dlQuick"><strong>도면 실습</strong>'+links+'</nav>'
}

// 아카데미에서 사용하던 네 훈련과 시험을 원래 저장소 그대로 게임 안에서 연다.
const dlAcademyUnits=[['app4','양식·척도',4],['app3','선의 종류',5],['app1','치수 읽기',5],['app2','기계요소',4],['final','종합시험',30]];
function dlAcademy(){
 let data={};
 try{data=JSON.parse(localStorage.getItem('domyeon_master_v1'))||{}}catch{}
 const labels=dlAcademyUnits.map(([key,name,max])=>{
  const saved=data.modes?.[key.replace('app','a')],exam=key==='final';
  const count=Array.isArray(saved)?saved.slice(0,max).filter(Boolean).length:0;
  const best=Number.isInteger(data.finalBest)?Math.max(0,Math.min(max,data.finalBest)):0;
  const done=exam?data.finalPassed:count===max;
  const status=exam?(done?'✓ 합격 · ':'')+(best?'최고 '+best+'/30':'30문제 · 21개 합격'):done?'✓ 완료':count+' / '+max+'단계';
  return '<button type="button" data-workshop="'+key+'"><b>'+name+'</b><small>'+status+'</small></button>'
 }).join('');
 return '<section class="dlAcademy"><div><strong>부서 훈련 · 종합시험</strong><small>이 기기의 아카데미 기록 · 순서 없이 도전</small></div><div class="dlSeries">'+labels+'</div></section>'
}
document.addEventListener('click',function(event){
 const button=event.target.closest?.('button[data-workshop]');
 if(!button||document.getElementById('dlWorkshop'))return;
 const unit=dlAcademyUnits.find(([id])=>id===button.dataset.workshop);if(!unit)return;
 const target=new URL('/domyeon-master/',location.href);
 const params=new URLSearchParams(location.search);
 target.searchParams.set('academy',unit[0]);
 if(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec(?:\?|$)/.test(params.get('rc')||'')){
  for(const k of ['rc','sec','fixcls','cls','max','grade','dept'])if(params.has(k))target.searchParams.set(k,params.get(k));
 }
 if(params.get('fix')==='1')target.searchParams.set('fix','1');
 const popup=document.createElement('dialog');popup.id='dlWorkshop';popup.setAttribute('aria-label',unit[1]);
 const nav=document.createElement('div'),close=document.createElement('button'),title=document.createElement('b'),frame=document.createElement('iframe');
 close.type='button';close.textContent='게임으로 돌아가기';title.textContent=unit[1];
 frame.title='기초 제도 '+unit[1];frame.src=target.href;
 nav.append(title,close);popup.append(nav,frame);document.body.append(popup);
 const exit=()=>popup.close();
 const recv=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.action==='drawing-workshop-return')exit()};
 close.onclick=exit;
 popup.onclose=()=>{
  window.removeEventListener('message',recv);window.removeEventListener('hashchange',exit);popup.remove();
  const collection=document.querySelector('.dlAcademy');
  if(collection){collection.outerHTML=dlAcademy();document.querySelector('.dlAcademy [data-workshop="'+unit[0]+'"]')?.focus({preventScroll:true})}
  else button.focus({preventScroll:true})
 };
 window.addEventListener('message',recv);window.addEventListener('hashchange',exit);
 popup.showModal()
});
