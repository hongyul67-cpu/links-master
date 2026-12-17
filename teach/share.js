/* 학교 자료실의 고정 공개 주소만 공유한다. 개인 허브의 주소·검색·설정은 전달하지 않는다. */
(() => {
  'use strict';
  const fields = window.TeacherSubjects.map(f=>({...f,subjects:f.courses.map(c=>c.name)}));
  const $ = id => document.getElementById(id);
  const dialog = $('teacherShare'), picker = $('tsPicker'), out = $('tsLink');
  let chosen, image, materialSet;
  const status = text => { $('tsStatus').textContent = text; };

  function showQR(url) {
    const qr = qrcode(0, 'M');
    qr.addData(url, 'Byte');
    qr.make();
    const count = qr.getModuleCount(), margin = 5, unit = 18;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (count + 2 * margin) * unit;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#081826';
    for (let y=0; y<count; y++) {
      for (let x=0; x<count; x++) {
        if (qr.isDark(y,x)) ctx.fillRect((x+margin)*unit,(y+margin)*unit,unit,unit);
      }
    }
    return canvas.toDataURL('image/png');
  }
  function select(field) {
    chosen = field;
    if (!field.key && !field.materials) currentField = field;
    const url = 'https://hongyul67-cpu.github.io/links-master/teach/' + (field.materials?'items/?v1='+field.materials:field.key?'pick/?v1='+field.subjects.length+'-'+field.key:field.slug+'/');
    status('');
    picker.setAttribute('aria-expanded','false');
    picker.textContent = '분야 선택 · ' + field.name;
    $('tsFields').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.slug === field.slug)));
    $('tsField').textContent = field.materials ? field.name : field.name + ' · ' + field.subjects.length + '과목';
    $('tsSubjects').textContent = field.subjects.join(' · ');
    out.rows = field.materials ? (url.length>120 ? 4 : 3) : field.key && url.length>76 ? 3 : 2;
    out.value = url;
    $('tsOpen').href = url;
    const img = $('tsQR');
    img.removeAttribute('src');
    image = '';
    try { image = showQR(url); } catch (_) { /* 주소 복사는 계속 제공 */ }
    img.hidden = $('tsSave').hidden = !image;
    $('tsNoQR').hidden = !!image;
    if (image) {
      img.src = image;
      img.alt = field.name + ' 교사용 수업 자료실 QR코드';
    }
    dialog.scrollTop = 0;
  }
  const catalog = fields.flatMap(f => f.courses);
  const picked = new Set();
  let currentField = fields[0], mode = 'field', only = false;
  const norm = text => text.toLowerCase().replace(/[\s·\-]/g,'');
  function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  const sections = fields.map(f => {
    const section = element('section','ts-group');
    const heading = element('div','ts-group-head');
    const groupBtn = element('button','ts-group-btn');
    groupBtn.type = 'button';
    heading.append(element('h3','',f.name), groupBtn);
    const items = element('div','ts-options');
    const rows = f.courses.map(c => {
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.value = c.key;
      box.dataset.course = c.id;
      const label = element('label','ts-option');
      label.append(box, document.createTextNode(c.name));
      items.append(label);
      box.onchange = () => {
        if (box.checked) picked.add(c.key); else picked.delete(c.key);
        refresh();
      };
      return {box,label,key:c.key,alias:norm(f.name+' '+c.name+' '+c.id)};
    });
    groupBtn.onclick = () => {
      const visible = rows.filter(r => !r.label.hidden);
      const all = visible.every(r => picked.has(r.key));
      visible.forEach(r => all ? picked.delete(r.key) : picked.add(r.key));
      refresh();
    };
    section.append(heading,items);
    $('tsList').append(section);
    return {section,groupBtn,rows,field:f.name};
  });
  function refresh() {
    const q = norm($('tsQuery').value);
    let visible = 0;
    for (const {section,groupBtn,rows,field} of sections) {
      let count = 0, selected = 0;
      for (const row of rows) {
        row.box.checked = picked.has(row.key);
        row.label.hidden = (only && !row.box.checked) || !row.alias.includes(q);
        if (row.label.hidden) continue;
        count++;
        if (row.box.checked) selected++;
      }
      section.hidden = count===0;
      visible += count;
      groupBtn.hidden = only || count<2;
      groupBtn.textContent = (q ? '검색 결과 ' : '분야 전체 ') + (selected===count?'해제':'선택');
      groupBtn.setAttribute('aria-label',field+' '+groupBtn.textContent);
    }
    $('tsBadge').hidden = !picked.size;
    $('tsBadge').textContent = picked.size;
    $('tsOnly').setAttribute('aria-pressed',String(only));
    $('tsTotal').textContent = picked.size+'과목 선택';
    $('tsEmpty').hidden = visible>0;
    $('tsEmpty').textContent = only&&!picked.size ? '선택한 과목이 없습니다. 선택한 과목만 보기를 해제해 주세요.' : '일치하는 과목이 없습니다.';
    $('tsCreate').disabled = $('tsClear').disabled = !picked.size;
  }
  function panel(next) {
    mode = next;
    const choosing = mode==='choose', field = mode==='field';
    $('tsByField').setAttribute('aria-pressed',String(field));
    const materials = mode==='items' || mode==='itemResult';
    $('tsByCourse').setAttribute('aria-pressed',String(!field&&!materials));
    $('tsByItem').setAttribute('aria-pressed',String(materials));
    $('itPicker').hidden = mode!=='items';
    $('tsEdit').textContent = materials ? '자료 다시 선택' : '과목 다시 선택';
    $('tsChooser').hidden = !choosing;
    $('tsLayout').hidden = choosing || mode==='items';
    $('tsLayout').classList.toggle('ts-custom',!field);
    $('tsEdit').hidden = field;
    $('tsHelp').textContent = field
      ? '선택한 분야의 수업 자료실을 공유합니다. 잠긴 자료는 기존 수업 코드가 필요합니다.'
      : choosing ? '다른 분야에서도 과목을 더 고를 수 있습니다. 선택한 과목을 하나의 링크로 보냅니다.'
        : '아래 과목만 담은 수업 자료실입니다. 잠긴 자료는 기존 수업 코드가 필요합니다.';
    if (field) select(currentField);
    if (mode==='items') {
      $('tsHelp').textContent='과목을 바꿔 가며 여러 자료를 한 링크에 담을 수 있습니다.';
      window.LessonItems.choose(result=>{
        materialSet=result;
        panel('itemResult');
        $('tsEdit').focus({preventScroll:true});
      });
    }
    if (mode==='itemResult') {
      $('tsHelp').textContent='선택한 자료만 목록에 표시됩니다. 잠긴 자료는 기존 수업 코드가 필요합니다.';
      select(materialSet);
    }
    if (choosing) {
      $('tsQuery').value = '';
      only = false;
      refresh();
      $('tsList').scrollTop = 0;
    }
    if (mode==='result') {
      const list = catalog.filter(c=>picked.has(c.key));
      select({name:'선택한 수업',subjects:list.map(c=>c.name),key:list.map(c=>c.key).join('')});
    }
    dialog.scrollTop=0;
  }
  $('tsQuery').oninput = () => { refresh(); $('tsList').scrollTop=0; };
  $('tsOnly').onclick = () => { only=!only; $('tsQuery').value=''; refresh(); $('tsList').scrollTop=0; };
  $('tsClear').onclick = () => { picked.clear(); panel('choose'); };
  $('tsByField').onclick = () => panel('field');
  $('tsByCourse').onclick = () => panel('choose');
  $('tsCreate').onclick = () => {
    if (!picked.size) return;
    panel('result');
    $('tsEdit').focus({preventScroll:true});
  };
  $('tsByItem').onclick = () => panel('items');
  $('tsEdit').onclick = () => {
    const items=mode==='itemResult';
    panel(items?'items':'choose');
    $(items?'tsByItem':'tsByCourse').focus({preventScroll:true});
  };
  fields.forEach(field => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.slug = field.slug;
    b.textContent = field.name;
    const n = document.createElement('small');
    n.textContent = field.subjects.length + '과목';
    b.append(n);
    b.onclick = () => {
      select(field);
      if (picker.offsetWidth) picker.focus({preventScroll:true});
    };
    $('tsFields').append(b);
  });
  picker.onclick = () => picker.setAttribute('aria-expanded', String(picker.getAttribute('aria-expanded')!=='true'));
  $('teacherShareBtn').onclick = () => {
    if (window.HubLock?.role?.() !== 'teacher') return;
    panel(mode);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  $('tsClose').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
  });
  out.onclick = () => out.select();
  $('tsCopy').onclick = async () => {
    const target = chosen;
    let copied=false;
    try { await navigator.clipboard.writeText(out.value); copied=true; }
    catch (_) {
      if (target !== chosen) return;
      out.focus(); out.select();
      try { copied=document.execCommand('copy'); } catch (_) {}
    }
    if (target === chosen) status(copied ? '링크를 복사했습니다.' : '주소를 선택했습니다. 복사를 눌러 주세요.');
  };
  $('tsSave').onclick = () => {
    if (!image) return;
    const a = document.createElement('a');
    a.href = image;
    a.download = chosen.name + (chosen.materials ? "-"+chosen.materials.slice(-4) : "") + (chosen.key ? '-'+chosen.subjects.length+'과목-'+chosen.key : '') + '-교사용-QR.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    status('QR 이미지 저장을 요청했습니다.');
  };
  $('tsNative').hidden = !navigator.share;
  $('tsNative').onclick = async () => {
    try { await navigator.share({title:(chosen.key ? chosen.subjects.length+'과목' : chosen.name)+' 교사용 수업 자료실', url:out.value}); }
    catch (e) { if (e.name!=='AbortError') status('링크 복사를 이용해 주세요.'); }
  };
})();
