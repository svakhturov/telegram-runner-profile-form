// Slide 10, looking back: like dominoes, the last week pushes the others back to day one.
import { each, label, tapDot, tapTarget, thing } from "./drawing.js";
import { clamp, reducedMotion } from "./motion.js";
import { springOf } from "./wobble.js";

const KM = [14, 17, 19, 15, 21, 24, 26, 20, 27, 30, 34, 25]; // one bar a week
const LAST = KM.length - 1;
const LONGEST = KM.indexOf(Math.max(...KM));
const TOTAL = KM.reduce((sum, km) => sum + km);

const UNITS_PER_KM = 3.7;
const BAR_LEFT = 72;
const BAR_GAP = 27.3;
const BAR_WIDTH = 20;

// Angles are in degrees.
const degrees = (radians) => radians * 180 / Math.PI;
const LEAN = degrees(Math.acos(BAR_WIDTH / BAR_GAP)); // lying on the one before
const FIRST_PUSH = 60;
const PULL_UPRIGHT = 90; // how fast a bar's fall speeds up, and how much more the more it leans
const PULL_LEANING = 420;
const FALL_MS = 3200;
const STAND_UP_MS = 700;
const SUBSTEPS = 4;

const dayOne = thing({ x: 24, y: 206, halfWidth: 20 }, `
  <rect x="-20" y="-21" width="40" height="21" rx="4" fill="#17694f"/>
  ${label(0, -6, "Day 1", { color: "#fff", size: 13 })}`);

const bars = each(KM, (km, i) => {
  const height = km * UNITS_PER_KM;
  return thing({ x: BAR_LEFT + i * BAR_GAP, y: 206, halfWidth: 9, className: "week-bar" }, `
    <rect x="-10" y="${-height}" width="${BAR_WIDTH}" height="${height}" rx="3.5"
          fill="${i === LONGEST ? "#ffcf33" : "#7a3f9d"}"/>
    <rect x="4" y="${-height}" width="6" height="${height}" rx="2.5" fill="#0002"/>
    ${label(0, -height - 5, km, { color: "#2d1240" })}
    ${i === LAST ? tapDot(0, -48) : ""}`);
});

const total = `
  <g class="fades-in" data-style="--delay:1.5s">
    ${label(96, 58, `${TOTAL} km`, { color: "#2d1240", size: 38 })}
    ${label(96, 82, "in 12 weeks", { color: "#2d1240", size: 17 })}
  </g>`;

const lastWeek = `
  <text x="376" y="234" text-anchor="end" font-size="13" fill="#fff" pointer-events="none">last week</text>`;

// The whole chart takes the tap.
const chart = tapTarget("Let the weeks fall back to day one", `
  <rect x="4" y="70" width="382" height="140" fill="#0000" pointer-events="all"/>
  ${dayOne}
  ${bars}`);

function lean(bar, angle) {
  bar.spring.fallen = angle;
  bar.spring.draw();
}

// A falling bar speeds up, and may hit the one to its left.
function tip(bar, neighbour, seconds) {
  if (!bar.tipped) return;
  bar.speed += (PULL_UPRIGHT + PULL_LEANING * Math.sin(bar.spring.fallen * Math.PI / 180)) * seconds;
  bar.spring.fallen += bar.speed * seconds;
  if (neighbour) leanOn(bar, neighbour);
  if (bar.spring.fallen > LEAN) { // on the table: a small bounce
    bar.spring.fallen = LEAN;
    bar.speed *= -.22;
  }
}

// It can't go through its neighbour: it pushes it over and rests on it.
function leanOn(bar, neighbour) {
  const most = neighbour.spring.fallen + (1 - neighbour.spring.fallen / LEAN) * bar.touch;
  if (bar.spring.fallen <= most) return;
  if (!neighbour.tipped) Object.assign(neighbour, { tipped: true, speed: Math.max(70, bar.speed * .8) });
  else neighbour.speed = Math.max(neighbour.speed, bar.speed * .9);
  bar.spring.fallen = most;
  bar.speed = Math.min(bar.speed, neighbour.speed);
}

function start(slide) {
  const weeks = [...slide.element.querySelectorAll(".week-bar")].map((element, i) => ({
    spring: springOf(element),
    // how far it leans before it touches the one to its left
    touch: degrees(Math.asin((BAR_GAP - BAR_WIDTH) / (KM[i] * UNITS_PER_KM))),
  }));

  function standUp() {
    const from = weeks.map((bar) => bar.spring.fallen);
    slide.play(STAND_UP_MS, (part) => weeks.forEach((bar, i) => {
      // One after the other, from day one on.
      const up = clamp(part * 2 - i / LAST, 0, 1);
      lean(bar, from[i] * (1 - up * up * (3 - 2 * up)));
    }));
  }

  function topple() {
    if (reducedMotion.matches) {
      weeks.forEach((bar) => lean(bar, LEAN));
      return;
    }
    weeks.forEach((bar, i) => {
      bar.spring.fallen = 0;
      Object.assign(bar, { tipped: i === LAST, speed: i === LAST ? FIRST_PUSH : 0 });
    });
    slide.simulate(FALL_MS, (seconds) => {
      for (let n = 0; n < SUBSTEPS; n++) {
        for (let i = LAST; i >= 0; i--) tip(weeks[i], weeks[i - 1], seconds / SUBSTEPS);
      }
      weeks.forEach((bar) => bar.spring.draw());
    }, () => weeks.forEach((bar) => lean(bar, LEAN)));
  }

  return () => (slide.toggle() ? topple() : standUp());
}

export const lookBack = {
  picture: { sky: "#caa6e0", onTable: chart + total + lastWeek },
  startsOnShake: true,
  start,
};
