'use strict';
const retroRelics=['프리즘 조준경','황동 운송 기어','과전류 코일','새벽 운송 배지','푸른 검사 블록','잔광 신호기'];
const retroTools=['탄환 2발 추가','발송 기회 2회 추가','체력 4 추가','차체 보호 1칸','조립 검사 2회 추가','추격기 속도 20% 감소'];
function retroStars(v){
 const mask=Object.values(v?.won||{}).reduce((n,x)=>n|x,0);
 return ramp(5).map(i=>Number(!!(mask&1<<i)))
}
function retroHistory(k,p,list){
 const recent=Object.values(p.retro||{}).flatMap(v=>[v.run,...(v.recent||[]).filter(x=>x.sid!==v.run.sid||x.stage!==v.run.stage)]).filter(x=>x.prize).sort((a,b)=>b.start-a.start);
 if(!recent.length)return '';
 return `<details class="sCard"><summary>조작 게임 완주 기록 · 다시 제출</summary><p>게임별 최근 다섯 판과 현재 판을 남겨요. 같은 장·단계는 가장 최근 결과로 바뀝니다.</p>
 <div class="sNav">${recent.map(r=>{
  const e=list.find(x=>x.sid===r.sid);
  return e?tag(cabinets[r.g][0]+' '+r.stage+'단계 · '+e.row[0],retroPath(k,r.sid,r.g,r.stage,r.tier).slice(6)):''
 }).join('')}</div></details>`
}
function retroGallery(k,p,expanded=false){
 const earned=cabinets.filter((c,i)=>p.retro?.[i]?.wins).length;
 if(!earned&&!expanded)return '';
 const chapter=activeChapter(k,examTracks[k]?.parent||k);
 return `<details class="sCard rCollection" ${expanded?'open':''}><summary>게임 전리품　${earned}/6 · ${esc(saveTitle(k))}</summary>
 ${machineAward(k,p)}<p>${esc(chapter[0])} · 어느 단원에서든 한 번 완주하면 그 게임의 장비를 얻어요. 서로 다른 단계 3개와 5개를 깨면 장비가 진화해요.</p>
 <div class="rGrid">${cabinets.map(([name,,,,icon,col],g)=>{
  const v=p.retro?.[g],r=v?.run,bits=retroStars(v),count=bits.reduce((a,b)=>a+b,0),stage=count===5?3:count>=3?2:count?1:0;
  const a=areaNumber(examTracks[k]?.parent||k),n=(a*2+g)%12;
  const href=r?retroPath(k,r.sid,g,r.stage,r.tier):fieldPath(k);
  return `<a class="rTicket rRank${stage}" href="${href}" style="--ink:${col}">${petArt(n,stage||1,'scout')}<span><small>${icon} ${name}</small><b>${count?retroRelics[g]:'미발견'}</b><small>${bits.map(x=>x?'★':'☆').join('')} ${count?stage+'단계':''}</small></span></a>`
 }).join('')}</div></details>`
}
// 한 임무를 마치면 다음 임무에 쓸 장비를 고른다. 결과를 보고 선택을 바꿀 수 없다.
function retroMod(m,r){
 const mod=r.mods?.[r.wave]||0;
 if(mod===1){
  if(m.g===0)m.shots+=2;
  if(m.g===1||m.g===4)m.tries+=2;
  if(m.g===2)m.life=m.maxLife=14;
  if(m.g===3)m.life++;
  if(m.g===5)m.slow=true
 }
 m.bounty=mod===2;
 return m
}
function retroChoices(r){
 return `<div class="rChoices">${soloButton('r-mod',1,'🛡 '+retroTools[r.g])}${soloButton('r-mod',2,'★ 성공 시 100점 · ◆ 2 추가','prime')}</div>`
}
function retroSetMod(r,n){
 if(!r||r.prize||!r.wave||r.answers[r.wave]!==-1||![1,2].includes(n))return false;
 r.mods??=Array(r.count).fill(0);
 if(r.mods[r.wave])return false;
 r.mods[r.wave]=n;return true
}
