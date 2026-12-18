/* Public character profiles. Edit these records as lorebook entries evolve.
   Only verified/previously established details are included; no private story spoilers. */
const characterData = [
  {
    id:"luciel", short:"루시엘", name:"루시엘 폰 아스테르", roman:"Luciel von Aster",
    role:"아스테르 제국 황태자", affiliation:"아스테르 황실", birthday:"9월 10일", symbol:"사파이어 · 과꽃",
    appearance:"백금발, 푸른 눈. 흰색과 짙은 청색을 기본으로 한 금사 장식 황실 예복.",
    trait:"여유로운 미소와 절제된 태도로 속내를 감추는 황위 계승자.",
    duty:"황실의 후계자로서 제국의 정치와 외교에 관여한다."
  },
  {
    id:"cailus", short:"카일러스", name:"카일러스 폰 프로스트", roman:"Cailus von Frost",
    role:"프로스트 대공국 대공", affiliation:"프로스트 대공가", birthday:"1월 24일", symbol:"흑요석 · 은빛 늑대", personality:"ISTP",
    appearance:"흑발, 회흑색 눈. 검술로 단련된 체격과 검은 모피를 두른 제복.",
    trait:"과묵하고 실질적인 판단을 중시하며, 책임과 행동으로 신뢰를 쌓는다.",
    duty:"독립 대공국의 군주이자 북부 마수 최전선의 군사 지휘관."
  },
  {
    id:"serena", short:"세레나", name:"세레나 폰 블랑셰", roman:"Serena von Blanche",
    role:"블랑셰 백작가 영애 · 치유마법 사용자", affiliation:"블랑셰 백작가", birthday:"10월 1일", symbol:"오팔",
    appearance:"금발, 맑은 연보랏빛 눈. 단정하고 청초한 인상.",
    trait:"온화한 인상 속에 올곧은 의지와 당찬 면모를 지닌다.",
    duty:"몰락한 백작가의 영애로서 데뷔탕트를 치렀으며, 신전에 종속되지 않는 독립적인 치유 능력자."
  },
  {
    id:"rosalind", short:"로잘린드", name:"로잘린드 폰 로젠하임", roman:"Rosalind von Rosenheim",
    role:"로젠하임 후작가 영애", affiliation:"로젠하임 후작가", birthday:"7월 15일", symbol:"루비 · 부채",
    appearance:"붉은 머리와 붉은 눈. 장미와 루비 장식을 활용하는 화려하고 우아한 귀족.",
    trait:"당당하고 날카로운 사교적 감각을 지니며 사람과 관계 사이의 흐름을 읽는다.",
    duty:"서부 로젠하임 후작가의 영애로서 제국 사교계에서 활약한다."
  },
  {
    id:"adrian", short:"에드리안", name:"에드리안 폰 발테른", roman:"Adrian von Valtern",
    role:"발테른 공작가 후계자(소공작)", affiliation:"발테른 공작가", birthday:"5월 24일", symbol:"에메랄드 · 차", age:"26세", personality:"ISFJ",
    appearance:"백발, 녹안. 단정한 백색과 녹색의 귀족 예복.",
    trait:"온화하고 세심한 태도를 지니며, 가문과 자신의 책무를 소중히 여긴다.",
    duty:"남부 발테른 공작가의 후계자로서 농업·식량과 영지 경영에 밝다."
  },
  {
    id:"leonel", short:"레오넬", name:"레오넬 폰 마레노스", roman:"Leonel von Marenos",
    role:"마레노스 공작 · 해군 지휘관", affiliation:"마레노스 공작가", birthday:"3월 7일", symbol:"아쿠아마린 · 은빛 닻", age:"28세", personality:"ESFP · 7w8",
    appearance:"깊은 청록빛 머리, 아쿠아마린빛 눈, 햇빛에 그을린 피부.",
    trait:"호쾌하고 친화력이 뛰어나며 현장에서의 실무와 판단에 밝다.",
    duty:"서남부 마레노스 공작령의 통치자로서 해군, 항만, 해양 질서와 해상무역을 관장한다."
  },
  {
    id:"edwin", short:"에드윈", name:"에드윈 폰 크뇌펠", roman:"Edwin von Knopfel",
    role:"마탑주", affiliation:"마탑", birthday:"2월 16일", symbol:"자수정", age:"29세",
    appearance:"은발, 보랏빛 눈. 마법학자의 정복과 자수정 장식.",
    trait:"마력 현상의 원리와 증거를 탐구하는 학술적·분석적 태도.",
    duty:"독립적인 마탑을 이끌며 마법 연구와 마력 이상 현상의 조사에 관여한다."
  },
  {
    id:"yurian", short:"유리안", name:"유리안", roman:"Yurian",
    role:"대신관", affiliation:"신전", birthday:"11월 29일", symbol:"임페리얼 토파즈", age:"32세", personality:"INFJ · 1w2",
    appearance:"금발, 금안. 백색과 금빛의 신전 예복.",
    trait:"온화하면서도 확고한 도덕적 기준과 종교적 책임 의식을 지닌다.",
    duty:"독립적인 신전의 지도자로서 신성재판과 제도적 구휼을 관장하며 황실 신년 축성을 집전한다."
  },
  {
    id:"ilona", short:"일로나", name:"일로나 바토리", roman:"Ilona Báthory",
    role:"베르카인 왕국 외교대신 · 상주 특명전권대사", affiliation:"베르카인 왕국", birthday:"8월 27일", symbol:"페리도트 · 분홍 작약", age:"29세", personality:"ESFJ · 3w2",
    appearance:"더스티 로즈 핑크 헤어, 딥 올리브 그린 아이. 우아한 올리브색 예복.",
    trait:"우아한 사교적 태도와 정교한 관계 조율 능력을 갖춘 외교가.",
    duty:"베르카인 왕국의 외교를 담당하며 제국에 상주하는 특명전권대사로 활동한다."
  },
  {
    id:"perla", short:"페를라", name:"페를라 콘티니", roman:"Perla Contini",
    role:"아르벨로스 공화국 원로원 의원", affiliation:"아르벨로스 공화국", birthday:"6월 26일", symbol:"진주 · 자개 · 황금 나침반", age:"26세", personality:"INTJ · 1w9",
    appearance:"짙은 애시 브라운 머리, 스모키 토파즈빛 눈, 밝은 상아색 피부. 슬레이트 블루와 아이보리, 샴페인 골드 장식의 공식복.",
    trait:"원칙과 장기적 관점을 중시하며 냉철한 분석과 판단을 바탕으로 정책을 검토한다.",
    duty:"대평의회 아래 원로원에서 정책 심의·의결과 행정 실무를 담당한다."
  }
];
