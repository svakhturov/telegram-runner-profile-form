// Slide 4, your story: four cards turn over one by one. With all four turned, the sign answers.
import { each, figure, label, sign, STRIDE_A, tapDot, tapTarget, thing } from "./drawing.js";
import { nudge } from "./wobble.js";

const SIGN_ANSWERS_MS = 200;

const moonIcon = '<path d="M4 -17A17 17 0 1 0 16 7A14 14 0 0 1 4 -17Z" fill="#3d4f9a"/>';

const runnerIcon = figure("#c8372d", "translate(-13 -19) scale(.6)", `<path d="${STRIDE_A}"/>`);

const calendarIcon = `
  <rect x="-17" y="-15" width="34" height="30" rx="4" fill="#fff"/>
  <rect x="-17" y="-15" width="34" height="9" rx="3" fill="#c8372d"/>
  <path d="M-10 1H-4M2 1H10M-10 9H-4M2 9H6" stroke="#3c2a17" stroke-width="4"/>`;

const flagIcon = `
  <path d="M-12 17V-18" stroke="#5a3a1c" stroke-width="4"/>
  <path d="M-10 -18H16L9 -9L16 0H-10Z" fill="#c8372d"/>`;

// front and back are the two colours of a card.
const CARDS = [
  { x: 62, name: "Sleep", icon: moonIcon, front: "#dfe5ff", big: "7:40", small: "hours", back: "#3d4f9a" },
  { x: 150, name: "Runs", icon: runnerIcon, front: "#ffe0c7", big: "14 km", small: "today", back: "#c8372d" },
  { x: 240, name: "Plan", icon: calendarIcon, front: "#fff2b8", big: "Hard", small: "on Wed", back: "#9a6a00" },
  { x: 328, name: "Race", icon: flagIcon, front: "#ffd0cb", big: "April", small: "half", back: "#1f73b7" },
];

const card = ({ x, name, icon, front, big, small, back }) => tapTarget(`Turn the card ${name}`,
  thing({ x, y: 182, halfWidth: 34 }, `
    <g class="card-front">
      <rect x="-37" y="-78" width="74" height="78" rx="10" fill="${front}"/>
      <path d="M26 -78Q37 -78 37 -67V-11Q37 0 26 0H20V-78Z" fill="#0001"/>
      <g transform="translate(0 -47)">${icon}</g>
      ${label(0, -9, name, { size: 15 })}
    </g>
    <g class="card-back">
      <rect x="-37" y="-78" width="74" height="78" rx="10" fill="${back}"/>
      ${label(0, -38, big, { color: "#fff", size: 21 })}
      ${label(0, -16, small, { color: "#fff", size: 15 })}
    </g>
    ${tapDot(28, -76)}`), { className: "story-card" });

const answerSign = thing({ x: 195, y: 221, halfWidth: 120 }, sign(250, 31, `
  <rect x="-125" y="-31" width="250" height="31" rx="7" fill="#5c6f7c"/>
  <rect class="fades-in" x="-125" y="-31" width="250" height="31" rx="7" fill="#17694f"/>
  <g class="fades-out">${label(0, -10, "Turn all four cards", { color: "#fff", size: 16 })}</g>
  <g class="fades-in" data-style="--delay:.2s">
    ${label(0, -10, "Intervals: Wed → Thu", { color: "#fff", size: 16 })}
  </g>`));

// The slide is played while all four are turned.
function turnCard(slide, tapped) {
  tapped.classList.toggle("turned");
  const all = [...slide.element.querySelectorAll(".story-card")].every((c) => c.classList.contains("turned"));
  if (all === slide.played) return;
  slide.toggle();
  if (all) slide.later(SIGN_ANSWERS_MS, () => nudge(slide.index, 55));
}

export const story = {
  picture: { sky: "#9fdcc4", onTable: each(CARDS, card) + answerSign },
  start: (slide) => (tapped) => turnCard(slide, tapped),
};
