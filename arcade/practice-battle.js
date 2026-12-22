'use strict';
// 기존 네 가지 전투의 4개 개념과 8칸 성적표를 보존하면서 현장·보스의 후반 문제를 교대한다.
const battlePools=new Map();
function battleBank(u){
 if(battlePools.has(u.id))return battlePools.get(u.id);
 const subject=findSubject(u.id),pool=new Map(),terms=u.pairs.map(([term])=>term.toLowerCase().replace(/\s/g,''));
 function eligible(q){
  if(q.choices.length!==4||q.fixed||q.art||q.table||q.figures||q.group==='concept'||q.group==='case')return false;
  const content=[q.topic,q.prompt,q.cond,...q.choices].join(' ').replace(/\s/g,'');
  return q.unit?q.unit===u.id:unitKeywords[u.id]?.test(content)||terms.some(t=>t.length>=2&&content.toLowerCase().includes(t))
 }
 for(const item of [...practiceGroupsFor(subject),...judgementSet(subject)]){
  const q=revisedQuestion(item);
  // 새 표 문항은 실전에서만 표시된다. 지난 전투의 오답은 예전 번호로 다시 찾는다.
  if(q.checkedItem&&eligible(item)){
   const prior=intSeed(practiceIdentity(item)+JSON.stringify(item.choices));
   if(prior)pool.set(prior,{...item,archived:true})
  }
  if(!eligible(q))continue;
  const hash=intSeed(practiceIdentity(q)+JSON.stringify(q.choices));
  if(hash)pool.set(hash,q);
  if(item!==q&&!q.checkedItem){const prior=intSeed(practiceIdentity(item)+JSON.stringify(item.choices));pool.set(prior,{...item,archived:true})}
 }
 battlePools.set(u.id,pool);return pool
}
function battleVariants(u,r,t){
 if(r.review){if(t.revisit)r.variants={...t.revisit};return}
 if(r.mode!==1&&r.mode!==3)return;
 const fields=battleBank(u),next={},used=new Set(t.missed.map(n=>t.revisit?.[n]).filter(Boolean));
 let choices=mix([...fields.keys()].filter(x=>!used.has(x)&&!fields.get(x).archived)).sort((x,y)=>Number(t.previous?.includes(x)||false)-Number(t.previous?.includes(y)||false));
 const seenFamilies=new Set([...used].map(x=>fields.get(x)).filter(Boolean).map(q=>practiceCluster(q)));
 if(r.mode===3||r.d===2)choices.sort((a,b)=>ratePractice(fields.get(b),fields.get(b).group)-ratePractice(fields.get(a),fields.get(a).group));
 let limit=r.d===0?1:r.mode===3?4:2;
 for(const n of r.queue){
  if(n<4)continue;
  // 아직 복습이 끝나지 않은 칸은 원래 틀린 문제를 유지한다.
  if(t.missed.includes(n)){
   if(t.revisit?.[n])next[n]=t.revisit[n];
   continue
  }
  if(limit>0&&choices.length){
   const x=choices.find(id=>!seenFamilies.has(practiceCluster(fields.get(id))));
   if(!x)continue;
   next[n]=x;limit--;seenFamilies.add(practiceCluster(fields.get(x)))
  }
 }
 if(Object.keys(next).length){r.variants=next;t.previous=Object.values(next)}
}
function battleVariant(u,r,n){
 const index=r.variants?.[n],q=index&&battleBank(u).get(index);
 if(!q)return null;
 const choices=q.choices.slice(),answer=n%4;
 [choices[answer],choices[q.answer]]=[choices[q.answer],choices[answer]];
 const label=q.cond?q.cond+' · '+q.prompt:q.prompt;
 return {prompt:esc(label),choices:choices.map(esc),ex:esc(q.ex),variant:true}
}
// 같은 검색어가 여러 장에 나올 때는 네 개의 학습 개념과 실제 수업 장의 설명이 겹치는 장을 우선한다.
function battleLesson(k,u,list,chapters){
 const norm=s=>String(s).toLowerCase().replace(/\s/g,'');
 const terms=u.pairs.map(x=>norm(x[0])).filter(x=>x.length>1);
 const focus=norm(u.name),match=unitKeywords[u.id];
 const preferred={plc:/스캔한바퀴|plc속은/,ohm:/옴의법칙/,truth:/진리표/,part:/저항과방향의역할/,motor:/구동에너지원별분류/,drone:/다섯부품이하는일/,axis:/축.*방향.*범위/,body:/기체의위치/,train:/차량과제동/,arc:/아크용접/,vacuum:/진공.*공기/}[u.id];
 let best,high=-1;
 for(const e of list){
  const chapter=chapters?.[e.u],pairs=chapter?.[2]?.[e.i]||chapter?.[1]||[];
  const title=norm(e.row[0]),name=norm(e.name),defs=norm(pairs.flat().join(' '));
  let score=(preferred?.test(title)?35:0)+(title.includes(focus)?12:0)+(match?.test(title)?7:0)+(match?.test(name)?3:0)+
   (relatedUnits(k,e)[0]?.id===u.id?4:0)+(e.row[1].split('?')[0]===u.path?3:0);
  for(const t of terms)score+=(title.includes(t)?5:0)+(defs.includes(t)?3:0);
  if(score>high){best=e;high=score}
 }
 return best
}
function battleStudyLinks(k,u){
 return '<a class="chip" href="#solo/'+k+'/field/unit-'+u.id+'">단원 실전 · 최대 20문제</a>'+
 (vaultFor(k)?'<a class="chip" href="#solo/'+k+'/field/unit-'+u.id+'/book">🔒 원문 연습</a>':'')
}
