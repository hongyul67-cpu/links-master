/* 학교 자료실의 고정 공개 주소만 공유한다. 개인 허브의 주소·검색·설정은 전달하지 않는다. */
(() => {
  'use strict';
  const fields = [
  {
    "slug": "automation",
    "name": "자동화와 전기",
    "subjects": [
      "스마트공장",
      "자동화설비",
      "시퀀스 제어",
      "전자 기계 이론",
      "디지털 논리 회로",
      "전자 회로",
      "전기기능사 필기"
    ]
  },
  {
    "slug": "process",
    "name": "설비와 공정",
    "subjects": [
      "반도체설비보전",
      "공조냉동과 자동제어",
      "신재생에너지 발전설비",
      "가스기능사"
    ]
  },
  {
    "slug": "drawing",
    "name": "도면과 설계",
    "subjects": [
      "기초 제도와 도면읽기",
      "작도와 투상",
      "기계제도 기호",
      "컴퓨터 지원 설계와 3차원 모델링",
      "3D프린터 운용"
    ]
  },
  {
    "slug": "mechanics",
    "name": "재료와 기계",
    "subjects": [
      "금속재료시험",
      "열처리",
      "기계수동조립",
      "기계요소설계",
      "공유압",
      "용접",
      "컴퓨터 수치제어 가공",
      "기계공작법과 절삭가공"
    ]
  },
  {
    "slug": "industry",
    "name": "산업과 교통",
    "subjects": [
      "공업 일반",
      "철도교통안전관리자",
      "철도 환승 설계실(선택 실습)",
      "드론 제작",
      "항공기 기체정비"
    ]
  },
  {
    "slug": "office",
    "name": "사무와 정보",
    "subjects": [
      "컴퓨터활용능력 1급",
      "컴퓨터활용능력 2급",
      "ITQ 한글",
      "ITQ 엑셀",
      "ITQ 파워포인트"
    ]
  },
  {
    "slug": "career",
    "name": "진로와 기초학습",
    "subjects": [
      "성공적인 직업생활",
      "취업과 NCS 직업기초능력",
      "취업 면접",
      "국어·영어·수학 기초학력 보충",
      "사회생활 준비",
      "수학 도형의 방정식"
    ]
  },
  {
    "slug": "ai",
    "name": "인공지능과 프로젝트",
    "subjects": [
      "단계별 인공지능 활용",
      "AI 활용 리터러시",
      "캡스톤디자인"
    ]
  }
];
  const $ = id => document.getElementById(id);
  const dialog = $('teacherShare'), picker = $('tsPicker'), out = $('tsLink');
  let chosen, image;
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
    const url = 'https://hongyul67-cpu.github.io/links-master/teach/' + field.slug + '/';
    status('');
    picker.setAttribute('aria-expanded','false');
    picker.textContent = '분야 선택 · ' + field.name;
    $('tsFields').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.slug === field.slug)));
    $('tsField').textContent = field.name + ' · ' + field.subjects.length + '과목';
    $('tsSubjects').textContent = field.subjects.join(' · ');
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
    select(chosen || fields[0]);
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
    a.download = chosen.name + '-교사용-QR.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    status('QR 이미지 저장을 요청했습니다.');
  };
  $('tsNative').hidden = !navigator.share;
  $('tsNative').onclick = async () => {
    try { await navigator.share({title:chosen.name + ' 교사용 수업 자료실', url:out.value}); }
    catch (e) { if (e.name!=='AbortError') status('링크 복사를 이용해 주세요.'); }
  };
})();