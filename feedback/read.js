'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 function load(){
  const packet=NoteLink.read(location.hash);
  el('invalid').hidden=!!packet;
  el('card').hidden=el('close').hidden=!packet;
  for(const id of ['course','message','step','status'])el(id).textContent='';
  el('answer').value=el('fallback').value='';el('fallback').hidden=true;
  el('reflection').open=false;el('practice').hidden=true;el('practice').removeAttribute('href');
  if(!packet)return;
  const [subject,note,step,path]=packet;
  el('course').textContent=ClassCoach.subjects[subject]||'오늘의 수업';
  el('message').textContent=note;el('step').textContent=step;
  if(path){
   el('practice').hidden=false;el('practice').href='../arcade/'+path;
   el('practice').textContent=path.endsWith('/field')?'이 과목 연습 열기 ↗':'이 장 다시 풀기 ↗'
  }
 }
 el('copy').onclick=async()=>{
  const text=el('answer').value.trim();
  el('status').textContent=!text?'먼저 한 줄을 적어 주세요.':await NoteLink.copy(text,el('fallback'))?'복사했어요.':'아래에 선택된 글을 복사해 주세요.'
 };
 el('close').onclick=()=>{
  history.replaceState(null,'',location.pathname);load();
  el('invalid').textContent='이 화면의 피드백을 지웠어요. 원래 받은 링크로 다시 열 수 있어요.'
 };
 addEventListener('hashchange',load);load()
})();
