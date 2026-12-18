const coverScene = document.getElementById("coverScene");
const tocScene = document.getElementById("tocScene");
const book = document.getElementById("book");
const gestureHint = document.getElementById("gestureHint");
const leafStack = document.getElementById("leafStack");
const pageHint = document.getElementById("pageHint");
const mapScene = document.getElementById("mapScene");
const charactersScene = document.getElementById("charactersScene");
const chronicle = document.getElementById("chronicle");
const characterDetailScene = document.getElementById("characterDetailScene");
const mobile = window.matchMedia("(max-width: 899px)");
let currentPage = "cover";
let tocLeaf = "intro";
let isAnimating = false;
let leafTimers = [];
let gestureStart = null;
let blockClickUntil = 0;

function clearLeafTimers() {
  leafTimers.forEach(window.clearTimeout);
  leafTimers = [];
}
function later(fn, delay) { leafTimers.push(window.setTimeout(fn, delay)); }
function setTocLeaf(leaf, animate = false) {
  tocLeaf = leaf;
  tocScene.dataset.leaf = leaf;
  const intro = tocScene.querySelector(".toc-left");
  const contents = tocScene.querySelector(".toc-right");
  intro.inert = mobile.matches && leaf !== "intro";
  contents.inert = mobile.matches && leaf !== "contents";
  intro.setAttribute("aria-hidden", String(intro.inert));
  contents.setAttribute("aria-hidden", String(contents.inert));
  pageHint.textContent = mobile.matches && leaf === "intro"
    ? "왼쪽으로 밀어 목차 · 오른쪽으로 밀어 표지"
    : mobile.matches ? "왼쪽으로 밀어 세계 지도 · 오른쪽으로 밀어 이전 장"
    : "왼쪽으로 밀어 세계 지도 · 오른쪽으로 밀어 표지";
  if (animate && mobile.matches) {
    const el = leaf === "intro" ? intro : contents;
    el.getAnimations().forEach(a => a.cancel());
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate([{opacity:.35, transform:"translateX(" + (leaf === "intro" ? "-12px" : "12px") + ")"},{opacity:1,transform:"translateX(0)"}],{duration:240,easing:"ease-out"});
  }
}
function showToc(leaf = "contents") {
  coverScene.classList.add("is-hidden");
  coverScene.setAttribute("aria-hidden", "true");
  tocScene.classList.add("is-visible");
  tocScene.setAttribute("aria-hidden", "false");
  mapScene.hidden = charactersScene.hidden = chronicle.hidden = characterDetailScene.hidden = true;
  currentPage = "toc";
  setTocLeaf(leaf);
}
function openBook() {
  if (isAnimating || currentPage !== "cover") return;
  clearLeafTimers();
  isAnimating = true;
  currentPage = "opening";
  const leaves = [...leafStack.querySelectorAll(".intro-leaf")].reverse();
  leaves.forEach(leaf => leaf.classList.remove("is-turned"));
  book.classList.add("is-opening");
  gestureHint.textContent = "책장을 넘기는 중…";
  later(() => {
    showToc("intro");
    leaves.forEach((leaf, i) => later(() => leaf.classList.add("is-turned"), 180 + i * 360));
    later(() => { isAnimating = false; }, 180 + leaves.length * 360 + 650);
  }, 720);
}
function closeBook() {
  if (isAnimating || currentPage !== "toc") return;
  clearLeafTimers();
  isAnimating = true;
  currentPage = "closing";
  const leaves = [...leafStack.querySelectorAll(".intro-leaf")];
  leaves.forEach((leaf, i) => later(() => leaf.classList.remove("is-turned"), 100 + i * 220));
  later(() => {
    tocScene.classList.remove("is-visible");
    tocScene.setAttribute("aria-hidden", "true");
    coverScene.classList.remove("is-hidden");
    coverScene.setAttribute("aria-hidden", "false");
    book.classList.remove("is-opening");
    gestureHint.textContent = "책을 옆으로 밀거나 터치해 펼치기";
    currentPage = "cover";
    isAnimating = false;
  }, 100 + leaves.length * 220 + 250);
}
function goTo(section) {
  if (isAnimating || currentPage === "cover") return;
  if (section === "toc") {
    showToc("contents");
    return;
  }
  tocScene.classList.remove("is-visible");
  tocScene.setAttribute("aria-hidden", "true");
  mapScene.hidden = section !== "map";
  charactersScene.hidden = section !== "characters";
  characterDetailScene.hidden = true;
  if (section === "characters") setRosterLeaf(0);
  chronicle.hidden = section !== "timeline";
  currentPage = section;
  if (section === "map") requestAnimationFrame(fitMap);
  if (section === "timeline") document.getElementById("chronicle-scroll").focus({preventScroll:true});
}
function turnPage(direction) {
  if (isAnimating) return;
  if (currentPage === "cover") { if (direction > 0) openBook(); return; }
  if (currentPage === "toc") {
    if (mobile.matches && direction > 0 && tocLeaf === "intro") return setTocLeaf("contents", true);
    if (mobile.matches && direction < 0 && tocLeaf === "contents") return setTocLeaf("intro", true);
    return direction > 0 ? goTo("map") : closeBook();
  }
  if (currentPage === "characterDetail") return turnProfile(direction);
  if (currentPage === "characters") {
    if (mobile.matches && direction > 0 && rosterLeaf === 0) return animateCharacterTurn(() => setRosterLeaf(1),1);
    if (mobile.matches && direction < 0 && rosterLeaf === 1) return animateCharacterTurn(() => setRosterLeaf(0),-1);
    return goTo(direction > 0 ? "timeline" : "map");
  }
  if (currentPage === "timeline" && direction < 0) {
    goTo("characters");
    if (mobile.matches) setRosterLeaf(1);
    return;
  }
  const order = ["toc", "map", "characters", "timeline"];
  const next = order[order.indexOf(currentPage) + direction];
  if (next) goTo(next);
}
document.getElementById("openBook").addEventListener("click", openBook);
document.getElementById("backToCover").addEventListener("click", closeBook);
document.getElementById("prevPage").addEventListener("click", () => turnPage(-1));
document.getElementById("nextPage").addEventListener("click", () => turnPage(1));
document.querySelectorAll(".toc-entry").forEach(entry => entry.addEventListener("click", () => goTo(entry.dataset.section)));
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => goTo(button.dataset.go)));
document.getElementById("chronicleBack").addEventListener("click", () => goTo("toc"));
document.getElementById("chroniclePrev").addEventListener("click", () => {goTo("characters"); if(mobile.matches)setRosterLeaf(1);});
mobile.addEventListener("change", () => { setTocLeaf(tocLeaf); setRosterLeaf(rosterLeaf); if (currentPage === "map") fitMap(); });
setTocLeaf("intro");

// Pointer swipes: horizontal drags turn pages; vertical scrolling is untouched.
const experience = document.getElementById("experience");
experience.addEventListener("pointerdown", e => {
  if (!e.isPrimary || e.button !== 0 || isAnimating ||
      e.target.closest(".map-window, .map-tools")) return;
  gestureStart = {id:e.pointerId,x:e.clientX,y:e.clientY};
});
experience.addEventListener("pointerup", e => {
  if (!gestureStart || gestureStart.id !== e.pointerId) return;
  const dx = e.clientX - gestureStart.x, dy = e.clientY - gestureStart.y;
  gestureStart = null;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy)*1.25) return;
  blockClickUntil = performance.now() + 400;
  if(currentPage === "cover") openBook(); else turnPage(dx < 0 ? 1 : -1);
});
experience.addEventListener("pointercancel", () => { gestureStart = null; });
experience.addEventListener("click", e => {
  if (performance.now() < blockClickUntil) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (currentPage === "toc") closeBook();
    else if (currentPage === "characterDetail") returnToRoster();
    else if (["map","characters","timeline"].includes(currentPage)) goTo("toc");
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    if (e.target.closest(".map-window")) return;
    turnPage(e.key === "ArrowRight" ? 1 : -1);
  }
});

/* ==============================
   CALDERION CHRONICLE DATA
   ============================== */

const chronicleData = [

    // WORLD HISTORY

    {
        year: 705,
        date: "",
        type: "history",
        title: "로렌츠 폰 바이스 탄생",
        desc: "훗날 마도공학의 아버지라 불리는 마법학자 로렌츠 폰 바이스가 태어나다."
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
        year: 785,
        date: "",
        type: "history",
        title: "로렌츠 마탑주 은퇴",
        desc: "22년간의 재임을 마치고 마탑주 직위에서 물러나다."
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
        year: 812,
        date: "",
        type: "history",
        title: "오토 황제 즉위",
        desc: "선황 프리드리히 폰 아스테르의 서거 이후 오토 폰 아스테르가 황위를 계승하다."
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
        desc: "에드윈 폰 크뇌펠이 26세의 나이로 마탑주에 취임하다."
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
        birthday: "BIRTHDAY"
    };

    const typeOrder = {
        history: 0,
        birthday: 1,
        event: 2,
        story: 3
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
                filter === "all" || item.type === filter
            )
            .sort((a, b) =>
                a.year - b.year ||
                getDateValue(a) - getDateValue(b) ||
                typeOrder[a.type] - typeOrder[b.type]
            );

        timeline.innerHTML = "";

        let currentYear = null;

        entries.forEach(item => {

            if (currentYear !== item.year) {

                currentYear = item.year;

                const yearHeading = document.createElement("h2");
                yearHeading.className = "chronicle-year";

                yearHeading.textContent =
                    filter === "event" || filter === "birthday"
                        ? "ANNUAL CALENDAR"
                        : `I.Y. ${item.year}`;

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


// Map: contain-fit, bounded zoom/pan, pinch and wheel, independent of page swipes.
const mapWindow = document.getElementById("mapWindow");
const worldMap = document.getElementById("worldMap");
const mapPlaceholder = document.getElementById("mapPlaceholder");
const zoomOut = document.getElementById("zoomOut");
const zoomIn = document.getElementById("zoomIn");
const zoomReset = document.getElementById("zoomReset");
let mapReady = false, scale = 1, tx = 0, ty = 0, fitW = 0, fitH = 0;
let mapSwipe = null;
const pointers = new Map();
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
function drawMap() {
  if (!mapReady || mapScene.hidden) return;
  const maxX = Math.max(0,(fitW*scale-mapWindow.clientWidth)/2);
  const maxY = Math.max(0,(fitH*scale-mapWindow.clientHeight)/2);
  tx = clamp(tx,-maxX,maxX); ty = clamp(ty,-maxY,maxY);
  worldMap.style.transform = `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${scale})`;
  zoomReset.textContent = "맞춤 · " + Math.round(scale*100) + "%";
  zoomOut.disabled = scale <= 1;
  zoomIn.disabled = scale >= 5;
  zoomReset.disabled = scale === 1;
  mapWindow.classList.toggle("is-zoomed",scale>1);
}
function fitMap() {
  if (!mapReady || mapScene.hidden) return;
  const f = Math.min(mapWindow.clientWidth/worldMap.naturalWidth,mapWindow.clientHeight/worldMap.naturalHeight);
  fitW = worldMap.naturalWidth*f; fitH = worldMap.naturalHeight*f;
  worldMap.style.width = fitW+"px"; worldMap.style.height = fitH+"px";
  scale=1; tx=ty=0; pointers.clear(); drawMap();
}
function setZoom(next, x=mapWindow.clientWidth/2, y=mapWindow.clientHeight/2) {
  if (!mapReady) return;
  next=clamp(next,1,5);
  const ratio=next/scale;
  const cx=x-mapWindow.clientWidth/2, cy=y-mapWindow.clientHeight/2;
  tx=cx-(cx-tx)*ratio; ty=cy-(cy-ty)*ratio;
  scale=next; drawMap();
}
function mapLoaded() {
  mapReady=worldMap.naturalWidth>0;
  worldMap.hidden=!mapReady; mapPlaceholder.hidden=mapReady;
  zoomIn.disabled=!mapReady;
  if (mapReady) fitMap();
}
worldMap.addEventListener("load",mapLoaded);
worldMap.addEventListener("error",() => {mapReady=false;worldMap.hidden=true;mapPlaceholder.hidden=false; zoomIn.disabled=zoomOut.disabled=zoomReset.disabled=true;});
if(worldMap.complete) mapLoaded();
zoomOut.addEventListener("click",()=>setZoom(scale/1.25));
zoomIn.addEventListener("click",()=>setZoom(scale*1.25));
zoomReset.addEventListener("click",fitMap);
new ResizeObserver(()=>{if(!mapScene.hidden && mapReady) fitMap();}).observe(mapWindow);
mapWindow.addEventListener("wheel",e=>{
  if(!mapReady) return;
  e.preventDefault();
  const r=mapWindow.getBoundingClientRect();
  setZoom(scale*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top);
},{passive:false});
mapWindow.addEventListener("dblclick",e=>{
  const r=mapWindow.getBoundingClientRect();
  setZoom(scale>1?1:2,e.clientX-r.left,e.clientY-r.top);
});
mapWindow.addEventListener("pointerdown", e=>{
  if(e.button!==0) return;
  if (!pointers.size && scale === 1) mapSwipe = {id:e.pointerId,x:e.clientX,y:e.clientY};
  else mapSwipe = null;
  mapWindow.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
mapWindow.addEventListener("pointermove",e=>{
  if(!mapReady || !pointers.has(e.pointerId)) return;
  const old=pointers.get(e.pointerId);
  const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];
  if(other){
    const oldDistance=Math.hypot(old.x-other.x,old.y-other.y);
    const newDistance=Math.hypot(e.clientX-other.x,e.clientY-other.y);
    const r=mapWindow.getBoundingClientRect();
    if(oldDistance>0) setZoom(scale*newDistance/oldDistance,(old.x+other.x)/2-r.left,(old.y+other.y)/2-r.top);
    tx+=(e.clientX-old.x)/2;ty+=(e.clientY-old.y)/2;
  } else if(scale>1) { tx+=e.clientX-old.x;ty+=e.clientY-old.y; }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drawMap();
});
mapWindow.addEventListener("pointerup",e=>{
  if(mapSwipe && mapSwipe.id === e.pointerId && scale === 1 && pointers.size === 1){
    const dx=e.clientX-mapSwipe.x,dy=e.clientY-mapSwipe.y;
    if(Math.abs(dx)>=55 && Math.abs(dx)>Math.abs(dy)*1.25) {
      blockClickUntil=performance.now()+400;
      turnPage(dx<0?1:-1);
    }
  }
  mapSwipe=null; pointers.delete(e.pointerId);
});
["pointercancel","lostpointercapture"].forEach(type=>mapWindow.addEventListener(type,e=>{mapSwipe=null; pointers.delete(e.pointerId);}));

mapWindow.addEventListener("keydown",e=>{
  if(!mapReady) return;
  if(e.key==="+" || e.key==="=") setZoom(scale*1.25);
  else if(e.key==="-") setZoom(scale/1.25);
  else if(e.key==="0") fitMap();
  else if(e.key==="ArrowLeft") tx+=40;
  else if(e.key==="ArrowRight") tx-=40;
  else if(e.key==="ArrowUp") ty+=40;
  else if(e.key==="ArrowDown") ty-=40;
  else return;
  e.preventDefault(); drawMap();
});


// Character roster and individual pages.
const characterSpread = document.getElementById("characterSpread");
const profilePaper = document.getElementById("profilePaper");
const profileContent = document.getElementById("profileContent");
const turnSheet = document.getElementById("characterTurnSheet");
const rosterPrev = document.getElementById("rosterPrev");
const rosterNext = document.getElementById("rosterNext");
let rosterLeaf = 0, selectedCharacter = 0;
const charImage = id => "assets/characters/" + id + ".webp";
function setRosterLeaf(index) {
  rosterLeaf = index;
  characterSpread.dataset.leaf = String(index);
  const left = characterSpread.querySelector(".roster-left");
  const right = characterSpread.querySelector(".roster-right");
  left.inert = mobile.matches && index !== 0;
  right.inert = mobile.matches && index !== 1;
  left.setAttribute("aria-hidden", String(left.inert));
  right.setAttribute("aria-hidden", String(right.inert));
  rosterPrev.textContent = mobile.matches && index === 1 ? "‹ 이전 장" : "‹ 세계 지도";
  rosterNext.textContent = mobile.matches && index === 0 ? "다음 장 ›" : "연표 ›";
}
function renderRoster() {
  characterData.forEach((character, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "portrait-card";
    card.setAttribute("aria-label", character.name + " 상세 페이지");
    const img = document.createElement("img");
    img.src = charImage(character.id);
    img.alt = character.name;
    img.draggable = false;
    const name = document.createElement("span");
    name.textContent = character.short;
    card.append(img, name);
    card.addEventListener("click", () => openProfile(index));
    document.getElementById(index < 4 ? "rosterFirst" : "rosterSecond").append(card);
  });
}
function renderProfile() {
  const c = characterData[selectedCharacter];
  const portrait = document.createElement("div");
  portrait.className = "profile-portrait";
  const img = document.createElement("img");
  img.src = charImage(c.id);
  img.alt = c.name;
  portrait.append(img);
  const content = document.createElement("div");
  content.className = "profile-text";
  const title = document.createElement("h1");
  title.textContent = c.name;
  const roman = document.createElement("p");
  roman.className = "profile-roman";
  roman.textContent = c.roman;
  content.append(title, roman);
  const info = document.createElement("dl");
  info.className = "profile-facts";
  const rows = [["Role",c.role],["Affiliation",c.affiliation],["Age",c.age],["Birthday",c.birthday],["Symbol",c.symbol],["Personality",c.personality]];
  rows.filter(([,value])=>value).forEach(([label,value])=>{
    const dt=document.createElement("dt"), dd=document.createElement("dd");
    dt.textContent=label;dd.textContent=value;info.append(dt,dd);
  });
  content.append(info);
  [["Appearance",c.appearance],["Trait",c.trait],["Duty",c.duty]].filter(([,value])=>value).forEach(([label,value])=>{
    const heading=document.createElement("h2"), p=document.createElement("p");
    heading.textContent=label;p.textContent=value;content.append(heading,p);
  });
  profileContent.replaceChildren(portrait, content);
  profileContent.scrollTop=0;
  document.getElementById("profilePageNumber").textContent = "-" + (8+selectedCharacter) + "-";
  document.getElementById("profilePrev").textContent = selectedCharacter === 0 ? "‹ 목록" : "‹ " + characterData[selectedCharacter-1].short;
  document.getElementById("profileNext").textContent = selectedCharacter === characterData.length-1 ? "목록 ›" : characterData[selectedCharacter+1].short + " ›";
}
function animateCharacterTurn(change,direction) {
  if(isAnimating) return;
  const page=currentPage === "characterDetail" ? profilePaper : characterSpread;
  const rect=page.getBoundingClientRect();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches || !rect.width) {change();return;}
  isAnimating=true;
  Object.assign(turnSheet.style,{left:rect.left+"px",top:rect.top+"px",width:rect.width+"px",height:rect.height+"px",transformOrigin:direction>0?"left center":"right center"});
  turnSheet.hidden=false;
  const sign=direction>0?-1:1;
  const first=turnSheet.animate([{transform:"perspective(1600px) rotateY(0deg)",opacity:0.18},{transform:"perspective(1600px) rotateY("+sign*88+"deg)",opacity:1}],{duration:240,easing:"ease-in",fill:"forwards"});
  first.finished.catch(()=>{}).then(()=>{
    change();
    const second=turnSheet.animate([{transform:"perspective(1600px) rotateY("+sign*88+"deg)",opacity:1},{transform:"perspective(1600px) rotateY("+sign*176+"deg)",opacity:0}],{duration:250,easing:"ease-out",fill:"forwards"});
    second.finished.catch(()=>{}).then(()=>{turnSheet.hidden=true;first.cancel();second.cancel();isAnimating=false;});
  });
}
function openProfile(index) {
  animateCharacterTurn(()=>{
    selectedCharacter=index;
    renderProfile();
    charactersScene.hidden=true;
    characterDetailScene.hidden=false;
    currentPage="characterDetail";
  },1);
}
function returnToRoster(direction=-1) {
  animateCharacterTurn(()=>{
    characterDetailScene.hidden=true;
    charactersScene.hidden=false;
    currentPage="characters";
    setRosterLeaf(selectedCharacter<4?0:1);
    const card=document.querySelector('.portrait-card[aria-label="'+characterData[selectedCharacter].name+' 상세 페이지"]');
    card?.focus({preventScroll:true});
  },direction);
}
function turnProfile(direction) {
  const next=selectedCharacter+direction;
  if(next<0 || next>=characterData.length) return returnToRoster(direction);
  animateCharacterTurn(()=>{selectedCharacter=next;renderProfile();},direction);
}
rosterPrev.addEventListener("click",()=>turnPage(-1));
rosterNext.addEventListener("click",()=>turnPage(1));
document.getElementById("profilePrev").addEventListener("click",()=>turnProfile(-1));
document.getElementById("profileNext").addEventListener("click",()=>turnProfile(1));
document.getElementById("profileBack").addEventListener("click",()=>returnToRoster());
renderRoster();
setRosterLeaf(0);
