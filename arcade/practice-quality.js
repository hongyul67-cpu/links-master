'use strict';
// 같은 문장을 반대로 묻거나 숫자만 바꾼 문제는 한 판에 한 번만 낸다.
// 대소문자·부호·띄어쓰기는 치수 허용차, 수식, 국어의 정오 판단에 필요하다.
const cleanPractice=s=>String(s??'').normalize('NFC').replace(/\s+/g,' ').trim();
const questionKey=q=>JSON.stringify([cleanPractice(q.prompt),cleanPractice(q.cond),q.table||'',q.art||'']);
const patternText=s=>cleanPractice(s).replace(/\d+(?:[.,]\d+)*/g,'#').replace(/\s/g,'');
const directPrompt=/ — 이 설명에 맞는 항목은\?$|^무엇을 설명하나요\?|^‘.+’(?:의 설명을 고르세요\.|에 맞는 설명은\?)$/;
const practiceLabels=['','핵심 개념','조건 대조','복합 판단'];
function conceptCheck(ps,i){
 // 두 항목의 짝을 독립적으로 판별한다. 두 보기씩 같은 앞·뒤 항목을 사용한다.
 const n=ps.length,j=(i+1)%n,h=(i+2)%n,z=(i+n-1)%n;
 const names=['가','나','다','라'],roll=rnd(intSeed(JSON.stringify(ps)+'/'+i));
 const columns=toss(ramp(n),roll),byIndex=columns.map((_,x)=>names[columns.indexOf(x)]);
 const pair=(x,y)=>byIndex[x]+' → '+byIndex[y];
 const choices=[pair(i,j),pair(i,h),pair(z,j),pair(z,h)];
 if(n===3){
  // 세 용어일 때 두 칸에 같은 기호가 나오는 오답을 피한다.
  choices.splice(0,4,pair(i,j),pair(j,i),pair(i,h),pair(h,j))
 }
 return {kind:'match',topic:'두 조건 비교',level:2,answer:0,choices,
  prompt:'두 설명에 맞는 기호를 ①, ② 순으로 고르면?',
  cond:'① '+ps[i][1]+'\n② '+ps[j][1],
  table:{head:['기호','항목'],rows:columns.map((x,m)=>[names[m],ps[x][0]])},
  ex:'① '+byIndex[i]+' · '+ps[i].join(' — ')+'\n② '+byIndex[j]+' · '+ps[j].join(' — ')}
}
function practiceCluster(q,original=q){
 if(q.reviewFamily)return q.reviewFamily;
 const text=q.prompt,cond=q.cond||'',answer=q.choices[q.answer];
 if(/raw 데이터|측정값.*그 자체/.test(q.prompt))return '자료와정보';
 if(!q.table&&!q.cond&&!q.art&&/^[가-힣A-Z]{2,10}$/.test(answer)&&!original.pairKey&&!directPrompt.test(text))return '단답/'+answer;
 if(/^(?:수나사|암나사|피치|리드|인터록|헐거운 끼워맞춤|억지 끼워맞춤|침목|윤축|레일|직각도|한쪽 단면도|정면도|평면도|우측면도|좌측면도|다이얼 게이지|외측 마이크로미터|틈새 게이지|버니어 캘리퍼스|G0[0-3])$/.test(answer))return '용도/'+answer;
 if(/연신율은\?/.test(text))return '연신율계산';
 if(/(?:층수|층 수)는\?/.test(text))return '적층계산';
 if(/(?:종동 기어의|중간축).*회전수는\?/.test(text))return '기어회전수';
 if(/절삭 깊이는\?/.test(text))return '절삭깊이';
 if(/분당 이송 거리는\?/.test(text))return '이송거리';
 if(/(?:숨은선|피해야 할 선|가장 부적절한 선)/.test(text)&&answer.startsWith('숨은선')&&/치수/.test(text))return '치수대상선';
 if(original.pairKey)return '개념/'+original.pairKey;
 if(directPrompt.test(text))return '개념/'+q.ex.split(' · ')[0].trim();
 if(q.unit&&cond)return '복합/'+q.unit;
 if(q.group==='local')return '수업기록';
 if(q.art)return '그림/'+q.art;
 if(/구멍.*(?:틈새|죔새)|최대 틈새|최소 틈새/.test(text)&&/μm|mm/.test(text+cond))return '공차/'+(text.includes('최대')?'최대':'최소');
 if(/치수선으로.*(?:써도|사용해도)/.test(text))return '치수선겸용';
 if(/숨은선.*중심선|중심선.*숨은선/.test(text)&&/겹치/.test(text))return '선우선';
 if(/(?:표제란의 척도|실물 길이|도면에서 실제 길이).*(?:실물 길이|그림 길이|그린 길이)/.test(text))return '척도환산';
 if(/^(?:제3각법에서|베어링 호칭 .*의 안지름)/.test(text))return text.slice(0,4);
 if(/기록한 두 계측값|변경 후 값에서 변경 전/.test(text))return '장비/'+patternText(text);
 if(/의 출력 M을|연산한 뒤 출력|설정값 칸에|복사된 수식은|두 계기의 압력|구멍에 기입할 지름|변화량은/.test(text))return patternText(text);
 if(/실제 치수값|실물의 치수|실제 크기의 치수/.test(answer)&&/척도/.test(text))return '실물치수';
 return patternText(text+'|'+cond)
}
function ratePractice(q,group){
 if(q.checkedItem)return q.level;
 if(q.incident)return /\d/.test(q.choices[0])||/판단|조건|구간|역할|인계|입력/.test(q.prompt)?2:1;
 if(q.kind==='reason'||q.kind==='rewrite')return 3;
 if(q.kind==='match')return 2;
 if(group==='local')return q.choices.length===3?1:2;
 if(q.unit&&q.cond)return 2;
 if(directPrompt.test(q.prompt))return 1;
 if(!q.table&&!q.cond&&!q.art&&q.fixed&&q.prompt.length<45)return 1;
 if(!q.cond&&!q.table&&!q.art&&q.prompt.length<23&&!/[0-9].*[0-9]/.test(q.prompt))return 1;
 const lead=[q.cond,q.prompt].join(' '),ans=q.choices[q.answer],lens=q.choices.map(c=>cleanPractice(c).length);
 const obvious=lens[q.answer]>Math.max(6,...lens.filter((_,i)=>i!==q.answer))*1.55||
  q.choices.some(c=>/도망|남 탓|아무 일 없다|게임 프로그램|모른 척/.test(c));
 if(!q.cond&&!q.table&&!q.art&&(obvious||q.choices.length<4||group==='legacy'&&q.prompt.length<29))return 1;
 if(q.level===3||q.trade||q.shift)return 3;
 if(q.level===1)return 1;
 if(q.table||q.cond&&q.cond.length>=45||/\d.*\d.*\d/.test(lead)&&/계산|구하|몇|초|합|변화|최대|최소/.test(lead))return 3;
 if(q.cond||q.art||q.work||q.case||q.lab||q.unit||lead.length>=45)return 2;
 return 1
}
function reviewedPool(pack,base,previous=false){
 if(base.book)return base;
 const cache=previous===true?'priorReviewed':previous?'dec22Reviewed':'reviewed';
 if(pack[cache])return pack[cache];
 const k=pack.e.scope,rows=[],seen=new Set(),match=practiceAffinity(pack);
 function accept(original){
  let q=revisedQuestion(original,previous===true,!!previous);
  const group=q.group||'exam';
  if(q===original&&q.reverseOf&&pack.tier!=='h1'){
   const [pairs,i]=q.reverseOf;
   q={...q,...conceptCheck(pairs,i)}
  }
  if(q.prompt==='이 구멍에 기입할 지름 치수의 수치는?'){
   const [d,n]=q.cond.match(/\d+/g).map(Number),paper=d*n;
   q={...q,grade:2,level:2,kind:'scale',cond:'상세도의 척도는 '+n+'대1이다. 종이 위 관통 구멍의 반지름은 '+(paper/2)+' mm이다.',
    prompt:'실제 구멍 지름으로 기입할 치수는?',choices:[d,d/2,paper,paper*2].map(v=>v+' mm'),answer:0,
    ex:'종이 위 지름은 '+paper+' mm이다. 실제 지름은 '+paper+'÷'+n+'='+d+' mm이다. 확대 배율은 치수 숫자에 적용하지 않는다.'}
  }
  if(q.topic==='압력 단위'){
   const [a]=q.cond.match(/\d+(?:\.\d+)?/g).map(Number),b=(a/50+1)/10;
   const delta=Math.round(b*1000-a);
   q={...q,kind:'pressure',cond:'계기 A는 '+a+' kPa, 계기 B는 '+b+' MPa를 가리킨다. 두 값의 기준은 같고 1 MPa=1000 kPa이다.',prompt:'높은 쪽과 낮은 쪽의 압력 차를 kPa로 구하면?',
    choices:[delta,Math.round(a+1000*b),a,Math.round(b*1000)].map(v=>v+' kPa'),answer:0,
    ex:'B는 '+Math.round(1000*b)+' kPa이다. 같은 단위로 바꿔 '+Math.round(1000*b)+'−'+a+'='+delta+' kPa를 얻는다.'}
  }
  if(group==='local'){
   let cond=q.cond||'';
   if(cond===pack.title)cond='두 행의 개념과 기록을 각각 확인하세요.';
   else if(cond.startsWith(lessonCaption(pack.title)))cond=cond.slice(lessonCaption(pack.title).length).replace(/^[\s·]+/,'');
   q={...q,cond}
  }
  if(!q.choices[q.answer]||new Set(q.choices.map(cleanPractice)).size!==q.choices.length)return;
  const id=questionKey(q);
  if(seen.has(id))return;
  seen.add(id);
  const family=practiceCluster(q,original),grade=ratePractice(q,group);
  // 풀이 전 자료명과 수업 제목에서 정답 단어가 보이지 않게 한다.
  const source=group==='legacy'?'기존 게임 · '+practiceLabels[grade]:
   group==='focus'||group==='local'?'선택 단원 · '+practiceLabels[grade]:practiceLabels[grade];
  rows.push({...q,group,grade,family,source,affinity:q.affinity??match(q)})
 }
 for(const q of base.rows)accept(q);
 for(const q of judgementSet(k))accept(q);
 const sig=intSeed('practice-3|'+base.sig+'|'+rows.map(q=>questionKey(q)+'~'+q.choices.join('|')+'~'+q.answer).join('\n'));
 if(islandCases[k]){
  const i=rows.findIndex(q=>q.prompt===islandCases[k][3]&&q.cond===islandCases[k][0]);
  if(i>=0){
   const q=incidentPractice(k,rows[i]),grade=ratePractice(q,q.group);
   rows[i]={...q,grade,family:practiceCluster(q),source:practiceLabels[grade],affinity:match(q)}
  }
 }
 return pack[cache]={rows,sig,book:false}
}
function practicePool(pack){
 const prior=withClassQuestions(pack,reviewedPool(pack,oldPracticePool(pack)));
 const sheets=typeof withSheetQuestions==='function'?withSheetQuestions(pack,prior):prior;
 const pages=typeof withPageDrills==='function'?withPageDrills(pack,sheets):sheets;
 return typeof levelPool==='function'&&typeof levelRecords!=='undefined'?levelPool(pack,pages):pages
}
function restoredPool(pack,r){
 if(r.island&&r.lessonDeck===1){
  const course=lessonIslandPool(pack);
  if(course&&course.sig===r.catalog)return course
  const initial=lessonIslandPool(pack,'skill02');
  if(initial&&initial.sig===r.catalog)return initial
  const first=lessonIslandPool(pack,'skill01');
  if(first&&first.sig===r.catalog)return first
  const before=lessonIslandPool(pack,true);
  if(before&&before.sig===r.catalog)return before
 }
 const revised=practicePool(pack),base=oldPracticePool(pack);
 if(r.catalog===revised.sig)return revised;
 // 난이도별 문제 분리 전 시작한 판에서는 당시 네 문항의 순서를 그대로 쓴다.
 if(pack.pagePool&&r.catalog===pack.pagePool.sig)return pack.pagePool;
 if(pack.sheetPool&&r.catalog===pack.sheetPool.sig)return pack.sheetPool;
 if(pack.withLessons&&r.catalog===pack.withLessons.sig)return pack.withLessons;
 if(r.catalog===base.sig||base.book)return base;
 const original=reviewedPool(pack,base);
 if(r.catalog===original.sig)return original;
 const former=withClassQuestions(pack,original,true);
 if(r.catalog===former.sig)return former;
 const last=reviewedPool(pack,base,'a189845');
 return r.catalog===last.sig?last:reviewedPool(pack,base,true)
}
function chooseReviewed(rows,pack,count,prev,rand){
 const tier=Number(pack.tier.slice(1)),deck=[],used=new Set(),families=new Set(),topics=new Map(),formats=new Map(),answers=new Map();
 const topicWords=[
  /PLC|스캔|입출력|메모리|내부\s*비트|타이머|카운터|전이|래더|정역|인터록|순차|센서|동작\s*명령|자기\s*유지|접점|시퀀스|제어기|코일/i,
  /도면|기계제도|투상|척도|선\s*읽기|선종|모서리|중심선|외형선|숨은선|실선|파선|해칭|단면도|표제란|치수|용지/,
  /공차|틈새|끼워맞춤|허용차|죔새|데이텀/,
  /기어|베어링|기계요소|나사|회전수|이송|절삭|마이크로미터|절입/,
  /유압|공압|압력|실린더|밸브|유량/,
  /전압|저항|전류|전력|콘덴서|전기\s*회로/
 ];
 const topicText=pack.title+' '+pack.name+' '+pack.pairs.map(v=>v[0]).join(' ');
 const relevant=topicWords.find(re=>re.test(pack.title))||topicWords.find(re=>re.test(topicText));
 const stems=new Set();
 const order=toss(ramp(rows.length),rand),recent=new Set(prev),oldFamilies=new Set(prev.slice(-20).map(i=>rows[i]?.family));
 const data=rows.map((q,i)=>{
  const focus=q.group==='focus'||q.group==='local',unit=q.group==='unit';
  const topic=q.topic||q.group,answer=cleanPractice(q.choices[q.answer]);
  const format=q.kind==='match'?'대조':q.unit&&q.cond?'기호':q.kind==='reason'?'판정':directPrompt.test(q.prompt)?'용어':'';
  const related=relevant?.test([q.topic,q.prompt,q.cond].join(' '));
  const score=rand(112)+(q.lesson?35+q.lesson*30:0)+(related?55:0)+Math.min(50,q.affinity||0)+(focus?28:unit?12:0)-(recent.has(i)?100:oldFamilies.has(q.family)?32:0);
  return {topic,answer,format,focus,score}
 });
 const target=[null,[1,1,2,1,2,1,2,3],[2,2,3,2,3,1,2,3],[3,3,2,3,3,3,2,3]][tier];
 const fresh=rows.length-recent.size;
 const cases=rows.some(q=>q.group==='local');
 for(let n=0;n<count;n++){
  const want=target[n%target.length],slot=tier===3?0:tier===2?1:2;
  let best=-Infinity,take,priority=-Infinity;
  for(const i of order){
   if(used.has(i)||n<fresh&&recent.has(i))continue;
   const q=rows[i],d=data[i],seenAnswer=answers.get(d.answer)||0;
   // 같은 단원 수업 문제 → 수업 개념 → 응용. 한 바퀴 경계에서 직전 문제를 다시 뽑지 않는다.
   // 재도전에서 조건·보기만 다른 같은 발문이 연속으로 나오는 일을 줄인다.
   // 다른 미출제 문제가 없을 때만 같은 발문을 다시 허용한다. 장 전용 문제의 우선순위는 보존한다.
   const repeated=q.slide==null&&stems.has(cleanPractice(q.prompt));
   const band=n===fresh&&i===prev.at(-1)&&rows.length-n>1?-10:1+lessonPriority(q)-(repeated?6:0);
   if(band<priority)continue;
   let score=d.score-((topics.get(d.topic)||0)*6)-(families.has(q.family)?5000:0);
   if(d.format&&d.format!=='판정')score-=Math.min(180,(formats.get(d.format)||0)*(d.format==='용어'?9:55));
   if(d.format==='대조'&&(formats.get(d.format)||0)>=3)score-=360;
   if(seenAnswer)score-=seenAnswer*(d.answer.length>=3?48:15);
   if(tier===3){
    score+=q.grade===1?-1200:q.grade===3?64:0;
    if(q.choices.length<4)score-=200;
    if(q.kind==='reason'||q.kind==='rewrite')score+=24
   }
   if(want===q.grade)score+=tier===3?45:55;
   if(tier===1&&q.grade===3&&want!==3)score-=73;
   if(tier===2&&q.grade===1&&want!==1)score-=100;
   if(n===0){
    if(q.group==='focus'||q.group==='local')score+=165;
    if(q.lesson>=2)score+=125+rand(120);
    if(q.lesson===3)score+=34
   }
   // 같은 우선순위 안에서는 난이도와 유형, 무작위 점수를 함께 적용한다.
   if(n>0&&cases&&n===slot&&q.group==='local'&&(tier===1||q.grade>1))score+=360;
   if(q.kind==='reason'&&(tier===3?n===1:tier===2?n===2:n===7))score+=85;
   if(band>priority||score>best){priority=band;best=score;take=i}
  }
  if(take==null)throw Error('review deck');
  const d=data[take],inc=(m,key)=>m.set(key,(m.get(key)||0)+1);
  stems.add(cleanPractice(rows[take].prompt));
  used.add(take);families.add(rows[take].family);inc(topics,d.topic);inc(formats,d.format);inc(answers,d.answer);
  deck.push(take)
 }
 return deck
}
