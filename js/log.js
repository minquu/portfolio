/*
 * log.js : 2021년 1월부터 2026년 12월까지 72달의 누적 글 수를 막대로 그린다.
 * 앞에서부터 더해 가는 누적 합(prefix sum)이라 한 번만 훑으면 된다. 시간 복잡도는 O(n)이다.
 */
const chart = document.getElementById("chart"), bars = el("div", { role: "img", ariaLabel: "2021년부터 2026년까지 글이 404개로 늘어난 막대그래프" }), years = el("ol");
let sum = 0;
for (let y = 2021; y <= 2026; y++) {
  for (let m = 1; m <= 12; m++) {
    const n = MONTHS[`${y}${String(m).padStart(2, "0")}`] || 0;
    sum += n;
    const bar = el("i", { className: n ? "wrote" : "", title: `${y}년 ${m}월까지 ${sum}개` }); // 새 글이 있는 달은 진하게
    bar.style.setProperty("--n", sum); bars.append(bar);
  }
  years.append(el("li", {}, el("b", {}, String(y)), `${sum}개`));
}
chart.append(bars, years);
animate();
