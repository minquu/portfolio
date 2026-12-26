/* about.js : 데이터 장면의 캐릭터를 넣고, 열릴 때 한 번 움직인다 */
const desk = document.getElementById("desk"); desk.innerHTML = character("data");
const began = performance.now(), quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
requestAnimationFrame(function step(now) {
  const p = quick ? 1 : Math.max(0, Math.min(1, (now - began - 300) / 2600));
  pose(desk.firstElementChild, "data", p); if (p < 1) requestAnimationFrame(step);
});
animate();
