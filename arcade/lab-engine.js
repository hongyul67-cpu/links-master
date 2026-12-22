'use strict';
const hasMachine=k=>Object.hasOwn(labMachines,k);
const machineName=k=>hasMachine(k)?labMachines[k].name||labMachines[k][0]:'';
const roundLab=n=>Math.round((n+Number.EPSILON)*1000)/1000;
const labFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const reading=n=>labFormat.format(roundLab(n));
const labCache=new Map();
function machineOptions(k){
 if(labCache.has(k))return labCache.get(k);
 const spec=labMachines[k];if(!spec)return null;
 const memo=!Array.isArray(spec);
 const [name,scene,labelX,labelY,xs,ys,a,b,rule,compute]=memo?[spec.name,'memo',spec.headA,spec.headB,spec.optionsA,spec.optionsB,'','',spec.focus]:spec;
 const cells=xs.flatMap((x,i)=>ys.map((y,j)=>({x,y,i,j,n:i*4+j,label:labelX+' '+x+' · '+labelY+' '+y,val:memo?[]:compute(x,y).map(roundLab)})));
 const option={name,scene,labelX,labelY,xs,ys,a,b,rule,cells,memo,rows:spec.rows};
 if(!memo){
  const plans=[],targets=[];
  for(const c of cells){
   const [v,w]=c.val;
   if(cells.filter(d=>d.val[0]===v&&d.val[1]===w).length===1)targets.push(c.n);
   for(const axis of [0,1])for(const sign of [-1,1]){
    const other=1-axis;
    const allowed=cells.filter(t=>(t.val[axis]-c.val[axis])*sign>=0);
    if(allowed.length<3||allowed.length>13)continue;
    for(const aim of [-1,1]){
     const order=allowed.slice().sort((s,t)=>(t.val[other]-s.val[other])*aim);
     if(order[0].val[other]===order[1].val[other])continue;
     if(cells.every(t=>(t.val[other]-order[0].val[other])*aim<=0))continue;
     if(!plans.some(p=>p.answer===order[0].n&&p.axis===axis&&p.sign===sign&&p.aim===aim)){
      plans.push({axis,other,sign,aim,bound:c.val[axis],answer:order[0].n,runner:order[1].n})
     }
    }
   }
  }
  option.plans=plans;option.targets=targets
 }
 labCache.set(k,option);return option
}
function machineTrial(k,seed,tier){
 const spec=machineOptions(k);if(!spec)return null;
 const rndm=rnd((Math.imul(seed,2654435761)^intSeed('machine/'+k))>>>0),pick=arr=>arr[rndm(arr.length)];
 const {a,b,cells,plans,targets,labelX,labelY,memo,name,rule}=spec;
 let answer,prompt,ex,cond=rule,plan=null;
 const labels=[a,b];
 if(memo){
  const [text,x,y,reason]=pick(spec.rows);
  answer=x*4+y;
  prompt='기록을 검토하고 두 칸을 모두 확정하세요.';
  cond=rule+'\n'+text;ex=reason
 }else{
  const hard=tier==='h3'&&plans.length>=4&&(!targets.length||rndm(4)>0);
  if(hard){
   plan=pick(plans);
   const {axis,other,bound,sign,aim,runner}=plan;
   answer=plan.answer;
   prompt=labels[axis]+' '+reading(bound)+(sign>0?' 이상':' 이하')+' 조건을 만족하면서 '+labels[other]+' 값을 가장 '+(aim>0?'크게':'작게')+' 만드세요.';
   const win=cells[answer],next=cells[runner];
   ex='조건을 만족하는 차순위 조합은 '+next.x+' / '+next.y+'이고 '+labels[other]+' 값이 '+reading(next.val[other])+'입니다. '+reading(win.val[other])+'이 최적입니다.'
  }else{
   answer=pick(targets);
   const cell=cells[answer];
   prompt=a+' '+reading(cell.val[0])+' 및 '+b+' '+reading(cell.val[1])+'에 동시에 맞추세요.';
   ex='왼쪽과 오른쪽 설정값을 같은 식에 넣어 두 결과가 모두 일치하는지 확인합니다.'
  }
  const c=cells[answer];
  cond+='\n중간값은 반올림하지 않고 최종값만 소수 셋째 자리까지 반올림합니다.';
  ex=labelX+' '+c.x+', '+labelY+' '+c.y+' → '+a+' '+reading(c.val[0])+', '+b+' '+reading(c.val[1])+'. '+ex
 }
 return {prompt,choices:cells.map(c=>c.label),answer,ex,cond,case:true,hard:tier==='h3',fixed:true,station:k,plan,source:name+' · 모의 실습',order:ramp(16)}
}
// 같은 계산을 역산뿐 아니라 기출형 자료 판독과 조건 변경 문제에도 사용한다.
function machinePaper(k,seq){
 const s=machineOptions(k),roll=rnd(intSeed(k+'/paper/'+seq));
 if(s.memo){
  const [text,x,y,ex]=s.rows[seq%4],mode=seq%2;
  return {prompt:(mode?s.labelY:s.labelX)+'에 알맞은 항목은?',choices:mode?s.ys:s.xs,answer:mode?y:x,ex,cond:s.rule+'\n'+text,case:true,work:true}
 }
 const axis=seq%2,values=[s.a,s.b],c=s.cells[(intSeed(k)%16+seq*7)%16];
 const others=toss(s.cells.filter(r=>r!==c&&r.i!==c.i&&r.j!==c.j),roll);
 const alt=others[0],what=seq%3;
 const label=d=>reading(d.val[0])+' / '+reading(d.val[1]);
 const diff=d=>reading(roundLab(d.val[axis]-alt.val[axis]));
 const pair=d=>d.x+' / '+d.y;
 const line=d=>s.labelX+' '+d.x+' · '+s.labelY+' '+d.y;
 let format=label,prompt='두 결과를 순서대로 적으면?　'+values.join(' / '),cond=s.rule+'\n'+line(c);
 let source=c;
 if(what===1){
  cond=s.rule+'\n변경 전　'+line(alt)+'\n변경 후　'+line(c);
  prompt=values[axis]+' 변화량은? 변경 후 값에서 변경 전 값을 뺍니다.';
  format=diff
 }else if(what===2){
  source=s.cells[s.targets[seq%s.targets.length]];
  if(source){
   cond=s.rule+'\n'+values[0]+' '+reading(source.val[0])+' · '+values[1]+' '+reading(source.val[1]);
   prompt='위 기록을 만든 설정값의 조합은?　'+s.labelX+' / '+s.labelY;format=pair
  }else source=c
 }
 const choices=[...new Set([source,...toss(s.cells,roll)].map(format))].slice(0,4);
 if(choices.length<4||what===1&&s.cells.some(t=>Math.abs(t.val[axis]*100-Math.round(t.val[axis]*100))>.00001)){
  format=label;source=c;choices.splice(0,choices.length,...[...new Set([c,...toss(s.cells,roll)].map(label))].slice(0,4));
  prompt='기록한 두 계측값을 순서대로 적으면?　'+values.join(' / ');cond=s.rule+'\n'+line(c)
 }
 const ex=(format===diff?'변경 전 '+label(alt)+' → 변경 후 ':'')+line(source)+'에서 '+label(source)+'입니다. '+s.rule;
 return {prompt,cond:cond+'\n최종 관찰값은 소수 셋째 자리까지 반올림합니다.',choices,answer:0,case:true,work:true,ex}
}
const labPaperCache=new Map();
function machinePapers(k){
 if(labPaperCache.has(k))return labPaperCache.get(k).slice();
 if(!hasMachine(k))return [];
 const rows=[],known=new Set();
 for(let i=0;i<(machineOptions(k).memo?4:12);i++){
  const q=machinePaper(k,i),id=q.cond+q.prompt;
  if(!known.has(id)){rows.push(q);known.add(id)}
 }
 labPaperCache.set(k,rows);return rows.slice()
}
function machinePicks(s,active){
 const axis=(a,values,label)=>`<fieldset><legend>${esc(label)}</legend><div>${values.map((x,i)=>`<button type="button" data-lab-axis="${a}" data-lab-value="${i}" aria-pressed="${active[a]===i}">${esc(x)}</button>`).join('')}</div></fieldset>`;
 return axis(0,s.xs,s.labelX)+axis(1,s.ys,s.labelY)
}
function machinePreview(q,tier){
 const s=machineOptions(q.station);
 return `<div id="labDesk" class="labDesk ${s.memo?'labMemo':''}">
 <div class="labGraphic" id="labGraphic">${machineDraw(s,[-1,-1],tier,q.plan)}</div>
 <div class="labInputs">${machinePicks(s,[-1,-1])}</div>
 <div class="labReadout"><span id="labState" role="status">두 항목을 고른 뒤 확정하세요. 선택은 바꿀 수 있어요.</span><button type="button" id="labSend" class="prime" disabled>설정 확정</button></div></div>`
}
function machineSummary(q,n){
 if(!q.station)return '';
 const s=machineOptions(q.station),picked=s.cells[n];
 if(!picked)return '';
 const result=s.memo?'':`<p>계측 결과　${esc(s.a)} ${reading(picked.val[0])} · ${esc(s.b)} ${reading(picked.val[1])}</p>`;
 if(q.station==='line-board')return `<div class="labGraphic">${lineSketch([Math.floor(q.answer/4),q.answer%4],q.plan)}</div>`;
 return `<div class="labReport"><b>${n===q.answer?'✓ 임무 성공':'설정 비교'} · ${esc(s.name)}</b>${result}</div>`
}
document.addEventListener('click',ev=>{
 const button=ev.target.closest('#labDesk button');if(!button||button.disabled||!so?.pack?.school||so.hash!==location.hash||so.p!==profiles[so.k]||loading)return;
 const desk=button.closest('#labDesk'),r=so.arc;if(!r||r.prize||r.answers[r.wave]!==-1||r.wave&&!r.mods?.[r.wave])return;
 const q=retroQ(so.pack,r);if(!q.station)return;
 const s=machineOptions(q.station),a=button.dataset.labAxis;
 if(a!=null){
  for(const b of desk.querySelectorAll('[data-lab-axis="'+a+'"]'))b.setAttribute('aria-pressed',String(b===button))
 }
 const pick=[0,1].map(i=>Number(desk.querySelector('[data-lab-axis="'+i+'"][aria-pressed=true]')?.dataset.labValue??-1));
 const ready=pick.every(i=>natural(i,3)),n=pick[0]*4+pick[1];
 if(button.id==='labSend'){if(ready)retroAction('r-pick',n);return}
 $('#labGraphic').innerHTML=machineDraw(s,pick,so.pack.tier,q.plan);
 $('#labSend').disabled=!ready;
 $('#labState').textContent=ready?s.cells[n].label:'남은 한 칸을 채우세요.'
});
