'use strict';
// 한 과목의 전투만으로 세 기체를 모두 기록한다.
const rivalNames=['드릴벌','스프링눈','회로박쥐','불꽃집게','황동코뿔소','유압전갈','방전해파리','톱날상어','용광로거북','강철너클','폭풍가오리','덩굴사슴벌레'];
const rivalClass=['roll','leap','hover','scuttle','rush','scuttle','float','swim','roll','rush','hover','scuttle'];
function opponent(k,r){
 const tier=k==='forge'?r.i%3:k==='port'?(r.acted?r.target??r.enemy:r.enemy):r.mode===3?2:r.mode===1?1:0;
 return WORLDS[k][5]+tier*4
}
function opponentSprite(i){
 // 기체별 외곽이 다른 그림에서 이웃한 칸의 잔상을 가린다.
 const clip=['0 0 12% 0','0 0 10% 0','0 0 12% 0','0 0 9% 0','0 1% 0 0','0 4% 0 0','0 0 0 0','0 0 0 0','0 2% 0 0','0 0 0 0','0 0 0 0','0 0 0 0'];
 const x=[0,33.33,66.67,100][i%4],y=[0,45,94][Math.floor(i/4)];
 return `<i class="bot adversary ${rivalClass[i]}" role="img" aria-label="${rivalNames[i]}" style="background-position:${x}% ${y}%;clip-path:inset(${clip[i]})"></i>`
}
function recordWin(k,p,r){
 const world=COURSES[k]?.part;
 if(!world||!r.hp||r.foe)return;
 const mask=r.encounters||1<<opponent(world,r);
 p.foes??={};r.discoveries=[];
 for(const i of ramp(3)){
  const n=4*i+WORLDS[world][5];
  if(!(mask&(1<<n)))continue;
  if(!p.foes[n])r.discoveries.push(rivalNames[n]);
  p.foes[n]=(p.foes[n]||0)+1
 }
}
function rivalGuide(k,p){
 const world=COURSES[k]?.part;if(!world)return '';
 const hints=world==='forge'?['일반 웨이브','군집 웨이브','중장갑 웨이브']:world==='port'?['불꽃 속성','물결 속성','덩굴 속성']:['기본 훈련 · OX','현장 출동','단원 보스'];
 return `<div class="sectionTitle"><h2>${saveTitle(k)} 상대 도감</h2><small>이 과목에서 승리하면 만난 기체가 기록됩니다.</small></div><div class="sOpponents">${ramp(3).map(i=>{
 const n=i*4+WORLDS[world][5],wins=p.foes?.[n]||0;
 return `<a class="sCard ${wins?'discovered':'unknown'}" href="#${world}/${k}">${opponentSprite(n)}<h3>${rivalNames[n]}</h3><small>${hints[i]}</small><b>${wins?'★ '+wins+'승':'도전 ›'}</b></a>`
 }).join('')}</div>`
}
