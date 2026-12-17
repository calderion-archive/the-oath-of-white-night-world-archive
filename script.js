const coverScene = document.getElementById("coverScene");
const tocScene = document.getElementById("tocScene");
const book = document.getElementById("book");
const openBookButton = document.getElementById("openBook");
const gestureHint = document.getElementById("gestureHint");
const backToCoverButton = document.getElementById("backToCover");
const sectionNotice = document.getElementById("sectionNotice");
const noticeTitle = document.getElementById("noticeTitle");
const noticeBack = document.getElementById("noticeBack");

let isOpening = false;
let touchStartX = null;
let touchStartY = null;

function openBook() {
  if (isOpening || tocScene.classList.contains("is-visible")) return;
  isOpening = true;
  book.classList.add("is-opening");
  gestureHint.textContent = "기록을 펼치는 중…";

  window.setTimeout(() => {
    coverScene.classList.add("is-hidden");
    tocScene.classList.add("is-visible");
    tocScene.setAttribute("aria-hidden", "false");
    coverScene.setAttribute("aria-hidden", "true");
    isOpening = false;
  }, 900);
}

function closeBook() {
  sectionNotice.classList.remove("is-visible");
  tocScene.classList.remove("is-visible");
  tocScene.setAttribute("aria-hidden", "true");
  coverScene.classList.remove("is-hidden");
  coverScene.setAttribute("aria-hidden", "false");
  book.classList.remove("is-opening");
  gestureHint.textContent = "책을 옆으로 밀거나 터치해 펼치기";
}

openBookButton.addEventListener("click", openBook);
backToCoverButton.addEventListener("click", closeBook);

coverScene.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}, { passive: true });

coverScene.addEventListener("touchend", (event) => {
  if (touchStartX === null || touchStartY === null) return;
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;
  if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
    openBook();
  }
  touchStartX = null;
  touchStartY = null;
}, { passive: true });

// 데스크톱에서도 표지를 좌우로 드래그해 펼칠 수 있도록 지원합니다.
let pointerStartX = null;
coverScene.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") return;
  pointerStartX = event.clientX;
});
coverScene.addEventListener("pointerup", (event) => {
  if (pointerStartX === null) return;
  const deltaX = event.clientX - pointerStartX;
  if (Math.abs(deltaX) > 65) openBook();
  pointerStartX = null;
});

const sectionNames = {
  map: "세계 지도",
  characters: "인물 도감",
  timeline: "연표"
};

document.querySelectorAll(".toc-entry").forEach((entry) => {
  entry.addEventListener("click", () => {
    const section = entry.dataset.section;
    noticeTitle.textContent = sectionNames[section] || "준비 중";
    sectionNotice.classList.add("is-visible");
  });
});

noticeBack.addEventListener("click", () => {
  sectionNotice.classList.remove("is-visible");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (sectionNotice.classList.contains("is-visible")) {
      sectionNotice.classList.remove("is-visible");
    } else if (tocScene.classList.contains("is-visible")) {
      closeBook();
    }
  }
});
