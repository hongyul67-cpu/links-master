'use strict';
const fxShell=['#ee5555','#f9a941','#8c78ff','#40c9d1','#dd5a93','#b2d84d','#f27948','#4ca7ff'];
function fxEnemy(s){
 const {body:b,tool:t,u,boss}=s,paint=fxShell[(t+3*b+u)%8];
 const leg=(base)=>fxRepeat(2,i=>'<g transform="translate('+(i*160)+' 0) scale('+(1-i*2)+' 1)">'+base+'</g>');
 const claw='<path d="M47 83L20 80L14 102l14 8" fill="none" stroke-width="13"/><path d="M27 97L9 106l10 20 5-13 16-3Z"/>';
 const fin='<path d="M47 79Q9 74 4 32L22 49L23 33L54 69Z"/><path d="M14 54L45 74" fill="none" stroke="#ecfbff"/>';
 const brace='<path d="M54 86L33 119V139H53L67 98" fill="#587594"/><path d="M23 139V129L52 120L58 139Z"/>';
 const body=[
  '<path d="M36 73L51 60H109L124 76V103L106 116H54L36 105Z"/>',
  '<path d="M42 57L100 57L119 79V111H42Z"/><path d="M44 98H116V118H44Z" fill="#395775"/>',
  '<path d="M36 90Q48 47 80 49Q114 50 126 90L80 125Z"/>',
  '<path d="M49 52H107L130 105L81 116L29 104Z"/>',
  '<path d="M27 86L42 56H118L133 86L113 103H47Z"/><path d="M57 108L80 133L102 108Z" fill="#2a4361"/>',
  '<path d="M43 56L80 42L118 56V109L80 128L43 109Z"/><path d="M80 119L66 105H94Z" fill="#ffe788"/>'
 ][b];
 const mount=[
  '<path d="M64 65L46 30L50 16L80 40L110 16L114 30L96 65Z"/>',
  '<path d="M59 61V38H101V61M44 38V25H116V38Z"/><path stroke="#fffabc" d="M54 31H103"/>',
  leg(fin),
  '<path d="M81 62L58 45L72 42L51 20L81 33L86 10L103 32L96 61Z" fill="#fff0ac"/>',
  '<path d="M58 63L40 22L78 38L120 22L100 62" fill="#688fc2"/><circle cx="80" cy="40" r="17"/><circle cx="80" cy="40" r="8" fill="#e8fafd"/>',
  '<path d="M80 57V22M60 57L41 36M100 57L119 36" stroke-width="7"/><circle cx="80" cy="18" r="10" fill="#fff79c" class="fxGlow"/>',
  '<path d="M47 62L31 25L55 44L61 17L80 39L99 17L105 44L129 25L113 62Z" fill="#ffcf50"/>',
  '<path d="M80 55V32" stroke-width="9"/><path d="M24 22H136L131 31H29Z" fill="#d7eeff"/><circle cx="80" cy="28" r="9"/>'
 ][t];
 const limbs=[leg(claw),leg('<path d="M40 77L24 89V120H47L59 98Z"/><path d="M12 91H44V114H12Z" fill="#476083"/>'),leg(fin),leg('<path d="M55 89L26 98L10 130L36 110L64 105Z"/>'),leg('<path d="M36 79L15 66L7 94L27 108L45 98Z"/><circle cx="23" cy="88" r="8" fill="#fff9a2"/>'),leg('<path d="M45 68L14 61L8 93L31 116L54 97Z"/><path d="M17 84L30 95L42 82" fill="none" stroke="#e2fffd"/>')][b];
 const base=[leg(brace),'<rect x="29" y="109" width="102" height="32" rx="15" fill="#253e65"/>'+fxRepeat(3,i=>'<circle cy="125" cx="'+(48+i*32)+'" r="11" fill="#67819c"/>'),'<path class="fxGlow" fill="#b2fffc" d="M57 107L76 141L82 121L92 132L104 105Z"/>',leg('<path d="M68 106L40 114L20 140L48 128L73 116Z"/><path d="M68 112L49 142L73 128Z"/>'),leg('<path d="M51 99L35 129L61 113Z" fill="#adf7ff"/>'),leg(brace)][b];
 return `<svg class="fxActor fxFoe ${b===2||b===4?'float':''}" viewBox="0 0 160 156" aria-hidden="true"><ellipse cx="80" cy="142" rx="56" ry="7" fill="#06102d88"/>
 <g class="fxSway" stroke="#0c122b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="${paint}">${boss?'<g style="color:#ffcb43">'+fxGear(80,72,64)+'</g>':''}${base}${t===2&&b===2?'':mount}${limbs}${body}
 <path d="M51 67L69 59H100" stroke="#fff" opacity=".5" stroke-width="4"/>
 <path d="M44 79L58 69H100L112 80L100 99H55Z" fill="#121936"/>
 <path d="M53 78l19 6 -6 6H55ZM99 78L80 84L86 90H97Z" fill="${boss?'#ff5050':'#ffec93'}" stroke="none" class="fxEye"/>
 <path d="M66 106H86" stroke="#1e3450" stroke-width="4" stroke-dasharray="3 5"/></g></svg>`
}
function fxStick(stage,mod=0){
 const color=['#ffbf3f','#78eff3','#a59bff','#49f7c0','#ff995c','#ffde69'][stage];
 const cape=['#ff5742','#41d5ff','#c790ff'][mod];
 return `<svg class="fxActor fxHero" viewBox="0 0 160 156" aria-hidden="true">
 <ellipse cx="77" cy="142" rx="50" ry="7" fill="#06102d88"/>
 <g stroke="#0a142b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="${color}">
 ${stage>=4?'<g style="color:'+color+'">'+fxGear(74,75,62)+'</g>':''}
 ${stage>=3?'<path d="M64 101L26 113L39 91L5 92L30 73L5 38L58 65Z" fill="'+cape+'"/><path d="M46 81L13 68L7 16L26 36L34 10L48 54L58 72Z"/><path d="M17 44L36 69L26 66Z" fill="#fffbee" stroke="none"/>':''}
 <path stroke-width="12" fill="none" d="M71 96L51 117L35 136H45M71 95L92 110L102 136H113"/>
 ${stage>=1?'<path d="M49 112L62 123L50 141H25L29 130ZM88 111L105 105L111 128L122 133V141H97Z"/><path d="M28 136H50M99 136H119" stroke="#24496a" stroke-width="4"/>':''}
 <g class="fxBreath"><path d="M75 63L69 98M68 72L43 78L42 93" fill="none" stroke-width="13"/>
 ${stage>=2?'<path d="M53 71L67 64L88 75L81 99H58Z"/><path d="M58 79L69 86L80 78" fill="none"/><circle cx="69" cy="84" r="5" fill="white" stroke-width="2"/>':''}
 <path class="fxScarf" d="M71 69Q44 46 21 56L7 71Q23 66 29 80L42 67L67 78Z" fill="${cape}" stroke-width="3"/>
 <circle cx="78" cy="44" r="26" fill="#fffdf8"/>
 <path d="M89 73L97 64L68 63L55 67L67 78Z" fill="${cape}" stroke-width="3"/>
 <path d="M50 36Q53 8 76 8Q98 8 103 29L114 33V39H49Z"/>
 <path d="M61 25Q63 19 69 18" stroke="white" stroke-width="4" fill="none"/>
 ${stage>0?'<path d="M71 41H105L99 55H74Z" fill="#133452" stroke-width="4"/><path d="M82 47H96" stroke="'+color+'" stroke-width="3"/><circle cx="58" cy="45" r="9"/>':'<path d="M85 44v6M96 44v6" stroke-width="4"/>'}
 ${stage>1?'<path d="M58 43L36 22L61 30ZM75 30L74 10L86 5L91 29Z"/>':''}
 ${stage>4?'<path d="M70 28L48 3L77 17L89 2L94 21L108 9L100 31Z" fill="#fff4a5"/><circle cx="86" cy="25" r="6" fill="'+cape+'" stroke-width="3"/>':''}
 <g class="fxStrike"><path d="M78 81L99 99L118 82" fill="none" stroke-width="12"/>
 <path d="M112 55L131 113" stroke-width="9"/><path d="M112 55L131 113" stroke="#c3d7de" stroke-width="4"/>
 <path d="M91 57L130 41L140 64L101 78Z" fill="#30456a"/><path d="M128 39L140 35L151 62L139 68Z"/>
 ${stage>=1?'<path d="M100 60L122 51M104 68L126 59" stroke="'+color+'" stroke-width="4"/><path d="M99 83L115 74L127 94L108 107Z"/>':''}
 ${stage>=4?'<path class="fxGlow" d="M120 31L143 22L155 39L150 29L125 37M154 70L129 78" stroke="#fffebe" stroke-width="4" fill="none"/>':''}
 </g></g></g></svg>`
}
