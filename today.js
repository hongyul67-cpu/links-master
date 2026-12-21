'use strict';
(()=>{
 const $=s=>document.querySelector(s),put=(id,s)=>$(id).textContent=s;
 const symbols={s:'M3 4h18v13H3zM12 17v4m-4 0h8M7 9h9m-9 4h6',w:'M4 3h10l4 4v4M4 3v18h7m-3-13h4m-4 4h5m1 5 6-6 2 2-6 6-3 1z',g:'M8 6h8c4 0 5 4 6 11 0 3-3 3-5 0l-2-2H9l-2 2c-2 3-5 3-5 0C3 10 4 6 8 6zM6 11h4m-2-2v4m8-3h.5m1.5 2h.5'};
 let serial=0;
 async function show(){
  const now=++serial;
  $('article').hidden=true;$('#error').hidden=false;put('#help','');
  try{
   const api=window.TodayLinks,c=api.parse(location.hash);
   const response=await fetch('teach/trail/'+c.k+'.json',{credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('목차를 불러오지 못했습니다. 링크를 확인하고 다시 열어 주세요.');
   const data=await response.json();
   if(now!==serial)return;
   const {unit,selected}=api.restore(data,c),n=selected.length,choose=$('#choose');
   const label=unit[1];document.title=label+' · 오늘 수업';
   put('#subject',data.name);put('#unit',label);
   put('#receive',c.opts.id?(c.opts.cls?c.opts.cls+'반 · ':'')+'제출용':'자율 연습');
   $('#receive').classList.toggle('assigned',!!c.opts.id);
   $('#steps').hidden=$('nav').hidden=n===1;
   choose.replaceChildren(...selected.map((x,j)=>new Option((j+1)+'. '+x.row[0].split(' — ')[0],j)));
   const read=()=>{try{return sessionStorage.getItem('lesson-order-'+c.k+'-'+c.stamp+'-'+c.mask)}catch{return null}};
   const paint=i=>{
    if(!selected[i])i=0;
    choose.selectedIndex=i;
    try{sessionStorage.setItem('lesson-order-'+c.k+'-'+c.stamp+'-'+c.mask,String(i))}catch{}
    const entry=selected[i],title=entry.row[0].split(' — ');
    put('#position',(i+1)+' / '+n);$('progress').max=n;$('progress').value=i+1;
    put('#title',title.shift());put('#sub',title.join(' — '));
    $('#prev').disabled=!i;$('#next').disabled=i===n-1;
    const box=$('#resources');box.replaceChildren();
    for(const [t,name] of api.types){
     if(!c.flags.includes(t))continue;
     const a=document.createElement('a');const url=new URL(entry.links[t]);if(t!=='g')url.searchParams.set('lesson-tab','1');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';
     a.className='type-'+t;
     a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[t]+'"/></svg><b>'+name+' 열기</b><span>↗</span>';
     box.append(a)
    }
   };
   $('#prev').onclick=()=>paint(choose.selectedIndex-1);$('#next').onclick=()=>paint(choose.selectedIndex+1);choose.onchange=()=>paint(choose.selectedIndex);
   put('#help',(c.opts.id?'제출을 지원하는 활동지나 게임을 마치면 반과 번호를 확인하고 직접 제출하세요.':'이 링크는 구글시트 수합 없이 연습합니다.')+(n>1?' 자료를 닫으면 이 탭에서 다음 순서로 넘어갈 수 있어요.':''));
   paint(Number(read()));$('#error').hidden=true;$('article').hidden=false
  }catch(e){
   if(now!==serial)return;
   put('#error',/^[가-힣]/.test(e.message)?e.message:'수업 자료를 불러오지 못했습니다. 인터넷 연결과 수업 링크를 확인하세요.');
   const retry=document.createElement('button');retry.textContent='다시 열기';retry.onclick=show;$('#error').append(retry)
  }
 }
 window.addEventListener('hashchange',show);show()
})();
