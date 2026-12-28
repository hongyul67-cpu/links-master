'use strict';
// 두 원본과 경험치는 그대로 둔다. 합성 설계도와 특화는 과목 기록 안에만 존재한다.
const titles=['견습','숙련','명장'];
const signatures=[
 ['토크 해머',30,0,0],['터빈 장벽',10,22,0],['별빛 용접',18,0,13],['자력 반전',20,12,0],
 ['코일 폭주',32,0,0],['정밀 조립',16,6,10],['궤도 관측',22,10,0],['온기 충전',12,0,20],
 ['혜성 분사',34,0,0],['시간 태엽',14,18,0],['성운 비행',25,7,0],['황금 브레스',26,0,8]
];
const mixNames=['터빈덕','토끼등껍질','자석토','코일펭','꼬리팡','라쳇문','구름문어','여우카','나선꼬리','날개달팽이','용뿔올빼미','기어오리'];
const mixBonus=['회수 부품 +2','두 동료 경험치 +3','별 판정 여유 +2','수호자전 첫 보호막 +8'];
const fusionFee=8,trainFee=5;
const hasRecipe=(p,i)=>!!((p.fusions||0)&(1<<i));
const duo=i=>[i,(i+1)%12];
const isFused=p=>p.hybrid!=null&&p.hybrid!==-1&&p.active===p.hybrid&&hasRecipe(p,p.hybrid);
const hasMix=(p,n)=>isFused(p)&&p.hybrid%4===n;
const partnerName=p=>isFused(p)?mixNames[p.hybrid]:crewNames[p.active];
const partnerArt=(p,cls='')=>isFused(p)?petArt(p.hybrid,personal(p),'hybrid '+cls):petArt(p.active,personal(p),cls);
const specialOf=p=>personal(p)>1?p.paths?.[p.active]||0:0;
function validGrowth(p){
 if(p.paths!=null&&(!Array.isArray(p.paths)||p.paths.length!==12||!p.paths.every(v=>natural(v,2))))return false;
 if(!natural(p.fusions??0,4095))return false;
 for(let i=0;i<12;i++)if(hasRecipe(p,i)&&duo(i).some(n=>p.xpPet[n]<0))return false;
 return p.hybrid==null||p.hybrid===-1||natural(p.hybrid,11)&&isFused(p)
}
function growthNotice(p,i,before){
 const after=stageOf(p.xpPet[i]);if(before===after||typeof document.getElementById!=='function')return;
 const k=Object.keys(profiles).find(key=>profiles[key]===p);
 if(!k)return;
 requestAnimationFrame(()=>{
  if(profiles[k]!==p||!document.querySelector('main'))return;
  const strip=document.createElement('aside');strip.className='evoNews';strip.setAttribute('role','status');
  strip.innerHTML=`${petArt(i,before)}<b>→</b>${petArt(i,after)}<div><strong>${crewNames[i]} · ${titles[after-1]} 진화!</strong><small>${after===2?'공격형과 수호형을 바꿀 수 있어요.':signatures[i][0]+' 기술이 열렸어요.'}</small><a href="#solo/${k}/growth/${i}">진화 보기 ›</a></div><button aria-label="진화 알림 닫기">×</button>`;
  strip.querySelector('button').onclick=()=>strip.remove();
  // 완주 화면을 그린 다음에 진화해도 다음 단원이나 과제 제출 위치를 밀지 않는다.
  const main=document.querySelector('main');
  const actions=main.querySelector('.gameContinue,.resultStep')||main.querySelector('.assignment');
  if(actions)actions.after(strip);
  else main.prepend(strip);
  ring(true)
 })
}
function gainCompanion(p,amount,exercise=false){
 const plus=!exercise&&hasMix(p,1)?3:0;
 const grant=(i,n)=>{const old=stageOf(p.xpPet[i]);p.xpPet[i]+=n;growthNotice(p,i,old)};
 grant(p.active,amount+plus);
 if(!exercise&&isFused(p))grant(duo(p.active)[1],Math.ceil(amount/2)+plus)
}
function canForge(p,i){
 return natural(i,11)&&duo(i).every(n=>p.xpPet[n]>=0)&&(hasRecipe(p,i)||p.metal>=fusionFee)
}
function forgePair(p,i){
 if(!canForge(p,i))return false;
 if(!hasRecipe(p,i)){p.metal-=fusionFee;p.fusions=(p.fusions||0)|(1<<i)}
 p.hybrid=i;p.active=i;return true
}
function spendTraining(p,i){
 if(i!==p.active||p.metal<trainFee||personal(p)===3)return false;
 p.metal-=trainFee;gainCompanion(p,12,true);return true
}
function choosePath(p,i){
 if(![1,2].includes(i)||personal(p)<2)return false;
 (p.paths??=Array(12).fill(0))[p.active]=i;return true
}
function skillDesc(i){
 const [name,hit,shield,heal]=signatures[i];
 return name+' · '+['피해 '+hit,shield?'방어 '+shield:'',heal?'회복 '+heal:''].filter(Boolean).join(' · ')
}
const starterChoice=p=>!p.xp&&!p.wins&&!p.duel&&!p.voyage&&!p.study&&!p.fusions&&p.xpPet.filter(x=>x>=0).length===1&&p.xpPet[p.active]===0&&p.active<4;
function chooseStarter(p,i){
 if(!starterChoice(p)||!natural(i,3))return false;
 p.xpPet[p.active]=-1;p.active=i;p.xpPet[i]=0;return true
}
function starterMenu(p){
 if(!starterChoice(p))return '';
 return `<details class="sCard"><summary>첫 동료 선택 · 현재 ${partnerName(p)}</summary><small>처음 활동하기 전에는 한 명을 무료로 고를 수 있어요. 나머지 동료는 부품으로 영입하세요.</small><div class="evoSelect firstCrew">${ramp(4).map(i=>soloButton('starter',i,petArt(i)+'<b>'+crewNames[i]+'</b><small>'+['부품 추가','과목 경험치','동료 경험치','별 판정 여유'][i]+'</small>',i===p.active?'sActive':'',i===p.active)).join('')}</div></details>`
}
function companionLinks(k,p){
 return starterMenu(p)+`<div class="crewButtons"><a href="#solo/${k}/growth">${partnerArt(p)}<span><b>동료 진화</b><small>${partnerName(p)} · ${titles[personal(p)-1]}</small></span></a>
 <a href="#solo/${k}/fusion">${petArt(isFused(p)?p.hybrid:0,1,'hybrid')}<span><b>합성 연구소</b><small>설계도 ${ramp(12).filter(i=>hasRecipe(p,i)).length}/12</small></span></a></div>`
}
function growthPage(){
 const {p,k,root,param}=so,i=param!==''&&natural(+param,11)?+param:p.active;
 const x=p.xpPet[i],st=stageOf(x),ready=x>=0,on=p.active===i&&ready,next=st===1?32:100;
 const guide=st===1?'경험치 32에서 숙련 장비와 특화가 열립니다.':st===2?'경험치 100에서 명장 장비와 고유 기술이 열립니다.':'최종 진화 완료 · 수호자전에서 정답을 맞힌 뒤 고유 기술을 쓸 수 있습니다.';
 return `<section class="sCard evoPanel"><div class="row"><h1>${crewNames[i]}의 진화</h1>${tag('합성 연구소',k+'/fusion')}${tag('도감',k+'/crew')}</div>
 <div class="evoSteps">${titles.map((name,t)=>`<div class="${ready&&t+1===st?'current':''}">${petArt(i,t+1,ready&&t+1===st?'float':'')}<b>${t+1} · ${name}</b><small>${!ready||st<t+1?'미리 보기':t+1===st?'현재 단계':'달성'} · ${[0,32,100][t]} XP</small></div>`).join('')}</div>
 ${ready?`<div class="row"><b>${x} XP</b><meter value="${Math.min(100,x)}" max="${next}"></meter>${st<3?'다음 진화까지 '+(next-x)+' XP':''}</div><p>${guide}</p>`:'<p>먼저 이 과목의 부품으로 영입하세요.</p>'}
 <div class="row">${on?st<3?soloButton('training',i,'훈련 +12 XP · ◆ 5','prime',p.metal<5):'':soloButton('buddy',i,ready?'함께하기':'영입 · ◆ '+heroPrice(i),'prime',!ready&&p.metal<heroPrice(i))}
 ${tag('미니게임',k+'/games')}${k!=='solo'?tag('탐험 지도',k+'/map'):''}</div>
 <h3>숙련 특화</h3><p>지도 수호자전에 적용됩니다. 전투가 시작되면 다음 판부터 바뀌어요.</p>
 <div class="row">${[1,2].map(n=>soloButton('style',n,(p.paths?.[i]===n?'✓ ':'')+(n===1?'공격형 · 정답 피해 +4':'수호형 · 매 턴 방어 +4'),p.paths?.[i]===n?'sActive':'',!on||st<2)).join('')}</div>
 <b class="sGold">명장 기술　${skillDesc(i)}</b><small>${isFused(p)?'합성 중에는 첫 동료의 기술을 사용합니다. 개인 훈련은 첫 동료에게만 적용돼요.':'경험치는 수업, 전투, 시험과 탐험에서도 모을 수 있어요.'}</small></section>
 <div class="evoSelect">${crewNames.map((n,j)=>`<a href="${root}/growth/${j}" class="${i===j?'sActive':''}">${petArt(j,stageOf(p.xpPet[j]),p.xpPet[j]===-1?'grey':'')}<small>${n}</small></a>`).join('')}</div>`
}
function fusionPage(){
 const {p,k,root}=so,i=so.recipe??(isFused(p)?p.hybrid:p.active);
 const [a,b]=duo(i),known=hasRecipe(p,i),on=isFused(p)&&p.hybrid===i;
 const base=j=>`<div>${petArt(j,stageOf(p.xpPet[j]),p.xpPet[j]===-1?'grey':'')}<b>${crewNames[j]}</b>${p.xpPet[j]===-1?soloButton('recruit',j,'영입 ◆ '+heroPrice(j),'',p.metal<heroPrice(j)):'<small>경험치 '+p.xpPet[j]+'</small>'}</div>`;
 return `<section class="sCard evoPanel"><div class="row"><h1>합성 연구소</h1>${tag('동료 진화',k+'/growth')}${tag('도감',k+'/crew')}</div>
 <p>두 동료를 영입하고 부품 8개로 설계도를 만드세요. 두 동료는 그대로 남고, 만든 설계도는 이 과목에서 계속 쓸 수 있어요.</p>
 <div class="mixStage ${on?'mixLive':''}">${base(a)}<strong>＋</strong>${base(b)}<strong>→</strong><div>${petArt(i,1,'hybrid float')}<b>${mixNames[i]}</b><small>${on?'함께하는 중':known?'보유':'미리 보기'}</small></div></div>
 <b class="sGold">${mixBonus[i%4]}</b><small>회수와 별 효과는 미니게임에 적용됩니다. 활동 경험치는 첫 동료가 전부, 두 번째 동료가 절반을 받아요.</small>
 <div class="row">${on?soloButton('unmix',i,'합성 풀기'):soloButton('combine',i,known?'다시 합성 · 무료':'합성하기 · ◆ 8','prime',!canForge(p,i))}
 ${tag('부품 모으기',k+'/games')}${k!=='solo'?tag('탐험 시작',k+'/map'):''}</div></section>
 <div class="sectionTitle"><h2>합성 설계도 ${ramp(12).filter(j=>hasRecipe(p,j)).length}/12</h2></div>
 <div class="evoSelect">${mixNames.map((name,j)=>soloButton('recipe',j,petArt(j,1,'hybrid '+(hasRecipe(p,j)?'':'grey'))+'<b>'+name+'</b><small>'+(hasRecipe(p,j)?'★ 보유':canForge(p,j)?'합성 가능':'조합 보기')+'</small>',i===j?'sActive':'')).join('')}</div>`
}
function growthAction(cmd,i){
 const {k,p,root}=so;
 if(cmd==='recipe'){so.recipe=i;paintSolo();scrollTo(0,0);return}
 if(cmd==='starter'){if(!chooseStarter(p,i))return;toast('첫 동료로 '+partnerName(p)+' 선택!')}
 else if(cmd==='training'){if(!spendTraining(p,i))return}
 else if(cmd==='style'){if(!choosePath(p,i))return}
 else if(cmd==='combine'){
  if(!forgePair(p,i))return;
  toast(mixNames[i]+' 합성 완료!');ring(true)
 }else if(cmd==='unmix'){p.hybrid=-1;toast('두 동료가 원래 모습으로 돌아왔어요.')}
 else if(cmd==='recruit'){
  if(p.xpPet[i]!==-1||p.metal<heroPrice(i))return;
  so.recipe??=isFused(p)?p.hybrid:p.active;p.metal-=heroPrice(i);p.xpPet[i]=0
 }else if(cmd==='buddy'){if(!buyFriend(p,i))return}
 else return;
 if(!p.last)p.last=root+'/'+so.mode;
 save(k);paintSolo()
}
