/*
 * character.js : 크레용으로 그린 정민규 캐릭터와 네 장면
 *
 * 그림: 몸, 머리, 눈, 입, 팔, 소품을 조각으로 나눠 그린 파일(img/crayon/)을 SVG 안에 겹쳐 놓는다.
 *       조각마다 따로 움직일 수 있어 종이 인형처럼 연기한다. SPRITE는 [x, y, 너비, 높이] 표이다.
 * 움직임: 스크롤한 비율 p(0~1)로 소품과 팔의 위치를 계산한다. 시간이 아니라 스크롤이 기준이라 되돌리면 장면도 되돌아간다.
 * 손맛: 몸과 머리, 팔은 두 번씩 그린 그림을 번갈아 보여 준다. 선이 조금씩 떨려 손으로 그린 만화처럼 보인다.
 */
const { character, pose } = (() => { // 안에서 쓰는 이름이 다른 파일과 겹치지 않게 함수로 감싼다
const SPRITE = {
  armLa: [464.8, 248, 158.4, 397.6], armLb: [464, 246.4, 158.4, 404.8], armRa: [478.4, 245.6, 160.8, 404], armRb: [478.4, 246.4, 160, 399.2], bar0: [980.8, 280.8, 93.6, 144.8], bar1: [1083.2, 208, 92.8, 220], bar2: [1184, 121.6, 95.2, 305.6], bit0: [517.6, 268.8, 64.8, 64.8], bit1: [517.6, 267.2, 64, 65.6], bit2: [519.2, 266.4, 61.6, 66.4], board: [-260, 36, 472, 336], bodya: [324.8, 620, 453.6, 569.6], bodyb: [324, 620, 454.4, 569.6], brows: [415.2, 379.2, 271.2, 34.4], chart: [932.8, 58.4, 403.2, 412.8], cube: [-220, -67.2, 299.2, 296], disk0: [-212, 8, 302.4, 185.6], disk1: [-212, 110.4, 301.6, 191.2], disk2: [-210.4, 214.4, 302.4, 190.4], dots: [436.8, 427.2, 228, 53.6], floor: [-260, 789.6, 1620, 400], gear: [278.4, 352.8, 547.2, 179.2], happy: [418.4, 428, 267.2, 44], heada: [235.2, 25.6, 639.2, 645.6], headb: [231.2, 26.4, 644, 649.6], heart: [1080.8, 109.6, 120.8, 119.2], hill: [-200, 160, 348, 172], laugh: [489.6, 552.8, 120.8, 87.2], moon: [516, 264.8, 68, 67.2], note: [-236.8, -30.4, 382.4, 481.6], pen0: [1085.6, -48, 88, 224], pen1: [1085.6, -50.4, 88, 226.4], pen2: [1084.8, -51.2, 90.4, 226.4], pen3: [1085.6, -48.8, 88, 229.6], pen4: [1086.4, -50.4, 86.4, 230.4], planet: [964.8, -28.8, 371.2, 236], sketch: [-204, 154.4, 362.4, 145.6], sky: [-200, 88, 348, 244], smile: [506.4, 557.6, 88.8, 31.2], star0: [873.6, -184.8, 175.2, 164.8], star1: [1092.8, -124.8, 109.6, 102.4], stick: [504.8, 79.2, 88.8, 229.6], sun: [22.4, 76.8, 128, 96], talk: [932.8, 48, 413.6, 287.2], text0: [-195.2, 44, 263.2, 41.6], text1: [-191.2, 116.8, 299.2, 25.6], text2: [-189.6, 176, 270.4, 26.4], text3: [-188.8, 240.8, 299.2, 23.2], text4: [-192, 300.8, 187.2, 28], text5: [-192.8, 362.4, 283.2, 24.8], wave: [-252, 791.2, 1604, 17.6], way: [-63.2, -198.4, 1230.4, 248.8], wow: [524, 552.8, 53.6, 66.4]
};
const put = (name, cls = "") => { const [x, y, w, h] = SPRITE[name]; return `<image href="${BASE}img/crayon/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`; };
const alive = name => put(name + "a", "one") + put(name + "b", "two");
let uid = 0; // 한 페이지에 여러 번 그려도 mask의 id가 겹치지 않게 붙이는 번호
const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t;
/** 구간: 스크롤이 from일 때 0, to일 때 1이 되는 값 --a를 만들어 안쪽 그림에 넘긴다 */
const during = (from, to, cls, d, more = "") => `<g class="${cls}" style="--a:clamp(0, (var(--p) - ${from}) / ${(to - from).toFixed(3)}, 1);${more}">${d}</g>`;
/** 선을 따라 조금씩 드러낸다. 흰 선이 지나간 자리만 보이게 하는 mask를 쓴다. */
let masks = 0;
const reveal = (from, to, line, width, d) => { const id = `m${uid}-${masks++}`; return during(from, to, "", `<mask id="${id}" maskUnits="userSpaceOnUse" x="-260" y="-240" width="1620" height="1430"><path d="${line}" class="draw" pathLength="1" fill="none" stroke="#fff" stroke-width="${width}"/></mask><g mask="url(#${id})">${d}</g>`); };

/* 연필 끝이 따라가는 길. 소품을 옮긴 만큼(place) 같은 좌표계로 맞춘다. */
const HILL = "M-200 262L-110 160L-36 246L30 186L148 292", RING = "M984 142C1034 210 1270 130 1320 34", WAY = "M-60 10C-30 -200 200 -190 550 -190C900 -190 1080 -200 1130 30";
const place = { design: [-40, 330, .84], write: [-40, 200, .84] };
const at = (scene, d) => { const [x, y, k] = place[scene]; return `<g transform="translate(${x} ${y}) scale(${k})">${d}</g>`; };
const ride = (path, from, to, d) => `<g data-along="${path}" data-from="${from}" data-to="${to}"><g transform="translate(-550 -300)">${d}</g></g>`;

const PROPS = {
  /* 디자인: 크레용이 지나간 자리에 풍경이 그려지고, 크레용 다섯 자루가 펼쳐진다 */
  design: () => at("design", during(0, .1, "pop", put("board")) + during(.48, .62, "fade", put("sky")) + during(.55, .7, "fade", put("hill")) + reveal(.1, .5, HILL, 70, put("sketch")) + during(.62, .74, "pop", put("sun"))) +
    `<g transform="translate(20 190)">${[0, 1, 2, 3, 4].map(i => during(.3 + i * .07, .56 + i * .07, "fan", put("pen" + i), `--t:${i * 24 - 48}deg`)).join("")}</g>`,
  /* XR: 기기를 쓰면 바닥 격자가 다가오고 물체가 떠오른다 */
  vr: () => during(.22, .45, "fade", put("floor") + [0, 1, 2, 3].map(i => `<g class="wave" style="--n:${i}">${put("wave")}</g>`).join("")) +
    during(.28, .52, "pop", `<g class="sway">${put("cube")}</g>`) + during(.4, .64, "pop", put("planet") + ride("ring", .5, 1, put("moon"))),
  /* 데이터: 쌓인 DB에서 나온 데이터가 길을 지나 그래프가 된다 */
  data: () => reveal(.14, .4, WAY, 80, put("way")) + [2, 1, 0].map(i => during((2 - i) * .06, .12 + (2 - i) * .06, "land", put("disk" + i))).join("") +
    [0, 1, 2, 3, 4].map(i => ride("way", .24 + i * .09, .56 + i * .09, put("bit" + i % 3))).join("") + during(.2, .34, "pop", put("chart")) + [0, 1, 2].map(i => during(.46 + i * .13, .7 + i * .13, "grow", put("bar" + i))).join(""),
  /* 기록: 글이 한 줄씩 써지고, 대화와 별이 떠오른다 */
  write: () => at("write", during(0, .1, "pop", put("note")) + [0, 1, 2, 3, 4, 5].map(i => reveal(.1 + i * .09, .19 + i * .09, `M-200 ${65 + i * 62}H130`, 60, put("text" + i))).join("")) +
    during(.62, .74, "pop", put("talk")) + during(.72, .82, "pop", put("heart")) + during(.8, .92, "pop", put("star0")) + during(.86, 1, "pop", put("star1"))
};

/**
 * 장면마다의 연기. p를 받아 자세를 돌려준다.
 * left, right: 팔 각도(0은 아래, 90은 옆, 180은 위)  tip: 크레용 끝이 닿을 곳  move: 몸이 옆으로 움직인 거리
 */
const ACT = {
  design: p => { const t = clamp((p - .1) / .4); return { tip: ["hill", t], left: 14, right: 14 + clamp((p - .5) / .2) * 112, move: mix(-110, 20, t), eyes: p > .74 ? "happy" : "dots", mouth: p > .74 ? "laugh" : "smile" }; },
  vr: p => { const up = clamp(p / .25); return { left: 14 + up * (108 + 18 * Math.sin(p * 16)), right: 14 + up * (108 - 18 * Math.sin(p * 16)), move: 0, eyes: "dots", mouth: p > .22 ? "laugh" : "smile" }; },
  data: p => ({ left: 14, right: 14 + clamp((p - .2) / .5) * 118, move: mix(-20, 0, p), eyes: p > .86 ? "happy" : "dots", mouth: p > .86 ? "laugh" : p > .24 ? "wow" : "smile" }),
  write: p => { const n = Math.min(5.999, clamp((p - .1) / .54) * 6), done = clamp((p - .66) / .12); return { tip: ["line", n], left: 14, right: 14 + done * (102 + 12 * Math.sin(p * 40)), move: mix(-70, 0, done), drop: done, eyes: p > .7 ? "happy" : "dots", mouth: p > .7 ? "laugh" : "smile" }; }
};
const HAND = [395, 800, 480]; // 왼쪽 어깨의 좌표와, 어깨에서 크레용 끝까지의 길이

/** 장면 이름을 하나 또는 여럿 받아 SVG 문자열을 돌려준다. 인물은 한 번만 그리고 장면마다 소품만 바꾼다. */
function character(names) {
  uid++; const list = [].concat(names), face = (k, ks) => ks.map(n => `<g class="${k} ${n}">${put(n)}</g>`).join("");
  return `<svg class="mingyu" data-scene="${list[0]}" viewBox="-260 -240 1620 1430" aria-hidden="true" focusable="false">
    <path class="hill" d="${HILL}"/><path class="ring" d="${RING}"/><path class="way" d="${WAY}"/>
    ${list.map(n => `<g class="only ${n}">${PROPS[n]()}</g>`).join("")}
    <g class="who"><g class="arm l"><g class="stick" transform="translate(0 480)">${put("stick").replace("<image", '<image transform="translate(-550 -300)"')}</g><g transform="translate(-550 -300)">${alive("armL")}</g></g>
      <g class="arm r"><g transform="translate(-550 -300)">${alive("armR")}</g></g>${alive("body")}
      <g class="head">${alive("head")}<g class="turn">${put("brows", "brow")}<g class="look">${face("eyes", ["dots", "happy"])}</g>${face("mouth", ["smile", "laugh", "wow"])}</g>
        <g class="only vr">${during(0, .24, "drop", put("gear"))}</g></g></g></svg>`;
}
/** 장면과 진행도(0~1)를 적용한다. */
function pose(svg, scene, p) {
  const $1 = s => svg.querySelector(s), a = ACT[scene](p), set = (s, t) => $1(s).setAttribute("transform", t);
  svg.dataset.scene = scene; svg.dataset.eyes = a.eyes; svg.dataset.mouth = a.mouth; svg.style.setProperty("--p", p.toFixed(4));
  /* 길 위에서 비율 t에 해당하는 점 */
  const on = (name, t) => { const l = $1("path." + name); return l.getPointAtLength(l.getTotalLength() * clamp(t)); };
  svg.querySelectorAll(`.only.${scene} [data-along]`).forEach(n => { const q = on(n.dataset.along, (p - n.dataset.from) / (n.dataset.to - n.dataset.from)); n.setAttribute("transform", `translate(${q.x} ${q.y})`); });
  set(".who", `translate(${a.move.toFixed(1)} 0)`);
  /* 왼팔: 크레용 끝이 목표에 닿도록 어깨에서 목표까지의 각도(atan2)와 거리로 돌리고 늘인다 */
  let turn = a.left, long = 1;
  if (a.tip) {
    const [name, t] = a.tip, [x0, y0, k] = place[scene], q = name === "line" ? { x: mix(-200, 110, t % 1), y: 65 + (t | 0) * 62 } : on(name, t);
    const dx = q.x * k + x0 - a.move - HAND[0], dy = q.y * k + y0 - HAND[1];
    turn = Math.atan2(-dx, dy) * 180 / Math.PI; long = Math.max(.78, Math.min(1.25, Math.hypot(dx, dy) / HAND[2]));
    const hold = clamp(p / .08) * (1 - (a.drop || 0)); turn = mix(a.left, turn, hold); long = mix(1, long, hold);
  }
  const flip = v => v < 45 ? -1 : 1; // 팔을 내리면 엄지가 몸 쪽을 향하게 뒤집는다
  set(".arm.l", `translate(395 800) rotate(${turn.toFixed(2)}) scale(${flip(turn)} ${long.toFixed(3)})`);
  set(".arm.r", `translate(705 800) rotate(${(-a.right).toFixed(2)}) scale(${flip(a.right)} 1)`);
}
return { character, pose };
})();
