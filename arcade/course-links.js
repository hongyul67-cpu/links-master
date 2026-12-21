'use strict';
// 수업 장의 제목이 가리키는 개념을 먼저 쓰고, 같은 활동지를 쓰는 단원은 제목으로 구분한다.
const unitKeywords={
 lines:/선의종류|선의용도|선읽기|선판독|겹친선|외형선|숨은선|중심선|실선|쇄선|파선|선의우선/,
 scale:/척도|축척|배척|현척|윤곽선|표제란|도면양식|도면의크기|용지크기/,
 dims:/치수|모따기|지름기호|반지름|치수공차/,thread:/나사|너트|볼트|피치|기계요소|나선/,
 views:/삼각법|제[13일삼]각법|정면도|평면도|측면도|투상|정투상|삼면도/,cut:/단면|절단선|해칭|해칭선/,
 geo:/기하공차|형상공차|자세공차|직진도|진원도|평행도|직각도|평면도공차|데이텀/,wmark:/용접|필릿|기선|화살선/,
 cad2:/좌표|간격띄우기|도면층|레이어|autocad|오토캐드|2d|트림/,cad3:/입체|스케치|피처|돌출|회전|필렛|모따기|솔리드|3d/,
 print:/적층|재료압출|광중합|분말|접착제|출력방식|프린팅방식/,slice:/슬라이|채움|지지대|서포트|층높이|출력방향|출력설정|적층두께/,
 hard:/경도|비커스|브리넬|로크웰|쇼어/,test:/인장|연신|수축률|충격|파단/,
 heat:/열처리|담금질|뜨임|풀림|불림|냉각/,measure:/측정|게이지|캘리퍼|마이크로미터|버니어/,fit:/끼워맞춤|허용차|공차|틈새|죔새/,
 join:/결합|리벳|와셔|분할핀|키홈|체결|나사/,drive:/동력|커플링|벨트|기어|체인|전동장치/,
 tool:/선삭|드릴|밀링|연삭|가공법|선반/,chip:/절삭|칩|이송|회전수/,
 coord:/좌표|기계원점|공작물원점|절대지령|증분|g90|g91/,path:/공구이동|직선보간|원호보간|경로|g0?[0123]\b/,
 weld:/이음|겹치기|맞대기|모서리이음/,arc:/아크|용접법|점용접|가스용접|tig|gtaw|피복/,
 sensor:/센서|감지|광전|열전대|로드셀/,io:/입출력|i\/o|디지털신호|아날로그신호|입력신호|출력신호/,
 network:/통신|프로토콜|네트워크|스위치|라우터|무선/,factory:/수집|시각화|생산데이터|공정데이터|데이터분석|데이터저장/,
 plc:/plc|스캔|입력갱신|출력갱신/,step:/전이|순차제어|단계|완료신호|스텝/,
 contact:/접점|코일|누름버튼|푸시버튼/,hold:/자기유지|유지회로|기동과정지/,interlock:/인터[록락]|상호잠금|정역|정회전|역회전/,timer:/시간제어|타이머|한시|지연/,
 wafer:/웨이퍼|산화|식각|포토|노광|이온주입/,vacuum:/펌프|게이지|진공|로드록|유량제어/,
 fluid:/압력|유량|추력|피스톤|실린더속도/,valve:/밸브|방향제어|역류|교축/,
 ohm:/옴의법칙|전압|전류|전력|직류|저항/,net:/직렬|병렬|합성저항/,device:/전동기|발전기|변압기|정류기|전기기기/,
 gate:/논리게이트|게이트|xor|and|not|논리합|논리곱/,truth:/진리표|입력조합|출력값|출력예측/,
 part:/소자|부품|인덕터|커패시터|콘덴서|저항기|다이오드/,rect:/정류|평활|정전압|맥동/,
 signal:/신호|제어기|센서|구동회로|액추에이터/,motor:/모터|위치제어|서보|엔코더|감속기/,
 solar:/태양전지|태양광|모듈|인버터|축전지/,energy:/발전량|전력량|효율|일사량|kwh/,
 cool:/냉동|냉매|압축기|증발기|응축기|팽창밸브/,air:/급기|환기|외기|배기|공기흐름|공기의흐름/,
 gas:/밀도|비체적|절대온도|기체|압력/,gauge:/계측|계기|압력계|액면계|유량계|온도계/,
 drone:/비행제어기|변속기|프로펠러|배터리|구성품/,axis:/롤|피치|회전축|자세|비행원리|요잉/,
 body:/기체구조|날개|리브|스트링거|스파|외피/,rivet:/리벳|판재|연거리/,
 rail:/궤도|레일|침목|도상|분기기|철도공학/,train:/철도차량|대차|차체|윤축|차륜|연결기/
};
function relatedUnits(id,lesson){
 const units=COURSES[id]?.units;if(!units||!lesson)return [];
 const norm=s=>s.toLowerCase().replace(/\s+/g,''),title=norm(lesson.row[0]),chapter=norm(lesson.name),path=lesson.row[1].split('?')[0];
 const score=u=>{
  const test=x=>x.includes(norm(u.name))||unitKeywords[u.id]?.test(x);
  const lead=['net','interlock','timer','hold','energy','cut','gauge','truth','rect','chip','fit','io','axis','rivet','motor'].includes(u.id)?1:0;
  const weight=(test(title)?8:0)+(test(chapter)?4:0)+(u.path===path?2:0);
  return weight?weight+lead:0
 };
 return units.filter(score).sort((a,b)=>score(b)-score(a))
}
