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
 <div class="tdReceiver"><label>구글시트 수합 주소 <small>선택 · /exec</small>
 <input type="url" id="tdExec" placeholder="비워 두면 수합 없이 사용" spellcheck="false" autocomplete="off" inputmode="url"></label>
 <label id="tdClassWrap" hidden>제출 학급<select id="tdClass"><option value="">학생이 선택</option>${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'반</option>').join('')}</select></label>
 <button id="tdExisting" hidden>공유 설정 주소 가져오기</button><button id="tdClear" hidden>주소 지우기</button></div>
 <small id="tdHint">구글 앱스 스크립트 웹 앱 주소를 넣으면 제출을 지원하는 활동지와 게임에 연결됩니다.</small>
 <div class="tdOutput"><div id="tdInfo" role="status" aria-live="polite"></div>
 <div class="tdOptions"><button id="tdQR">학생 QR 보기</button><button id="tdCopy">링크 복사</button><a id="tdPreview" target="_blank" rel="noopener noreferrer">학생 화면 미리보기 ↗</a></div>
 <p id="tdCopyResult" role="status"></p>
 <input readonly id="tdLink" aria-label="학생용 링크" hidden>
 <details id="tdSeparate"><summary>자료별 QR · 링크 따로 보기</summary><div id="tdByType"></div></details>
 </div>`;
 let data=null,version=0;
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
  const opts=api.collection($('tdExec').value,$('tdClass').value);
  const kinds=flags();
  const link=types=>api.bundle(k,u,unit,indices,types,opts);
  const url=link(kinds);
  const count=indices.length,desc=count===1?short(unit[2][indices[0]][0]):unit[1]+' · 총 '+count+'장';
  const modes=api.types.filter(([id])=>kinds.includes(id));
  return {url,desc,link,modes,opts,count}
 }
 function qr(title,url){const cls=$('tdClass').value;openToolQR({name:(cls&&$('tdExec').value.trim()?cls+'반 · ':'')+title,url,emoji:'▦',lessonShare:true})}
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
  const addr=$('tdExec').value.trim();
  if(!addr)$('tdClass').value='';
  $('tdExisting').hidden=!!addr||!$('rc')?.value.trim();
  $('tdClear').hidden=!addr;$('tdClassWrap').hidden=!addr;
  $('tdPick').hidden=range()!=='pick';$('tdOne').hidden=range()!=='one';
  $('tdByType').replaceChildren();$('tdSeparate').hidden=true;
  $('tdPreview').removeAttribute('href');$('tdPreview').hidden=true;
  $('tdQR').disabled=$('tdCopy').disabled=true;
  $('tdQR').onclick=$('tdCopy').onclick=null;
  $('tdInfo').className='';
  $('tdHint').textContent=addr?'선생님이 입력한 주소는 학생 링크에 포함됩니다. 제출 기능이 있는 자료에서 학생이 직접 제출해야 시트에 기록됩니다.':'/exec 주소 없이도 수업을 열 수 있습니다. 수합할 때만 구글 앱스 스크립트 웹 앱 주소를 넣으세요.';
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
  $('tdExec').value='';$('tdClass').value='';update()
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
 const toggle=(show)=>{panel.hidden=!show;$('dsSend')?.setAttribute('aria-expanded',String(show));if(show)update()};
 $('tdAll').onclick=()=>{checkboxes().forEach(b=>b.checked=true);update()};
 $('tdNone').onclick=()=>{checkboxes().forEach(b=>b.checked=false);update()};
 $('tdClose').onclick=()=>{toggle(false);$('dsSend')?.focus()};
 $('tdExisting').onclick=()=>{$('tdExec').value=$('rc').value.trim();update()};
 $('tdClear').onclick=clearReceiver;
 panel.addEventListener('input',update);panel.addEventListener('change',update);
 return {assign,reset(){toggle(false);data=null;clearReceiver()},toggle}
};
