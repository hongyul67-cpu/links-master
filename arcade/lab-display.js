'use strict';
// 선택이 바뀔 때만 그리는 수업 장치. 모형의 눈금과 실제 계산 결과를 구분한다.
function lineSketch(pick,plan){
 const points=[[93,147,327,147],[170,61,170,147],[210,49,210,158],[93,27,327,27]];
 const colors=['#50e3ff','#ffbf69'];
 const label=[[108,166],[147,110],[232,89],[308,17]];
 const segments=points.map(([x,y,u,v],n)=>{
  const slot=plan.a===n?0:plan.b===n?1:-1;
  const t=slot<0?n:pick[slot];
  const c=slot<0?'#bfd2e4':colors[slot];
  return `<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${[4,2,2,1.6][t]||2}" stroke-dasharray="${['','8 6','19 4 3 4',''][t]??'2 4'}"/>`+
  (slot<0?'':`<text x="${label[n][0]}" y="${label[n][1]}" fill="${c}" font-weight="bold" font-size="17">${slot?'B':'A'}</text>`)
 }).join('');
 return `<svg class="labSketch" viewBox="0 0 420 178" role="img" aria-label="정면도에서 A는 ${lineRoles[plan.a]}, B는 ${lineRoles[plan.b]}"><path d="M93 147V61H327V147" fill="#183953" stroke="#bfd2e4" stroke-width="4"/><path d="M250 61V147" stroke="#bfd2e4" stroke-width="2" stroke-dasharray="8 6"/><path d="M93 55V16M327 55V16" stroke="#bfd2e4"/><path fill="#bfd2e4" d="M93 27l12-4v8zM327 27l-12-4v8z"/><text x="210" y="19" fill="#c9dbee" font-size="14" text-anchor="middle">80</text>${segments}</svg><small>A는 하늘색, B는 주황색입니다. 선을 고르면 표시가 바뀝니다.</small>`
}
function machineDraw(s,pick,tier,plan){
 if(s.name==='선 복구 작업대')return lineSketch(pick,plan);
 const [i,j]=pick,ready=i>=0&&j>=0,cell=ready?s.cells[i*4+j]:null;
 const x=s.xs[Math.max(0,i)],y=s.ys[Math.max(0,j)],a=i<0?'?':x,b=j<0?'?':y;
 const blue='#56d9ff',mint='#72f2bb',amber='#ffbc62',pink='#ff8097',white='#e4f2ff',gray='#68819e',bg='#11283b';
 const line=(x,y,u,v,c=gray,w=2,d='')=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
 const rect=(x,y,w,h,c=bg,stroke=gray,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.7"/>`;
 const circle=(x,y,r,c,fill=bg,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
 const txt=(x,y,t,c=white,z=15,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${z}" font-weight="700" fill="${c}">${esc(t)}</text>`;
 const repeat=(n,fn)=>ramp(n).map(fn).join('');
 const f=Math.max(i,0),g=Math.max(j,0),u=(f+1)/4,v=(g+1)/4;
 
 let d='';
 switch(s.scene){
  case 'paper':{
   const w=[205,170,136,105][f],m=8+g*6;
   d=rect(58,18,302,140,'#12324c',blue)+rect(58+m,18+m,302-2*m,140-2*m,'none',gray,1);
   if(s.name.includes('도면')){
    d+=rect(210-w/2,88-w/5,w,w*.4,'#265273',mint,1)+circle(210,88,w*.105,mint)+line(66,88,355,88,gray,1,'10 4 3 4')+line(210,25,210,147,gray,1,'10 4 3 4')+txt(210,12,'1 : '+a,blue,12)
   }else if(s.name.includes('상세도')){
    const size=10+f*3+g*2;d+=circle(145,87,size,mint)+circle(265,87,size,mint)+line(86,87,329,87,blue,1,'8 4 2 4')+txt(204,44,a+' : 1',blue)
   }else{
    const gap=4+g*4,cw=(234-gap*2)/3;d+=repeat(3,n=>{const x=93+n*(cw+gap);return rect(x,53,cw,70,'#1b4658',mint)+repeat(f+2,l=>line(x+7,64+l*10,x+cw-8,64+l*10,l===0?amber:blue,l===0?4:2))})
   }break
  }
  case 'block':{
   const block=(a,b,n,c)=>repeat(n,z=>{
    const x=209+(a-b)*45,y=143-(a+b)*17-z*18;
    return `<path d="M${x} ${y}l-43 -16v-17l43 16z" fill="${c}" fill-opacity=".53" stroke="${c}"/><path d="M${x} ${y}l43 -16v-17l-43 16z" fill="#25415a" stroke="${c}"/><path d="M${x} ${y-17}l-43 -16 43 -16 43 16z" fill="${c}" stroke="#152a3d"/>`
   });
   d=block(1,1,3,gray)+block(0,1,y,amber)+block(1,0,1,gray)+block(0,0,x,blue)+txt(50,76,'뒤 B',amber)+txt(339,130,'앞 A',blue)+txt(201,167,'↑ 정면',white,13);break
  }
  case 'gauge':{
   const xl=118+f*11,xr=295-g*11;
   d=line(34,90,389,90,gray,1,'13 6 2 6')+rect(34,44,56,94,'#12293d',blue)+rect(330,44,56,94,'#12293d',amber)+rect(89,67,xl-89,46,'#2a637b',blue)+rect(xr,67,330-xr,46,'#815632',amber)+rect(xl,76,xr-xl,28,'#407e7f',mint)+line(xl,36,xl,124,blue,2)+line(xr,36,xr,124,amber,2)+line(xl,45,xr,45,white)+txt(xl,28,a,blue)+txt(xr,28,b,amber)+repeat(21,t=>line(90+t*12,149,90+t*12,t%5?155:162,gray));break
  }
  case 'gear':{
   const gear=(x,y,r,c,cw)=>`<g class="labCog ${cw?'rev':''}" style="transform-origin:${x}px ${y}px">${circle(x,y,r,c,'#18364d',4)}${circle(x,y,r+2,c,'none',10).replace('<circle','<circle stroke-dasharray="7 6"')}${repeat(6,i=>line(x,y,x+Math.cos(i*Math.PI/3)*r,y+Math.sin(i*Math.PI/3)*r,c,4))}${circle(x,y,12,c)}</g>`;
   const r=31+6*f,z=36+6*g;d=gear(203-r,86,r,blue)+gear(215+z,86,z,amber,true)+txt(70,91,a,blue)+txt(350,91,b,amber);break
  }
  case 'layers':{
   const n=s.name.includes('리벳')?x:y,sz=290/Math.max(1,n);
   if(s.name.includes('리벳'))d=rect(42,47,336,76,'#1a4359',gray)+line(40,85,380,85,blue,1,'8 6')+repeat(n,m=>circle(65+sz*(m+.5),85,10,amber))+txt(210,150,'간격 '+b+' mm',amber);
   else if(s.name.includes('단속')||s.name.includes('이음'))d=rect(36,43,348,84,'#1c344c',gray)+line(36,85,384,85,mint)+repeat(n,m=>rect(65+m*sz,75,(.38+u*.45)*sz,20,'#874f33',amber));
   else d=rect(64,138,292,10,'#193751',gray)+repeat(7,t=>rect(105+t*3,126-t*11,210-t*6,9,t<=g?amber:'#215670',t<=g?amber:blue,2))+rect(170+f*20,11,36,31,'#4b657f',white)+rect(180+f*20,42,16,13,amber,amber,0);
   break
  }
  case 'plot':{
   const ox=192,oy=93,px=90+f*74,py=143-g*36;
   d=repeat(11,n=>line(37+n*34,19,37+n*34,155,'#203b53',1))+line(28,oy,393,oy,gray)+line(ox,15,ox,159,gray)+txt(398,85,'X',gray)+txt(206,16,'Y',gray)+line(ox,oy,px,oy,blue,3)+line(px,oy,px,py,amber,3)+line(ox,oy,px,py,mint,2,'5 4')+circle(px,py,6,mint,mint)+txt(px,py-12,'('+a+', '+b+')',white);break
  }
  case 'wave':{
   const timing=s.name.includes('판독'),width=timing?y*5:80+f*42,left=timing?98:73;
   d=line(33,62,388,62,gray)+line(33,130,388,130,gray)+line(left,62,left,28,blue,3)+line(left,28,left+width,28,blue,3)+line(left+width,28,left+width,62,blue,3);
   if(timing)d+=repeat(Math.floor(69/x)+1,n=>line(33+n*x*5,17,33+n*x*5,143,amber,1.8,'5 5')+circle(33+n*x*5,130,4,amber));
   else if(s.name.includes('지연'))d+=line(left+y*19,130,left+y*19,94,amber,3)+line(left+y*19,94,left+width,94,amber,3)+line(left+width,94,left+width,130,amber,3);
   else d+=`<polyline fill="none" stroke="${amber}" stroke-width="3" points="${ramp(180).map(n=>(34+n*1.95)+','+(118-Math.sin(n*(.09+f*.04))*(12+g*5))).join(' ')}"/>`;
   d+=txt(210,162,timing?'파랑　입력 구간     /     주황　판독 시점':'입력 기록과 출력 모형',white,13);break
  }
  case 'logic':{
   d=txt(33,52,'A',blue)+txt(33,114,'B',blue)+line(52,47,110,47,blue)+line(52,109,110,109,blue)+line(110,47,110,66,blue)+line(110,109,110,90,blue)+line(110,66,132,66,blue)+line(110,90,132,90,blue)+rect(132,50,82,56,'#1b425c',blue,14)+txt(173,84,a,blue,16)+line(214,79,257,79,mint)+line(78,47,78,22,blue)+line(78,22,240,22,blue)+line(240,22,240,56,blue)+line(240,56,257,56,blue)+rect(257,41,82,54,'#553d30',amber,14)+txt(298,74,b,amber,16)+line(339,67,375,67,amber)+txt(387,73,'Y',white)+txt(209,151,'00   ·   01   ·   10   ·   11',mint,17);break
  }
  case 'circuit':{
   d=line(75,34,75,142,blue,3)+line(75,34,320,34,blue,3)+line(75,142,320,142,blue,3)+circle(75,88,20,blue)+txt(75,93,'±',white,21);
   const resistor=(x,t,c)=>line(x,34,x,142,c,3)+rect(x-32,61,64,54,'#203848',c)+txt(x,94,t,c,15);
   d+=resistor(211,s.name.includes('분기')?'12 Ω':'6 Ω',mint)+resistor(320,b+' Ω',amber);
   if(s.name.includes('분기'))d+=txt(76,126,a+' V',blue);
   else d+=rect(95,17,69,34,bg,blue)+txt(129,40,a+' Ω',blue);
   break
  }
  case 'wafer':case 'solar':{
   d=repeat(3,r=>repeat(5,c=>{const z=75+c*62,w=34+r*53;return s.scene==='solar'?rect(z-22,w-17,44,34,c<=f&&r<=g?'#286494':'#16334e',c<=f&&r<=g?blue:gray)+line(z,w-16,z,w+16,white,1)+line(z-22,w,z+22,w,white,1):circle(z,w,20,c<=f?mint:blue,'#192f4c')+repeat(3,h=>line(z-14,w-8+8*h,z+14,w-8+8*h,h<=g?mint:gray,2))+line(z,w-15,z,w+15,blue)}));break
  }
  case 'piston':{
   const x=118+u*135;d=rect(44,32,270,105,'#22425c',blue)+rect(50,39,x-50,91,'#18546c',blue,1)+rect(x,39,16,91,'#e5edfa',blue,1)+rect(x+15,80-v*10,376-x-15,10+v*20,'#735338',amber)+repeat(g+1,n=>line(64,54+n*18,x-22,54+n*18,mint,2,'6 3'))+line(44,151,314,151,gray)+repeat(10,n=>line(44+n*30,148,44+n*30,157,white,1));break
  }
  case 'time':{
   d=repeat(9,n=>line(50+n*40,22,50+n*40,149,'#274863',1))+rect(50,32,90+85*u,25,'#236a89',blue)+txt(68,50,'A',white)+rect(137,77,66+110*v,25,'#845a32',amber)+txt(152,95,'B',white)+rect(50,120,155+65*u+65*v,22,'#245c5e',mint)+txt(210,164,'작업 구간 비교',white,12);break
  }
  case 'memo':{
   return `<div class="labNotes"><div><small>01　${esc(s.labelX)}</small><strong>${esc(a)}</strong></div><div><small>02　${esc(s.labelY)}</small><strong>${esc(b)}</strong></div></div>`
  }
  default:d=rect(35,15,350,141,bg,gray)+repeat(4,t=>rect(50,25+t*32,154,23,t===i?'#21576e':'#1f364a',t===i?blue:gray)+txt(66,42+t*32,s.xs[t],t===i?mint:white,15,'start')+rect(218,25+t*32,154,23,t===j?'#724724':'#1f364a',t===j?amber:gray)+txt(234,42+t*32,s.ys[t],t===j?amber:white,15,'start'))
 }
 const meter=cell&&tier!=='h3'?s.a+' '+reading(cell.val[0]):tier==='h3'?'실전 · 계측 결과는 확정 뒤에 공개':'설정 후 첫 번째 결과를 미리 볼 수 있어요';
 return `<svg class="labSketch" viewBox="0 0 420 178" aria-hidden="true"><g opacity="${ready?1:.72}">${d}</g></svg><small>개념 모형 · ${esc(meter)}</small>`
}
