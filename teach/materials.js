/* v1 번호는 catalog.js의 순서로 정한다. 발급된 주소를 유지하려면 새 배열은 별도 버전으로 만든다. */
(() => {
  'use strict';
  const types = ['단원','슬라이드','활동지','게임'];
  const $ = id => document.getElementById(id);
  const norm = t => t.toLowerCase().replace(/[\s·-]/g,'');
  function el(tag,cls,text) {
    const n = document.createElement(tag);
    if (cls) n.className=cls;
    if (text) n.textContent=text;
    return n;
  }
  let all, loading;
  function index(){
    if (all) return all;
    const rows=[];
    for (const [id,[course,units,games,reserved]] of [
      ...Object.entries(window.LessonCatalogV1),
      ['drafting',[window.LessonCatalogV1.drafting[0],window.DrawingUnitsV1||[],[]]]
    ]) {
      // 공유를 중단한 자료의 번호는 비워 두고 뒤의 주소는 유지한다.
      if (reserved) { rows.length+=reserved; continue; }
      let unit, deck, parent;
      function add(type,title,info,links) {
        const item={n:rows.length,id,course,type,title,info,links,unit,deck,parent};
        rows.push(item);
        return item;
      }
      let number=0;
      for (const [book,name,slides] of units) {
        if (book!==deck || book==='실습 모듈') number=0;
        deck=book; unit=name; parent=undefined;
        const u=add(0,name,book+' · '+slides.length+'장',slides);
        parent=u.n;
        for (const slide of slides) {
          const label=++number+'장 · '+slide[0];
          add(1,label,name,slide);
          add(2,label,name,slide);
        }
      }
      unit=deck=parent=undefined;
      for (const [title,link,hint] of games) add(3,title,hint,[window.subjectArcade?.activity?.(link,id)||link]);
    }
    return all=rows;
  }
  // 작은 묶음은 번호 간격, 큰 묶음은 비트열로 보낸다. 누락·잘림은 검사값으로 걸러낸다.
  const digit = n=>n.toString(36);
  function check(data){
    let h=17;
    for (const c of data) h=(h*31+c.charCodeAt(0))%1679616;
    return digit(h).padStart(4,'0');
  }
  function encode(ids){
    const seq=[...ids].sort((a,b)=>a-b);
    if (!seq.length) throw Error();
    let prev=-1;
    const compact='n'+seq.map(n=>{const d=n-prev; prev=n; return digit(d);}).join('.');
    const bytes=new Uint8Array(1+(seq.at(-1)>>3));
    for (const n of seq) bytes[n>>3]|=1<<(n&7);
    const bits='b'+btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const data=bits.length<compact.length?bits:compact;
    return data+'.'+check(data);
  }
  function decode(s) {
    const list=index();
    if (!s || s.length>1800 || s.slice(-5)!=='.'+check(s.slice(0,-5))) return [];
    const a=s.slice(1,-5), seq=[];
    try {
      if (s[0]==='b') {
        const bytes=atob(a.replace(/-/g,'+').replace(/_/g,'/'));
        for (let i=0;i<bytes.length*8;i++) if (bytes.charCodeAt(i>>3)&(1<<(i&7))) seq.push(i);
      } else if (s[0]==='n') {
        let n=-1;
        for(const part of a.split('.')) {
          const d=parseInt(part,36);
          if (!(d>0 && d<=list.length)) return [];
          seq.push(n+=d);
        }
      }
      if (!seq.length || seq.at(-1)>=list.length || encode(seq)!==s) return [];
      return seq.map(n=>list[n]).filter(Boolean);
    } catch(_){return [];}
  }
  function load(){
    if (window.LessonCatalogV1) return Promise.resolve();
    if (!loading) loading=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='teach/items/catalog.js?v=1221p1';
      tag.onload=()=>window.LessonCatalogV1?resolve():reject();
      tag.onerror=reject;
      document.head.append(tag);
    });
    return loading;
  }
  let ready=false;
  async function choose(done) {
    if (ready) return;
    const host=$('itPicker');
    host.textContent='수업 목차를 불러오고 있습니다…';
    try { await load(); } catch (_) {
      loading=null;
      host.textContent='목차를 불러오지 못했습니다. ';
      const retry=el('button','','다시 시도');
      retry.onclick=()=>choose(done);
      host.append(retry); return;
    }
    if (ready) return;
    const rows=index(), picked=new Set(), catalog=window.LessonCatalogV1;
    let type=0, only=false;
    const course=el('select'), unit=el('select'), query=el('input'), tabs=el('div','it-tabs');
    const list=el('div'), toolbar=el('div','it-tools'), foot=el('div','ts-footer');
    const total=el('button'), clear=el('button','','전체 해제'), make=el('button','','링크·QR 만들기');
    course.id='itCourse'; unit.id='itUnit'; query.id='itQuery'; list.id='itList';
    course.setAttribute('aria-label','과목 선택'); unit.setAttribute('aria-label','단원 선택');
    query.type='search';query.placeholder='제목 또는 단원 검색';query.setAttribute('aria-label',query.placeholder);
    const extra=Object.keys(catalog).filter(id=>catalog[id][0]&&!window.TeacherSubjects.some(f=>f.courses.some(c=>c.id===id)));
    for (const f of [...window.TeacherSubjects,{name:'교실 놀이',courses:extra.map(id=>({id}))}]) {
      const g=el('optgroup');g.label=f.name;
      for (const c of f.courses) g.append(new Option(catalog[c.id][0],c.id));
      course.append(g);
    }
    const buttons=types.map((t,j)=>{
      const b=el('button','',t); b.dataset.type=j;
      b.onclick=()=>{type=j;only=false;query.value='';render();};
      tabs.append(b);return b;
    });
    total.id='itTotal';clear.id='itClear';make.id='itMake';
    total.setAttribute('aria-live','polite');
    const left=el('div');
    left.append(total,clear);foot.append(left,make);
    const filters=el('div','it-filters');
    filters.append(course,query);toolbar.append(filters,tabs,unit);
    const tip=el('p','it-tip');
    function counts(){
      clear.disabled=make.disabled=!picked.size;
      total.textContent=only?'← 더 고르기 ('+picked.size+')':'선택 목록 ('+picked.size+')';
      total.setAttribute('aria-pressed',String(only));
      total.disabled=!picked.size&&!only;
    }
    function render(reset=true) {
      const pos=list.scrollTop;
      toolbar.hidden=only;
      unit.hidden=type!==1&&type!==2;
      const q=norm(query.value), frag=document.createDocumentFragment();
      const mine=rows.filter(r=>r.id===course.value);
      buttons.forEach((b,j)=>{
        b.setAttribute('aria-pressed',String(type===j));
        b.disabled=!mine.some(r=>r.type===j);
      });
      tip.textContent=only?'공유할 자료를 확인하세요. 체크를 풀면 목록에서 빠집니다.':
        ['단원을 고르면 그 안의 슬라이드와 활동지를 함께 보냅니다.','고른 슬라이드가 바로 열립니다.','한 장을 고르면 학생 PC용과 A4 인쇄용을 함께 보냅니다.','고른 게임의 시작 화면으로 연결됩니다.'][type];
      const shown=only?[...picked].map(n=>rows[n]):mine.filter(r=>r.type===type &&
        (unit.hidden||!unit.value||r.parent===+unit.value) && (!q||norm([r.title,r.info,r.deck].join(' ')).includes(q)));
      for (const r of shown) {
        const label=el('label','ts-option'), box=el('input'), body=el('span');
        box.type='checkbox';box.value=r.n;
        const included=picked.has(r.parent);
        box.checked=picked.has(r.n)||included;
        box.disabled=included;
        const sub=only?r.course+' · '+types[r.type]+' · '+r.info:
          (included?'단원에 포함됨 · ':'')+r.info;
        body.append(el('small','',sub),el('strong','',r.title));
        label.append(box,body);frag.append(label);
        box.onchange=()=>{
          if(box.checked) {
            if(r.type===0) for (const n of picked) if(rows[n].parent===r.n) picked.delete(n);
            picked.add(r.n);
          } else picked.delete(r.n);
          if(only) {
            if(!picked.size) only=false;
            render(false);
          } else counts();
        };
      }
      if (!shown.length) frag.append(el('p','it-empty','해당 자료가 없습니다. 검색어나 단원을 바꿔 보세요.'));
      list.replaceChildren(frag);list.scrollTop=reset?0:pos;
      counts();
    }
    course.onchange=()=>{
      const [name,units,games]=catalog[course.value];
      if (!units.length) type=3; else if (type===3&&!games.length) type=0;
      unit.replaceChildren(new Option('모든 단원',''));
      for (const r of rows) if (r?.id===course.value && r.type===0) unit.append(new Option(r.title+' · '+r.deck,r.n));
      query.value='';render();
    };
    unit.onchange=()=>render();
    query.oninput=()=>render();
    total.onclick=()=>{only=!only;render();};
    clear.onclick=()=>{picked.clear();only=false;render();};
    make.onclick=()=>{
      if (!picked.size) return;
      const items=rows.filter(r=>picked.has(r.n));
      const titles=items.map(r=>r.course+' · '+types[r.type]+'  '+r.title);
      done({name:'수업 자료 '+items.length+'개',materials:encode(picked),subjects:titles});
    };
    host.replaceChildren(toolbar,tip,list,foot);
    course.onchange();ready=true;
  }
  window.LessonItems={types,el,decode,choose};
})();
