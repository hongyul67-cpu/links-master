'use strict';
// 게임용 새 도식만 그린다. 같은 수업의 원본 화면·인쇄물은 채점 뒤 기존 주소에서 연다.
const worksheetSketch=(()=>{
 const cache=new Map(),dark='#153955',blue='#056ca3',red='#b04019',mint='#087364',light='#d9edf8',sun='#fff1ce';
 const path=(d,c=dark,w=2,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const box=(x,y,w,h,fill='none',color=dark,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+color+'" stroke-width="1.8"/>';
 const circ=(x,y,r,fill='none',color=dark)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+color+'" stroke-width="2"/>';
 const txt=(x,y,s,c=dark,z=16)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+z+'">'+esc(String(s))+'</text>';
 const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const line=(x,y,a,b,c,w,d)=>path('M'+x+' '+y+'L'+a+' '+b,c,w,d);
 const arr=(x,y,a,b,c=red)=>line(x,y,a,b,c,2.4)+
  '<path fill="'+c+'" transform="translate('+a+' '+b+') rotate('+(Math.atan2(b-y,a-x)*180/Math.PI)+')" d="M0 0l-10 -4v8Z"/>';
 const axis=d=>path(d,blue,1.5,'14 4 3 4');
 const hole=(x,y,r)=>circ(x,y,r,'#fff')+axis('M'+(x-r-7)+' '+y+'h'+(2*r+14)+'M'+x+' '+(y-r-7)+'v'+(2*r+14));
 const hatch=(x,y,w,h,flip=false)=>box(x,y,w,h,'#e0f4fb')+each(Math.floor((w+h-1)/10),i=>{
  const k=(i+1)*10,t=Math.max(0,k-h),u=Math.min(k,w);
  return line(x+(flip?w-t:t),y+k-t,x+(flip?w-u:u),y+k-u,blue,1.2)
 });
 const ring=(x,r,n)=>circ(x,62,r,light)+circ(x,62,r-7,'#fff',blue)+hole(x,62,8)+each(16,i=>{
  const t=i*Math.PI/8;
  return line(x+(r-3)*Math.cos(t),62+(r-3)*Math.sin(t),x+(r+3)*Math.cos(t),62+(r+3)*Math.sin(t),dark,4)
 })+(n?txt(x,119,n+'개'):'');
 const wave=fn=>path('M'+Array.from({length:285},(_,i)=>(i+28)+' '+(65-41*fn(i/284*Math.PI*6)).toFixed(1)).join('L'),blue,2.8);
 const axes=path('M25 12V112M19 65H323',dark,1.4)+path('M25 23H317M25 106H317',blue,1,'4 5');
 const guide=path('M82 26H251V101H82z',dark,3)+axis('M166 19V109')+path('M143 26V101M189 26V101',blue,2,'7 5');
 const tooth='M55 40H285V88H55ZM55 46H285M55 82H285';
 const coil=path('M208 61H226M278 61H308M235 44Q217 61 235 78M269 44Q287 61 269 78',dark,2.6)+txt(252,67,'MC1',blue,14);
 const contact=(x,y,b=false)=>path('M'+(x-30)+' '+y+'h22m0 -13v26m16 0v-26m0 13h22'+(b?'m-43 14l26 -28':''),dark,2.4);
 function render(spec){
 if(!spec)return '';
 if(cache.has(spec))return cache.get(spec);
 const [kind,...a]=spec.split(' '),[f,g,h]=a;
 let alt='',d='',height=126;
 switch(kind){
 case 'grid':case 'xor':case 'frame':{
  const rows=kind==='xor'?['A,B,Y','0,0,0','0,1,1','1,0,1','1,1,0']:kind==='frame'?[a.join(',')]:a;
  const w=316/rows[0].split(',').length,v=rows.length>3?29:37; height=rows.length*v+18;
  d=rows.map((row,i)=>row.split(',').map((s,j)=>box(12+j*w,9+i*v,w,v,i?'#fff':light,blue)+txt(12+(j+.5)*w,14+(i+.5)*v,s,i?dark:blue,Math.min(17,Math.floor((w-5)/s.length)))).join('')).join('');
  alt=rows.join(' / ');break}
 case 'flow':case 'bits':{
  const w=326/a.length,on=kind==='bits';height=83;
  d=a.map((s,i)=>{const [label,v]=s.split(':'),x=7+i*w+w/2;
   return box(x-w/2+10,14,w-20,53,v==='1'?'#caf6e3':label==='?'?sun:light,on?mint:blue,8)+txt(x,on?35:47,label,dark,label.length>5?13:16)+(on?circ(x-10,52,6,v==='1'?mint:'#fff',mint)+txt(x+10,58,v,mint):i<a.length-1?arr(x+w/2-8,41,x+w/2+8,41):'')
  }).join('');alt=a.join(on?', ':' → ');break}
 case 'chart':{
  const w=275/a.length;d=path('M29 12V103H320')+a.map((s,i)=>{const t=68*Number(s)/Math.max(...a),x=36+(i+.5)*w;return box(x-w*.26,102-t,w*.52,t,light,blue,2)+txt(x,94-t,s,blue)+txt(x,119,i+1,dark,12)}).join('');alt='순서별 값 '+a.join(', ');break}
 case 'holes':{
  const four=f[0]==='4';d=box(31,22,164,84,light)+each(four?4:2,i=>hole(70+i%2*82,four?43+42*Math.floor(i/2):64,four?11:15))+arr(218,22,164,four?39:55)+txt(266,28,f,red,19)+txt(267,56,g||'',blue);
  alt='판 구멍 지시 '+a.join(' ');break}
 case 'three':d=box(26,35,288,65,light)+[0,1,2].map(i=>hole(76+94*i,67,i===1?20:12)+txt(76+94*i,119,'가나다'[i])).join('')+txt(91,23,'2-Ø6',red)+arr(62,20,69,56)+arr(123,19,255,57)+txt(222,23,'Ø10',blue)+arr(197,22,177,49,blue);alt='가와 다에 2-Ø6, 나에 Ø10 지시';break;
 case 'paper':d=box(97,13,140,99,'white')+box(105,20,124,84)+box(180,84,49,20,light)+line(167,13,167,112,red,2,'6 4')+txt(267,68,g)+txt(137,56,f,blue);alt=f+' × '+g+' mm, 긴 변의 가운데에 접는 선';break;
 case 'dim':d=box(53,18,181,47,light)+path('M53 70V112M234 70V112',blue,1.4)+arr(124,94,53,94)+arr(164,94,234,94)+txt(144,100,g)+txt(281,39,'척도')+txt(281,66,f,red,19);alt='척도 '+f+', 표시 치수 '+g;break;
 case 'lines':d=path('M48 25H292',blue,1.5)+path('M48 62H292',dark,3)+axis('M48 98H292');alt='가는 실선, 굵은 실선, 가는 1점 쇄선';break;
 case 'swing':d=path('M84 95L265 95',blue,16)+path('M84 95L212 18M265 95Q260 43 212 18',red,3,'16 3 2 3 2 3')+hole(84,95,13);alt='고정축 주위 레버 회전 범위';break;
 case 'views':d=box(43,12,116,40,light)+box(43,64,116,49,'white')+box(172,64,116,49,light)+txt(101,38,f==='top'?'?':'평면도',blue)+txt(101,95,'정면도')+txt(230,95,f==='right'?'?':'우측면도',blue);alt='정면도 위와 오른쪽에 놓인 투상도';break;
 case 'profile':d=path('M47 101V23H150V58H288V101ZM150 23L178 9H75L47 23M178 9V44L150 58M178 44H316L288 58M316 44V86L288 101',blue,2.7)+hole(96,63,17);alt='왼편에 구멍과 높은 턱, 오른쪽에 낮은 단';break;
 case 'slope':d=path('M54 105L220 24L252 89L86 110ZM54 105H290',dark,2.4)+line(136,65,112,16,blue,2,'5 3')+arr(113,16,134,61)+line(80,63,181,14,blue);alt='경사면을 수직으로 바라보는 시선';break;
 case 'shaft':d=path('M31 42H118V22H219V42H309V85H219V105H118V85H31ZM118 42V85M219 42V85',dark,3)+axis('M16 64H323');alt='중심선을 따라 굵기가 달라지는 축';break;
 case 'hatch':d=hatch(48,23,124,79)+hatch(172,23,119,79,true);alt='경계에서 해칭 방향이 다른 두 부품';break;
 case 'rough':d=path('M47 56l16 28 33 -57M147 56l16 28 33 -57h45M247 56l16 28 33 -57',dark,2.8)+circ(263,66,8,'none',red);alt='기본 기호와 가로선, 원을 붙인 표면 기호';break;
 case 'tol':d=box(38,18,263,90,'white',blue,6)+txt(114,79,'Ø20',dark,36)+txt(219,55,f,blue,23)+txt(219,89,g,red,23);alt='Ø20 위 '+f+' 아래 '+g;break;
 case 'thread':d=path(tooth,dark,2.3)+each(13,i=>line(55+17*i,46,76+17*i,82,blue,1.7))+axis('M31 64H309')+(f?txt(170,26,'P = '+f+' mm',red):'');alt='나사 축방향, 피치 '+(f||'미표시');break;
 case 'gear':d=ring(166,44,f)+path('M136 62a30 30 0 1 0 60 0a30 30 0 1 0 -60 0',blue,1.6,'11 4 2 4')+axis('M95 62H243')+txt(60,28,'개략도',blue,14);alt='기어 '+(f?f+'개 이':'중심과 외곽원');break;
 case 'gears':case 'trio':d=txt(55,26,'개략도',blue,14)+(kind==='trio'?ring(97,36)+ring(170,36)+ring(243,36):ring(120,33,f)+ring(198,45,g));alt='맞물린 기어의 개략도 '+a.join(', ');break;
 case 'spring':d=path('M42 63h30'+('l8 -24 14 48 8 -24').repeat(6)+'h35',blue,3)+(f?txt(170,24,'각각 '+f+' N/mm',red):'');alt='코일 스프링 '+(f||'');break;
 case 'sink':d=path('M43 27H112L147 62V100H43ZM297 27H228L193 62V100H297Z',dark,3)+axis('M170 8V115');alt='입구가 원뿔형으로 넓어진 구멍의 단면';break;
 case 'taper':d=path('M70 19L271 35V91L70 107ZM70 19V107')+axis('M42 63H299')+txt(37,55,'Ø36')+txt(302,55,'Ø28');alt='양끝 지름 36, 28';break;
 case 'wrench':d=path('M54 83H257',dark,14)+hole(54,83,18)+arr(257,17,257,75)+txt(210,31,'120 N',red)+txt(153,112,'200 mm',blue);alt='회전축에서 200 mm, 수직으로 120 N';break;
 case 'bars':d=box(28,32,284,62,light)+txt(170,70,'총 근로시간 50만 시간',blue,21);alt='총 근로시간 50만 시간';break;
 case 'ratio':d=path('M170 10L50 112H290ZM131 43H209M91 77H249',blue,2)+txt(170,36,'1')+txt(170,67,'29')+txt(170,102,'300');alt='사고 구성 1 대 29 대 300';break;
 case 'roller':d=circ(122,66,44,light)+circ(218,66,44,light)+arr(149,43,149,83)+arr(191,43,191,83);alt='두 롤러 사이에서 아래로 향하는 두 화살표';break;
 case 'gap':d=box(70,32,90,65,light)+arr(169,64,241,64)+hatch(250,10,38,105);alt='오른쪽 고정 벽을 향해 다가가는 왕복부';break;
 case 'tri':d=path('M170 34L93 93H247Z',red,3)+txt(170,23,'점화')+txt(78,113,'연료')+txt(263,113,'산소');alt='열, 연료, 산소의 삼각형';break;
 case 'press':d=path('M61 28V103H284V28M98 28V84H183V28')+path('M61 57H98M183 57H284',dark,9)+path('M78 64V93H233V64',blue,9)+arr(79,12,79,52)+arr(234,53,234,14)+txt(36,30,'A')+txt(270,30,'4A');alt='왼쪽 피스톤 면적 A, 오른쪽 4A';break;
 case 'valve':case 'ports':case 'tandem':case 'closed':{
  d=box(77,26,186,69,'white')+path('M139 26V95M201 26V95')+arr(92,89,92,31,blue)+arr(123,31,123,89,blue)+arr(217,89,248,31,blue)+arr(217,31,248,89,blue)+txt(155,20,'A')+txt(185,20,'B')+txt(155,115,'P')+txt(185,115,'T');
  d+=kind==='ports'?arr(155,92,155,29)+arr(185,30,185,92):path('M155 26V44m-7 0h14M185 26V44m-7 0h14')+(kind==='closed'?path('M155 95V77m-7 0h14M185 95V77m-7 0h14'):path('M155 95V67H185V95',red,2.5));
  if(kind==='valve')d+=path('M263 60h8l6 -13 10 26 10 -26 10 26 6 -13h8');
  alt='방향밸브 세 칸의 가운데 연결 '+(kind==='ports'?'P에서 A, B에서 T':kind==='closed'?'모두 차단':'P와 T 연결');break}
 case 'pump':d=circ(170,63,42,'white')+path('M29 63H128M212 63H310')+'<path d="M211 63l-27 -14v28z" fill="#153955"/>';alt='원 안의 채운 삼각형이 오른쪽 밖을 향한다';break;
 case 'nc':d=path('M49 65H140M200 65H289')+contact(170,65,true)+txt(170,32,'B',blue);alt='슬래시가 있는 래더 접점';break;
 case 'ladder':d=path('M27 17V106M308 17V106M27 61H49M109 61H131M191 61H208')+contact(79,61)+contact(161,61)+txt(79,34,'A')+txt(161,34,'B')+coil;alt='A와 B 직렬 접점 오른쪽 MC1 코일';break;
 case 'hold':d=path('M24 20V105M308 20V105M24 61H38M98 61H114V38H125M114 61V91H125M185 38H199V91H185M199 61H208')+contact(68,61,true)+contact(155,38)+contact(155,91)+txt(68,35,'PB0')+txt(155,19,'PB1')+txt(155,119,'MC1')+coil;alt='정지 PB0과 직렬인 병렬 경로에 기동 PB1, MC1 보조 접점';break;
 case 'delay':d=path('M69 39H100V18H295M69 96H194V75H295',blue,3)+txt(33,35,'입력')+txt(33,93,'출력')+path('M100 45V104M194 45V104',red,1.5,'4 3')+txt(147,64,'3초',red);alt='입력 상승 3초 뒤 출력 상승';break;
 case 'wave':d=path('M47 95H113L157 28H226L269 95H303',blue,3)+txt(28,33,'1')+txt(28,99,'0')+path('M43 28H291M43 95H291',dark,1,'4 4');alt='0에서 1까지 상승, 1 유지, 0으로 하강';break;
 case 'circuit':d=path('M43 54V26H249V40M249 87V101H43V71M23 54H63M32 71H54')+box(237,40,24,47,light)+txt(97,69,f+' V',red,19)+txt(296,69,g+' Ω',blue,19);alt=f+'볼트 전원과 저항 '+g+'옴';break;
 case 'xy':case 'origin':d=box(65,23,208,78,'white')+(kind==='xy'?hole(143,62,14)+arr(65,101,65,9,blue)+arr(65,101,313,101,blue)+txt(51,115,'O')+txt(312,89,'X')+txt(46,21,'Y')+path('M65 62H143V101',red,1.4,'5 3'):arr(34,62,317,62,blue)+arr(169,116,169,10,blue)+txt(150,53,'O')+circ(65,101,4,red));alt=kind==='xy'?'왼쪽 아래 원점과 오른쪽 위의 구멍':'사각형 중앙에 원점, 왼쪽 아래 꼭짓점 표시';break;
 case 'round':d=path('M49 24H226A44 44 0 0 1 270 68V103H49Z',dark,3)+hole(108,64,19)+arr(173,66,127,66)+txt(177,55,f?'Ø8':'Ø6')+txt(301,33,f||'R6')+arr(286,36,262,44);alt='구멍과 둥근 모서리';break;
 case 'plate':d=box(60,18,220,90,light)+hole(132,63,21);alt='위에서 본 직사각형 평판과 구멍';break;
 case 'hidden':d=guide;alt='굵은 실선 경계, 양쪽 파선, 가운데 가는 쇄선';break;
 case 'project':d=box(78,10,184,53,'white')+hole(133,36,16)+box(78,80,184,35,'white')+path('M117 80V115M149 80V115',blue,2,'5 3')+axis('M133 35V120');alt='위 그림의 원과 아래 그림의 두 파선';break;
 case 'cut':d=hatch(52,28,90,72)+hatch(198,28,90,72)+axis('M170 9V117')+txt(82,21,'A–A');alt='중앙이 비어 있고 같은 방향 해칭을 한 좌우 단면';break;
 case 'arcs':d=path('M114 21A79 79 0 0 1 194 98M226 21A79 79 0 0 0 146 98',blue,2)+path('M115 100L170 43L225 100Z')+txt(115,119,'A')+txt(225,119,'B')+txt(170,32,'P');alt='점 A와 B에서 그린 같은 반지름의 원호 교점 P';break;
 case 'angle':d=path('M290 100H64L232 13')+path('M154 53A102 102 0 0 1 166 100',blue,3)+txt(48,109,'O');alt='O 중심 원호와 각의 두 변';break;
 case 'cutplan':case 'offset':d=box(59,15,222,97,light)+hole(112,69,17)+hole(235,kind==='offset'?39:69,13)+path(kind==='offset'?'M37 69H171V39H303':'M37 69H303',red,2.5,'17 4 3 4')+arr(37,69,37,26)+arr(303,kind==='offset'?39:69,303,8)+txt(170,110,'앞',blue);alt='절단선과 종이 위쪽을 향하는 화살표';break;
 case 'break':d=path('M240 30H74V100H265V30H251',blue,3)+circ(246,30,18,'none',red);alt='오른쪽 위 선분의 끝점이 서로 떨어져 있는 사각형';break;
 case 'half':case 'full':case 'sine':case 'ripple':case 'pulse':case 'am':case 'fm':case 'pwm':{
  const t=Math.PI*2,fn=({half:x=>Math.max(0,Math.sin(x)),full:x=>Math.abs(Math.sin(x)),sine:Math.sin,ripple:x=>.74+.13*Math.abs(Math.sin(x)),pulse:x=>x%t<t*.25?1:0,am:x=>(.6+.35*Math.sin(x))*Math.sin(x*8),fm:x=>Math.sin(4*x+2.7*Math.sin(x)),pwm:x=>x%t<t*(.22+.23*Math.floor(x/t))?1:0})[kind];
  d=axes+wave(fn);alt=({half:'양의 반주기만 남은 파형',full:'두 반주기가 모두 위로 향한 파형',sine:'정현파',ripple:'직류 위의 잔물결',pulse:'폭 2 ms, 주기 8 ms',am:'외곽 높이가 주기적으로 변하는 파형',fm:'파형 간격이 변하는 신호',pwm:'높이가 같고 폭이 변하는 펄스'})[kind];break}
 case 'divider':d=path('M44 45V8H273V18M44 75V116H273V107M30 45H58M36 75H52M273 63H314')+box(263,18,20,29,light)+box(263,78,20,29,light)+line(273,47,273,78)+txt(88,68,'12 V')+txt(231,39,'R')+txt(231,99,'R')+txt(316,54,'?',red);alt='12 V를 동일 저항 2개로 분압';break;
 case 'op':d=path('M102 17L245 63L102 110ZM102 42H49M102 83H49M245 63H298')+txt(122,48,'−')+txt(122,89,'+');alt='연산 증폭기의 두 입력과 한 출력';break;
 case 'piston':d=box(45,23,106,82,light)+box(201,64,106,41,light)+path('M45 23H151M201 64H307',dark,7)+arr(176,30,176,69)+txt(98,72,'V')+txt(254,92,'V / 2');alt='기체 부피 변화 V에서 V의 절반';break;
 case 'pipe':d=path('M23 22H115L170 43H316M23 104H115L170 83H316',blue,3)+arr(36,64,92,64)+arr(183,64,304,64);alt='폭이 좁아지는 수평관, 오른쪽 흐름';break;
 case 'layers':d=each(7,i=>box(70,96-i*12,196,11,i%2?'#bce4ed':light,blue,3))+arr(292,106,292,21);alt='아래에서 위로 쌓인 층 단면';break;
 case 'nozzle':d=path('M168 0V30M75 106H275',dark,9)+box(132,24,72,31,sun)+path('M143 55L168 82L193 55Z',red,3)+path('M168 82V97H98',mint,5);alt='위쪽 필라멘트 공급부, 노즐과 바닥판';break;
 case 'mesh':d=path('M75 35H205V113H75ZM75 35L130 11H260V89L205 113M205 35L260 11M75 35L205 113M75 35L260 11M205 35L260 89',blue,2);alt='평평한 면을 삼각형들로 나눈 모형';break;
 case 'over':d=box(64,22,212,25,light)+box(146,47,48,62,light)+path('M54 110H286')+path('M89 48V108M117 48V108M224 48V108M252 48V108',red,2,'3 4');alt='T자 돌출부와 아래 공간';break;
 case 'cool':d=path('M41 13V103H308')+path('M41 25H129L175 97',blue,3)+path('M129 25L291 97',red,3)+txt(147,94,'A',blue)+txt(288,78,'B',red)+txt(276,121,'시간')+txt(21,22,'온도',dark,13);alt='냉각선 A가 B보다 가파르게 하강';break;
 case 'vernier':d=box(25,13,295,46,light)+each(25,i=>line(36+i*11,59,36+i*11,i%5?44:34))+each(21,i=>line(94.3+i*10.45,61,94.3+i*10.45,i===6?88:79,i===6?red:blue))+txt(91,30,'18')+txt(94,103,'0')+txt(157,107,'6',red);alt='본척 18, 아들자 여섯째 일치';break;
 case 'load':d=path('M38 75H300',blue,9)+path('M90 80l-16 28h32zM193 80l-16 28h32z')+arr(278,13,278,68);alt='두 지지점의 오른쪽 바깥 하중';break;
 case 'rivets':d=box(38,33,264,61,light)+each(5,i=>hole(70+i*50,63,11));alt='일렬의 리벳 다섯 개';break;
 case 'flight':d=path('M101 65L154 58L120 28H145L194 58L220 60L236 65L216 70H194L145 102H120L154 70Z',blue,2.5)+arr(95,65,25,65)+arr(240,65,310,65)+txt(61,53,'항력')+txt(275,53,'?');alt='항력 반대 방향의 힘';break;
 default:return ''
 }
 const html='<svg class="sheetDiagram" viewBox="0 0 340 '+height+'" role="img" aria-label="'+esc(alt)+'" xmlns="http://www.w3.org/2000/svg"><g font-family="system-ui,sans-serif" font-weight="700" stroke-linejoin="round">'+d+'</g></svg>';
 cache.set(spec,html);return html
 }
 return render
})();
