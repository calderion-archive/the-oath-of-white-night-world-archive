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
  characters: "인물 도감",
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
    noticeTitle.textContent = sectionNames[section] || "준비 중";
    sectionNotice.classList.add("is-visible");
  });
});

noticeBack.addEventListener("click", () => sectionNotice.classList.remove("is-visible"));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (sectionNotice.classList.contains("is-visible")) {
      sectionNotice.classList.remove("is-visible");
    } else if (currentPage === "toc") {
      closeBook();
    }
  }
});
