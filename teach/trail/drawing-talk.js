/* 교과 수업 심화. 강의가 열린 상태에서만 원래 그림을 참고용으로 표시한다.
   수업 슬라이드와 평가, 인쇄, 과제의 내용과 순번은 수정하지 않는다. */
let library;
const css=`
:host{color-scheme:light}
*{box-sizing:border-box}
dialog{border:none;background:#f1f6fb;color:#132f47;padding:0;max-height:94dvh;max-width:none;width:min(1160px,95vw);border-radius:18px;box-shadow:0 20px 90px #071c3455;font:500 clamp(17px,1.5vw,25px)/1.6 "Malgun Gothic",system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere;overscroll-behavior:contain}
dialog::backdrop{background:#031426bf}
header{display:flex;align-items:center;gap:16px;padding:17px 24px;color:white;background:#10304b}
header>div{flex:1}header small{color:#9de8d9}small{font-size:.76em;font-weight:bold;letter-spacing:.01em}
h2{margin:2px 0 0;font-size:1.09em;line-height:1.4}
button,summary{cursor:pointer;font:inherit;font-weight:700}
button{border:1px solid #75b7c6;border-radius:10px;color:white;background:#164361;padding:8px 16px;font-size:.83em}
button:focus-visible,summary:focus-visible{outline:3px solid #ed9821;outline-offset:3px}
article{display:grid;gap:18px;padding:22px}
article.two{grid-template-columns:minmax(0,42fr) minmax(0,58fr);align-items:start}
figure{margin:0;background:white;border:1px solid #d9e5ed;border-radius:12px;padding:12px;display:grid;gap:9px;position:sticky;top:12px}
img{display:block;width:100%;height:auto;max-height:52dvh;object-fit:contain}
figcaption{font-size:.74em;color:#46607b}
main{display:grid;gap:13px}
section{background:white;border-radius:13px;border:1px solid #d9e5ed;padding:15px 19px}
section>small{color:#266784;display:block;margin-bottom:5px}
h3,p{margin:0}h3{font-size:1.1em;line-height:1.48}
section+section p{margin:3px 0}
section:last-child{background:#e2f4ef;border-color:#b0dbd1;color:#134844}
section:last-child>small{color:#13665e}
details{margin-top:12px}
summary{background:#14655e;color:#fff;display:list-item;border-radius:9px;padding:8px 13px;width:fit-content;font-size:.9em}
details[open] p{margin-top:13px;font-weight:600}
footer{text-align:right;padding:0 22px 20px}footer button{background:#fff;color:#1b4258}
@media(max-width:780px){article,article.two{display:flex;flex-direction:column;gap:10px;padding:11px;align-items:stretch}header{padding:12px 15px;gap:6px}figure{width:100%;position:static}img{max-height:25dvh}h2{font-size:1em}section{padding:11px 14px}button{padding:7px 11px}main{gap:10px}}
@media print{dialog{display:none}}
`;
function currentDrawing(){
 const svg=document.querySelector('#bp-in .bp-fig svg');
 if(!svg)return;
 const copy=svg.cloneNode(true);
 copy.querySelectorAll('script,foreignObject,animate,set,animateMotion,animateTransform').forEach(el=>el.remove());
 if(!copy.hasAttribute('viewBox')){
  const w=parseFloat(copy.getAttribute('width')),h=parseFloat(copy.getAttribute('height'));
  if(!(w&&h))return;
  copy.setAttribute('viewBox','0 0 '+w+' '+h);
 }
 copy.removeAttribute('width');copy.removeAttribute('height');
 const img=new Image();img.alt='현재 수업의 참고 그림';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy));
 return img;
}
function el(tag,label){
 const node=document.createElement(tag);
 if(label)node.textContent=label;
 return node;
}
function button(label,fn){
 const b=el('button',label);b.type='button';b.onclick=fn;return b;
}
export async function showExample(origin,page,slide,load){
 if(document.getElementById('drawing-talk-host'))return;
 const data=await(library ||= load().catch(err=>{library=null;throw err}));
 const id=data.pages[page]?.[slide];
 const entry=data.cases[id-1];
 if(!entry)throw Error('범위 밖 수업');
 if(!origin.isConnected||!origin.getClientRects().length||document.getElementById('drawing-talk-host'))return;
 if(slide!=='*'&&document.getElementById('bp-sheet-button')?.dataset.trailSlide!==slide)return;
 const [unit,level]=entry,subject=data.stories?entry[3]:'제도 수업';
 const [job,explain,ask,reason]=data.stories?data.stories[entry[2]]:entry.slice(2);
 const host=el('div');host.id='drawing-talk-host';
 const root=host.attachShadow({mode:'open'}),dlg=el('dialog'),header=el('header');
 const close=()=>dlg.close(),title=el('div'),head=el('h2',unit);
 head.id='topic';dlg.setAttribute('aria-labelledby','topic');
 title.append(el('small',subject+'   /   '+level),head);
 header.append(title,button('닫기',close));
 const body=el('article'),main=el('main');
 const image=slide!=='*'&&currentDrawing();
 if(image){
  const fig=el('figure');
  fig.append(el('small','현재 장의 그림'),image,el('figcaption','그림은 원래 수업 자료입니다. 계산할 때는 예시에 주어진 값을 쓰세요.'));
  image.onerror=()=>{fig.remove();body.classList.remove('two')};
  body.className='two';body.append(fig);
 }
 function block(label,content){const card=el('section');card.append(el('small',label),content);main.append(card);return card}
 if(data.stories){
  const terms=entry[4],panel=el('div');
  for(const [term,meaning] of terms){
   const p=el('p');p.append(el('b',term),document.createTextNode('　'+meaning));panel.append(p);
  }
  block('이 단원의 핵심 비교',panel);
 }
 block(data.stories?'01　과목 적용 사례':'01　상황 제시',el('h3',job));
 block('02　칠판에서 설명하기',el('p',explain));
 const q=block('03　조건을 바꿔 묻기',el('h3',ask)),fold=el('details'),summary=el('summary','풀이 보기');
 fold.append(summary,el('p',reason));
 fold.ontoggle=()=>{summary.textContent=fold.open?'풀이 접기':'풀이 보기';if(fold.open)fold.scrollIntoView({block:'nearest'})};
 q.append(fold);body.append(main);
 const footer=el('footer');footer.append(button('보던 장으로 돌아가기',close));
 dlg.append(header,body,footer);
 dlg.onclose=()=>{host.remove();if(origin.isConnected)origin.focus({preventScroll:true})};
 dlg.onkeydown=evt=>evt.stopPropagation();
 dlg.onclick=evt=>{if(evt.target===dlg&&evt.clientX!==0){const r=dlg.getBoundingClientRect();if(evt.clientX<r.left||evt.clientY<r.top||evt.clientX>r.right||evt.clientY>r.bottom)close()}};
 root.append(el('style',css),dlg);
 (document.fullscreenElement||document.body).append(host);
 try{dlg.showModal()}catch(e){host.remove();throw e}
}
