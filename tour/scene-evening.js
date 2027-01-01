// Slide 3, the evening: the lamp goes off, night falls and the moon shines.
import { each, foot, label, post, sign, tapDot, tapTarget, thing, WEEKDAYS } from "./drawing.js";
import { nudge } from "./wobble.js";

const DAY_LEFT = -77;
const DAY_GAP = 22.3;
const DAY_WIDTH = 19;
const CHANGED_DAY = 3; // Thursday

const STARS = [[30, 30], [96, 56], [150, 24], [246, 38], [300, 20], [222, 78]];

const stars = each(STARS, ([x, y], i) =>
  `<circle class="star" data-style="animation-delay:${i * .4}s" cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`);

const lampLight = `<path class="fades-out" d="M92 92L26 214H226Z" fill="#ffe9a8" opacity=".38"/>`;

const moonShadows = `
  <g class="fades-in" data-style="--opacity:.6;--delay:.15s" fill="#070b1e">
    <path d="M111 208H275L206 236H4Z"/>
    <path d="M290 212H323L268 236H228Z"/>
    <path d="M26 196H62L6 218H-30Z"/>
  </g>`;

const lamp = tapTarget("Turn the lamp off", thing({ x: 44, y: 196, halfWidth: 20 }, `
  <!-- foot and arm -->
  <rect x="-20" y="-7" width="40" height="7" rx="2.5" fill="#c8372d"/>
  <path d="M0 -6L-14 -66L30 -108" stroke="#c8372d" stroke-width="6" fill="none"
        stroke-linejoin="round" stroke-linecap="round"/>
  <!-- shade -->
  <path d="M20 -122L70 -98L40 -78Z" fill="#e2574c"/>
  <!-- bulb, and its light while it is on -->
  <circle cx="50" cy="-89" r="8" fill="#5b6475"/>
  <circle class="fades-out" cx="50" cy="-89" r="8" fill="#fff3c4"/>
  ${tapDot(38, -100)}`));

const dayBoxes = each(WEEKDAYS, (day, i) => {
  const x = DAY_LEFT + i * DAY_GAP;
  const color = i === CHANGED_DAY ? "#ffcf33" : "#e3e8ee";
  return `<rect x="${x}" y="-70" width="${DAY_WIDTH}" height="28" rx="3" fill="${color}"/>
    ${label(x + DAY_WIDTH / 2, -51, day[0])}`;
});

const calendar = thing({ x: 192, y: 208, halfWidth: 64 }, sign(166, 104, `
  <rect x="-83" y="-104" width="166" height="26" rx="6" fill="#c8372d"/>
  ${label(0, -86, "Next 7 days", { color: "#fff" })}
  ${dayBoxes}
  ${label(0, -20, "Thu: rest")}`));

const steam = each([-7, 4], (x, i) => `
  <path class="steam" data-style="animation-delay:${i * .9}s" d="M${x} -40q-6 -7 0 -13t0 -13"
        fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`);

const mug = thing({ x: 306, y: 212, halfWidth: 16 }, `
  <path d="M-17 -34H17V-8Q17 0 9 0H-9Q-17 0 -17 -8Z" fill="#3f9fd0"/>
  <path d="M17 -27Q31 -27 29 -16Q27 -8 16 -10" fill="none" stroke="#3f9fd0" stroke-width="5"/>
  ${steam}`);

// Over everything so far: the night, and the moon's light in it.
const night = `
  <rect class="fades-in" data-style="--opacity:.46" width="390" height="236" fill="#060a20" pointer-events="none"/>
  <defs>
    <radialGradient id="moonlight">
      <stop offset=".2" stop-color="#ffe9a8" stop-opacity=".75"/>
      <stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle class="fades-in" cx="350" cy="58" r="105" fill="url(#moonlight)" pointer-events="none"/>`;

const moon = thing({ x: 346, y: 190, halfWidth: 15 }, `
  ${post(112)}
  ${foot(15)}
  <path d="M8 -156A27 27 0 1 0 22 -112A23 23 0 0 1 8 -156Z" fill="#ffe9a8"/>`);

function turnLampOff(slide) {
  slide.toggle();
  nudge(slide.index, 14);
}

export const evening = {
  picture: {
    sky: "#27315f",
    onTable: stars + lampLight + moonShadows + lamp + calendar + mug + night + moon,
  },
  start: (slide) => () => turnLampOff(slide),
};
