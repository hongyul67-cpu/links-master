'use strict';
// 대표 게임의 과목별 진도. 과목별 저장소 안에 숫자 기록만 남긴다.
const fxLevels=[0,7,24,64,150,320],fxNames=['견습공','정비사','강화 기사','비행 기사','동력 대장','황금 명장'];
const fxChips=[['타격','공격 +3'],['보호','받는 피해 −5'],['축전','매 턴 전력 +1']];
const fxRank=x=>fxLevels.filter(n=>x>=n).length-1;
function fxValidData(a){
 return a==null||a&&natural(a.xp)&&natural(a.chip,2)&&a.marks&&typeof a.marks==='object'&&!Array.isArray(a.marks)
  &&Object.entries(a.marks).every(([key,n])=>/^(0|[1-9]\d{0,2})$/.test(key)&&key<600&&natural(n,3)&&n>0)
}
function fxValidRun(f){
 return f==null||f&&natural(f.u,599)&&(f.kind==null||['forge','pulse','port'].includes(f.kind)&&natural(f.wave,2)&&natural(f.defense||0,4)&&typeof f.boss==='boolean')&&natural(f.rank,5)&&natural(f.chip,2)&&natural(f.blocks,16)
  &&(f.move==null||natural(f.move,2))&&(f.reward==null||natural(f.reward,99)&&natural(f.to,5)&&natural(f.stars,3)&&natural(f.best,3))
}
function fxStats(p){
 if(p.island?.factory)return p.island.factory;
 // 이전 버전에서 이미 완주한 단원도 첫 별과 경험치를 이어 받는다.
 const marks={};
 for(const e of fieldRows(so))if(e.scope===so.k&&p.island?.won?.[e.sid])marks[e.u]=1;
 return {marks,xp:Object.keys(marks).length*4,chip:0}
}
function fxEquip(n){
 if(!so.data||!natural(n,2))return;
 const p=so.p,stats=fxStats(p);
 if(fxRank(stats.xp)<1)return;
 stats.chip=n;(p.island??={won:{}}).factory=stats;
 save(so.k);paintSolo();
 const box=$('.fxLocker');if(box)box.open=true
}
function fxStart(pack,r,account){
 const site=factorySite(pack.e);if(!site)return;
 const p=profiles[pack.e.scope],stats=fxStats(p);
 p.island.factory=stats;
 const rank=fxRank(stats.xp);
 r.fx={u:site.u,rank,chip:stats.chip,blocks:0};
 if(site.part&&site.part!=='fab')return routeInit(site,r,account);
 // 훈련은 항상 도움이 되지만 고강화 장비로 한 번에 끝나지 않도록 초반 전투력을 완만하게 반영한다.
 const extra=fxTraining(account)+rank*2;
 r.max=r.foe=Math.round(r.count*([20,24,27][r.d]+(r.count===8?3:0)+Math.floor(extra*.74)+(site.boss?2:0)));
 r.charge=2+(rank>0&&stats.chip===2?1:0)
}
function fxAward(p,r){
 const f=r.fx;if(!f||f.reward!=null)return;
 const a=fxStats(p),old=a.marks[f.u]||0,win=!!r.hp&&!r.foe;
 const stars=1+Number(win)+Number(r.points*4>=r.count*3);
 const reward=bwPlus(r.bench)+1+r.points+Number(r.d===2&&r.points>=r.count/2)*2+Number(win)*2+(old?0:3);
 a.xp+=reward;a.marks[f.u]=Math.max(old,stars);p.island.factory=a;
 Object.assign(f,{reward,stars,best:a.marks[f.u],to:fxRank(a.xp),first:!old,improved:old<stars})
}
function fxTraining(p){
 return Math.min(30,p.gear)+boost(p)+2*inventory(p).rank[0]
}
function fxRound(s,r){
 const weak=+s.seq[r.i%s.seq.length],rage=s.boss&&r.i>=r.count/2;
 const name=['돌진','장갑 전개','충전 포격'][weak];
 const attack=[24,15,27][weak]+(r.d-1)*4+(rage?5:0);
 return {weak,name,attack,rage}
}
function fxMove(p,s,r,n){
 const {weak,attack}=fxRound(s,r),{rank,chip}=r.fx;
 const counter=n===weak;
 const buff=rank*2+(rank&&chip===0?3:0)+fxTraining(p)+(r.burst||0)+(r.combo>=3?4:0);
 const base=[11,21,34][n]+buff+(counter?[9,10,9][n]:0)-(weak===1&&!counter?8:0);
 const dmg=r.practice?.[r.i]===-1?Math.max(1,Math.floor(base*.35)):base;
 const shield=inventory(p).rank[2]+(rank&&chip===1?5:0);
 const hit=Math.max(0,attack-shield-(counter?[24,7,27][n]:0));
 return {cost:[0,3,5][n],label:['회피 조립','연속 타격','과속 생산'][n],dmg,hit,counter}
}
function fxAct(p,s,r,n){
 if(!natural(n,2)||r.acted||r.answer<0||bonusRound(r))return;
 const m=fxMove(p,s,r,n),f=r.fx;
 if(r.charge<m.cost)return;
 f.move=n;f.blocks+=Number(m.counter);r.charge-=m.cost;
 if(!n)p.coins+=10;
 if(f.rank&&f.chip===2)r.charge=Math.min(9,r.charge+1);
 r.acted=true;r.foe=Math.max(0,r.foe-m.dmg);
 r.counter=r.foe?m.hit:0;r.dmg=m.dmg;r.hp=Math.max(0,r.hp-r.counter);
 r.log=(m.counter?['돌진 회피','장갑 파괴','포격 차단'][n]+'! · ':'')+'피해 '+m.dmg+' · '+(!r.foe?'승리!':!r.hp?'구조 드론 출동':r.counter?'받은 피해 '+r.counter:'무피해')+(n===0?' · 코인 +10':'')
}
function fxStars(n){return '<span class="fxStars" aria-label="별 '+n+'개">'+'★'.repeat(n)+'<i>'+'☆'.repeat(3-n)+'</i></span>'}
function fxProgress(a){
 const rank=fxRank(a.xp),next=fxLevels[rank+1];
 return `<div class="fxProgress"><b>${routeRankNames()[rank]} · ${rank+1}단계</b><progress max="${next?next-fxLevels[rank]:1}" value="${next?a.xp-fxLevels[rank]:1}"></progress><small>${next?'다음 진화까지 '+(next-a.xp)+' XP':'최종 진화'} · ${a.xp} XP</small></div>`
}
function fxLocker(p){
 const a=fxStats(p),rank=fxRank(a.xp),marks=Object.values(a.marks);
 return `<details class="fxLocker"><summary>${routeHero(rank,a.chip)}${fxProgress(a)}<b>성장 · 장비</b><span>${routeSeal()} ${marks.length}/${routeUnits().length}　★ ${marks.reduce((x,y)=>x+y,0)}</span></summary>
 <div class="fxContents"><div class="fxCount">${routeSeal()} ${marks.length}/${routeUnits().length}　★ ${marks.reduce((x,y)=>x+y,0)}</div><div class="fxLine">${routeRankNames().map((name,i)=>'<div class="'+(i>rank?'locked':i===rank?'current':'')+'">'+routeHero(i,a.chip)+'<b>'+name+'</b><small>'+fxLevels[i]+' XP</small></div>').join('')}</div>
 <p>완주 +1 · 정답마다 +1 · 새 단원 +3 · 승리 +2 · 심화 절반 이상 정답 +2 · 실습 통과 +3 (도움 사용 시 +1)</p>
 <b>장비 칩　<small>${rank?'다음 판부터 적용':'첫 진화 후 선택 가능'}</small></b>
 <div class="fxChips">${routeChips().map(([name,effect],n)=>soloButton('i-chip',n,(rank&&a.chip===n?'✓ ':'')+name+' · '+effect,rank&&a.chip===n?'prime':'',!rank||n===a.chip)).join('')}</div>
 <p>단원마다 완주, 전투 승리, 정답률 75% 이상에 별 하나씩. 한 판에서 모은 가장 많은 별을 기록해요.</p>
 <div class="fxRegions">${routeDistricts(a)}</div></div></details>`
}
function fxUnit(e){
 const s=factorySite(e);if(!s)return '';
 const n=fxStats(profiles[e.scope]).marks[e.u]||0;
 return `<div class="fxUnit ${s.boss?'boss':''}" style="--fc:${fxPalette(s)[3]};--fb:${fxPalette(s)[1]}">${fxEnemy(s)}<div><small>${s.boss?'보스 · ':''}${s.place}</small><b>${s.enemy}</b></div>${fxStars(n)}</div>`
}
function fxPreview(s,p){
 const a=fxStats(p),rank=fxRank(a.xp);
 return `<div class="fxPreview">${fxBackdrop(s,'launch')}<div class="fxTop"><div><small>${WORLDS[islandFor(so.k)][1]}　/　${s.district}</small><h2>${s.place}</h2></div>${fxStars(a.marks[s.u]||0)}</div>
 <div class="fxLeft">${routeHero(rank,a.chip)}</div><div class="fxRight">${fxEnemy(s)}</div><div class="fxTags"><span>${routeRankNames()[rank]} · ${rank+1}단계</span><span>${s.boss?'보스 · ':''}${s.enemy}</span></div></div>`
}
function fxArena(s,p,r){
 if(bonusRound(r)||r.shot>=0)return bonusView('fab',p,r).replace(sky('fab'),fxBackdrop(s,'loot'));
 const f=r.fx,{weak,name,attack,rage}=fxRound(s,r),ready=r.answer>=0&&!r.acted;
 const hp=(name,h,m)=>`<div><b>${name} <span>${h}/${m}</span></b><progress max="${m}" value="${h}"></progress></div>`;
 const moves=ramp(3).map(n=>{
  const m=fxMove(p,s,r,n),lock=r.charge<m.cost;
  const detail=!ready?['돌진 회피 · 코인 +10','장갑 파괴','포격 차단'][n]:'피해 '+m.dmg+' · '+(lock?'전력 부족':r.foe<=m.dmg?'결정타':m.hit?'받음 '+m.hit:'무피해');
  return soloButton('i-act',n,`<b>${m.counter?'<i>대응</i> ':''}${m.label} <span>⚡${m.cost}</span></b><small>${detail}</small>`,m.counter?'fxWeak':'',!ready||lock)
 }).join('');
 const warn=ready?r.practice[r.i]<0?'오답 · 공격력 35% · 대응으로 피해를 줄여요':'정답 · 적의 기술에 대응하세요':'정답이면 전력 +3 · 오답이면 +1';
 return `<section class="battle fxArena ${r.acted?'struck move'+f.move:''} ${r.counter?'ouch':''} ${s.boss?'boss':''}">
 <div class="fxScreen">${fxBackdrop(s)}
 <div class="fxMeters">${hp(routeRankNames()[f.rank],r.hp,100)}<div>${s.place}<small>${r.acted?(!r.foe?'전투 승리':!r.hp?'전투 종료':'행동 완료'):(rage?'폭주 · ':'')+name+' '+attack}</small></div>${hp((s.boss?'보스 ':'')+s.enemy,r.foe,r.max)}</div>
 <div class="fxLeft">${routeHero(f.rank,f.chip)}</div><div class="fxRight ${!r.foe?'vanish':''}">${fxEnemy(s)}</div>
 ${r.acted?'<i class="fxBolt"></i><b class="fxNum">−'+r.dmg+'</b>'+(r.counter?'<b class="fxNum back">−'+r.counter+'</b>':''):''}
 <div class="fxFoot"><span>⚡ ${r.charge}/9 · 훈련 +${p.gear}${f.rank?' · '+fxChips[f.chip][0]:''}</span><button class="upgrade" data-solo="i-gear" data-i="0"></button></div></div>
 <div class="fxHint"><b>${r.acted?esc(r.log):warn}</b>${!r.acted?soloButton('i-power',0,r.used?'사용 완료':'✦ '+Math.min(2,r.focus)+'/2 '+powerText('fab',islandContext(so.k).s),'',!ready||r.used||r.focus<2):''}</div>
 ${r.acted?'':'<div class="fxMoves">'+moves+'</div>'}</section>`
}
function fxResult(p,e,r){
 const f=r.fx;if(!f?.reward)return '';
 const a=fxStats(p),s=factorySite(e),evolved=f.to>f.rank;
 const next=nextGameFor(e)?.next,site=factorySite(next);
 const head=evolved?'진화 성공! '+routeRankNames()[f.rank]+' → '+routeRankNames()[f.to]:f.first?'새 '+routeSeal()+' 획득':f.improved?'최고 기록 갱신':'훈련 완료';
 return `<div class="fxResult ${evolved?'evolve':''}">${routeHero(f.to,f.chip)}<div><b>${head}　+${f.reward} XP</b>
 <small>${s.place} · ${s.enemy}　${fxStars(f.stars)} · 대응 ${f.blocks}회</small>${fxProgress(a)}</div>
 ${site?'<div class="fxNext">'+fxEnemy(site)+'<span>다음 현장<b>'+site.place+' · '+site.enemy+'</b></span></div>':''}</div>`
}
