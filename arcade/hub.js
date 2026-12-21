// 수업 코드 없이 공개 과목 ID와 게임 주소만 전달한다.
window.subjectArcade=(()=>{
 const map={"jedo-figures":["drafting"],"drawing-master-hub":["drafting"],"domyeon-master":["drafting"],"section-view-explorer":["projection"],"basic-construction-master":["projection"],"tusang-master":["projection"],"three-view-trainer":["projection"],"block-view-matching":["projection"],"danmyeon-master":["projection"],"teuksu-tusang-master":["projection"],"jeongaedo-master":["projection"],"mechanical-drawing-symbols":["drawing-symbols"],"material-symbol-master":["drawing-symbols"],"weld-symbol-master":["drawing-symbols"],"cad-3d-master":["cad"],"autocad-master":["cad"],"3dprinter-master":["3d-printing"],"metal-materials-master":["materials"],"heat-treatment-master":["heat-treatment"],"manual-assembly-master":["assembly"],"machine-element-master":["machine-elements"],"machining-master":["machining"],"cnc-master":["cnc"],"welding-master":["welding"],"smart-factory-master":["smart-factory"],"sequence-plc-master":["automation"],"automation-practical-exam":["automation"],"automation-equipment-exam":["automation"],"automation-plc-exam":["automation"],"sequence-master":["sequence"],"semicon-maintenance-master":["semiconductor"],"semicon-practical-master":["semiconductor"],"pneumatic-master":["fluid-power"],"electrician-written-exam":["electrical"],"digital-logic-master":["digital-logic"],"electronic-circuit-master":["electronics"],"jeonja-gigye-master":["electromechanics"],"sinjaesaeng-master":["renewable-energy"],"hvac-master":["hvac"],"gongjo-master":["hvac"],"gas-craftsman-master":["gas"],"gas-craftsman-cbt":["gas"],"gas-craftsman-practical":["gas"],"drone-master":["drones"],"aircraft-airframe-master":["airframe"],"cheolgyoan-master":["railway","railway-transfer"],"comhwal":["computer-skills-1"],"comhwal-cbt":["computer-skills-1"],"comhwal-excel":["computer-skills-1"],"comhwal-access":["computer-skills-1"],"comhwal2":["computer-skills-2"],"comhwal2-cbt":["computer-skills-2"],"comhwal2-excel":["computer-skills-2"],"gicho-hakryeok-master":["basic-skills"],"math-dohyeong-master":["geometry"],"gongeop-ilban-master":["industry"],"itq-hangul":["itq-hangul"],"itq-excel":["itq-excel"],"itq-powerpoint":["itq-presentation"],"job-life-master":["work-life"],"ncs-master":["career-ncs"],"korail-review":["career-ncs"],"gojol-chaeyong":["career-ncs"],"interview-master":["interview"],"social-life-tools":["social-life"],"ai-step-master":["ai-steps"],"ai-literacy-master":["ai-literacy"],"capstone-master":["capstone"],"smart-factory-cbt":["smart-factory"],"ncs-practice":["career-ncs"],"public-elec-master":["electrical"],"railway-general-master":["railway"],"kai-interview-master":["interview"]},certs=[["cert-auto","자동화설비기능사"],["cert-semi","반도체설비보전기능사"],["cert-renewable","신재생에너지발전설비기능사"],["cert-printer","3D프린터운용기능사"],["cert-electric","전기기능사"],["cert-railway","철도교통안전관리자"],["cert-heat","열처리기능사"],["cert-metal","금속재료시험기능사"],["cert-com1","컴퓨터활용능력 1급"],["cert-com2","컴퓨터활용능력 2급"],["cert-hwp","ITQ 한글"],["cert-sheet","ITQ 엑셀"],["cert-ppt","ITQ 파워포인트"],["cert-factory","스마트공장기능사"],["cert-gas","가스기능사"],["cert-train","철도차량정비기능사"],["cert-weld","용접산업기사"],["cert-electronics","전자산업기사"],["cert-draw","전산응용기계제도기능사"],["cert-design","기계설계산업기사"],["cert-lathe","컴퓨터응용선반기능사"],["cert-mill","컴퓨터응용밀링기능사"],["cert-fluid","공유압기능사"],["cert-tig","가스텅스텐아크용접기능사"],["cert-cnc","컴퓨터응용가공산업기사"],["cert-cool","공조냉동기계기능사"]];
 const allowed=new Set(Object.values(map).flat());
 const groups=t=>{
  const repo=t.repo||/^(?:https:\/\/hongyul67-cpu\.github\.io)?\/([^/?#]+)/.exec(t.url||'')?.[1];
  const ids=Object.hasOwn(map,repo)?map[repo]:Array.isArray(t.semesterPlans)?t.semesterPlans.map(pair=>pair?.[1]):[];
  return [...new Set(ids.filter(id=>allowed.has(id)))]
 };
 const jump=(k,name)=>`<a class="go-course arcade-link" target="_blank" rel="noopener noreferrer" href="arcade/#solo/${k}">${name} ↗</a>`;
 const tidy=s=>s.replace(/[^가-힣a-z0-9]/gi,'').toLowerCase();
 return {
  groups,
  activity(url,course){
   const u=new URL(url,location.origin);
   if(u.origin!==location.origin)return url;
   if(u.pathname.endsWith('/line-mission.html'))u.searchParams.delete('v');
   const s=u.pathname+u.search+u.hash;
   const key=course||(s.includes('/cheolgyoan-master/timetable.html')?'railway-transfer':groups({url:s})[0]);
   if(!allowed.has(key))return url;
   let n=17;for(const c of s)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
   return '/links-master/arcade/#solo/'+key+'/workshop/all/g'+n.toString(36)
  },
  badge(t){
   const keys=groups(t);if(!keys.length||t.type==='게임')return '';
   const practice=/cbt|exam|필기시험|모의시험|기출/i.test([t.name,t.repo,t.url].join(' '));
   return `<a class="tag t-game" href="arcade/#solo/${keys[0]}/field" target="_blank" rel="noopener noreferrer">🎮 ${practice?'게임 연습':'게임'} ↗</a>`
  },
  card(t){
   return groups(t).map(k=>jump(k+'/field',k==='railway-transfer'?'🎮 환승 게임':k==='career-ncs'?'🎮 NCS 영역별 게임':k==='basic-skills'?'🎮 국영수 과목별 게임':/cbt|exam|기출/i.test([t.repo,t.name,t.url].join(' '))?'🎮 게임 연습':'🎮 소단원 게임')).join(' ')
  },
  cert(label){
   let selected=certs.filter(([k,title])=>tidy(label).includes(tidy(title)));
   if(!selected.length&&tidy(label).startsWith('itq'))selected=certs.filter(([,title])=>title.startsWith('ITQ'));
   return selected.map(([k,title])=>jump(k+'/field','🎮 '+(selected.length>1?title+' ':'')+'게임 연습')+' '+jump(k,(selected.length>1?title+' ':'')+'연습 CBT')).join(' ')||jump('exams','🎮 자격증 게임 · 연습 CBT')
  }
 }
})();
