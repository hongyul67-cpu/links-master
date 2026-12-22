'use strict';
const rGridBox=m=>({w:Math.min(88,530/m.w),h:Math.min(70,246/m.h)});
function rCell(m,i){
 const {w,h}=rGridBox(m);
 return [300+(i%m.w-(m.w-1)*.5)*w,135+(Math.floor(i/m.w)-(m.h-1)*.5)*h,w-6,h-6]
}
function rPaint(c,m,pets){
 const mint='#73f8d1',red='#ff736a',gold='#ffdc6b',navy='#071933',ice='#f2faff',ink=cabinets[m.g][5];
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h))};
 const line=(x,y,u,v,col,w=2)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 const txt=(s,x,y,n=21,col=ice)=>{c.font='bold '+n+'px system-ui';c.fillStyle=col;c.textAlign='center';c.fillText(s,x,y)};
 const orb=(x,y,r,col)=>{c.beginPath();c.fillStyle=col;c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const sprite=(im,i,x,y,size)=>{
  if(!im.complete||!im.naturalWidth){orb(x,y,size*.36,ink);return}
  const w=im.naturalWidth/4,h=im.naturalHeight/3;
  c.drawImage(im,w*(i%4),h*Math.floor(i/4),w,h,x-size/2,y-size/2,size,size)
 };
 const core=(x,y)=>{c.save();c.translate(x,y);c.rotate(.785);box(0,0,26,26,'#d27b32');box(-2,-2,21,21,gold);box(-3,-3,10,10,ice);c.restore()};
 const dart=(x,y)=>{box(x,y+2,32,19,'#bd394e');box(x,y-4,24,18,red);box(x,y,20,7,navy);box(x-5,y,4,4,ice);box(x+5,y,4,4,ice);box(x-10,y+11,4,4,gold);box(x+10,y+11,4,4,gold)};
 c.clearRect(0,0,600,270);box(300,135,600,270,m.g===2?'#02132940':'#021329b8');
 if(m.g!==2){
  for(let x=0;x<=600;x+=30)line(x,0,x,270,'#bcd6ff11',1);
  for(let y=0;y<=270;y+=30)line(0,y,600,y,'#bcd6ff11',1)
 }
 if(m.g===0){
  for(const b of m.bricks)if(b.hp){
   box(b.x,b.y+3,68,27,'#914d47');box(b.x,b.y,66,25,ink);box(b.x,b.y,56,17,'#d97835');box(b.x-10,b.y-9,38,3,ice);txt('◆',b.x,b.y+5,14,ice)
  }
  for(const x of [4,596])box(x,135,6,270,'#77b1ff');
  const a=m.angle*Math.PI/180;
  if(!m.live)for(let i=1;i<29;i++){
   let x=300+Math.sin(a)*i*11,y=232-Math.cos(a)*i*11;
   if(y<8)break;
   if(x<8)x=16-x;if(x>592)x=1184-x;orb(x,y,2.6,m.boost?mint:ice)
  }
  line(300,242,300+32*Math.sin(a),242-32*Math.cos(a),ink,14);
  box(300,253,70,17,'#3a6075');box(300,247,56,10,mint);orb(300,241,11,ice);
  if(m.ball){m.trail.forEach(([x,y],i)=>orb(x,y,i/2,ink+'aa'));orb(m.ball.x,m.ball.y,8,ice)}
  txt(m.angle+'°',393,258,20);txt('● × '+m.shots,72,255,21,ink)
 }else if(m.g===1){
  m.cells.forEach((v,i)=>{
   const [x,y,w,h]=rCell(m,i),bad=!m.live&&m.visited.length&&i===m.at;
   const color=i===m.goal?mint:bad?red:m.visited.includes(i)?gold:v>=0?'#7d9bb8':'#243758';
   box(x,y,w,h,color);box(x,y,w-5,h-5,v<0?'#15263a':'#21395a');
   if(i===m.goal)txt('출구',x,y+8,21,mint);
   else if(v>=0){
    c.save();c.translate(x,y);c.rotate(v*Math.PI/2);
    for(let z=-25;z<18;z+=10)box(z+Math.floor(m.t*30)%10,0,4,h-14,'#334f72');
    line(-17,0,15,0,ice,5);line(15,0,3,-12,ice,5);line(15,0,3,12,ice,5);c.restore()
   }else txt('×',x,y+7,24,'#536581')
  });
  const [x,y,w,h]=rCell(m,m.at);
  box(x-w/2+7,y-h/2+8,20,18,gold);box(x-w/2+7,y-h/2+8,4,18,'#d58143')
 }else if(m.g===2){
  for(const [x,im,index,life,full,col] of [[130,pets.hero,pets.n,m.life,m.maxLife,mint],[470,pets.foe,pets.b,m.enemy,m.maxEnemy,red]]){
   const hurt=m.hits.some(v=>Math.abs(v[0]-x)<26&&m.t-v[2]<.23);
   box(x,33,206,32,navy);box(x-96+life/full*96,33,life/full*192,20,col);txt(life+' / '+full,x,40,18,navy);
   if(life){orb(x,207,37,navy+'aa');sprite(im,index,x+(hurt?Math.sin(m.t*94)*10:0),136+Math.sin(m.t*3+index)*5,143)}
  }
  box(300,124,120,70,navy);txt('다음 공격',300,116,18);txt('⚡ '+rAttack(m),300,145,23,gold);
  box(300,245,600,50,navy+'eb');txt('축전 '+('◆'.repeat(m.charge)+'◇'.repeat(2-m.charge)),132,251,20,mint);txt(landscapes[pets.b][2],463,251,19,ice)
 }else if(m.g===3){
  box(300,135,420,270,'#15233c');for(const x of [88,512])box(x,135,7,270,mint);
  for(const x of [230,370])for(let y=m.t*m.speed%44-44;y<277;y+=44)box(x,y,4,24,'#a6b9cf');
  if(m.finish>0)for(let i=0;i<20;i++)box(100+i*21,m.finish,21,14,i%2?navy:ice);
  for(const b of m.objs)if(!b.used&&b.y> -38){
   const x=160+b.lane*140,y=b.y;
   if(b.good)core(x,y);
   else{box(x,y,95,30,'#702646');box(x,y-5,90,24,red);for(let i=-30;i<=30;i+=20)line(x+i-4,y+2,x+i+5,y-12,ice,6)}
  }
  const x=m.px;
  box(x,225,54,51,navy);box(x,221,41,65,mint);box(x,220,35,36,'#1684a5');box(x,215,30,15,navy);
  for(const s of [-1,1]){box(x+14*s,191,10,6,ice);box(x+12*s,256,7,8+Math.sin(29*m.t)*6,gold)}
  for(let j=0;j<4;j++)txt('♥',42,50+j*37,28,j<m.life?red:'#647499');
  txt(Math.max(0,Math.ceil((213-m.finish)/m.speed))+'초',555,45,21)
 }else if(m.g===4){
  const cell=(i,j,col,edge)=>{const x=125+50*i,y=35+50*j;box(x,y,46,46,col);box(x,y-18,37,4,edge)};
  for(let y=0;y<5;y++)for(let x=0;x<8;x++)cell(x,y,'#19304c','#264869');
  const l=m.locks[m.part];
  for(const [i,j]of rShape(m,l.angle)){
   cell(i+l.x,j+l.y,'#675635',gold);c.strokeStyle=gold;c.lineWidth=3;c.setLineDash([6,5]);c.strokeRect(103+(i+l.x)*50,13+(j+l.y)*50,44,44);c.setLineDash([])
  }
  for(const [i,j]of rShape(m,m.angle))cell(i+m.x,j+m.y,'#329bd9c9',ice);
  txt('부품',51,55,19);txt((m.part+1)+'/'+m.parts.length,51,85,24,mint);
  txt('검사',550,55,19);txt(m.tries+'회',550,85,22,gold)
 }else{
  for(const p of m.cores)core(p.x,p.y+Math.sin(m.t*5)*4);
  for(const b of m.bolts)orb(b.x,b.y,6,gold);
  for(const e of m.mobs)dart(e.x,e.y);
  const p=m.me;if(rDist(m.dest,p)>6)txt('＋',m.dest.x,m.dest.y+7,25,mint);
  orb(p.x,p.y,22,m.cool>0?red:'#8bffed80');sprite(pets.hero,pets.n,p.x,p.y,49);
  box(300,16,324,31,navy+'df');txt('♥ '+m.life+'　 ◈ '+(2-m.cores.length)+'/2　 '+Math.max(0,m.time).toFixed(1)+'초',300,23,20,ice)
 }
 for(const [x,y,t,dmg] of m.hits){
  const age=m.t-t;
  for(let j=0;j<8;j++)box(x+Math.cos(.785*j)*age*110,y+Math.sin(.785*j)*age*110,6,6,j%2?ice:gold);
  if(dmg)txt('−'+dmg,x,y-29-age*72,33,gold)
 }
}
function rControls(m){
 const btn=(cmd,n,title,off=false,cls='')=>`<button type="button" data-r="${cmd}" data-val="${n}" class="${cls}" ${off?'disabled':''}>${title}</button>`;
 if(m.paused)return btn('pause',0,'계속하기',false,'prime');
 if(m.g===0)return btn('aim',-10,'◀ 10°',m.live)+btn('aim',-2,'−2°',m.live)+btn('fire',0,'발사',m.live,'prime')+btn('aim',2,'+2°',m.live)+btn('aim',10,'10° ▶',m.live);
 if(m.g===1)return btn('send',0,'화물 발송 · '+m.tries+'회',m.live,'prime');
 if(m.g===2)return m.deck.map(i=>btn('card',i,`<b>${rCards[i]}</b><small>${i===m.last?'한 턴 쉼':['충전 1 · 방어 1','공격 '+(2+4*m.charge),'반사 '+rAttack(m)+' · 충전','회복 3 · 방어 2'][i]}</small>`,i===m.last,'rCard c'+i)).join('');
 if(m.g===4)return ['→','↓','←','↑'].map((x,i)=>btn('move',i,x)).reverse().join('')+btn('turn',0,'회전')+btn('fit',0,'조립',false,'prime');
 return (m.g===3?btn('lane',-1,'◀ 왼쪽')+btn('lane',1,'오른쪽 ▶'):'')+(m.live?btn('pause',0,'일시 정지'):btn('start',0,m.g===3?'배송 출발':'순찰 시작',false,'prime'))
}
function retroMount(){
 const cv=$('#retroCanvas');if(!cv)return;
 const {arc:r,k,p,pack,machine:m,hash,id}=so,canvas=cv.getContext('2d'),ctrl=$('#rControls'),note=$('#rState'),over=$('#rOverlay');
 canvas.scale(2,2);canvas.imageSmoothingEnabled=false;
 const pets={hero:new Image(),foe:new Image(),n:r.scout,b:areaNumber(id)*2+(r.stage+r.wave)%2};
 pets.hero.src=['scouts','rangers','champions'][scoutStage(p.field.levels[r.scout])-1]+'.webp';pets.foe.src='sentinels.webp';
 const can=()=>cv.isConnected&&hash===location.hash&&profiles[k]===p&&!loading;
 const picked=r.answers[r.wave]>=0,keys=new Set();
 const show=()=>{
  const val=picked?rControls(m):'';
  if(ctrl.dataset.mark!==val){ctrl.innerHTML=val;ctrl.dataset.mark=val}
  note.textContent=m.paused?'잠시 멈춤':m.note||['화면을 눌러 조준하거나 각도 버튼을 쓰세요.','주황 상자가 출발점이에요. 화살표를 눌러 바꿔요.','반사판은 공격을 되돌리고 충전해요.','방향키 또는 차선 버튼을 쓰세요.','파란 부품을 노란 점선에 맞추세요.','노란 코어 두 개를 모두 찾으세요.'][m.g];
  over.innerHTML=m.paused?'<b>Ⅱ 일시 정지</b>':picked?'':r.wave&&!r.mods?.[r.wave]?'<b>장비 선택 ↓</b>':'<b>아래 문제를 풀어 출동하세요 ↓</b>'
 };
 if(!picked){cv.style.touchAction='auto';note.hidden=true}
 function act(cmd,n){
  if(!can()||!picked||m.end)return;
  if(cmd==='pause'&&m.live){m.paused=!m.paused;keys.clear()}
  else if(!rInput(m,cmd,n))return;
  show()
 }
 ctrl.onclick=e=>{const b=e.target.closest('[data-r]');if(b&&!b.disabled)act(b.dataset.r,+b.dataset.val)};
 function touch(e){
  if(!picked||m.end||m.paused)return;
  const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*600/b.width,y=(e.clientY-b.top)*270/b.height;
  if(m.g===0)act('aim',Math.round(Math.atan2(x-300,Math.max(10,232-y))*180/Math.PI)-m.angle);
  if(m.g===1)for(let i=0;i<m.cells.length;i++){const [cx,cy,w,h]=rCell(m,i);if(Math.abs(cx-x)<w/2&&Math.abs(cy-y)<h/2)act('rotate',i)}
  if(m.g===3)act('lane',Math.round((x-160)/140)-m.lane);
  if(m.g===5)act('walk',{x,y})
 }
 cv.onpointerdown=e=>{if(picked){cv.setPointerCapture(e.pointerId);touch(e)}};
 cv.onpointermove=e=>{if(e.buttons&&[0,5].includes(m.g))touch(e)};
 const abort=new AbortController(),opts={signal:abort.signal};
 window.addEventListener('keydown',e=>{
  if(!picked||!can()||m.end||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  const i=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
  if(i<0)return;
  e.preventDefault();keys.add(i);
  if(m.g===0&&i%2===0)act('aim',i?-2:2);
  if(m.g===3&&i%2===0&&!e.repeat)act('lane',i?-1:1);
  if(m.g===4)act('move',i)
 },opts);
 window.addEventListener('keyup',e=>keys.delete(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key)),opts);
 const pause=()=>{keys.clear();if(m.live&&!m.paused&&[3,5].includes(m.g))act('pause',0)};
 window.addEventListener('blur',pause,opts);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},opts);
 let last=0,idle=0;
 function frame(time){
  if(!can()){abort.abort();return}
  const dt=last?Math.min(.05,(time-last)/1000):0;last=time;
  if((!picked||m.paused||!m.live&&m.g!==2&&!m.hits.length)&&idle++%6){requestAnimationFrame(frame);return}
  if(m.live&&document.querySelector('dialog[open]'))pause();
  if(m.g===5&&m.live&&keys.size&&!m.paused){
   m.dest={x:rClamp(m.me.x+20*(Number(keys.has(0))-Number(keys.has(2))),13,587),y:rClamp(m.me.y+20*(Number(keys.has(1))-Number(keys.has(3))),15,255)}
  }
  const live=m.live;
  rTick(m,dt);rPaint(canvas,m,pets);
  if(m.end){
   abort.abort();if(!retroClaim(p,pack,r,m))return;
   p.last=hash;save(k);ring(m.end>0);
   note.hidden=m.end>0;note.textContent=m.note;ctrl.innerHTML='';over.innerHTML=`<b>${m.end>0?'★ '+m.note:'다시 도전해요'}</b>${soloButton('r-again',0,m.end<0?'같은 문제로 조작 재도전':r.prize?'✓ 게임 완료 · 제출과 다음 단원':'다음 임무 ›','prime')}`;
   return
  }
  if(live!==m.live)show();
  requestAnimationFrame(frame)
 }
 show();requestAnimationFrame(frame)
}
