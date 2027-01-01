// Slide 2, after a run: the watch shows the pace, and the kilometres fly out of it onto a sheet.
import { each, foot, label, movable, runner, sign, tapDot, tapTarget, thing } from "./drawing.js";
import { nudge } from "./wobble.js";

const SHEET_FULL_MS = 1550;
const WATCH = { x: 176, y: 208 };
const SHEET = { x: 300, y: 208 };
// Where the dots start, as seen from the sheet: the middle of the watch's face.
const FACE = { x: WATCH.x - SHEET.x, y: -62 };

// A flag on a pole, black and white squares.
const finishFlag = thing({ x: 36, y: 190, halfWidth: 13 }, `
  <path d="M0 -5V-112" stroke="#5a3a1c" stroke-width="4"/>
  ${foot(13)}
  <g transform="translate(2 -112)">
    <g class="flag-cloth">
      <rect width="44" height="30" fill="#fff"/>
      <rect x="0" y="0" width="11" height="10" fill="#1d2430"/>
      <rect x="11" y="10" width="11" height="10" fill="#1d2430"/>
      <rect x="0" y="20" width="11" height="10" fill="#1d2430"/>
      <rect x="33" y="0" width="11" height="10" fill="#1d2430"/>
      <rect x="22" y="10" width="11" height="10" fill="#1d2430"/>
      <rect x="33" y="20" width="11" height="10" fill="#1d2430"/>
    </g>
  </g>`);

const restingRunner = thing({ x: 98, y: 206, halfWidth: 22 }, runner("#1c5fae"));

const watch = thing({ ...WATCH, halfWidth: 17 }, `
  <rect x="-17" y="-124" width="34" height="124" rx="9" fill="#2b3440"/>
  <circle cy="-62" r="37" fill="#4a5664"/>
  <circle cy="-62" r="31" fill="#0d1218"/>
  <g class="fades-out">
    ${label(0, -59, "8 km", { color: "#ffd95e", size: 19 })}
    ${label(0, -42, "done", { color: "#fff", size: 13 })}
  </g>
  <g class="fades-in" data-style="--delay:.2s">
    ${label(0, -59, "5:52", { color: "#ffd95e", size: 21 })}
    ${label(0, -42, "/km", { color: "#fff", size: 13 })}
  </g>`);

// One dot a kilometre. The number is how many steps it sits below the top of the planned band.
const paceDots = each([5, 4, 2, 3, 1, 0, 1, 0], (stepsDown, km) => {
  const x = -56 + km * 16, y = -61 + stepsDown * 3.4;
  const from = `--from-x:${FACE.x - x}px;--from-y:${FACE.y - y}px`;
  const style = `${from};--delay:${(km * .13).toFixed(2)}s`;
  return movable({ x, y, className: "pace-dot", style }, '<circle r="5.5" fill="#1c5fae"/>');
});

const tick = movable({ x: 66, y: -112, className: "pops-in", style: "--delay:1.5s" }, `
  <circle r="15" fill="#35b35a"/>
  <path d="M-7 0L-2 6L8 -6" fill="none" stroke="#fff" stroke-width="4.5"
        stroke-linecap="round" stroke-linejoin="round"/>`);

const paceSheet = tapTarget("Show the pace of each kilometre", thing({ ...SHEET, halfWidth: 66 }, sign(154, 116, `
  ${label(0, -95, "Pace per km")}
  <!-- the planned pace -->
  <rect x="-68" y="-76" width="136" height="42" rx="4" fill="#bfe8cd"/>
  <g class="fades-in" data-style="--delay:.8s">${label(0, -10, "Plan 5:40–6:10")}</g>
  <g class="fades-out">${label(0, -10, "How did it go?")}</g>
  ${paceDots}
  ${tick}
  ${tapDot(0, -55)}`)));

function showPace(slide) {
  if (slide.toggle()) slide.later(SHEET_FULL_MS, () => nudge(slide.index, 45));
}

export const afterRun = {
  picture: { sky: "#9ed8ec", onTable: finishFlag + restingRunner + watch + paceSheet },
  startsOnShake: true,
  start: (slide) => () => showPace(slide),
};
