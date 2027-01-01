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
 })+(n?txt(x,133,n+'개'):'');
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

 case 'paperLength':
  d=txt(170,21,'종이 위의 홈 · 축척 1:5 · 눈금 단위 mm',dark,16)+
    path('M30 36H54V59H270V36H294',blue,3)+path('M54 62V82 M270 73V82',red,1.6,'3 3')+
    box(35,79,286,42,sun,dark,4)+each(41,i=>line(54+6*i,80,54+6*i,i%5===0?95:88,dark,1.2))+
    each(5,i=>txt(54+60*i,112,10*i,dark,13))+circ(270,79,3,red,red)+txt(270,72,'36',red,14);
  alt='종이에 그린 홈 양 끝이 눈금자의 0 mm와 36 mm에 놓여 있다. 축척 1:5';break;
 case 'grainPattern':
  d=box(32,15,276,96,'#f5fafc',dark,4)+each(14,i=>{
    const y=23+6*i;
    return line(40,y+2,166,y-4,blue,1.6)+line(175+i*8,20,184+i*8,106,mint,1.6)
  })+line(171,17,171,109,dark,1.1);
  alt='시편 하나 안에서 왼쪽은 가로에 가까운 줄무늬, 오른쪽은 세로에 가까운 줄무늬';break;
 case 'sampleSpot':
  d=box(54,16,232,80,light,dark,3)+each(9,i=>line(77+i*23,17,77+i*23,95,'#8da9bb',1))+
    each(3,i=>line(55,36+20*i,285,36+20*i,'#8da9bb',1))+
    path('M54 36H215V96',red,1.8,'4 3')+circ(215,36,7,sun,red)+txt(250,42,'관찰점',red,13)+
    txt(54,115,'기준점',dark,13)+txt(215,115,'7칸',blue,13)+txt(33,41,'3칸',blue,13)+circ(54,96,4,blue,blue);
  alt='시편 왼쪽 아래 기준점에서 오른쪽 7칸, 위로 3칸 이동한 관찰점';break;

 case 'grid':case 'xor':case 'frame':{
  const rows=kind==='xor'?['A,B,Y','0,0,0','0,1,1','1,0,1','1,1,0']:kind==='frame'?[a.join(',')]:a;
  const w=316/rows[0].split(',').length,v=rows.length>3?29:37; height=rows.length*v+18;
  d=rows.map((row,i)=>row.split(',').map((s,j)=>box(12+j*w,9+i*v,w,v,i?'#fff':light,blue)+txt(12+(j+.5)*w,14+(i+.5)*v,s.replaceAll('_',' '),i?dark:blue,Math.min(17,Math.floor((w-5)/s.length)))).join('')).join('');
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
 case 'gear':height=f?144:126;d=ring(166,44,f)+path('M136 62a30 30 0 1 0 60 0a30 30 0 1 0 -60 0',blue,1.6,'11 4 2 4')+axis('M95 62H243')+txt(60,28,'개략도',blue,14);alt='기어 '+(f?f+'개 이':'중심과 외곽원');break;
 case 'gears':case 'trio':height=kind==='gears'&&(f||g)?144:126;d=txt(55,26,'개략도',blue,14)+(kind==='trio'?ring(97,36)+ring(170,36)+ring(243,36):ring(120,33,f)+ring(198,45,g));alt='맞물린 기어의 개략도 '+a.join(', ');break;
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
 case 'cutplan':case 'offset':d=box(59,15,222,97,light)+hole(112,69,17)+hole(235,kind==='offset'?39:69,13)+path(kind==='offset'?'M37 69H171V39H303':'M37 69H303',red,2.5,'17 4 3 4')+arr(37,69,37,26)+arr(303,kind==='offset'?39:69,303,8)+txt(170,103,'앞',blue);alt='절단선과 종이 위쪽을 향하는 화살표';break;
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
 case 'cool':d=path('M41 13V103H308')+path('M41 25H129L175 97',blue,3)+path('M129 25L291 97',red,3)+txt(147,94,'A',blue)+txt(288,78,'B',red)+txt(276,119,'시간',dark,14)+txt(21,22,'온도',dark,13);alt='냉각선 A가 B보다 가파르게 하강';break;
 case 'vernier':d=box(25,13,295,46,light)+each(25,i=>line(36+i*11,59,36+i*11,i%5?44:34))+each(21,i=>line(94.3+i*10.45,61,94.3+i*10.45,i===6?88:79,i===6?red:blue))+txt(91,30,'18')+txt(94,103,'0')+txt(157,107,'6',red);alt='본척 18, 아들자 여섯째 일치';break;
 case 'load':d=path('M38 75H300',blue,9)+path('M90 80l-16 28h32zM193 80l-16 28h32z')+arr(278,13,278,68);alt='두 지지점의 오른쪽 바깥 하중';break;
 case 'rivets':d=box(38,33,264,61,light)+each(5,i=>hole(70+i*50,63,11));alt='일렬의 리벳 다섯 개';break;
 case 'flight':d=path('M101 65L154 58L120 28H145L194 58L220 60L236 65L216 70H194L145 102H120L154 70Z',blue,2.5)+arr(95,65,25,65)+arr(240,65,310,65)+txt(61,53,'항력')+txt(275,53,'?');alt='항력 반대 방향의 힘';break;
 // 활동지의 치수와 조건을 작은 화면에 맞춰 다시 그린 개략도
 case 'leftviews':case 'viewsfront':{
  const left=kind==='leftviews';
  d=box(113,10,111,41,light)+box(113,63,111,53)+box(left?17:236,63,84,53,light)
   +txt(168,36,left?'㉠':'평면도')+txt(168,95,'정면도')+txt(left?59:285,95,left?'㉡':'우측면도',dark,left?16:13)
   +(left?'':path('M236 78h12v16h-12',red,4));
  alt=left?'정면도 위 ㉠, 왼쪽 ㉡':'정면도 오른쪽의 우측면도 왼편에 홈 표시';break}
 case 'keyway':
  d=path('M113 39V19H145V39A40 40 0 1 1 113 39Z',dark,3)+axis('M67 76H188M129 27V122')
   +path('M149 19H236M134 116H236',blue,1.2)+arr(225,66,225,19)+arr(225,66,225,116)+txt(271,73,'28.3',red,19)
   +arr(73,23,113,23)+arr(185,23,145,23)+txt(43,28,'8 Js9',blue);alt='위쪽 키홈 폭 8 Js9, 아랫면부터 홈 바닥까지 28.3';break;
 case 'pcd':{
  d=circ(105,63,57,light)+hole(105,63,11);
  for(const [n,r] of [47,27].entries()){
   d+='<circle cx="105" cy="63" r="'+r+'" fill="none" stroke="'+blue+'" stroke-dasharray="6 3 1 3"/>';
   for(let i=0;i<3;i++){const t=(i*2+n)*Math.PI/3-Math.PI/2;d+=hole(105+r*Math.cos(t),63+r*Math.sin(t),n?4:6)}
  }
  d+=arr(190,32,141,33)+arr(190,91,127,79)+txt(255,38,'PCD 100')+txt(255,97,'PCD 57');
  alt='바깥 피치원 100, 안쪽 57. 원마다 구멍 세 개';break}
 case 'strip':
  d=box(24,39,292,42,light)+box(24,39,36,42,sun)+box(280,39,36,42,sun)+each(3,i=>path('M'+(80+i*19)+' 39v42 M'+(222+i*19)+' 39v42'))+txt(170,66,'···')+txt(42,66,'?')+txt(298,66,'?')+txt(170,111,'22 × 50 mm')+arr(122,20,24,20)+arr(218,20,316,20)+txt(170,26,'1159 mm');alt='전체 1159, 가운데 22칸은 각 50, 양 끝은 같은 폭';break;
 case 'loop':
  d=each(3,i=>box(14+i*111,12,88,40,light,blue,6)+txt(58+i*111,38,a[i]))+arr(102,32,125,32)+arr(213,32,236,32)
   +path('M280 52V95H227',mint,2.4)+box(126,77,101,38,sun,mint,5)+txt(176,102,a[3])+arr(166,77,166,52,mint);alt=a.join(' → ')+'에서 두 번째 칸으로 되먹임';break;
 case 'parallel':
  d=path('M12 61H31M91 61H100M160 61H171M180 61H198V38H218M198 61V87H218M278 38H299V87H278M299 61H328')
   +contact(61,61)+contact(130,61)+contact(248,38)+contact(248,87)+txt(61,38,'PB1')+txt(130,38,'PB2')+txt(248,19,'PB1',dark,14)+txt(248,119,'PB2',dark,14)+txt(95,99,'직렬',blue)+txt(247,68,'병렬',blue,14);alt='PB1과 PB2가 왼쪽에서는 직렬, 오른쪽에서는 병렬';break;
 case 'five':
  d=box(83,29,87,68,light)+box(170,29,87,68)+arr(126,96,98,30,blue)+arr(155,30,155,96,blue)+arr(213,96,242,30,blue)+arr(185,30,185,96,blue)
   +path('M98 28v-9M155 28v-9M98 82v24M91 82h14M126 97v9M155 97v9M242 97v-15h-7m7 0h7')
   +txt(98,16,'A',dark,13)+txt(155,16,'B',dark,13)+txt(98,117,'R',dark,13)+txt(126,117,'P',dark,13)+txt(155,117,'S',dark,13);alt='방향 밸브 두 칸과 A, B, R, P, S 연결구';break;
 case 'latch':
  d=path('M20 10V114M20 61H39V36H57M39 61V93H57M117 36H136V93H117M136 61H147M207 61H232M284 61H317M317 10V114')
   +contact(87,36)+txt(87,18,'X0')+box(57,77,60,32,sun,red,4)+txt(87,99,'㉠')+contact(177,61,true)+txt(177,35,'X1')+circ(258,61,26,light)+txt(258,67,'Y0');alt='X0과 ㉠ 병렬, 이어서 X1 반전 접점과 Y0 코일';break;
 case 'code':{
  height=a.length*28+16;
  d=box(15,4,310,height-8,'#e9f5fb',blue,8)+a.map((s,i)=>txt(40,23+i*28,i+1,mint,13)+txt(180,25+i*28,s.replaceAll('_',' '),s==='㉠'?red:dark,Math.min(17,Math.floor(245/s.length)))).join('');
  alt=a.join(', ').replaceAll('_',' ');break}
 case 'trace':{
  const n=f.length,w=284/n;let p='M37 '+(f[0]==='1'?29:83);
  d=txt(17,35,1)+txt(17,89,0)+each(n,i=>{p+='V'+(f[i]==='1'?29:83)+'h'+w;return line(37+w*i,12,37+w*i,99,blue,1,'3 4')+txt(37+w*(i+.5),116,f[i],mint)})+path(p,blue,3);alt='시간 순서 '+f.split('').join(', ');break}
 case 'compare':
  d=box(29,32,123,77,light)+box(190,32,123,77,light)+hole(93,70,18)+path('M235 32V109M271 32V109',dark,2,'6 4')+axis('M253 21V118')+txt(91,23,'A')+txt(251,23,'B');alt='A에는 구멍 원, B에는 구멍의 평행 파선';break;
 case 'cross':
  d=txt(86,24,'A')+txt(256,24,'B')+path('M29 69H144M193 69H275',dark,3)+path('M87 34V110M226 69H318',red,2,'7 4');alt='A는 한 점에서 교차, B는 일부 구간이 같은 위치';break;
 case 'overlap':
  d=path('M26 61H314',blue,2,'8 5')+path('M112 61H228',dark,4)+path('M112 37V88 M228 37V88',red,1.3)+txt(170,110,'중앙');alt='가운데만 일치한 실선과 파선';break;
 case 'round12':
  d=path('M43 104V23H255A23 23 0 0 1 278 46V104Z',dark,3)+hole(112,64,23)+arr(159,37,133,54)+txt(186,44,'Ø12')+arr(303,15,273,32)+txt(307,52,'R6');alt='원형 구멍 Ø12, 바깥 모서리 R6';break;
 case 'chain':
  d=each(3,i=>line(56+114*i,28,56+114*i,96,blue,1.4)+txt(56+114*i,115,'ABC'[i]))+each(2,i=>txt(113+114*i,48,25)+arr(113+114*i,61,56+114*i,61)+arr(113+114*i,61,170+114*i,61));alt='A부터 B까지 25, B부터 C까지 25';break;
 case 'female':
  d=box(71,9,198,108,light)+path('M170 19A44 44 0 1 0 214 63',dark,1.3)+circ(170,63,34,'white')+axis('M105 63H235M170 13V113');alt='큰 원의 일부가 열려 있고 작은 원은 닫힌 암나사 끝면';break;
 case 'chair':
  d=path('M102 12L136 72H233V82H125L91 18ZM137 82L126 115M219 82L229 115',blue,4)+path('M72 116H265',dark,1.5);alt='등받이 기울기와 좌판, 앞뒤 다리의 윤곽';break;
 case 'projectors':
  d=box(71,38,41,54,light)+box(157,38,41,54,'none',blue)+path('M282 11V114',dark,4)+each(2,i=>arr(50,38+54*i,282,38+54*i))+path('M270 38v12h12',dark,1.5)+txt(309,30,'면',blue);alt='크기가 같은 물체와 투상면에 수직인 나란한 두 광선';break;
 case 'blocks':
  d=[1,3,2,2].map((n,j)=>each(n,i=>box(108+31*j,80-31*i,31,31,light,blue))).join('');alt='왼쪽부터 한 칸, 세 칸, 두 칸, 두 칸 높이';break;
 case 'fullcut':case 'housing':
  d=hatch(67,16,206,30)+hatch(67,80,206,30)+(kind==='housing'?box(26,46,288,34,light):'')+axis('M19 63H321');alt=kind==='housing'?'바깥 하우징을 지나 길게 뻗은 축 단면':'가운데 빈 통로를 감싼 위아래 절단면';break;
 case 'halfcut':
  d=box(69,18,101,90,light)+box(170,18,101,90)+hatch(211,18,60,90)+axis('M170 7V119');alt='세로 중심선 왼쪽에 외관, 오른쪽에 축 구멍과 빗금';break;
 case 'twocut':
  d=hatch(36,23,55,80)+hatch(137,23,66,80)+hatch(249,23,55,80)+axis('M114 11V116M226 11V116');alt='세 절단부 사이에 구멍 중심선 두 개';break;
 case 'localcut':
  d=box(52,20,236,86,light)+hatch(177,20,111,24)+hatch(177,82,111,24)+box(177,44,111,38,'#fff')
   +'<path d="M149 21H181Q207 35 180 49T180 77T177 105H149Z" fill="'+light+'"/>'
   +path('M181 20Q207 35 180 49T180 77T177 106',red,2.8)+axis('M195 63H303');alt='오른쪽 구멍 둘레 단면과 왼쪽 외부의 물결 모양 경계';break;
 case 'swivel':
  d=circ(170,63,56,light)+hole(170,63,10)+hole(131,63,7)+hole(198,35,7)+path('M82 63H170L228 5',red,2.8,'14 3 3 3')+arr(92,97,92,63)+arr(251,44,219,13);alt='가운데에서 꺾여 두 구멍 중심을 지나는 절단선';break;
 case 'thin':
  d=box(53,49,234,10,dark)+box(53,66,234,10,dark)+arr(308,21,266,62,red);alt='흰 틈으로 분리한 두 검은 띠';break;
 case 'cut90':
  d=box(65,41,210,65,light)+path('M65 12V37M275 12V37',blue,1.3)+arr(148,23,65,23)+arr(192,23,275,23)+txt(170,28,'90')
   +path('M41 74H299',dark,2.5,'15 4 2 4')+arr(41,108,41,74)+arr(299,108,299,74)+txt(23,99,'A')+txt(317,99,'A');alt='윗선에 90, 부품을 가로지르는 선 양 끝에 A와 화살표';break;
 case 'symmetry':
  d=box(170,40,112,66,light)+axis('M170 8V120')+arr(213,24,170,24)+arr(243,24,282,24)+txt(228,29,23)+txt(115,78,'?');alt='세로 중심선 오른쪽 치수 23';break;
 case 'iso':
  d=arr(170,68,170,8,blue)+arr(170,68,91,114,blue)+arr(170,68,249,114,blue)+path('M140 97A42 42 0 0 1 170 26',red,2)+txt(114,50,'?');alt='수직 위쪽과 좌우 아래 30도 방향의 축';break;
 case 'oblique':
  d=box(73,53,143,62,light)+path('M73 53L114 12H257V74L216 115M216 53L257 12',dark,2.4)+path('M216 53H306',red,1.5,'4 4')+path('M241 53A25 25 0 0 0 234 35',red)+txt(280,37,'45°');alt='정면 오른쪽 위 45도 깊이선';break;
 case 'persp':
  d=path('M16 27H321',blue,1.5)+path('M35 112L286 27L35 51',red,1.6,'6 4')+box(35,51,113,61,light)+path('M148 51L214 39.52V71.35L148 112M214 39.52H155L35 51')+path('M148 112L286 27L148 51',red,1.6,'5 4')+circ(286,27,4,red,red);alt='모서리 연장선이 수평선의 한 점으로 모이는 모습';break;
 case 'net3':
  d=each(3,i=>box(101+i*46,40,46,46,light))+path('M147 40L170 1L193 40M147 86L170 125L193 86')+txt(124,69,24)+txt(170,69,24)+txt(216,69,24);alt='한 변 24인 삼각형 두 개와 이어진 옆면 세 개';break;
 case 'net6':
  d=each(2,i=>{const x=18+165*i;return each(4,j=>box(x+32*j,47,32,32,light))+box(x+32,15,32,32,sun)+box(x+64,i?15:79,32,32,sun)+txt(x+9,106,i?'B':'A')});alt='A는 네 칸 위아래에 하나씩, B는 위쪽으로 두 면을 붙임';break;
 case 'weld':case 'weldlen':{
  const pair=kind==='weld';
  d=arr(80,62,31,111,dark)+path('M80 62H310',dark,2.2)+(pair?path('M80 78H310',blue,1.6,'9 5')+path('M132 78V108L162 78Z'):path('M132 62V32L162 62Z')+txt(104,54,'z6')+txt(235,54,'3×50(100)',blue,19));
  alt=pair?'실선 아래의 파선에 붙은 삼각 기호':'필릿 기호 왼쪽 z6, 오른쪽 3×50(100)';break}
 case 'spark':
  d=each(2,i=>{const y=34+i*55;return txt(31,y+5,i?'H':'L')+path('M57 '+y+'q106 -31 236 0m-236 0q94 -8 184 12m-184 -12q74 -24 167 -11',red,2.4)+(i?each(4,j=>path('M'+(175+31*j)+' '+(y-12+j*3)+'l21 -18m-21 18l14 20m-14 -20l18 -4',red,1.8)):'')});alt='L은 긴 단순 유선, H는 끝이 여러 가닥으로 갈라지는 불꽃';break;
 case 'indent':
  d=circ(170,53,40,light)+line(55,53,285,53,blue,1.4)+path('M130 39V98M210 39V98',red)+txt(109,117,'1.25 mm')+txt(235,117,'3.65 mm');alt='원형 자국 양 끝 눈금 1.25와 3.65 mm';break;
 case 'defect':
  d=box(42,24,256,79,light)+path('M130 60l18 -11 4 17 24 -11 18 13',red,3)+line(42,24,298,24,dark,4);alt='재료 표면과 만나지 않는 내부 지시';break;
 case 'echo':
  d=path('M39 11V91H310')+path('M42 91L46 17L50 91H119L125 48L131 91H278L285 23L292 91H306',blue,2.6)+txt(46,114,'0')+txt(125,114,'4 μs')+txt(285,114,'12 μs');alt='출발 신호 뒤 4와 12 마이크로초에 반사 파형';break;
 case 'bend':
  d=path('M92 105V87A72 72 0 0 1 164 15H245M116 105V87A48 48 0 0 1 164 39H245',blue,3)+arr(164,87,114,36)+arr(164,87,164,39)+txt(64,34,'R18')+txt(197,72,'R12');alt='중심을 공유하는 바깥 반지름 18, 안쪽 12의 호';break;
 case 'ash':case 'wafer':{
  const after=kind==='ash';
  d=box(37,82,174,28,light)+txt(124,102,'Si')+box(37,57,after?61:174,25,sun)+box(150,57,61,25,sun)
   +box(after?37:98,32,after?61:52,25,'#bcebdd')+(after?box(150,32,61,25,'#bcebdd'):txt(124,22,'B'))+txt(276,50,'감광액',mint)+txt(276,75,'산화막',red)
   +line(after?211:150,44,237,44,mint,1.2,'4 4')+line(211,69,237,69,red);alt=after?'산화막 일부 위에 감광액이 남은 단면':'가운데 B 구간의 산화막 위에 감광액이 남아 있는 단면';break}
 case 'signs':
  d=path('M95 21L46 104H144Z','#9c630a',5)+txt(95,88,'!',dark,38)+circ(239,64,42,'white',red)+line(209,34,269,94,red,6);alt='느낌표가 든 삼각형과 대각선이 있는 원';break;
 case 'tee':
  d=box(58,88,224,18,light)+box(161,16,18,72,light)+path('M142 88L161 69M179 69L198 88',red,3.5);alt='밑판 중앙에 세운 수직판의 양쪽 모서리';break;
 case 'bead':
  d=box(21,31,298,64,light)+each(13,i=>path('M'+(48+21*i)+' 34q-27 29 0 58',blue,2.6))+path('M208 39L205 68L211 73L208 88',red,4);alt='반복되는 물결과 한 군데의 긴 자국';break;
 case 'quad':
  d=each(4,i=>{const x=i%2?264:76,y=i<2?31:95;return line(170,63,x,y,dark,9)+circ(x,y,25,light,blue)+circ(x,y,7,'white')})+box(143,41,54,44,sun);alt='중앙판과 네 끝의 원을 연결한 구조';break;
 case 'dial':
  d=circ(134,63,41,light)+txt(134,16,'12',dark,13)+txt(134,119,'6',dark,13)+txt(78,70,9)+txt(190,70,3)+txt(134,69,'+',red)+txt(254,68,f,blue,21);alt=f+' 원호 방향을 읽는 시계 좌표';break;
 case 'heading':{
  const ends={up:[170,101,170,25],down:[170,25,170,101],right:[107,63,233,63],left:[233,63,107,63]}[f];
  d=path('M72 63H266M170 10V116',blue,1,'6 4')+arr(...ends)+txt(62,32,g,blue,20);
  alt=g+' 진행 방향 '+({up:'위',down:'아래',left:'왼쪽',right:'오른쪽'})[f];break}
 case 'interlock':
  d=path('M23 19V105M317 19V105M23 62H47M107 62H135M205 62H232M280 62H317')+contact(77,62)+txt(77,31,'내림 버튼',blue)+box(135,44,70,36,sun,red,4)+txt(170,68,'?')+circ(256,62,24,light)+txt(256,68,'D');alt='내림 버튼, 빈칸 접점과 D 코일의 직렬 경로';break;
 case 'singleram':
  d=box(53,27,193,70)+box(120,28,12,68,light)+box(132,57,183,10,light)+path('M12 62H53M132 57l7 -22 12 22 12 -22 12 22 12 -22 12 22 12 -22 12 22 12 -22 11 22',blue,2.3)+arr(63,62,105,62)+arr(255,42,307,42)+txt(88,117,'공압',blue)+txt(273,117,'전진');alt='왼쪽에만 공기압을 받고 피스톤 오른쪽에 스프링이 달린 모형';break;
 case 'throttle':
  d=each(2,i=>{const x=23+158*i;return box(x,22,135,73,light,blue,13)+each(2,j=>circ(x+37+j*61,58,23,'white'))+line(x+37,42,x+37,74,blue,3)+circ(x+37,i?44:72,7,red,red)+circ(x+98,58,6,dark)+txt(x+67,116,i?'나':'가')});
  alt='왼쪽 스틱이 가에서는 아래쪽, 나에서는 위쪽에 있는 두 조종기';break;
 default:return ''
 }
 const html='<svg class="sheetDiagram" viewBox="0 0 340 '+height+'" role="img" aria-label="'+esc(alt)+'" xmlns="http://www.w3.org/2000/svg"><g font-family="system-ui,sans-serif" font-weight="700" stroke-linejoin="round">'+d+'</g></svg>';
 cache.set(spec,html);return html
 }
 return render
})();
