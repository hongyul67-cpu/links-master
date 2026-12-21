'use strict';
// 선생님이 고른 단원과 장 번호만 공유한다. 페이지 주소는 공개 수업 목차에서 다시 구한다.
window.TodayLinks=(()=>{
 function scopeOf(k,u,i){
 if(k==='basic-skills'&&u<3)return ['basic-kor','basic-eng','basic-math'][u];
 if(k==='career-ncs'){
  const groups=['comm comm relation relation','math math problem problem','resource resource info info tech tech','self self org org ethic ethic','math math math math problem','info','comm math resource problem math math','self self self self self self','org org comm comm comm'];
  const a=groups[u]?.split(' ')[i];if(a)return 'ncs-'+a
 }
 return k
}

 function sceneId(url){
  let n=17;
  for(const c of url)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
  return 's'+n.toString(36)
 }
 const types=[['s','수업 설명'],['w','활동지'],['g','게임']];
 const pass=/^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]{1,256})\/exec\/?$/;
 const code=addr=>!addr?'':addr.match(pass)?.[1]||null;
 const webapp=id=>id?'https://script.google.com/macros/s/'+id+'/exec':'';
 const stamp=unit=>sceneId(unit[2].map(item=>item[1]).join('|'));
 const collection=(addr,cls)=>{
  const id=code(addr.trim());
  if(id===null)throw Error('구글 앱스 스크립트의 /exec로 끝나는 웹 앱 주소를 확인하세요. 시트 주소나 수업 코드는 넣지 않습니다.');
  if(cls&&!/^(?:[1-9]|10)$/.test(cls))throw Error('반을 확인하세요.');
  return {id,cls:id?cls:''}
 };
 function destinations(k,u,rows,i,opts){
  const row=rows[i];
  const paths={s:row[1],w:row[2],g:'/links-master/arcade/#solo/'+scopeOf(k,u,i)+'/field/'+sceneId(row[1])};
  return Object.fromEntries(types.map(([type])=>{
   const path=paths[type];
   if(!/^\/[a-z0-9-]+\//i.test(path))throw Error('수업 경로를 확인하세요.');
   const url=new URL(path,location.origin);
   if(url.origin!==location.origin)throw Error('수업 경로를 확인하세요.');
   for(const name of ['rc','fixcls','sec','task','name'])url.searchParams.delete(name);
   if(opts.id){
    url.searchParams.set('rc',webapp(opts.id));
    if(type==='g'){
     url.searchParams.set('task',url.hash.slice(1));
     url.searchParams.set('play','choose')
    }
    if(opts.cls)url.searchParams.set('fixcls',opts.cls)
   }
   return [type,url.href]
  }))
 }
 function bundle(k,u,unit,indices,flags,opts,direct=true){
  const n=unit[2].length;
  if(!flags.length||!/^s?w?g?$/.test(flags))throw Error('전달할 자료를 한 종류 이상 선택하세요.');
  if(!indices.length)throw Error('전달할 장면을 하나 이상 선택하세요.');
  if(indices.some((i,j)=>i<=indices[j-1]||i<0||i>=n||!Number.isInteger(i)))throw Error('선택한 장면을 확인하세요.');
  if(direct&&indices.length===1&&flags.length===1)return destinations(k,u,unit[2],indices[0],opts)[flags];
  const mask=indices.length===n?'all':indices.reduce((bits,i)=>bits|1n<<BigInt(i),0n).toString(16);
  const path=['u1',k,stamp(unit),mask,flags,opts.id||'',opts.cls||''].join('/').replace(/\/+$/,'');
  return new URL('/links-master/today.html#'+path,location.origin).href
 }
 function parse(hash){
  const pieces=hash.slice(1).split('/'),[v,k,stamp,mask,flags,id='',cls='']=pieces;
  if(pieces.length<5||pieces.length>7||v!=='u1'||!/^([a-z0-9-]{1,48})$/.test(k)||!/^s[a-z0-9]{1,7}$/.test(stamp)||!/^(all|[a-f0-9]{1,48})$/.test(mask)||!flags||!/^s?w?g?$/.test(flags)||!/^[-_a-zA-Z0-9]{0,256}$/.test(id)||cls&&!id)throw Error('올바른 수업 링크가 아닙니다.');
  return {k,stamp,mask,flags,opts:collection(webapp(id),cls)}
 }
 function restore(d,config){
  const u=d.units.findIndex(t=>stamp(t)===config.stamp);
  if(d.id!==config.k||u<0)throw Error('단원 구성이 바뀌었습니다. 선생님에게 새 링크를 받아 주세요.');
  const unit=d.units[u],rows=unit[2],bits=config.mask==='all'?(1n<<BigInt(rows.length))-1n:BigInt('0x'+config.mask);
  if(!bits||bits>>BigInt(rows.length))throw Error('선택한 장면 번호를 확인하세요.');
  return {u,unit,selected:rows.flatMap((row,i)=>bits&(1n<<BigInt(i))?[{i,row,links:destinations(d.id,u,rows,i,config.opts)}]:[])}
 }
 return {types,scopeOf,sceneId,collection,destinations,bundle,parse,restore}
})();
