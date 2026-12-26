const coverScene = document.getElementById("coverScene");
const tocScene = document.getElementById("tocScene");
const book = document.getElementById("book");
const openBookButton = document.getElementById("openBook");
const gestureHint = document.getElementById("gestureHint");
const backToCoverButton = document.getElementById("backToCover");
const sectionNotice = document.getElementById("sectionNotice");
const noticeTitle = document.getElementById("noticeTitle");
const noticeBack = document.getElementById("noticeBack");
const leafStack = document.getElementById("leafStack");

let isAnimating = false;
let gestureStart = null;
let currentPage = "cover";
let leafTimers = [];

const sectionNames = {
  map: "세계 지도",
  characters: "등장인물",
  timeline: "연표"
};

function clearLeafTimers() {
  leafTimers.forEach(window.clearTimeout);
  leafTimers = [];
}

function resetLeaves() {
  clearLeafTimers();
  leafStack.querySelectorAll(".intro-leaf").forEach((leaf) => leaf.classList.remove("is-turned"));
}

function showToc() {
  coverScene.classList.add("is-hidden");
  tocScene.classList.add("is-visible");
  tocScene.setAttribute("aria-hidden", "false");
  coverScene.setAttribute("aria-hidden", "true");
  currentPage = "toc";
  isAnimating = false;
}

function openBook() {
  if (isAnimating || currentPage !== "cover") return;
  isAnimating = true;
  currentPage = "opening";
  book.classList.add("is-opening");
  gestureHint.textContent = "책장을 넘기는 중…";

  // 표지가 열린 뒤 세 장의 속지가 차례로 넘어가며 목차를 드러냅니다.
  leafTimers.push(window.setTimeout(() => {
    showToc();
    const leaves = [...leafStack.querySelectorAll(".intro-leaf")].reverse();
    leaves.forEach((leaf, index) => {
      leafTimers.push(window.setTimeout(() => leaf.classList.add("is-turned"), 180 + index * 360));
    });
    leafTimers.push(window.setTimeout(() => { isAnimating = false; }, 180 + leaves.length * 360 + 650));
  }, 720));
}

function closeBook() {
  if (isAnimating) return;
  isAnimating = true;
  sectionNotice.classList.remove("is-visible");
  currentPage = "closing";

  // 이전 방향으로 속지가 되감기듯 돌아간 뒤 표지가 닫힙니다.
  const leaves = [...leafStack.querySelectorAll(".intro-leaf")];
  leaves.forEach((leaf, index) => {
    leafTimers.push(window.setTimeout(() => leaf.classList.remove("is-turned"), 100 + index * 220));
  });

  const closeDelay = 100 + leaves.length * 220 + 250;
  leafTimers.push(window.setTimeout(() => {
    tocScene.classList.remove("is-visible");
    tocScene.setAttribute("aria-hidden", "true");
    coverScene.classList.remove("is-hidden");
    coverScene.setAttribute("aria-hidden", "false");
    book.classList.remove("is-opening");
    gestureHint.textContent = "책을 옆으로 밀거나 터치해 펼치기";
    currentPage = "cover";
    isAnimating = false;
  }, closeDelay));
}

openBookButton.addEventListener("click", openBook);
backToCoverButton.addEventListener("click", closeBook);

function handleSwipeStart(x, y) {
  gestureStart = { x, y };
}

function handleSwipeEnd(x, y) {
  if (!gestureStart || isAnimating) return;
  const dx = x - gestureStart.x;
  const dy = y - gestureStart.y;
  gestureStart = null;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.25) return;

  if (currentPage === "cover") {
    openBook();
  } else if (currentPage === "toc" && dx < 0) {
    showAtlas();
  } else if (currentPage === "toc" && dx > 0) {
    // 오른쪽으로 밀기 = 이전 장으로 이동(현재 목차에서 표지 방향)
    closeBook();
  }
  // 목차 다음 페이지가 추가되면 dx < 0에 다음 페이지 이동을 연결합니다.
}

coverScene.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  handleSwipeStart(touch.clientX, touch.clientY);
}, { passive: true });
coverScene.addEventListener("touchend", (event) => {
  const touch = event.changedTouches[0];
  handleSwipeEnd(touch.clientX, touch.clientY);
}, { passive: true });
tocScene.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  handleSwipeStart(touch.clientX, touch.clientY);
}, { passive: true });
tocScene.addEventListener("touchend", (event) => {
  const touch = event.changedTouches[0];
  handleSwipeEnd(touch.clientX, touch.clientY);
}, { passive: true });

// 마우스 드래그도 동일한 방향 규칙으로 작동합니다.
[coverScene, tocScene].forEach((scene) => {
  scene.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") return;
    handleSwipeStart(event.clientX, event.clientY);
  });
  scene.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") return;
    handleSwipeEnd(event.clientX, event.clientY);
  });
});

document.querySelectorAll(".toc-entry").forEach((entry) => {
  entry.addEventListener("click", () => {
    const section = entry.dataset.section;
    if (section === "timeline") { showChronicle(); return; }
    if (section === "map") { showAtlas(); return; }
    if (section === "characters") { showCharacters(null, "toc"); return; }
    noticeTitle.textContent = sectionNames[section] || "준비 중";
    sectionNotice.classList.add("is-visible");
  });
});

noticeBack.addEventListener("click", () => sectionNotice.classList.remove("is-visible"));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (currentPage === "chronicle") { hideChronicle(); return; }
    if (currentPage === "map") { if (atlasIsInitial()) hideAtlas(); return; }
    if (currentPage === "house") { backFromHouse(); return; }
    if (currentPage === "characters") { backFromCharacters(); return; }
    if (sectionNotice.classList.contains("is-visible")) {
      sectionNotice.classList.remove("is-visible");
    } else if (currentPage === "toc") {
      closeBook();
    }
  }
});

/* ==============================
   CALDERION CHRONICLE DATA
   ============================== */

const chronicleData = [

    // WORLD HISTORY

    {
        year: null,
        date: "연대 미상",
        type: "history",
        title: "초대 교황 성 베드로",
        desc: "성 베드로(Petrus)가 초기 신앙 공동체와 교단 조직의 기틀을 마련한 인물로 전해지다."
    },
    {
        year: -200,
        date: "약 200년 전",
        type: "history",
        title: "교황청 성립",
        desc: "각지의 신전 조직을 아우르는 중앙 종교기관이 성립하고 교리·성직 체계·종교법이 발전하다."
    },
    {
        year: -80,
        date: "약 80년 전",
        type: "history",
        title: "산크티아 교황령 성립",
        desc: "아우렐리아 반도의 교황청 관할 영토가 독립 신정국가로 성립하다."
    },
    {
        year: 1,
        date: "",
        type: "history",
        title: "아스테르 제국 건국 및 초대 황제 즉위",
        desc: "아우구스트 폰 아스테르가 제국을 건국하고 교황이 집전한 대관식에서 축성을 받아 초대 황제로 즉위하다."
    },
    {
        year: 284,
        date: "",
        type: "history",
        title: "마탑 창립",
        desc: "초대 마탑주 노트케르 폰 아델스브룬이 독립적인 마법 연구기관을 설립하다."
    },
    {
        year: 456,
        date: "",
        type: "history",
        title: "루미나르 마법 아카데미 창립",
        desc: "초대 학장 힐데가르트가 체계적인 전문 마법 교육기관을 설립하다."
    },
    {
        year: 705,
        date: "",
        type: "history",
        title: "로렌츠 폰 바이스 탄생",
        desc: "훗날 마도공학의 아버지라 불리는 마법학자 로렌츠 폰 바이스가 태어나다."
    },
    {
        year: 748,
        date: "",
        type: "history",
        title: "프로스트 사실상 독립 (봉건 의무 정지)",
        desc: "북방 방위를 명분으로 통치 특권을 확대해 온 프로스트 대공령이 잔여 원정 군역과 공납 등 황실에 대한 봉건 의무의 이행을 정지하다. 방위 협력을 개별 합의에 근거한 방식으로 전환하며 사실상 독립하다."
    },
    {
        year: 755,
        date: "",
        type: "history",
        title: "제32대 황제 하인리히 즉위",
        desc: "하인리히 폰 아스테르가 제국의 황위를 계승하다. 프로스트 대공은 새 황제에 대한 봉신 서약과 봉토 재수여를 거부하다."
    },
    {
        year: 762,
        date: "",
        type: "history",
        title: "바이스 마력 순환식 정립",
        desc: "마력의 공급·조절·출력·재순환을 체계화하여 마도공학의 이론적 토대를 마련하다."
    },
    {
        year: 763,
        date: "",
        type: "history",
        title: "로렌츠 마탑주 취임",
        desc: "학술적 업적을 인정받아 마탑주에 취임하다."
    },
    {
        year: 765,
        date: "",
        type: "history",
        title: "발테른 공작령 분봉",
        desc: "하인리히 황제의 형제가 발테른 영지를 하사받아 황실 방계 공작가를 창설하다."
    },
    {
        year: 785,
        date: "",
        type: "history",
        title: "로렌츠 마탑주 은퇴",
        desc: "22년간의 재임을 마치고 마탑주 직위에서 물러나다."
    },
    {
        year: 786,
        date: "",
        type: "history",
        title: "프로스트 대공국 정식 독립",
        desc: "제국회의의 동의를 얻은 하인리히 황제가 프로스트 대공과 인장을 찍은 합의문서를 교환하다. 황실의 봉토 수여권과 봉신 관계 및 제국 제후로서의 권리·의무를 공식 해소하고, 대공가의 독립적 세습 통치권과 영토 경계를 확인하다."
    },
    {
        year: 788,
        date: "",
        type: "history",
        title: "제33대 황제 프리드리히 즉위",
        desc: "하인리히 황제의 아들 프리드리히 폰 아스테르가 황위를 계승하다."
    },
    {
        year: 790,
        date: "",
        type: "history",
        title: "에르노스 대운하 확충",
        desc: "발테른과 마레노스가 공동으로 에르노스 대운하와 수운 시설을 확충하다."
    },
    {
        year: 806,
        date: "",
        type: "history",
        title: "오토 황태자 책봉",
        desc: "오토 폰 아스테르가 제국의 공식 황위 계승자로 책봉되다."
    },
    {
        year: 811,
        date: "",
        type: "history",
        title: "동부 국경 광산 폐쇄",
        desc: "광맥 고갈 및 붕괴 위험을 이유로 아르덴 북부 산맥의 일부 광산이 폐쇄되다."
    },
    {
        year: 811,
        date: "",
        type: "history",
        title: "오토 황태자의 혼인",
        desc: "오토 황태자가 마레노스 공작가의 엘레오노라와 혼인하여 마레노스가 황실 외척이 되다."
    },
    {
        year: 812,
        date: "",
        type: "history",
        title: "제34대 황제 오토 즉위",
        desc: "선황 프리드리히 폰 아스테르의 서거 이후 오토 폰 아스테르가 황위를 계승하다."
    },
    {
        year: 817,
        date: "",
        type: "history",
        title: "이슈트반 왕자 탄생",
        desc: "훗날 베르카인 제1왕자가 되는 이슈트반 바토리가 마리어 바토리와 페르난도 2세 사이에서 태어나다."
    },
    {
        year: 818,
        date: "09.10",
        type: "history",
        title: "루시엘 황태자 탄생",
        desc: "오토 황제와 엘레오노라 황후 사이에서 황실의 장남이 태어나다."
    },
    {
        year: 820,
        date: "",
        type: "history",
        title: "콘라트 황자 탄생",
        desc: "아스테르 황실의 차남 콘라트 폰 아스테르가 태어나다."
    },
    {
        year: 821,
        date: "",
        type: "history",
        title: "마리어 1세 즉위",
        desc: "마리어 바토리가 유력 귀족과 고위 성직자의 동의를 얻어 29세에 베르카인 왕위에 오르다."
    },
    {
        year: 823,
        date: "",
        type: "history",
        title: "알브레히트 마탑주 취임",
        desc: "마법이론 및 결계학의 권위자 알브레히트 폰 아이젠하르트가 마탑주에 취임하다."
    },
    {
        year: 840,
        date: "",
        type: "history",
        title: "알브레히트 마탑주 은퇴",
        desc: "17년간의 재임을 마치고 고령을 이유로 은퇴하다."
    },
    {
        year: 840,
        date: "",
        type: "history",
        title: "에드윈 마탑주 취임",
        desc: "에드윈 폰 크노펠이 26세의 나이로 마탑주에 취임하다."
    },
    {
        year: 841,
        date: "",
        type: "history",
        title: "세레나의 치유마법 개화",
        desc: "치유마법을 개화한 블랑셰 백작영애 세레나가 남부 영지를 중심으로 소규모 구휼 활동에 참여하다."
    },

    // ORIGINAL STORY

    {
        year: 842,
        date: "03.20",
        type: "story",
        label: "PROLOGUE",
        highlight: true,
        title: "황궁 봄 대연회",
        desc: "몰락한 블랑셰 백작가의 영애 세레나가 황궁 대연회장에서 데뷔탕트를 치른다. 백야의 서약, 그 첫 번째 이야기."
    },
    {
        year: 842,
        date: "06~08월",
        sortDate: "06.01",
        type: "story",
        title: "세레나의 치유마법",
        desc: "세레나의 치유 능력이 점차 알려지고, 북부 대공 카일러스와의 관계가 깊어진다."
    },
    {
        year: 842,
        date: "09.25",
        type: "story",
        title: "대규모 마수 남하 사건",
        desc: "북부에서 대규모 마수 무리가 남하하여 국경 일대에 막대한 피해를 입힌다. 아르덴 변경백가의 이름 없는 후계자 역시 희생자 중 한 명으로 기록된다."
    },
    {
        year: 842,
        date: "12.21",
        type: "story",
        title: "고대 마력 근원의 회복",
        desc: "세레나와 카일러스가 고대 마력 근원에 도달한다. 세레나의 치유마법으로 불안정한 마력의 흐름을 안정시킨다."
    },
    {
        year: 842,
        date: "12.21",
        type: "story",
        label: "FINALE",
        highlight: true,
        title: "백야의 서약",
        desc: "건국제를 맞이한 황궁 대연회장. 모든 위기를 함께 극복한 세레나와 카일러스의 사랑이 결실을 맺으며, 이야기는 처음 시작되었던 장소에서 막을 내린다."
    },

    // ANNUAL EVENTS

    {
        year: 842,
        date: "01.06",
        type: "event",
        title: "신년 황실 알현",
        desc: "제국의 신년 공식 알현. 대신관이 황제를 축성한다."
    },
    {
        year: 842,
        date: "03.20",
        type: "event",
        title: "황궁 봄 대연회",
        desc: "새로운 사교 시즌의 시작을 알리는 황실 공식 대연회."
    },
    {
        year: 842,
        date: "04.20",
        type: "event",
        title: "로젠하임 봄꽃 축제",
        desc: "서부의 봄과 개화기를 기념하는 지역 축제."
    },
    {
        year: 842,
        date: "05.03",
        type: "event",
        title: "황실 승마·사냥 대회",
        desc: "제국 귀족들이 승마와 사냥 기량을 겨루는 황실 주관 대회."
    },
    {
        year: 842,
        date: "07.29",
        type: "event",
        title: "마레노스 푸른 항해제",
        desc: "Blue Voyage Festival. 해상무역과 항해의 번영을 기념하는 여름 축제."
    },
    {
        year: 842,
        date: "08.13",
        type: "event",
        title: "황궁 여름 대연회",
        desc: "외국 사절과 제국 귀족들이 참석하는 국제 외교 및 사교 행사."
    },
    {
        year: 842,
        date: "09.10",
        type: "event",
        title: "황태자 탄신 연회",
        desc: "루시엘 폰 아스테르의 탄신을 기념하는 황실 공식 연회."
    },
    {
        year: 842,
        date: "10.02",
        type: "event",
        title: "발테른 수확제",
        desc: "남부의 풍요와 한 해의 수확을 기념하는 지역 축제."
    },
    {
        year: 842,
        date: "10.23",
        type: "event",
        title: "황궁 가을 연회",
        desc: "수확기를 맞이하여 제국 귀족들을 중심으로 개최되는 황실 연회."
    },
    {
        year: 842,
        date: "12.21~27",
        sortDate: "12.21",
        type: "event",
        title: "아스테르 제국 건국제",
        desc: "제국의 건국을 기념하여 7일간 이어지는 국가적 축제."
    },

    // ACADEMIC CALENDAR

    {
        year: 842,
        date: "01.11",
        type: "academy",
        title: "동계학기 강의 재개",
        desc: "건국제·주현절 휴강 종료 후 정규 강의를 재개하다."
    },
    {
        year: 842,
        date: "01.25~30",
        type: "academy",
        title: "동계학기 이론·실기 평가",
        desc: "전공별 이론 및 실기 역량을 평가하다."
    },
    {
        year: 842,
        date: "01.31",
        type: "academy",
        title: "동계학기 종강",
        desc: "동계학기의 정규 교육과정을 마치다."
    },
    {
        year: 842,
        date: "02.01~02월 말",
        type: "academy",
        title: "동계 방학",
        desc: "정규 강의 휴강. 개별 연구 및 학술 활동은 지속 가능하다."
    },
    {
        year: 842,
        date: "03.01",
        type: "academy",
        title: "하계학기 개강",
        desc: "동계 방학을 마치고 하계학기 강의를 시작하다."
    },
    {
        year: 842,
        date: "06.20~29",
        type: "academy",
        title: "하계학기 이론·실기 평가",
        desc: "전공별 이론·실기 평가와 연구 성과 심사를 진행하다."
    },
    {
        year: 842,
        date: "06.30",
        type: "academy",
        title: "하계학기 종강 및 졸업식",
        desc: "해당 학년도의 교육과정을 마치고 졸업식을 거행하다."
    },
    {
        year: 842,
        date: "07.01~09.30",
        type: "academy",
        title: "하계 방학",
        desc: "정규 강의 휴강. 개별 연구, 학술 답사 및 현장실습 가능."
    },
    {
        year: 842,
        date: "10.01",
        type: "academy",
        title: "입학식 및 동계학기 개강",
        desc: "신입생 입학식과 함께 새 학년도가 시작되다."
    },
    {
        year: 842,
        date: "12.16~익년 01.10",
        type: "academy",
        title: "건국제·주현절 휴강",
        desc: "건국제(12월 21~27일)와 주현절(1월 6일)을 포함한 연말연시 휴강."
    },

    // CHARACTER BIRTHDAYS

    {
        year: 842,
        date: "01.24",
        type: "birthday",
        title: "카일러스의 생일",
        desc: "Cailus von Frost · Obsidian"
    },
    {
        year: 842,
        date: "02.16",
        type: "birthday",
        title: "에드윈의 생일",
        desc: "Edwin von Knopfel · Amethyst"
    },
    {
        year: 842,
        date: "03.07",
        type: "birthday",
        title: "레오넬의 생일",
        desc: "Leonel von Marenos · Aquamarine"
    },
    {
        year: 842,
        date: "05.24",
        type: "birthday",
        title: "에드리안의 생일",
        desc: "Adrian von Valtern · Emerald"
    },
    {
        year: 842,
        date: "06.26",
        type: "birthday",
        title: "페를라의 생일",
        desc: "Perla Contini · Pearl"
    },
    {
        year: 842,
        date: "07.15",
        type: "birthday",
        title: "로잘린드의 생일",
        desc: "Rosalind von Rosenheim · Ruby"
    },
    {
        year: 842,
        date: "08.27",
        type: "birthday",
        title: "일로나의 생일",
        desc: "Ilona Báthory · Peridot"
    },
    {
        year: 842,
        date: "09.10",
        type: "birthday",
        title: "루시엘의 생일",
        desc: "Luciel von Aster · Sapphire"
    },
    {
        year: 842,
        date: "10.01",
        type: "birthday",
        title: "세레나의 생일",
        desc: "Serena von Blanche · Opal"
    },
    {
        year: 842,
        date: "11.29",
        type: "birthday",
        title: "유리안의 생일",
        desc: "Yurian · Imperial Topaz"
    }
];


/* ==============================
   TIMELINE RENDERING
   ============================== */

function initChronicle() {

    const root = document.getElementById("chronicle");
    const timeline = document.getElementById("chronicle-timeline");
    const scrollArea = document.getElementById("chronicle-scroll");

    if (!root || !timeline || !scrollArea) return;

    const buttons = root.querySelectorAll(
        ".chronicle-filters button"
    );

    const labels = {
        history: "WORLD HISTORY",
        story: "ORIGINAL STORY",
        event: "ANNUAL EVENT",
        academy: "ACADEMIC SCHEDULE",
        birthday: "BIRTHDAY"
    };

    const typeOrder = {
        history: 0,
        birthday: 1,
        event: 2,
        academy: 3,
        story: 4
    };

    function getDateValue(item) {
        const value = item.sortDate || item.date;

        if (!value) return 0;

        const match = value.match(/^(\d{2})\.(\d{2})/);

        if (!match) return 0;

        return Number(match[1]) * 100 + Number(match[2]);
    }

    function renderChronicle(filter = "all") {

        const entries = chronicleData
            .filter(item =>
                filter === "all" ? (item.type === "history" || item.type === "story") : item.type === filter
            )
            .sort((a, b) =>
                (a.year ?? Number.NEGATIVE_INFINITY) - (b.year ?? Number.NEGATIVE_INFINITY) ||
                getDateValue(a) - getDateValue(b) ||
                typeOrder[a.type] - typeOrder[b.type]
            );

        timeline.innerHTML = "";

        let currentYear = null;

        entries.forEach(item => {

            const yearGroup = item.year === null || item.year < 1 ? "pre-imperial" : item.year;
            if (currentYear !== yearGroup) {

                currentYear = yearGroup;

                const yearHeading = document.createElement("h2");
                yearHeading.className = "chronicle-year";

                yearHeading.textContent =
                    filter === "academy"
                        ? "ACADEMIC CALENDAR"
                        : filter === "event" || filter === "birthday"
                        ? "ANNUAL CALENDAR"
                        : yearGroup === "pre-imperial" ? "PRE-IMPERIAL ERA" : `I.Y. ${item.year}`;

                timeline.appendChild(yearHeading);
            }

            const entry = document.createElement("article");

            entry.className =
                "chronicle-entry" +
                (item.highlight ? " highlight" : "");

            entry.dataset.type = item.type;

            const date = document.createElement("span");
            date.className = "chronicle-date";
            date.textContent = item.date || item.year;

            const category = document.createElement("span");
            category.className = "chronicle-category";
            category.textContent = item.label || labels[item.type];

            const title = document.createElement("h3");
            title.textContent = item.title;

            const description = document.createElement("p");
            description.textContent = item.desc;

            entry.append(date, category, title, description);
            timeline.appendChild(entry);
        });

        scrollArea.scrollTop = 0;
    }

    buttons.forEach(button => {

        button.addEventListener("click", event => {

            event.stopPropagation();

            buttons.forEach(btn =>
                btn.classList.remove("active")
            );

            button.classList.add("active");

            renderChronicle(button.dataset.filter);
        });
    });

    // 연표 내부 스크롤이 책 넘김 이벤트로
    // 전달되는 것을 방지

    scrollArea.addEventListener("wheel", event => {
        event.stopPropagation();
    }, { passive: true });

    scrollArea.addEventListener("touchstart", event => {
        event.stopPropagation();
    }, { passive: true });

    scrollArea.addEventListener("touchmove", event => {
        event.stopPropagation();
    }, { passive: true });

    scrollArea.addEventListener("touchend", event => {
        event.stopPropagation();
    }, { passive: true });

    renderChronicle("all");
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initChronicle
    );
} else {
    initChronicle();
}

function showChronicle() {
  sectionNotice.classList.remove("is-visible");
  tocScene.classList.remove("is-visible");
  tocScene.setAttribute("aria-hidden", "true");
  document.getElementById("chronicle").hidden = false;
  currentPage = "chronicle";
  gestureStart = null;
  document.getElementById("chronicle-scroll").focus({preventScroll:true});
}
function hideChronicle() {
  document.getElementById("chronicle").hidden = true;
  showToc();
  document.querySelector('[data-section="timeline"]').focus({preventScroll:true});
}
document.getElementById("chronicleBack").addEventListener("click", hideChronicle);
