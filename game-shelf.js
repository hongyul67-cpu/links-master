/* 허브 잠금 해제 뒤에 등록된 과목 목록을 받아 그린다. */
window.openGameShelf=function(host,subjects,defs,leave){
'use strict';
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
:host{color-scheme:dark;--bg:#0d1420;--line:#263348;--accent:#72edce;--sub:#b5c6dc;--card:#192537;--tone:var(--accent)}
*{box-sizing:border-box}
:host{background:var(--bg);margin:0;color:#f2f7ff;font:15px/1.42 "Pretendard","Malgun Gothic",system-ui,sans-serif;letter-spacing:-.02em;word-break:keep-all;overflow-wrap:anywhere}
button,a,select,input{font:inherit;letter-spacing:inherit;color:inherit;text-decoration:none}
button,select,a{cursor:pointer}
button{appearance:none;background:none;border:none;padding:0}
[hidden]{display:none!important}
svg{stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;fill:none;width:20px;height:20px;flex:none}
:focus-visible{outline:3px solid #ffcd74;outline-offset:2px}
.frame{width:min(1180px,94%);margin:auto}
header{border-bottom:1px solid var(--line);background:#101a29}
.head,.brand,.original,.tools,.switch,.filters,.search,.filter,.pill,.shortcuts,.backlink,.sectionHead,.side,.choice,.card,footer{display:flex;align-items:center}
.head{justify-content:space-between;gap:14px;padding:18px 0 15px}
.brand{gap:10px;white-space:nowrap}
.brand>svg{width:35px;height:35px;color:var(--accent)}
h1,h2,h3,p{margin:0}
h1{font-size:23px;letter-spacing:-.055em}
.draft{border:1px solid #41526d;padding:1px 6px;border-radius:6px;font-size:12px;color:#bdcce0;font-weight:600}
.original{gap:4px;color:#c9d7e9;min-height:40px;font-size:14px;font-weight:600}
.original svg{width:15px;height:15px}
.original:hover{color:var(--accent)}
.tools{justify-content:space-between;gap:12px}
.switch,.shortcuts{align-self:stretch;gap:28px}
.switch button,.backlink{display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:#b4c3d8;gap:7px;position:relative;min-height:53px}
.switch button[aria-pressed=true]{color:var(--accent)}
.switch button[aria-pressed=true]:after{position:absolute;content:"";height:3px;inset:auto 0 -1px;border-radius:8px 8px 0 0;background:var(--accent)}
.switch span{font-size:13px;line-height:1.55;font-variant-numeric:tabular-nums;min-width:28px;border-radius:7px;background:#233249;padding:0 6px}
.switch [aria-pressed=true] span{background:#174039}
.filters{flex:1;justify-content:flex-end;gap:8px;padding-bottom:12px}
.search,.filter{background:#192638;border:1px solid #35445c;height:44px;position:relative;border-radius:10px}
.search{padding-left:13px;flex-basis:348px;gap:8px;min-width:0;color:#a9bed7}
.search:focus-within,.filter:focus-within{border-color:var(--accent);box-shadow:0 0 0 2px #72edce17}
.search svg{width:18px}
input{border:none;background:none;min-width:0;flex:1;color:white;outline:none!important;font-size:16px;width:100%;padding:0}
input::placeholder{color:#b0c0d5;font-size:14px}
#clear{height:42px;width:36px;display:grid;place-items:center}
.filter{flex:none}
select{appearance:none;outline:none!important;background:none;width:100%;padding:0 32px 0 14px;height:100%;font-size:14px;font-weight:600;border:0}
option{background:var(--card);color:white}
.filter>svg{position:absolute;right:10px;pointer-events:none;color:#c8d7e9;width:15px}
.filter.picked{color:var(--accent);border-color:#56a897}
.shortcuts{gap:15px}
.backlink{font-size:15px;color:var(--accent);gap:3px}
.backlink svg{width:17px}
.shortcuts h2{font-size:19px;line-height:1.35;display:flex;align-items:center;gap:7px}
.shortcuts h2 small{font-weight:500;color:var(--sub);font-size:14px}
#results{margin-bottom:24px;min-height:56vh}
section{--tone:#73ead0;margin:23px 0 0}
section[data-area="1"]{--tone:#93bcff}
section[data-area="2"]{--tone:#ffbd80}
section[data-area="3"]{--tone:#c6a6ff}
.sectionHead{gap:8px;margin:0 0 11px}
.sectionHead:before{content:"";width:4px;background:var(--tone);height:16px;border-radius:2px}
.sectionHead:after{content:"";height:1px;background:var(--line);flex:1;margin-left:7px}
h3{font-size:17px;color:#e6eefb}
.size{color:#99acc6;font-size:14px;font-weight:500}
.grid{display:grid;gap:10px;grid-template-columns:repeat(5,minmax(0,1fr))}
.card{position:relative;gap:12px;min-width:0;padding:13px 14px;background:var(--card);border:1px solid #2b394f;border-radius:13px;min-height:79px;text-align:left;transition:background .15s,border .15s}
.symbol{color:var(--tone);width:40px;height:40px;background:color-mix(in srgb,var(--tone) 10%,transparent);flex:none;display:grid;place-items:center;border-radius:11px}
.symbol svg{width:25px;height:25px}
.card .label{display:grid;gap:3px;min-width:0;flex:1}
.card b{font-size:16px;letter-spacing:-.04em;line-height:1.35;font-weight:700}
.card small{display:flex;align-items:center;gap:3px;color:var(--sub);font-size:13px;line-height:1.4;font-weight:500}
.card small svg,.side svg{width:14px;height:14px}
.card .side{color:var(--tone);align-self:flex-start;position:absolute;top:12px;right:11px}
.card.game{align-items:center;padding-right:30px;min-height:72px}
.card.game .side{align-self:center;top:calc(50% - 7px)}
.card .go{color:var(--tone)}
.card:active{background:#2a3b54}
@media(hover:hover){.card:hover{background:color-mix(in srgb,var(--tone) 11%,var(--card));border-color:var(--tone)}}
footer{border-top:1px solid var(--line);padding:18px 0 32px;color:#a9bad0;font-size:13px;justify-content:space-between;gap:12px}
#empty{padding:40px 0;text-align:center}
#empty button{color:var(--accent);padding:10px 18px;border:1px solid var(--accent);border-radius:10px;margin:15px auto}
#up{width:40px;height:40px;border:1px solid #3d4b60;display:grid;place-items:center;border-radius:50%}
@media(max-width:1090px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}.card{gap:9px;padding:12px}.symbol{width:34px;height:34px}}
@media(max-width:855px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.switch{gap:18px}.tools{gap:8px}.filters{max-width:54%}.card{gap:10px}}
@media(max-width:705px){
.frame{width:calc(100% - 28px)}.head{padding:7px 0}.brand{gap:7px}.brand>svg{width:30px;height:30px}h1{font-size:20px}.original{font-size:13px}
.tools{flex-direction:column-reverse;gap:3px;align-items:stretch}.filters{max-width:none;width:100%;padding:0;gap:7px}.search{flex:1;padding-left:10px;gap:6px}
select{font-size:13px;padding:0 26px 0 10px}.filter>svg{right:8px}
.switch{gap:0}.switch button{flex:1;font-size:15px;min-height:45px}.switch span{font-size:12px}
.shortcuts{min-height:48px;justify-content:space-between;gap:8px}.shortcuts h2{font-size:16px}.shortcuts h2 small{font-size:13px}.backlink{font-size:13px;min-height:44px}
.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
section{margin:17px 0 0}.sectionHead{margin-bottom:9px}.sectionHead h3{font-size:16px}.size{font-size:13px}
.card{min-height:69px;gap:8px;padding:10px;border-radius:11px}.card b{font-size:15px}.card small{font-size:13px}.card.game{min-height:66px;padding-right:23px}.card .side{right:7px}
.symbol{width:30px;height:33px;border-radius:8px}.symbol svg{width:21px;height:21px}
}
@media(max-width:380px){.frame{width:calc(100% - 20px)}.grid{gap:7px}.card{padding:10px 8px;gap:6px}.card b{font-size:14px}.symbol{background:none;width:22px}.brand{gap:5px}input::placeholder{font-size:13px}.shortcuts h2{font-size:15px}}
@media(max-width:346px){.card:not(.game) .symbol{display:none}.card{min-height:62px;padding:9px 10px}.search{gap:3px}.search svg{width:16px}.card small{font-size:12px}.switch button{gap:4px}.filter select{padding-left:8px}.shortcuts h2{gap:4px}}
@media(min-width:1170px){.grid{grid-template-columns:repeat(6,minmax(0,1fr))}.card{gap:9px;padding:12px;min-height:74px}.symbol{height:33px;width:33px}.symbol svg{height:23px;width:23px}.card b{font-size:15px}}
@media(min-width:746px) and (max-width:855px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}.symbol{width:26px}.symbol svg{width:21px}.card{padding:10px;gap:7px;min-height:72px}.card b{font-size:15px}}
.card.game.direct{min-height:54px}
@media(max-width:705px){.card.game.direct{min-height:50px}}

:host{display:block} :host([hidden]){display:none!important}
.card.game{flex-direction:column;align-items:stretch;justify-content:flex-start;padding:7px 7px 12px;gap:10px}
.card.game .label{padding:0 20px 0 5px;display:block;flex:auto}
.card.game small{margin-top:4px}
.card.game .side{top:auto;right:10px;bottom:12px}
.preview{background:#0c1c32;display:grid;place-items:center;border-radius:9px;overflow:hidden}
.preview svg{display:block;width:100%;height:auto;max-height:80px;stroke:none}
.card.game svg text{letter-spacing:0}
.card .symbol.mini{width:52px;background:none;overflow:hidden;border-radius:6px}
.card .symbol.mini svg{width:77px;max-width:none;height:34px;stroke:none;transform:translateX(-1px)}
@media(max-width:380px){.card .symbol.mini{width:36px}.card .symbol.mini svg{width:57px}}
@media(max-width:346px){.card .symbol.mini{display:grid;width:30px}.card .symbol.mini svg{width:48px}}
@media(min-width:740px){.game.card{min-height:135px}}
@media(max-width:705px){.card.game{gap:7px;padding:6px 6px 10px}.card.game .label{padding:0 15px 0 3px}.card.game small{font-size:12.5px}}
@media(max-width:350px){.card.game b{font-size:14px}}
.card .symbol.mini{width:46px}.card .symbol.mini svg{width:100%;height:auto;transform:none} @media(max-width:380px){.card .symbol.mini{width:32px}}</style>
<header><div class="frame">
<div class="head"><div class="brand"><svg viewBox="0 0 28 24"><path d="M10 5h8c5 0 6 3 7 8l1 5c.6 4-3.3 5-6 1l-2-3h-8l-2 3c-2.7 4-6.6 3-6-1l1-5c1-5 2-8 7-8Zm4 0V2h3M7 11h5m-2.5-2.5v5M18 12h.4m2-3h.4"/></svg><h1>수업 게임</h1></div>
<button class="original" id="leave">링크 허브 <svg viewBox="0 0 24 24"><path d="M5 19 18 6M7 6h11v11"/></svg></button></div>
<style>.switch{display:flex;flex-wrap:wrap}.switch button{flex:auto;white-space:nowrap}.unit-link{display:flex;align-items:center;gap:13px;min-height:76px;border-radius:14px;background:#1b3046;border:1px solid #345376;padding:14px;color:#e7f6ff;text-decoration:none}.unit-link:hover{background:#204657;border-color:#7fe5d5}.unit-link span{font-size:12px;color:#95e2d9;font-weight:800}.unit-link b{font-size:16px;line-height:1.4;flex:1}.unit-link svg{width:20px;fill:none;stroke:#89e9da;stroke-width:2}</style>
<div style="display:flex;gap:12px;flex-wrap:wrap;margin:12px 0 18px"><a href="arcade/#solo" style="padding:8px;color:#aaf4de;border:1px solid #366578;border-radius:8px" target="_blank" rel="noopener">동료 · 도감 ↗</a><a href="arcade/#solo/exams" style="padding:8px;color:#aaf4de;border:1px solid #366578;border-radius:8px" target="_blank" rel="noopener">자격증 CBT ↗</a><a href="arcade/#solo/ncs" style="padding:8px;color:#aaf4de;border:1px solid #366578;border-radius:8px" target="_blank" rel="noopener">NCS 10개 영역 ↗</a><a href="arcade/#solo/basic" style="padding:8px;color:#aaf4de;border:1px solid #366578;border-radius:8px" target="_blank" rel="noopener">기초 국영수 ↗</a></div>
<div class="tools">
<nav class="switch" aria-label="게임 분류" id="tabs"><button id="lessons">단원 게임 <span id="ln"></span></button><button id="course">개별 실습 <span id="cn"></span></button><button id="mission">현장 미션 <span id="mn"></span></button></nav>
<div class="shortcuts" id="crumb" hidden><button class="backlink" id="back"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>과목 목록</button><h2 id="picked" aria-live="polite"></h2></div>
<div class="filters"><div class="search"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg><input type="text" id="gameQuery" aria-label="전체 게임 검색" placeholder="과목·게임 이름 검색" autocomplete="off"><button id="clear" aria-label="검색 지우기" hidden><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
<label class="filter"><select id="area" aria-label="분야 고르기"></select><svg viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg></label></div>
</div></div></header>
<main class="frame"><div id="results"></div><div id="empty" hidden>검색 결과가 없습니다.<br><button id="reset">모든 과목 보기</button></div></main>
<footer class="frame"><span>게임은 새 탭에서 열립니다.</span><button id="up" aria-label="맨 위로"><svg viewBox="0 0 24 24"><path d="m6 11 6-6 6 6M12 5v15"/></svg></button></footer>
`;
const map=new Map();
const courses=subjects.map(c=>[c.name,c.band,c.games.map(g=>{
 const url=new URL('/'+c.repo+'/'+(g.route||''),location.origin);
 url.searchParams.set('hubPlay',g.id);
 map.set(url.href,[c.repo,g.id]);
 return [g.name,g.hint||'',url.href];
}),c.alias,c.repo]);
const missions=defs.map(g=>{
 map.set(g.href,[g.repo,'mission']);
 return [g.name,g.band,g.activity,g.aliases,g.href];
});
const icons={
factory:'M3 21V10l6-4v5l6-4v5l2-1 1-8h2l1 18zM7 16h2m3 0h2m3 0h1',
plan:'M4 3h16v18H4zM8 7v6h8V9h-4V7zM8 17h4m3 0h1',
ladder:'M4 3v18M20 3v18M4 7h5m4 0h7M9 5v4m4-4v4M4 16h5m6 0h5M11 13q-4 3 0 6m2-6q4 3 0 6',
logic:'M5 5h5a7 7 0 0 1 0 14H5zM2 9h3M2 15h3M17 12h5',
signal:'M2 17h4V7h6v10h6V7h4',
chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
wafer:'M9 21a9.5 9.5 0 1 1 6 0zM4 9h16M4 15h16M9 4v16M15 4v16',
circuit:'M4 4h7v6h9M4 10v10h7v-5h9M4 3a1 1 0 1 0 0 2 1 1 0 1 0 0-2M18 7v5m-3 5h5m-3 3h2',
bolt:'M13 2 4 14h7l-1 8 10-13h-8z',
gauge:'M4 18a10 10 0 1 1 16 0H4zM12 14l4-5M8 9 7 8m5-2V5m5 4 1-1',
plc:'M3 5h18v14H3zM7 5v14m6-14v14m4-14v14M4 9h1m4 0h2m-2 4h2',
cube:'M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',
fire:'M12 22C1 20 4 11 7 8q0 4 2 4 4-5 2-10c8 4 10 10 8 15q-1 4-7 5zm0-1c-4-1-2-5 .5-7 .5 3 4 4-.5 7',
mill:'M6 3h12v5H6zM9 8v4l3 4 3-4V8M2 16h6l2 3h4l2-3h6v6H2z',
test:'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
wrench:'M14 8l4-4c-4-1-8 2-7 6L3 18a2.2 2.2 0 0 0 3 3l8-8c4 1 7-3 6-7l-4 4z',
weld:'M2 5h7l5 5-4 4-5-5H2zm10 7 4 4m2 2 3 3m-3-6 3-2m-7 5-2 3m0-17 4 1',
lathe:'M3 6h5v12H3zM8 9h7l5 3-5 3H8M3 21h18M12 4h5v2',
compass:'M10 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0m1 2L5 21m8-14 6 14M4 12q8 8 16 0',
metal:'M3 5h12l6 5v9H9l-6-5zM3 5l6 5h12M9 10v9m3-6h5m-5 3h3',
angle:'M3 20 20 3v17zM11 17l6-6v6z',
views:'M3 3h8v8H3zM3 14h8v7H3zM14 14h7v7h-7zM15 4v6h6',
section:'M3 4h18v16H3zM3 11l7-7M3 18 17 4m-7 11 6-6m-4 11h6v-6h-6z',
net:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6zM9 9h6v6H9z',
vp:'M3 6 21 12 3 18zM10 9v6M3 4v16',
hatch:'M3 4h18v16H3zM3 10l6-6M3 17 16 4m-9 16L21 6m-7 14 7-7',
pencil:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M4 16l4 4M12 21h9',
gear:'M10 3h4l1 3 3 1 2-1 2 4-2 2 1 3-3 3-3-1-1 4h-4l-1-3-3-1-2 1-2-4 2-2-1-3 3-3 3 1zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
print:'M3 3h18v18H3zM9 3v5l3 3 3-3V3M6 17h12M9 17v-4h6v4',
plane:'M11 4q1-4 2 0l1 5 8 5v2l-8-2v5l2 2v1l-4-1-4 1v-1l2-2v-5l-8 2v-2l8-5z',
air:'M3 8h10a3 3 0 1 0-3-3M2 12h16a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3',
snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3',
drone:'M6 6l12 12M6 18 18 6M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
gas:'M9 3h6m-3 0v3m-2 0h4q3 0 3 4v11H7V10q0-4 3-4zM7 11h10M7 17h10',
train:'M8 3h8q3 0 3 3v9q0 3-3 3H8q-3 0-3-3V6q0-3 3-3zM5 11h14M8 15h1m6 0h1M8 18l-3 4m11-4 3 4M12 4v7',
sheet:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11m5-11v11',
ai:'M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9zm8-2v6m-3-3h6',
brief:'M8 7V4h8v3M3 7h18v13H3zM3 11q9 5 18 0M11 13v2h2v-2',
chat:'M3 4h18v13H9l-5 4v-4H3zM8 9h8m-8 4h5',
ball:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M7 9q2-4 6-3',
go:'M5 19 19 5M6 5h13v13',next:'m9 5 7 7-7 7'};
const symbols='factory plan ladder logic signal chip wafer circuit bolt gauge plc cube fire mill test wrench weld lathe compass compass metal angle views section net vp views hatch pencil cube gear print plane air snow drone gas train sheet sheet ai brief chat pencil ball'.split(' ');
const $=id=>root.getElementById(id), q=$('gameQuery'), a=$('area'), out=$('results');
const safe=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const norm=t=>String(t).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const svg=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
const areas=['자동화·전기','도면·가공','설비·운송','정보·진로'];
const units=window.TeacherSubjects||[],lessons=units.flatMap(u=>u.courses);
const unitCard=c=>'<a class="unit-link" target="_blank" rel="noopener noreferrer" href="arcade/#solo/'+safe(c.id)+'/field"><b>'+safe(c.name)+'</b><span>단원 선택</span>'+svg('go')+'</a>';
const groupable=c=>['domyeon-master','ncs-master','cheolgyoan-master'].includes(c[4]);
let band=-1, field=-1, selected=-1, kind=2, scope=[], before=0;
const label=g=>g[1]||'체험·복습';
const courseData=c=>[...new Set(c[2].map(label))];
function link(href,name,note,tone){
 const [repo,id]=map.get(href);
 const tag=id==='mission'?'data-mission="'+repo+'"':'data-play="'+repo+'-'+id+'"';
 const image=window.lessonPicture?.(repo,id)||'';
 return '<a '+tag+' target="_blank" rel="noopener noreferrer" class="card game'+(note?'':' direct')+'" style="--tone:'+['#73ead0','#93bcff','#ffbd80','#c6a6ff'][tone]+'" href="'+safe(window.subjectArcade?.activity(href)||href)+'"><div class="preview">'+image+'</div><span class="label"><b>'+safe(name)+'</b>'+(note?'<small>'+safe(note)+'</small>':'')+'</span><span class="side">'+svg('go')+'</span></a>';
}
function tile(i){
 const [name,b,games]=courses[i],only=games.length===1;
 const note=only?'<small class="go">🎮 게임 시작 '+svg('go')+'</small>':'<small>게임 '+games.length+'개 '+svg('next')+'</small>';
 const image=only&&window.lessonPicture?.(courses[i][4],'p1');
 const inner=(image?'<span class="symbol mini">'+image.replace('0 0 160 68','2 0 83 68')+'</span>':'<span class="symbol">'+svg(symbols[i])+'</span>')+'<span class="label"><b>'+safe(name)+'</b>'+note+'</span>';
 return only?'<a class="card" data-play="'+courses[i][4]+'-p1" href="'+safe(window.subjectArcade?.activity(games[0][2])||games[0][2])+'" rel="noopener noreferrer" target="_blank">'+inner+'</a>':'<button class="card" data-course="'+courses[i][4]+'" data-i="'+i+'">'+inner+'</button>';
}
function section(title,list,b){
 if(!list.length)return;
 out.insertAdjacentHTML('beforeend','<section data-area="'+b+'"><div class="sectionHead"><h3>'+safe(title)+'</h3><span class="size">'+list.length+'개</span></div><div class="grid">'+list.join('')+'</div></section>');
}
function draw(){
 const words=q.value.trim().split(/\s+/).map(norm).filter(Boolean);
 const searching=!!words.length, c=courses[selected],inside=c&&!searching;
 const match=parts=>words.every(x=>norm(parts.join(' ')).includes(x));
 $('tabs').hidden=!!inside||searching;
 $('crumb').hidden=!$('tabs').hidden;
 $('back').lastChild.textContent=searching?'검색 닫기':'과목 목록';
 $('lessons').setAttribute('aria-pressed',kind===2);
 $('course').setAttribute('aria-pressed',kind===0);
 $('mission').setAttribute('aria-pressed',kind===1);
 $('clear').hidden=!q.value;
 out.replaceChildren();
 scope=inside&&groupable(c)?courseData(c):[];
 const options=inside?scope:kind===2?units.map(u=>u.name):areas;
 a.parentElement.hidden=searching||!options.length;
 a.innerHTML=[inside?(c[4]==='ncs-master'?'전체 영역':'전체 단원'):'전체 분야',...options].map((t,i)=>'<option value="'+(i-1)+'">'+safe(t)+'</option>').join('');
 a.value=inside?field:band;
 a.setAttribute('aria-label',inside?'단원 고르기':'분야 고르기');
 a.parentElement.classList.toggle('picked',a.value!=='-1');
 if(searching){
  const found=[],ms=[];
  courses.forEach(([name,b,games,alias])=>games.forEach(([title,hint,href])=>{
   if(match([name,alias,areas[b],title,hint,'과목 게임']))found.push(link(href,title,[name,hint].filter(Boolean).join(' · '),b));
  }));
  missions.forEach(([name,b,act,alias,href])=>{
   if(match([name,areas[b],act,alias,'현장 미션']))ms.push(link(href,act,name,b));
  });
  $('picked').innerHTML='전체 검색 <small>'+(found.length+ms.length)+'개</small>';
  section('단원 게임',lessons.filter(c=>match([c.name,'단원 게임'])).map(unitCard),0);
  section('개별 실습',found,0);section('현장 미션',ms,2);
 }else if(c){
  $('picked').innerHTML=safe(c[0])+' <small>'+c[2].length+'개</small>';
  if(scope.length){
   scope.forEach((unit,j)=>{
    if(field<0||j===field)section(unit,c[2].filter(g=>label(g)===unit).map(([t,h,url])=>link(url,t,'',c[1])),c[1]);
   });
  }else section('게임 선택',c[2].map(([t,h,url])=>link(url,t,h,c[1])),c[1]);
 }else if(kind===2){
  units.forEach((group,i)=>{if(band===-1||band===i)section(group.name,group.courses.map(unitCard),i%4)})
  }else areas.forEach((v,b)=>{
  if(band!==-1&&band!==b)return;
  const cards=kind===0?courses.map((c,i)=>c[1]===b?tile(i):'').filter(Boolean):
   missions.filter(t=>t[1]===b).map(([n,b,title,alias,url])=>link(url,n,title,b));
  section(v,cards,b);
 });
 $('empty').hidden=!!out.childElementCount;
}
function topOfPage(){window.scrollTo(0,0)}
function reset(){band=field=selected=-1;q.value='';kind=2;draw();topOfPage()}
function exitCourse(){
 const index=selected;
 selected=field=-1;draw();window.scrollTo(0,before);
 const btn=out.querySelector('[data-i="'+index+'"]');
 if(btn)btn.focus({preventScroll:true});
}
out.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-i]');if(!btn)return;
 before=scrollY;selected=Number(btn.dataset.i);
 history.pushState({shelfCourse:selected},'','#games');
 draw();topOfPage();$('back').focus({preventScroll:true});
});

window.addEventListener('popstate',e=>{
 if(host.hidden||location.hash!=='#games')return;
 q.value='';
 if(e.state?.shelfCourse!=null){selected=e.state.shelfCourse;field=-1;draw();topOfPage();}
 else exitCourse();
});
function clearSearch(){q.value='';draw();q.focus()}
$('back').onclick=()=>{if(q.value)clearSearch();else if(history.state?.shelfCourse!=null)history.back();else exitCourse()};
$('clear').onclick=clearSearch;
$('lessons').onclick=()=>{band=-1;kind=2;draw()};
$('course').onclick=()=>{band=-1;kind=0;draw()};
$('mission').onclick=()=>{band=-1;kind=1;draw()};
a.addEventListener('change',()=>{if(selected<0)band=+a.value;else field=+a.value;draw();topOfPage()});
q.addEventListener('input',draw);
q.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing)clearSearch()});
$('reset').onclick=()=>{if(selected>=0){q.value='';band=-1;exitCourse();history.replaceState(null,'','#games')}else reset()};
$('up').onclick=topOfPage;

$('cn').textContent=courses.reduce((n,c)=>n+c[2].length,0);
$('mn').textContent=missions.length;
$('leave').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);leave()};
$('ln').textContent=lessons.length;
if(!courses.length)$('course').hidden=true;
draw();
return function(){reset()};
};
