'use strict';
// 기존 수업도구의 bank.enc를 그 자리에서 읽는다. 비밀번호와 원문은 저장소, 진도, 과제에 넣지 않는다.
const courseVaults={
 'career-ncs':['ncs-practice','NCS 교재 실전','ncs'],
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
const vaultCourse=k=>({'cert-electric':'electrical','cert-auto':'automation','cert-semi':'semiconductor','cert-gas':'gas','cert-factory':'smart-factory','cert-renewable':'renewable-energy','cert-railway':'railway','cert-electronics':'electronics'})[k]||(examTracks[k]?.type==='ncs'?'career-ncs':k);
const vaultFor=k=>Object.hasOwn(courseVaults,vaultCourse(k))?courseVaults[vaultCourse(k)]:null;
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
 return {body,exp:info.exp||'',nbf:info.nbf||''}
}
function courseText(t){
 return String(t??'').replace(/<sup>(.*?)<\/sup>/gi,'^($1)').replace(/<sub>(.*?)<\/sub>/gi,'_($1)').replace(/<br\s*\/?>/gi,'\n').replace(/<\/?(?:b|span|p|div|em|u|strong|sup|sub|small|i|mark|li|ol|ul)\b[^>]*>/gi,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').trim()
}
function adaptSchoolRows(kind,bank,area){
 const out=[],seen=new Set();
 function add(q,choices,answer,ex,source){
  if(!q||q.img||q.fig||q.pic||q.image||q.qImg||q.choicesImg||q.multi||!q.q||!Number.isInteger(answer)||!Array.isArray(choices)||choices.length<3||choices.length>5||!choices[answer])return;
  if(choices.some(c=>typeof c!=='string'||!courseText(c))||new Set(choices.map(courseText)).size!==choices.length)return;
  if(/<img|<svg|<canvas|<table|다음 그림|그림과 같|그림에서|다음 도면/i.test([q.q,q.cond,...choices].join(' ')))return;
  const table=q.table&&Array.isArray(q.table.head)&&Array.isArray(q.table.rows)&&q.table.rows.every(Array.isArray)?q.table:null;
  if(q.table&&!table)return;
  const data={prompt:courseText(q.q),choices:choices.map(courseText),answer,ex:courseText(ex)||'정답과 선택한 근거를 비교해 보세요.',cond:courseText(q.cond||''),table,fixed:true,source:courseText(source||'')};
  const id=JSON.stringify([data.prompt,data.cond,data.table,[...data.choices].sort()]);
  if(!seen.has(id)){seen.add(id);out.push(data)}
 }
 if(kind==='ncs'){
  const node=bank[area];if(!node)return [];
  for(const g of [...Object.values(node.games||{}),node.cbt])for(const lv of ['hard','basic'])for(const q of g?.[lv]||[])add(q,q.opts,q.answer,q.why,q.src||g.name);
 }else if(kind==='exams'){
  for(const ex of bank.exams||[])for(const q of ex.questions||[])add(q,q.choices,q.answer-1,q.explain,ex.title)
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
 unlockedSchool=null;if(bookTimer){clearInterval(bookTimer);bookTimer=0}
 if(typeof so!=='undefined'&&so?.pack?.tier==='book'){so.pack=null;so.arc=null;so.machine=null}
}
function openBookRows(k){
 const u=unlockedSchool;
 if(!u||u.key!==vaultCourse(k))return null;
 try{checkBookDate(u,u.kind==='ncs')}catch{closeSchoolBook();return null}
 const rows=u.groups[u.kind==='ncs'?k:'base'];return rows?.length>=3?rows:null
}
function schoolGate(k){
 const v=vaultFor(k);
 if(!v)return '<p>이 과목은 연결된 원문 문제은행이 없어요.</p>';
 return `<section class="sCard bookGate"><b>🔒 ${v[1]} · 수업용 원문</b>
 <p>학생은 주간 코드를 입력하세요. 선생님은 개인 기기에서 학기 코드 또는 교사 코드를 사용할 수 있어요.</p>
 <form id="schoolUnlock" autocomplete="off"><label>수업 코드<input type="password" id="bookPass" autocomplete="off" maxlength="180" required placeholder="이 기기에서만 확인"></label><button class="prime" type="submit">원문 열기</button></form>
 <p id="bookMessage" role="status">다른 문제은행으로 이동하거나 새로고침하면 다시 입력하세요. 게임이나 과제 주소에 코드를 넣지 마세요.</p>
 ${tag('코드 없이 고교 실전',k+'/field')}${outLink('기존 자료 전체','/'+v[0]+'/'+(v[2]==='rail'?'past.html':''))}</section>`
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
  const res=await fetch('/'+v[0]+'/bank.enc',{cache:'no-store',credentials:'omit',redirect:'error'});
  if(!res.ok)throw Error('LOAD');
  const {body,exp,nbf}=await readSchoolBook(await res.json(),pass,v[2]==='ncs');
  const bank=v[2]==='ncs'?await registerNCS(body):JSON.parse(body),groups={};
  if(v[2]==='ncs')for(const key of Object.keys(schoolNCS))groups[key]=adaptSchoolRows('ncs',bank,key.slice(4));
  else groups.base=adaptSchoolRows(v[2],bank);
  if((groups[k]||groups.base||[]).length<3)throw Error('EMPTY');
  if(!form.isConnected||so.k!==k||so.hash!==location.hash)return;
  closeSchoolBook();unlockedSchool={key:vaultCourse(k),kind:v[2],groups,nbf,exp};
  if(exp)bookTimer=setInterval(()=>{if(!openBookRows(k))route()},15000);
  paintSolo()
 }catch(err){
  status.textContent=({CODE:'수업 코드가 맞지 않아요. 입력을 확인하세요.',LATE:'기간이 지난 코드예요.',EARLY:'아직 사용 기간이 시작되지 않았어요.',EMPTY:'이 자료는 그림 또는 서술형이 필요해 기존 자료에서 열어 주세요.',BROWSER:'최신 브라우저에서 열어 주세요.',FORMAT:'기존 자료의 형식을 확인해 주세요.'})[err.message]||'문제은행을 불러오지 못했어요. 연결 상태를 확인해 주세요.';
  button.disabled=false;field.focus()
 }
}
document.addEventListener('submit',unlockSchool);
document.addEventListener('click',event=>{if(event.target.closest('[data-book-close]')){closeSchoolBook();route()}});
