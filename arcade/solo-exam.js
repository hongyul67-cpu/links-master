'use strict';
// 각 연습실의 현장 사례. 아래 개념 은행의 두 방향 문항과 섞어 출제한다.
const practiceCases={
 "cert-auto": [
  [
   "입력 X가 켜진 상태가 3초 이어질 때 표시등이 켜져야 한다. 알맞은 기능은?",
   "한시 동작 타이머",
   "카운터",
   "즉시 동작 접점",
   "데이터 비교기",
   "횟수 대신 입력이 지속된 시간을 잰다."
  ]
 ],
 "cert-semi": [
  [
   "웨이퍼 25장짜리 묶음 8개 중 2장을 검사 표본으로 뺐다. 남은 장수는?",
   "198장",
   "184장",
   "192장",
   "202장",
   "25 × 8 − 2 = 198이다."
  ]
 ],
 "cert-renewable": [
  [
   "출력이 2 kW로 일정한 발전 장치가 3시간 동안 생산한 전력량은?",
   "6 kWh",
   "5 kWh",
   "6 kW",
   "2 kWh",
   "전력과 사용 시간을 곱하면 전력량이 된다."
  ]
 ],
 "cert-printer": [
  [
   "높이 12 mm 모형을 처음부터 끝까지 0.2 mm 두께로 적층할 때 층수는?",
   "60층",
   "24층",
   "12층",
   "120층",
   "전체 높이를 한 층의 두께로 나눈다."
  ]
 ],
 "cert-electric": [
  [
   "저항 4 Ω과 8 Ω을 직렬로 연결해 24 V를 걸었다. 전류는?",
   "2 A",
   "3 A",
   "6 A",
   "12 A",
   "합성 저항 12 Ω으로 24 V를 나눈다."
  ]
 ],
 "cert-railway": [
  [
   "열차가 09시 47분에 출발해 38분 뒤 도착했다. 도착 시각은?",
   "10시 25분",
   "10시 15분",
   "10시 35분",
   "09시 55분",
   "10시까지 13분이 지나고 25분이 남는다."
  ]
 ],
 "cert-heat": [
  [
   "열처리 전후 같은 조건에서 압입에 저항하는 정도를 비교하고 싶다. 필요한 측정값은?",
   "경도",
   "밀도",
   "길이",
   "질량",
   "국부적으로 눌리는 변형에 저항하는 정도를 경도로 비교한다."
  ]
 ],
 "cert-metal": [
  [
   "표점 거리 50 mm가 인장 시험 후 60 mm가 되었다. 연신율은?",
   "20%",
   "10%",
   "50%",
   "120%",
   "늘어난 길이 10을 처음 길이 50으로 나누고 100을 곱한다."
  ]
 ],
 "cert-com1": [
  [
   "작업자 표에서 동명이인이 있어도 행을 구분할 기본 키로 적합한 것은?",
   "중복이 없고 비어 있지 않은 사번",
   "이름",
   "부서",
   "입사 연도",
   "기본 키는 행을 유일하게 식별한다."
  ]
 ],
 "cert-com2": [
  [
   "A1부터 A3에 숫자 3, 문자 완료, 숫자 7이 있다. COUNT(A1:A3)의 결과는?",
   "2",
   "3",
   "7",
   "10",
   "범위 안의 숫자가 든 셀만 센다."
  ]
 ],
 "cert-hwp": [
  [
   "보고서의 모든 쪽 위쪽에 반복해서 공장명을 넣으려 한다. 쓸 기능은?",
   "머리말",
   "각주",
   "쪽 번호",
   "들여쓰기",
   "쪽 위에 반복할 내용을 머리말로 지정한다."
  ]
 ],
 "cert-sheet": [
  [
   "C2의 수식 =A2*$B$1을 C3으로 복사했다. 바뀐 수식은?",
   "=A3*$B$1",
   "=A2*$B$2",
   "=A3*$B$2",
   "=A2*$B$1",
   "A2는 한 행 아래로 이동하며 절대 참조는 고정된다."
  ]
 ],
 "cert-ppt": [
  [
   "발표를 보조할 설명을 청중 화면에서 숨기고 발표자 보기에서만 읽고 싶다. 적합한 곳은?",
   "발표자 노트",
   "제목 상자",
   "그림 캡션",
   "바닥글",
   "발표자가 볼 대본을 노트에 쓴다."
  ]
 ],
 "cert-factory": [
  [
   "생산 목표가 400개이고 양품이 360개이다. 양품 기준 목표 달성률은?",
   "90%",
   "10%",
   "40%",
   "111%",
   "양품 수를 목표로 나누어 백분율로 바꾼다."
  ]
 ],
 "cert-gas": [
  [
   "대기압 100 kPa에서 게이지 압력이 200 kPa이다. 절대 압력은?",
   "300 kPa",
   "200 kPa",
   "100 kPa",
   "400 kPa",
   "절대 압력은 게이지 압력에 대기압을 더한 값이다."
  ]
 ],
 "cert-train": [
  [
   "차륜 지름 860.0 mm를 기준으로 실측값이 859.6 mm이다. 두 값의 차이의 크기는?",
   "0.4 mm",
   "0.04 mm",
   "4 mm",
   "1.4 mm",
   "860.0에서 859.6을 뺀다."
  ]
 ],
 "cert-weld": [
  [
   "용접 길이 240 mm를 2분 동안 일정하게 용접했다. 평균 용접 속도는?",
   "120 mm/min",
   "60 mm/min",
   "240 mm/min",
   "480 mm/min",
   "용접한 길이를 걸린 시간으로 나눈다."
  ]
 ],
 "cert-electronics": [
  [
   "이상적인 전파 정류 회로에 60 Hz 정현파를 넣었다. 평활 전 출력의 반복 주파수는?",
   "120 Hz",
   "30 Hz",
   "60 Hz",
   "240 Hz",
   "입력의 각 반주기마다 출력이 반복된다."
  ]
 ],
 "cert-draw": [
  [
   "그림 길이가 실제 부품 길이의 절반이다. 실제 길이 80 mm인 부분에 적을 치수는?",
   "80",
   "40",
   "160",
   "20",
   "척도와 무관하게 실제 치수값을 기입한다."
  ]
 ],
 "cert-design": [
  [
   "맞물린 기어 한 쌍에서 잇수 20인 구동 기어가 분당 120회 회전한다. 잇수 40인 종동 기어의 분당 회전수는?",
   "60회",
   "120회",
   "240회",
   "30회",
   "회전수는 잇수에 반비례한다."
  ]
 ],
 "cert-lathe": [
  [
   "원통 지름을 32 mm에서 28 mm로 한 번에 줄인다. 반지름 방향 절삭 깊이는?",
   "2 mm",
   "4 mm",
   "8 mm",
   "1 mm",
   "지름 차이 4 mm의 절반이다."
  ]
 ],
 "cert-mill": [
  [
   "날 수 4, 날당 이송 0.05 mm, 주축 회전수 1000 rpm일 때 분당 이송 거리는?",
   "200 mm",
   "50 mm",
   "100 mm",
   "400 mm",
   "0.05 × 4 × 1000으로 계산한다."
  ]
 ],
 "cert-fluid": [
  [
   "실린더에 0.5 N/mm²의 압력이 작용하고 수압 면적이 200 mm²이다. 마찰을 무시한 이론 추력은?",
   "100 N",
   "200 N",
   "400 N",
   "10 N",
   "압력에 유효 면적을 곱한다."
  ]
 ],
 "cert-tig": [
  [
   "비소모성 전극을 쓰는 TIG 용접에서 별도의 금속을 보충할 때 쓰는 재료는?",
   "용가봉",
   "노즐",
   "보호 가스",
   "텅스텐 전극",
   "용가봉을 녹여 용접부에 금속을 더한다."
  ]
 ],
 "cert-cnc": [
  [
   "현재 위치 X=25에서 X축 양의 방향으로 12만큼 이동했다. 새 절대 좌표는?",
   "37",
   "13",
   "12",
   "25",
   "현재 좌표에 이동량을 더한다."
  ]
 ],
 "cert-cool": [
  [
   "공조기 입구 공기 온도 28 ℃, 출구 온도 17 ℃이다. 온도 하강 폭은?",
   "11 ℃",
   "45 ℃",
   "17 ℃",
   "9 ℃",
   "입구 온도에서 출구 온도를 뺀다."
  ]
 ],
 "ncs-comm": [
  [
   "‘화요일 14시까지 A라인 검사표 2장을 품질팀에 전달’이라는 지시의 핵심을 모두 옮긴 것은?",
   "화요일 14시까지 품질팀에 A라인 검사표 2장 전달",
   "화요일까지 A라인 검사표 제출",
   "품질팀에서 검사표 두 장 수령",
   "화요일 14시까지 생산팀에 A라인 검사표 2장 전달",
   "기한과 대상, 자료의 종류와 수량을 모두 보존한다."
  ]
 ],
 "ncs-math": [
  [
   "생산량이 80개에서 100개로 늘었다. 이전 생산량 대비 증가율은?",
   "25%",
   "20%",
   "80%",
   "125%",
   "증가량 20을 이전 값 80으로 나눈다."
  ]
 ],
 "ncs-problem": [
  [
   "불량이 B조에서만 늘었다. 원인 가설을 검토하기 위해 가장 먼저 비교할 자료는?",
   "조별 설비 설정과 불량 발생 시점 기록",
   "구내식당 식단",
   "다음 달 홍보 일정",
   "전체 직급별 인원만 정리한 표",
   "조건이 달라진 시점과 결과를 함께 비교한다."
  ]
 ],
 "ncs-resource": [
  [
   "작업대 2대가 각각 한 시간에 12개를 만든다. 동시에 3시간 가동할 때 최대 생산량은?",
   "72개",
   "36개",
   "24개",
   "48개",
   "2 × 12 × 3으로 계산한다."
  ]
 ],
 "ncs-self": [
  [
   "이번 주에 달성 여부를 수치로 확인할 수 있는 학습 목표는?",
   "금요일까지 도면 5장을 판독해 오답 수 기록",
   "도면을 잘 읽기",
   "꾸준히 하기",
   "시간이 날 때 연습하기",
   "대상, 수량, 기한이 명확하다."
  ]
 ],
 "ncs-relation": [
  [
   "두 조가 장비 사용 시간을 놓고 다툰다. 제삼자로서 중재에 해당하는 행동은?",
   "두 조의 기한을 듣고 시간 배분 합의를 돕는다",
   "한쪽 작업을 대신 맡는다",
   "논의를 중단한다",
   "먼저 만난 조에 전부 배정한다",
   "중재자는 양쪽의 의사소통과 합의를 돕는다."
  ]
 ],
 "ncs-info": [
  [
   "월별 출하량의 오르내림을 한눈에 보여 주려 한다. 가장 적합한 것은?",
   "시간순 꺾은선 그래프",
   "한 달의 구성비 원그래프",
   "사원 명부",
   "설비 배치도",
   "시간순 변화는 선으로 연결해 비교하기 좋다."
  ]
 ],
 "ncs-tech": [
  [
   "두 센서가 모두 설치 가능하다. 필요한 검출 거리와 응답 시간에 맞는 모델을 고르는 단계는?",
   "기술 선택",
   "장비 폐기",
   "양산 후 품질 평가",
   "납품 대금 결제",
   "요구 조건과 사양을 대조해 기술을 고른다."
  ]
 ],
 "ncs-org": [
  [
   "새 직원이 부서 사이의 보고 관계를 파악하려고 한다. 우선 확인할 자료는?",
   "조직도",
   "자재 명세서",
   "제품 도면",
   "출하 전표",
   "조직도에 부서와 지휘 관계가 드러난다."
  ]
 ],
 "ncs-ethic": [
  [
   "검사 결과가 목표보다 낮았다. 측정 담당자가 정직하게 처리한 사례는?",
   "측정값 그대로 기록하고 원인을 조사한다",
   "목표에 맞춰 수치를 높인다",
   "낮은 값만 지운다",
   "다른 날의 값으로 대체한다",
   "측정 사실과 개선 계획은 구분해서 기록한다."
  ]
 ],
 "basic-kor": [
  [
   "‘창고에서 민수가 상자를 옮겼다.’에서 행동을 한 주체를 나타내는 말은?",
   "민수가",
   "창고에서",
   "상자를",
   "옮겼다",
   "‘누가’에 답하는 말이 주어이다."
  ],
  [
   "‘나사가 부족해서 조립을 멈추었다.’에서 원인은?",
   "나사가 부족함",
   "조립이 멈춤",
   "납품이 끝남",
   "창고가 넓음",
   "‘해서’ 앞의 내용이 뒤에 일어난 일의 원인이다."
  ],
  [
   "‘오전에는 조립하고 오후에는 검사한다.’에서 검사를 하는 때는?",
   "오후",
   "오전",
   "새벽",
   "밤",
   "두 시간대에 해당하는 행동을 구분한다."
  ]
 ],
 "basic-eng": [
  [
   "Please check the quantity before packing. 포장 전에 확인할 것은?",
   "수량",
   "색상",
   "주소",
   "가격",
   "quantity는 수량을 뜻한다."
  ],
  [
   "The box is under the table. 상자는 어디에 있는가?",
   "탁자 아래",
   "탁자 위",
   "탁자 옆",
   "탁자 안",
   "under는 아래의 위치를 가리킨다."
  ],
  [
   "Replace the filter after lunch. 언제 필터를 교체하는가?",
   "점심 식사 후",
   "점심 식사 전",
   "교대 전",
   "매주 월요일",
   "after는 시간상 뒤를 뜻한다."
  ]
 ],
 "basic-math": [
  [
   "한 묶음에 부품 8개가 있다. 5묶음에서 6개를 쓴 뒤 남은 개수는?",
   "34개",
   "40개",
   "46개",
   "30개",
   "8 × 5 − 6 = 34이다."
  ],
  [
   "봉재 2 m에서 75 cm를 잘라 썼다. 절단 손실이 없다면 남은 길이는?",
   "125 cm",
   "25 cm",
   "175 cm",
   "275 cm",
   "2 m는 200 cm이다. 200에서 75를 뺀다."
  ],
  [
   "부품 60개 중 15개를 포장했다. 포장한 비율은?",
   "25%",
   "15%",
   "30%",
   "45%",
   "15를 60으로 나누면 4분의 1이다."
  ]
 ]
};
for(const [k,...item] of [
 [
  "basic-kor",
  "‘입고 물량은 모두 확인했지만 수량 기록은 내일 마친다.’ 내일 할 일은?",
  "수량 기록 마치기",
  "물량 확인 시작",
  "배송차 출발",
  "물건 반품",
  "‘하지만’ 뒤에 내일 할 일이 나온다."
 ],
 [
  "basic-kor",
  "‘조립을 마친 후 검사를 시작한다.’와 순서가 같은 문장은?",
  "먼저 조립하고 다음에 검사한다.",
  "검사를 한 후 조립한다.",
  "두 작업을 동시에 한다.",
  "조립이 끝나기 전에 검사한다.",
  "‘후’는 앞의 행동이 끝난 다음을 뜻한다."
 ],
 [
  "basic-kor",
  "‘기계가 멈추었다. 그래서 작업 시간이 길어졌다.’에서 ‘그래서’의 쓰임은?",
  "원인과 결과 연결",
  "두 대상 비교",
  "구체적 사례 제시",
  "반대 의견 제시",
  "기계가 멈춘 일이 원인이고 시간이 길어진 일이 결과이다."
 ],
 [
  "basic-kor",
  "‘담당자가 부품 수량을 꼼꼼히 확인했다.’에서 확인하는 방식을 나타내는 말은?",
  "꼼꼼히",
  "담당자가",
  "수량을",
  "확인했다",
  "‘어떻게’에 답하는 부사어를 찾는다."
 ],
 [
  "basic-kor",
  "‘상자를 선반에 올렸다. 그것은 생각보다 무거웠다.’ 올려놓은 물건을 가리키는 ‘그것’은?",
  "상자",
  "선반",
  "공장",
  "무게",
  "앞 문장에서 옮긴 대상은 상자이다."
 ],
 [
  "basic-kor",
  "‘불량품은 빨간 상자에, 양품은 파란 상자에 담는다.’ 검사에 통과한 양품을 둘 곳은?",
  "파란 상자",
  "빨간 상자",
  "두 상자 모두",
  "상자 밖",
  "양품과 대응하는 장소는 파란 상자이다."
 ],
 [
  "basic-kor",
  "‘검사표를 금요일까지 제출해 주세요.’에서 제출 기한을 나타내는 말은?",
  "금요일까지",
  "검사표를",
  "제출해",
  "주세요",
  "‘까지’는 시간의 끝을 나타낸다."
 ],
 [
  "basic-kor",
  "생산일보에 기록할 수 있는 관찰 사실은?",
  "오전 생산량은 86개였다.",
  "기계가 멋있었다.",
  "일이 가장 재미있었다.",
  "내일 주문은 늘 것 같다.",
  "직접 세어 확인한 수량과 느낌이나 예측을 구분한다."
 ],
 [
  "basic-kor",
  "‘작업자는 포장지를 접는다.’에서 동작의 대상은?",
  "포장지를",
  "작업자는",
  "접는다",
  "작업",
  "‘무엇을’에 답하는 말이 목적어이다."
 ],
 [
  "basic-eng",
  "We need three more boxes. 더 필요한 상자는 몇 개인가?",
  "3개",
  "2개",
  "4개",
  "10개",
  "three는 3이고 more는 추가로 필요하다는 뜻이다."
 ],
 [
  "basic-eng",
  "The order is ready for shipment. 주문은 어떤 상태인가?",
  "출하 준비 완료",
  "주문 취소",
  "생산 중단",
  "수량 부족",
  "ready for shipment는 출하할 준비가 되었다는 뜻이다."
 ],
 [
  "basic-eng",
  "Write the date on the label. 라벨에 적을 내용은?",
  "날짜",
  "무게",
  "너비",
  "단가",
  "date는 날짜를 뜻한다."
 ],
 [
  "basic-eng",
  "The blue bin is next to the desk. 파란 통은 어디에 있는가?",
  "책상 옆",
  "책상 위",
  "책상 아래",
  "책상 안",
  "next to는 바로 옆이라는 뜻이다."
 ],
 [
  "basic-eng",
  "The meeting starts at half past nine. 회의 시작 시각은?",
  "9시 30분",
  "9시 정각",
  "8시 30분",
  "10시 30분",
  "half past nine은 9시에서 30분이 지난 시각이다."
 ],
 [
  "basic-eng",
  "Please count the parts again. 부탁한 작업은?",
  "부품을 다시 세기",
  "부품을 버리기",
  "부품을 주문하기",
  "부품을 옮기기",
  "count는 세다, again은 다시라는 뜻이다."
 ],
 [
  "basic-eng",
  "There are no empty boxes. 현재 부족한 물품은?",
  "빈 상자",
  "채운 상자",
  "작업용 장갑",
  "검사 장비",
  "no empty boxes는 빈 상자가 하나도 없다는 뜻이다."
 ],
 [
  "basic-eng",
  "Send the report by Friday. 언제까지 보고서를 보내야 하는가?",
  "금요일까지",
  "목요일까지",
  "수요일까지",
  "월요일까지",
  "기한을 나타내는 by 뒤의 요일을 읽는다."
 ],
 [
  "basic-eng",
  "Which part is longer, A or B? 비교하려는 항목은?",
  "길이",
  "두께",
  "가격",
  "온도",
  "longer는 더 길다는 뜻이다."
 ],
 [
  "basic-math",
  "자재 48개를 6개씩 담을 때 필요한 상자 수는?",
  "8개",
  "6개",
  "7개",
  "9개",
  "48 ÷ 6 = 8이다."
 ],
 [
  "basic-math",
  "오전 9시 35분부터 10시 20분까지 작업했다. 걸린 시간은?",
  "45분",
  "35분",
  "55분",
  "85분",
  "10시까지 25분과 이후 20분을 더한다."
 ],
 [
  "basic-math",
  "한 개에 350원인 부품 6개의 값은?",
  "2,100원",
  "1,800원",
  "2,400원",
  "3,500원",
  "350 × 6 = 2,100이다."
 ],
 [
  "basic-math",
  "오전 12개, 오후 18개, 저녁 15개를 생산했다. 시간대별 평균은?",
  "15개",
  "13개",
  "18개",
  "45개",
  "합계 45를 시간대 수 3으로 나눈다."
 ],
 [
  "basic-math",
  "재고가 120개에서 10% 줄었다. 남은 재고는?",
  "108개",
  "110개",
  "12개",
  "132개",
  "120개의 10%인 12개를 뺀다."
 ],
 [
  "basic-math",
  "0.75 kg짜리 상자 4개의 총질량은?",
  "3 kg",
  "2 kg",
  "3.75 kg",
  "30 kg",
  "0.75 × 4 = 3이다."
 ],
 [
  "basic-math",
  "검사기 1대가 1분에 부품 5개를 검사한다. 같은 속도로 45개를 검사하는 시간은?",
  "9분",
  "5분",
  "8분",
  "40분",
  "검사 수량 45를 분당 수량 5로 나눈다."
 ],
 [
  "basic-math",
  "2.4 m와 85 cm를 더한 길이는 몇 cm인가?",
  "325 cm",
  "109 cm",
  "155 cm",
  "285 cm",
  "240 cm와 85 cm를 더한다."
 ],
 [
  "basic-math",
  "작업대 길이가 1,500 mm이다. 250 mm 구역으로 빈틈없이 나눌 때 구역 수는?",
  "6곳",
  "5곳",
  "7곳",
  "8곳",
  "1,500 ÷ 250 = 6이다."
 ]
])practiceCases[k].push(item);
const topicPairs=key=>allUnits.find(u=>u.id===key)?.pairs||quizPairs[key]||extraPairs[key];
const practiceGroups={exams:['자격증 CBT','cert','자격증별 컴퓨터 기반 연습 시험'],ncs:['NCS','ncs','국가직무능력표준 · 직업기초능력'],basic:['기초 국영수','basic','기초학력 · 문장과 계산']};
const groupKey=k=>({cert:'exams',ncs:'ncs',basic:'basic'})[examTracks[k]?.type];
function examBank(k){
 const out=practiceCases[k].map(([prompt,a,b,c,d,ex])=>({prompt,choices:[a,b,c,d],ex,answer:0,case:true}));
 for(const key of examTracks[k].keys){
  const u=allUnits.find(u=>u.id===key), pairs=topicPairs(key);
  for(let i=0;i<8;i++){
   const [a,b]=pairs[i%4];
   const q=u?question(u,i):{prompt:i<4?b+' — 알맞은 항목은?':'‘'+a+'’에 맞는 설명은?',choices:pairs.map(p=>p[i<4?0:1]),ex:a+' · '+b};
   out.push({...q,answer:i%4})
  }
 }
 for(const key of examTracks[k].keys){
  if(!scenes[key]||key==='scale')continue;
  const u=allUnits.find(u=>u.id===key);if(!u)continue;
  for(const i of ramp(4)){
   const q=trialQuestion(u,{mode:1,i:0,queue:[i+4]});out.push({...q,answer:i,case:true})
  }
 }
 // 기존 시험 기록의 문항 번호는 유지한다.
 for(const key of examTracks[k].keys){
  const row=fieldCases[key];
  if(row&&!out.some(q=>q.prompt===row[0]))out.push({prompt:row[0],choices:row.slice(1,-1),answer:0,ex:row.at(-1),case:true})
 }
 out.push(...labQuestions(labPages[k]||shopCases[k]?k:examTracks[k].parent),...(schoolNCS[k]||[]),...tradeCase(k),...(schoolNCS[k]?newNCS(k):[]),...machinePapers(k));
 return out
}
function validExam(p,k){
 const x=p.cbt;
 if(x==null)return true;
 if(!Object.hasOwn(examTracks,k)||!natural(x.best,100)||!natural(x.rounds)||!natural(x.perfect)||!Array.isArray(x.miss))return false;
 const bank=examBank(k),limit=bank.length-1,list=a=>Array.isArray(a)&&a.length<=limit+1&&a.every(i=>natural(i,limit))&&new Set(a).size===a.length;
 const a=x.run;
 return list(x.miss)&&list(x.mastered||[])&&(!a||(list(a.ids)&&natural(a.index,a.ids.length-1)&&natural(a.seed,0xffffffff)&&Array.isArray(a.picks)&&a.picks.length===a.ids.length&&a.picks.every((i,j)=>i===-1||natural(i,bank[a.ids[j]].choices.length-1))&&list(a.flags)&&typeof a.done==='boolean'&&natural(a.score,a.ids.length)&&natural(a.reward)))
}
function startExam(k,p,n){
 const x=p.cbt??={best:0,rounds:0,perfect:0,miss:[]},bank=examBank(k);
 const seed=Math.floor(Math.random()*4294967296),roll=rnd(seed);
 // 짧은 시험도 현장 사례와 여러 개념을 포함. 같은 쌍의 역방향은 뒤에서 연습한다.
 const start=practiceCases[k].length,cases=toss(ramp(bank.length).filter(i=>bank[i].case),roll),concepts=toss(ramp(examTracks[k].keys.length*4),roll).map(i=>Math.floor(i/4)*8+i%4+start+4*roll(2));
 const count=Math.min(cases.length,Math.ceil(n*.4));
 let ids=n===-1?toss(x.miss,roll):n===0?toss(ramp(bank.length),roll):toss([...cases.slice(0,count),...concepts,...cases.slice(count),...concepts.map(i=>i+((i-start)%8<4?4:-4))].slice(0,n),roll);
 if(n>0){
  const lab=cases.filter(i=>bank[i].lab).sort((i,j)=>Number(!!bank[j].trade)-Number(!!bank[i].trade));
  const select=schoolNCS[k]?curatedNCS(k):[];
  const harder=cases.filter(i=>bank[i].shift||select.includes(bank[i]));
  const variety=[1,2].map(group=>harder.find(i=>bank[i].shift===group)).filter(i=>i!=null);
  const tasks=cases.filter(i=>bank[i].work).slice(0,Math.ceil(n*.6));
  const pool=schoolNCS[k]?[...variety,...lab.slice(0,1),...harder,...lab,...cases,...ids]:[...tasks,...lab.slice(0,1),...ids,...cases];
  ids=toss([...new Set(pool)].slice(0,n),roll)
 }
 if(!ids.length)return;
 x.run={ids,seed,picks:ids.map(()=>-1),index:0,flags:[],done:false,score:0,reward:0,retry:n===-1};
 p.last='#solo/'+k+'/cbt';
 return x.run
}
function gradeExam(k,p){
 const x=p.cbt,r=x.run;
 if(!r||r.done||r.picks.includes(-1))return false;
 const bank=examBank(k),miss=new Set(x.miss),learned=new Set(x.mastered||[]);
 r.ids.forEach((id,i)=>{if(r.picks[i]===bank[id].answer){r.score++;miss.delete(id);learned.add(id)}else miss.add(id)});
 x.miss=[...miss];x.mastered=[...learned];x.rounds++;
 const pct=Math.round(100*r.score/r.ids.length);
 if(!r.retry){x.best=Math.max(x.best,pct);if(pct===100)x.perfect++}
 r.done=true;r.pct=pct;r.reward=2+r.score+(p.active%4===0?personal(p):0);
 p.metal+=r.reward;p.xp+=r.score*3;gainCompanion(p,r.score*3+(p.active%4===2?personal(p):0));p.wins++;
 return true
}
function examControls(k,p){
 const x=p.cbt,r=x?.run,bank=examBank(k),t=examTracks[k],root='#solo/'+k;
 return `<section class="sCard practice"><p class="eyebrow">자체 제작 · 연습 CBT</p><h2>${t.title} 연습실</h2>
 ${skillCard(k)}<p>개념과 현장 사례 ${bank.length}문항 · 정식 시험과 문항 수, 범위가 달라요. 답은 제출 전까지 바꿀 수 있어요.</p>
 <div class="row"><a class="chip" href="${root}/learn">먼저 배우기</a>${outLink('기존 학습 자료', '/'+t.url)}</div>
 ${r?`<a class="prime" href="${root}/cbt">${r.done?'최근 채점표 보기':'이어서 풀기 · '+r.picks.filter(i=>i>=0).length+'/'+r.ids.length}</a>`:''}
 <div class="row">${[5,10,0].map(n=>soloButton('test',n,n?n+'문제':'전체 '+bank.length+'문제',!r&&n===5?'prime':'')).join('')}
 ${x?.miss.length?soloButton('test',-1,'오답 '+x.miss.length+'개 다시 풀기'):''}</div>
 <small>${x?.rounds||0}회 제출 · 최고 ${x?.best||0}점 · 만점 ${x?.perfect||0}회 · 오답 재도전은 최고점에서 제외</small></section>`
}
function learnExam(k,p){
 return `<section class="sCard"><h2>${saveTitle(k)} · 개념 익히기</h2>${examTracks[k].keys.map(key=>`<div>${studyTable(topicPairs(key))}</div>`).join('')}</section>`+examControls(k,p)
}
function testPage(k,p){
 const x=p.cbt,r=x?.run,bank=examBank(k),root='#solo/'+k;
 if(!r)return schoolEntry(k,fieldRows(so))+examControls(k,p);
 const n=r.index,id=r.ids[n],q=bank[id],rest=r.picks.filter(x=>x===-1).length;
 const order=q.fixed?ramp(q.choices.length):toss(ramp(q.choices.length),rnd(intSeed(r.seed+'/'+id)));
 if(r.done)return `<section class="sCard"><p class="eyebrow">${r.retry?'오답 재도전':'연습 시험'} · 채점 완료</p><h1>${r.pct}점　${r.score} / ${r.ids.length}</h1><p>${partnerName(p)} · 과목 도감에 부품 ◆ ${r.reward}개가 쌓였어요.</p>
 <div class="row">${x.miss.length?soloButton('test',-1,'누적 오답 '+x.miss.length+'개 도전','prime'):''}<a class="chip" href="${root}">다른 시험</a><a class="chip" href="${root}/crew">개념 카드 확인</a>${tag("탐험으로",k+"/map")}<a class="chip" href="${root}/games">보너스 게임 ›</a></div>
 ${r.ids.map((j,i)=>{const item=bank[j],ok=r.picks[i]===item.answer;return `<div class="sReview ${ok?'':'wrong'}"><b>${ok?'정답':'오답'}　${i+1}. ${esc(item.prompt)}</b>${caseView(item)}${item.art||''}<p>내 답　${esc(item.choices[r.picks[i]])}</p>${ok?'':'<p>정답　'+esc(item.choices[item.answer])+'</p>'}<small>${esc(item.ex)}</small></div>`}).join('')}</section>`;
 return `<div class="sExam"><section class="sCard"><div class="row"><b>${n+1} / ${r.ids.length}　${q.case?'현장 적용':'개념 확인'}</b>${soloButton('flag',n,r.flags.includes(n)?'★ 표시 해제':'☆ 검토 표시')}</div><h2>${esc(q.prompt)}</h2>${caseView(q)}${q.art||''}
 ${order.map((val,i)=>soloButton('pick',val,'①②③④⑤'[i]+'　'+esc(q.choices[val]),r.picks[n]===val?'sActive':'')).join('')}
 <div class="row">${soloButton('jump',n-1,'이전','',!n)}${soloButton('jump',n+1,'다음 →','prime',n===r.ids.length-1)}
 <a class="chip" href="${root}">중간 저장 후 나가기</a></div></section><section class="sCard"><h3>답안지 · ${rest}문제 남음</h3><div class="sSheet">
 ${r.ids.map((_,i)=>soloButton('jump',i,(r.flags.includes(i)?'★':'')+(i+1),(r.picks[i]>=0?'sAnswered ':'')+(n===i?'sCurrent':''))).join('')}</div>
 <small>초록은 응답 완료 · ★ 다시 볼 문제</small>${rest?soloButton('jump',r.picks.indexOf(-1),'안 푼 문제로'):soloButton('submit',0,'최종 제출 · 채점','prime')}</section></div>`
}
function testAction(k,p,cmd,i){
 if(cmd==='test'){
  if(p.cbt?.run&&!p.cbt.run.done&&!confirm('풀던 시험을 새로 시작할까요? 이미 제출한 시험의 기록은 유지됩니다.'))return;
  if(!startExam(k,p,i))return;
  save(k);if(location.hash===p.last)route();else location.hash=p.last;return
 }
 const a=p.cbt?.run;if(!a||a.done)return;
 if(cmd==='jump'&&natural(i,a.ids.length-1))a.index=i;
 else if(cmd==='flag')a.flags=a.flags.includes(i)?a.flags.filter(n=>n!==i):[...a.flags,i];
 else if(cmd==='pick'&&natural(i,examBank(k)[a.ids[a.index]].choices.length-1))a.picks[a.index]=i;
 else if(cmd==='submit'&&gradeExam(k,p)){ring(true);scrollTo(0,0)}
 else return;
 p.last='#solo/'+k+'/cbt';save(k);paintSolo()
}
