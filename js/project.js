/*
 * project.js : 주소의 #id에 맞는 프로젝트를 그린다
 */
const main = document.getElementById("main");
const WHOLE = new Set(["trans-1", "trans-2", "katte-storm", "katte-erd", "katte-sprint", "watch-board", "watchthis-2", "watch-search", "katte-swagger", "lg-parts", "kspo", "kspo-2", "ocean"]); // 잘리면 안 되는 화면

/* 주소의 #id로 데이터를 찾아 본문을 만든다. 서버의 GET /projects/{id}와 같은 역할이다. */
function render() {
  const i = Math.max(0, CASES.findIndex(c => c.id === location.hash.slice(1))), c = CASES[i], next = CASES[(i + 1) % CASES.length];
  document.title = `${c.name}, ${c.kind} | 정민규`;
  const h = (tag, text) => { const n = el(tag, {}, text); n.dataset.words = ""; return n; };
  const inn = n => { n.dataset.in = ""; return n; };
  const fact = (k, v) => el("div", {}, el("dt", {}, k), el("dd", {}, v));
  main.replaceChildren(
    el("header", { className: "lead" }, el("p", {}, el("span", { className: "tag" }, GROUPS[c.group].name), ` ${c.name}, ${c.kind}`), h("h1", c.head), el("p", {}, c.lead)),
    el("div", { className: "big", id: "big" }, pic(c.img)),
    c.blocks[0][3] === c.img ? el("p", { className: "cap" }, c.blocks[0][4]) : "",
    el("dl", { className: "facts" }, fact("기간", c.period), GROUPS[c.group].start && fact("시작", GROUPS[c.group].start), fact("역할", c.role), fact("함께한 곳", c.team), fact("기술", c.stack)),
    c.videos.length ? el("section", { className: "films" }, h("h2", "영상으로 보기"), filmNote() || "", ...c.videos.map((v, n) => film(v, pic(v[2] || (n ? c.blocks[0][3] : c.img))))) : "",
    FLOWS[c.id] ? el("section", { className: "deep inflow" }, h("h2", "데이터가 지나가는 길"), flowView(c.id)) : "",
    ...c.blocks.map(([k, t, p, img, cap]) => el("section", { className: "block" }, el("small", {}, k), el("div", {}, h("h2", t), inn(el("p", {}, p))),
      img && img !== c.img && inn(el("figure", {}, el("div", { className: WHOLE.has(img) ? "whole" : "" }, pic(img, cap)), el("figcaption", {}, cap))))),
    el("section", { className: "did" }, h("h2", "맡은 일"), el("ul", {}, ...c.did.map(([k, v]) => inn(el("li", {}, el("h3", {}, k), el("p", {}, v)))))),
    c.links.length ? el("div", { className: "more" }, ...c.links.map(l => out(l, "btn line"))) : "",
    el("a", { className: "next", href: `#${next.id}` }, `다음 프로젝트, ${next.name}, ${next.kind}`, el("h2", {}, next.ask)));
  animate(main); scrollTo(0, 0);
}
addEventListener("hashchange", render); render();
onScroll(() => { const b = document.getElementById("big"); if (b) b.style.setProperty("--g", matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.max(0, Math.min(1, (innerHeight * .75 - b.getBoundingClientRect().top) / (innerHeight * .75))).toFixed(3)); });
