'use strict';
// 수업의 순서와 범위를 지킨다. 선택 과목과 자격증 연습도 각각 자기 진도만 가져온다.
const routeNames={
 forge:['정찰 포탑','쌍열 파수꾼','강철 성채','비룡 포대','태양 요새','황금 수호성'],
 pulse:['소형 코일','스파크','전류 기사','번개 비룡','자기장 군주','뇌전 지휘자'],
 port:['아기 동료','물결 정찰대','해협 수호대','질풍 항해사','폭풍 기사','대양의 왕']
};
const routeWords={
 forge:[['황동','운철','용암','흑요석','유리','별철','적동','강철'],['광산','절벽','용광로','전초지','모루','성벽','회랑','대장간'],['절단','분쇄','화염','굴착','천공','돌격','중장','단조'],['뿔소','거북','강철벌','드릴','바퀴','망치','철갑','전차']],
 fab:[['광학','무인','주파수','진공','고압','정밀','야간','신호'],['터널','공단','중계소','제어실','검사장','격납고','마당','회전교'],['스캔','압축','전동','광속','자석','회전','궤도','양팔'],['톱니','무한궤도','스패너','발톱','로봇','드론','감시자','집게']],
 pulse:[['번개','자기장','네온','프리즘','폭풍','오로라','광자','자정'],['탑','궤도','전력소','중계기','실험실','정류장','발전소','송전선'],['코일','전격','축전','방전','반전','정전','과열','자력'],['번개벌','전갈','박쥐','마도사','기사','요정','여우','보초']],
 port:[['물안개','파도','노을','산호','해빙','별빛','푸른','바람'],['선착장','절벽','수문','조선소','등대','정비항','섬','만'],['해류','철갑','심해','암초','빙하','폭풍','노을','안개'],['집게','고래','날치','상어','소라','쏠배감펭','가재','해파리']]
};
const routeScenes={
 forge:[0,2,5,4,3,1,2,0],fab:[8,5,7,9,6,3,4,1],pulse:[7,8,6,7,3,8,6,1],port:[9,1,4,5,3,6,2,1]
};
const routeSeals={forge:'포탑 설계도',fab:'도면 조각',pulse:'회로 카드',port:'항해 문장'};
const routeRankNames=()=>routeNames[islandFor(so.k)]||fxNames;
const routeSeal=()=>routeSeals[islandFor(so.k)];
function routeChips(){
 return islandFor(so.k)==='forge'?[['화력','방어력 +1'],['정비','첫 누수 −1'],['축전','매 턴 전력 +1']]:fxChips
}
function routeUnits(k=so.k){
 const list=so.t?.type==='cert'?fieldRows(so):so.entries||[];
 return [...new Set(list.filter(e=>e.scope===k).map(e=>e.u))]
}
function routeSite(e){
 if(!e||!e.scope||!natural(e.u,599))return null;
 const part=islandFor(e.scope),[land,base,first,last]=routeWords[part],u=e.u,h=intSeed(e.scope)%64;
 const id=(h+u*19)%64,i=id%8,j=(id>>3),n=(i+3*j)%8;
 const scene=routeScenes[part][n],body=(i+2*j)%6,tool=j;
 const ids=routeUnits(e.scope),idx=ids.indexOf(u),boss=idx>=0&&(idx===ids.length-1||idx%6===5);
 const place=land[i]+' '+base[j],enemy=first[n]+last[j];
 // 같은 비용 5 기술을 연이어 강요하지 않는다. 세 수를 읽고 대응하면 전력이 순환한다.
 const seq=['012','120','201','021','102','210'][(h+u*5)%6];
 const target=esc(e.name.slice(0,45));
 const order=part==='forge'?'파상 공격을 막고 방어선을 지키자.':part==='pulse'?'다음 속성을 확인하고 카드를 연계하자.':part==='port'?'상성을 읽고 동료를 교대하자.':'적의 예고에 맞춰 설비를 복구하자.';
 return {u,place,enemy,mission:target+' · '+order,scene,body,tool,seq,district:esc(saveTitle(e.scope)),boss,part,h,id}
}
function routeDistricts(a){
 if(so.k==='automation')return factoryDistricts.map(([end,title,goal],i)=>{
  const start=i?factoryDistricts[i-1][0]+1:0,count=ramp(end-start+1).filter(j=>a.marks[start+j]).length;
  return '<div><b>'+title+'</b>　'+count+'/'+(end-start+1)+'<small>'+(count===end-start+1?'✓ ':'')+goal+'</small></div>'
 }).join('');
 const ids=routeUnits();
 return ramp(Math.ceil(ids.length/6)).map(i=>{
  const units=ids.slice(i*6,i*6+6),count=units.filter(u=>a.marks[u]).length;
  return '<div><b>'+(i+1)+'구역</b>'+count+'/'+units.length+'<small>'+(count===units.length?'✓ 구역 복구':'마지막은 보스')+'</small></div>'
 }).join('')
}
function routeInit(site,r,p){
 const f=r.fx,part=site.part,rank=f.rank;
 f.boss=site.boss;f.wave=site.id%3;f.kind=part;
 r.charge=Math.min(9,r.charge+Number(rank>0&&f.chip===2));
 if(part==='forge'){
  f.defense=Math.floor((rank+1)/2)+Number(rank>0&&f.chip===0);
  return
 }
 const mods=inventory(p).rank;
 r.foe=r.max=Math.round(r.count*((part==='pulse'?14:17)+(r.d-1)*3+Number(site.boss)*2+Math.floor((boost(p)+rank+mods[0])*.72)));
 if(part==='port')r.enemy=site.id%3;
 if(part==='pulse'){
  const a=mix([0,4]),b=mix([1,3]),c=mix([2,5]);
  r.cards=mix([a[0],b[0],c[0]])
 }
}
function routePattern(r){
 const f=r.fx;
 return ((f.wave||0)+r.i)%3
}
function routeHit(k,r,n){
 const i=routePattern(r);
 if(k==='forge')return n===[1,0,2][i];
 if(k==='port')return n===3?advantage((r.pet+1)%3,r.enemy)>0:n===1?advantage(r.pet,r.enemy)<0:advantage(r.pet,r.enemy)>0;
 return n<3&&[[0,4],[1,3],[2,5]][i].includes(r.cards[n])
}
function routeHint(k,r){
 const guard=lessonGuard(r);
 return (guard?'연속 정답 방어 · ':'')+routeAdvice(k,r)
}
function routeAdvice(k,r){
 const i=routePattern(r);
 if(k==='forge')return ['일반 · 쌍열포','군집 · 속사포','중장갑 · 파쇄포'][i]+'로 대응';
 if(k==='pulse')return ['노출 · 낙뢰 또는 과부하','전력 부족 · 축전 또는 공진','역류 · 차폐 또는 정비'][i]+' 연계 +7';
 const a=advantage(r.pet,r.enemy);
 return '적 '+types[r.enemy]+' · '+(a>0?'상성 유리 · 공격 +7':a<0?'불리 · 방어로 반격 +7':'동일 · 동료 교체 +7')
}
function routeAct(p,k,r,n){
 const f=r.fx,matched=routeHit(k,r,n),card=r.cards[n];
 if(k==='pulse'&&n<3&&r.charge>=deck[card][2]&&r.answer>=0&&!r.acted){
  // 공격·충전·방어의 세 계열을 항상 한 장씩 유지한다.
  f.swap=[4,3,5,1,0,2][card]
 }
 action(p,k,r,n);
 if(!r.acted)return;
 if(f.swap!=null){r.cards[n]=f.swap;delete f.swap}
 if(matched)f.blocks++;
 if(f.rank&&f.chip===2)r.charge=Math.min(9,r.charge+1);
 if(k==='forge'){
  if(f.rank&&f.chip===1&&r.counter&&!f.fixed){f.fixed=true;r.hp++;r.counter--;r.log='정비 칩 · 누수 1 차단 · '+(r.counter?'기지 체력 −'+r.counter:'방어 성공!')}
  if(r.hp&&r.i===r.count-1)r.foe=0
 }
 if(matched)r.log=(k==='forge'?'배치 성공 · ':k==='pulse'?'카드 연계 · ':'상성 대응 · ')+r.log
}
function routeHero(rank,chip,pet=profiles.port.pet){
 const part=islandFor(so.k);
 if(part==='fab')return fxStick(rank,chip);
 const gold=rank===5?'#ffde65':['#cedaf4','#58e3ff','#8dffb5','#fda4eb','#ff9a47'][rank],accent=['#ff7451','#76d2ff','#76ffb8'][chip];
 const halo=rank>2?'<g style="color:'+gold+'">'+fxGear(80,80,64)+'</g>':'';
 const wings=rank>1?'<path fill="'+gold+'" d="M48 113L8 94L28 87L3 58L41 70L25 26L66 59L88 62L130 26L121 71L156 58L130 88L150 96L112 113Z"/>':'';
 const crown=rank>3?'<path fill="'+gold+'" d="M54 41L40 12L65 24L79 3L96 24L123 12L106 42Z"/><path d="M74 25L80 16L87 25L80 33Z" fill="'+accent+'" stroke-width="2"/>':'';
 let core;
 if(part==='forge')core=`<path d="M39 128L48 74H111L127 128Z" fill="#3e566e"/><path d="M24 127H136V144H24Z" fill="${gold}"/><circle cx="80" cy="75" r="37" fill="${gold}"/>
 <path d="M78 49H145V71H78Z" fill="#7296be"/><path d="M131 45H147V75H131Z" fill="${gold}"/>
 ${rank?'<path d="M86 80H141V97H86Z" fill="#809bad"/><path d="M126 76H143V102H126Z" fill="'+gold+'"/>':''}
 <circle cx="71" cy="76" r="23" fill="#16324b"/><circle class="fxGlow" cx="71" cy="76" r="12" fill="${accent}"/><path d="M63 117H97" stroke="${gold}" stroke-dasharray="2 8"/>`;
 else if(part==='pulse')core=`<g transform="rotate(-19 80 110)"><rect x="31" y="41" width="70" height="90" rx="10" fill="#7d5eb0"/></g><rect x="51" y="35" width="75" height="99" rx="11" fill="${gold}"/><rect x="61" y="46" width="55" height="77" rx="6" fill="#202557"/>
 <path class="fxGlow" d="M91 52L68 88H85L79 115L108 75H92L105 52Z" fill="#ffdc68" stroke="none"/>
 ${rank?'<circle cx="59" cy="66" r="9" fill="'+accent+'"/><circle cx="116" cy="103" r="9" fill="'+accent+'"/>':''}`;
 else core=`<path d="M29 86Q14 110 15 133L57 120Q80 139 106 119L142 128L133 89Z" fill="${gold}"/><circle cx="80" cy="80" r="43" fill="${['#ff9056','#56d0fb','#97e85c'][pet]}"/>
 ${['<path d="M39 92Q10 90 17 54L28 70L44 50L49 81M120 88Q146 79 139 44L128 59L112 48L110 79" fill="#f45645"/>','<path d="M45 94L5 53L49 63M117 94L155 45L115 64" fill="#57cefa"/>','<path d="M77 42Q76 6 42 20Q53 49 77 42Q108 46 121 14Q87 7 77 42" fill="#95e35c"/>'][pet]}
 <path d="M50 75Q80 65 111 75L102 96H59Z" fill="#102642"/><path d="M72 79V86M95 79V86" stroke="#fff" stroke-width="6"/>
 ${rank?'<path d="M44 102L80 114L116 102L103 122H60Z" fill="'+gold+'"/><circle cx="80" cy="118" r="8" fill="'+accent+'"/>':''}`;
 return `<svg class="fxActor routeHero" viewBox="0 0 160 156" aria-hidden="true"><ellipse cx="80" cy="144" rx="53" ry="7" fill="#051b32a0"/><g class="fxBreath" stroke="#0d172f" stroke-width="5" stroke-linejoin="round">${halo}${wings}${core}${crown}</g></svg>`
}
function routeSky(s){
 if(!s.part||s.part==='fab')return '';
 if(s.part==='pulse')return `<g opacity=".75" stroke="currentColor" fill="none"><path stroke-width="4" d="M0 90H225L279 36H471L521 86H791L839 43H1000M0 106H225L259 140H743L770 113H1000"/><path class="fxGlow" d="M170 84L230 48L211 73L293 45M805 96L869 52L840 86L916 54" stroke-width="5"/><circle r="12" cx="279" cy="36"/><circle r="12" cx="770" cy="113"/></g>`;
 if(s.part==='port')return `<path d="M0 91H1000V170H0Z" fill="#145685"/><path d="M0 129H1000V170H0Z" fill="#2577a4"/><g fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="47 73" class="fxBelt">${fxRepeat(6,i=>'<path d="M-120 '+(99+i*11)+'q30 -9 60 0t60 0'+'t60 0'.repeat(19)+'" transform="translate('+i*23+' 0)"/>')}</g><path d="M363 104H427L413 119H375Z" fill="#122d51"/><path d="M389 64V99H417Z" fill="#ffde93"/>`;
 return `<path d="M0 168L182 68L252 114L341 42H382L481 155L642 123L812 58L1000 165" fill="#412644"/><path d="M341 43L299 103L347 73L318 166H383L362 81L404 100L382 43Z" fill="#ff7547"/><path class="fxGlow" d="M348 46L334 78L360 60L345 154" stroke="#ffe261" stroke-width="6" fill="none"/><path d="M0 138L152 98L237 124L387 105L644 148L760 92L814 74L900 118L1000 92V169H0Z" fill="#341e39"/><path d="M0 155L185 147L467 154L825 129L1000 145V168H0Z" fill="#fa8549"/>`
}
