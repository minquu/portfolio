/*
 * list.js : 프로젝트 목록. 묶음과 기술로 걸러 본다.
 * SQL로 쓰면 SELECT * FROM cases WHERE group = ? AND stack LIKE ? 와 같은 일을 배열의 filter로 한다.
 */
const state = { group: "", tech: "" }, list = document.getElementById("list"), byGroup = document.getElementById("byGroup"), byTech = document.getElementById("byTech");
const techs = c => c.stack.split(", ");
/* Set으로 중복을 없앤 기술 이름 목록 */
byTech.append(...[...new Set(CASES.flatMap(techs))].sort().map(t => el("option", { value: t }, t)));
byGroup.append(...[["", T.all], ...Object.entries(GROUPS).map(([k, g]) => [k, g.name])].map(([k, name]) => {
  const b = el("button", { type: "button", ariaPressed: String(k === "") }, name);
  b.addEventListener("click", () => { state.group = k; [...byGroup.children].forEach(x => x.ariaPressed = String(x === b)); show(); });
  return b;
}));
byTech.addEventListener("change", () => { state.tech = byTech.value; show(); });
function show() {
  const hit = CASES.filter(c => (!state.group || c.group === state.group) && (!state.tech || techs(c).includes(state.tech)));
  document.getElementById("count").textContent = hit.length ? T.count(hit.length) : T.none;
  list.replaceChildren(...Object.entries(GROUPS).map(([k, g]) => {
    const items = hit.filter(c => c.group === k);
    return items.length ? el("section", { className: "group" }, el("p", { className: "tag" }, g.name), el("h2", {}, g.title), el("p", { className: "sub" }, g.text),
      el("ul", {}, ...items.map(c => el("li", {}, el("a", { href: `project.html#${c.id}` }, pic(c.img), el("div", {}, el("b", {}, titled(c)), el("h3", {}, c.head), el("p", {}, c.stack)), el("span", {}, c.period)))))) : "";
  }));
}
show(); animate();
