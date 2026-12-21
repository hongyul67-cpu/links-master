'use strict';
const examTracks={
 "cert-auto": {
  "type": "cert",
  "title": "자동화설비기능사",
  "parent": "automation",
  "keys": [
   "plc",
   "step",
   "contact",
   "hold",
   "interlock",
   "timer"
  ],
  "url": "automation-equipment-exam/"
 },
 "cert-semi": {
  "type": "cert",
  "title": "반도체설비보전기능사",
  "parent": "semiconductor",
  "keys": [
   "wafer",
   "vacuum",
   "measure"
  ],
  "url": "semicon-maintenance-master/"
 },
 "cert-renewable": {
  "type": "cert",
  "title": "신재생에너지발전설비기능사",
  "parent": "renewable-energy",
  "keys": [
   "solar",
   "energy",
   "ohm"
  ],
  "url": "sinjaesaeng-master/"
 },
 "cert-printer": {
  "type": "cert",
  "title": "3D프린터운용기능사",
  "parent": "3d-printing",
  "keys": [
   "print",
   "slice",
   "cad3"
  ],
  "url": "3dprinter-master/"
 },
 "cert-electric": {
  "type": "cert",
  "title": "전기기능사",
  "parent": "electrical",
  "keys": [
   "ohm",
   "net",
   "device",
   "part"
  ],
  "url": "electrician-written-exam/"
 },
 "cert-railway": {
  "type": "cert",
  "title": "철도교통안전관리자",
  "parent": "railway",
  "keys": [
   "rail",
   "train"
  ],
  "url": "cheolgyoan-master/"
 },
 "cert-heat": {
  "type": "cert",
  "title": "열처리기능사",
  "parent": "heat-treatment",
  "keys": [
   "heat",
   "hard",
   "test"
  ],
  "url": "heat-treatment-master/"
 },
 "cert-metal": {
  "type": "cert",
  "title": "금속재료시험기능사",
  "parent": "materials",
  "keys": [
   "hard",
   "test",
   "measure"
  ],
  "url": "metal-materials-master/"
 },
 "cert-com1": {
  "type": "cert",
  "title": "컴퓨터활용능력 1급",
  "parent": "computer-skills-1",
  "keys": [
   "computer-skills-1",
   "itq-excel",
   "office"
  ],
  "url": "comhwal-cbt/"
 },
 "cert-com2": {
  "type": "cert",
  "title": "컴퓨터활용능력 2급",
  "parent": "computer-skills-2",
  "keys": [
   "computer-skills-2",
   "itq-excel",
   "charts"
  ],
  "url": "comhwal2-cbt/"
 },
 "cert-hwp": {
  "type": "cert",
  "title": "ITQ 한글",
  "parent": "itq-hangul",
  "keys": [
   "itq-hangul",
   "docs"
  ],
  "url": "itq-hangul/"
 },
 "cert-sheet": {
  "type": "cert",
  "title": "ITQ 엑셀",
  "parent": "itq-excel",
  "keys": [
   "itq-excel",
   "computer-skills-2",
   "charts"
  ],
  "url": "itq-excel/"
 },
 "cert-ppt": {
  "type": "cert",
  "title": "ITQ 파워포인트",
  "parent": "itq-presentation",
  "keys": [
   "itq-presentation",
   "charts"
  ],
  "url": "itq-powerpoint/"
 },
 "cert-factory": {
  "type": "cert",
  "title": "스마트공장기능사",
  "parent": "smart-factory",
  "keys": [
   "sensor",
   "io",
   "network",
   "factory",
   "plc"
  ],
  "url": "smart-factory-cbt/"
 },
 "cert-gas": {
  "type": "cert",
  "title": "가스기능사",
  "parent": "gas",
  "keys": [
   "gas",
   "gauge"
  ],
  "url": "gas-craftsman-cbt/"
 },
 "cert-train": {
  "type": "cert",
  "title": "철도차량정비기능사",
  "parent": "railway",
  "keys": [
   "train",
   "measure",
   "fit"
  ],
  "url": "railway-general-master/"
 },
 "cert-weld": {
  "type": "cert",
  "title": "용접산업기사",
  "parent": "welding",
  "keys": [
   "weld",
   "arc",
   "wmark"
  ],
  "url": "welding-master/"
 },
 "cert-electronics": {
  "type": "cert",
  "title": "전자산업기사",
  "parent": "electronics",
  "keys": [
   "part",
   "rect",
   "gate",
   "truth"
  ],
  "url": "electronic-circuit-master/"
 },
 "cert-draw": {
  "type": "cert",
  "title": "전산응용기계제도기능사",
  "parent": "drafting",
  "keys": [
   "lines",
   "views",
   "dims",
   "scale",
   "cut",
   "cad2"
  ],
  "url": "domyeon-master/"
 },
 "cert-design": {
  "type": "cert",
  "title": "기계설계산업기사",
  "parent": "machine-elements",
  "keys": [
   "fit",
   "join",
   "drive",
   "geo",
   "thread"
  ],
  "url": "machine-element-master/"
 },
 "cert-lathe": {
  "type": "cert",
  "title": "컴퓨터응용선반기능사",
  "parent": "cnc",
  "keys": [
   "lathe",
   "tool",
   "coord",
   "path",
   "chip"
  ],
  "url": "cnc-master/"
 },
 "cert-mill": {
  "type": "cert",
  "title": "컴퓨터응용밀링기능사",
  "parent": "machining",
  "keys": [
   "mill",
   "tool",
   "coord",
   "path"
  ],
  "url": "machining-master/"
 },
 "cert-fluid": {
  "type": "cert",
  "title": "공유압기능사",
  "parent": "fluid-power",
  "keys": [
   "fluid",
   "valve",
   "step"
  ],
  "url": "pneumatic-master/"
 },
 "cert-tig": {
  "type": "cert",
  "title": "가스텅스텐아크용접기능사",
  "parent": "welding",
  "keys": [
   "tig",
   "weld",
   "wmark"
  ],
  "url": "welding-master/"
 },
 "cert-cnc": {
  "type": "cert",
  "title": "컴퓨터응용가공산업기사",
  "parent": "cnc",
  "keys": [
   "coord",
   "path",
   "chip",
   "tool",
   "fit"
  ],
  "url": "cnc-master/"
 },
 "cert-cool": {
  "type": "cert",
  "title": "공조냉동기계기능사",
  "parent": "hvac",
  "keys": [
   "cool",
   "air",
   "timer"
  ],
  "url": "hvac-master/"
 },
 "ncs-comm": {
  "type": "ncs",
  "title": "의사소통능력",
  "parent": "career-ncs",
  "keys": [
   "comm",
   "docs"
  ],
  "url": "ncs-practice/?area=comm"
 },
 "ncs-math": {
  "type": "ncs",
  "title": "수리능력",
  "parent": "career-ncs",
  "keys": [
   "career-ncs",
   "numbers"
  ],
  "url": "ncs-practice/?area=math"
 },
 "ncs-problem": {
  "type": "ncs",
  "title": "문제해결능력",
  "parent": "career-ncs",
  "keys": [
   "problem",
   "logic"
  ],
  "url": "ncs-practice/?area=problem"
 },
 "ncs-resource": {
  "type": "ncs",
  "title": "자원관리능력",
  "parent": "career-ncs",
  "keys": [
   "resource",
   "social-life"
  ],
  "url": "ncs-practice/?area=resource"
 },
 "ncs-self": {
  "type": "ncs",
  "title": "자기개발능력",
  "parent": "career-ncs",
  "keys": [
   "self",
   "interview"
  ],
  "url": "ncs-practice/?area=self"
 },
 "ncs-relation": {
  "type": "ncs",
  "title": "대인관계능력",
  "parent": "career-ncs",
  "keys": [
   "relation",
   "work-life"
  ],
  "url": "ncs-practice/?area=relation"
 },
 "ncs-info": {
  "type": "ncs",
  "title": "정보능력",
  "parent": "career-ncs",
  "keys": [
   "info",
   "computer-skills-2"
  ],
  "url": "ncs-practice/?area=info"
 },
 "ncs-tech": {
  "type": "ncs",
  "title": "기술능력",
  "parent": "career-ncs",
  "keys": [
   "tech",
   "industry"
  ],
  "url": "ncs-practice/?area=tech"
 },
 "ncs-org": {
  "type": "ncs",
  "title": "조직이해능력",
  "parent": "career-ncs",
  "keys": [
   "org",
   "work-life"
  ],
  "url": "ncs-practice/?area=org"
 },
 "ncs-ethic": {
  "type": "ncs",
  "title": "직업윤리",
  "parent": "career-ncs",
  "keys": [
   "ethic",
   "ethics"
  ],
  "url": "ncs-practice/?area=ethic"
 },
 "basic-kor": {
  "type": "basic",
  "title": "기초 국어",
  "parent": "basic-skills",
  "keys": [
   "kor",
   "word",
   "comm"
  ],
  "url": "gicho-hakryeok-master/?study=kor"
 },
 "basic-eng": {
  "type": "basic",
  "title": "기초 영어",
  "parent": "basic-skills",
  "keys": [
   "basic-skills",
   "eng",
   "eng2"
  ],
  "url": "gicho-hakryeok-master/?study=eng"
 },
 "basic-math": {
  "type": "basic",
  "title": "기초 수학",
  "parent": "basic-skills",
  "keys": [
   "numbers",
   "calc",
   "math2"
  ],
  "url": "gicho-hakryeok-master/?study=math"
 }
};
const extraPairs={
 "office": [
  [
   "정렬",
   "기준 열의 값을 일정한 순서로 재배치"
  ],
  [
   "필터",
   "조건에 맞는 행만 표시"
  ],
  [
   "피벗 테이블",
   "범주별 합계와 개수를 교차 집계"
  ],
  [
   "유효성 검사",
   "셀에 입력할 수 있는 값의 범위 제한"
  ]
 ],
 "charts": [
  [
   "꺾은선형",
   "시간에 따른 추세를 선으로 연결"
  ],
  [
   "원형",
   "전체를 부채꼴로 나누어 구성비 표시"
  ],
  [
   "가로 막대형",
   "항목별 크기를 옆으로 뻗는 막대로 비교"
  ],
  [
   "분산형",
   "두 수치 변수 쌍을 좌표에 점으로 표현"
  ]
 ],
 "docs": [
  [
   "제목",
   "문서가 다루는 주제를 짧게 표시"
  ],
  [
   "수신",
   "문서를 받아야 하는 대상"
  ],
  [
   "본문",
   "전달할 핵심 내용과 요청 사항"
  ],
  [
   "붙임",
   "본문과 함께 별도로 보낸 자료"
  ]
 ],
 "lathe": [
  [
   "척",
   "선반 주축에 달려 공작물을 물고 회전"
  ],
  [
   "심압대",
   "긴 공작물의 반대편 끝을 센터로 지지"
  ],
  [
   "왕복대",
   "베드 안내면을 따라 공구를 이송"
  ],
  [
   "바이트",
   "선삭에 쓰는 한 날의 절삭 공구"
  ]
 ],
 "mill": [
  [
   "엔드밀",
   "원주와 끝면의 날로 홈과 윤곽을 가공"
  ],
  [
   "정면 밀링 커터",
   "넓은 평면을 주축에 수직으로 가공"
  ],
  [
   "바이스",
   "고정 턱과 이동 턱으로 소재를 고정"
  ],
  [
   "분할대",
   "공작물을 일정 각도씩 돌려 위치 결정"
  ]
 ],
 "tig": [
  [
   "텅스텐 전극",
   "비소모성 전극으로 아크 발생"
  ],
  [
   "보호 가스",
   "용융부를 공기와 차단"
  ],
  [
   "용가봉",
   "필요할 때 별도로 공급하는 용접 금속"
  ],
  [
   "노즐",
   "보호 가스가 용접부로 흐르도록 안내"
  ]
 ],
 "comm": [
  [
   "경청",
   "상대의 말을 끝까지 주의해 듣기"
  ],
  [
   "재진술",
   "들은 뜻을 자신의 말로 다시 표현"
  ],
  [
   "확인 질문",
   "납기와 수량이 맞는지 되묻기"
  ],
  [
   "요약",
   "전달받은 여러 내용을 핵심만 줄여 정리"
  ]
 ],
 "numbers": [
  [
   "25%",
   "전체의 4분의 1"
  ],
  [
   "50%",
   "전체의 2분의 1"
  ],
  [
   "75%",
   "전체의 4분의 3"
  ],
  [
   "100%",
   "전체와 같은 양"
  ]
 ],
 "problem": [
  [
   "문제 정의",
   "현재 상태와 목표 사이의 차이를 구체화"
  ],
  [
   "원인 분석",
   "불량이 발생한 이유를 자료에서 탐색"
  ],
  [
   "대안 비교",
   "해결 방법별 비용과 시간을 견줌"
  ],
  [
   "결과 평가",
   "조치 전후 수치로 효과를 확인"
  ]
 ],
 "logic": [
  [
   "역",
   "조건과 결론의 순서를 바꾼 명제"
  ],
  [
   "이",
   "조건과 결론을 각각 부정한 명제"
  ],
  [
   "대우",
   "조건과 결론을 바꾼 뒤 둘 다 부정한 명제"
  ],
  [
   "반례",
   "주장이 항상 참은 아님을 보이는 사례"
  ]
 ],
 "resource": [
  [
   "인적 자원",
   "작업에 투입할 인원과 숙련도"
  ],
  [
   "물적 자원",
   "보유 장비와 원자재"
  ],
  [
   "시간 자원",
   "마감까지 사용 가능한 시간"
  ],
  [
   "예산 자원",
   "지출할 수 있는 금액의 한도"
  ]
 ],
 "self": [
  [
   "자기 이해",
   "자신의 특성과 강점 파악"
  ],
  [
   "목표 설정",
   "달성할 결과와 기한 정하기"
  ],
  [
   "실행 계획",
   "요일별 구체적인 연습량 배분"
  ],
  [
   "자기 점검",
   "계획과 실제 수행 결과 비교"
  ]
 ],
 "relation": [
  [
   "협력",
   "공동 목표를 위해 힘을 모으기"
  ],
  [
   "중재",
   "제삼자가 대립하는 두 쪽의 소통을 돕기"
  ],
  [
   "타협",
   "양쪽이 일부 양보해 중간안을 선택"
  ],
  [
   "위임",
   "다른 사람에게 업무와 필요한 권한을 맡기기"
  ]
 ],
 "info": [
  [
   "수집",
   "필요한 원자료 확보"
  ],
  [
   "분류",
   "공통 속성으로 자료 묶기"
  ],
  [
   "검증",
   "원자료를 대조해 오류 확인"
  ],
  [
   "시각화",
   "추세와 비교 결과를 그림으로 표현"
  ]
 ],
 "tech": [
  [
   "기술 이해",
   "기술이 작동하는 원리 파악"
  ],
  [
   "기술 선택",
   "여러 기술 중 목적에 맞는 방법 결정"
  ],
  [
   "기술 적용",
   "선택한 기술을 실제 공정에 사용"
  ],
  [
   "성능 검토",
   "적용 결과를 목표 수치와 비교"
  ]
 ],
 "org": [
  [
   "비전",
   "조직이 미래에 도달하려는 모습"
  ],
  [
   "조직도",
   "부서와 지휘 관계를 그린 그림"
  ],
  [
   "업무 분장",
   "담당자마다 해야 할 일을 나눔"
  ],
  [
   "결재",
   "권한을 가진 사람이 제출받은 안건을 승인"
  ]
 ],
 "ethic": [
  [
   "정직",
   "실제 측정한 값을 그대로 기록"
  ],
  [
   "책임감",
   "맡은 일을 끝까지 수행하고 결과를 설명"
  ],
  [
   "공정성",
   "같은 기준을 모든 지원자에게 적용"
  ],
  [
   "기밀 유지",
   "허용된 사람에게만 내부 정보를 전달"
  ]
 ],
 "ethics": [
  [
   "성실",
   "정해진 작업을 꾸준히 수행"
  ],
  [
   "협동",
   "서로 다른 역할을 맡아 함께 성과를 냄"
  ],
  [
   "존중",
   "다른 사람의 의견과 인격을 소중히 대함"
  ],
  [
   "배려",
   "상대의 형편을 살펴 불편을 줄여 줌"
  ]
 ],
 "kor": [
  [
   "주어",
   "‘학생이 부품을 검사한다’에서 학생이"
  ],
  [
   "목적어",
   "‘기사가 나사를 조인다’에서 나사를"
  ],
  [
   "서술어",
   "‘기계가 멈추었다’에서 멈추었다"
  ],
  [
   "부사어",
   "‘바퀴가 천천히 돈다’에서 천천히"
  ]
 ],
 "word": [
  [
   "원인",
   "센서가 가려져서 장비가 멈췄을 때 센서가 가려진 일"
  ],
  [
   "결과",
   "비가 와서 배송이 늦었을 때 배송이 늦은 일"
  ],
  [
   "대조",
   "두 대상의 차이점을 중심으로 설명"
  ],
  [
   "예시",
   "구체적인 사례를 들어 설명"
  ]
 ],
 "eng": [
  [
   "open",
   "열다"
  ],
  [
   "close",
   "닫다"
  ],
  [
   "check",
   "확인하다"
  ],
  [
   "replace",
   "교체하다"
  ]
 ],
 "eng2": [
  [
   "before",
   "어떤 시점보다 앞에"
  ],
  [
   "after",
   "어떤 시점보다 뒤에"
  ],
  [
   "between",
   "두 대상 사이에"
  ],
  [
   "under",
   "무엇의 아래에"
  ]
 ],
 "calc": [
  [
   "18",
   "볼트 6개씩 3상자의 총수"
  ],
  [
   "15",
   "부품 20개에서 5개를 뺀 수"
  ],
  [
   "8",
   "32개를 4명에게 똑같이 나눈 한 명의 몫"
  ],
  [
   "24",
   "12개씩 두 묶음의 총수"
  ]
 ],
 "math2": [
  [
   "1 m",
   "100 cm와 같은 길이"
  ],
  [
   "1 kg",
   "1,000 g과 같은 질량"
  ],
  [
   "1 L",
   "1,000 mL와 같은 부피"
  ],
  [
   "1 h",
   "60분과 같은 시간"
  ]
 ]
};
