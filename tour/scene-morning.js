// Slide 1, the morning: the runner runs home, then the storm comes down.
import { cloud, each, label, raindrop, runner, sign, sun, tapDot, tapTarget, thing } from "./drawing.js";
import { nudge } from "./wobble.js";

// As long as the moves of .runs-home and .storm in tour.css.
const RUN_HOME_MS = 2100;
const RUN_BACK_MS = 800;
const STORM_LANDS_MS = 2700;

const darkSky = `
  <rect class="fades-in" data-style="--delay:2s;--opacity:.75" width="390" height="180" fill="#6d8199"/>`;

const sunOnPost = thing({ x: 48, y: 188, halfWidth: 16 }, sun(70, 24));

const tree = thing({ x: 116, y: 187, halfWidth: 13 }, `
  <path d="M0 0V-14" stroke="#7a4a20" stroke-width="7"/>
  <path d="M0 -56L20.16 -12H-20.16Z" fill="#2f8f5b"/>
  <path d="M0 -56L20.16 -12H3.36Z" fill="#23734a"/>`);

const house = thing({ x: 336, y: 190, halfWidth: 36 }, `
  <path d="M-34 0V-52H34V0Z" fill="#fff6e6"/>
  <path d="M12 0V-52H34V0Z" fill="#e6d3b3"/>
  <!-- roof -->
  <path d="M-43 -50L0 -86L43 -50Z" fill="#c8372d"/>
  <path d="M0 -86L43 -50H14Z" fill="#a22a22"/>
  <!-- door -->
  <rect x="-8" y="-32" width="17" height="32" rx="2" fill="#6b4a2a"/>
  <!-- window, dark and then lit -->
  <rect x="-27" y="-39" width="13" height="14" fill="#7d93a8"/>
  <rect class="fades-in" data-style="--delay:2s" x="-27" y="-39" width="13" height="14" fill="#ffd95e"/>`);

// It hangs on a string above the picture until the tap.
const storm = `
  <g class="storm">
    <path d="M212 -150V60" stroke="#6b7785" stroke-width="2"/>
    <g transform="translate(212 84) scale(.95)">
      <path class="lightning" d="M-2 -6L-16 20H-4L-12 44L18 12H4L12 -6Z" fill="#ffcf33"/>
      ${each([-32, 30, 42], (x, i) => raindrop(x, i * .3, "#3b6d98"))}
      ${cloud}
    </g>
  </g>`;

const homeRunner = tapTarget("Let the runner run home before the storm", `
  <g class="runs-home">
    ${thing({ x: 72, y: 201, halfWidth: 22 }, runner("#c8372d") + tapDot(30, -46))}
  </g>`);

const signs = `
  ${thing({ x: 72, y: 227, halfWidth: 36 }, sign(76, 24, label(0, -7, "7:00 run")))}
  ${thing({ x: 212, y: 227, halfWidth: 52 }, sign(110, 24, label(0, -7, "14–18 storm")))}`;

function runHome(slide) {
  const home = slide.toggle();
  slide.element.classList.add("running");
  slide.later(home ? RUN_HOME_MS : RUN_BACK_MS, () => {
    slide.element.classList.remove("running");
    if (home) nudge(slide.index, 35);
  });
  if (home) slide.later(STORM_LANDS_MS, () => nudge(slide.index, 60));
}

export const morning = {
  picture: { sky: "#ffc58f", behind: darkSky, onTable: sunOnPost + tree + house + storm + homeRunner + signs },
  start: (slide) => () => runHome(slide),
};
