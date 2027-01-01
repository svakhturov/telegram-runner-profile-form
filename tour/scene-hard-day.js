// Slide 8, a hard day: the rain leaves, the sun comes up, the battery fills and the runner stands up.
import { cloud, each, foot, movable, post, raindrop, sun, tapDot, tapTarget, thing } from "./drawing.js";
import { nudge } from "./wobble.js";

const RUNNER_UP_MS = 1650;

const clearSky = `
  <rect class="fades-in" data-style="--delay:1s" width="390" height="180" fill="#a8e0f5"/>`;

// Low behind the cloud at first.
const lowSun = movable({ x: 0, y: 0, className: "rises", style: "--rise-from:26px;--delay:1.4s" },
  thing({ x: 332, y: 190, halfWidth: 15 }, sun(84, 22)));

const rainCloud = `
  <g class="cloud-leaving">
    ${thing({ x: 300, y: 192, halfWidth: 18 }, `
      ${post(112)}
      ${foot(18)}
      <g transform="translate(0 -106) scale(1.15)">
        ${each([-26, -6, 14, 32], (x, i) => raindrop(x, i * .22, "#d5e6f5"))}
        ${cloud}
      </g>`)}
  </g>`;

const lyingRunner = `
  <g class="fades-out" data-style="transition-delay:1.5s">
    <g stroke="#17304f" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-26 -48L-34 -86"/>
      <path d="M-26 -48H12L18 -8H30"/>
      <path d="M-33 -80L-14 -62L2 -66" stroke-width="7"/>
    </g>
    <circle cx="-31" cy="-106" r="12" fill="#17304f"/>
  </g>`;

const standingRunner = movable({ x: -4, y: 8, className: "pops-in", style: "--delay:1.6s" }, `
  <g stroke="#17304f" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 -92V-52L-12 -4M0 -52L14 -4"/>
    <path d="M0 -86L-24 -118M0 -86L24 -118" stroke-width="8"/>
  </g>
  <circle cy="-112" r="12" fill="#17304f"/>`);

const sofa = thing({ x: 120, y: 204, halfWidth: 82 }, `
  <!-- back, seat, arms, legs -->
  <path d="M-66 -40V-84Q-66 -96 -54 -96H54Q66 -96 66 -84V-40Z" fill="#b8453c"/>
  <rect x="-66" y="-46" width="132" height="34" rx="6" fill="#d9584d"/>
  <path d="M0 -46V-12" stroke="#b8453c" stroke-width="3"/>
  <rect x="-84" y="-62" width="24" height="54" rx="10" fill="#c8372d"/>
  <rect x="60" y="-62" width="24" height="54" rx="10" fill="#a22a22"/>
  <path d="M-70 -8V0M70 -8V0" stroke="#5a3a1c" stroke-width="7"/>
  ${lyingRunner}
  ${standingRunner}`);

const bolt = movable({ x: 0, y: -35, className: "pops-in", style: "--delay:.2s" },
  '<path d="M3 -20L-10 4H-1L-4 20L10 -5H1Z" fill="#fff"/>');

const battery = tapTarget("Charge the battery", thing({ x: 228, y: 214, halfWidth: 22 }, `
  <rect x="-22" y="-70" width="44" height="70" rx="8" fill="#f3f6f8"/>
  <rect x="-9" y="-79" width="18" height="10" rx="3" fill="#f3f6f8"/>
  <rect x="-16" y="-64" width="32" height="58" rx="4" fill="#2b3440"/>
  <g transform="translate(0 -9)">
    <rect class="battery-level" x="-13" y="-52" width="26" height="52" rx="3"/>
  </g>
  ${bolt}
  ${tapDot(0, -42)}`));

const shoe = thing({ x: 320, y: 218, halfWidth: 30 }, `
  <path d="M-30 0V-24Q-20 -17 -12 -26L8 -12Q28 -11 29 -3V0Z" fill="#3f9fd0"/>
  <path d="M-30 -5H29V-1Q29 1 26 1H-28Q-30 1 -30 -1Z" fill="#fff"/>
  <path d="M-9 -23l-5 6M-2 -18l-5 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);

function charge(slide) {
  if (slide.toggle()) slide.later(RUNNER_UP_MS, () => nudge(slide.index, 55));
}

export const hardDay = {
  picture: { sky: "#8494ab", behind: clearSky, onTable: lowSun + rainCloud + sofa + battery + shoe },
  start: (slide) => () => charge(slide),
};
