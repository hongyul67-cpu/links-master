'use strict';
const $=s=>document.querySelector(s), app=$('#app'), all=window.CASES;
const groups=['도면·가공','철도차량','용접','금형','배관','전자','로봇'];
const hints=['투상 · 설계 변경 · 측정','위치 · 사진 · 시간 기록','시편 · 개정판 · 판정','공정 순서 · 구멍 배치','구간 길이 · 부품표','신호 · 검증 · 오차','수량 · 점검 이력'];
const palette=['#087f75','#4277ae','#b0732f','#8765ad','#467e8d','#4161ad','#92803d'];
const certs=['철도차량정비기능사','용접산업기사','전자산업기사'];
const clean=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s·.,-]/g,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=(text,hash,active=false)=>'<a class="btn '+(active?'on':'')+'" href="#'+hash+'">'+text+'</a>';
const src=(url,text)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(text)+' ↗</a>';
const btn=(id,label,cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+label+'</button>';
const clk=(id,fn)=>{let el=$('#'+id);if(el)el.onclick=fn};
const fmt=x=>Number(Number(x).toFixed(5));
function art(d,turn,proposed){
 const raw=d.obs[turn],nums=raw.map(Number),[a,b,c,e]=nums;
 const te=(x,y,t,size=17,col='#153d53')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-weight="650" font-size="'+size+'" fill="'+col+'">'+esc(t)+'</text>';
 const ln=(x,y,X,Y,col='#335d74',w=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+col+'" stroke-width="'+w+'" '+extra+'/>';
 const bx=(x,y,w,h,col='#dcecf6',radius=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+col+'" stroke="#325c73" stroke-width="2"/>';
 const circ=(x,y,r,co='white',edge='#136d68')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+co+'" stroke="'+edge+'" stroke-width="2.3"/>';
 const line=(x,y,X,Y)=>ln(x,y,X,Y,'#127568',6);
 let s='',m=d.mode;
 if(m==='plate'){
  const k=Math.min(4.25,390/a),x=(480-a*k)/2,Y=117,h=k*40;
  s+=bx(x,Y-h/2,a*k,h,'#deecfa',0)+te(240,23,'←   '+a+' mm   →',16)+ln(x-10,Y,490-x,Y,'#497c97',1.3,'stroke-dasharray="6 5"');
  for(let [cx,dist] of [[x+k*b,b],[x+k*(a-c),c]]){
   s+=circ(cx,Y,4*k)+ln(cx,Y-24,cx,Y+25)+te(cx,Y+53,'여백 '+dist,15)
  }
  if(Number.isFinite(proposed))s+=circ(x+k*proposed,Y,4*k,'#f8c16765','#b36216');
  s+=te(240,220,'왼쪽 아래 원점  ·  단위 mm',15);
 }else if(m==='view'){
  let k=2.85;
  s+=bx(40,34,a*k,b*k,'#c9e4e2',0)+bx(40,169,a*k,c*k,'#deedf6',0)+bx(330,169,b*k,c*k,'#e5dcf7',0);
  s+=te(40+a*k/2,25,'평면도')+te(40+a*k/2,226,'정면도')+te(330+b*k/2,226,'우측면도');
 }else if(m==='signal'){
  s+=te(32,60,'1')+te(32,150,'0');let prev=145;
  raw.forEach((v,i)=>{let x=55+i*100,y=v==='1'?55:145;s+=ln(x,24,x,170,'#afc1cb',1)+line(x,prev,x,y)+line(x,y,x+100,y)+te(x+50,201,'시점 '+(i+1));prev=y});
 }else if(m==='fillet'){
  let u=18;
  s+=bx(58,168,365,22)+bx(161,16,22,152)+'<path d="M183 168 h'+(a*u)+' L183 '+(168-b*u)+' Z" fill="#53bda8" stroke="#205969" stroke-width="2"/>';
  s+=te(183+a*u/2,215,a+' mm')+te(110,170-b*u/2,b+' mm');
 }else if(m==='ring'||m==='fit'){
  s+=te(240,25,'지름 비교  ·  개념도',15);
  for(let i=0;i<2;i++){
   let x=126+i*225;s+=circ(x,105,61,'#c9e7e4')+circ(x,105,36)+ln(x-63,105,x+63,105);
   s+=te(x,193,raw.length===2?d.cols[i]:i===0?'첫 번째 쌍':'두 번째 쌍',16)+te(x,217,raw.length===2?raw[i]+' mm':raw.slice(i*2,i*2+2).join(' / '),16)
  }
 }else if(m==='pipe'&&raw.length===3&&Number.isFinite(a)){
  s+=line(37,67,250,67)+line(250,67,250,167)+line(250,167,443,167);
  for(let [x,y] of [[37,67],[250,67],[250,167],[443,167]])s+=circ(x,y,6);
  s+=te(139,49,'A · '+a)+te(320,119,'B · '+b)+te(350,201,'C · '+c)+te(95,210,'mm · 개념도',14);
 }else if(m==='bar'&&['D09','D11','K060','K067','K180'].includes(d.id)){
  const [lo,hi]=({D09:[7.98,8.03],D11:[50,55],K060:[7,9],K067:[5.5,6.5],K180:[.44,.5]})[d.id];
  const start=Math.min(lo,...nums),end=Math.max(hi,...nums),X=n=>46+388*(n-start)/(end-start);
  s+=bx(X(lo),46,X(hi)-X(lo),147,'#d1eee7')+te(X(lo),32,d.id==='K180'?'눈금 0.44':lo,15)+te(X(hi),32,hi);
  nums.forEach((n,i)=>{let y=76+46*i;s+=ln(36,y,449,y,'#7b95a1',1)+circ(X(n),y,7,'#184a6b')+te(X(n),y-11,raw[i],15)});
  s+=te(240,219,'위에서부터 관측 순서',14);
 }else{
  const w=440/raw.length,clr=m==='weld'?'#fae8cd':'#dcecf6';
  if(m==='rail'){
   s+=bx(15,34,450,136,'#e1edf3',24)+ln(36,156,442,156,'#27887e',6);
   for(let x of [80,125,350,395])s+=circ(x,185,14,'#c9d5e0','#193d52')
   s+=ln(26,202,454,202);
  }
  if(m==='weld')s+=bx(15,74,450,77,'#e8eeef')+ln(18,155,460,155,'#a46a32',5);
  raw.forEach((val,i)=>{
   let x=20+w*i;s+=bx(x+5,77,w-10,65,clr,7)+te(x+w/2,65,d.cols[i],15)+te(x+w/2,116,val,18);
   if(i<raw.length-1&&['flow','signal'].includes(m))s+=te(x+w,116,'›',22);
  });
  if(m!=='rail')s+=te(240,197,({count:'수량 대조표',time:'시각 · 이력 대조',weld:'시편 · 작업 기록',flow:'원자료 대조',pipe:'계통 기록'})[m]||'원자료  ·  각 항목의 단위 확인',15);
 }
 const label=d.title+' · '+raw.join(' / ');
 return '<div class="art">'+(window.FIG?.svg?window.FIG.svg(480,236,s,{label}):'<svg viewBox="0 0 480 236" role="img" aria-label="'+esc(label)+'">'+s+'</svg>')+'</div>'
}
const memory=new Map(),state=d=>{if(!memory.has(d.id))memory.set(d.id,{side:0,round:[{vals:[],note:''},{vals:[],note:''}]});return memory.get(d.id)};
let previous='home',oldQ='',oldPath='',backTo='';
const field=(d,r,i)=>{
 let opts=d.opts[i]||d.opts[0],val=r.vals[i]??'';
 return '<label>'+d.fields[i]+(opts?'<select required name="f'+i+'"><option value="">선택</option>'+opts.map(t=>'<option '+(t===val?'selected':'')+'>'+t+'</option>').join('')+'</select>':'<input type="number" step="any" required name="f'+i+'" value="'+esc(val)+'">')+'</label>';
};
const explain=(d,i)=>d.fields.map((f,k)=>f+' '+d.ans[i][k]).join(' · ');
const evidence=(d,i)=>d.cols.map((f,k)=>f+' '+d.obs[i][k]).join('　');
const sheet=(d,show=false)=>'<article><small>도면과 기록 실습실　/　'+d.id+'　/　'+d.unit+'</small><h1>'+d.title+'</h1><p>반 ______　번호 ______　활동자 ______　검토자 ______</p><div class="rule">'+d.lead+'</div><p>'+d.q+'</p>'+[0,1].map(i=>{
 const r=state(d).round[i];
 return '<div class="step"><b>'+(i?'2　역할 교대 · B가 기록하고 A가 확인':'1　A가 기록하고 B가 확인')+'</b></div><div class="diagram">'+art(d,i)+'<div><b>원자료</b><p>'+evidence(d,i)+'</p>'+d.fields.map((name,j)=>'<div class="line">'+name+'　'+(show?esc(r.vals[j]||''):'')+'</div>').join('')+'</div></div><p>근거와 짝의 확인　'+(show?esc(r.note):'')+'</p><div class="blank"></div>'
 }).join('')+'<footer>다른 점 한 가지 ____________________　　□ 원자료 확인　□ 역할 교대　□ 보류 사유 확인<br>교실용 가상 사례입니다. 실제 장비 판정이나 자격시험에 사용할 수 없습니다.</footer></article>';
function save(name,txt){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\uFEFF'+txt],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function paper(content){$('#paper').innerHTML=content;window.print()}
function result(d){
 let r=state(d);
 return [d.id+' '+d.title,d.q,...r.round.flatMap((z,i)=>['',i?'B 기록 · A 검토':'A 기록 · B 검토',evidence(d,i),...d.fields.map((x,k)=>x+'  '+(z.vals[k]??'미입력')),'근거  '+z.note,'짝 확인  '+(z.peer?'확인':'미확인'),'수치·분류  '+(z.done?(z.correct?'일치':'다시 확인'):'미검토')])].join('\r\n')
}
const samples=['도면에 60 mm라고 쓰고 1 대 3으로 줄인다면 종이에서는 20 mm지만 표기값은 60입니다.','위치 L과 R의 사진이 필요할 때 L만 두 번 찍었다면 R은 미확인입니다.','기준 시편이 W8인데 사진은 W6이라면 표찰이 일치할 때까지 판정을 보류합니다.','판의 길이가 70 mm이고 오른쪽 끝에서 중심까지 8 mm라면 왼쪽 기준으로는 62 mm입니다.','실측 510 mm에서 기준 500 mm를 빼면 차이는 +10 mm입니다.','전환 순간만 세는 경우 0, 1, 0에서는 0에서 1로 한 번 바뀝니다.','두 항목 합이 17개이고 총 20개라면 3개의 기록을 더 확인합니다.'];
function openCase(d,printMode){
 const z=state(d),i=z.side,r=z.round[i],other=1-i,base=d.group;
 const link=previous==='home'?'group-'+base:previous;
 app.innerHTML='<nav>'+nav('← 뒤로',link)+nav('분야 목록','group-'+base)+'<span class="pill">'+d.id+' · '+groups[base]+'</span>'+btn('blank','A4 활동지')+btn('copy','학생 주소 복사')+'</nav>'+
 '<div class="eyebrow">'+d.unit+(d.cert?'　/　'+d.cert+' 연계':'')+'</div><h1>'+d.title+'</h1>'+
 '<div class="row stage"><span class="active">01　관찰·복습</span><span class="active">02　A 실습</span><span class="'+(i||z.round[1].done?'active':'')+'">03　역할 교대</span><span class="'+(z.round.every(x=>x.done)?'active':'')+'">04　기록 보관</span></div>'+
 '<div class="split"><section><p class="eyebrow">'+(i?'자료 B　/　교대용':'자료 A　/　첫 관찰')+'</p><h2>'+d.lead+'</h2><div id="figure">'+art(d,i)+'</div><div class="obs">'+d.cols.map((t,n)=>'<div><small>'+t+'</small><b>'+d.obs[i][n]+'</b></div>').join('')+'</div>'+
 (d.mode==='plate'?'<details open><summary>중심 위치를 옮겨 보기</summary><label>왼쪽 기준 X　<output id="pos">0</output> mm<input id="move" type="range" value="0" min="0" max="'+d.obs[i][0]+'"></label><small>주황색 원을 옮겨 오른쪽 원과 겹쳐 보세요. 원점과 여백을 확인하고 스스로 기록하세요.</small></details>':'')+
 '<details><summary>같이 복습하자 · 다른 예로 시범</summary><p>'+samples[base]+'</p><p>현재 그림에서 기준이 되는 곳을 짚고, 어떤 원자료와 대조했는지 짝에게 말해 보세요.</p></details>'+
 '<details><summary>관련 자료 · 실습 파일</summary><p>'+src(d.href,d.label)+'<br>'+src('../course-order.html','기존 과목별 수업 순서')+'</p><p class="muted">기존 자료는 선수 개념을 위한 응용입니다. 새 탭을 닫으면 작성하던 장이 유지됩니다.</p>'+btn('raw','원기록 받기')+(d.id==='D04'?'<p>받침판 80 → 88 mm · 두께 6 mm · 교실용 모형</p><div class="bar">'+['A','B'].map(k=>['dxf','stl'].map(ext=>'<a download href="P3-'+k+'.'+ext+'">'+k+' '+(ext==='dxf'?'도면 DXF':'입체 STL')+'</a>').join('　')).join('')+'</div>':'')+'</details></section>'+
 '<section><div class="row apart"><b>'+(i?'B 실습 · A 검토':'A 실습 · B 검토')+'</b>'+(z.round[0].done?btn('switch',i?'A 기록 보기':'역할 교대 → B'):'')+'</div>'+
 '<p class="prompt">'+d.q+'</p><form id="entry"><div class="fields">'+d.fields.map((_,k)=>field(d,r,k)).join('')+'</div>'+
 '<label>결정에 쓴 원자료와 이유<textarea maxlength="240" name="proof" required placeholder="어느 칸의 값이나 기호를 근거로 삼았나요?">'+esc(r.note)+'</textarea></label><label class="check"><input type="checkbox" name="peer" required '+(r.peer?'checked':'')+'>'+(i?'A':'B')+'가 원자료를 짚고 근거를 확인했습니다.</label>'+
 '<div id="alert" role="status"></div>'+(r.done?'':'<button class="primary" id="grade">이번 기록 확인 · 1회</button>')+'</form>'+
 (r.done?'<div class="feedback '+(r.correct?'':'bad')+'"><b>'+(r.correct?'값과 분류가 맞습니다.':'원자료와 다시 비교해 보세요.')+'</b><p>'+explain(d,i)+'</p><small>근거 문장은 짝과 교사가 검토합니다. 입력한 첫 기록은 보존됩니다.</small></div>':'')+
 (r.done&&!i&&!z.round[1].done?btn('swap','역할을 바꿔 B 실습 시작','primary'):'')+
 (z.round.every(x=>x.done)?'<div class="rule"><b>두 사람의 실습 완료</b><p>두 기록에서 달라진 근거를 한 가지씩 말해 보세요.</p>'+btn('answer','기록 파일 받기','primary')+' '+btn('again','새 짝 시작')+'</div>':'')+
 '<p class="muted actions">가상 자료로 연습합니다. 기록은 이 탭에서만 유지됩니다. 탭을 닫기 전에 저장하세요.</p><div id="copymsg" role="status"></div></section></div>';
 const form=$('#entry');
 const capture=()=>{if(!r.done){r.vals=d.fields.map((_,j)=>form.elements['f'+j].value);r.note=form.elements.proof.value;r.peer=form.elements.peer.checked}};
 form.oninput=capture;form.onchange=capture;
 if(r.done)form.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=true);
 form.onsubmit=ev=>{
  ev.preventDefault();if(r.done)return;capture();
  if(r.note.trim().length<3){$('#alert').textContent='판단한 이유를 한 문장으로 적으세요.';return}
  r.correct=r.vals.every((a,j)=>d.opts.length?a===d.ans[i][j]:Math.abs(Number(a)-Number(d.ans[i][j]))<1e-7);
  r.done=true;openCase(d);$('.feedback').scrollIntoView({block:'center'})
 };
 function swap(){z.side=other;openCase(d);window.scrollTo(0,0)}
 clk('swap',swap);clk('switch',swap);
 clk('again',()=>{if(confirm('기록을 저장했나요? 현재 과제의 두 기록을 비우고 새로 시작합니다.')){memory.delete(d.id);openCase(d);window.scrollTo(0,0)}});
 clk('blank',()=>paper(sheet(d)));clk('answer',()=>save(d.id+'-짝기록.txt',result(d)));
 clk('raw',()=>save(d.id+'-원자료.txt',[d.title,d.q,'A　'+evidence(d,0),'B　'+evidence(d,1)].join('\r\n')));
 clk('copy',async()=>{let u=location.href.split(/[?#]/)[0]+'#'+d.id;try{await navigator.clipboard.writeText(u);$('#copymsg').textContent='학생 주소를 복사했습니다.';$('#copy').textContent='복사 완료'}catch{prompt('이 주소를 복사하세요.',u)}});
 if($('#move'))$('#move').oninput=e=>{$('#pos').textContent=e.target.value;$('#figure').innerHTML=art(d,i,+e.target.value)};
 if(printMode){$('#paper').innerHTML=sheet(d);app.innerHTML='<nav>'+nav('← 뒤로',d.id)+btn('printnow','A4 인쇄','primary')+'</nav><section class="preview">'+sheet(d)+'</section>';clk('printnow',()=>paper(sheet(d)))}
}
const evaluations=[
[['설계 구멍 8.2 mm, 축 8.0 mm입니다. 지름 차이는?','0.2 mm','0.1 mm','16.2 mm'],['도면을 절반 크기로 인쇄하면 실제 80 mm의 치수 숫자는?','80','40','160']],
[['D1의 사진 두 장만 있습니다. D2는 어떻게 기록하나요?','미확인','확인','결함'],['기준이 다른 왼쪽과 오른쪽을 비교하기 전에 할 일은?','보는 방향을 통일한다','앞 기록을 지운다','두 조의 평균을 쓴다']],
[['A~D 중 B만 사진이 없습니다. 먼저 할 일은?','B의 근거 요청','전부 승인','B를 결함으로 확정'],['관찰 25 mm에서 점 2개입니다. 100 mm당 개수는?','8','4','2']],
[['폭 90 mm인 판의 오른쪽 끝에서 중심까지 14 mm입니다. 왼쪽 기준 X는?','76','14','104'],['억제된 부품 하나가 있습니다. 부품 수를 판단할 때 먼저 확인할 것은?','억제 상태와 부품표','화면 밝기','파일의 색상']],
[['직선 900 mm와 600 mm의 합은 몇 m인가요?','1.5','15','0.15'],['길이가 확인되지 않은 부속을 포함한 총량은?','추가 확인','직선 합으로 확정','모두 0']],
[['초기 입력 0에서 순서대로 1, 1, 0, 1이면 상승 전환은?','2회','1회','3회'],['기준 3.00과 관측 2.95의 절대 오차는?','0.05','−0.05','0.5']],
[['총 20개 중 분류 15, 보류 3입니다. 확인이 남은 수는?','2','3','5'],['같은 로봇의 점검일이 서로 다르면?','두 이력을 구분한다','하나를 삭제한다','하루로 합친다']]
];
const assessed=new Map();
function exam(g){
 const questions=evaluations[g],old=assessed.get(g);
 const html=questions.map(([question,...o],i)=>'<fieldset><legend>'+(i+1)+'. '+question+'</legend>'+[0,1,2].map(j=>{
 let k=(j+i+g+1)%3;return '<label><input type="radio" required name="e'+i+'" value="'+k+'" '+(old?'disabled '+(old[i]===k?'checked':''):'')+'>'+o[k]+'</label>'}).join('')+(old?'<p class="note">'+(old[i]===0?'맞았습니다.':'다시 확인 · '+o[0])+'</p>':'')+'</fieldset>').join('');
 app.innerHTML='<nav>'+nav('← 뒤로','group-'+g)+'</nav><section><div class="eyebrow">'+groups[g]+' · 단원 마무리</div><h1>개별 형성평가</h1><p>짝 활동을 모두 마치고 혼자 풀어 보세요.</p><form id="quiz">'+html+(old?'<p role="status">2문제 중 '+old.filter(n=>n===0).length+'개 정답</p>':'<button class="primary">한 번 채점하기</button>')+'</form></section>';
 $('#quiz').onsubmit=e=>{e.preventDefault();if(assessed.has(g))return;assessed.set(g,questions.map((_,i)=>+e.target.elements['e'+i].value));exam(g)}
}
function sources(){
 const q=n=>'https://www.q-net.or.kr/cst006.do?artlSeq='+n+'&brdId=Q006&code=1204&cst=Y&gId=&gSite=Q&id=cst00602';
 app.innerHTML='<nav>'+nav('← 뒤로','home')+'</nav><h1>수업에 더 쓸 자료</h1><p>2026. 12. 15. 확인 · 외부 자료는 새 탭에서 열립니다. 여기에 있는 실습 수치와 모형은 수업용으로 새로 만들었습니다.</p><div class="split"><section><h2>시범과 설명</h2>'+
 [['https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/pages/related-resources/drawing_and_sketching/','MIT 공개강의 · 투상과 치수','D01~02　입체를 보고 필요한 뷰를 고릅니다.'],['https://help.autodesk.com/view/fusion360/ENU/?contextId=DWG-TUTORIALS','Autodesk Fusion · 조립도와 부품표','D05　서로 다른 뷰에서 같은 부품을 찾아 번호를 대조합니다.'],['https://help.solidworks.com/2019/korean/SolidWorks/sldworks/c_Dimensions_in_Drawings.htm?id=14.12.17','SOLIDWORKS 2019 · 도면 치수','D04　모델의 치수와 참조 치수를 비교합니다.'],['https://help.solidworks.com/2019/korean/SolidWorks/cworks/c_Working_with_Assemblies.htm','SOLIDWORKS 2019 · 조립품','D06·10　치수 차이와 조립 간섭을 따로 확인합니다.'],['https://www.autodesk.com/learn/ondemand/tutorial/interrogating-the-assembly','Autodesk Fusion · 조립 검사','K135　숨은 부품을 확인하고 조립 상태를 비교합니다.'],['https://pdms.ncs.go.kr/cmn/ncs/pub/retrieveExterContLinkList.do','국가직무능력표준 학습모듈 찾기','기계요소설계, 2D도면작업, 도면검토를 검색합니다.']].map(([u,t,desc])=>'<p>'+src(u,t)+'<br><small>'+desc+'</small></p>').join('')+'</section><section><h2>큐넷에서 원문 확인</h2><p>예시·공개문제이며 실제 시험과 다를 수 있습니다. 열처리·금속재료는 2020년에 게시된 자료입니다. 시험을 준비할 때 적용 시기와 최신 공고를 다시 보세요.</p>'+
 [[5198906,'전산응용기계제도기능사','D01~04'],[5284135,'기계설계산업기사','D04~06'],[5211051,'가스텅스텐아크용접기능사','D07'],[5206699,'컴퓨터응용선반기능사','D08~09'],[5206698,'컴퓨터응용밀링기능사','D08~09'],[5206759,'3D프린터운용기능사','D10'],[5207872,'열처리기능사','D11'],[5206662,'금속재료시험기능사','D12']].map(([n,t,d])=>'<p>'+src(q(n),t)+'　<small>'+d+'</small></p>').join('')+'<p>'+src('https://c.q-net.or.kr/support/noticeDetail.do?nttId=9786','2026년 과정평가형 편성기준')+'</p></section></div>'
}
function home(path){
 const g=Number(path.split('-')[1]),cert=path.startsWith('cert-')?certs[g]:null,isGroup=path.startsWith('group-')&&groups[g],onHome=!cert&&!isGroup;
 const subset=all.filter(d=>onHome||(cert?cert===d.cert:g===d.group));
 app.innerHTML=(onHome?'<div class="eyebrow">학생 PC · 짝 실습 · A4 활동지</div><h1>어떤 실습을 할까요?</h1>':'<nav>'+nav('← 뒤로','home')+'</nav><h1>'+(cert||groups[g])+'</h1>')+
 (onHome?'<div class="group">'+groups.map((name,i)=>'<a class="card" style="--accent:'+palette[i]+'" href="#group-'+i+'"><b>'+name+'　'+all.filter(x=>x.group===i).length+'</b><small>'+hints[i]+'</small></a>').join('')+'<a class="card" href="#sources"><b>수업 참고 자료 ↗</b><small>공개강의 · 도구 도움말 · 큐넷</small></a></div><nav>'+certs.map((s,i)=>nav(s,'cert-'+i)).join('')+'</nav>':cert?'<p class="note">2026년 과정평가형 필수 능력단위와 코드가 일치하는 연습입니다. 자격시험 전체 범위는 공식 기준을 확인하세요.</p>':'<p class="muted">'+hints[g]+'　·　첫 번째 사람이 기록한 뒤 짝과 역할을 바꿉니다.</p>')+
 '<div class="bar"><input type="search" id="find" placeholder="실습 번호 또는 작업 이름 검색" aria-label="실습 검색">'+btn('clear','지우기')+btn('printList','목록 일괄 인쇄')+'</div><b id="count" role="status"></b><div class="grid" id="list"></div>'+
 (isGroup?'<section class="row apart"><div><b>단원 마무리</b><p class="muted">모든 실습 뒤 각자 답하세요.</p></div>'+nav('형성평가 열기','exam-'+g)+'</section>':'')+'<p class="muted">가상 사례를 이용한 관찰과 기록 연습입니다. 학교 장비 작업은 담당 교사의 별도 지도와 승인이 필요합니다.</p>';
 if(oldPath!==path)oldQ='';
 oldPath=path;previous=path;
 const search=$('#find');search.value=oldQ;
 function filter(){
  oldQ=search.value;
  const hits=subset.filter(d=>clean([d.title,d.id,d.unit,d.cert,groups[d.group]].join(' ')).includes(clean(oldQ)));
  $('#count').textContent='실습 '+hits.length+'건';$('#printList').disabled=!hits.length;
  $('#list').innerHTML=hits.map(d=>'<a href="#'+d.id+'" class="card" style="--accent:'+palette[d.group]+'"><span class="id">'+d.id+'　'+groups[d.group]+'</span><b>'+d.title+'</b><small>'+d.unit+(memory.get(d.id)?.round.every(r=>r.done)?' · 완료':'')+'</small></a>').join('')||'<p>검색 결과가 없습니다. 번호나 작업 이름을 확인해 주세요.</p>';
  clk('printList',()=>paper(hits.map(x=>sheet(x)).join('')))
 }
 search.oninput=filter;clk('clear',()=>{search.value='';filter();search.focus()});filter();
}
function render(){
 let path=location.hash.slice(1)||'home',d=all.find(x=>x.id===path.split('-')[0]);
 $('#paper').innerHTML='';document.title=(d?d.id+' '+d.title+' · ':'')+'도면과 기록 실습실';
 if(d)openCase(d,path.endsWith('-print'));
 else if(/^exam-[0-6]$/.test(path))exam(+path.slice(-1));
 else if(path==='sources')sources();
 else home(/^(group-[0-6]|cert-[0-2])$/.test(path)?path:'home');
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render);
window.addEventListener('beforeprint',()=>{if(!$('#paper').innerHTML){const d=all.find(x=>x.id===location.hash.slice(1).split('-')[0]);$('#paper').innerHTML=d?sheet(d):app.innerHTML}});
window.addEventListener('afterprint',()=>{$('#paper').innerHTML=''});
render();
