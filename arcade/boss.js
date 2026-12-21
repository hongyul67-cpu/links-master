'use strict';
// 행동과 정답을 분리. 보스 예고는 전투 명령만 안내한다.
function bossIntent(k,r){
 if(r.mode!==3||r.i%2!==1)return null;
 const id=opponent(k,r);
 const list={
  0:['굴착 돌진',1,'쌍열포'],4:['장갑 돌파',0,'속사포'],8:['용암 장벽',2,'파쇄포'],
  9:r.i%4===1?['압착 펀치',0,'자동 조립']:['가속 난타',1,'연속 타격'],
  10:r.i%4===1?['자기장 봉쇄',3,'기본 전류']:['방전 소용돌이',0,'첫 번째 카드'],
  3:['불꽃 조이기',1,'강철 방어'],7:['톱날 회전',3,'동료 교체'],11:['줄기 채찍',0,types[r.pet]+'탄']
 };
 const [name,counter,label]=list[id];
 return {name,counter,label}
}
function bossWarn(k,r){
 const skill=bossIntent(k,r);
 if(!skill)return '';
 return r.acted?'<i class="bossRing" aria-hidden="true"></i>':
 `<div class="bossWarn">⚠ ${skill.name} · ${k==='forge'?'장갑 +2':'적 공격 +7'}　<em>${skill.label} → 추가 공격 차단 + ${k==='forge'?'방어력 2':'추가 피해 8'}</em></div>`
}
