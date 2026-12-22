'use strict';
function catchRatio(r){return (r.practice?.[r.i]!=null?r.practice[r.i]>=0:r.answer===r.queue[r.i]%4)?.235:.105}
let useMotion=typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion:reduce)').matches;
function chargePuzzle(r){
 const a=2+(r.queue[r.i]+r.i*3)%7,b=1+(r.queue[0]+r.i*2)%6;
 return {a,b,order:[b,b+1,b+2,b+3].map((_,i)=>b+((i+r.i+a)%4))}
}
function bonusView(k,p,r){
 const {a,b,order}=chargePuzzle(r);
 const acted=r.acted,ready=r.answer>=0,win=!r.foe&&!!r.hp;
 return `<section class="battle capture ${acted?'captured':''}"><div class="field">${sky(k)}
 <div class="hud"><div>${win?'승리 확정':'구조 임무'}</div><b>보너스 · 드론 포획</b><div>◆ +${r.bonusTotal||0}</div></div>
 <div class="littleUfo"><svg viewBox="0 0 132 94" aria-hidden="true"><g stroke="#182744" stroke-width="4"><path d="M32 48V36Q32 8 66 8T100 36V48" fill="#7cfaff"/><path d="M19 43H113L127 58 105 74H25L5 58Z" fill="#ffbf45"/><rect x="42" y="20" width="48" height="21" rx="10" fill="#0b2649"/><path stroke="#9effe2" d="M56 26V35M76 26V35"/><path d="M14 59H118" stroke="#ba6411"/><circle cx="30" cy="59" r="6" fill="white"/><circle cx="66" cy="59" r="7" fill="#91ffbc"/><circle cx="102" cy="59" r="6" fill="white"/></g></svg></div>
 ${acted?`<strong class="caught">${esc(r.log)}</strong>`:!useMotion?`<strong class="caught">충전 목표 ${a+b}　·　${a} ＋ ?</strong>`:`<div class="catchTrack" style="--size:${2*catchRatio(r)*100}%"><div></div><i class="catchDot"></i></div>`}
 </div>${acted?'':`<div class="hint">${!useMotion?(ready?'목표에 맞는 전력을 더하세요. 성공 6개 · 실패 1개':'문제를 풀고 드론 충전에 도전하세요.'):ready?'초록 3개 · 정중앙 6개 · 밖 1개':'문제에 맞히면 포획 구역이 넓어져요.'}</div>
 <div class="moves">${useMotion?`<button data-cmd="catch" ${ready?'':'disabled'}>지금 포획!</button>`:order.map(value=>`<button data-cmd="charge" data-val="${value}" ${ready?'':'disabled'}>+${value}</button>`).join('')}<button data-cmd="collect" ${ready?'':'disabled'}>안전 회수 · ${ready&&r.answer===r.queue[r.i]%4?3:1}개</button></div>`}</section>`
}
