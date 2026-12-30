'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const names=ClassCoach.subjects;
 const modeNames={fix:'보완',plus:'추가 도전',retry:'재도전',open:'과정 설명'};
 const example=[
  '반\t번호\t이름\t활동지 과목\t활동지 장\t정답수\t총문항\t틀린 문제\t활동지 문항 2\t활동지 응답 2',
  '1\t1\t예시 가\t자동화설비\t자기유지 회로\t3\t4\t2번 ② → ③\t시작 버튼을 놓은 뒤의 출력\t② → ③',
  '1\t2\t예시 나\t기초 제도와 도면읽기\t선의 종류와 용도\t4\t4\t\t외형선과 숨은선 구분\t① 정답',
  '1\t3\t예시 다\t전자 회로\t저항에 따른 전류 변화\t5\t8\t2번 ① → ④ / 6번 ③ → ① / 7번 ④ → ③\t저항과 전류의 관계\t① → ④',
  '1\t4\t예시 라\t철도교통안전관리자\t상황 판단\t7\t8\t4번 ① → ②',
  '1\t5\t예시 마\t수리능력\t생산일보에서 불량률 비교\t6\t8\t2번 ① → ② / 3번 ③ → ②\t불량률의 기준량\t① → ②',
  '1\t6\t예시 바\t취업 면접\t공동 작업 경험\t\t\t\t직접 한 역할\t조립 결과를 팀원과 함께 점검했습니다.'
 ].join('\n');
 const sampleNotes=[
  '2번은 시작 버튼을 누른 순간과 손을 뗀 뒤를 구분하는 문제예요. 버튼을 놓은 뒤에도 전류가 흐를 수 있는 길을 찾아볼까요?',
  '이번에는 선의 종류를 모두 맞혔어요. 이제 선의 모양을 외운 친구에게 보이지 않는 모서리가 왜 필요한지 설명해 주세요.',
  '2번부터 다시 볼까요? 전압을 그대로 둔 채 저항 하나만 바꿔 보면 전류가 어떻게 달라지는지 비교하기 쉬워요.',
  '4번은 누가 어느 시점에 판단해야 하는지가 중요해요. 두 조건 중 어느 쪽에서 내 선택과 해설이 달라졌는지 찾아봐요.',
  '2번에서 비교할 두 생산 라인의 생산 수량이 달라요. 불량품 개수만 보고 어느 쪽이 나은지 정할 수 있을까요?',
  '팀원과 함께 조립 결과를 점검했다고 썼어요. 그때 본인이 직접 확인한 부분을 하나 덧붙이면 맡은 역할이 더 분명해져요.'
 ];
 const [target,parameters]=location.hash.split('?');
 const picked=target.split('/')[1];
 const lesson=target&&NoteLink.route(picked,target)?{
  key:picked,title:(new URLSearchParams(parameters).get('topic')||'').slice(0,140),
  address:new URL('../arcade/'+target,location.href).href
 }:null;
 let rows=[],index=0,imported=false;
 const current=()=>rows[index];
 const add=(parent,name,key)=>parent.append(new Option(name,key));
 add($('subject'),'공통 활동·직접 작성','general');
 const groups={};
 for(const [k,v]of Object.entries(names)){
  const group=k.startsWith('cert-')?'자격증 연습':k.startsWith('ncs-')?'직업기초능력(NCS)':/^basic-(kor|eng|math)$/.test(k)?'기초 국영수':'교과 수업';
  if(!groups[group]){
   const el=document.createElement('optgroup');el.label=group;groups[group]=el;$('subject').append(el)
  }
  add(groups[group],v,k)
 }
 function record(data={}){
  const r={who:'바로 작성',key:'automation',title:'',number:'',total:'',correct:'',state:'auto',custom:false,showScore:false,address:'',...data};
  r.practice=r.address?'custom':r.key==='general'?'none':'subject';
  suggest(r);return r
 }
 function suggest(r){
  const plan=FeedbackRows.assess(r);
  r.note=plan.sentence;r.action=plan.action;r.custom=false
 }
 function msg(text='',error=false,id='status'){
  $(id).textContent=text;$(id).classList.toggle('error',error)
 }
 function invalidate(){
  $('out').hidden=true;$('url').value='';$('image').replaceChildren();
  $('showQR').hidden=true;$('board').replaceChildren();
  $('saveQR').removeAttribute('href');$('preview').removeAttribute('href');
  $('fallback').value='';$('fallback').hidden=true;msg()
 }
 function select(i){
  index=i;invalidate();
  const r=current();
  $('rows').value=String(i);$('prev').disabled=!i;$('next').disabled=i===rows.length-1;
  $('position').textContent=(i+1)+' / '+rows.length+'건';
  $('subject').value=r.key;$('topic').value=r.title;
  for(const id of ['correct','total','number','state','practice','address'])$(id).value=r[id];
  $('evidence').open=false;$('evidence').hidden=!r.evidence;$('original').textContent=r.evidence||'';
  refresh()
 }
 function refresh(){
  const r=current(),p=FeedbackRows.assess(r);
  $('forWho').textContent=(names[r.key]||'오늘의 수업')+'　·　'+p.label;
  $('advice').textContent=p.error||[r.unknown?'과목을 확인해 주세요. 공통 문구로 시작합니다.':'',
   r.custom?'직접 수정한 문구를 유지합니다.':modeNames[p.mode]+' 문구를 준비했습니다.',
   !p.fact?'점수 없이 활동 과정을 짚어 주세요.':''].filter(Boolean).join(' ');
  $('advice').classList.toggle('error',!!p.error);
  $('note').value=r.note;$('action').value=r.action;
  $('showScore').disabled=!p.fact;if(!p.fact)r.showScore=false;
  $('showScore').checked=r.showScore;$('score').textContent=p.fact;
  $('practice').value=r.practice;$('addressBox').hidden=r.practice!=='custom';
  $('destination').textContent=r.practice==='none'?'연습 링크 없이 전달합니다.':r.practice==='custom'?'이 과목의 게임 한 장으로 연결합니다.':(names[r.key]||'과목 선택 필요')+' · 게임 목록으로 연결';
  $('practice').querySelector('[value=subject]').disabled=r.key==='general';
  $('practice').querySelector('[value=custom]').disabled=r.key==='general';
  invalidate()
 }
 function start(inputs,demo=false){
  if((imported||current()?.custom)&&!confirm('현재 초안이 사라집니다. 필요한 문구를 복사했다면 계속하세요.'))return;
  imported=!!inputs;rows=inputs?inputs.map((x,i)=>{
   const r=record(x);
   if(demo)r.note=sampleNotes[i];
   else if(lesson&&x.key===lesson.key&&lesson.title&&(x.title===lesson.title||x.title.startsWith(lesson.title+' · '))){
    r.practice='custom';r.address=lesson.address
   }
   return r
  }):[record(lesson||{})];
  $('paste').value='';$('batch').open=false;msg('',false,'importStatus');
  $('rows').replaceChildren();$('roster').hidden=!imported;
  if(imported)rows.forEach((r,i)=>add($('rows'),(i+1)+'. '+r.who+'　·　'+(r.title||names[r.key]||'수업'),i));
  select(0)
 }
 $('demo').onclick=()=>start(FeedbackRows.parse(example),true);
 $('cancel').onclick=()=>{$('paste').value='';$('batch').open=false;msg('',false,'importStatus')};
 $('import').onclick=()=>{
  try{start(FeedbackRows.parse($('paste').value))}
  catch(err){msg(err.message,true,'importStatus')}
 };
 $('clear').onclick=()=>start(null);
 $('rows').onchange=()=>select(+$('rows').value);
 $('prev').onclick=()=>select(index-1);$('next').onclick=()=>select(index+1);
 $('subject').onchange=()=>{
  const r=current();r.key=$('subject').value;r.unknown='';r.prompt='';r.address='';
  r.practice=r.key==='general'?'none':'subject';$('address').value='';
  if(!imported){r.title='';$('topic').value=''}
  if(!r.custom)suggest(r);refresh()
 };
 for(const id of ['correct','total','number','topic','state']){
  $(id).addEventListener('input',()=>{
   const r=current();r[id==='topic'?'title':id]=$(id).value;
   if(['correct','total'].includes(id))r.caution='';
   if(id==='number'||id==='topic')r.prompt='';
   if(!r.custom)suggest(r);refresh()
  })
 }
 for(const id of ['note','action']){
  $(id).oninput=()=>{current()[id]=$(id).value;current().custom=true;invalidate();$('advice').textContent='조건을 바꿔도 직접 수정한 문구를 유지합니다.'}
 }
 $('showScore').onchange=()=>{current().showScore=$('showScore').checked;invalidate()};
 $('suggest').onclick=()=>{
  if(current().custom&&!confirm('직접 수정한 두 문구를 추천 문구로 바꿀까요?'))return;
  suggest(current());refresh()
 };
 $('practice').onchange=()=>{current().practice=$('practice').value;refresh()};
 $('address').oninput=()=>{current().address=$('address').value.trim();invalidate()};
 function texts(r){
  const p=FeedbackRows.assess(r);
  if(p.error)throw Error(p.error);
  const note=r.note.trim(),action=r.action.trim();
  if(!note||!action)throw Error('한마디와 바로 해 볼 일을 모두 채워 주세요.');
  return [(r.showScore&&p.fact?p.fact+' ':'')+note,action]
 }
 function route(r){
  if(r.practice==='none')return '';
  if(r.practice==='subject')return '#solo/'+r.key+'/field';
  let u;
  try{u=new URL(r.address)}catch{}
  const target=u?.hash.replace(/(\/field\/[st][a-z0-9]+)$/,'$1/select');
  if(!u||u.origin!==location.origin||!/^\/links-master\/arcade\/(?:index\.html)?$/.test(u.pathname)||
     !target||target.endsWith('/field')||!NoteLink.route(r.key,target))throw Error('선택한 과목의 수업 게임에서 한 장을 열고 주소를 복사해 주세요.');
  return target
 }
 function packet(){
  const r=current(),values=texts(r);
  if(/https?:\/\/|(?:\?|&)(?:rc|task|sec)=|\b01[016789][ -]?\d{3,4}[ -]?\d{4}\b/i.test(values.join(' ')))throw Error('공유 문구에서 웹 주소나 전화번호를 빼 주세요. 게임 주소는 왼쪽 연습 연결에 넣으세요.');
  return [r.key,...values,route(r)]
 }
 $('make').onclick=()=>{
  invalidate();
  try{
   const url=NoteLink.encode(packet());
   $('url').value=url;$('preview').href=url;$('out').hidden=false;
   try{
    const qr=qrcode(0,'M');qr.addData(url);qr.make();
    const image=new Image();image.alt='현재 피드백 한 건의 QR 코드';image.src=qr.createDataURL(5);
    $('image').append(image);$('saveQR').href=image.src;$('saveQR').hidden=$('showQR').hidden=false;
    msg('학생 화면을 먼저 확인한 뒤 개별로 전달하세요.')
   }catch{msg('QR을 만들 수 없습니다. 링크를 복사해 주세요.',true);$('saveQR').hidden=true}
   $('out').scrollIntoView({block:'nearest'})
  }catch(err){msg(err.message,true)}
 };
 $('hide').onclick=()=>{invalidate();$('make').focus()};
 $('showQR').onclick=()=>{
  const image=$('image').querySelector('img');if(!image)return;
  $('board').replaceChildren(image.cloneNode());$('big').showModal()
 };
 $('shut').onclick=()=>$('big').close();
 $('big').onclose=()=>$('board').replaceChildren();
 async function copy(text,ok){
  msg(await NoteLink.copy(text,$('fallback'))?ok:'아래에 선택된 내용을 직접 복사하세요.')
 }
 $('copyURL').onclick=()=>copy($('url').value,'이 학생의 링크를 복사했습니다.');
 $('copy').onclick=()=>{
  try{copy(texts(current()).join('\n'),'피드백 문구를 복사했습니다.')}
  catch(err){msg(err.message,true)}
 };
 $('bulk').onclick=()=>{
  const drafts=[];
  for(const [i,r]of rows.entries()){
   try{drafts.push(texts(r).join(' '))}
   catch(err){select(i);msg((i+1)+'번째 기록을 확인하세요. '+err.message,true);return}
  }
  copy(FeedbackRows.column(drafts),drafts.length+'건을 복사했습니다. 시트의 빈 열 첫 학생 칸에 붙여 넣으세요.');
  $('status').scrollIntoView({block:'nearest'})
 };
 start(null)
})();
