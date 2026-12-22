'use strict';
// 배경은 원경, 작업 설비, 이동하는 컨베이어 세 층으로 그린다.
const fxColors=[
 ['#152153','#3285ae','#a6ffea','#58ffe2'],['#251e64','#cd5b84','#ffca66','#ffc36e'],
 ['#1a1853','#5553bd','#faabd6','#dc9bff'],['#08394d','#0b818e','#a0f29d','#85ffc4'],
 ['#271d46','#b43d4a','#ffb343','#ff966a'],['#091630','#264b8d','#a4deff','#7fdcff'],
 ['#382353','#805298','#ffee94','#ffda6a'],['#0c1636','#225066','#89f9c0','#78f3ff'],
 ['#331943','#9c386c','#ff8579','#ff88bc'],['#112348','#237aca','#d2fcff','#60caff']
];
const fxPalette=s=>fxColors[((s.h||0)+s.u*7+Math.floor(s.u/10)*3)%fxColors.length];
const fxRepeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const fxGear=(x,y,r,rev='')=>`<g transform="translate(${x} ${y}) scale(${r/40})"><g class="fxSpin ${rev}"><circle r="32" fill="#214567" stroke="#0a1632" stroke-width="6"/>${fxRepeat(10,i=>'<path d="M-7-25V-40H7V-25" fill="#142846" transform="rotate('+36*i+')"/>')}<circle r="20" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="16 5"/><circle r="8" fill="#061630"/></g></g>`;
function fxStation(s){
 const {scene,u}=s;
 const frame=inner=>'<path d="M-90 165V58L-76 45H76L90 58V165Z" fill="#0b1a36" stroke="#405f81" stroke-width="5"/><path d="M-78 151V61H78V151Z" fill="#153657"/><path d="M-27 52H27M-65 157H-40M-34 157H-20" stroke="currentColor" stroke-width="3"/>'+inner;
 const turret=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M-24 165V55Q0 20 24 55V165" fill="#142f49"/><path d="M-13 149V53" stroke="#4b6980" stroke-width="5"/><path d="M-24 72H24M-24 125H24" stroke="#071931" stroke-width="12"/><path d="M-25 70H25M-25 123H25" stroke="currentColor" stroke-width="2"/></g>';
 const floor='<path d="M-115 172H115L101 158H-101Z" fill="#193454" stroke="#0f1a32" stroke-width="5"/>';
 let machine;
 switch(scene){
  case 0:machine=frame(`<g stroke="currentColor" fill="none"><path opacity=".33" d="${fxRepeat(10,i=>'M'+(-72+16*i)+' 62v88')}${fxRepeat(6,i=>'M-78 '+(66+16*i)+'h156')}"/><g transform="rotate(${u%4*12-20} 0 105)" stroke-width="2"><path d="M-39 87H-7V76H29L43 89V127H-39ZM-42 134H44M-49 87V127"/><circle cx="13" cy="101" r="14"/><circle cx="-23" cy="105" r="6"/><path d="M-57 101H55" stroke-dasharray="8 3 2 3"/></g><path class="fxScan" stroke-width="2" d="M-78 74H78"/></g>`);break;
  case 1:machine=`<path d="M-89 165V34H86V165M-89 93L87 44M-86 48L86 94" fill="none" stroke="#0c2040" stroke-width="10"/><path d="M-120 44H120M-82 165V68M82 165V68" stroke="#344667" stroke-width="6"/><g class="fxBob"><path d="M-21 41V103H21V41" fill="none" stroke="#101c32" stroke-width="4"/><path d="M-32 93H32L6 121H-6Z" fill="#ffc569" stroke="#192035" stroke-width="5"/><path d="M0 120q12 29 -10 15" fill="none" stroke="#162846" stroke-width="8"/></g>`;break;
  case 2:machine=`<path d="M-98 165V35H-43V165M-80 48H31V76H-80" fill="#345069" stroke="#0f2037" stroke-width="8"/><path d="M-88 68V143M-31 64H17" stroke="currentColor" stroke-width="5"/><g class="fxBob"><path d="M-13 73H15V103L0 122L-13 103Z" fill="#b9cee4" stroke="#102139" stroke-width="5"/><path d="M-14 85l27 10M-14 96l23 10" stroke="#385573" stroke-width="5"/></g>${fxGear(62,129,29)}<path d="M-35 158V130H32V158" fill="#254260" stroke="#0e2137" stroke-width="5"/>`;break;
  case 3:machine=`<path d="M-88 164V50H88V164" fill="none" stroke="#0c2038" stroke-width="15"/><path d="M-84 60V150M84 60V150" stroke="currentColor" stroke-width="3"/><path d="M-71 142L-5 61L71 142Z" fill="currentColor" opacity=".18"/><g class="fxScan"><path d="M-77 68H77" stroke="currentColor" stroke-width="4"/><path d="M-76 68H76" stroke="white"/></g><path d="M-38 151V119L0 101L38 119V151Z" fill="#2a5370" stroke="#102740" stroke-width="5"/><path d="M-38 119L0 134L38 119M0 134V155" fill="none" stroke="currentColor" stroke-width="2"/>`;break;
  case 4:machine=fxRepeat(6,i=>`<g transform="translate(${(i%3-1)*63} ${i>2?55:0})"><rect x="-30" y="53" width="60" height="50" rx="4" fill="#344961" stroke="#102139" stroke-width="6"/><path d="M-20 60L20 96M20 60L-20 96" stroke="#1a2c46" stroke-width="7"/><path d="M-14 60H14" stroke="currentColor" stroke-width="4"/></g>`)+fxGear(43,110,41);break;
  case 5:machine=`<g stroke="#0d1b33" stroke-linejoin="round" stroke-width="7"><path d="M-92 163L-64 90L-32 93L-16 163Z" fill="#334765"/><g class="fxRobot"><path d="M-50 100L-17 45L51 81" stroke-width="33" fill="none"/><path d="M-50 100L-17 45L51 81" stroke-width="20" stroke="#ffad39" fill="none"/><circle cx="-17" cy="45" r="13" fill="currentColor"/><path d="M51 77L34 101L42 123M51 77L72 105L59 125" fill="none"/></g><circle cx="-50" cy="100" r="19" fill="#97b1bf"/></g>`;break;
  case 6:machine=turret(-68,0)+turret(68,0)+`<path d="M-67 61Q-10 229 70 61M-65 62Q41 119 64 62" fill="none" stroke="#10233c" stroke-width="6"/><path class="fxGlow" d="M-60 66L-23 90L-13 65L15 93L34 61L65 70" stroke="currentColor" stroke-width="4" fill="none"/>`;break;
  case 7:machine=frame(fxRepeat(4,i=>`<path d="M-56 ${73+i*22}h20m14 0h34m8 0h34m-90 -7v14m14 -14v14" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="${73+i*22}" r="6" fill="none" stroke="currentColor" stroke-width="2"/><circle class="fxGlow" cx="55" cy="${73+i*22}" r="3" fill="${i%2?'#ffa947':'#44ffc3'}"/>`)+'<path d="M-57 65V148" stroke="currentColor" stroke-width="3"/>');break;
  case 8:machine=fxRepeat(4,i=>`<g transform="translate(${i*51-76} 0)"><rect x="-22" y="38" width="44" height="130" rx="4" fill="#1f3d56" stroke="#0f1834" stroke-width="5"/>${fxRepeat(7,j=>'<path d="M-17 '+(51+15*j)+'h34" stroke="#061728" stroke-width="9"/><path class="fxGlow" style="animation-delay:-'+(i*j%7/4)+'s" d="M-12 '+(51+15*j)+'h6m5 0h3" stroke="currentColor" stroke-width="3"/>')}</g>`);break;
  default:machine=turret(-68,0)+turret(68,0)+`<path d="M-64 139H66M-62 98H63" stroke="#234363" stroke-width="17"/><circle cy="96" r="41" fill="#09233c" stroke="#627d9b" stroke-width="7"/><path d="M-29 97a29 29 0 0 1 58 0" stroke="currentColor" stroke-width="8" fill="none" stroke-dasharray="3 3"/><path class="fxRobot" d="M0 97L21 79" stroke="#ff805b" stroke-width="5"/>`
 }
 return floor+'<g transform="translate('+((u%3-1)*31)+' 0)">'+machine+'</g>'
}
function fxBackdrop(s,prefix='arena'){
 const [mid,low,light,neon]=fxPalette(s),{u}=s,id='fa'+prefix+u,x=200+u*157%620;
 const far=fxRepeat(29,i=>{
  const h=15+((i+2)*(u+51)*29)%69,w=20+(17*i+u)%33;
  return `<g transform="translate(${i*37-12} ${148-h})"><path fill="${i%2?'#1a375b':'#152448'}" d="M0 89V0H${w}V89"/><path stroke="${light}" stroke-width="2" stroke-dasharray="4 5" d="M5 8h${w-10}M5 16h${w-10}"/></g>`
 });
 const ends=fxRepeat(2,i=>`<g transform="translate(${1000*i} 0) scale(${1-2*i} 1)"><path d="M0 0H167L40 110V182H0Z" fill="#0b1c34"/><path d="M45 94L145 8H361M10 160V8H103" stroke="#30516b" stroke-width="7" fill="none"/><path d="M58 72L135 7M165 17H229" stroke="currentColor" stroke-width="4"/><path d="M23 33V169M58 102V172M93 107V171" stroke="#09152b" stroke-width="14"/><path d="M0 142H160L229 180H0Z" fill="#142944"/>${s.scene%2?fxGear(57,137,39):'<path d="M26 157V95H62V117H117V167" stroke="#395875" stroke-width="18" fill="none"/>'}</g>`);
 return `<svg class="fxScape" aria-hidden="true" viewBox="0 0 1000 226" preserveAspectRatio="none" style="color:${neon}"><defs>
 <linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${mid}"/><stop offset=".48" stop-color="${low}"/><stop offset=".78" stop-color="${light}"/></linearGradient>
 <pattern id="${id}p" width="40" height="24" patternUnits="userSpaceOnUse"><path d="M0 0h40v24H0z" fill="#162641"/><path d="M3 2h34v20H3z" fill="#253b55"/><path d="M5 4h30" stroke="#4c6379" stroke-width="2"/></pattern></defs>
 <path fill="url(#${id})" d="M0 0H1000V226H0Z"/><circle cx="${x}" cy="79" r="${43+u%5*6}" fill="${light}" opacity=".18"/><circle cx="${x}" cy="79" r="${31+u%5*4}" fill="${light}" opacity=".84"/>
 <g fill="#e5f8ff" opacity=".55">${fxRepeat(24,i=>'<path d="M'+((i*117+u*83)%980)+' '+(i*17%80+25)+'h'+(i%5?3:31)+'v2h-3Z"/>')}</g>
 <path d="M0 130L120 50L201 104L287 66L474 132L660 84L720 105L811 66L949 138L1000 55V180H0Z" fill="${mid}" opacity=".45"/>
 <g opacity=".65">${far}</g><path d="M0 133H1000V195H0Z" fill="#18283e"/><path stroke="currentColor" stroke-width="3" stroke-dasharray="44 17" d="M0 143H1000"/>
 ${routeSky(s)}<g transform="translate(500 1)">${fxStation(s)}</g>${ends}
 <path d="M0 166H1000V226H0Z" fill="#263954"/><path d="M0 171H1000M0 194H1000" stroke="#7f9dad" stroke-width="3"/>
 <path d="${fxRepeat(18,i=>'M'+(i*55+30)+' 172l'+(i-8)*5+' 22')}" stroke="#122138" stroke-width="3"/>
 <path d="M0 199H1000V226H0Z" fill="url(#${id}p)"/><path d="M0 200H1000" stroke="currentColor" stroke-width="4" stroke-dasharray="86 34" class="fxBelt"/>
 </svg>`
}
