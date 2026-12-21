'use strict';
// 기존 수업도구의 bank.enc를 그 자리에서 읽는다. 비밀번호와 원문은 저장소, 진도, 과제에 넣지 않는다.
const courseVaults={
 'career-ncs':['ncs-practice','NCS 교재 실전','ncs'],
 '3d-printing':['3dprinter-master','3D프린터 기출','round','exams.enc','past.html'],
 'fluid-power':['pneumatic-master','공유압 기출','round','past.enc','past.html'],
 'computer-skills-2':['comhwal2-cbt','컴활 2급 기출','com','past.enc'],
 industry:['gongeop-ilban-master','공업 일반 직업탐구','suneung','bundle.enc'],
 electrical:['electrician-written-exam','전기기능사 기출','exams'],
 automation:['automation-equipment-exam','자동화설비 기출','exams'],
 'digital-logic':['digital-logic-master','디지털 논리회로','lessons'],
 electronics:['electronic-circuit-master','전자회로','lessons'],
 semiconductor:['semicon-maintenance-master','반도체설비보전','bank'],
 gas:['gas-craftsman-cbt','가스기능사 필기','bank'],
 'smart-factory':['smart-factory-cbt','스마트공장 필기','bank'],
 airframe:['aircraft-airframe-master','항공기 기체정비','lessons'],
 'renewable-energy':['sinjaesaeng-master','신재생에너지','solar'],
 railway:['cheolgyoan-master','철도교통안전관리자','rail']
};
// 관련 과목은 자동화설비 원문 중 실제로 분류된 영역만 사용한다.
const autoFields=['전체','기계제도','기계가공·측정','기계요소·조립','전기·제어','PLC·자동화','작업안전'];
const linkedFields={
 drafting:[1],projection:[1],'drawing-symbols':[1],cad:[1],'cert-draw':[1],
 machining:[2],cnc:[2],'cert-lathe':[2],'cert-mill':[2],'cert-cnc':[2],
 assembly:[3],'machine-elements':[3],'cert-design':[3,1],sequence:[5,4],electromechanics:[4,5]
};
const bookTopics=new WeakMap();
const bookAllowed=k=>Object.hasOwn(linkedFields,k)?linkedFields[k]:null;
const vaultCourse=k=>bookAllowed(k)?'automation':({'cert-printer':'3d-printing','cert-fluid':'fluid-power','cert-com2':'computer-skills-2','cert-electric':'electrical','cert-auto':'automation','cert-semi':'semiconductor','cert-gas':'gas','cert-factory':'smart-factory','cert-renewable':'renewable-energy','cert-railway':'railway','cert-electronics':'electronics'})[k]||(examTracks[k]?.type==='ncs'?'career-ncs':k);
function vaultFor(k){
 const id=vaultCourse(k),v=Object.hasOwn(courseVaults,id)?courseVaults[id]:null;
 return v&&bookAllowed(k)?v.map((x,i)=>i===1?'자동화설비 기출 중 '+bookAllowed(k).map(n=>autoFields[n]).join(' / '):x):v
}
const schoolDate=()=>new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Seoul'}).format(new Date());
function checkBookDate(info,ncs,now=schoolDate()){
 for(const key of ['nbf','exp'])if(info[key]&&!/^\d{4}-\d\d-\d\d$/.test(info[key]))throw Error('FORMAT');
 if(info.nbf&&now<info.nbf)throw Error('EARLY');
 if(info.exp&&(ncs?now>info.exp:now>=info.exp))throw Error('LATE')
}
async function readSchoolBook(m,pass,ncs){
 const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),dec=new TextDecoder(),web=crypto.subtle;
 if(!web||typeof DecompressionStream==='undefined')throw Error('BROWSER');
 if(!m.kdf||!Array.isArray(m.keys)||!m.keys.length)throw Error('FORMAT');
 const owner=await web.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 const key=await web.deriveKey({name:'PBKDF2',hash:m.kdf.hash||'SHA-256',salt:b64(m.kdf.salt),iterations:m.kdf.iter},owner,{name:'AES-GCM',length:256},false,['decrypt']);
 let info;
 for(const row of m.keys){
  let data;
  try{data=await web.decrypt({name:'AES-GCM',iv:b64(row.iv)},key,b64(row.blob))}catch(e){if(e.name==='OperationError')continue;throw e}
  info=JSON.parse(dec.decode(data));break
 }
 if(!info?.ck)throw Error('CODE');
 checkBookDate(info,ncs);
 const ck=await web.importKey('raw',b64(info.ck),'AES-GCM',false,['decrypt']);
 const raw=b64(m.data);
 const buf=await web.decrypt({name:'AES-GCM',iv:m.iv?b64(m.iv):raw.slice(0,12)},ck,m.iv?raw:raw.slice(12));
 const body=m.gz===false||m.gz===0||ncs&&!m.gz?dec.decode(buf):await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 return {body,ck,exp:info.exp||'',nbf:info.nbf||''}
}
function courseText(t){
 return String(t??'').replace(/<sup>(.*?)<\/sup>/gi,'^($1)').replace(/<sub>(.*?)<\/sub>/gi,'_($1)').replace(/<br\s*\/?>/gi,'\n').replace(/<\/?(?:b|span|p|div|em|u|strong|sup|sub|small|i|mark|li|ol|ul)\b[^>]*>/gi,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').trim()
}
function adaptSchoolRows(kind,bank,area){
 const out=[],seen=new Set();
 function add(q,choices,answer,ex,source,figures=[]){
  if(!q||(q.img||q.fig||q.setfig)&&!figures.length||q.pic||q.image||q.qImg||q.choicesImg||q.multi||!q.q||!Number.isInteger(answer)||!Array.isArray(choices)||choices.length<3||choices.length>5||!choices[answer])return;
  if(choices.some(c=>typeof c!=='string'||!courseText(c))||new Set(choices.map(courseText)).size!==choices.length)return;
  if(figures.some(f=>typeof f!=='string'||!/^[-_a-zA-Z0-9가-힣. ()]+\.(?:png|jpe?g|webp)$/i.test(f)))return;
  const content=[q.q,q.cond,...choices].join(' ');
  if(/<img|<svg|<canvas|<table/i.test(content)||!figures.length&&/다음 그림|그림과 같|그림에서|다음 도면/.test(content))return;
  const table=q.table&&Array.isArray(q.table.head)&&Array.isArray(q.table.rows)&&q.table.rows.every(Array.isArray)?q.table:null;
  if(q.table&&!table)return;
  const data={prompt:courseText(q.q),choices:choices.map(courseText),answer,ex:courseText(ex)||'정답과 선택한 근거를 비교해 보세요.',cond:courseText(q.cond||''),table,fixed:true,source:courseText(source||'')};
  if(figures.length)data.figures=figures;
  if(kind==='exams'&&q.subject)bookTopics.set(data,autoFields.indexOf(q.subject));
  const id=JSON.stringify([data.prompt,data.cond,data.table,figures,[...data.choices].sort()]);
  if(!seen.has(id)){seen.add(id);out.push(data)}
 }
 if(kind==='ncs'){
  const node=bank[area];if(!node)return [];
  for(const g of [...Object.values(node.games||{}),node.cbt])for(const lv of ['hard','basic'])for(const q of g?.[lv]||[])add(q,q.opts,q.answer,q.why,q.src||g.name);
 }else if(kind==='exams'){
  for(const ex of bank.exams||[])for(const q of ex.questions||[]){
   const name=typeof q.img==='string'?q.img.replace(/[\\/]/g,'__'):'';
   add(q,q.choices,q.answer-1,q.explain,ex.title,name?[name]:[])
  }
 }else if(kind==='round'){
  for(const ex of bank.exams||[])for(const q of ex.questions||[]){
   if(q.tbl&&(!Array.isArray(q.tbl)||!q.tbl.every(Array.isArray)))continue;
   const table=q.tbl?.length?{head:q.tbl[0],rows:q.tbl.slice(1)}:null;
   add({...q,table,cond:q.box},q.c,q.a-1,q.e,ex.title,q.img?[q.img]:[])
  }
 }else if(kind==='com'){
  for(const ex of bank.rounds||[])for(const q of ex.qs||[])add(q,q.o,q.a,q.ex,ex.name)
 }else if(kind==='semiexam'){
  for(const ex of bank)for(const q of ex.q||[])add(q,q.o,q.a,q.e,ex.title,q.img?[q.img]:[])
 }else if(kind==='suneung'){
  for(const ex of bank.SUNEUNG||[])for(const q of ex.items||[]){
   const cond=[q.set,...(Array.isArray(q.box)?q.box:[q.box])].filter(Boolean).join('\n');
   add({...q,cond},q.o,q.a,q.e,(ex.title||'직업탐구')+(q.no?' · '+q.no+'번':''),[q.setfig,q.fig].filter(Boolean))
  }
 }else if(kind==='solar'){
  for(const ex of [...(bank.exam||[]),...(Array.isArray(bank)?bank:bank.bank||[])])for(const q of ex.qs||[ex])add(q,q.ch,q.a-1,q.ex,ex.title)
 }else{
  for(const q of bank.questions||bank.bank||bank){
   if(kind==='rail')add(q,q.c,q.a,q.why,q.ct);
   else if(kind==='lessons')add(q,q.ch,q.a,q.ex,q.topic);
   else add(q,q.o,q.a,q.e,q.u)
  }
 }
 return out
}
// NCS 자료는 기존 도구에서 실행하는 등록 스크립트다. 네트워크와 저장소에 접근할 수 없는 격리 문서에서 데이터만 돌려받는다.
function registerNCS(body){
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe'),pipe=new MessageChannel();
  frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
  const end=(v)=>{clearTimeout(timeout);pipe.port1.close();frame.remove();v?resolve(v):reject(Error('FORMAT'))};
  const timeout=setTimeout(()=>end(null),13000);
  pipe.port1.onmessage=e=>end(e.data);
  frame.onload=()=>frame.contentWindow.postMessage(body,'*',[pipe.port2]);
  frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; base-uri 'none'; form-action 'none'"><script>
   var AREAS={};for(const k of 'comm math problem resource self relation info tech org ethic'.split(' '))AREAS[k]={games:{order:[]},cbt:{basic:[],hard:[]}};
   addEventListener('message',e=>{if(e.source!==parent||!e.ports.length)return;try{(0,eval)(e.data);e.ports[0].postMessage(AREAS)}catch(_){e.ports[0].postMessage(null)}},{once:true})
   <\/script>`;
  document.body.appendChild(frame)
 })
}
let unlockedSchool=null,bookTimer=0;
function closeSchoolBook(){
 if(unlockedSchool?.pictures)for(const url of unlockedSchool.pictures.values())URL.revokeObjectURL(url);
 unlockedSchool=null;if(bookTimer){clearInterval(bookTimer);bookTimer=0}
 if(typeof so!=='undefined'&&so?.pack?.tier==='book'){so.pack=null;so.arc=null;so.machine=null}
}
function openBookRows(k){
 const u=unlockedSchool;
 if(!u||u.key!==vaultCourse(k))return null;
 try{checkBookDate(u,u.kind==='ncs')}catch{closeSchoolBook();return null}
 const rows=rowsForCourse(u.groups,k,u.kind);return rows?.length>=3?rows:null
}
function rowsForCourse(groups,k,kind){
 const rows=groups[kind==='ncs'?k:'base'],allowed=bookAllowed(k);
 if(!allowed||!rows)return rows;
 return rows.filter(q=>allowed.includes(bookTopics.get(q)))
}
function schoolGate(k){
 const v=vaultFor(k);
 if(!v)return '<p>이 과목은 연결된 원문 문제은행이 없어요.</p>';
 return `<section class="sCard bookGate"><b>🔒 ${v[1]} · 수업용 원문</b>
 <p>학생은 주간 코드를 입력하세요. 선생님은 개인 기기에서 학기 코드 또는 교사 코드를 사용할 수 있어요.</p>
 <form id="schoolUnlock" autocomplete="off"><label>수업 코드<input type="password" id="bookPass" autocomplete="off" maxlength="180" required placeholder="이 기기에서만 확인"></label><button class="prime" type="submit">원문 열기</button></form>
 <p id="bookMessage" role="status">다른 문제은행으로 이동하거나 새로고침하면 다시 입력하세요. 게임이나 과제 주소에 코드를 넣지 마세요.</p>
 ${tag('코드 없이 실전 게임',k+'/field')}${outLink('기존 자료 전체','/'+v[0]+'/'+(v[4]||(v[2]==='rail'?'past.html':'')))}</section>`
}
async function unlockSchool(event){
 const form=event.target;
 if(form.id!=='schoolUnlock')return;
 event.preventDefault();
 const field=form.querySelector('input'),button=form.querySelector('button'),status=$('#bookMessage');
 const k=so.k,v=vaultFor(k),pass=field.value.replace(/\s+/g,'');field.value='';
 if(!pass||!v||button.disabled)return;
 button.disabled=true;status.textContent='수업 코드와 사용 기간을 확인하고 있어요…';
 try{
  const res=await fetch('/'+v[0]+'/'+(v[3]||'bank.enc'),{cache:'no-store',credentials:'omit',redirect:'error'});
  if(!res.ok)throw Error('LOAD');
  const {body,exp,nbf,ck}=await readSchoolBook(await res.json(),pass,v[2]==='ncs');
  const bank=v[2]==='ncs'?await registerNCS(body):JSON.parse(body),groups={};
  if(v[2]==='ncs')for(const key of Object.keys(schoolNCS))groups[key]=adaptSchoolRows('ncs',bank,key.slice(4));
  else groups.base=adaptSchoolRows(v[2],bank);
  if(vaultCourse(k)==='semiconductor'){
   try{
    const z=await schoolPayload(v[0],'exams.enc',ck);
    const txt=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    groups.base=groups.base.concat(adaptSchoolRows('semiexam',JSON.parse(txt)))
   }catch{ /* 보조 회차 파일을 읽지 못해도 기존 단원 연습은 유지한다. */ }
  }
  if((rowsForCourse(groups,k,v[2])||[]).length<3)throw Error('EMPTY');
  if(!form.isConnected||so.k!==k||so.hash!==location.hash)return;
  closeSchoolBook();unlockedSchool={key:vaultCourse(k),kind:v[2],groups,nbf,exp,ck,pictures:new Map()};
  if(exp)bookTimer=setInterval(()=>{if(!openBookRows(k))route()},15000);
  paintSolo()
 }catch(err){
  status.textContent=({CODE:'수업 코드가 맞지 않아요. 입력을 확인하세요.',LATE:'기간이 지난 코드예요.',EARLY:'아직 사용 기간이 시작되지 않았어요.',EMPTY:'이 자료는 그림 또는 서술형이 필요해 기존 자료에서 열어 주세요.',BROWSER:'최신 브라우저에서 열어 주세요.',FORMAT:'기존 자료의 형식을 확인해 주세요.'})[err.message]||'문제은행을 불러오지 못했어요. 연결 상태를 확인해 주세요.';
  button.disabled=false;field.focus()
 }
}
document.addEventListener('submit',unlockSchool);
// Only a current, unlocked question may load an encrypted figure.
async function schoolPayload(repo,file,ck){
 const res=await fetch('/'+repo+'/'+file,{cache:'no-store',credentials:'omit',redirect:'error'});
 if(!res.ok)throw Error('LOAD');
 const raw=new Uint8Array(await res.arrayBuffer());
 return crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},ck,raw.slice(12))
}
function schoolFigures(q){
 if(!q.figures?.length)return '';
 const index=unlockedSchool?.groups?.base?.findIndex(x=>x.figures===q.figures);
 if(!(index>=0))return '';
 return '<div class="schoolFigures" data-drawing="'+index+'" role="status">문제 그림 준비 중…</div>'
}
async function hydrateSchoolPictures(){
 const book=unlockedSchool;
 if(!book?.ck)return;
 const repo=courseVaults[book.key][0];
 for(const host of document.querySelectorAll('[data-drawing]')){
  if(!host.isConnected||book!==unlockedSchool)return;
  const row=book.groups.base[+host.dataset.drawing];
  if(!row?.figures||host.dataset.busy)continue;
  host.dataset.busy='1';
  const buttons=host.closest('.rQuiz')?.querySelectorAll('.drillAnswers button')||[];
  for(const b of buttons)b.disabled=true;
  try{
   const images=[];
   for(const name of row.figures){
    if(!book.pictures.has(name)){
     const raw=new Uint8Array(await schoolPayload(repo,'enc/'+encodeURIComponent(name)+'.enc',book.ck));
     if(book!==unlockedSchool||!host.isConnected)return;
     checkBookDate(book,false);
     const mime=raw[0]===137&&raw[1]===80&&raw[2]===78&&raw[3]===71?'image/png':
      raw[0]===255&&raw[1]===216?'image/jpeg':
      String.fromCharCode(...raw.slice(0,4),...raw.slice(8,12))==='RIFFWEBP'?'image/webp':'';
     if(!mime)throw Error('FORMAT');
     book.pictures.set(name,URL.createObjectURL(new Blob([raw],{type:mime})))
    }
    const img=new Image();img.alt='문제 자료 '+(images.length+1);img.src=book.pictures.get(name);
    await img.decode();images.push(img)
   }
   if(book!==unlockedSchool||!host.isConnected)return;
   checkBookDate(book,false);host.replaceChildren(...images);
   for(const b of buttons)b.disabled=false
  }catch{
   if(!host.isConnected||book!==unlockedSchool)return;
   for(const name of row.figures)if(book.pictures.has(name)){URL.revokeObjectURL(book.pictures.get(name));book.pictures.delete(name)}
   const retry=document.createElement('button');retry.type='button';retry.textContent='그림 다시 열기';
   host.replaceChildren('그림을 읽지 못해 답안 선택을 잠시 멈췄어요. ',retry);
   retry.onclick=()=>{delete host.dataset.busy;host.textContent='문제 그림 준비 중…';hydrateSchoolPictures()}
  }
 }
}
document.addEventListener('click',event=>{if(event.target.closest('[data-book-close]')){closeSchoolBook();route()}});
