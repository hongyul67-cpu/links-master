/* 과목별 수업 연결. 공개 목차의 상대 경로만 사용하고 수업 코드는 URL에 넣지 않는다. */
(() => {
  'use strict';
  if (window.CourseTrail) return;
  const base=new URL('/links-master/teach/trail/',location.origin);
  const loc=new URL(location.href);
  const norm=s=>(s||'').toLowerCase().replace(/[\s·–—\-.,()①-⑳]/g,'');
  const route=u=>{
    const p=new URL(u,location.origin),lesson=p.searchParams.get('lesson');
    return p.pathname.replace(/\/index\.html$/,'/')+(lesson?'?lesson='+lesson:'');
  };
  const here=route(loc), courses={}, contexts=new Map();
  const $=x=>document.querySelector(x);
  function el(tag,text,cls){
    const n=document.createElement(tag);
    if (text) n.textContent=text;
    if (cls) n.className=cls;
    return n;
  }
  function btn(label,fn,cls){
    const n=el('button',label,cls);n.type='button';n.onclick=fn;return n;
  }
  function anchor(text,path,cls) {
    const u=new URL(path,location.origin);
    if (u.origin!==location.origin || !/^\/[^/]/.test(path)) throw Error('경로를 확인해 주세요.');
    const n=el('a',text+' ↗',cls);
    if(u.pathname==='/links-master/arcade/'&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\/?(?:\?sec=[^#\s]+)?$/.test(loc.searchParams.get('rc'))){
      for(const key of ['rc','sec','fixcls','cls','max','grade','dept','name'])if(loc.searchParams.has(key))u.searchParams.set(key,loc.searchParams.get(key));
    }
    if(['bp-slide','bp-sheet','module-stage'].some(p=>u.searchParams.has(p)))u.searchParams.set('lesson-tab','1');
    n.href=u.href;n.target='_blank';n.rel='noopener noreferrer';
    return n;
  }
  async function get(name) {
    const file=new URL(name+'.json',base);
    if(name==='list')file.searchParams.set('v',Math.floor(Date.now()/60000));
    const r=await fetch(file,{credentials:'omit',cache:'no-cache'});
    if(!r.ok) throw Error('목록 로드 실패');
    return r.json();
  }
  let registry={},host,root,dlg,main,label,active,actor;
  // 수업 주소와 단원만 전달한다. 학급 코드와 수업 중 입력한 값은 넘기지 않는다.
  let unitMap;
  function gameUnits(){
    return unitMap ||= fetch('/links-master/arcade/lesson-map.json',{credentials:'omit'})
      .then(r=>r.ok?r.json():{}).catch(()=>({}));
  }
  const lessonPage=path=>new URL(path,location.origin).pathname.replace(/\/index\.html$/,'/');
  function challengePath(id,path){
    let n=17;
    for(const c of path)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
    return '/links-master/arcade/#solo/'+id+'/s'+n.toString(36);
  }
  function gamePath(id,path){
    return challengePath(id,path).replace('/'+id+'/s','/'+id+'/field/s');
  }
  function gamesForSlide(id,path,links){
    const target=gamePath(id,path);
    links.append(anchor('🎮 이 장 게임 · 과제',target,'match'));
  }
  if(!here.startsWith('/links-master/')&&!loc.searchParams.has('paper')&&!loc.searchParams.has('hubPlay')){
    gameUnits().then(map=>{
      const matches=Object.values(map).flat().filter(item=>lessonPage(item[2])===lessonPage(here));
      if(!matches.length)return;
      function attach(){
        const nav=document.querySelector('.lnav-unit');
        if(!nav||nav.parentElement.querySelector('[data-arcade]'))return;
        const group=el('span','','lnav-unit');group.dataset.arcade='1';
        for(const k of Object.keys(map).filter(k=>map[k].some(x=>matches.includes(x)))){
          const path='/links-master/arcade/#solo/'+k+'/field';
          if(!nav.parentElement.querySelector('a[href*="#solo/'+k+'/field"]'))group.append(anchor('🎮 단원 게임',path,'lnav-game'))
        }
        nav.after(group);
      }
      attach();
      if(!document.querySelector('[data-arcade]')){
        const wait=new MutationObserver(()=>{attach();if(document.querySelector('[data-arcade]'))wait.disconnect()});
        wait.observe(document.body,{childList:true,subtree:true});setTimeout(()=>wait.disconnect(),15000);
      }
    });
  }
  function close(){
    dlg.close();
    actor?.focus({preventScroll:true});
  }
  function mount(){
    if (host?.isConnected) return;
    host=el('div');host.id='course-trail';document.body.append(host);
    host.style.cssText='position:static!important;width:0!important;height:0!important;margin:0!important;padding:0!important;display:block!important';
    root=host.attachShadow({mode:'open'});
    const style=el('link');style.rel='stylesheet';style.href=new URL('panel.css?v=1218k',base);
    dlg=el('dialog');dlg.setAttribute('aria-label','수업 이어가기');
    dlg.onclick=e=>{
      const b=dlg.getBoundingClientRect();
      if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))close();
    };
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    const header=el('header'),name=el('div');label=el('b');
    name.append(el('small','수업 이어가기'),label);
    const back=btn('돌아가기',close,'return');back.autofocus=true;
    header.append(name,back);main=el('main');
    dlg.append(header,main);root.append(style,dlg);
  }
  // 단원과 실습에서 함께 다루는 개념이 있는 경우만 추천한다.
  const concepts=['OSI','통신','센서','분류','포장','입출력','시퀀스','PLC','래더','공압','기동','접점','제어','공정','웨이퍼','기밀','절연','조립','배선','치수','표제란','척도','투상','단면','도면','용접','단위','부품','회로','도법','3D','모델링','가공','재료','기호','측정','불꽃','경도','인장','열처리','탄소','검사','함수','엑셀','피벗','지연','매크로','서식','환승','용기','로봇','네트워크','유압','공차','축척','설비','예측','비교','보수','정비','동력','모터','드론','수열','맞춤법','경로','문서','그래프','면접','계산','안전'];
  function best(title,options) {
    const n=norm(title);
    let rank=0,pick;
    for (const [name,path] of options){
      const m=norm(name);
      let score=0;
      for (const word of concepts) if(n.includes(norm(word))&&m.includes(norm(word)))score+=word.length;
      if (score>rank){rank=score;pick=[name,path];}
    }
    return pick;
  }
  function render(course,ui,si){
    const {units,extra}=course;
    const [deck,unit,slides]=units[ui],row=slides[si];
    const field=el('div','','selectors');
    const group=el('select');group.id='trail-unit';group.setAttribute('aria-label','단원 또는 실습 고르기');
    const chapter=el('select');chapter.id='trail-chapter';chapter.setAttribute('aria-label','슬라이드 고르기');
    units.forEach(([book,name],i)=>group.append(new Option(name+' · '+book,i)));
    slides.forEach(([title],i)=>chapter.append(new Option((i+1)+'장 · '+title,i)));
    group.value=ui;chapter.value=si;
    function show(u,s,target) {
      render(course,u,s);
      root.getElementById(target)?.focus({preventScroll:true});
    }
    group.onchange=()=>show(+group.value,0,group.id);
    chapter.onchange=()=>show(ui,+chapter.value,chapter.id);
    field.append(group,chapter);
    main.replaceChildren(field);
    const now=el('section');now.className='current';
    now.append(el('h3',row[0]),el('p','설명 화면에서 함께 복습한 뒤 같은 장의 활동지를 여세요.'));
    const links=el('div','','actions');
    links.append(anchor('설명·복습',row[1],'explain'));
    links.append(anchor(row[3]?'PC 활동지':'PC·A4 활동지',row[2],'sheet'));
    if(row[3])links.append(anchor('A4 인쇄',row[3],'sheet print'));
    gamesForSlide(course.id,row[1],links);
    now.append(links);main.append(now);
    const moves=el('div','','nav');
    for (const step of [-1,1]){
      let u=ui,j=si+step;
      if(j<0){u--;j=(units[u]?.[2].length||1)-1;}
      if(j>=slides.length && step>0){u++;j=0;}
      const next=units[u]?.[2][j],id=step<0?'prev':'next';
      const n=btn('',()=>show(u,j,'trail-chapter'),id);
      n.disabled=!next;
      n.append(el('b',step<0?'← 이전 장':'다음 장 →'),el('span',next?next[0]:(step<0?'첫 장':'마지막 장')));
      moves.append(n);
    }
    main.append(moves);
    const lab=units.filter(([book,name])=>book==='실습 모듈'&&name!==unit).map(([,name,list])=>[name,list[0][1]]);
    const title=row[0]+' '+unit;
    const related=best(title,lab);
    if(related){
      const block=el('section');block.append(el('h3','같은 개념으로 응용하기'));
      if (related)block.append(anchor('실습 · '+related[0],related[1],'lab'));

      main.append(block);
    }
    function fold(name,items,cls){
      if(!items.length)return;
      const det=el('details','',cls),box=el('div','','games');
      det.append(el('summary',name+' '+items.length+'개'));
      for(const [n,path,hint]of items){
        const duplicate=items.some(t=>t[0]===n&&t[1]!==path);
        box.append(anchor(n+(duplicate&&hint?' · '+hint:''),path));
      }
      det.append(box);main.append(det);
    }
    fold('응용 실습',lab,'labs');
    const tools=el('div','','tools');
    for(const [n,u]of extra)tools.append(anchor(n,u));
    main.append(tools,el('small','자료는 새 탭에서 열립니다. 이 창을 닫으면 보던 화면으로 돌아갑니다.','note'));
    dlg.scrollTop=0;
  }
  function locateSlide(course,info){
    const {units}=course;
    let u=0,s=0;
    const path=info.path||'';
    let found=false;
    for(let i=0;i<units.length&&!found;i++){
      const list=units[i][2];
      for (let j=0;j<list.length;j++){
        const url=new URL(list[j][1],location.origin);
        if (!path||route(url)!==route(path))continue;
        const params=new URL(path,location.origin).searchParams;
        const slide=info.bp||params.get('bp-slide')||params.get('bp-sheet');
        if(!info.module&&!info.bp&&['module-stage','teacherUnit','w'].some(k=>params.has(k)&&params.get(k)!==url.searchParams.get(k)))continue;
        if(info.bp&&url.searchParams.get('bp-slide')!==info.bp)continue;
        if(info.module){
          const a=norm(list[j][0]),b=norm(info.module.title);
          if(b && a!==b && !a.endsWith(b) && !b.endsWith(a))continue;
          if(info.module.number && +url.searchParams.get('module-stage')!==info.module.number && list.some(row=>norm(row[0])===b&&new URL(row[1],location.origin).searchParams.get('module-stage')===String(info.module.number)))continue;
        } else if(slide && url.searchParams.get('bp-slide')!==slide) continue;
        u=i;s=j;found=true;break;
      }
    }
    return {u,s,found};
  }
  // 화면을 넘긴 후에도 단원 첫 장이 아니라 지금 보이는 장의 주소를 사용한다.
  const pending=new Map();
  const lessonSlides=new Set('sffjztp s6seb88 s6wc0o0 s1yx1es4 s1wjdilf s17qap9 s84oigo s6i7z95 smjgmuj scg5qnq shs2pmm s1l0uf1y s1n9amvr s1m7402n sdiry4s s1sofyo4 sj6ps50 sf2g16v s1so1xro sgb04cq sdk5psh sb5zx3t so2w9po sj9n77o s1jgyglq s7xhisp sd3w8bi sdt7690 sn9hgor ssrhs3s s1yzhnj9 s1mfcie6 s14kq49o s1mij028 s1ruwyg4 slnfdj7 s89k9oh s1136qqo s1sncja8 smfuydb s44i8e7 s1prr6il se03xnj sm8tst s1x66whh s1jsbsmr swfoe4z sj1taa9 s1g7zqgh s12u4mlr s1p1jbs9 s1b7y2zm s1783h1x s1tj9a5x sazm6s5 sazm6s8 sazm6sa secebin secebio sihnl49 s165gvaa ss5hy5y ss5hy61 ss5hy63 ss5hy64 ss5hy6s s1xz7vl2 s1xz7vl4 s1xz7vl5 s12eejta s12eejtb s12eejtj s1u9gpgf s1x996du s1jve2j4 s1ml00ox s3qc5ct s3qc5ds s1e1cief s7tuxhi s1tuid4c s1ggn99m s1xqf1zq s1b7npk6 s188oc7j s216ram sei0smb s145orl s1s96ce6 s1evb8jg s1yw89ha s1lid5mk s1rmeh8u s1e8jde4 s811sh7 szhwx20 sm41t7a s1exoa9h s1fn8mx2 s129dj2c s1opaewf s1bbfb1p shcblir s1pgsyaj s1pgsyak s1pgsyam s1pgsyan s1pgsyaq s1pgsyar s1mo03qu s1mo03qx s1mo03qy s1mo03r0 s1mo03r1 s1mo03r2 s1mo03rp s1mo03rr s1mo03rt s1mo03ru s1mo03rw s1mo03sj s1mo03sk s1mo03sm s1ynblkv s1l9ghq5 s17vldvf syonum8 slasqri s7wxmws sg6q3cr s2suzi1 s1le47gc s18093lm sumdzqw sh8ivw6 s4zjm9b s4zjm9d s4zjm9e s4zjm9f s4zjm9g s4zjm9h s4zjm9i s4zjm9j scjo23m scjo23n scjo23o scjo23q scjo23r scjo23s scjo23t scjo23u scjo24o scjo25b scjo25c scjo25d scjo25e scjo25g scjo25h scjo25i scjo25j scjo25k scjo26a scjo26b scjo26c scjo274 scjo275 scjo277 scjo278 scjo279 scjo27a scjo27w scjo27x scjo27z snba7v8 sceo812 sceo815 sceo84g sdvny6 s1gtmsdd s1gtmsde s3t1646 s3t165p s3t165x s1sfq48l s1sfq48o s1sfq48p s1sfq48r s1sfq49e s1sfq49h s1sfq49l s1cyk6ok szkp2tu sm6tyz4 s8syv4e s1jjs704 s165x35e sss1zao sfe6vfy s1i6zf8v s14t4be5 srf97jf se1e3op s1pdou5m sqmhykq sd8muq0 s1yvvsue s1li0ozo sekfkum sekfkun sekfkuo sekfkup sekfkuq sekfkur sekfkus sekfkut sekfkuu sekfkvg sekfkvh sekfkvi sekfkvj sekfkvk sekfkvl sekfkvm sekfkvn sekfkvo sekfkvp sekfkwb sekfkwc sekfkwd sekfkwe sekfktv sekfktw sekfkwf sekfkwg sekfkwh sekfkwi sekfkx7 sekfkx8 se5k31h s1w0ngsb s1w0ngsg sitfawy s1o4liuw s1dd1w6h s1ner3bx s1rgo63a s1yw39jp s4tq7wo s1us11sy s13b3xa0 sagbk87 s2hlneu s1ru6n11 s1f7ncen s1u8jf9x s12ohwz5 s3wzpvk s1xqepfw s1ba602u s1sc6aic s20xzw5 s11uf4nr s5lzicg s4xtcbq s1rdhz8h s1ed72f6 s58sel szzwgtc s15nvjue s1ox4z5u skksa87 s76x6dh s1su64hv s1euwk3l s11h1g8v sapb8jf st0c2l4 sfmgyqe saim12c s1w5uz6q s1irzvc0 s15e4rha s1kzao2d s17lfk7n su7kgcx s1oepq9g s1oepq9j s1ovx9le s14optyj s14optz7 sta441q sfw9070 s2idwca s1o5mugo s1yeysqj s1rj1nx7 s1e56k2h s10rbg7r sndgcd1 s1un637i s1h9azcs s1pj0st s1ncryx7 s19ywv2h swl1r7r s1w25nrg s1ioajwq sa8e5iy sa8e5iz sa8e5j0 sa8e5j1 sa8e5j2 sa8e5j3 sa8e5j4 sx3qjfb sx3qjfc sx3qjfd sx3qjfe sx3qjff sx3qjfh sx3qjfi sx3qjfj sx3qjfk sx3qjg6 sx3qjg8 sx3qjg9 sx3qjga sx3qjgb sx3qjgc sx3qjge sx3qjgf sx3qjh1 sx3qjh2 sx3qjh3 sx3qjh5 sx3qjh6 sx3qjh7 sx3qjh8 sx3qjh9 sx3qjha sx3qjhx sx3qjhy sx3qjhz sx3qji0 s1coptqa szaupvk slwzm0u s8j4i64 swpnf3r ssbasdz sexfoj9 s1jkkoj s1n6tisx s14fpraa s1cg6iq6 sz2bevg slogb0q s8al760 spd0y0b s1i6nf2i s14ssb7s srex7d2 s62bfdj s1rpkdhx sli2sl0 s847oqa s1trgmuo siswiqp sfa2mfe s183p3hl suptzmv shbyvs5 s1a5lcuc s1qkcycv s1d6hui5 s6z09l8 s1sm97pm s1005jbs s1sts0dz s1ffwwj9 s1221soj soo6ott s1tqusgx s1gczom7 s12z4krh s2fk2it s1o2t0n7 s1aoxwsh sxb2sxr sjfy36c s15qwa0d ssd165n sez62ax s17ssjd4 s1layg7 suexfie suojlpo shaohuy s1h1qm94 s13nviee sqa0ejo scw5aoy s15prrr5 spv3vdd sch8rin syvuim6 syvuimb syvuimc syvuime s1j2hsqp syxomor syxomph sbz65tf sbz65tk sg4qqhq sg4qqkb sg4qql9 sg4qqm1 sis0jct sis0jcx sdvk87p sdvk87w sdvk87y sdvk88n sr7xqjl s1br121c s10f27jd s1x8za9a s1x8za9e s1kj2pi0 sk3fpan skpsjtg skpsjth skpsjti skpsjtj skpsjtk skpsjub skpsjv6 skpsjv7 skpsjv8 skpsjv9 skpsjvb skpsjvc skpsjvd skpsjve skpsjvf skpsjw1 skpsjw3 skpsjw5 skpsjw7 skpsjw8 skpsjwx skpsjwy skpsjxr skpsjyr skpsjys skpsjyt skpsjzh skpsjzi skpsjzj skpsjzk skpsjzl skpsjzm skpsjzn skpsk17 skpsk19 skpsk1b skpsk1d skpsk1e skpsk1f skpsk1g s1oga9zn s1hspz14 s1hspz15 s1hspz16 s1hspz17 s1hspz18 s1hspz24 s1hspz25 s1hspz26 s1hspz27 s1hspz28 s1hspz2u s1hspz2v s1hspz31 s1hspz32 s1hspz3p s1hspz3s s1hspz3w s1hspz4k s1hspz4l s1hspz4m s1hspz4n s1hspz4o s1hspz4t s1hspz5h s1hspz5j s1hspz5k s1hspz5l s1hspz5m s1hspz5n s1hspz5o s1hspz6f s1hspz6i s1hspz6j s1hspz78 s1hspz79 s1hspz7b s1hspz80 s1hspz81 s1hspz82 s1hspz83 s1hspz84 s1hspz85 s1hspz86 s1hspz87 s1hspz88 s1hspz89 s1hspz8v s1hspz8x s1hspz8z s1hspz90 s1hspz91 s1hspz92 s1hspz93 s1hspz94 s17ge8xz s18c7tqm s18c7ts9 sawbx58 sni6xh4 sa4btme s1e3fvhn s1e3fvht s1pbayq3 s1pbayq6 s1pbayqv s1pbayqw siz8b79 s1bsus9g s5ld7cj syezoeq s1r8m5gx sl14kk0 s1dur1m7 s18rudqi sf3r28e s6nsjjh s1x8y2to s8vq018 s8vq01c s1q81v2g s1q81v3e s1q81v3f s1q81v3g silhint s4jgz7u s22dwft s1voort6 s14wyk3q slps1hn sgc6wx9 s2ybt2j s1olkr6x s1b7pnc7 socxxrg saz2twq s1wmbs14 s1j8go6e swocjvm sjahg0w s5wmc66 s1rjvaak sxm0biv sk857o5 s6ua3tf s1shj1xt s1wi90da s1wi90dc s1rthq45 s1rthq49 s1rthq4a s1rthq4d s1rthq4e s1rthq50 s1rthq52 s1rthq53 s1rthq56 s1rthq59 s1rthq5v sf5fl30 s17z2257 s1rkh8a sul6yah s12w5sz2 s1vpsa19 s1ejb0cl s8btffo s5dkmyo s1qddsmt s1ow4v9x stxt2y7 sstom1r sffti71 siq4jee siq4jef sc909kt sc909l1 sc909lo sc909lr s7h4qp6 s10ar7rd smww3wn s1fqikyu sy6f2zu s1r01k21 s1dm6g7b s7eovae soaox4n s1h4be6u s13qgac4 s1wk2reb s1h9v2vz s13vzz19 sqi4v6j sd49rbt simmx1e s1bg9e3l sy2ea8v s1qw0rb2 s1kwieae s17inafo su4s6ky sgqx2q8 s3aswir'.split(' '));
  let lessonLoad;
  function showLesson(button,sid,href){
    if(!lessonLoad)lessonLoad=new Promise((ok,fail)=>{
      if(window.LessonPlus)return ok();
      const script=el('script');script.src=new URL('lesson-plus.js?v=lesson4',base);
      script.onload=ok;script.onerror=fail;document.head.append(script)
    });
    button.disabled=true;
    lessonLoad.then(()=>{
      if(!button.hidden&&button.dataset.sid===sid)window.LessonPlus.open(sid,href)
    }).catch(()=>{lessonLoad=null;button.textContent='다시 열기'}).finally(()=>{button.disabled=false});
  }
  function connectGame(id,near,board){
    const key=board?'bp-game-link':'module-game-link';
    let link=document.getElementById(key),more=document.getElementById(key+'-plus');
    if(board&&(near.hidden||!near.dataset.trailSlide)){
      if(link)link.hidden=true;
      if(more)more.hidden=true;
      return;
    }
    if(!courses[id]){
      if(!pending.has(id))pending.set(id,get(id).then(data=>{
        courses[id]=data;
        bind();
      }).catch(()=>{}).finally(()=>pending.delete(id)));
      return;
    }
    const course=courses[id];
    function target(){
      const info=board?{path:location.href,bp:near.dataset.trailSlide}:context();
      if(board&&!info.bp)return '';
      const {u,s,found}=locateSlide(course,info);
      if(!found)return '';
      return gamePath(id,course.units[u][2][s][1]);
    }
    function update(){
      const path=target();
      if(path)link.href=anchor('',path).href;
      else link.removeAttribute('href');
      link.hidden=!path;
      const sid=path.split('/').at(-1);
      if(!more&&lessonSlides.has(sid)){
        more=btn('처음 배우기',e=>{
          e.preventDefault();e.stopPropagation();
          if(update()&&!more.hidden)showLesson(more,more.dataset.sid,link.href)
        },'trail-button lesson-extra');
        more.id=key+'-plus';more.setAttribute('aria-haspopup','dialog');link.after(more)
      }
      if(more){more.hidden=!lessonSlides.has(sid);more.dataset.sid=sid}
      return !!path;
    }
    if(!link){
      link=el('a',board?'🎮 게임':'🎮 이 장 게임','trail-game');
      link.id=key;link.target='_blank';link.rel='noopener noreferrer';
      link.setAttribute('aria-label','이 장 게임 열기');link.title='지금 보고 있는 장의 수업 문제로 게임하기';
      link.addEventListener('pointerdown',update);
      link.addEventListener('focus',update);
      link.addEventListener('click',e=>{
        e.stopPropagation();
        if(!update()){e.preventDefault();open(id,near,context())}
      });
      near.after(link);
    }
    update();
  }
  async function open(id,button,info={}){
    mount();actor=button;active=id;
    if(!dlg.open)dlg.showModal();
    label.textContent='자료 불러오는 중';main.replaceChildren();
    try {
      const course=courses[id]||(courses[id]=await get(id));
      if(active!==id||!dlg.open)return;
      label.textContent=course.name;
      const {units}=course,path=info.path||'';
      let {u,s,found}=locateSlide(course,info);
      if(!found && path && !info.bp && !info.module && here===route(path)){
        const headings=[...document.querySelectorAll('h1,h2,h3,.chapter-title')].filter(e=>e.getClientRects().length).slice(0,5).map(e=>norm(e.innerText));
        const idx=units.findIndex(([book,name])=>norm(name).length>=4&&headings.some(t=>t.includes(norm(name))));
        if(idx>=0){u=idx;found=true;}
      }
      if(!found && path){
        const first=units.findIndex(t=>route(t[2][0][1])===route(path));
        if (first!==-1)u=first;
      }
      render(course,u,s);
    } catch(_){
      label.textContent='수업 자료를 열지 못했습니다';
      main.replaceChildren(btn('다시 시도',()=>open(id,button,info)),anchor('과목 목차','/links-master/semester/course-order.html?course='+id));
    }
  }
  const hookStyle=el('style');
  hookStyle.textContent=[
    'button.trail-button, #bp #bp-head button.trail-button {display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box;vertical-align:middle;max-width:100%;min-width:0;min-height:37px;padding:7px 11px;background:#e4f4ef;color:#0d554e;border:1px solid #8ec2b6;border-radius:10px;font:700 13px/1.32 "Malgun Gothic",system-ui,sans-serif;white-space:normal;word-break:keep-all;box-shadow:none;margin:3px 4px 3px 0}',
    'button.trail-button:hover{background:#ccebe2;color:#113d39}button.trail-button:focus-visible{outline:3px solid #f39b44}',
    '#bp #bp-head button.trail-button {min-height:34px;margin:0;padding:4px 8px;flex:none}',
    '#bp #bp-head button.trail-button[hidden],button.trail-button[hidden]{display:none!important}',
    '.cbody button.trail-button{margin-left:4px;background:#173841;border-color:#38626e;color:#a8f0df;align-self:flex-start}',
    'main article>button.trail-button{width:100%;margin:7px 0 2px;min-height:42px}',
    '.top nav button.trail-button{margin:0;min-height:32px;padding:5px 8px}',
    '@media(max-width:480px){#bp #bp-head button.trail-button{font-size:12px;padding:4px 6px}#bp #bp-head{column-gap:5px}#bp #bp-head #bp-sheet-button,#bp #bp-head #bp-order-head{padding-inline:6px!important}}',
    'button.draw-example,#bp #bp-head button.draw-example{display:inline-flex;align-items:center;cursor:pointer;font:700 14px/1.35 "Malgun Gothic",system-ui,sans-serif;min-height:34px;min-width:0;white-space:nowrap;border:1px solid #edc879;border-radius:9px;background:#fff0c5;color:#653507;padding:6px 10px;margin:2px 5px;box-shadow:none}',
    '#bp #bp-head button.draw-example{float:right;margin:0 0 2px 7px}#bp #bp-head button.draw-example[hidden]{display:none!important}button.draw-example:focus-visible{outline:3px solid #14655e}',
    '@media(max-width:1040px){#bp #bp-head:has(.draw-example:not([hidden])){flex-wrap:wrap;row-gap:4px}#bp #bp-head:has(.draw-example:not([hidden]))>div:first-child{flex:1 1 100%!important}}',
    '#campus-gate{box-sizing:border-box;display:flex;grid-column:1/-1;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;width:100%;max-width:960px;min-width:0;margin:12px auto;padding:10px;border:1px solid #47767b;border-radius:14px;background:#102b3c}#campus-gate a{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:7px 12px;border-radius:10px;text-decoration:none;background:#21435a;color:#eff8ff;font:700 14px/1.45 system-ui,sans-serif;white-space:normal}#campus-gate a:first-child{background:#9ee8d3;color:#113431}#campus-gate a:hover{outline:2px solid #ffcb70}body:has(#campus-gate[data-training=yes]) [data-mission-entry],#screen-start:has(#campus-gate) #start-progress button[onclick^="goMode("],#screen-start .mode-grid>[data-camp-fold]{display:none!important}#screen-start .mode-grid>[onclick="goBoard()"]{order:-1}@media print{#campus-gate{display:none!important}}',
    '@media print{button.draw-example,#drawing-talk-host{display:none!important}}',
    'a.trail-game,#bp #bp-head a.trail-game{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;flex:none;min-height:34px;box-sizing:border-box;padding:5px 9px;border-radius:9px;background:#10635c;color:#fff;text-decoration:none;font:700 14px/1.35 system-ui,sans-serif;white-space:nowrap}a.trail-game:focus-visible{outline:3px solid #ef9518}a.trail-game[hidden],#bp #bp-head a.trail-game[hidden]{display:none!important}#module-game-link{margin:3px 5px}@media(max-width:780px){#bp #bp-head a.trail-game{font-size:12px;padding:4px 6px}}',
    '#bp #bp-head .lesson-extra[hidden],button.lesson-extra[hidden]{display:none!important}#bp #bp-head button.lesson-extra,button.lesson-extra{background:#e2f6f2;color:#004e48;border:1px solid #77a7a6;white-space:nowrap;font-weight:750;flex:none}@media(max-width:820px){#bp #bp-head:has(.lesson-extra:not([hidden])){flex-wrap:wrap;height:auto;row-gap:4px}#bp #bp-head button.lesson-extra{padding:4px 6px;font-size:12px}}',
    '@media print{button.trail-button,#course-trail,a.trail-game,#bp #bp-head a.trail-game{display:none!important}}'
  ].join('\n');
  function trigger(id,txt,info){
    const b=btn(txt,e=>{e.preventDefault();e.stopPropagation();open(id,b,info?.());},'trail-button');
    b.dataset.trail=id;return b;
  }
  // 원래 장의 식별자를 사용하므로, 수업 순서나 퀴즈·과제에는 장이 추가되지 않는다.
  function attachExample(subject,sheet,mod){
    const drawing=['drafting','projection','drawing-symbols','cad'].includes(subject);
    function make(moduleMode){
      const b=btn('수업 예시',async event=>{
        event.preventDefault();event.stopPropagation();
        if(b.disabled)return;
        const slide=moduleMode?'*':sheet.dataset.trailSlide;
        b.disabled=true;
        try{
          const api=await import(new URL('drawing-talk.js?v=5',base).href);
          await api.showExample(b,here,slide,()=>get(drawing?'drawing-talk':'field-talk'));
          b.textContent='수업 예시';
        }catch{b.textContent='예시 다시 열기'}
        finally{b.disabled=false}
      },'draw-example');
      b.setAttribute('aria-haspopup','dialog');
      return b
    }
    if(sheet){
      let b=$('#bp-head .draw-example');
      if(!b){b=make(false);$('#bp-u').before(b)}
      const hide=sheet.hidden||!sheet.dataset.trailSlide;
      if(hide!==b.hidden)b.hidden=hide;
    }
    if(mod&&!$('#draw-module-example')){
      const b=make(true);b.id='draw-module-example';mod.after(b);
    }
  }
  // 게임 내부에서는 원래 메뉴를 그대로 둔다. 과목 첫 화면만 과목별 교실을 안내한다.
  function connectHome(id){
    if(['drafting','projection','drawing-symbols','cad'].includes(id)||$('#campus-gate')||
       window.self!==window.top||loc.searchParams.has('hubPlay')||loc.searchParams.has('bp-slide')||
       loc.searchParams.has('bp-sheet')||loc.searchParams.has('module-stage')||loc.searchParams.has('tool'))return;
    const main=here===registry[id][0],plc=here==='/sequence-plc-master/'&&id==='automation';
    if(!main||[...document.querySelectorAll('input[type=password]')].some(e=>e.getClientRects().length))return;
    const grid=plc&&$('#screen-start .mode-grid');
    const visible=e=>e.getClientRects().length&&!e.closest('nav,dialog,form,#bp,#slides,[aria-hidden=true],a,button');
    const heading=[...document.querySelectorAll('h1, .hero h2, .home-title')].find(visible);
    const launch=[...document.querySelectorAll('button,a')].find(e=>
      e.getClientRects().length&&!e.closest('nav,dialog,#bp,#slides,form,.trail-button')&&e.textContent.length<90&&/수업 슬라이드|교사용 슬라이드|수업 자료 보기/.test(e.textContent));
    const header=heading?.closest('header,.hero');
    const target=grid||header||heading||launch;
    if(!target||target.closest('button,a')&&target!==launch||target.closest('#lock,.lock-screen'))return;
    if(!grid&&getComputedStyle(target).position==='fixed')return;
    const gate=el('div');gate.id='campus-gate';gate.setAttribute('role','navigation');gate.setAttribute('aria-label','과목 수업과 게임');
    const path='/links-master/arcade/#solo/'+id;
    gate.append(anchor('수업 슬라이드 · 차시',path+'/class'),anchor('대표 게임 · 훈련',path+'/field'),anchor('종합시험',path+'/check'));
    // 별도 현장 미션을 실제 보유한 과목에서만 기존 바로가기를 훈련 목록에 통합한다.
    if(['materials','semiconductor','smart-factory','automation','sequence','computer-skills-1','computer-skills-2','digital-logic','electronics','gas','heat-treatment','assembly','welding','cnc','machining','drones','airframe','career-ncs','ai-literacy'].includes(id)){
      gate.dataset.training='yes';
      if(!grid)gate.append(anchor('실습 훈련',path+'/workshop/all/list/h2'));
    }
    if(grid){
      grid.before(gate);
      for(const card of grid.querySelectorAll('div.mode-card[onclick^="goMode("]'))card.setAttribute('data-camp-fold','');
      gate.append(anchor('배선·래더 등 17개 실습',path+'/workshop/all/list/h2'));
    }else target.after(gate);
  }
  function bind(){
    const entries=Object.entries(registry);
    if (!entries.length)return;
    if (here==='/links-master/master.html'){
      for(const card of document.querySelectorAll('#list .item.card .cbody')){
        const a=card.querySelector('a.nm');
        if(!a||card.querySelector('.trail-button'))continue;
        const path=route(a.href);
        const hit=entries.filter(([id,r])=>r[0]===path);
        for (const [id]of hit){
          const own=card.querySelector('a.go-course[href*="course='+id+'"]');
          if(!own && !card.closest('.lessonBundle') && !card.querySelector('.go-course:not(.arcade-link)')){
            const jump=anchor('수업 열기','/links-master/semester/course-order.html?course='+id,'go-course');
            card.append(jump);
          }
          if(own||hit.length===1)card.append(trigger(id,id==='railway-transfer'?'환승 실습 연결':'자료 연결'));
        }
      }
    }else if(here==='/links-master/semester/course-order.html'){
      const key=loc.searchParams.get('course'),before=$('#separate');
      if(registry[key]&&before&&!$('.top .trail-button')){
        before.before(anchor('🎮 소단원 게임','/links-master/arcade/#solo/'+key+'/field','go-course'));
        before.before(trigger(key,'자료 연결',()=>{
          const embedded=$('#native');
          try {
            const src=embedded?.contentWindow;
            if(src?.CourseTrail?.context)return src.CourseTrail.context();
          } catch(_){}
          return {path:embedded?.src};
        }));
      }
    }else if(here.startsWith('/links-master/teach/')){
      for(const card of document.querySelectorAll('main article')){
        const id=card.querySelector('dialog [id^="course-"]')?.id.slice(7);
        if(!id||!registry[id]||card.querySelector('.trail-button'))continue;
        const major=card.querySelector('.major'),ex=card.querySelector('.case span');
        if (ex)ex.textContent='수업 예시 · 아래 세 버튼은 같은 장입니다';
        if(major){
          const total=registry[id][2];
          major.after(anchor('🎮 이 과목 게임','/links-master/arcade/#solo/'+id+'/field','trail-button'),trigger(id,total?'장별 자료 연결':'장별 실습 보기'));
        }
      }
    } else {
      const entry=entries.find(([id,r])=>r[0]===here);
      if(entry)connectHome(entry[0]);
      const match=entries.find(([id,r])=>r[1].includes(here));
      if(!match)return;
      const [id]=match;
      const sheet=$('#bp-sheet-button'),moduleOpen=$('#module-order-open');
      attachExample(id,sheet,moduleOpen);
      if(sheet){
        let b=$('#bp-head .trail-button');
        if(!b){b=trigger(id,'자료',context);b.title='이 장의 실습과 관련 자료';sheet.after(b);}
        if(b.hidden!==sheet.hidden)b.hidden=sheet.hidden;
        connectGame(id,sheet,true);
      }
      if(moduleOpen&&!$('#trail-module')){
        const b=trigger(id,'자료 연결',context);b.id='trail-module';moduleOpen.after(b);
      }
      if(moduleOpen)connectGame(id,moduleOpen,false);
      if(!moduleOpen&&!$('#campus-gate')&&!$('#trail-home')&&!sheet?.getClientRects().length&&!loc.searchParams.has('hubPlay')&&!/cbt|exam\/(quiz|test)/i.test(here)){
        const launch=[...document.querySelectorAll('a,button')].find(el=>
          el.id!=='bp-sheet-button'&&!el.closest('#bp,dialog,nav,form,#slides,#campus-gate')&&
          el.getClientRects().length&&el.textContent.length<90&&/수업 슬라이드|교사용 슬라이드|수업 자료 보기/.test(el.textContent));
        if(launch&&!launch.closest('a a,button button')&&launch.parentElement?.tagName!=='BUTTON'&&launch.parentElement?.tagName!=='A'){
          const b=trigger(id,'수업 이어가기',context);b.id='trail-home';launch.after(b);
        }
      }
    }
  }
  function context(){
    const board=$('#bp-sheet-button');
    if(board&&!board.hidden&&board.getClientRects().length)return {path:location.href,bp:board.dataset.trailSlide};
    const module=$('#module-order-open');
    if(module?.trailCurrent && module.getClientRects().length)return {path:location.href,module:module.trailCurrent()};
    return {path:location.href};
  }
  window.CourseTrail={context,bind};
  get('list').then(data=>{
    registry=data;
    if(!here.startsWith('/links-master/')&&!Object.values(registry).some(r=>r[1].includes(here)||r[0]===here))return;
    document.head.append(hookStyle);
    bind();
    let tick;
    const target=here==='/links-master/master.html'?$('#list'):here.startsWith('/links-master/teach/')?$('#cards'):document.body;
    new MutationObserver(records=>{
      if(!records.some(r=>r.type==='attributes'?r.target.id==='bp-sheet-button':r.addedNodes.length))return;
      if(!tick)tick=setTimeout(()=>{tick=0;bind();},80);
    }).observe(target||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-trail-slide']});
  }).catch(()=>{ /* 기존 교재 열기와 인쇄는 독립적으로 동작한다. */ });
})();
