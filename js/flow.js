/*
 * flow.js : FLOWS의 단계를 이어진 길로 그리고, 데이터 한 덩어리가 지나가는 모습을 보인다
 *
 * 요청과 응답의 순서를 눈으로 보게 하는 그림이다. 단계를 누르면 자동 진행이 멈추고 그 단계의 설명이 남는다.
 */
function flowView(id) {
  const nodes = FLOWS[id], text = el("p", { className: "told" }), road = el("ol", { className: "flow" });
  road.setAttribute("style", `--n: ${nodes.length}`);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let at = 0, timer = 0;
  const show = k => {
    at = k; text.textContent = nodes[k][2]; road.style.setProperty("--k", k);
    [...road.children].forEach((li, i) => { li.classList.toggle("on", i === k); li.classList.toggle("past", i < k); li.firstChild.setAttribute("aria-pressed", String(i === k)); });
  };
  const stop = () => { clearInterval(timer); timer = 0; };
  nodes.forEach(([name, tech], k) => {
    const b = el("button", { type: "button" }, el("b", {}, name), el("span", {}, tech));
    b.addEventListener("click", () => { eye.disconnect(); stop(); show(k); });
    road.append(el("li", {}, b));
  });
  const box = el("div", { className: "flowbox" }, road, text);
  /* 화면에 보일 때만 움직인다. 화면에서 사라지거나 DOM에서 빠지면 타이머를 멈춰 메모리와 연산을 아낀다. */
  const eye = new IntersectionObserver(([e]) => { stop(); if (e.isIntersecting && !still) timer = setInterval(() => show((at + 1) % nodes.length), 3200); }, { threshold: .4 });
  show(0); eye.observe(box);
  return box;
}
