(() => {
  'use strict';
  const search = document.getElementById('search');
  const cards = Array.from(document.querySelectorAll('article'));
  const count = document.getElementById('count');
  const normal = text => text.toLowerCase().replace(/[\s·\-]/g, '');
  const names = cards.map(c => normal(c.textContent));
  function filter() {
    const text = normal(search.value);
    let matched = 0;
    cards.forEach((card,i) => {
      card.hidden = !names[i].includes(text);
      if (!card.hidden) matched++;
    });
    count.textContent = matched + '과목';
    document.getElementById('empty').hidden = matched > 0;
  }
  search.addEventListener('input', filter);
  window.addEventListener('pageshow', filter);
  cards.forEach(card => {
    const dlg = card.querySelector('dialog');
    card.querySelector('[data-more]').onclick = () => {
      dlg.showModal();
      dlg.scrollTop = 0;
    };
    dlg.querySelector('button').onclick = () => dlg.close();
    dlg.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const b = dlg.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dlg.close();
    });
  });
})();
;(() => {
  const load=()=>{
    if(window.CourseTrail || document.querySelector('script[data-course-trail]'))return;
    const script=document.createElement('script');
    script.dataset.courseTrail='1';
    script.src='/links-master/teach/trail/connect.js?v=1221g';
    document.head.append(script);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});
  else load();
})();
