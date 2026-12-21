'use strict';
const workshopChapters={
 "basic-kor": [
  "작업 일지 복구",
  "흩어진 문장의 주어와 서술어를 찾고 다음 조가 읽을 작업 일지를 복원한다.",
  "교대 일지"
 ],
 "basic-eng": [
  "해외 주문서 해독",
  "영문 주문서에서 품목과 수량, 발송 날짜를 읽어 출하팀에 알린다.",
  "번역한 주문서"
 ],
 "basic-math": [
  "출하량 검산",
  "주문량을 상자 단위로 바꾸고 남는 재고와 포장 시간을 확인한다.",
  "출하 계산표"
 ],
 "ncs-comm": [
  "끊긴 무전",
  "야간조의 마지막 메시지에서 담당자와 납기, 할 일을 복원한다.",
  "무전 기록"
 ],
 "ncs-math": [
  "흐릿한 생산일보",
  "목표와 실적을 대조해 보고서에서 사라진 달성률을 계산한다.",
  "복원된 생산일보"
 ],
 "ncs-problem": [
  "멈춘 조립대",
  "공정 기록을 비교해 문제가 생긴 지점을 찾고 해결 순서를 세운다.",
  "원인 분석표"
 ],
 "ncs-resource": [
  "한정된 작업 시간",
  "부족한 인원과 자재를 나눠 마감 전에 끝낼 작업 계획을 짠다.",
  "자원 배치도"
 ],
 "ncs-self": [
  "새로운 직무",
  "연습 기록에서 부족한 기술을 찾고 이번 주에 실천할 목표를 정한다.",
  "성장 일지"
 ],
 "ncs-relation": [
  "두 팀의 약속",
  "한 장비를 함께 쓰는 두 팀의 요구를 듣고 사용할 시간을 조정한다.",
  "협력 약속"
 ],
 "ncs-info": [
  "뒤섞인 기록",
  "서로 다른 생산 기록의 출처를 확인하고 비교하기 쉽도록 정리한다.",
  "생산 현황판"
 ],
 "ncs-tech": [
  "새 장비 고르기",
  "요구 조건을 충족하는 장비를 골라 시험하고 결과를 비교한다.",
  "기술 검토서"
 ],
 "ncs-org": [
  "사라진 담당자",
  "부서와 역할을 확인해 승인 요청을 보낼 팀을 찾는다.",
  "조직 안내도"
 ],
 "ncs-ethic": [
  "마지막 서명",
  "실제 측정 기록과 보고서를 비교해 수정할 부분을 정직하게 남긴다.",
  "품질 기록표"
 ]
};
const activeChapter=(k,id)=>workshopChapters[k]||islandStory[id];
const exhibitNames=['원본 설계도','빛나는 칩','플라스마 구','모형 열차','작업용 컴퓨터','전망대 망원경','명장 트로피','별 메달','작업등','새싹 화분','알람 시계','공장섬 수정'];
const roomScene=n=>`<i class="zoneArt" aria-hidden="true" style="--x:${n%2*100}%;--y:${Math.floor(n/2)*50}%"></i>`;
const exhibit=(n,style='')=>`<i class="exhibit ${style}" aria-hidden="true" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*50}%"></i>`;
const areaNumber=id=>Math.max(0,trackIndex(id));
function unlockedItems(k,p,id){
 const wins=p.wins+(p.duel||0),stars=Object.values(p.stars).reduce((a,b)=>a+b,0);
 const stamp=p.done.includes(id)||p.cbt?.perfect||k==='solo'&&stars>=9;
 return [
  [8,1,1,'작업실 개장'],[9,wins,1,'첫 활동 완료'],[10,p.xp,30,'경험치 모으기'],
  [areaNumber(id),stamp?1:0,1,k==='solo'?'별 9개':examTracks[k]?'연습 시험 만점':'한 장의 두 임무 완료'],
  [7,stars,6,'자유 단계 별 모으기'],[11,friendCount(p),3,'동료 모으기'],[6,p.xp,180,'경험치 모으기']
 ]
}
function roomItems(k,p,id){
 const available=unlockedItems(k,p,id).filter(([,n,target])=>n>=target).map(([item])=>item);
 const slots=p.room?.slice()||[-1,-1,-1];
 const rest=available.filter(i=>!slots.includes(i));return slots.map(i=>available.includes(i)?i:rest.pop()??-1)
}
function roomSceneHeader(k,p,id){
 const list=roomItems(k,p,id);
 return `<a class="roomBar" href="#solo/${k}/room"><span><b>나의 작업실</b><small>${unlockedItems(k,p,id).filter(([,n,g])=>n>=g).length} / 7 수집</small></span><span>${list.filter(i=>i>=0).map(i=>exhibit(i)).join('')}</span><strong>꾸미기 ›</strong></a>`
}
function atelier(){
 const {k,id,p,root,t}=so;
 const row=unlockedItems(k,p,id),slots=roomItems(k,p,id),place=so.place??0;
 const gained=row.filter(([,n,g])=>n>=g).length;
 return `<div class="sectionTitle"><h1>${saveTitle(k)} 작업실</h1>${tag('도감',k+'/crew')}</div>
 <div class="atelier">${roomScene(areaNumber(id))}<div class="workSign">${crewNames[p.active]}　·　${['견습','숙련','명장'][personal(p)-1]}　✦ ${gained}/7</div>
 <div class="workbench">${ramp(3).map(i=>soloButton('place',i,slots[i]===-1?'＋':exhibit(slots[i])+`<span>${exhibitNames[slots[i]]}</span>`,place===i?'selected':'')).join('')}<a href="${root}/crew" aria-label="동료 교대">${petArt(p.active,personal(p),'float')}</a></div></div>
 <div class="sectionTitle"><h2>전시품 선택</h2><small>위에서 자리를 고르고 전시품을 누르세요. 이미 전시 중이면 자리를 바꿔요.</small></div>
 <div class="decorations">${row.map(([i,n,g,how])=>soloButton('decorate',i,exhibit(i)+`<b>${exhibitNames[i]}</b><small>${slots.includes(i)?(slots.indexOf(i)+1)+'번 자리에 전시 중':n>=g?'놓기':how+' '+n+'/'+g}</small>`,slots.includes(i)?'sActive':'',n<g)).join('')}</div>
 <div class="sNav">${tag(t?'시험과 수업으로':'과목으로',k)}${tag('별 모으기',k+'/games')}${tag('동료 키우기',k+'/crew')}</div>`
}
function moveItem(i){
 const {k,id,p}=so,slots=roomItems(k,p,id),where=so.place??0;
 if(!unlockedItems(k,p,id).some(([item,n,g])=>i===item&&n>=g))return;
 const prev=slots.indexOf(i);
 const room=slots.slice();
 if(prev===where)return toast('이 자리에 전시 중이에요.');
 const view=room;
 if(prev>=0)view[prev]=view[where];view[where]=i;
 p.room=view;if(!p.last)p.last='#solo/'+k+'/room';
 save(k);ring(true);paintSolo();toast(exhibitNames[i]+' 전시 완료')
}
function sideQuestLink(id,p){
 if(!team.includes(id))return '';
 const at=team.indexOf(id),next=team[at+1],prev=team[at-1];
 if(!next&&!prev)return '';
 const clue=p.done.includes(id)?'완료':'진행 중';
 return `<details class="sCard routeNote"><summary>공장섬 이야기 · ${islandStory[id][0]}　${clue}</summary>
 <p>어느 과목에서 시작해도 돼요. 다른 팀의 작업은 이야기로만 연결됩니다.</p>
 <div class="sGrid">${[prev,id,next].map((key,j)=>key?`<a class="sCard ${key===id?'sActive':''}" href="#solo/${key}"><small>${['앞선 작업','이 과목','다음 작업'][j]} · ${saveTitle(key)}</small><b>${islandStory[key][0]}</b><p>${islandStory[key][1]}</p><span>${islandStory[key][2]} ›</span></a>`:'').join('')}</div></details>`
}
