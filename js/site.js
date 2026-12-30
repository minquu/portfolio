/*
 * site.js : 모든 페이지가 함께 쓰는 도구와 움직임
 */
document.documentElement.classList.add("js");
/* 일본어 페이지는 ja/ 폴더 안에 있어 그림을 한 단계 위에서 찾는다. 그림과 동작은 두 언어가 함께 쓴다. */
const LANG = document.documentElement.lang, BASE = LANG === "ko" ? "" : "../";
/** 요소를 만든다. 글은 textContent로 들어가 HTML로 해석되지 않는다. */
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const out = ([text, href], cls = "") => el("a", { href, target: "_blank", rel: "noopener", className: cls }, text);
const pic = (name, alt = "") => el("img", { src: `${BASE}img/${name}.webp`, alt });

/** 이름만으로는 무엇인지 알기 어려워 늘 종류와 함께 적는다. */
const titled = c => `${c.name}${T.comma}${c.kind}`;

/** 제목을 낱말로 나눈다. 띄어쓰기가 없는 일본어는 줄을 바꿔도 되는 곳에 넣어 둔 폭 없는 공백(U+200B)에서 나눈다. 화면 낭독기는 원래 문장을 그대로 읽도록 aria-label에 남긴다. */
function words(node) {
  let i = 0;
  const walk = parent => [...parent.childNodes].forEach(child => {
    if (child.nodeType !== 3) return child.nodeName === "BR" || walk(child);
    child.replaceWith(...child.data.split(/(\s+|\u200b)/).filter(Boolean).map(t => {
      if (!t.trim() || t === "\u200b") return t.trim() || " ";
      const w = el("span", { className: "w" }, el("span", {}, t)); w.style.setProperty("--i", i++); return w;
    }));
  });
  walk(node);
}

/** IntersectionObserver로 화면에 들어온 순간에만 등장 효과를 켠다. 다 켠 요소는 관찰을 끝낸다. */
const watch = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in", "seen"); watch.unobserve(e.target);
}), { threshold: .2, rootMargin: "0px 0px -6% 0px" });
function animate(root = document) {
  root.querySelectorAll("[data-words]").forEach(n => { words(n); watch.observe(n); });
  root.querySelectorAll("[data-in]").forEach(n => watch.observe(n));
}

/**
 * 유튜브 플레이어. 영상이 있는 자리에는 처음부터 유튜브 플레이어를 넣는다.
 * 유튜브는 영상을 넣은 페이지의 주소를 Referer로 확인한다. 파일로 연 페이지(file://)는 이 값을 보낼 수 없어
 * 오류 153이 나므로, 그때만 그림을 보여 주고 유튜브를 새 탭으로 연다.
 */
const canPlay = location.protocol.startsWith("http") && !/claude/.test(location.hostname);
/** start: ""는 누르면 재생, "play"는 바로 재생, "muted"는 소리 없이 바로 재생(브라우저는 소리 있는 자동 재생을 막는다) */
const player = ([title, id], start = "") => el("div", { className: "film" }, el("iframe", {
  title, loading: "lazy", allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", referrerPolicy: "strict-origin-when-cross-origin",
  src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&hl=${LANG}${start && "&autoplay=1"}${start === "muted" ? "&mute=1" : ""}`
}));
/** 영상 한 칸. 재생할 수 있으면 플레이어, 없으면 유튜브로 가는 그림을 돌려준다. */
function film(v, poster) {
  if (canPlay) return player(v);
  const box = out(["", `https://www.youtube.com/watch?v=${v[1]}`], "film");
  box.append(poster, el("span", { className: "btn" }, T.onYoutube(v[0])));
  return box;
}
/** 파일로 열었을 때만 보이는 안내 */
const filmNote = () => location.protocol === "file:" && el("p", { className: "filmnote" }, T.liveServer);

/** 스크롤 이벤트는 자주 오므로 한 프레임에 한 번만 계산한다. */
function onScroll(fn) {
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; fn(); }); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); fn();
}
/* 맨 위에서는 메뉴 바탕을 비우고, 내리면 바탕색이 생긴다. */
onScroll(() => document.querySelector(".top").classList.toggle("solid", scrollY > 24));
/** 구역이 화면을 지나간 비율(0~1) */
function progress(node) { const b = node.getBoundingClientRect(); return Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))); }

/*
 * 언어 버튼: 같은 페이지의 다른 언어로 가는 링크다. 두 언어는 구역의 순서가 같고 길이만 다르므로,
 * 픽셀이 아니라 "몇 번째 구역의 몇 % 지점"을 sessionStorage에 적어 두고 새 페이지에서 그 자리를 찾아간다.
 */
const parts = () => [...document.querySelectorAll("body > header, main > *")];
document.querySelectorAll(".lang a").forEach(a => a.addEventListener("click", () => {
  a.hash = location.hash; // 프로젝트 상세는 #id로 내용을 정하므로 함께 넘긴다
  const all = parts(), i = all.findLastIndex(n => n.getBoundingClientRect().top <= 80);
  if (i < 0) return;
  const b = all[i].getBoundingClientRect();
  sessionStorage.setItem("place", JSON.stringify([i, (80 - b.top) / b.height]));
}));
addEventListener("load", () => {
  const saved = sessionStorage.getItem("place"); if (!saved) return;
  sessionStorage.removeItem("place");
  const [i, part] = JSON.parse(saved), node = parts()[i]; if (!node) return;
  const b = node.getBoundingClientRect();
  scrollTo({ top: scrollY + b.top + b.height * part - 80, behavior: "instant" });
});
