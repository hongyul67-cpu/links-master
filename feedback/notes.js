'use strict';
const NoteLink=(()=>{
 const allowed=k=>typeof k==='string'&&(k==='general'||Object.hasOwn(ClassCoach.subjects,k));
 const route=(k,path)=>allowed(k)&&(path===''||k!=='general'&&typeof path==='string'&&
  new RegExp('^#solo/'+k+'/(?:field(?:/[st][a-z0-9]{1,12}/select)?|main/[st][a-z0-9]{1,12}/h[123])$').test(path));
 function validate(packet){
  if(!Array.isArray(packet)||packet.length!==4)return false;
  const [k,note,action,path]=packet;
  return route(k,path)&&[note,action].every(s=>typeof s==='string'&&s.trim()&&s.length<=190&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/.test(s))
 }
 function encode(packet){
  if(!validate(packet))throw Error('과목과 문구, 연습 주소를 확인하세요.');
  const bytes=new TextEncoder().encode(JSON.stringify(packet));
  const hash=btoa(String.fromCharCode(...bytes)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
  return new URL('./#n1.'+hash,location.href).href
 }
 function read(hash){
  try{
   if(!/^#n1\.[a-zA-Z0-9_-]{10,2200}$/.test(hash))return null;
   const bytes=Uint8Array.from(atob(hash.slice(4).replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt(0));
   const packet=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
   return validate(packet)?packet:null
  }catch{return null}
 }
 async function copy(text,fallback){
  fallback.hidden=true;fallback.value='';
  try{await navigator.clipboard.writeText(text);return true}
  catch{fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();return false}
 }
 return Object.freeze({route,encode,read,copy})
})();
