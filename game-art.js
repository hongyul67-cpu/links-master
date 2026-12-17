/* 과목별 작은 장면. 앞쪽은 실습 대상, 뒤쪽은 학생이 수행할 조작이다. */
(function(){
'use strict';
const specs={"smart-factory-master": [0, ["layers:stack", "sensor:pick", "ladder:ox", "cards:PLC"], "bottle:split"], "automation-practical-exam": [0, ["plate:dim", "views:solidPick", "bracket:dim"], "bracket:ruler"], "sequence-plc-master": [0, ["control:wire", "switch:lamp", "switch:turn", "ladder:PLC", "motor:wire", "plc:chip", "ladder:XG", "ladder:bolt", "plc:binary"], "ladder:lamp"], "digital-logic-master": [0, ["table:binary", "gate:wire", "kmap:loop", "binary:timer", "gate:probe"], "gate:binary"], "sequence-master": [0, ["switch:pick", "wave:timer", "ladder:fault", "ladder:play", "switch:hand"], "wave:order"], "semicon-maintenance-master": [0, ["wafer:flow", "chamber:fault", "machine:calc"], "wafer:time"], "semicon-practical-master": [0, ["elbow:dim", "cylinder:play", "cylinder:flow", "clipboard:ox", "flask:20"], "plate:probe"], "electronic-circuit-master": [0, ["diode:pick", "sine:scope", "diode:timer", "chip:split"], "sine:check"], "jeonja-gigye-master": [0, ["gear:pair", "motor:timer", "sensor:flow"], null], "pneumatic-master": [0, ["valve:pick", "valve:pipe"], null], "automation-plc-exam": [0, ["plc:duel", "plc:probe", "cards:draw"], null], "block-view-matching": [1, ["stack3:plan"], "block:stack"], "heat-treatment-master": [1, ["cool:hard", "grain:probe", "ingot:pair", "sparks:pick", "flame:exam"], "cool:timer"], "cnc-master": [1, ["code:G01", "lathe:calc", "code:stack"], "code:point"], "metal-materials-master": [1, ["sparks:probe", "grain:pick", "ingot:calc", "grain:pair"], "ingot:label"], "manual-assembly-master": [1, ["tools:pick", "screw:flow", "caliper:read", "symbol:pick"], "screw:stack"], "welding-master": [1, ["torch:adjust", "weld:angle", "weld:wire", "rod:E43"], "weld:edge"], "machining-master": [1, ["lathe:timer", "chipcut:probe", "wheel:WA", "lathe:pair"], "chipcut:pair"], "autocad-master": [1, ["keys:timer", "code:flow", "layers:eye", "cad:cursor"], "layers:print"], "basic-construction-master": [1, ["compass:point", "compass:flow", "compass:pick", "compass:timer", "compass:life", "compass:race"], null], "material-symbol-master": [1, ["ingot:stack", "ingot:SS", "plate:list", "ingot:timer", "ingot:life", "ingot:race"], null], "weld-symbol-master": [1, ["weld:swap", "weld:pick", "weld:dim", "weld:timer", "weld:life", "weld:race"], null], "three-view-trainer": [1, ["views:solid", "block:project", "views:angle"], null], "section-view-explorer": [1, ["section:pair", "section:probe", "section:pick"], null], "jeongaedo-master": [1, ["net:edge", "net:pick", "net:solid"], null], "teuksu-tusang-master": [1, ["iso:eye", "perspective:point"], null], "tusang-master": [1, ["iso:pick", "views:place", "block:front"], null], "danmyeon-master": [1, ["section:cut", "hatch:pick", "screw:cut"], null], "domyeon-master": [1, ["paper:A4", "ruler:scale", "paper:list", "lines:pick", "lines:fault", "lines:pair", "lines:blank", "tolerance:read", "caliper:dim", "tolerance:calc", "plate:check", "screw:box", "gear:probe", "gear:fault", "gear:exam"], null], "cad-3d-master": [1, ["cad:point", "keys:probe", "layers:place", "block:feature"], null], "machine-element-master": [1, ["gear:calc", "gear:pick", "screw:M8"], null], "3dprinter-master": [1, ["printer:pair"], null], "aircraft-airframe-master": [2, ["pipe:dim", "micro:read", "caliper:probe", "plane:pair"], "micro:pair"], "hvac-master": [2, ["fan:pair", "duct:split", "load:order"], "duct:flow"], "gongjo-master": [2, ["ladder:snow", "cycle:flow", "fan:pick", "duct:point", "compressor:ox"], "snow:signal"], "drone-master": [2, ["drone:chip", "chip:pin", "drone:camera", "drone:split", "drone:axis", "scale:law", "chip:shield", "drone:map", "drone:tools", "drone:sensor"], "drone:clipboard"], "gas-craftsman-master": [2, ["gas:split", "gauge:range", "gas:pair"], "gas:book"], "cheolgyoan-master": [2, ["law:ox", "law:race", "shield:ox", "shield:race", "track:ox", "track:race", "track:calc", "signal:ox", "signal:race", "train:bolt", "transit:time", "cards:rail"], null], "comhwal": [3, ["pc:flip", "pc:timer", "pc:ox", "pc:pair"], "sheet:sum"], "comhwal2": [3, ["sheet:flip", "sheet:timer", "sheet:ox", "sheet:pair"], "sheet:copy"], "ai-literacy-master": [3, ["bot:split", "bot:probe", "bot:ox"], "bot:check"], "ncs-master": [3, ["logic:swap", "logic:flow", "chat:ox", "cards:order", "matrix:split", "logic:plus", "logic:five", "chart:percent", "timer:distance", "dice:calc", "chart:probe", "chart:mean", "chart:plus", "chart:five", "book:word", "pencil:check", "chat:polite", "book:probe", "paper:pen", "book:plus", "book:five", "person:mirror", "matrix:eye", "target:SMART", "steps:target", "person:five", "supply:split", "matrix:timer", "ledger:money", "supply:flow", "supply:five", "team:pair", "team:flag", "chat:hand", "team:chat", "team:five", "folder:flow", "paper:5W", "sheet:fx", "lock:shield", "folder:five", "gear:idea", "chart:compare", "book:gear", "bulb:law", "gear:five", "org:split", "matrix:flag", "org:pair", "globe:work", "org:five", "scale:split", "heart:check", "team:bow", "scale:ox", "shield:five"], "supply:order"], "social-life-tools": [3, ["chat:check", "helmet:shield", "phone:probe", "bank:rate", "phone:warn", "paper:probe", "paper:flag", "steps:money", "helmet:stop", "money:up", "gauge:score"], null], "baby-coloring": [3, ["cards:pair", "animal:shadow"], null], "pinball-picker": [3, ["balls:draw"], null]};
const tones=[['#56e0c3','#1f948e','#18484e'],['#87c6ff','#417dd0','#1b3a60'],['#ffcb79','#e08548','#55373a'],['#c2acff','#885bdf','#392f5e']];
function scene(id,key){
 const row=specs[id];if(!row)return '';
 const code=key==='mission'?row[2]:row[1][Number(key.slice(1))-1];
 if(!code)return '';
 const [core,action]=code.split(':');
 const [hi,mid,fill]=tones[row[0]],ink='#0c1c32',snow='#eff8ff',slate='#90accb',gold='#ffc66b',hot='#ff8576',mint='#6ee8c4';
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const p=(d,c=snow,w=2,f='none')=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const shape=(d,c)=>p(d,'none',0,c);
 const r=(x,y,w,h,f,rx=3,s='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" rx="'+rx+'" stroke="'+s+'"/>';
 const dot=(x,y,r,f,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const txt=(x,y,t,c=snow,h=12)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+h+'" text-anchor="middle" font-family="Arial,Malgun Gothic,sans-serif" font-weight="bold">'+t+'</text>';
 const move=(x,y,s,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>';
 const cut=(x,y,s)=>move(x,y,shape('M0 0l18-9 18 9-18 9Z',snow)+shape('M0 0l18 9v19L0 19Z',hi)+shape('M18 9l18-9v19l-18 9Z',mid),s);
 const block=cut(6,25,.88)+cut(23,34,.88)+cut(40,25,.88)+cut(23,16,.88);
 const grid=(w,h,cols,rows)=>many(cols+1,i=>p('M'+i*w/cols+' 0v'+h,slate,1))+many(rows+1,i=>p('M0 '+i*h/rows+'h'+w,slate,1));
 const page=r(9,4,53,50,snow,4)+r(9,4,53,10,hi,3)+many(3,i=>r(16,21+i*10,36-i*4,3,i?slate:mid,1));
 const chip=r(12,8,56,44,fill,6,hi)+many(6,i=>r(16+i*8,4,4,7,gold,1)+r(16+i*8,49,4,7,gold,1))+r(21,16,38,28,ink,3)+dot(27,22,2,hi);
 const board=r(4,5,72,48,fill,5,mid)+many(3,i=>dot(11+i*7,11,1.6,[hot,gold,mint][i]));
 const face=(x,y,rad,color=hi)=>dot(x,y,rad,color,ink,2)+dot(x,y,rad*.61,fill)+dot(x,y,rad*.24,snow)+many(10,i=>'<g transform="rotate('+36*i+' '+x+' '+y+')">'+r(x-3,y-rad-3,6,7,color,1)+'</g>');
 const person=(x,y,c)=>dot(x,y,7,c)+r(x-10,y+9,20,16,c,7);
 const avatar=person(27,18,hi)+person(54,18,snow);
 const hatch=many(6,i=>p('M'+(6+i*9)+' 44l16-29',mid,1.5));
 const lines=p('M5 10H75',hi,3)+'<path d="M5 24H75" stroke="'+snow+'" stroke-width="2" stroke-dasharray="7 4"/><path d="M5 39H75" stroke="'+gold+'" stroke-width="1.5" stroke-dasharray="14 4 2 4"/>'+p('M5 51H75',slate,1);
 const shaft=r(2,21,74,17,snow,2)+r(2,33,74,5,slate,1)+r(16,14,11,30,mid,1)+r(50,14,11,30,hi,1)+p('M5 45v8m70-8v8M6 50h68',gold,1.5);
 const ruler=r(3,16,73,25,hi,3)+many(15,i=>p('M'+(5+i*4.9)+' 17v'+(i%5===0?14:7),ink,1.3));
 const dial=dot(39,30,24,fill,hi,3)+many(11,i=>'<g transform="rotate('+(i*25-125)+' 39 30)">'+p('M39 11v5',snow,1.4)+'</g>')+p('M39 30l12-9',gold,3)+dot(39,30,4,gold)+r(29,40,20,3,hi);
 const hand=p('M35 52L62 10',gold,6)+shape('M32 56l1-10 6 4Z',snow);
 const wire=p('M4 7v45M73 7v45M4 18h18m10 0h12M4 40h18m10 0h12V18m0 11h6m16 0h7M22 10v16m10-16v16M22 32v16m10-16v16',hi)+dot(58,29,8,ink,gold,2);
 const weld=p('M6 48h67M35 8v40',slate,8)+shape('M39 30v14h15Z',gold)+p('M57 25l10-9M50 19l4-11M63 34l11-2',gold,2.4);
 const gas=many(3,i=>move(6+i*24,0,r(6,3,7,9,snow,1)+r(0,11,19,42,[slate,hi,mid][i],7)+r(0,29,19,12,ink,0)+r(2,52,15,3,slate)+p('M7 5h6',gold,3)));
 const duct=p('M9 43V16h58v25',slate,14)+p('M9 43V16h58v25',snow,7)+p('M8 51V29m-4 4 4-4 4 4M23 16h31m-5-4 5 4-5 4M67 28v23m-4-5 4 5 4-5',mid,2.5);
 const control=r(6,4,66,50,slate,4)+r(10,8,58,42,ink,3)+many(4,i=>r(13+i*14,11,11,35,i?mid:hi,1)+many(4,k=>dot(18+i*14,16+k*7,2,k%2?ink:snow)));
 const flask=p('M29 6h22M34 6v16L19 46q-3 6 4 6h34q6 0 3-6L46 22V6',snow,2.6)+shape('M23 47l10-16h14l10 16Z',hi)+dot(40,26,3,gold);
 const fan=dot(39,29,25,fill,hi,2)+many(5,i=>'<g transform="rotate('+i*72+' 39 29)">'+shape('M38 28Q22 11 40 8q14 0 0 21Z',hi)+'</g>')+dot(39,29,5,ink,snow);
 const palette={
 elbow:p('M9 51V20h25V9h33',slate,7)+p('M8 43V20h26V9h32',snow,2)+r(2,41,14,7,mid,2)+r(58,2,8,15,mid,2)+p('M19 28v19m-3-3 3 3 3-3M43 22h24m-3 3 3-3-3-3',gold),
 stack3:cut(10,24,.91)+cut(28,33,.91)+cut(44,25,.91)+cut(28,15,.91)+dot(44,15,4,gold)+dot(26,24,4,hot)+dot(60,25,4,mint),
 load:r(7,10,53,40,fill,2,snow)+p('M18 50V30h17v20M7 17h53M43 32h10',hi,2)+dot(63,12,8,gold)+p('M3 24h13m-4-4 4 4-4 4M74 38H55m4-4-4 4 4 4',hot),
 clipboard:page,flask,
 layers:many(4,i=>move(0,30-i*8,shape('M6 13 39 0l33 13-33 13Z',[mid,slate,hi,snow][i])+p('M6 13l33 13 33-13',ink,1.6))),
 sensor:r(3,17,28,25,slate,4)+r(21,20,12,19,hi)+p('M37 25l25-12m-25 22 25 12M38 30h22',gold)+r(61,9,13,41,snow,3)+dot(12,29,3,ink),
 ladder:wire,control,plc:control,chip,
 switch:p('M2 30h17m39 0h18M22 28 51 10',hi,3)+dot(20,30,4,snow)+dot(56,30,4,gold)+p('M38 46h20m-4-4 4 4-4 4',gold),
 motor:r(14,12,47,34,mid,6)+r(61,23,15,10,slate)+r(17,47,40,5,snow)+many(6,i=>r(20+i*6,15,3,27,hi,1))+r(5,18,12,22,snow),
 gate:p('M2 14h15M2 42h15m40-14h20',hi,3)+p('M16 7h18a21 21 0 0 1 0 42H16Z',hi,2,fill)+dot(60,28,4,gold),
 wave:board+p('M10 36h9V20h14v16h16V20h13v16h10',hi,3),
 sine:board+p('M9 31C22-11 28 73 41 31S61 73 72 31',hi,3)+p('M9 31h63',slate,1),
 diode:p('M4 29h74M49 10v38',hi,3)+shape('M24 11v36l25-18Z',snow)+p('M40 12l9-9m3 10 9-9',gold),
 binary:board+txt(40,30,'0110',hi,16)+txt(40,45,'1011',snow,12),
 table:r(9,5,60,48,fill)+move(9,5,grid(60,48,3,3))+txt(38,18,'A   B   Y',hi,11)+txt(39,34,'0   1   ?',snow,11)+txt(39,49,'1   0   ?',snow,11),
 kmap:move(12,5,grid(56,48,4,4))+r(26,17,28,24,'none',8,gold)+txt(40,33,'1  1',hi),
 wafer:dot(37,29,25,mid,hi,2)+many(5,i=>{const a=[13,21,24,21,13][i],t=i*9+11;return p('M'+(37-a)+' '+t+'h'+a*2+'M'+(t+8)+' '+(29-a)+'v'+a*2,snow,1.3)})+p('M30 53h14',gold,3),
 chamber:r(4,15,47,32,slate,6)+r(12,21,31,19,ink)+p('M13 10h28m-13 2v5M50 31h19v18',hi,5)+dot(28,30,7,mid)+p('M66 12V4m-5 4 5-4 5 4',gold),
 machine:control,cylinder:r(5,15,43,28,mid)+r(10,19,33,20,fill)+r(24,18,6,22,hi)+r(30,26,45,6,snow,0)+p('M11 43v9m30-9v9',gold),
 valve:r(5,14,66,31,fill,1,hi)+p('M38 14v31M13 37l17-16m-9 0h9v9M46 21l16 16m-8 0h8v-8M20 14V7m0 38v7',snow),
 plate:r(6,12,65,37,slate,5)+r(6,8,65,37,snow,5)+many(4,i=>dot(16+45*(i%2),17+19*(i>>1),5,mid))+dot(38,26,11,ink,hi,2),
 bracket:shape('M7 51V7h22v24h43v20Z',slate)+shape('M7 45V4h17v25h43v16Z',snow)+dot(15,13,5,mid)+dot(55,37,5,mid)+p('M33 7h33M33 3v8m33-8v8',gold),
 block,views:move(3,5,r(0,0,28,22,fill,1,hi)+r(37,0,29,22,fill,1,hi)+r(0,28,28,21,fill,1,hi)+p('M0 10h14V0M51 0v22M14 28v21M0 38h28',snow)),
 section:shape('M4 47V12h27v22h17V12h27v35Z',hi)+hatch+p('M4 12h27v22h17V12h27',snow),
 net:many(4,i=>r(i*17+5,20,16,16,i===1?gold:mid,1,snow))+r(22,3,16,16,hi,1,snow)+r(22,37,16,16,hi,1,snow),
 iso:cut(15,9,1.3)+p('M39 43v13M39 43 5 26M39 43l34-17',gold),
 perspective:p('M2 7 68 30 2 53ZM29 17v26M46 23v14',hi)+dot(68,30,4,gold),
 hatch:r(4,14,68,31,hi,0)+hatch,lines,
 paper:page,ruler,shaft,
 caliper:ruler+p('M8 10v40l10-8M42 10v40l-9-8',snow,4)+r(30,18,25,17,mid,1)+many(6,i=>r(32+i*4,25,1.5,9,snow)),
 micro:p('M31 11Q6 11 9 33Q9 51 29 51H43Q56 51 56 31',hi,8)+r(15,14,9,13,snow)+r(32,14,46,13,slate)+r(48,9,22,22,snow,2)+many(5,i=>r(50+i*4,10,1.5,10,mid,1)),
 tolerance:shaft+txt(39,12,'±',gold,15),symbol:r(5,12,70,33,fill,2,hi)+p('M10 30h15m-8-9v17M30 12v33m24-33v33',snow)+dot(17,29,6,'none',snow)+txt(42,32,'Ø',gold)+txt(63,32,'A'),
 gear:face(25,33,17)+face(57,17,12,gold),tools:p('M12 47 49 11m-8 0 8 9',hi,8)+p('M23 11l34 34m-6-2 7 7',gold,6)+dot(12,47,4,ink)+p('M48 10l7-6m-6 14 10-3',hi,4),
 screw:r(5,10,18,38,slate)+r(22,20,49,18,snow,1)+many(7,i=>p('M'+(28+i*6)+' 20l-4 18',mid,2)),
 cut:shaft,lathe:r(5,8,17,43,slate)+r(22,18,51,21,hi)+shape('M39 36l-9 17h24Z',gold)+p('M40 35q7-12 13-2t12-3',snow,2),
 chipcut:p('M10 44q-9-28 9-25t8 18q-9 5-4-15t17-7q16 5 4 20-9 4-5-10t18-10q12 7 6 26',hi,5)+shape('M44 54l7-16 24 12Z',gold),
 wheel:dot(36,29,24,slate,snow,2)+dot(36,29,11,ink,hi,3)+many(12,i=>dot(36+Math.cos(i*.524)*18,29+Math.sin(i*.524)*18,2,mid)),
 code:board+txt(39,29,'G01 X…',hi,13)+txt(40,45,'Z… F…',snow,12),
 cad:board+p('M16 41h49M21 48V16M28 37l8-14h20v14Z',hi)+dot(56,23,3,gold),
 compass:dot(36,32,21,'none',hi,2)+p('M36 6 18 49M36 6l18 43M24 29h24',snow,3)+dot(36,7,5,gold),
 flame:shape('M36 3Q36 17 51 20L56 13Q74 49 41 55Q7 51 20 20L25 26Z',hot)+shape('M36 22Q30 37 45 31Q60 46 39 51Q20 48 36 22Z',gold),
 cool:p('M8 38q7-6 14 0t14 0 14 0 14 0v14H8Z',hi,1,mid)+r(27,7,19,35,hot)+p('M15 27q-7-5 0-10M55 31q7-5 0-10',snow),
 grain:r(6,5,64,49,mid,4)+p('M8 24l19-8 9 13-11 14L7 38m28-10 13-9 15 8-3 17-22 5-13-6M28 16l4-10m16 13 6-13m8 21 8-5M38 49v4m22-9 10 6',snow,2),
 ingot:shape('M8 28 30 11h37l8 16-22 20H12Z',slate)+shape('M10 27l19-16h38L48 27Z',snow)+shape('M48 27l19-16 8 16-22 20Z',mid)+txt(30,41,'KS',ink,12),
 sparks:dot(19,27,16,slate,snow)+dot(19,27,6,ink)+many(11,i=>p('M32 34l'+(24+i%4*6)+' '+(i*4-24),i%2?gold:hot,1.4)),
 torch:shape('M4 14l31 10v11L4 43Z',slate)+shape('M35 23Q55 17 75 30Q55 44 35 35Z',hi)+shape('M35 27l24 3-24 3Z',snow),weld,rod:p('M9 47 61 6M16 54 68 13',slate,6)+p('M9 47l9-7m-2 14 9-7',gold,5),
 printer:p('M9 52V6h60v46M4 52h71',slate,4)+r(26,7,26,11,mid)+shape('M31 18h16l-8 9Z',gold)+many(4,i=>r(20+i*3,45-i*5,38-i*6,4,hi,1)),
 pipe:duct,duct,fan,
 plane:shape('M40 2l5 17 30 16v5l-30-8-1 13 9 7v3l-13-3-13 3v-3l9-7-1-13-30 8v-5l30-16Z',snow)+pathColor(),
 cycle:p('M10 29V10h58v19',hot,5)+p('M68 29v19H10V29',hi,5)+dot(10,29,8,snow)+dot(68,29,8,mid)+p('M37 5l6 5-6 5M42 43l-6 5 6 5',snow),
 compressor:r(14,12,35,41,mid,12)+r(9,49,46,5,slate)+p('M25 12V6h35v11',snow,4)+dot(59,30,13,ink,hi,2)+p('M59 30l4-8',gold,2.5),
 drone:p('M16 12l48 34M16 46l48-34',slate,5)+many(4,i=>dot(16+48*(i%2),12+34*(i>>1),10,fill,hi,2)+p('M'+(9+48*(i%2))+' '+(12+34*(i>>1))+'h14',snow,2))+r(29,21,22,16,mid)+dot(40,29,5,ink,snow),
 snow:many(6,i=>'<g transform="rotate('+60*i+' 40 29)">'+p('M40 29V4M32 9l8 8 8-8',hi,3)+'</g>'),
 gas,gauge:dial,
 bottle:r(4,42,73,13,slate,6)+many(6,i=>dot(11+i*12,48,4,ink))+r(12,14,19,27,fill,5,hi)+r(17,8,10,7,hi,2)+p('M17 22v12',snow)+r(42,18,25,23,gold,2)+r(51,18,7,9,snow,1),
 track:many(6,i=>p('M'+(28-i*4)+' '+(8+i*8)+'h'+(24+i*8),slate,4))+p('M32 2 19 55M48 2 61 55',hi,4),
 train:r(15,3,50,45,hi,9)+r(20,13,40,16,ink)+p('M40 13v16M29 8h22M25 49l-8 6m38-6 8 6',slate,3)+dot(26,38,4,snow)+dot(54,38,4,snow),
 signal:r(28,2,24,49,slate,9)+many(3,i=>dot(40,i*15+11,6,[hot,gold,mint][i])),
 transit:p('M7 12h18l24 28h25',hi,5)+p('M14 52l23-26h21L71 6',gold,5)+dot(37,26,6,snow,ink,2)+dot(58,26,4,snow)+dot(25,12,4,snow),
 cards:move(0,5,r(4,9,31,37,mid,5,snow)+txt(19,33,'?',snow,20)+r(35,1,32,41,snow,5)+r(41,8,19,12,hi)+p('M42 26h17m-17 6h10',mid)),
 sheet:r(5,6,69,47,snow)+r(5,6,69,10,mint)+move(6,16,grid(67,36,3,3))+r(29,29,20,10,mid,0)+p('M8 11h13',ink),
 pc:r(7,4,65,40,slate)+r(11,8,57,31,ink)+r(33,44,12,7,slate)+r(22,51,35,4,snow)+move(17,13,grid(45,21,3,3))+r(18,14,43,5,hi),
 keys:many(3,i=>r(6+i*23,16,20,24,slate)+r(6+i*23,12,20,23,snow)+txt(16+i*23,28,['L','C','M'][i],ink,13)),
 bot:r(12,13,56,36,hi,11)+r(18,20,44,21,ink,8)+dot(31,30,4,snow)+dot(49,30,4,snow)+p('M40 12V6M6 25v11m68-11v11',slate,4)+dot(40,5,4,gold),
 logic:p('M18 16h23v25h19',hi,3)+dot(16,16,12,mid)+dot(61,41,12,snow)+txt(16,20,'P')+txt(61,45,'Q',ink),
 chat:r(3,6,51,28,hi,9)+shape('M12 30v12l12-12Z',hi)+r(32,26,44,23,snow,7)+shape('M64 45v10L54 45Z',snow)+txt(27,21,'•••',ink,14)+txt(54,39,'•••',ink,12),
 matrix:many(4,i=>r(10+31*(i%2),4+26*(i>>1),28,23,[hi,mid,gold,slate][i])),
 chart:many(5,i=>r(7+13*i,51-[14,30,20,44,37][i],9,[14,30,20,44,37][i],i===3?gold:hi,2))+p('M4 53h70',slate),
 timer:dial,dice:r(8,5,41,42,snow,6)+r(36,18,36,36,mid,6)+many(4,i=>dot(44+19*(i%2),27+18*(i>>1),3,snow))+dot(54,36,3,snow)+dot(18,14,4,mid)+dot(28,24,4,mid),
 book:shape('M5 7q17-4 34 5Q57 3 74 7v41q-17-4-35 5Q23 44 5 48Z',snow)+p('M39 13v37M12 19l20 3m-20 6 20 3M47 22l20-3m-20 12 20-3',mid,2),
 pencil:page+hand,person:person(37,12,hi)+p('M22 50h33',slate),
 target:dot(35,29,25,snow)+dot(35,29,19,mid)+dot(35,29,13,snow)+dot(35,29,7,mid)+p('M35 29 68 5M60 4l-3 9 10-1',gold,4),
 steps:many(4,i=>r(6+i*17,40-i*11,16,14+i*11,i===3?gold:hi)),
 supply:cut(4,30,.68)+cut(29,30,.68)+cut(16,9,.68)+cut(53,30,.68),
 ledger:page+txt(49,42,'₩',ink,19),team:avatar+person(40,26,gold),
 folder:shape('M7 9h25l7 7h33v34H7Z',mid)+r(15,20,51,24,snow)+shape('M4 26h72l-7 26H9Z',hi),
 lock:r(15,22,48,32,hi,5)+p('M26 22V15a13 12 0 0 1 26 0v7',snow,5)+dot(39,35,5,ink)+r(37,34,4,11,ink),
 bulb:dot(39,24,17,gold)+r(30,39,18,8,snow)+r(34,48,10,5,slate)+p('M9 24h6m49 0h6M14 6l5 5m40 0 5-5M35 33l-2-10 6 5 6-5-2 10',mid,3),
 org:p('M39 16v19M10 39V27h58v12',slate,3)+r(25,3,28,15,hi)+many(3,i=>r(2+28*i,36,19,17,i===1?gold:mid)),
 globe:dot(38,29,24,fill,hi,2)+p('M15 29h46M38 5q-24 24 0 48 24-24 0-48ZM19 16q18 6 38 0m-38 26q18-6 38 0',hi),
 scale:p('M39 5v46M16 13h46M25 53h28M16 14 6 35h20ZM62 14 52 35h20Z',hi,2.6)+dot(39,13,5,gold),
 law:page+shape('M24 16h22v23H24Z',mid)+txt(35,34,'§',snow,19),
 shield:p('M39 3l24 8v16q0 17-24 27Q15 44 15 27V11Z',hi,2,mid)+p('M28 27l8 8 14-17',snow,4),
 heart:shape('M39 53 13 28Q-1 1 25 5q8 1 14 10Q49 0 63 7t2 24Z',hot),
 helmet:shape('M10 42C8 3 67 3 67 42Z',gold)+r(4,40,70,8,gold)+r(34,8,10,26,snow),
 phone:r(20,2,35,54,snow,6)+r(24,7,27,41,ink)+r(29,16,33,14,hi)+r(16,32,31,11,slate)+p('M33 22h23M21 38h19',ink),
 bank:shape('M4 19 39 3l35 16Z',hi)+many(4,i=>r(13+i*15,21,8,25,snow,1))+r(6,46,67,6,slate),
 money:many(4,i=>r(8+i*6,8+i*6,51,24,i===3?mint:mid,3,ink))+txt(51,44,'₩',ink,17),
 animal:shape('M20 15 14 2l18 8h14L64 2l-5 18q19 34-20 34Q3 54 20 15Z',gold)+dot(29,29,3,ink)+dot(48,29,3,ink)+txt(39,41,'ω',ink),
 balls:many(12,i=>dot(15+(i%4)*15+((i>>2)%2)*7,14+16*(i>>2),3,slate))+dot(38,21,7,gold)+dot(17,37,6,hi)+dot(60,49,6,hot)
 };
 function pathColor(){return p('M39 10v20',mid,3)}
 const marks={stack:'layers',view:'views',wire:'ladder',lamp:'bulb',chip:'chip',binary:'binary',timer:'timer',time:'timer',scope:'sine',pipe:'pipe',duel:'team',angle:'weld',solid:'block',project:'views',box:'supply',snow:'snow',tools:'tools',sensor:'sensor',law:'law',shield:'shield',map:'globe',range:'chart',rail:'train',pen:'pencil',target:'target',money:'money',chat:'chat',gear:'gear',shadow:'animal',ruler:'ruler',signal:'wave',book:'book',clipboard:'paper',idea:'bulb',work:'folder',print:'printer',place:'matrix',flip:'cards',pair:'cards',axis:'compass',compare:'chart',score:'chart',life:'heart',list:'paper',front:'views',flow:'steps',loop:'kmap',draw:'balls'};
 const glyph={ox:'O X',pick:'?',dim:'↔',turn:'↺',bolt:'ϟ',fault:'!',play:'▶',hand:'↶',calc:'±',split:'↗ ↘',hard:'HV',exam:'?',read:'0.1',adjust:'±',eye:'◎',cursor:'↖',point:'⊕',race:'10',swap:'⇄',edge:'⌞',cut:'A–A',scale:'1 : 2',blank:'…',check:'✓',feature:'3D',pin:'I/O',order:'1 2 3',plus:'＋',five:'①…⑤',percent:'%',distance:'km',mean:'x̄',word:'가 나',polite:'…요',mirror:'?',flag:'⚑',fx:'fx',bow:'✓',rate:'%',warn:'!',stop:'Ⅱ',up:'↗',label:'ID',sum:'Σ',copy:'A1',probe:'?',camera:'◎'};
 let badge;
 if(action==='race'){
  badge=shape('M4 2h33v34H4Z',snow)+many(4,i=>many(4,j=>(i+j)%2?'':r(4+8.25*i,2+8.5*j,8.25,8.5,ink,0)))+r(8,9,26,21,gold,4)+txt(21,25,'10',ink,15);
 }else if(action==='flip'){
  badge=r(7,8,27,31,snow,4)+r(11,13,18,4,hi,1)+p('M12 22h16m-16 5h10',mid)+p('M0 18q5-21 32-13l-6-4m7 4-5 4',gold,2);
 }else if(action==='exam'){
  badge=r(7,2,28,36,snow,3)+r(14,0,13,5,hi,2)+many(3,i=>dot(13,i*8+12,2,mid)+r(18,i*8+11,12,2,mid,1));
 }else if(action==='plan'){
  badge=many(5,i=>move([0,14,28,14,14][i],[14,14,14,0,28][i],r(0,0,12,12,ink,1,hi)+r(2,2,4,4,[gold,hot,hi,mint,gold][i],1)+r(6,6,4,4,snow,1)));
 }else if(action==='solidPick'){
  badge=cut(2,3,1)+dot(30,30,9,gold,ink)+txt(30,34,'?',ink);
 }else if(action==='front'){
  badge=shape('M3 34V16h12V4h12v12h11v18Z',hi)+p('M15 16h12m-12 0v18m12-18v18',ink);
 }else if(action==='probe'||action==='eye'){
  badge=dot(17,16,12,fill,snow,3)+p('M26 25l10 10',gold,6)+txt(17,21,action==='probe'?'?':'·',hi,14);
 }else if(action==='dim'||action==='read'){
  badge=p('M0 11V29M40 11V29M2 20h36m-31-4-5 4 5 4m26-8 5 4-5 4',hi,2)+txt(20,10,action==='dim'?'mm':'0.1',snow,11);
 }else if(action==='timer'||action==='time'||action==='race'){
  badge=dot(19,21,15,fill,hi,3)+p('M15 2h8M19 2v4M19 12v9l7 4',snow,2.5);
 }else if(marks[action])badge=move(-4,2,palette[marks[action]],.59);
 else{
  const t=glyph[action]||action;
  badge=r(0,3,41,34,fill,8,mid)+txt(20,26,t,action==='fault'||action==='warn'?hot:gold,t.length>3?11:t.length>1?15:22);
 }
 if(!palette[core])throw new Error('Unknown preview: '+core);
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 160 68" class="lesson-picture" data-scene="'+code+'" stroke-linejoin="round" stroke-linecap="round">'+
 r(0,0,160,68,ink,10)+'<g opacity=".12">'+move(0,0,grid(160,68,12,5))+'</g>'+
 shape('M117 0h43v68H91Z',fill)+move(6,5,palette[core])+p('M86 34h12l-4-4m4 4-4 4',slate,1.8)+move(108,15,badge)+'</svg>';
}
window.lessonPicture=scene;
})();