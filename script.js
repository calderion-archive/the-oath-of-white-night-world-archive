const lands = [
 {name:"아스테르 제국",type:"EMPIRE",symbol:"☼",summary:"부와 권위를 지닌 대륙의 제국. 황실 문장은 금빛 쌍두독수리와 쌍칼.",detail:"아스테르 제국은 칼데리온의 부유한 강대국이다. 황실과 귀족의 작명에는 von을 사용한다. 황실 문장은 금빛 쌍두독수리와 교차한 쌍칼이다."},
 {name:"프로스트 대공령",type:"INDEPENDENT GRAND DUCHY",symbol:"❄",summary:"북부 마수 최전선. 조공과 봉신 서약 없이 독립을 유지한다.",detail:"프로스트 대공령은 아스테르에 조공을 바치거나 봉신 서약을 맺지 않는다. 대륙 북부의 마수 최전선을 담당하며 제국과는 군사 교류를 유지한다. 문장은 은빛 늑대이며, 귀족 작명에는 von을 사용한다."},
 {name:"아르덴 변경백령",type:"EASTERN MARCH",symbol:"♧",summary:"동부 국경의 자치권을 지닌 변경백령. 너도밤나무와 산맥의 상징.",detail:"아르덴 변경백령은 동부 국경의 자치권을 지닌 영지다. 너도밤나무와 '산맥의 주인'이라는 상징을 사용한다."},
 {name:"로젠하임",type:"WESTERN PLAINS",symbol:"✿",summary:"서부 평야와 교역의 중심. 붉은 장미를 상징으로 삼는다.",detail:"로젠하임은 서부 평야와 교역으로 알려진 지역이다. 붉은 장미가 대표 상징이다."},
 {name:"블랑슈",type:"SOUTHERN DOMAIN",symbol:"❀",summary:"온화한 남부의 영지. 치유와 연보랏빛 상징, 남부의 향기.",detail:"블랑슈는 온화한 남부의 영지로, 치유와 연보랏빛 이미지가 연결된다. 상징 문구는 '남부의 향기'다."},
 {name:"베르카인 왕국",type:"KINGDOM",symbol:"♜",summary:"선거적 계승 요소가 결합된 왕위 계승 체계를 지닌 왕국.",detail:"베르카인 왕국은 헝가리식 선거군주제와 세습 요소를 참고한 왕위 계승 체계를 가진다. 작명은 이름과 성씨 또는 왕조명을 사용하며 de를 일반적으로 붙이지 않는다."},
 {name:"발테른",type:"DUCHY",symbol:"♙",summary:"비옥하고 광대한 영토. 풍요의 백록을 상징한다.",detail:"발테른은 비옥하고 광대한 영토를 지닌 지역이다. 상징은 녹색과 흰색의 사슴, 표어는 '풍요의 백록'이다."},
 {name:"마레노스",type:"MARITIME DOMAIN",symbol:"⚓",summary:"해양 세력. 닻과 푸른 고래, 난파물 권리를 상징한다.",detail:"마레노스는 해양과 항해에 깊이 연결된 세력이다. 닻과 푸른 고래를 상징으로 하며, 난파물 권리(Right of Wreck)와 관련된 설정을 가진다."},
 {name:"아르벨로스 공화국",type:"REPUBLIC",symbol:"⚜",summary:"베네치아를 모티브로 한 공화국. 도제·원로원·대평의회 체계.",detail:"아르벨로스 공화국은 베네치아를 모티브로 한 공화국이다. 도제와 원로원, 대평의회가 존재하며 문장은 하늘색 방패와 황금 사자다. 이름에는 von이나 de를 붙이지 않는다."},
 {name:"슈바르츠발트",type:"REGION",symbol:"♣",summary:"에르노스 강의 발원지로 설정된 지역.",detail:"슈바르츠발트는 에르노스 강의 흐름과 연결되는 지역이다. 구체적인 정치 체계와 세부 지리는 추후 추가할 수 있다."}
];
const people = [
 {name:"루시엘",type:"ASTER · CROWN PRINCE",symbol:"✧",summary:"아스테르의 황태자. 은백색 머리와 푸른 눈, 사파이어의 이미지.",detail:"아스테르 황태자. 생일은 9월 10일. 은백색 머리와 푸른 눈을 지녔으며 사파이어와 별 모티프가 연결된다. 잔을 돌리는 습관이 있다."},
 {name:"카일러스 프로스트",type:"FROST · GRAND DUKE",symbol:"❄",summary:"북부 대공. 검술로 단련된 체격과 흑발, 회흑색 눈.",detail:"프로스트 대공령의 통치자. 흑발과 회흑색 눈, 흑요석 이미지. 북부 마수 전선을 책임지는 인물이며 과묵하고 실전적인 성향으로 구상되어 있다."},
 {name:"세레나 블랑슈",type:"BLANCHE · HEALER",symbol:"❀",summary:"몰락한 백작가의 영애이자 독립적인 치유사.",detail:"20세. 금발과 옅은 보랏빛 눈, 라벤더 이미지. 교회에 종속되지 않은 독립적인 치유사로 활동한다."},
 {name:"이사벨라 로젠하임",type:"ROSENHEIM · NOBLE",symbol:"✿",summary:"붉은 머리와 붉은 눈. 교역·세금 정보에 밝은 인물.",detail:"로젠하임 출신. 붉은 머리와 붉은 눈, 루비와 장미 모티프. 교역 및 세금 정보에 강점을 가진다."},
 {name:"에드리안 발테른",type:"VALTERN · HEIR",symbol:"♙",summary:"백발과 녹안. 차분하고 정돈된 태도, 차와 에메랄드의 이미지.",detail:"발테른 대공가 후계자. 백발과 녹색 눈, 차와 에메랄드가 상징이다. 관계와 자원을 읽고 정중한 태도로 상황을 통제하는 인물로 구상되어 있다."},
 {name:"레오넬 마레노스",type:"MARENOS · DUKE",symbol:"⚓",summary:"28세. 제국 해군 및 해양 기사단과 연결된 인물.",detail:"28세, ESFP 7w8로 설정. 짙은 청록색과 아쿠아마린 이미지. 마레노스 공작이자 제국 해군 및 해양 기사단과 연결된다."},
 {name:"에드윈",type:"MAGE TOWER · MASTER",symbol:"✧",summary:"마탑주. 은발과 보랏빛 눈, 보라색 마법의 이미지.",detail:"마탑의 수장. 은발과 보랏빛 눈을 지녔으며 보라색 마법이 시각적 상징이다."},
 {name:"유리안",type:"CHURCH · HIGH PRIEST",symbol:"✦",summary:"31세 대신관. 강한 신성력과 구휼·신성재판을 담당.",detail:"31세, INFJ 1w2. 강한 신성력을 지닌 대신관으로 제국의 구휼과 신성재판 등을 담당한다. 황실 및 마탑과 동등한 독립 세력인 신전을 대표한다."}
];
function showPage(id){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('selected',b.dataset.page===id));document.getElementById('mainNav').classList.remove('show');window.scrollTo({top:0,behavior:'smooth'});}
document.addEventListener('click',e=>{const p=e.target.closest('[data-page]');if(p){e.preventDefault();showPage(p.dataset.page)}if(e.target.closest('[data-close]'))closeModal()});
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('mainNav').classList.toggle('show'));
function openModal(eyebrow,title,body){document.getElementById('modalEyebrow').textContent=eyebrow;document.getElementById('modalTitle').textContent=title;document.getElementById('modalBody').innerHTML=body;document.getElementById('detailModal').classList.add('open');document.getElementById('detailModal').setAttribute('aria-hidden','false')}
function closeModal(){document.getElementById('detailModal').classList.remove('open');document.getElementById('detailModal').setAttribute('aria-hidden','true')}
function renderLands(filter=''){const list=lands.filter(x=>(x.name+x.type+x.summary).toLowerCase().includes(filter.toLowerCase()));document.getElementById('landCount').textContent=`${list.length} RECORDS`;document.getElementById('landGrid').innerHTML=list.map((x,i)=>`<button class="record-card" data-land="${lands.indexOf(x)}"><span class="record-symbol">${x.symbol}</span><small>${x.type}</small><h3>${x.name}</h3><p>${x.summary}</p></button>`).join('');document.querySelectorAll('[data-land]').forEach(b=>b.addEventListener('click',()=>{const x=lands[+b.dataset.land];openModal(x.type,x.name,`<p>${x.detail}</p><p class="modal-meta">CALDERION · TERRITORIAL RECORD</p>`)}))}
function renderPeople(filter=''){const list=people.filter(x=>(x.name+x.type+x.summary).toLowerCase().includes(filter.toLowerCase()));document.getElementById('peopleCount').textContent=`${list.length} RECORDS`;document.getElementById('peopleGrid').innerHTML=list.map(x=>`<button class="record-card" data-person="${people.indexOf(x)}"><span class="record-symbol">${x.symbol}</span><small>${x.type}</small><h3>${x.name}</h3><p>${x.summary}</p></button>`).join('');document.querySelectorAll('[data-person]').forEach(b=>b.addEventListener('click',()=>{const x=people[+b.dataset.person];openModal(x.type,x.name,`<p>${x.detail}</p><p class="modal-meta">CALDERION · CHARACTER RECORD</p>`)}))}
document.getElementById('landSearch').addEventListener('input',e=>renderLands(e.target.value));
document.getElementById('peopleSearch').addEventListener('input',e=>renderPeople(e.target.value));
renderLands();renderPeople();
