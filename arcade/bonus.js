'use strict';
function catchRatio(r){return r.answer===r.queue[r.i]%4?.235:.105}
function bonusView(k,p,r){
 const acted=r.acted,ready=r.answer>=0,win=!r.foe&&!!r.hp;
 return `<section class="battle capture ${acted?'captured':''}"><div class="field">${sky(k)}
 <div class="hud"><div>${win?'승리 확정':'구조 임무'}</div><b>보너스 · 드론 포획</b><div>◆ +${r.bonusTotal||0}</div></div>
 <div class="littleUfo"><svg viewBox="0 0 132 94" aria-hidden="true"><g stroke="#182744" stroke-width="4"><path d="M32 48V36Q32 8 66 8T100 36V48" fill="#7cfaff"/><path d="M19 43H113L127 58 105 74H25L5 58Z" fill="#ffbf45"/><rect x="42" y="20" width="48" height="21" rx="10" fill="#0b2649"/><path stroke="#9effe2" d="M56 26V35M76 26V35"/><path d="M14 59H118" stroke="#ba6411"/><circle cx="30" cy="59" r="6" fill="white"/><circle cx="66" cy="59" r="7" fill="#91ffbc"/><circle cx="102" cy="59" r="6" fill="white"/></g></svg></div>
 ${acted?`<strong class="caught">${esc(r.log)}</strong>`:`<div class="catchTrack" style="--size:${2*catchRatio(r)*100}%"><div></div><i class="catchDot"></i></div>`}
 </div>${acted?'':`<div class="hint">${ready?'초록 3개 · 정중앙 6개 · 밖 1개':'문제에 맞히면 포획 구역이 넓어져요.'}</div>
 <div class="moves"><button data-cmd="catch" ${ready?'':'disabled'}>지금 포획!</button><button data-cmd="collect" ${ready?'':'disabled'}>안전 회수 · ${ready&&r.answer===r.queue[r.i]%4?3:1}개</button></div>`}</section>`
}
