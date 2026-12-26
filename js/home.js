/*
 * home.js : 메인 화면
 */
/* 1) 선언문: 스크롤한 비율만큼 앞 낱말부터 켜진다 */
const read = document.getElementById("read"), line = read.querySelector("p");
words(line);
const ws = [...line.querySelectorAll(".w")]; ws.forEach(w => { w.className = "off"; w.replaceChildren(w.textContent); });

/* 2) 지나온 길 */
const ROAD = [
  ["2018", "design", "화면으로 이야기를 전하는 법을 배웠습니다", "홍익대학교에서 영상디자인을 전공했습니다. 사람이 무엇을 먼저 보고 어떻게 이해하는지 생각하는 습관이 여기서 시작됐습니다."],
  ["2021", "vr", "보는 화면을 넘어, 들어가는 세상을 만들었습니다", "DoubleMe에서 VR과 MR 콘텐츠를 개발했습니다. 스타워즈 전시와 서울월드컵경기장 투어처럼 사람들이 직접 걷는 공간을 만들었습니다."],
  ["2025", "data", "세상을 움직이는 데이터가 궁금해졌습니다", "데이터를 보기 좋게 그리는 일이 좋아 백엔드로 왔습니다. 백엔드 과정에서 팀을 이끌며 서비스를 설계했고, 회사에서 해운, 제조, 공공 서비스의 시스템을 개선했습니다."],
  ["지금", "write", "AI와 함께, 더 넓게 보이게 만듭니다", "디자인, 3D, 데이터를 모두 다뤄 본 호기심이 무기입니다. 배운 것을 글로 정리하고, AI와 함께 더 넓은 방법을 찾습니다."]
];
const $ = id => document.getElementById(id);
const jump = (box, i, n) => scrollTo({ top: box.offsetTop + (box.offsetHeight - innerHeight) * (i + .5) / n, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
ROAD.forEach(([y, scene, h, p], i) => {
  const b = el("button", { type: "button" }, y); b.addEventListener("click", () => jump($("road"), i + .35, ROAD.length));
  $("years").append(b); $("steps").append(el("div", { className: "step" }, el("h3", {}, h), el("p", {}, p)));
});
$("stand").innerHTML = character(ROAD.map(r => r[1]));
/* 휠은 한 번에 크게 움직인다. 목표와의 차이를 매 프레임 조금씩 줄여(지수 감쇠) 소품이 부드럽게 따라오게 한다. */
const actor = $("stand").firstElementChild, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let goal = 0, drawn = 0, moving = false;
function act() {
  const gap = goal - drawn; drawn = calm || Math.abs(gap) < .001 ? goal : drawn + gap * .16;
  const i = Math.min(ROAD.length - 1, Math.floor(drawn)), part = drawn - i;
  pose(actor, ROAD[i][1], calm ? 1 : Math.min(1, part / .82)); // 마지막 18%는 완성된 장면을 보여 주는 시간
  moving = drawn !== goal; if (moving) requestAnimationFrame(act);
}
const mark = (box, i, sel = "on") => [...box].forEach((n, k) => n.classList.toggle(sel, k === i));
let at = -1;
onScroll(() => {
  const on = Math.ceil(progress(read) * 1.15 * ws.length);
  ws.forEach((w, i) => w.classList.toggle("off", i >= on));

  goal = progress($("road")) * ROAD.length; if (!moving) { moving = true; requestAnimationFrame(act); }
  const now = Math.min(ROAD.length - 1, Math.floor(goal));
  if (now !== at) {
    at = now; mark($("steps").children, now);
    [...$("years").children].forEach((n, i) => n.setAttribute("aria-current", String(i === now)));
  }
});

/* 3) 데이터가 지나가는 길: 프로젝트를 고르면 그 길을 다시 그린다 */
const byId = id => CASES.find(c => c.id === id), link = id => `project.html#${id}`;
const press = (box, on) => [...box.children].forEach(b => b.setAttribute("aria-pressed", String(b === on)));
/* 실무를 앞에, 팀 프로젝트를 뒤에 두고 묶음 이름으로 나눈다. 버튼은 묶음이 달라도 한 번에 하나만 켜진다. */
const flowButtons = [];
for (const g of ["work", "team"]) {
  const box = el("div", {}, el("p", { className: "tag" }, GROUPS[g].name)), row = el("div", { className: "row" });
  row.setAttribute("role", "group"); row.setAttribute("aria-label", `${GROUPS[g].name} 고르기`);
  CASES.filter(c => c.group === g && FLOWS[c.id]).forEach(c => {
    const b = el("button", { type: "button" }, c.name, el("small", {}, c.kind)); // 이름만으로는 알 수 없으니 종류를 함께 적는다
    b.addEventListener("click", () => { flowButtons.forEach(x => x.setAttribute("aria-pressed", String(x === b))); $("flow").replaceChildren(el("p", { className: "what" }, c.lead), flowView(c.id)); });
    flowButtons.push(b); row.append(b);
  });
  box.append(row); $("flowTabs").append(box);
}
flowButtons[0].click();
$("skills").append(...SKILLS.map(([name, text, id]) => { const li = el("li", {}, el("h3", {}, name), el("p", {}, text), el("a", { href: link(id) }, `${byId(id).name}, ${byId(id).kind}`)); li.dataset.in = ""; return li; }));

/* 4) 프로젝트: 화면을 겹쳐 두고 고른 것만 보인다 */
for (const g of ["work", "team", "xr", "game"]) {
  const h = el("h2", {}, GROUPS[g].title); h.dataset.words = "";
  $(`g-${g}`).append(el("p", { className: "tag" }, GROUPS[g].name), h, el("p", { className: "sub" }, GROUPS[g].text));
}
const FILL = new Set(["postit-wide", "kotodama-1", "kotodama-2"]); // 사진처럼 칸을 가득 채울 그림
function panel(c) {
  const shots = SHOTS[c.id], view = el("div", { className: "view" }, ...shots.map(([name, img, id], i) => { const p = id ? el("div", {}, film([name, id], pic(img))) : pic(img, `${c.name} ${name}`); p.className = `${FILL.has(img) ? "fill" : ""} ${i ? "" : "on"}`; return p; }));
  const picks = el("div", { className: "picks" }); picks.setAttribute("role", "group"); picks.setAttribute("aria-label", `${c.name} 화면 고르기`);
  shots.forEach(([name], i) => {
    const b = el("button", { type: "button", ariaPressed: String(!i) }, name);
    b.addEventListener("click", () => { press(picks, b); 
      [...view.children].forEach((p, k) => {
        p.classList.toggle("on", k === i);
        if (shots[k][2] && k !== i) p.replaceChildren(film([shots[k][0], shots[k][2]], pic(shots[k][1]))); // 다른 화면으로 넘기면 재생하던 영상을 멈춘다
      });
    }); picks.append(b);
  });
  const box = el("article", { className: "panel" }, view, el("div", {}, el("p", { className: "name" }, `${c.name}, ${c.kind}`), el("h3", {}, c.group === "team" ? c.ask : c.head), el("p", {}, c.lead), el("p", { className: "stack" }, c.stack), c.note && el("small", {}, c.note),
    shots.length > 1 ? picks : el("div", { className: "picks" }), el("a", { className: "btn line", href: link(c.id) }, "자세히 보기")));
  box.dataset.in = ""; return box;
}
for (const g of ["work", "team", "game"]) $(`p-${g}`).append(...CASES.filter(c => c.group === g).map(panel));

/* 5) 영상: 큰 화면 하나를 두고, 아래에서 고르면 그 자리에서 재생한다. 맨 앞은 Vivarium이다 */
CASES.filter(c => c.group === "xr").flatMap(c => c.videos.map((v, i) => [c, v, i ? c.blocks[0][3] : c.img])).forEach(([c, v, img], i) => {
  const b = el("button", { type: "button" }, pic(img), el("span", {}, el("b", {}, c.name), `${c.kind}, ${v[0].replace(`${c.name} `, "")}`));
  const show = frame => { press($("reel"), b); $("screen").replaceChildren(...[frame, filmNote(), el("p", {}, el("b", {}, `${c.name}, ${c.kind}.`), ` ${c.head}. `, el("a", { href: link(c.id) }, "프로젝트 보기"))].filter(Boolean)); };
  b.addEventListener("click", () => show(canPlay ? player(v, "play") : film(v, pic(img))));
  $("reel").append(b);
  if (i) return;
  if (!canPlay || calm) return show(film(v, pic(img))); // 움직임을 줄이도록 설정한 사람에게는 저절로 틀지 않는다
  /* 화면에 들어오기 전에는 그림만 두고, 들어오면 플레이어로 바꿔 소리 없이 시작한다 */
  show(el("div", { className: "film" }, pic(img)));
  new IntersectionObserver(([e], me) => {
    if (!e.isIntersecting) return;
    me.disconnect(); if (!$("screen").querySelector("iframe")) show(player(v, "muted"));
  }, { threshold: .35 }).observe($("screen"));
});

/* 6) 글 404개: 점 하나가 글 하나. 주제를 고르면 그 글만 남는다 */
const dots = $("dots"), tags = $("tags");
dots.append(...[...POSTS].map(k => { const d = el("i"); d.dataset.k = k; return d; }));
let picked = "";
const pick = k => { dots.classList.toggle("pick", k !== ""); dots.childNodes.forEach(d => d.classList.toggle("hit", d.dataset.k === k)); };
[1, 2, 3, 4, 5, 0].forEach(k => {
  const id = String(k), b = el("button", { type: "button", ariaPressed: "false" }, `${TOPICS[k]} ${[...POSTS].filter(x => x === id).length}`);
  b.addEventListener("pointerenter", e => e.pointerType === "mouse" && pick(id)); b.addEventListener("pointerleave", () => pick(picked));
  b.addEventListener("click", () => { picked = picked === id ? "" : id; pick(picked); [...tags.children].forEach(t => t.ariaPressed = String(t === b && picked !== "")); });
  tags.append(b);
});
animate();
