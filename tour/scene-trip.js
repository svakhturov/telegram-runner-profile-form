// Slide 9, a trip: the plane climbs, glides down slowly, lifts its nose and rolls out on the beach.
// The view moves along, so what is right of 390 is off the picture at first.
import { label, sign, tapDot, tapTarget, thing } from "./drawing.js";
import { clamp, ease } from "./motion.js";
import { nudge } from "./wobble.js";

// The flight. Progress goes from 0 to 1.
const HOME_X = 204;
const MALLORCA_X = 622;
const GROUND_Y = 188;
const CRUISE_HEIGHT = 62;
const VIEW_MOVES = 370;
const FLIGHT_MS = 3600;
const FLIGHT_BACK_MS = 1500;
const TRAIL_DOTS = 17;

const clearSky = `
  <rect class="fades-in" data-style="--delay:1.2s" width="390" height="180" fill="#8fdcf7"/>
  <g transform="translate(120 74)">
    <g class="rises" data-style="--delay:2.2s;--rise-from:150px">
      <circle r="34" fill="#ffd95e"/>
      <circle r="48" fill="#ffd95e" opacity=".3"/>
    </g>
  </g>`;

const mountain = thing({ x: 46, y: 190, halfWidth: 44 }, `
  <path d="M-50 0L-6 -96L5 -90.24L50 0Z" fill="#7ba7c4"/>
  <path d="M-6 -96L5 -90.24L50 0H10L1 -48Z" fill="#5d8bab"/>
  <!-- snow -->
  <path d="M-6 -96L5 -90.24L18.5 -63.36L8 -69.12L1 -57.6L-6 -69.12L-19 -65.28Z" fill="#fff"/>`);

// On its hill, with its own flag.
const castle = thing({ x: 118, y: 193, halfWidth: 44 }, `
  <g transform="scale(.72)">
    <path d="M-70 0Q-52 -44 -20 -48H34Q58 -40 70 0Z" fill="#3f9f77"/>
    <path d="M20 -48H34Q58 -40 70 0H30Z" fill="#2f8463"/>
    <path d="M-36 -46V-76H-26V-68H-18V-76H-10V-68H-4V-100H20V-72H28V-80H36V-72H44V-46Z" fill="#fff6e6"/>
    <path d="M8 -100H20V-72H28V-80H36V-72H44V-46H8Z" fill="#e6d3b3"/>
    <path d="M-8 -100L8 -124L24 -100Z" fill="#c8372d"/>
    <path d="M8 -124L24 -100H8Z" fill="#a22a22"/>
    <path d="M8 -122V-146" stroke="#5a3a1c" stroke-width="3"/>
    <g transform="translate(9 -146)">
      <path class="flag-cloth" d="M0 0L22 6L0 13Z" fill="#c8372d"/>
    </g>
  </g>`);

const seaAndBeach = `
  <path d="M296 176${"q8 -7 16 0t16 0".repeat(15)}V222H296Q286 200 296 176Z" fill="#2f9fd6"/>
  <path d="M312 194q8 -6 16 0t16 0M420 208q8 -6 16 0t16 0M470 190q8 -6 16 0t16 0M360 210q8 -6 16 0"
        stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none"/>
  <path d="M520 222Q548 187 610 185T760 184V222Z" fill="#f6dc9a"/>`;

const boat = thing({ x: 410, y: 192, halfWidth: 14 }, `
  <path d="M-20 -8H20L13 3H-13Z" fill="#c8372d"/>
  <path d="M0 -8V-44" stroke="#5a3a1c" stroke-width="3"/>
  <path d="M3 -42L22 -13H3Z" fill="#fff"/>
  <path d="M-3 -36L-16 -13H-3Z" fill="#fff"/>`);

const parasol = thing({ x: 652, y: 190, halfWidth: 16 }, `
  <path d="M0 0V-50" stroke="#8a5426" stroke-width="4"/>
  <path d="M-34 -44Q0 -78 34 -44Z" fill="#c8372d"/>
  <path d="M-12 -46Q0 -78 12 -46Z" fill="#fff"/>`);

const palm = thing({ x: 712, y: 200, halfWidth: 8 }, `
  <path d="M0 0Q-8 -36 4 -76" stroke="#8a5426" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g fill="#2f8f5b">
    <path d="M4 -76Q-14 -96 -36 -78Q-14 -84 4 -72Z"/>
    <path d="M4 -76Q-22 -78 -30 -56Q-12 -70 4 -72Z"/>
    <path d="M4 -76Q20 -98 34 -84Q18 -84 6 -72Z"/>
    <path d="M4 -76Q26 -76 26 -56Q16 -68 4 -72Z"/>
  </g>
  <!-- coconuts -->
  <circle cx="1" cy="-71" r="4" fill="#6b4a2a"/>
  <circle cx="9" cy="-70" r="4" fill="#6b4a2a"/>`);

const homeSign = thing({ x: 62, y: 227, halfWidth: 34 }, sign(82, 25, label(0, -8, "Home 4°")));

const mallorcaSign = `
  <g class="fades-in" data-style="--delay:1.7s">
    ${thing({ x: 570, y: 227, halfWidth: 50 }, sign(126, 25, label(0, -8, "Mallorca 29°")))}
  </g>`;

const planeShadowAndTrail = `
  <ellipse id="plane-shadow" cy="204" ry="4" fill="#1d2430" opacity=".25"/>
  <g id="plane-trail" fill="#fff">${'<circle r="2.5"/>'.repeat(TRAIL_DOTS)}</g>`;

const plane = tapTarget("Fly to Mallorca", `
  <!-- body -->
  <path d="M-34 -2Q-34 -12 -20 -12H16Q34 -11 34 -3Q34 4 16 5H-20Q-31 5 -34 -2Z" fill="#fff"/>
  <path d="M-34 -2Q-31 5 -20 5H16Q34 4 34 -3Q10 1 -34 -2Z" fill="#cfdbe4"/>
  <!-- tail, wing, cockpit -->
  <path d="M-32 -6L-40 -26H-29L-18 -11Z" fill="#c8372d"/>
  <path d="M4 -3L-14 16H-3L16 -3Z" fill="#c8372d"/>
  <path d="M20 -10H27Q31 -8 32 -6H20Z" fill="#3d6d96"/>
  <!-- windows -->
  <g fill="#3d6d96">
    <circle cx="-14" cy="-6" r="2.5"/>
    <circle cx="-5" cy="-6" r="2.5"/>
    <circle cx="4" cy="-6" r="2.5"/>
    <circle cx="13" cy="-6" r="2.5"/>
  </g>
  ${tapDot(0, -4)}`, { id: "plane" });

// Everything that slides past as the plane flies.
const scenery = `
  <g id="scenery">
    ${mountain + castle + seaAndBeach + boat + parasol + palm + homeSign + mallorcaSign}
    ${planeShadowAndTrail}
    ${plane}
  </g>`;

// Smoothly from 0 to 1.
const smooth = (part) => (1 - Math.cos(Math.PI * clamp(part, 0, 1))) / 2;

// Up in the first third, then a long way down.
const heightAt = (progress) => CRUISE_HEIGHT * (smooth(progress / .32) - smooth((progress - .38) / .5));

// The nose follows the path a little, and comes up for the landing.
function tiltAt(progress) {
  const slope = (heightAt(progress + .01) - heightAt(progress - .01)) / ((MALLORCA_X - HOME_X) * .02);
  const flare = progress > .6 && progress < .95
    ? -9 * smooth((progress - .6) / .22) * (1 - smooth((progress - .87) / .08))
    : 0;
  return -Math.atan(slope) * 180 / Math.PI * .55 + flare;
}

function start(slide) {
  const find = (selector) => slide.element.querySelector(selector);
  const craft = find("#plane"), shadow = find("#plane-shadow"), view = find("#scenery");
  const trail = [...find("#plane-trail").children];
  let flown = 0; // the progress that shows now

  // On the way back the plane faces left, level, and leaves no trail.
  function show(progress, back) {
    flown = progress;
    const x = HOME_X + (MALLORCA_X - HOME_X) * progress, height = heightAt(progress);
    const tilt = back ? 0 : tiltAt(progress);
    const placed = `translate(${x.toFixed(1)} ${(GROUND_Y - height).toFixed(1)}) rotate(${tilt.toFixed(1)})`;
    craft.setAttribute("transform", placed + (back ? " scale(-1 1)" : ""));
    shadow.setAttribute("cx", x);
    shadow.setAttribute("rx", 34 - height * .22);
    view.setAttribute("transform", `translate(${(-VIEW_MOVES * smooth((progress - .12) / .76)).toFixed(1)} 0)`);
    trail.forEach((dot, i) => {
      const along = .1 + i * .045;
      dot.setAttribute("cx", HOME_X + (MALLORCA_X - HOME_X) * along - 30);
      dot.setAttribute("cy", GROUND_Y - heightAt(along));
      dot.setAttribute("opacity", !back && along < progress - .05 ? .8 : 0);
    });
  }

  function fly() {
    const from = flown; // it turns round where it is
    if (slide.toggle()) {
      slide.play(FLIGHT_MS, (part) => show(1 - (1 - from) * (1 - part) ** 1.6), () => nudge(slide.index, 30));
    } else {
      slide.play(FLIGHT_BACK_MS, (part) => show(from * (1 - ease(part)), true), () => show(0));
    }
  }

  show(0);
  return fly;
}

export const trip = {
  picture: { sky: "#bcd3de", behind: clearSky, onTable: scenery },
  start,
};
