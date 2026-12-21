'use strict';
// 손님은 이 브라우저에만 저장한다. 로그인 세션은 탭을 닫을 때까지 보관한다.
const $=s=>document.querySelector(s), storageKey='factory-arcade.guest.v2.';
let profiles={},user=null,client,versions={},pending=new Set(),busy=false,loading=false,issue='',offline=false;
const saveKeys=[...parts,'solo',...team,...Object.keys(examTracks)];
const saveTitle=k=>WORLDS[k]?.[0]||soloBooks[k]?.[1]||examTracks[k]?.title||'자유 모험';
const blankFor=k=>parts.includes(k)?fresh():starterSave();
const recordValid=(p,k)=>parts.includes(k)?validProfile(p,k):validSolo(p)&&validExam(p,k);
function guest(k){
 try{
  const p=JSON.parse(localStorage.getItem(storageKey+k));
  if(recordValid(p,k))return p;
 }catch{offline=true}
 return blankFor(k)
}
function asGuest(){
 closeSchoolBook();
 user=null;issue='';offline=false;versions={};pending.clear();
 for(const k of saveKeys)profiles[k]=guest(k);
}
function syncLabel(){
 const status=loading?'연결 중':issue||(user?(pending.size||busy?'저장 중…':'동기화 완료'):offline?'임시 사용 중':'손님 · 이 기기 저장');
 $('#account').innerHTML=`<button class="status ${issue?'alert':''}" data-cmd="status">${status}</button><button data-cmd="account" ${loading?'disabled':''}>${user?esc(user.email.split('@')[0])+' ▾':'로그인 · 가입'}</button>`
}
async function pull(){
 const tables=await Promise.all(['arcade_saves','arcade_solo'].map(t=>client.from(t).select('part,version,payload').eq('player',user.id)));
 const error=tables.find(res=>res.error)?.error, data=tables.flatMap(res=>res.data||[]);
 if(error)throw error;
 let result={},v={};
 for(const k of saveKeys){result[k]=blankFor(k);v[k]=0}
 for(const row of data){
  if(!saveKeys.includes(row.part)||!recordValid(row.payload,row.part))throw Error('format');
  result[row.part]=row.payload;v[row.part]=row.version;
 }
 return {result,v};
}
async function connect(u){
 closeSchoolBook();
 user=u;loading=true;syncLabel();
 try{
  const {result,v}=await pull();
  profiles=result;versions=v;pending.clear();issue='';offline=false;
 }catch{issue='불러오기 실패';profiles={};versions={}}
 loading=false;syncLabel();
}
async function initSync(){
 asGuest();syncLabel();
 try{
  client=window.supabase.createClient(apiUrl,clientKey,{auth:{storage:sessionStorage,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'factory-arcade.auth'}});
  const {data}=await client.auth.getSession();
  if(data.session?.user)await connect(data.session.user);
 }catch{client=null}
}
function save(k){
 if(!user){
  try{localStorage.setItem(storageKey+k,JSON.stringify(profiles[k]))}catch{offline=true}
  syncLabel();return
 }
 pending.add(k);syncLabel();flush();
}
async function flush(){
 if(busy||!user||issue||loading)return;
 busy=true;
 while(pending.size){
  const k=[...pending][0],v=versions[k],payload=structuredClone(profiles[k]);
  pending.delete(k);
  try{
   const db=client.from(parts.includes(k)?'arcade_saves':'arcade_solo');
   const q=v?db.update({version:v+1,payload}).eq('player',user.id).eq('part',k).eq('version',v):db.insert({part:k,version:1,payload});
   const {error,data}=await q.select('version').maybeSingle();
   if(error&&error.code!=='23505')throw error;
   if(!data){pending.add(k);issue='기록 충돌';break}
   versions[k]=data.version;
  }catch{issue='저장 재시도';pending.add(k);break}
 }
 busy=false;syncLabel();
}
async function resync(){
 if(loading||busy||!user)return;
 if(issue==='저장 재시도'){issue='';await flush();return}
 if(pending.size&&!confirm('다른 기기에 저장된 최신 기록을 불러오면 이 탭에서 아직 저장되지 않은 변경은 사라집니다. 불러올까요?'))return;
 closeModal();await connect(user);route();
}
async function signOut(){
 if(busy||loading)return toast('저장이 끝나면 다시 눌러 주세요.');
 if(pending.size&&!confirm('아직 동기화되지 않은 진도가 있습니다. 이 탭의 변경을 포기하고 로그아웃할까요?'))return;
 const {error}=await client.auth.signOut({scope:'local'});
 if(error)return toast('로그아웃 실패 · 연결을 확인해 주세요.');
 asGuest();closeModal();syncLabel();route();
}
const notice='실명이나 이메일 대신 별명을 쓰세요. 이메일로 비밀번호를 찾을 수 없으니 다른 곳과 다른 비밀번호를 만들고 따로 기억해 두세요.';
function accountDialog(join=false){
 if(user){
  const available=saveKeys.filter(k=>!versions[k]&&!pending.has(k)&&guest(k).last);
  modal(`<h2>${esc(user.email.split('@')[0])}</h2>
   <p>이 탭에 로그인되어 있습니다. 다른 기기에서 이어 하려면 ‘동기화 완료’를 확인하고 같은 아이디로 로그인하세요. 공용 기기에서는 꼭 로그아웃하세요.</p>
   ${available.length&&!issue?'<h3>손님 진도 가져오기</h3><p>본인이 이 브라우저에서 진행한 게임만 고르세요. 계정 기록이 비어 있는 게임만 표시합니다.</p>'+available.map(k=>`<button data-cmd="import" data-val="${k}">${saveTitle(k)} · Lv.${level(guest(k))} 가져오기</button>`).join(''):''}
   <div class="row"><button data-cmd="pull">${issue==='저장 재시도'?'다시 저장':'최신 기록 불러오기'}</button><button data-cmd="logout">로그아웃</button></div>`);return
 }
 modal(`<h2>${join?'새 계정 만들기':'이어 하기'}</h2>
 <form id="auth">
 <label>아이디<input name="username" autocomplete="username" pattern="[a-z][a-z0-9_]{4,19}" required minlength="5" maxlength="20" placeholder="영어 소문자로 시작 · 숫자와 _ 가능"></label>
 <small>5~20자 · 영문 소문자, 숫자, 밑줄</small>
 <label>비밀번호<input name="pass" type="password" autocomplete="${join?'new-password':'current-password'}" placeholder="10~64자" required minlength="10" maxlength="64"></label>
 ${join?'<label>비밀번호 확인<input name="repeat" type="password" autocomplete="new-password" required></label><p>'+notice+'</p><label class="consent"><input type="checkbox" required> 아이디로 가입하고 인증 서비스에 계정과 게임 진도·오답을 저장합니다.</label>':'<p>로그인하면 다른 기기에서도 같은 단원의 기록을 이어갑니다. 손님 기록은 로그인 후 계정 메뉴에서 선택해 가져올 수 있어요.</p>'}
 <p id="err" role="alert"></p>
 <button class="prime" type="submit">${join?'회원가입':'로그인'}</button>
 <button type="button" data-cmd="${join?'account':'join'}">${join?'이미 계정이 있어요':'회원가입'}</button>
 <button type="button" data-cmd="close">손님으로 계속</button>
 </form>`);
 const form=$('#auth');
 form.onsubmit=async e=>{
  e.preventDefault();
  const id=form.elements.username.value,password=form.elements.pass.value,err=$('#err');
  if(!client){err.textContent='이 브라우저에서 계정 연결이 차단되어 있습니다.';return}
  if(new TextEncoder().encode(password).length>72){err.textContent='비밀번호는 한글 기준 24자 이내로 입력해 주세요.';return}
  if(join&&form.elements.repeat.value!==password){err.textContent='비밀번호 두 칸을 똑같이 입력하세요.';return}
  err.textContent='계정 확인 중…';
  const dlg=$('#popup');dlg.oncancel=e=>e.preventDefault();dlg.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   if(join){
    const response=await fetch(apiUrl+'/functions/v1/class-register',{method:'POST',headers:{apikey:clientKey,Authorization:'Bearer '+clientKey,'Content-Type':'application/json'},body:JSON.stringify({id,password})});
    if(!response.ok){err.textContent=response.status===409?'이미 사용 중인 아이디이거나 사용할 수 없는 이름입니다.':response.status===429?'가입 요청이 많습니다. 잠시 뒤 다시 시도하세요.':'가입을 완료하지 못했습니다. 입력 내용과 연결을 확인하세요.';return}
   }
   const {data,error}=await client.auth.signInWithPassword({email:id+'@arcade.invalid',password});
   if(error){err.textContent=join?'가입되었습니다. 로그인 화면에서 다시 로그인해 주세요.':'아이디와 비밀번호를 확인하거나 잠시 뒤 다시 시도하세요.';return}
   await connect(data.user);closeModal();route();
   if(!issue&&saveKeys.some(k=>guest(k).last&&!versions[k]))accountDialog()
  }catch{err.textContent='네트워크 연결을 확인해 주세요.'}
  finally{dlg.oncancel=null;dlg.querySelectorAll('button').forEach(b=>b.disabled=false)}
 };
}
addEventListener('beforeunload',e=>{if(busy||pending.size){e.preventDefault();e.returnValue=''}});
addEventListener('online',()=>{if(issue==='저장 재시도')resync()});
document.addEventListener('visibilitychange',async()=>{
 if(document.hidden||!user||busy||pending.size||issue||loading||$('#popup').open)return;
 const who=user;
 try{
  const {result,v}=await pull();
  if(who!==user||busy||pending.size||loading||issue)return;
  if(saveKeys.some(k=>v[k]>versions[k])){profiles=result;versions=v;route();toast('다른 기기에서 저장한 진도를 불러왔어요.')}
 }catch{/* 다음 저장 시 다시 확인 */}
});
