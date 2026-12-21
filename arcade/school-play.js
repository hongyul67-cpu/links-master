'use strict';
const levelsSchool={base:'개념 복습',h1:'고1 적용',h2:'고2 분석',h3:'고3 실전',book:'🔒 원문'};
const tierName=t=>levelsSchool[t||'base'];
const schoolDefault=k=>schoolNCS[k]?'h3':'h2';
function caseView(q){
 const table=q.table;
 const row=(r,tag)=>'<tr>'+r.map(x=>'<'+tag+'>'+esc(String(x))+'</'+tag+'>').join('')+'</tr>';
 return (q.cond?`<div class="schoolCond">${esc(q.cond)}</div>`:'')+(table?`<div class="schoolTable" tabindex="0"><table><thead>${row(table.head,'th')}</thead><tbody>${table.rows.map(x=>row(x,'td')).join('')}</tbody></table></div>`:'')
}
function schoolNav(k,sid,tier,g,stage){
 const v=vaultFor(k);
 return `<section class="schoolNav"><b>학습 난이도</b><nav>${Object.entries(levelsSchool).filter(([key])=>key!=='book'||v).map(([key,title])=>{
  const hash=g==null?fieldPath(k,sid)+'/'+key:retroPath(k,sid,g,stage,key==='base'?'':key);
  return `<a href="${hash}" ${key===tier?'aria-current="page"':''}>${title}</a>`
 }).join('')}</nav><small>${tier==='book'?'원래 문제은행에서 게임에 맞는 단일정답 문항을 골라요.':tier==='base'?'이 장의 개념을 복습합니다.':'선택한 장에서 출발해 '+saveTitle(k)+' 전체의 현장 사례에 적용해요. 게임 단계와 따로 바꿀 수 있어요.'}</small></section>`
}
function schoolEntry(k,list){
 const e=list.find(x=>x.scope===k);
 if(!e&&k==='career-ncs')return `<section class="schoolEntry"><div><b>NCS · 10개 영역별 실전</b><small>각 영역에서 표와 지문을 읽고 업무 판단에 도전하세요. 원문은 수업 코드로 열어요.</small></div>${tag('영역 선택 · 🔒 원문','ncs')}</section>`;
 if(!e)return '';
 const v=vaultFor(k),n=schoolNCS[k],g=schoolGame(k);
 return `<div class="schoolEntry"><div><b>${n?'NCS 고교 실전 · '+(n.length+3)+'문항':'고교 실전 · '+cabinets[g][0]}</b><small>${n?'표·조건·지문을 읽고 실제 업무의 판단에 도전하세요.':'현장 자료를 해석하고 계산과 조건 변경에 도전하세요.'}</small></div><div class="row">
 <a class="prime" href="${retroPath(k,e.sid,g,1,schoolDefault(k))}">실전 게임 시작</a>
 ${v?`<a class="chip" href="${retroPath(k,e.sid,g,1,'book')}">🔒 원문 문제 · 코드 입력</a>`:''}
 </div></div>`
}
function schoolGame(k){
 return ({'ncs-math':0,'ncs-problem':4,'ncs-comm':2,'ncs-resource':1,'ncs-info':1,'ncs-tech':4,'ncs-org':3,'ncs-ethic':2,'ncs-self':5,'ncs-relation':2})[k]??retroRank(examTracks[k]?.parent||k)[0]
}
function caseRank(q){
 return (q.table?140:0)+(q.cond?.length||0)+q.prompt.length+q.choices.length*10+(q.hard?50:0)
}
function schoolSet(k,tier,pack){
 if(!tier||tier==='base')return null;
 const data=labQuestions(labPages[k]||shopCases[k]?k:examTracks[k]?.parent||k);
 const ncs=schoolNCS[k];
 if(tier==='book'){
  const rows=openBookRows(k);if(!rows)return null;
  return {data:[],bank:rows}
 }
 if(ncs){
  const ordered=ncs.filter(q=>q.choices.length>=4).sort((a,b)=>caseRank(b)-caseRank(a));
  const hard=ordered.filter(q=>q.hard||q.table||q.cond?.length>50);
  const bank=tier==='h3'?hard.slice(0,Math.max(10,Math.ceil(hard.length*.8))):tier==='h2'?ordered.slice(0,Math.ceil(.78*ordered.length)):ordered;
  return {data,bank,trade:tradeCase(k)}
 }
 const track=examTracks[k];
 let bank=track?practiceCases[k].map(([prompt,a,b,c,d,ex])=>({prompt,choices:[a,b,c,d],ex,answer:0})):[];
 if(!track){
  const q=incident(k);bank.push({prompt:q[3],choices:q.slice(4,7),ex:q[7],answer:0,cond:q[0]});
  const match=relatedUnits(k,pack.e);
  for(const u of match)if(scenes[u.id]||u.id==='scale')for(let i=0;i<4;i++){
   const z=trialQuestion(u,{mode:1,i:0,queue:[i+4]});bank.push({...z,answer:i})
  }
 }
 return {data,bank,trade:tradeCase(k)}
}
function applySchoolPack(pack,k,tier){
 if(!tier||tier==='base')return pack;
 const x=schoolSet(k,tier,pack);
 if(!x)return null;
 return {...pack,tier,school:x,ver:intSeed([pack.ver,k,tier,JSON.stringify(x)].join('|'))}
}
const schoolCount=pack=>pack.tier==='book'?Math.min(pack.school.bank.length,pack.pairs.length):pack.pairs.length;
function schoolProblem(pack,r,i){
 const {tier,school:{data,bank}}=pack;
 const seed=r.seed,seq=toss(ramp(bank.length),rnd(seed)),len=r.count;
 let q;
 if(tier==='book')q=bank[seq[i]];
 else if(schoolNCS[pack.e.scope]){
  const labCount=tier==='h1'?1:tier==='h2'?1+seed%2:[0,1,1,2][seed%4];
  if(i<len-labCount)q=bank[seq[i]];
  else if(tier==='h3'&&labCount===1)q=data[2];
  else q=data[(tier==='h3'?1:0)+i-(len-labCount)]
 }else if(i===0)q=lessonCase(pack,seed,tier);
 else if(tier==='h1'&&i===1)q=bank[seq[0]];
 else if(tier==='h3'&&i===len-1&&pack.school.trade.length)q=pack.school.trade[0];
 else if(len===4&&i===1&&tier==='h2')q=bank[seq[0]];
 else if(tier==='h1')q=data[i-2];
 else if(tier==='h2')q=data[(i+2-len+seed%2)%3];
 else q=data[i+3-len];
 if(!q)q=data[i%data.length]||bank[seq[i%seq.length]];
 const order=q.fixed?ramp(q.choices.length):toss(ramp(q.choices.length),rnd(intSeed([seed,i,r.stage].join('/'))));
 return {...q,order}
}
function schoolGrade(pack,r){
 let correct=0;const fields=[],wrong=[];
 for(let i=0;i<r.count;i++){
  const q=retroQ(pack,r,i),pick=r.answers[i],ok=pick===q.answer;
  const letter=n=>'①②③④⑤'[q.order.indexOf(n)]||'미응답';
  const label=pack.tier==='book'?'원문 '+(i+1)+'번':(i+1)+'. '+q.prompt;
  const value=letter(pick)+(ok?' 정답':' → '+letter(q.answer));
  if(ok)correct++;else wrong.push((i+1)+'번 '+value);
  fields.push({label,value})
 }
 fields.push({label:'학습 난이도',value:tierName(r.tier)},{label:cabinets[r.g][0]+' '+r.stage+'단계',value:r.points+'점 · 조작 재도전 '+r.retries+'회'});
 return {score:Math.round(100*correct/r.count),correct,total:r.count,wrong,fields,durationSec:r.elapsed}
}
function schoolReview(pack,r){
 const items=r.answers.map((n,i)=>{
  const q=retroQ(pack,r,i);
  if(n===q.answer)return '';
  return `<section class="sReview wrong"><b>${i+1}. ${esc(q.prompt)}</b>${caseView(q)}<p>선택　${esc(q.choices[n])}</p><p>정답　${esc(q.choices[q.answer])}</p><small>${esc(q.ex)}</small></section>`
 }).join('');
 return items?'<details><summary>오답 근거 다시 읽기</summary>'+items+'</details>':''
}
function bookStatus(k){
 const rows=openBookRows(k);
 if(!rows)return '';
 return `<div class="row"><b>${esc(vaultFor(k)[1])} · ${rows.length}문항 사용 가능</b><button data-book-close type="button">다시 잠그기</button></div>`
}
function ncsFour(k,seed){
 const rows=schoolNCS[k].filter(q=>q.choices.length===4).sort((a,b)=>caseRank(b)-caseRank(a));
 return toss(rows.slice(0,Math.ceil(rows.length*.75)),rnd(seed))
}
function skillCard(k){
 if(!schoolNCS[k])return '';
 return `<p class="sGold">단답형보다 조건 판단·계산을 우선 출제합니다. 고교 실전에서는 장비를 선택하고 보상도 얻을 수 있어요.</p>`
}
