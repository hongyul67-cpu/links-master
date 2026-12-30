'use strict';
// 화면에 이미 채점된 답만 사용한다. 학생의 원답·점수·오답 복습 기록은 바꾸지 않는다.
function questionFeedback(subject,q,ok,title=''){
 if(typeof ClassCoach==='undefined')return '';
 const tip=ClassCoach.rule(subject,q.prompt,title);
 return '<div class="learnCue '+(ok?'extend':'repair')+'"><b>'+(ok?'한 걸음 더':'다시 볼 곳')+' · '+esc(tip.label)+'</b><span>'+esc(ok?tip.plus:tip.fix)+'</span></div>'
}
function finishFeedback(subject,record,title,mended=false){
 if(typeof ClassCoach==='undefined'||!record?.total)return '';
 const number=Number(/^(\d+)번/.exec(record.wrong?.[0]||'')?.[1])||0;
 const prompt=record.fields?.[Math.max(0,number-1)]?.label;
 const tip=ClassCoach.plan(subject,{...record,number,prompt,title,mended});
 const lead=mended?'오답을 모두 다시 풀었어요. 첫 점수는 그대로예요.':
  tip.mode==='plus'?tip.fact:tip.sentence;
 return '<section class="learnCue learnResult '+(tip.mode==='fix'?'repair':'extend')+'"><b>이번 판 피드백 · '+esc(tip.label)+'</b><span>'+esc(lead)+' '+esc(mended?tip.sentence:tip.action)+'</span></section>'
}
