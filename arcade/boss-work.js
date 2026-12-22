'use strict';
// 모든 실습은 교육용 신호 모형이다. 실제 장치로 출력하거나 네트워크에 접속하지 않는다.
const bwNames={...dlKinds,...stNames,wire:'입력 배선 복구',steps:'스텝 제어 복원',audit:'안전 점검표 대조',plc:'PLC 래더 디버깅',air:'복동 실린더 조립',timer:'타이머·계수기 복구',gate:'논리 회로 설계',line:'도면 선 복원',path:'좌표 경로 편집',desk:'작업 기록 인계',tune:'가상 실습대'};
function bwPlan(e,version=2){
 if(version>=2){const special=dlPlan(e)||stPlan(e);if(special)return special}
 const k=e.scope,t=e.name,u=e.u;
 if(k==='automation'){
  if(u===42)return ['wire','plc','air'];
  if(u===8)return ['line'];
  if(u===17)return ['timer','plc'];
  if(u===23)return ['wire','plc'];
  if(u===29)return ['plc','wire'];
  if(u===37)return ['air','plc'];
  if([9,10,13,14,32].includes(u))return ['wire'];
  if([11,12,15,30,38].includes(u))return ['plc'];
  if([16,34].includes(u))return ['timer'];
  if(u===33)return ['air'];
  if([22,28].includes(u))return ['wire'];
  if([21,27].includes(u))return ['audit'];
  if([35,36,40,41].includes(u))return ['steps'];
  if([0,1,2,7,18,24,39].includes(u))return ['line'];
  if(u===5)return ['path'];
 }
 if(/작업안전|안전관리|🧯 안전|산업안전|안전 점검/.test(t)&&!k.startsWith('ncs-'))return ['audit'];
 if(/스텝 제어|순차 제어|공정순서|순차 동작/.test(t))return ['steps'];
 if(k==='cert-factory'&&/PLC/.test(t))return ['plc'];
 if(k==='cert-cool'&&/타이머/.test(t))return ['timer'];
 if(k==='sequence'||k==='cert-auto')return [/타이머/.test(t)?'timer':/접점|기기|배선/.test(t)?'wire':/논리/.test(t)?'gate':'plc'];
 if(k==='fluid-power'||k==='cert-fluid'){
  if(/기계|기호|투상|단면|요소|체결|전동|축 ·|유압|압력|유량/.test(t))return ['tune'];
  return [/시퀀스|전자/.test(t)?'plc':/센서|전기/.test(t)?'wire':'air']
 }
 if(k==='smart-factory'&&/제어|통신|인터페이스|공정 정지/.test(t))return [/정지|제어/.test(t)?'plc':'wire'];
 if(k==='digital-logic'||/진리표|논리 게이트/.test(t))return ['gate'];
 if(['drafting','projection','drawing-symbols','cad','cert-draw','cert-design'].includes(k)&&/선의|선 읽|선읽|단면|기계제도|선과|선 복|기본선|중심선/.test(t))return ['line'];
 if(['cad','cnc','cert-cnc','cert-draw','cert-mill','drones','geometry'].includes(k)&&/좌표|경로|이동|위치|비행/.test(t))return ['path'];
 if(k==='drafting'&&[0,5].includes(u))return ['line'];
 if(k.startsWith('ncs-'))return ['desk'];
 return ['tune']
}
function bwRequired(e,version=2){
 if(version>=2&&({drafting:[4,14,28],projection:[11,45],cad:[5]})[e.scope]?.includes(e.u+1))return true;
 return !!factorySite(e)?.boss||e.scope==='automation'&&[9,12,33].includes(e.u)
}
function bwMachine(e){
 const k=e.scope,t=e.name;
 if(k==='automation')return ({3:'cert-draw',4:'drawing-symbols',6:'machine-elements',19:'machining',20:'assembly',25:'machining',26:'assembly'})[e.u]||k;
 if(/끼워맞춤|공차/.test(t)&&!k.startsWith('ncs-'))return 'drawing-symbols';
 if(k==='drawing-symbols'){
  if(/용접/.test(t))return 'welding';
  if(/열처리/.test(t))return 'heat-treatment';
  if(/재료/.test(t))return 'materials'
 }
 if(k==='fluid-power'&&/기계요소|전동|기어/.test(t))return 'machine-elements';
 if(k==='fluid-power'&&/제도|투상|단면/.test(t))return 'projection';
 if(k==='cert-heat'&&/인장/.test(t))return 'materials';
 if(k==='cert-renewable'&&/직류/.test(t))return 'electrical';
 return k
}
function bwTitle(e,kind){
 return kind==='tune'&&hasMachine(bwMachine(e))?machineName(bwMachine(e)):kind==='desk'?bwJobs[e.scope]?.[0]||bwNames.desk:bwNames[kind]
}
function bwInfo(e){
 const req=bwRequired(e),names=bwPlan(e).map(x=>esc(bwTitle(e,x))).join(' → ');
 return `<div class="bwInfo"><b>${req?factorySite(e)?.boss?'보스 실습':'수업 실습':'선택 실습'}</b>${names}${req?'':'<small>첫 문제 위에서 열 수 있어요.</small>'}</div>`
}
function validBench(b){
 const vector=(a,max,n)=>Array.isArray(a)&&a.length<=n&&a.every(v=>v===-1||natural(v,max));
 return b==null||b&&[1,2].includes(b.v)&&Array.isArray(b.plan)&&b.plan.length>0&&b.plan.length<=3&&b.plan.every(v=>typeof v==='string'&&Object.hasOwn(bwNames,v))&&natural(b.at,b.plan.length-1)&&natural(b.status,3)&&(Object.hasOwn(dlKinds,b.plan[b.at])?vector(b.a,99999999,24):vector(b.a,24,9))&&natural(b.tests,9999)&&natural(b.errors,9999)&&natural(b.misses,9999)&&natural(b.help,9999)&&natural(b.verdict,3)&&typeof b.required==='boolean'
}
function bwInit(pack,r){
 const e=pack.e,required=bwRequired(e);
 r.bench={v:2,plan:bwPlan(e),at:0,status:required?1:0,required,a:[],tests:0,errors:0,misses:0,help:0,verdict:0};
 bwReset(pack,r)
}
function bwPuzzle(pack,r){
 const b=r.bench,kind=b.plan[b.at];
 const make=(i,pins=null)=>{
  const seed=intSeed([r.seed,r.sid,i,b.plan[i],r.tier].join('/'));
  return bwMake(b.plan[i],pack.e,r.tier,seed,rnd(seed),pins)
 };
 const pins=kind==='plc'&&b.plan.includes('wire')?make(b.plan.indexOf('wire')).plan.slice(0,3).map(x=>x[2]):null;
 return make(b.at,pins)
}
function bwCompatible(pack,r){
 const b=r.bench;
 if(b==null)return true;
 if(!validBench(b)||b.plan.join('/')!==bwPlan(pack.e,b.v).join('/')||b.required!==bwRequired(pack.e,b.v))return false;
 if(b.status===0&&b.required||b.status===3&&b.at!==b.plan.length-1)return false;
 if(b.status===1||b.status===2){
  if(r.i||r.answer!==-1)return false;
  const p=bwPuzzle(pack,r);
  if(p.studio)return dlValid(p,b.a)&&(b.status!==2||dlCheck(p,b.a).ok);
  if(b.a.length!==p.start.length)return false;
  if(p.left){
   const linked=b.a.filter(v=>v!==-1);
   if(linked.some(v=>v>=p.right.length)||new Set(linked).size!==linked.length)return false
  }else if(!b.a.every((v,i)=>v===-1&&p.start[i]===-1||natural(v,p.fields[i][1].length-1)))return false;
  if(b.status===2&&!bwCheck(p,b.a).ok)return false
 }
 return true
}
function bwReset(pack,r){
 const b=r.bench;
 so.dl=null;b.a=bwPuzzle(pack,r).start.slice();b.verdict=0;
 so.bwSel=null
}
const bwPlus=b=>b?.status===3?(b.help?1:3):0;
function bwRecord(b,e){
 if(!b||b.status!==3)return '';
 return b.plan.map(k=>bwTitle(e,k)).join(' → ')+' · '+(b.help?'도움 사용 '+b.help+'회':'직접 해결')+' · 시험 '+b.tests+'회 · 수정 전 실패 '+b.errors+'회'
}
function bwRecap(r,e){
 const b=r.bench;
 return b?.status===3?'<div class="bwRecap"><b>✓ 실습 통과 · 성장 보상에 포함　+'+bwPlus(b)+' XP</b><small>'+esc(bwRecord(b,e))+'</small></div>':''
}
const bwButton=(key,i,label,cls='',off=false)=>soloButton('i-bw-'+key,i,label,cls,off);
function bwPrompt(pack,r){
 const b=r.bench;
 if(!b||b.status||r.i||r.answer!==-1)return '';
 return '<div class="bwOffer"><span>선택 실습 · '+esc(bwTitle(pack.e,b.plan[0]))+'</span>'+bwButton('open',0,'실습 먼저 하기 ›')+'</div>'
}
function bwCheck(p,a){
 if(p.studio)return dlCheck(p,a);
 const misses=p.goal.map((key,i)=>key===a[i]?null:i).filter(i=>i!==null);
 const observed=p.test&&bwOutputs(p,a);
 const same=p.test&&bwOutputs(p,p.goal).every((v,i)=>v===observed[i]);
 return {ok:!misses.length||!!same,misses}
}
function bwSwap(a,i,v){
 const prev=a[i],other=a.indexOf(v);
 if(other!==-1&&other!==i)a[other]=prev;
 a[i]=v
}
function bwHelp(p,a){
 if(p.studio){so.dl=null;return dlHint(p,a)}
 const check=bwCheck(p,a),i=check.misses[0];if(check.ok||i==null)return false;
 if(p.left)bwSwap(a,i,p.goal[i]);else a[i]=p.goal[i];
 return true
}
function bwAct(pack,r,cmd,n){
 const b=r.bench;if(!b||r.prize||r.i!==0||r.answer!==-1||!natural(n,cmd==='i-bw-drag'?6262:100))return;
 const p=bwPuzzle(pack,r),a=b.a,op=cmd.slice(5);
 let redraw=true,top=false;
 if(op==='open'&&b.status===0){b.status=1;top=true}
 else if(op==='continue'&&b.status===2){
  if(b.at+1<b.plan.length){b.at++;b.misses=0;b.status=1;bwReset(pack,r)}
  else{
   b.status=3;
   r.charge=Math.min(9,r.charge+(b.help?1:2));
   r.focus=Math.min(4,r.focus+1)
  }
  top=true
 }else if(b.status!==1)return;
 else if(op==='back'&&!b.required){b.status=0;so.bwSel=null;top=true}
 else if(op==='from'&&p.left&&n<a.length){
  so.bwSel=so.bwSel===n?null:n;redraw=false
 }else if(op==='to'&&p.left&&n<p.right.length&&natural(so.bwSel,a.length-1)){
  bwSwap(a,so.bwSel,n);so.bwSel=null;b.verdict=0
 }else if(op==='cut'&&p.left&&n<a.length){
  a[n]=-1;so.bwSel=null;b.verdict=0
 }else if(op==='set'&&p.fields){
  const j=Math.floor(n/10),k=n%10;
  if(!p.fields[j]||!natural(k,p.fields[j][1].length-1))return;
  a[j]=k;b.verdict=0
 }else if(op==='pair'&&p.s?.scene==='data'&&n<16){
  a[0]=Math.floor(n/4);a[1]=n%4;b.verdict=0
 }else if((op==='edit'||op==='next')&&p.fields&&n<a.length){
  a[n]=(a[n]+1)%p.fields[n][1].length;b.verdict=0
 }else if(op==='prev'&&p.fields&&n<a.length){
  const len=p.fields[n][1].length;a[n]=a[n]<0?len-1:(a[n]-1+len)%len;b.verdict=0
 }else if(op==='reset'){bwReset(pack,r)}
 else if(p.studio&&dlAction(p,b,op,n)){}
 else if(op==='hint'&&b.misses>=2&&bwHelp(p,a)){
  b.help=Math.min(9999,b.help+1);b.verdict=2;so.bwSel=null
 }else if(op==='test'&&b.verdict!==1){
  const ok=bwCheck(p,a).ok;
  b.tests=Math.min(9999,b.tests+1);b.verdict=ok?3:1;so.bwSel=null;
  if(ok){b.status=2;ring(true);top=true}
  else{b.errors=Math.min(9999,b.errors+1);b.misses=Math.min(9999,b.misses+1);ring(false)}
 }else return;
 if(redraw)save(so.k);
 const el=$('#bwBoard');
 if(!top&&el){el.outerHTML=bwView(pack,r);const same=$('[data-solo="'+cmd+'"][data-i="'+n+'"]');same?.focus?.({preventScroll:true});if(p.kind==='size'&&so.dl?.to!=null&&op!=='test')$('#dlNum')?.focus?.({preventScroll:true})}
 else paintSolo();
 if(top)scrollTo(0,0);
 if(op==='test'||op==='hint')$('.bwActions')?.scrollIntoView?.({block:'nearest'})
}
