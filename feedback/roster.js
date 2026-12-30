'use strict';
// 시트의 표만 읽는다. 첨부 파일, 수식, 수합 주소를 실행하거나 조회하지 않는다.
const FeedbackRows=(()=>{
 function grid(input){
  if(input.length>2000000)throw Error('한 번에 한 학급씩 나눠 붙여 넣어 주세요.');
  const text=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n+$/,'');
  const sep=text.split('\n',1)[0].includes('\t')?'\t':',';
  const result=[];let row=[],value='',quoted=false;
  for(let i=0;i<=text.length;i++){
   const c=text[i];
   if(quoted){
    if(c==='"'){
     if(text[i+1]==='"'){value+='"';i++}else quoted=false
    }else if(c!=null)value+=c
   }else if(c==='"'&&!value)quoted=true;
   else if(c===sep||c==='\n'||c==null){
    if(row.length>=400)throw Error('한 번에 400열까지만 읽을 수 있습니다.');
    row.push(value.trim());value='';
    if(c!==sep){
     if(result.length>500)throw Error('한 번에 500건까지 읽을 수 있습니다.');
     result.push(row);row=[]
    }
   }else value+=c
  }
  if(quoted)throw Error('마지막 셀의 따옴표가 닫히지 않았습니다. 표를 다시 복사해 주세요.');
  return result
 }
 function parse(text){
  const [headers,...rows]=grid(text);
  const keys=headers.map(s=>s.replace(/\s+/g,''));
  if(!rows.length||!keys.some(s=>/^(활동지과목|과목|활동\(파트\)|단원|총문항|활동지장|활동지응답1|수업주제|정답수|이름|성명|활동명|맞힘)$/.test(s)))throw Error('첫 줄에 이름, 과목, 활동(파트), 정답수 또는 총문항 같은 열 제목을 포함해 주세요.');
  if(rows.some(row=>!row.some(Boolean)))throw Error('빈 행이 있습니다. 시트에서 빈 행을 빼고 다시 붙여 넣어 주세요.');
  return rows.map((row,n)=>{
   if(row.length>headers.length)throw Error((n+2)+'번째 줄이 제목보다 깁니다. 같은 범위로 다시 복사해 주세요.');
   const get=(...cols)=>cols.map(k=>row[keys.indexOf(k)]).find(Boolean)||'';
   const mode=get('활동(파트)','활동명','활동'),parts=mode.split(/\s*·\s*/);
   const course=get('활동지과목','과목','교과','과목명')||parts[0]||'';
   const unit=get('활동지단원','단원');
   const title=get('활동지장','수업주제','주제','장')||parts.slice(2).join(' · ')||unit||mode;
   const wrong=get('틀린문제','오답','틀린문항');
   const correct=get('정답수','맞힌수','맞힘','정답개수','맞은개수');
   const total=get('총문항','문항수','총문제수','전체문항','총문항수');
   const first=/^(?:문항\s*)?(\d+)\s*(?:번|$|[,/])/.exec(wrong)?.[1]||'';
   const evidence=['수업　'+[course,unit,title].filter(Boolean).join(' · ')];
   if(wrong)evidence.push('오답　'+wrong);
   if(total||correct)evidence.push('기록　'+correct+' / '+total);
   for(let i=0;i<keys.length;i++){
    const m=/^활동지문항(\d+)$/.exec(keys[i]);
    if(m&&row[i])evidence.push(row[i]+'\n'+(get('활동지응답'+m[1])||'응답 없음'))
   }
   const sid=[get('반','학급').replace(/(\d)$/, '$1반'),get('번호','출석번호').replace(/(\d)$/, '$1번'),get('이름','성명')].filter(Boolean).join(' ');
   const key=ClassCoach.find(course);
   return {key,title:title.slice(0,140),prompt:first?get('활동지문항'+first):'',who:sid||'기록 '+(n+1),evidence:evidence.join('\n\n').slice(0,12000),
    correct:/^\d+$/.test(correct)?correct:'',total:/^\d+$/.test(total)?total:'',number:first,
    caution:(correct&&!/^\d+$/.test(correct)||total&&!/^\d+$/.test(total))?'점수 형식을 확인해 주세요.':'',
    unknown:key==='general'?course.slice(0,40):''}
  })
 }
 function assess(r){
  const correct=r.correct===''?null:Number(r.correct),total=r.total===''?null:Number(r.total),number=Number(r.number||0);
  const countOK=Number.isInteger(correct)&&Number.isInteger(total)&&correct>=0&&correct<=total&&total>0&&total<=9999;
  let error=r.caution||'';
  if(!countOK&&(r.correct!==''||r.total!==''))error='맞힌 수와 전체 문항을 함께 확인하세요. 점수가 없으면 두 칸 모두 비워 주세요.';
  if(!Number.isInteger(number)||number<0||number>9999||number&&(total!==null&&number>total||correct===total&&countOK))error='다시 볼 번호와 정답 수가 맞지 않습니다. 기록을 확인해 주세요.';
  const plan=ClassCoach.plan(r.key,{correct:error?null:correct,total:error?null:total,number,prompt:r.prompt,title:r.title,state:error?'open':r.state});
  return {...plan,error}
 }
 function column(texts){
  return texts.map(text=>text.replace(/[\r\n\t]+/g,' ').trim().replace(/^[=+\-@]/,"'$&")).join('\n')
 }
 return Object.freeze({parse,assess,column})
})();
