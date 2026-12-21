'use strict';
// 한 번에 한 공정만 시뮬레이션한다. 좌표 단위는 논리 화면 600 × 270, 시간 단위는 초.
const cabinets=[
 ['반사 포격','조준','좌우로 각도를 조절해 빛나는 광석을 모두 깨세요. 벽과 천장에 튕겨도 돼요.','관통탄과 여분 1발','✦','#ffcc65'],
 ['컨베이어 공방','경로 설계','화살표를 눌러 오른쪽으로 돌리세요. 주황 화물을 초록 출구까지 보내면 성공해요.','출발 방향 교정과 발송 1회 추가','⇢','#69f7d3'],
 ['코일 결투','카드 연계','적이 내는 공격을 읽고 카드를 한 장씩 쓰세요. 충전 뒤 방전을 쓰면 큰 피해를 줍니다.','첫 턴 충전 1칸','ϟ','#dba8ff'],
 ['새벽 배송','차선 주행','좌우로 차선을 바꿔 붉은 장애물을 피하세요. 노란 전지를 얻으면 차체가 수리돼요.','차체 내구도 +1','»','#ff8f80'],
 ['금형 조립','공간 퍼즐','부품을 회전하고 옮겨 점선으로 표시한 틀을 정확히 채우세요.','첫 부품 각도 자동 보정','▦','#84deff'],
 ['잔광 순찰','이동 생존','화면을 누르거나 방향키로 움직이세요. 자동포로 추격기를 막고 노란 코어 2개를 회수하세요. 코어를 얻으면 잠깐 무적이에요.','자동포 연사와 보호막 1칸','◎','#9bec8b']
];
const rClamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const rDist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
function rFinish(m,won,note){
 if(m.end)return;
 m.end=won?1:-1;m.note=note;m.live=false
}
function retroModel(g,level,seed,boost){
 const rand=rnd(seed),int=rand;
 const m={g,level,seed,boost,t:0,live:false,end:0,note:'',hits:[],steps:0,points:0};
 if(g===0){
  const xs=toss(ramp(7),rand).slice(0,level+1);
  m.bricks=xs.map(x=>({x:60+80*x,y:39+int(3)*36,hp:1}));
  m.angle=0;m.shots=xs.length+1+Number(boost);m.ball=null;m.trail=[]
 }else if(g===1){
  const w=m.w=4+Math.floor(level/2),h=m.h=3+(level>3);
  const path=[0];let y=0;
  for(let x=0;x<w;x++){
   const target=x===w-1?h-1:int(h);
   while(y!==target){y+=Math.sign(target-y);path.push(x+y*w)}
   if(x<w-1)path.push(x+1+y*w)
  }
  m.goal=w*h-1;m.cells=ramp(w*h).map(()=>-1);m.path=path;
  path.slice(0,-1).forEach((id,i)=>{
   const a=[1,w,-1,-w].indexOf(path[i+1]-id);
   m.cells[id]=(a+(boost&&!i?0:1+int(3)))%4
  });
  m.tries=3+Number(boost);m.at=0;m.visited=[];m.tick=0
 }else if(g===2){
  m.life=m.maxLife=10;m.enemy=m.maxEnemy=6+3*level;m.charge=Number(boost);m.turn=0;m.last=-1;
  m.deck=toss([0,1,2,3],rand);m.pattern=toss([1,3,2,4],rand)
 }else if(g===3){
  m.lane=1;m.px=300;m.life=2+Number(boost);m.objs=[];m.speed=99+level*13;
  let safe=1;
  for(let j=0;j<6+level;j++){
   safe=safe===1?(int(2)?0:2):1;
   for(let i=0;i<3;i++)if(i!==safe||j%3===2)m.objs.push({lane:i,y:6-j*146,good:i===safe,row:j})
  }
  m.finish=-(5+level)*146-56
 }else if(g===4){
  m.parts=toss([[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1],[2,2]],[[0,0],[0,1],[0,2],[1,0],[1,2]]],rand).slice(0,level<3?1:2);
  m.part=0;m.tries=3+Number(boost);m.locks=m.parts.map((p,i)=>({x:3+int(3),y:int(3),angle:int(4)}));
  rPiece(m)
 }else if(g===5){
  m.life=3+Number(boost);m.me={x:300,y:135};m.dest={...m.me};
  m.cool=0;m.reload=0;m.next=0;m.time=7+level;m.kills=0;
  m.mobs=[];m.bolts=[];m.cores=[{x:65+int(100),y:55+int(160)},{x:440+int(100),y:55+int(160)}];
  m.spawns=ramp(48).map((_,i)=>i%2?{x:int(2)?-11:611,y:24+int(235)}:{x:25+int(550),y:int(2)?-10:280});
  m.chip=0
 }
 return m
}
function rShape(m,a){
 let pts=m.parts[m.part];
 for(let i=0;i<a;i++)pts=pts.map(([x,y])=>[-y,x]);
 const left=Math.min(...pts.map(p=>p[0])),top=Math.min(...pts.map(p=>p[1]));
 return pts.map(([x,y])=>[x-left,y-top])
}
function rPiece(m){
 const lock=m.locks[m.part];m.x=0;m.y=1;m.angle=(lock.angle+(!m.part&&m.boost?0:1+m.seed%3))%4
}
function rMovePiece(m,x,y,angle){
 const pts=rShape(m,angle);
 m.x=rClamp(x,0,7-Math.max(...pts.map(p=>p[0])));
 m.y=rClamp(y,0,4-Math.max(...pts.map(p=>p[1])));m.angle=angle
}
function rFit(m){
 const l=m.locks[m.part],goal=rShape(m,l.angle);
 return m.x===l.x&&m.y===l.y&&rShape(m,m.angle).every(([x,y])=>goal.some(([i,j])=>i===x&&j===y))
}
const rCards=['축전','방전','반사판','정비'];
const rAttack=m=>m.pattern[m.turn%4]+(m.level>=4?1:0);
function rDuel(m,i){
 if(i===m.last)return false;
 let hit=0,block=0;const attack=rAttack(m);
 if(i===0){m.charge=Math.min(2,m.charge+1);block=1}
 if(i===1){hit=2+4*m.charge;m.charge=0}
 if(i===2){block=attack;hit=attack;m.charge=Math.min(2,m.charge+1)}
 if(i===3){block=2;m.life=Math.min(m.maxLife,m.life+3)}
 m.last=i;m.turn++;m.enemy=Math.max(0,m.enemy-hit);m.points+=hit*10;
 if(hit)m.hits.push([463,117,m.t,hit]);
 if(!m.enemy){rFinish(m,true,'수호자 격파! 반격까지 차단했어요.');return true}
 const damage=Math.max(0,attack-block);
 m.life=Math.max(0,m.life-damage);m.note=rCards[i]+' · 준 피해 '+hit+' / 받은 피해 '+damage;
 if(damage)m.hits.push([135,118,m.t,damage]);
 if(!m.life)rFinish(m,false,'방어가 뚫렸어요. 강한 공격에는 반사판을 써 보세요.');
 return true
}
function rInput(m,cmd,n=0){
 if(!m||m.end||m.paused)return false;
 if(cmd==='start'&&!m.live&&[3,5].includes(m.g)){m.live=true;return true}
 if(m.g===0&&!m.live){
  if(cmd==='aim')m.angle=rClamp(m.angle+n,-74,74);
  else if(cmd==='fire'){
   const a=m.angle*Math.PI/180;
   m.ball={x:300,y:232,vx:Math.sin(a)*445,vy:-Math.cos(a)*445};m.live=true;m.shots--;m.trail=[]
  }else return false
 }else if(m.g===1&&!m.live){
  if(cmd==='rotate'&&m.cells[n]>=0)m.cells[n]=(m.cells[n]+1)%4;
  else if(cmd==='send'){m.at=0;m.live=true;m.tick=0;m.visited=[];m.tries--;m.note='이송 중'}
  else return false
 }else if(m.g===2&&cmd==='card'&&natural(n,3)){
  if(!rDuel(m,n))return false
 }else if(m.g===3&&cmd==='lane'){
  m.lane=rClamp(m.lane+n,0,2)
 }else if(m.g===4){
  if(cmd==='turn')rMovePiece(m,m.x,m.y,(m.angle+1)%4);
  else if(cmd==='move')rMovePiece(m,m.x+[1,0,-1,0][n],m.y+[0,1,0,-1][n],m.angle);
  else if(cmd==='fit'){
   if(rFit(m)){
    m.points+=120;
    if(m.part===m.parts.length-1)rFinish(m,true,'금형 검사 합격!');
    else{m.part++;rPiece(m);m.note='첫 부품 고정 · 다음 금형을 맞추세요.'}
   }else if(!--m.tries)rFinish(m,false,'조립 검사 실패 · 회전과 위치를 맞춰 보세요.');
   else m.note='점선과 겹치지 않는 칸이 있어요.'
  }else return false
 }else if(m.g===5&&cmd==='walk'){
  m.dest={x:rClamp(n.x,13,587),y:rClamp(n.y,15,255)}
 }else return false;
 m.steps++;return true
}
function rConveyor(m){
 const at=m.at,d=m.cells[at],to=at+[1,m.w,-1,-m.w][d];
 m.visited.push(at);
 if(to===m.goal&&Math.abs(at%m.w-to%m.w)<=1){m.at=to;m.points+=m.visited.length*25;rFinish(m,true,'화물 도착!');return}
 if(!(m.cells[to]>=0)||Math.abs(at%m.w-to%m.w)>1||m.visited.includes(to)){
  m.live=false;m.note='이송 중단 · 빨간 칸의 방향을 바꾸세요.';
  if(!m.tries)rFinish(m,false,'발송 횟수를 다 썼어요.')
 }else m.at=to
}
function rRicochet(m,dt){
 const b=m.ball;
 b.x+=dt*b.vx;b.y+=dt*b.vy;
 if(b.x<8||b.x>592){b.x=rClamp(b.x,8,592);b.vx*=-1}
 if(b.y<8){b.y=8;b.vy=Math.abs(b.vy)}
 for(const v of m.bricks){
  if(!v.hp||Math.abs(b.x-v.x)>38||Math.abs(b.y-v.y)>19)continue;
  v.hp=0;m.points+=100;m.hits.push([v.x,v.y,m.t,0]);
  if(!m.boost){
   if(Math.abs(b.x-dt*b.vx-v.x)>38)b.vx*=-1;else b.vy*=-1
  }
 }
 if(m.bricks.every(v=>!v.hp))rFinish(m,true,'광석 채굴 완료!');
 else if(b.y>270){
  m.ball=null;m.live=false;
  if(!m.shots)rFinish(m,false,'탄이 떨어졌어요. 남은 광석을 조준하세요.')
 }
}
function rDrive(m,dt){
 const dy=dt*m.speed;m.finish+=dy;
 m.px+=(160+140*m.lane-m.px)*Math.min(1,dt*18);
 for(const v of m.objs){
  v.y+=dy;
  if(!v.used&&v.y>=208){
   v.used=true;
   if(m.lane!==v.lane)continue;
   m.hits.push([m.px,215,m.t,0]);
   if(v.good){m.life=Math.min(4,m.life+1);m.points+=100}
   else if(!--m.life){rFinish(m,false,'배송차가 멈췄어요. 길이 열린 차선을 먼저 보세요.');return}
  }
 }
 if(m.finish>=213){m.points+=m.life*50;rFinish(m,true,'마감 전에 도착했어요!')}
}
function rTowards(p,q,d){
 const len=rDist(p,q)||1,f=Math.min(1,d/len);
 p.x+=(q.x-p.x)*f;p.y+=(q.y-p.y)*f
}
function rArena(m,dt){
 const p=m.me;m.cool-=dt;m.reload-=dt;m.next-=dt;
 rTowards(p,m.dest,dt*203);
 if(m.next<=0&&m.chip<m.spawns.length){
  m.mobs.push({...m.spawns[m.chip++]});m.next=.87-m.level*.085
 }
 if(m.reload<=0&&m.mobs.length){
  const close=m.mobs.reduce((a,b)=>rDist(a,p)<rDist(b,p)?a:b);
  m.bolts.push({...p,target:close});m.reload=m.boost?.38:.56
 }
 for(const b of m.bolts){
  rTowards(b,b.target,dt*365);
  if(rDist(b,b.target)<10&&!b.target.dead){
   b.target.dead=true;m.hits.push([b.x,b.y,m.t,0]);m.points+=20;m.kills++
  }
 }
 for(const enemy of m.mobs){
  if(enemy.dead)continue;
  rTowards(enemy,p,dt*(49+m.level*10)*(m.slow?.8:1));
  if(rDist(enemy,p)<19&&m.cool<=0){
   m.life--;m.cool=1.05;enemy.dead=true;
   if(!m.life){rFinish(m,false,'순찰 중 파손됐어요. 크게 원을 그리며 이동하세요.');return}
  }
 }
 m.mobs=m.mobs.filter(e=>!e.dead);m.bolts=m.bolts.filter(b=>!b.target.dead);
 m.cores=m.cores.filter(c=>{if(rDist(c,p)>24)return true;m.points+=80;m.cool=Math.max(m.cool,1.25);return false});
 m.time-=dt;
 if(m.time<=0)rFinish(m,!m.cores.length,m.cores.length?'두 코어를 모두 수집해야 해요.':'코어를 무사히 회수했어요!')
}
function rTick(m,dt){
 if(m.end||m.paused)return;
 m.t+=dt;m.hits=m.hits.filter(v=>m.t-v[2]<.38);
 if(!m.live)return;
 if(m.g===0){
  m.trail.push([m.ball.x,m.ball.y]);if(m.trail.length>11)m.trail.shift();
  while(dt>0&&m.live){const t=Math.min(dt,1/150);rRicochet(m,t);dt-=t}
 }else if(m.g===1){
  m.tick+=dt;
  while(m.tick>=.21&&m.live){m.tick-=.21;rConveyor(m)}
 }else if(m.g===3)rDrive(m,dt);
 else if(m.g===5)rArena(m,dt)
}
