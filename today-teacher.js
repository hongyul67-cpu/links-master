'use strict';
window.installUnitShare=({panel,byId:$,openToolQR})=>{
 const api=window.TodayLinks;
 panel.innerHTML=`<div class="tdHead"><strong>학생에게 보내기</strong><button type="button" id="tdClose">닫기</button></div>
 <fieldset><legend>보낼 범위</legend><div class="tdOptions">
  <label><input type="radio" name="tdRange" value="all" checked>단원 전체 <small id="tdTotal"></small></label>
  <label><input type="radio" name="tdRange" value="one">현재 장면만</label>
  <label><input type="radio" name="tdRange" value="pick">직접 고르기</label>
 </div></fieldset>
 <div id="tdPick" hidden><div class="tdOptions"><button id="tdAll">전체 선택</button><button id="tdNone">선택 해제</button><small>수업 순서대로 전달됩니다.</small></div><div id="tdRows"></div></div>
 <p id="tdOne" hidden></p>
 <fieldset><legend>보낼 자료</legend><div class="tdOptions" id="tdKinds">
  <label><input type="checkbox" value="s">수업 설명</label>
  <label><input type="checkbox" value="w" checked>활동지</label>
  <label><input type="checkbox" value="g" checked>게임</label>
 </div></fieldset>
 <fieldset class="tdCollect"><legend>결과 수합</legend><div class="tdOptions">
  <label><input type="radio" id="tdOff" name="tdCollect" checked>수합 안 함</label>
  <label><input type="radio" id="tdOn" name="tdCollect">구글시트 수합</label>
  <button type="button" id="tdEdit" aria-controls="tdSettings" aria-expanded="false">수합 주소 설정</button>
 </div></fieldset>
 <div id="tdSettings" hidden><div class="tdReceiver">
 <label>결과 수집용 웹 앱 주소 <small>/exec</small>
 <input type="url" id="tdExec" placeholder="https://script.google.com/macros/s/…/exec" spellcheck="false" autocomplete="off" inputmode="url"></label>
 <button id="tdExisting" type="button" hidden>공유 설정 주소 가져오기</button>
 <button id="tdSave" type="button">주소 저장</button><button id="tdCancel" type="button">취소</button><button id="tdClear" type="button" hidden>저장 주소 삭제</button></div>
 <small>이 브라우저에서만 기억합니다. 공용 PC에서는 수업 후 저장 주소를 삭제하세요.</small></div>
 <div class="tdOptions" id="tdReceiverStatus"><span id="tdSaved" role="status"></span> <label id="tdClassWrap" hidden>제출 학급<select id="tdClass"><option value="">학생이 선택</option>${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'반</option>').join('')}</select></label></div>
 <p id="tdNote" role="status"></p>
 <small id="tdHint">구글 앱스 스크립트 웹 앱 주소를 넣으면 제출을 지원하는 활동지와 게임에 연결됩니다.</small>
 <div class="tdOutput"><div id="tdInfo" role="status" aria-live="polite"></div>
 <div class="tdOptions"><button id="tdQR">학생 QR 보기</button><button id="tdCopy">링크 복사</button><a id="tdPreview" target="_blank" rel="noopener noreferrer">학생 화면 미리보기 ↗</a></div>
 <p id="tdCopyResult" role="status"></p>
 <input readonly id="tdLink" aria-label="학생용 링크" hidden>
 <details id="tdSeparate"><summary>자료별 QR · 링크 따로 보기</summary><div id="tdByType"></div></details>
 </div>`;
 let data=null,version=0;
 // 교사 화면에만 설치한다. 다른 공유 도구와 학생용 페이지에는 자동으로 적용하지 않는다.
 const key='desk-v1-today-receiver';
 function readReceiver(){
  try{
   const addr=localStorage.getItem(key)||'';
   return api.collection(addr,'').id?addr:''
  }catch{return ''}
 }
 let saved=readReceiver(),temporary=false;
 const editing=()=>!$('tdSettings').hidden;
 const enabled=()=>$('tdOn').checked;
 function editor(show){
  $('tdSettings').hidden=!show;
  $('tdEdit').setAttribute('aria-expanded',String(show));
  $('tdExec').value=show?saved:'';
  $('tdNote').textContent='';
  update()
 }
 function storeReceiver(){
  const value=$('tdExec').value.trim();
  let addr;
  try{
   if(!api.collection(value,'').id)throw Error('저장할 /exec 주소를 입력하세요.');
   addr=value.replace(/\/$/,'')
  }catch(err){$('tdNote').textContent=err.message;$('tdExec').focus();return}
  try{localStorage.setItem(key,addr);temporary=readReceiver()!==addr}
  catch{temporary=true}
  saved=addr;editor(false);
  $('tdNote').textContent=temporary?'저장이 차단돼 이 창에서만 사용합니다.':'주소를 저장했습니다. 다음 수업부터는 수합 여부만 선택하세요.'
 }
 function forgetReceiver(){
  try{localStorage.removeItem(key)}catch{
   if(!temporary||readReceiver()){$('tdNote').textContent='브라우저 저장소에서 지우지 못했습니다. 이 사이트의 저장 설정을 확인하세요.';return}
  }
  saved='';temporary=false;$('tdOff').checked=true;$('tdClass').value='';editor(false);
  $('tdNote').textContent='저장 주소를 삭제했습니다. 기존에 발급한 링크는 바뀌지 않습니다.'
 }
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  saved=readReceiver();temporary=false;clearReceiver();
  $('tdNote').textContent='다른 창에서 저장 설정이 바뀌어 수합을 껐습니다.'
 });
 const checkboxes=()=>[...$('tdRows').querySelectorAll('input')];
 const flags=()=>[...$('tdKinds').querySelectorAll('input:checked')].map(b=>b.value).join('');
 const range=()=>panel.querySelector('input[name="tdRange"]:checked').value;
 const mode=v=>{panel.querySelector('input[name="tdRange"][value="'+v+'"]').checked=true};
 const short=name=>name.split(' — ')[0];
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.type='button';b.onclick=fn;return b
 }
 function preview(text,url){
  const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 function result(){
  const {unit,k,u,scene}=data;
  const mode=range(),indices=mode==='all'?unit[2].map((_,i)=>i):mode==='one'?[scene]:checkboxes().filter(b=>b.checked).map(b=>+b.value);
  if(enabled()&&!saved)throw Error('구글시트로 수합하려면 먼저 /exec 주소를 저장하세요.');
  if(enabled()&&editing()&&$('tdExec').value.trim()!==saved)throw Error('수합 주소 변경을 저장하거나 취소하세요.');
  const opts=api.collection(enabled()?saved:'',$('tdClass').value);
  const kinds=flags();
  const link=types=>api.bundle(k,u,unit,indices,types,opts);
  const url=link(kinds);
  const count=indices.length,desc=count===1?short(unit[2][indices[0]][0]):unit[1]+' · 총 '+count+'장';
  const modes=api.types.filter(([id])=>kinds.includes(id));
  return {url,desc,link,modes,opts,count}
 }
 function qr(title,url){const cls=$('tdClass').value;openToolQR({name:(cls&&enabled()&&saved?cls+'반 · ':'')+title,url,emoji:'▦',lessonShare:true})}
 async function copy(url){
  const token=version;
  try{
   await navigator.clipboard.writeText(url);
   if(token===version)$('tdCopyResult').textContent='학생용 링크를 복사했습니다.'
  }catch{
   if(token!==version)return;
   const box=$('tdLink');box.hidden=false;box.value=url;box.focus();box.select();
   $('tdCopyResult').textContent='선택한 주소를 복사하세요.'
  }
 }
 function update(){
  version++;
  $('tdCopyResult').textContent='';$('tdLink').value='';$('tdLink').hidden=true;
  const addr=enabled()?saved:'';
  $('tdEdit').textContent=saved?'수합 주소 관리':'수합 주소 설정';
  $('tdSaved').textContent=temporary?'현재 창에서만 사용':saved?'이 기기에 주소 저장됨':'저장한 주소 없음';
  $('tdClear').hidden=!saved;
  $('tdExisting').hidden=!$('rc')?.value.trim();
  $('tdClassWrap').hidden=!addr;
  $('tdPick').hidden=range()!=='pick';$('tdOne').hidden=range()!=='one';
  $('tdByType').replaceChildren();$('tdSeparate').hidden=true;
  $('tdPreview').removeAttribute('href');$('tdPreview').hidden=true;
  $('tdQR').disabled=$('tdCopy').disabled=true;
  $('tdQR').onclick=$('tdCopy').onclick=null;
  $('tdInfo').className='';
  $('tdHint').textContent=enabled()?'주소가 학생 링크에 포함됩니다. 학생이 제출해야 시트에 기록됩니다.':'연습용 링크에는 수합 주소와 학급이 들어가지 않습니다.';
  if(!data)return;
  try{
   const {url,desc,link,modes,opts,count}=result();
   const text=modes.map(x=>x[1]).join(' + ');
   $('tdInfo').textContent='총 '+count+'장 · '+text+'　/　'+(opts.id?(opts.cls?opts.cls+'반 ':'')+'수합 주소 포함':'수합 없이 연습');
   $('tdQR').disabled=$('tdCopy').disabled=false;$('tdPreview').hidden=false;
   $('tdPreview').href=url;
   $('tdQR').onclick=()=>qr(desc+' · '+text,url);
   $('tdCopy').onclick=()=>copy(url);
   $('tdSeparate').hidden=modes.length<2;
   if(modes.length>1)for(const [type,name] of modes){
    const row=document.createElement('div'),specific=link(type);
    row.className='tdEach';
    row.append(preview(name+'만 열기 ↗',specific),button(name+' QR',()=>qr(desc+' · '+name,specific)),button(name+' 링크 복사',()=>copy(specific)));
    $('tdByType').append(row)
   }
  }catch(err){$('tdInfo').textContent=err.message;$('tdInfo').className='tdError'}
 }
 function clearReceiver(){
  $('tdOff').checked=true;$('tdClass').value='';editor(false)
 }
 const assign=(k,u,unit,scene,one=false)=>{
  const changed=!data||data.k!==k||data.unit!==unit;
  if(data&&data.k!==k)clearReceiver();
  data={k,u,unit,scene};$('tdTotal').textContent=unit[2].length+'장';
  $('tdOne').textContent=(scene+1)+'장 · '+unit[2][scene][0];
  if(changed){
   $('tdRows').replaceChildren(...unit[2].map(([title],i)=>{
    const l=document.createElement('label'),b=document.createElement('input');
    b.type='checkbox';b.value=String(i);b.checked=i===scene;
    l.append(b,document.createTextNode((i+1)+'장 · '+title));return l
   }));
   $('tdSeparate').open=false;mode(one?'one':'all')
  }else if(one&&range()!=='pick'){
   mode('one');checkboxes().forEach(b=>b.checked=Number(b.value)===scene)
  }
  for(const b of panel.querySelectorAll('input[name="tdRange"]'))b.closest('label').hidden=unit[2].length===1&&b.value!=='all';
  if(unit[2].length===1)mode('all');
  update()
 };
 const toggle=(show)=>{panel.hidden=!show;$('dsSend')?.setAttribute('aria-expanded',String(show));if(show)update();else{if(!saved)$('tdOff').checked=true;editor(false)}};
 $('tdAll').onclick=()=>{checkboxes().forEach(b=>b.checked=true);update()};
 $('tdNone').onclick=()=>{checkboxes().forEach(b=>b.checked=false);update()};
 $('tdClose').onclick=()=>{toggle(false);$('dsSend')?.focus()};
 $('tdExisting').onclick=()=>{$('tdExec').value=$('rc').value.trim();update()};
 $('tdOn').onchange=()=>{if(!saved){editor(true);$('tdExec').focus()}else if(!editing())$('tdNote').textContent=''};
 $('tdOff').onchange=()=>editor(false);
 $('tdEdit').onclick=()=>{editor(!editing());if(editing())$('tdExec').focus()};
 $('tdCancel').onclick=()=>{if(!saved)$('tdOff').checked=true;editor(false)};
 $('tdSave').onclick=storeReceiver;$('tdClear').onclick=forgetReceiver;
 $('tdExec').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();storeReceiver()}};
 $('tdExec').oninput=()=>{$('tdNote').textContent=''};
 panel.addEventListener('input',update);panel.addEventListener('change',update);
 return {assign,reset(){toggle(false);data=null;clearReceiver()},toggle}
};
