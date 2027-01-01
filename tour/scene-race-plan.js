// Slide 5, a plan for your race: Apply drops the runs into the week.
import { each, label, tapDot, tapTarget, thing, WEEKDAYS } from "./drawing.js";
import { nudge } from "./wobble.js";

// When each of the two runs first hits its day, as the drop in tour.css goes.
const RUNS_LAND_MS = [330, 510];

const run = (className, { top, height, distanceY, easyY, distance }) => `
  <g class="${className}">
    <rect x="-22" y="${top}" width="44" height="${height}" rx="5" fill="#ffcf33"/>
    ${label(0, distanceY, distance)}
    ${label(0, easyY, "easy")}
  </g>`;

const RUNS = {
  Tue: run("drops-in", { top: -88, height: 51, distanceY: -66, easyY: -48, distance: "5 km" }),
  Sat: run("drops-in drops-later", { top: -104, height: 67, distanceY: -72, easyY: -54, distance: "8 km" }),
};

const week = each(WEEKDAYS, (day, i) => thing({ x: 36 + i * 53, y: 206, halfWidth: 21 }, `
  <rect x="-23" y="-36" width="46" height="36" rx="5" fill="${RUNS[day] ? "#2467b3" : "#f6ead6"}"/>
  <rect x="-23" y="-7" width="46" height="7" rx="3" fill="#0002"/>
  ${label(0, -14, day, { color: RUNS[day] ? "#fff" : "#3c2a17", size: 15 })}
  ${RUNS[day] ?? ""}`));

function apply(slide, button, offer) {
  const applied = slide.toggle();
  button.disabled = applied;
  button.textContent = applied ? button.dataset.applied : offer;
  if (applied) for (const ms of RUNS_LAND_MS) slide.later(ms, () => nudge(slide.index, 45));
}

// The Apply button under the picture does what the white dot does.
function start(slide) {
  const button = slide.element.querySelector("#apply"), offer = button.textContent;
  const tap = () => apply(slide, button, offer);
  button.onclick = tap;
  return tap;
}

export const racePlan = {
  picture: { sky: "#7fc4f2", onTable: tapTarget("Put the runs into the week", week + tapDot(195, 112)) },
  start,
};
