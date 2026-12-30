'use strict';
// Access only the list supplied by the current unlock. Stored collections contain opaque card IDs.
window.installTeacherDesk=({rows,byId:$,esc,goKind,openToolQR,refresh,fav,grid,hubGroups})=>{
 const teacher=HubLock.role()==='teacher', finder=document.querySelector('.finder'),search=finder.querySelector('.search'),
 nav=document.querySelector('.hubTop nav'),fold=$('teacherFold'),short=finder.querySelector('.shortcuts'),paths=finder.querySelector('.paths');
 const node=(kind,cls,html='')=>{const n=document.createElement(kind);n.className=cls;n.innerHTML=html;return n};
 const svg=path=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
 const glyphs=['M3 20h18L3 2z M8 16h4l-4-4z M3 8h2 M3 13h2','M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3','M5 17V6q0-3 7-3t7 3v11H5z M5 11h14 M12 3v8 M8 14h1m6 0h1M8 17l-4 5m12-5 4 5M6 20h12','M3 4h18v13H3z M12 17v4m-5 0h10M7 8l3 2-3 2m6 0h3','M3 7h18v13H3z M8 7V4h8v3M3 11l9 3 9-3m-9 2v3','M3 4h18v13H3z M7 8h10M7 12h5M9 21l3-4 3 4','M14 2L4 14h7l-1 8L20 9h-7z','M3 3h7v7H3z M14 3h7v7h-7zM3 14h7v7H3zm11 3h7m-3.5-3v7'];
 const icon=svg('M3 4h4c2 0 4 1 5 3 1-2 3-3 5-3h4v15h-4q-3 0-5 2-2-2-5-2H3z M12 7v14');
 const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('desk-v1-'+key))??def}catch{return def}};
 const save=(key,value)=>{try{localStorage.setItem('desk-v1-'+key,JSON.stringify(value));return true}catch{return false}};
 const home=()=>{goKind('home');finder.scrollIntoView({block:'start'})};
 const head=document.querySelector('.hubTop h1'),brand=node('button','deskBrand',icon+'링크 허브');
 brand.title='첫 화면';brand.onclick=home;
 head.replaceChildren(brand,$('hubCount'));
 nav.querySelector('a').textContent='수업 순서 ↗';
 fold.hidden=!teacher;
 if(teacher){
  const manage=node('button','deskManage','교사 관리'),tasks=node('div','deskTasks');
  nav.append(manage);manage.setAttribute('aria-controls','teacherFold');
  tasks.append(fold.querySelector('a.go-course'),$('studentFeedback'),$('teacherShareBtn'),$('vaultBtn'));
  fold.querySelector('summary').after(tasks);finder.before(fold);
  const sync=()=>manage.setAttribute('aria-expanded',String(fold.open));
  fold.addEventListener('toggle',sync);sync();manage.onclick=()=>{fold.open=!fold.open};
 }
 const fast=node('div','deskBar');search.before(fast);
 fast.append(search,short.querySelector('[data-kind=fav]'),short.querySelector('[data-kind=picked]'));
 const tray=node('div','deskTray');fast.after(tray);
 const bar=node('div','deskActions');bar.append($('goShare'));
 const setToggle=node('button','deskSets','수업 묶음');
 if(teacher)fast.append(setToggle);
 const clear=node('button','deskClear','모두 빼기');
 bar.append(clear);tray.append(bar);
 const sets=node('section','deskSaved',`<div class="deskSetTitle"><b>내 수업 묶음</b><button id="dsClose">접기</button></div>
 <div id="dsList"></div><form id="dsForm"><input id="dsName" autocomplete="off" maxlength="30" placeholder="예) 1학년 제도 3차시" aria-label="묶음 이름" required><button>담은 자료로 저장</button></form>
 <small id="dsNote" role="status">이 브라우저에만 저장합니다. 학생 이름이나 코드를 적지 마세요.</small>`);
 sets.hidden=true;
 if(teacher)tray.append(sets);
 const lesson=node('section','deskLesson',`<div class="deskRow"><h2>오늘 수업</h2><span id="dsLast"></span><button id="dsHide" aria-expanded="true">접기</button></div>
 <div id="dsPanel"><div class="deskPickers">
 <label>과목<select id="dsCourse"></select></label><label>단원<select id="dsUnit"></select></label>
 </div><details id="dsPosition"><summary id="dsCurrent">시작 장면 선택</summary><label>수업 장면<select id="dsScene"></select></label></details>
 <div id="dsFull"></div><div id="dsLaunch" aria-live="polite"></div><section id="dsShare" hidden></section><div id="dsRecent"></div></div>`);
 const pinsBar=node('div','deskPins');
 tray.after(pinsBar);
 if(teacher)pinsBar.before(lesson);
 const sceneSearch=node('div','deskSceneSearch');
 if(teacher)lesson.after(sceneSearch);
 let runSearch=()=>{};
  const shelf=node('div','deskBrowse');paths.before(shelf);shelf.append(paths,short);
 const crumb=node('div','deskCrumb');shelf.after(crumb);
 const line=finder.querySelector('.hubLine');
 line.prepend($('resetFind'));$('resetFind').textContent='‹ 처음으로';
 const extra=$('extraPanel');short.append(short.querySelector('[data-kind=all]'),$('moreTools'));
 extra.prepend(short.querySelector('.only-lessons'));
 for(const b of grid.children){
  const n=b.dataset.kind==='extra'?7:+b.dataset.kind;
  b.querySelector('small').textContent=hubGroups[n][1];
  b.querySelector('b').prepend(node('span','deskGlyph',svg(glyphs[n])));
 }
 const extras=node('details','deskGames','<summary>과목별 게임 · 자격증 연습 · NCS · 국영수</summary>');
 grid.after(extras);extras.append($('moreGames'),$('unitGames'));
 const toPicked=()=>{goKind('picked');fast.scrollIntoView({block:'start'})};
 const checked=()=>rows.filter(o=>o.box.checked).map(o=>o.id);
 const toggleSets=v=>{sets.hidden=!v;setToggle.setAttribute('aria-expanded',String(v))};
 const note=msg=>{$('dsNote').textContent=msg};
 const stored=teacher?read('groups',[]):[];
 let groups=Array.isArray(stored)?stored.filter(g=>typeof g?.name==='string'&&Array.isArray(g.ids)&&g.ids.every(id=>typeof id==='string')):[],lastRemoved=null;
 const drawSets=()=>{
  $('dsList').innerHTML=groups.map(({name,ids},i)=>{
   const n=rows.filter(o=>ids.includes(o.id)).length;
   return `<div class="dsSet"><button data-use="${i}" ${!n?'disabled':''}>${esc(name)} <small>${n}개${n<ids.length?' · 미표시 '+(ids.length-n)+'개':''}</small></button><button data-rename="${i}">이름 변경</button><button data-edit="${i}">구성 변경</button><button data-del="${i}">삭제</button></div>`
  }).join('')||'<p>카드의 ‘담기’를 누르고 이름을 붙여 보세요. 다음 수업 때 한 번에 다시 담을 수 있습니다.</p>';
  if(lastRemoved)$('dsList').append(node('button','dsUndo','직전 삭제 취소'));
  setToggle.textContent='수업 묶음'+(groups.length?' '+groups.length:'');
 };
 const persist=msg=>{note(save('groups',groups)?msg:'브라우저 저장을 사용할 수 없어 이 창에서만 유지합니다.');drawSets()};
 const validName=(name,idx=-1)=>{
  if(!name||name.length>30||groups.some((g,i)=>i!==idx&&g.name===name)){note('겹치지 않는 이름을 30자 안으로 적어 주세요.');return false}
  return true
 };
 if(teacher){
  drawSets();toggleSets(false);
  setToggle.onclick=()=>toggleSets(sets.hidden);$('dsClose').onclick=()=>toggleSets(false);
  $('dsForm').onsubmit=e=>{
   e.preventDefault();const ids=checked(),name=$('dsName').value.trim();
   if(!ids.length)return note('저장할 자료를 먼저 담아 주세요.');
   if(!validName(name))return;
   groups.unshift({name,ids});$('dsName').value='';persist('묶음을 이 브라우저에 저장했습니다.')
  };
  $('dsList').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {use,rename,edit,del}=b.dataset;
   if(b.classList.contains('dsUndo')&&lastRemoved){
    if(!validName(lastRemoved.name))return;
    groups.unshift(lastRemoved);lastRemoved=null;persist('묶음을 복원했습니다.')
   }else if(use!=null){
    const ids=groups[use].ids;
    if(checked().some(id=>!ids.includes(id))&&!confirm('지금 담은 자료를 이 묶음으로 교체할까요?'))return;
    rows.forEach(o=>o.box.checked=ids.includes(o.id));refresh();toggleSets(false);toPicked()
   }else if(rename!=null){
    const name=prompt('새 묶음 이름을 입력하세요.',groups[rename].name)?.trim();
    if(name!=null&&validName(name,+rename)){groups[rename].name=name;persist('이름을 바꿨습니다.')}
   }else if(edit!=null){
    const ids=checked();if(!ids.length)return note('새 구성을 먼저 담아 주세요.');
    if(confirm('‘'+groups[edit].name+'’의 구성을 지금 담은 '+ids.length+'개로 바꿀까요?')){groups[edit].ids=ids;persist('묶음 구성을 변경했습니다.')}
   }else if(del!=null){
    lastRemoved=groups.splice(+del,1)[0];persist('묶음만 삭제했습니다. 자료는 그대로 있습니다.')
   }
  }
 }
 clear.onclick=()=>{if(checked().length>1&&!confirm('지금 담은 자료를 모두 뺄까요? 저장한 묶음은 유지됩니다.'))return;
  rows.forEach(o=>o.box.checked=false);refresh();if(fast.querySelector('[data-kind=picked]').getAttribute('aria-pressed')==='true')goKind('home')};
 const count=n=>{
  clear.hidden=!n;tray.hidden=!teacher&&!n;
  fast.querySelector('[data-kind=picked]').classList.toggle('hasPicks',!!n);
  if(teacher)$('dsForm').hidden=!n;
 };
 const pins=()=>{
  const pinned=rows.filter(o=>fav.has(o.id)).slice(0,5);
  pinsBar.replaceChildren();
  if(pinned.length){
   pinsBar.append(node('b','','★ 바로가기'));
   for(const o of pinned){const a=o.item.querySelector('a.nm').cloneNode(true);a.title=o.t.name;pinsBar.append(a)}
  }
 };

 // Mirror the lesson IDs used by the independent games. desk-route-check covers every public chapter.
 const {sceneId,scopeOf}=window.TodayLinks;
 const ids=new Set(rows.flatMap(o=>window.subjectArcade?.groups(o.t)||[]));
 const courses=(window.TeacherSubjects||[]).flatMap(g=>g.courses).filter(c=>ids.has(c.id)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
 let selected='',seq=0;
 if(teacher&&courses.length){
  const course=$('dsCourse'),unit=$('dsUnit'),scene=$('dsScene'),launch=$('dsLaunch'),recent=$('dsRecent'),cache=new Map();
  const delivery=window.installUnitShare({panel:$('dsShare'),byId:$,openToolQR});
  const clean=s=>s.normalize('NFC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
  const getUnits=async key=>{
   if(!cache.has(key)){
    const r=await fetch('teach/trail/'+encodeURIComponent(key)+'.json',{credentials:'omit'});
    if(!r.ok)throw Error('missing');
    const d=await r.json();
    if(d.id!==key||!d.units?.length||!d.units.every(x=>x[2]?.length))throw Error('empty');
    cache.set(key,d.units);
   }
   return cache.get(key)
  };
  let searching=false,indexing=false,limit=8,epoch='';
  async function searchAll(){
   searching=true;
   if(!indexing){
    indexing=true;
    const todo=courses.filter(c=>!cache.has(c.id));
    const worker=async()=>{while(todo.length){try{await getUnits(todo.shift().id)}catch{ /* a failed subject can be retried */ }}};
    runSearch();await Promise.all(Array.from({length:4},worker));indexing=false
   }
   runSearch()
  }
  runSearch=()=>{
   sceneSearch.replaceChildren();
   const raw=$('q').value.trim(),q=raw.split(/\s+/).map(clean).filter(Boolean);
   if(epoch!==raw){epoch=raw;limit=8}
   if(!q.length){searching=false;return}
   if(!searching){
    const b=node('button','','수업 장면에서도 찾기 ›');b.onclick=searchAll;sceneSearch.append(b);return
   }
   if(indexing){sceneSearch.textContent='수업 장면을 찾는 중…';return}
   const matches=[];
   for(const c of courses){
    const units=cache.get(c.id);if(!units)continue;
    units.forEach(([book,title,items],u)=>items.forEach(([name,path],j)=>{
     const t=clean(name),h=clean(title),s=clean(c.name+book)+h+t;
     if(q.every(x=>s.includes(x)))matches.push({key:c.id,sid:sceneId(path),name,sub:c.name+' · '+(u+1)+'. '+title+' · '+(j+1)+'장',score:q.reduce((a,x)=>a+(t.includes(x)?2:h.includes(x)?1:0),0)})
    }))
   }
   matches.sort((a,b)=>b.score-a.score);
   if(matches.length){$('nohit').style.display='none';$('resultTitle').textContent='도구 목록 · '+rows.filter(o=>o.item.style.display!=='none').length+'개'}
   sceneSearch.append(node('strong','','수업 장면 '+matches.length+'건'));
   const done=node('button','','장면 접기');done.onclick=()=>{searching=false;$('q').dispatchEvent(new Event('input'))};sceneSearch.append(done);
   if(cache.size<courses.length){
    const retry=node('button','',(courses.length-cache.size)+'과목 다시 불러오기');retry.onclick=searchAll;sceneSearch.append(retry)
   }
   for(const x of matches.slice(0,limit)){
    const b=node('button','deskSceneHit','<small>'+esc(x.sub)+'</small>'+esc(x.name));b.onclick=async()=>{
     goKind('home');toggle(false);save('collapsed',false);await load(x.key,x.sid,false,true);
     if(course.value===x.key){lesson.scrollIntoView({block:'nearest'});launch.querySelector('a')?.focus({preventScroll:true})}
    };sceneSearch.append(b)
   }
   if(matches.length>limit){const more=node('button','','다음 '+Math.min(matches.length-limit,12)+'건 더 보기');more.onclick=()=>{limit+=12;runSearch()};sceneSearch.append(more)}
  };
  const choose=(select,labels)=>select.replaceChildren(...labels.map((name,i)=>new Option(name,i)));
  let chapters=[],last=read('recent',[]);
  last=Array.isArray(last)?last.filter(x=>x&&courses.some(c=>c.id===x.key)&&/^s[a-z0-9]+$/.test(x.sid)).slice(0,4):[];
  course.replaceChildren(...courses.map(c=>new Option(c.name,c.id)));
  const showRecent=()=>{
   recent.replaceChildren();
   const prev=last.filter(x=>x.key!==course.value);
   if(prev.length){
    recent.append(node('span','','최근 수업'));
    for(const x of prev){
     const b=node('button','',esc(courses.find(c=>c.id===x.key).name));
     b.onclick=()=>load(x.key,x.sid);recent.append(b)
    }
   }
  };
  const open=(label,href,cls='')=>{
   const a=node('a',cls,esc(label)+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a
  };
  const safe=s=>{
   if(typeof s!=='string'||!/^\/(?![\/\\])/.test(s))return '';
   const u=new URL(s,location.origin);
   if(['bp-slide','bp-sheet','module-stage'].some(p=>u.searchParams.has(p)))u.searchParams.set('lesson-tab','1');
   return u.href
  };
  function paintScene(remember=true,one=false){
   const u=unit.selectedIndex,i=scene.selectedIndex,row=chapters[u]?.[2][i],key=course.value;
   if(!row)return;
   $('dsFull').textContent=chapters[u][2].length>1?(row[0].split(' — ').slice(1).join(' — ')):row[0];
   const sid=sceneId(row[1]),scope=scopeOf(key,u,i),game=new URL('arcade/#solo/'+scope+'/field/'+sid,location.href).href;
   const main=safe(row[1]),sheet=safe(row[2]),print=safe(row[3]);
   selected=key;
   launch.replaceChildren();
   if(main)launch.append(open('수업 열기',main,'dsPrimary'));
   if(sheet)launch.append(open(row[3]?'PC 활동지':'활동지',sheet));
   if(print)launch.append(open('A4 인쇄',print));
   launch.append(open('단원 게임',game,'dsPlay'));
   const send=node('button','dsSend','학생 링크 · QR');
   send.id='dsSend';send.setAttribute('aria-controls','dsShare');send.setAttribute('aria-expanded',String(!$('dsShare').hidden));
   send.onclick=()=>{delivery.toggle($('dsShare').hidden);if(!$('dsShare').hidden)$('dsShare').scrollIntoView({block:'nearest'})};
   launch.append(send,open('학생 피드백','feedback/studio.html#solo/'+scope+'/field/'+sid+'/select?topic='+encodeURIComponent(row[0])));
   $('dsPosition').hidden=chapters[u][2].length===1;
   $('dsCurrent').textContent='시작 장면 변경　'+(i+1)+' / '+chapters[u][2].length+' · '+row[0].split(' — ')[0];
   delivery.assign(key,u,chapters[u],i,one);
   if(remember){
    last=[{key,sid},...last.filter(x=>x.key!==key)].slice(0,4);
    $('dsLast').textContent=save('recent',last)?'이 기기에 선택 저장됨':'현재 창에서만 유지';
   }
   showRecent()
  }
  function setUnit(i=0,remember=true,one=false){
   choose(scene,chapters[unit.selectedIndex][2].map((row,j)=>(j+1)+'. '+row[0]));
   scene.selectedIndex=i;$('dsPosition').open=false;paintScene(remember,one)
  }
  async function load(key,sid,auto=false,one=false){
   if(!courses.some(c=>c.id===key))return;
   const token=++seq;course.value=key;selected='';chapters=[];
   unit.disabled=scene.disabled=true;choose(unit,[]);choose(scene,[]);
   $('dsFull').textContent='';
   delivery.reset();$('dsPosition').hidden=true;
   launch.textContent='단원 목록을 여는 중…';$('dsLast').textContent='';
   try{
    await getUnits(key);
    if(token!==seq)return;
    chapters=cache.get(key);
    const found=chapters.findIndex(a=>a[2].some(row=>sceneId(row[1])===sid));
    choose(unit,chapters.map((x,j)=>(j+1)+'. '+x[1]+(chapters.some((t,a)=>a!==j&&t[1]===x[1])?' · '+x[2][0][0].split(' — ')[0]:'')));
    unit.selectedIndex=Math.max(found,0);
    unit.disabled=scene.disabled=false;
    setUnit(found>=0?chapters[found][2].findIndex(r=>sceneId(r[1])===sid):0,!auto,one);
    if(auto&&found>=0)$('dsLast').textContent='마지막으로 선택한 수업';
   }catch{
    if(token!==seq)return;
    launch.textContent='단원 목록을 열 수 없습니다. 아래에서 자료를 찾거나 ';
    const retry=node('button','','다시 시도');retry.onclick=()=>load(key,sid);launch.append(retry)
   }
  }
  launch.addEventListener('click',()=>{if(selected&&last[0]?.key!==selected){
   last=[{key:selected,sid:sceneId(chapters[unit.selectedIndex][2][scene.selectedIndex][1])},...last.filter(x=>x.key!==selected)].slice(0,4);
   save('recent',last);showRecent()
  }});
  course.onchange=()=>load(course.value,last.find(x=>x.key===course.value)?.sid);
  unit.onchange=()=>setUnit();scene.onchange=()=>{paintScene(true,true);$('dsPosition').open=false};
  const toggle=hide=>{
   $('dsPanel').hidden=hide;$('dsHide').textContent=hide?'펼치기':'접기';
   $('dsHide').setAttribute('aria-expanded',String(!hide))
  };
  $('dsHide').onclick=()=>{toggle(!$('dsPanel').hidden);save('collapsed',$('dsPanel').hidden)};
  toggle(read('collapsed',false)===true);
  load(last[0]?.key||(ids.has('drafting')?'drafting':courses[0].id),last[0]?.sid,true)
 }
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||document.body.classList.contains('game-view')||document.querySelector('dialog[open]'))return;
  if(e.key==='/'&&!e.target.closest('input,select,textarea,button,[contenteditable]')){e.preventDefault();$('q').focus()}
  if(e.key==='Escape'&&e.target===$('q')){e.preventDefault();goKind('home')}
 });
 const paint=(kind,route,homePage)=>{
  const start=homePage&&!route.focus;
  runSearch();
  lesson.hidden=!start||!teacher||!courses.length;pinsBar.hidden=!start;
  extras.hidden=!start;line.hidden=start;crumb.hidden=start||route.focus;
  if(!start)extras.open=false;
  if(!crumb.hidden){
   const back=node('button','','‹ 분야 선택');back.onclick=home;
   crumb.replaceChildren(back);
   const field=grid.querySelector('[data-kind="'+kind+'"]');
   if(field)crumb.append(node('b','',esc(hubGroups[kind==='extra'?7:+kind][0])));
   if(kind==='picked'&&teacher){const b=node('button','','묶음 저장 · 불러오기');b.onclick=()=>{toggleSets(true);fast.scrollIntoView()};crumb.append(b)}
  }
  $('resetFind').hidden=!route.focus;

  if(route.focus&&route.cert?.items?.length&&route.links?.length){
   const lab=$('labArea'),all=lab.querySelector('.labRows');
   if(all){const d=node('details','','<summary>연계 실습 '+route.links.length+'건 보기</summary>');all.before(d);d.append(all)}
  }
 };
 document.body.classList.add('deskReady');
 return {count,pins,paint}
};
