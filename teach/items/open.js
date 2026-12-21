(() => {
  'use strict';
  const target=document.getElementById('items'), summary=document.getElementById('summary');
  function failed() {
    summary.textContent='목록을 불러오지 못했습니다. 연결을 확인하고 다시 시도하세요.';
    const retry=document.createElement('button');
    retry.textContent='다시 시도';
    retry.onclick=()=>location.reload();
    target.replaceChildren(retry);
  }
  if (!window.LessonItems) return failed();
  const {types,el,decode}=window.LessonItems;
  function link(path,title) {
    const url=new URL(path,location.origin);
    if (url.origin!==location.origin || !path.startsWith('/')) throw Error();
    const a=el('a','',title+' ↗');
    a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  }
  function challengePath(id,path){
    let n=17;
    for(const c of path)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
    return '/links-master/arcade/#solo/'+id+'/s'+n.toString(36);
  }
  function actions(kind,paths,id) {
    const bar=el('div','actions');
    if (kind===3) bar.append(link(paths[0],'게임 열기'));
    if (kind===1 || kind===0) bar.append(link(paths[1],'슬라이드'));
    if (kind===2 || kind===0) {
      if (paths[3]) bar.append(link(paths[2],'PC 활동지'),link(paths[3],'A4 인쇄'));
      else bar.append(link(paths[2],'PC·A4 활동지'));
    }
    if(kind<3&&paths[1]){
      const target=challengePath(id,paths[1]);
      bar.append(link(target.replace('/'+id+'/s','/'+id+'/field/s'),'🎮 이 장 게임 · 과제'),link(target,'장별 미니게임'));
    }
    return bar;
  }
  function card(row) {
    const box=el('article'), tag=el('div','meta');
    tag.append(el('span','type t'+row.type,types[row.type]),el('span','',row.info));
    box.append(tag,el('h3','',row.title));
    if(row.type===0&&row.links.length)tag.append(link(challengePath(row.id,row.links[0][1]).replace('/'+row.id+'/s','/'+row.id+'/field/s'),'🎮 첫 장 게임'));
    if (row.type===0) {
      const section=el('details');
      section.append(el('summary','','슬라이드와 활동지 '+row.links.length+'장 보기'));
      const list=el('ol');
      for (const slide of row.links) {
        const item=el('li');
        item.append(el('strong','',slide[0]),actions(0,slide,row.id));
        list.append(item);
      }
      section.append(list);
      box.append(section);
    } else box.append(actions(row.type,row.links,row.id));
    return box;
  }
  function render() {
    const params=new URLSearchParams(location.search);
    const rows=params.size===1?decode(params.get('v1')):[];
    if (!rows.length) {
      summary.textContent='공유 주소가 올바르지 않습니다. 받은 링크 전체를 다시 열거나 QR코드를 다시 읽어 주세요.';
      return;
    }
    const courses=new Map(), frag=document.createDocumentFragment();
    for (const row of rows) {
      if (!courses.has(row.id)) {
        const section=el('section');
        section.append(el('h2','',row.course),el('div','cards'));
        frag.append(section);courses.set(row.id,section);
      }
      courses.get(row.id).lastChild.append(card(row));
    }
    target.replaceChildren(frag);
    summary.textContent=courses.size+'과목 · 자료 '+rows.length+'개';
    document.title=rows[0].course+(courses.size>1?' 외 '+(courses.size-1)+'과목':'')+' · 공유받은 수업 자료';
  }
  const src=document.createElement('script');
  src.src='catalog.js?v=1221p1';
  src.onload=()=>{try { render(); } catch (_) { failed(); }};
  src.onerror=failed;
  document.head.append(src);
})();
