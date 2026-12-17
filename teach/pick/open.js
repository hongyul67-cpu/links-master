/* URL의 과목 키만 받아 기존 분야별 자료실에서 필요한 카드를 가져온다. */
(async () => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const load = document.getElementById('pickState');
  const box = document.getElementById('cards');
  const courses = new Map();
  for (const g of window.TeacherSubjects || []) {
    for (const c of g.courses) courses.set(c.key, {slug:g.slug,field:g.name,...c});
  }
  const raw = params.get('v1') || '';
  const match = /^([1-9][0-9]*)-([A-Za-z0-9]+)$/.exec(raw);
  const keys = Array.from(match?.[2] || '');
  if (params.getAll('v1').length!==1 || !keys.length || Number(match[1])!==keys.length || keys.length>courses.size ||
      new Set(keys).size!==keys.length || keys.some(k=>!courses.has(k))) {
    load.textContent = '공유 주소를 확인할 수 없습니다. 선생님에게 링크 전체를 다시 받아 주세요.';
    return;
  }
  try {
    const selected = keys.map(k=>courses.get(k));
    const groups = [...new Set(selected.map(c=>c.slug))];
    const found = new Map();
    await Promise.all(groups.map(async slug => {
      const ctl = new AbortController();
      const timer = setTimeout(()=>ctl.abort(),18000);
      try {
        const response = await fetch('../'+slug+'/',{credentials:'omit',signal:ctl.signal});
        if (!response.ok) throw Error('field');
        const doc = new DOMParser().parseFromString(await response.text(),'text/html');
        for (const c of selected.filter(t=>t.slug===slug)) {
          const card = doc.getElementById('course-'+c.id)?.closest('article');
          if (!card || !card.querySelector('[data-more]') || !card.querySelector('.tri')) throw Error('course');
          const label = card.querySelector('.eyebrow');
          label.textContent = c.field+' · '+label.textContent;
          found.set(c.key,document.importNode(card,true));
        }
      } finally {clearTimeout(timer);}
    }));
    box.replaceChildren(...keys.map(k=>found.get(k)));
    // 분야별 화면과 검색·더보기 동작을 함께 사용한다.
    const script = document.createElement('script');
    script.src = '../field.js?v=1218a';
    await new Promise((ok,fail)=>{ script.onload=ok; script.onerror=fail; document.body.append(script); });
    load.hidden = true;
    box.hidden = false;
    document.getElementById('count').textContent = selected.length+'과목';
    document.querySelector('.search').hidden = false;
    document.getElementById('intro').hidden = false;
    document.querySelector('footer').hidden = false;
    document.title = (selected.length===1?selected[0].name:'선택한 '+selected.length+'과목')+' · 교사용 수업 자료실';
  } catch (_) {
    box.replaceChildren();
    load.textContent = '자료를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
    const retry = document.createElement('button');
    retry.className='line';
    retry.type='button';
    retry.textContent='다시 시도';
    retry.onclick=()=>location.reload();
    load.append(retry);
  }
})();
