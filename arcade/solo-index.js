'use strict';
// 공개 수업 목차의 과목별 요약. 장별 주소는 기존 수업 목록에서 불러온다.
const soloGroups={"forge":"도면·가공","fab":"자동화·반도체","pulse":"전기·전자","port":"설비·운송","lab":"정보·기초","work":"진로·취업"}, soloBooks={
 "drafting": [
  "forge",
  "기초 제도와 도면읽기",
  33,
  113,
  "inspect",
  15
 ],
 "projection": [
  "forge",
  "작도와 투상",
  47,
  200,
  "crane",
  25
 ],
 "drawing-symbols": [
  "forge",
  "기계제도 기호",
  23,
  97,
  "match",
  12
 ],
 "cad": [
  "forge",
  "컴퓨터 지원 설계와 3차원 모델링",
  24,
  113,
  "robot",
  9
 ],
 "3d-printing": [
  "forge",
  "3D프린터 운용",
  19,
  106,
  "memory",
  1
 ],
 "materials": [
  "forge",
  "금속재료시험",
  12,
  55,
  "scale",
  5
 ],
 "heat-treatment": [
  "forge",
  "열처리",
  8,
  36,
  "press",
  6
 ],
 "assembly": [
  "forge",
  "기계수동조립",
  14,
  66,
  "crane",
  5
 ],
 "machine-elements": [
  "forge",
  "기계요소설계",
  14,
  67,
  "wire",
  3
 ],
 "machining": [
  "forge",
  "기계공작법과 절삭가공",
  9,
  62,
  "inspect",
  5
 ],
 "cnc": [
  "forge",
  "컴퓨터 수치제어 가공",
  8,
  143,
  "robot",
  4
 ],
 "welding": [
  "forge",
  "용접",
  7,
  63,
  "press",
  5
 ],
 "smart-factory": [
  "fab",
  "스마트공장",
  21,
  95,
  "robot",
  5
 ],
 "automation": [
  "fab",
  "자동화설비",
  43,
  330,
  "robot",
  17
 ],
 "sequence": [
  "fab",
  "시퀀스 제어",
  14,
  73,
  "signal",
  6
 ],
 "semiconductor": [
  "fab",
  "반도체설비보전",
  11,
  83,
  "inspect",
  10
 ],
 "fluid-power": [
  "fab",
  "공유압",
  34,
  131,
  "wire",
  2
 ],
 "electrical": [
  "pulse",
  "전기기능사 필기",
  7,
  59,
  "wire",
  0
 ],
 "digital-logic": [
  "pulse",
  "디지털 논리 회로",
  10,
  79,
  "press",
  6
 ],
 "electronics": [
  "pulse",
  "전자 회로",
  11,
  105,
  "wire",
  5
 ],
 "electromechanics": [
  "pulse",
  "전자 기계 이론",
  11,
  76,
  "robot",
  3
 ],
 "renewable-energy": [
  "pulse",
  "신재생에너지 발전설비",
  14,
  64,
  "scale",
  0
 ],
 "hvac": [
  "port",
  "공조냉동과 자동제어",
  17,
  110,
  "wire",
  10
 ],
 "gas": [
  "port",
  "가스기능사",
  14,
  146,
  "scale",
  4
 ],
 "drones": [
  "port",
  "드론 제작",
  11,
  51,
  "robot",
  11
 ],
 "airframe": [
  "port",
  "항공기 기체정비",
  12,
  56,
  "inspect",
  5
 ],
 "railway": [
  "port",
  "철도교통안전관리자",
  12,
  68,
  "crane",
  11
 ],
 "railway-transfer": [
  "port",
  "철도 환승 설계실(선택 실습)",
  3,
  9,
  "robot",
  1
 ],
 "computer-skills-1": [
  "lab",
  "컴퓨터활용능력 1급",
  26,
  148,
  "press",
  5
 ],
 "computer-skills-2": [
  "lab",
  "컴퓨터활용능력 2급",
  30,
  207,
  "memory",
  5
 ],
 "basic-skills": [
  "lab",
  "국어·영어·수학 기초학력 보충",
  7,
  37,
  "match",
  0
 ],
 "geometry": [
  "lab",
  "수학 도형의 방정식",
  3,
  17,
  "robot",
  0
 ],
 "industry": [
  "lab",
  "공업 일반",
  25,
  143,
  "shop",
  0
 ],
 "itq-hangul": [
  "lab",
  "ITQ 한글",
  11,
  45,
  "inspect",
  0
 ],
 "itq-excel": [
  "lab",
  "ITQ 엑셀",
  10,
  43,
  "scale",
  0
 ],
 "itq-presentation": [
  "lab",
  "ITQ 파워포인트",
  11,
  58,
  "memory",
  0
 ],
 "work-life": [
  "work",
  "성공적인 직업생활",
  10,
  47,
  "shop",
  0
 ],
 "career-ncs": [
  "work",
  "취업과 NCS 직업기초능력",
  9,
  43,
  "scale",
  57
 ],
 "interview": [
  "work",
  "취업 면접",
  3,
  25,
  "match",
  0
 ],
 "social-life": [
  "work",
  "사회생활 준비",
  3,
  17,
  "shop",
  11
 ],
 "ai-steps": [
  "work",
  "단계별 인공지능 활용",
  3,
  17,
  "memory",
  0
 ],
 "ai-literacy": [
  "work",
  "AI 활용 리터러시",
  19,
  53,
  "inspect",
  4
 ],
 "capstone": [
  "work",
  "캡스톤디자인",
  14,
  68,
  "signal",
  0
 ]
};
