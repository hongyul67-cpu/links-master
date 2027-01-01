'use strict';
// 화면에 이미 채점된 답만 사용한다. 학생의 원답·점수·오답 복습 기록은 바꾸지 않는다.
function questionFeedback(subject,q,ok,title='',pick=-1,mask=0,pack){
 if(typeof ClassCoach==='undefined')return '';
 const tip=ClassCoach.rule(subject,q.prompt,title);
 const note=(typeof LessonReason!=='undefined'&&LessonReason.note(q))||(typeof StudySteps!=='undefined'&&StudySteps.get(q));
 const words=note&&typeof StudentWords!=='undefined'?StudentWords.render(subject,q):'';
 const worked=note&&typeof WorkedReview!=='undefined'?WorkedReview.render(q):'';
 const easy=note?'<div class="easyReason"><b>쉽게 풀어보기</b> '+esc(note)+'</div>'+worked+words:'';
 if(!ok&&pick>=0&&q.choices?.[q.answer]!=null&&typeof ChoiceGuide!=='undefined'){
  const wrong=markedOptions(q,pick,mask).filter(i=>q.choices[i]!=null&&!gameRight(q,i));
  const notes=wrong.map(i=>ChoiceGuide.explain(q,i,tip,pack));
  if(notes.length){
   const steps=[...new Set(notes.map(d=>d.step))];
   return '<div class="learnCue repair choiceGuide" role="status"><b>다시 볼 곳 · '+esc(notes[0].topic)+'</b>'+
    notes.map(d=>'<div class="choiceWhy"><strong>'+esc(d.choice)+'</strong> '+esc(d.why)+'</div>').join('')+
    easy+'<div class="choiceStep"><b>다시 해보기</b> '+steps.map(s=>esc(s)).join('<br>')+'</div></div>'
  }
 }
 if(easy)return '<div class="learnCue '+(ok?'extend':'repair')+'">'+easy+'</div>';
 return '<div class="learnCue '+(ok?'extend':'repair')+'"><b>'+(ok?'한 걸음 더':'다시 볼 곳')+' · '+esc(tip.label)+'</b><span>'+esc(ok?tip.plus:tip.fix)+'</span></div>'
}
function finishFeedback(subject,record,title,mended=false,pack,run){
 if(typeof ClassCoach==='undefined'||!record?.total)return '';
 const number=Number(/^(\d+)번/.exec(record.wrong?.[0]||'')?.[1])||0;
 if(number&&!mended&&pack?.school&&run?.answers?.[number-1]>=0&&typeof ChoiceGuide!=='undefined'){
  const q=retroQ(pack,run,number-1),pick=run.answers[number-1];
  if(q.studyRef&&!gameRight(q,pick)){
   const detail=ChoiceGuide.explain(q,pick,ClassCoach.rule(subject,q.prompt,title),pack);
   return '<section class="learnCue learnResult repair"><b>이번 판 피드백 · '+number+'번부터 복습 · '+esc(detail.topic)+'</b><span>'+esc(detail.step)+'</span></section>'
  }
 }
 const prompt=record.fields?.[Math.max(0,number-1)]?.label;
 const tip=ClassCoach.plan(subject,{...record,number,prompt,title,mended});
 const lead=mended?'오답을 모두 다시 풀었어요. 첫 점수는 그대로예요.':
  tip.mode==='plus'?tip.fact:tip.sentence;
 return '<section class="learnCue learnResult '+(tip.mode==='fix'?'repair':'extend')+'"><b>이번 판 피드백 · '+esc(tip.label)+'</b><span>'+esc(lead)+' '+esc(mended?tip.sentence:tip.action)+'</span></section>'
}
