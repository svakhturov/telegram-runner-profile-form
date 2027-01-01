// Slide 7, the check: the blocks over the limit fall off the tower, bounce and lie on the table.
import { foot, label, tapDot, tapTarget, thing } from "./drawing.js";
import { clamp, reducedMotion } from "./motion.js";
import { nudge, springOf, wake } from "./wobble.js";

const TABLE_Y = 204; // where the tower stands
const UNITS_PER_KM = 4;
const PLANNED_KM = 30;
const LIMIT_KM = 13.2;
const BLOCK_HEIGHT = 12; // most blocks: 3 km
const COLORS = ["#e2574c", "#f0a63a", "#3f9f77"];

// Each block: the km it starts at, and its km. The one that crosses the limit is cut in two. So a
// new limit or planned distance needs new blocks, and INSIDE has to count those under the limit.
const BLOCKS = [[0, 3], [3, 3], [6, 3], [9, 3], [12, 1.2], [13.2, 1.8], [15, 3], [18, 3], [21, 3], [24, 3], [27, 3]];
const INSIDE = 5; // blocks under the limit

// The fall.
const FALL_MS = 2600;
const GRAVITY = 900;
const BOUNCE_FROM = 60; // slower than this, a block stays down
const LABEL_FALL_MS = 500;
const REBUILD_MS = 450;
const TOWER_JOLT = 70;
// Where the blocks lie with reduced motion, which skips the fall.
const LANDING_X = [-62, 66, -78, 84, 58, -60];

// Both halves of the cut block keep one colour.
const colorOf = (i) => COLORS[(i < INSIDE ? i : i - 1) % COLORS.length];

const towerBlocks = BLOCKS.map(([from, km], i) => `
  <g class="block" data-height="${from * UNITS_PER_KM}">
    <rect x="-30" y="${-km * UNITS_PER_KM}" width="60" height="${km * UNITS_PER_KM - .6}" rx="2.5"
          fill="${colorOf(i)}"/>
    <rect x="-30" y="-3.5" width="60" height="3" fill="#0002"/>
  </g>`).join("");

// The number on top is a block of its own: it comes down to the limit.
const topNumber = `
  <g class="block" data-height="${PLANNED_KM * UNITS_PER_KM}">
    <text id="tower-km" y="-7" text-anchor="middle" font-size="18" fill="#3a1c00">${PLANNED_KM} km</text>
  </g>`;

const tower = tapTarget("Bring the run down to the limit",
  thing({ x: 122, y: TABLE_Y, halfWidth: 30, className: "tower" }, towerBlocks + topNumber + tapDot(0, -88)));

const limitLine = `
  <path d="M34 ${TABLE_Y - LIMIT_KM * UNITS_PER_KM}H246" stroke="#c8372d" stroke-width="3.5"
        stroke-dasharray="7 5"/>`;

const limitSign = thing({ x: 312, y: 208, halfWidth: 48 }, `
  <path d="M0 -5V-60" stroke="#5a3a1c" stroke-width="6"/>
  ${foot(24)}
  <rect x="-54" y="-112" width="108" height="56" rx="8" fill="#c8372d"/>
  ${label(0, -90, "Your limit", { color: "#fff", size: 15 })}
  ${label(0, -68, `${LIMIT_KM} km`, { color: "#fff", size: 18 })}`);

// The tower bends: the higher a block, the further it goes. A loose block doesn't.
function place(block, bend) {
  const level = block.loose ? 0 : block.y / BLOCK_HEIGHT;
  const x = (block.x + bend * (level * .32 + level * level * .055)).toFixed(2);
  const angle = (block.angle + bend * level * .07).toFixed(2);
  block.element.setAttribute("transform", `translate(${x} ${(-block.y).toFixed(2)}) rotate(${angle})`);
}

// Where each block over the limit starts its fall. y is its height above the table.
function throwOff(block, i) {
  const side = i % 2 ? 1 : -1;
  Object.assign(block, {
    loose: true,
    speedX: side * (55 + i * 17) + (i % 3) * 14,
    speedY: 70 + i * 26,
    spin: side * (140 + i * 55),
    floor: -4 - (i * 5) % 15,
  });
}

function fall(block, seconds) {
  block.speedY -= GRAVITY * seconds;
  block.x += block.speedX * seconds;
  block.y += block.speedY * seconds;
  block.angle += block.spin * seconds;
  if (block.y < block.floor) bounce(block);
  // Near the table it settles flat.
  if (block.y <= block.floor + 10) {
    block.angle += (Math.round(block.angle / 180) * 180 - block.angle) * Math.min(1, seconds * 14);
  }
  block.x = clamp(block.x, -90, 150);
}

function bounce(block) {
  block.y = block.floor;
  block.speedY = Math.abs(block.speedY) > BOUNCE_FROM ? -block.speedY * .36 : 0;
  block.speedX *= .55;
  block.spin *= .4;
}

function start(slide) {
  const element = slide.element.querySelector(".tower");
  const spring = springOf(element), number = element.querySelector("#tower-km");
  const blocks = [...element.querySelectorAll(".block")].map((block) => {
    const home = Number(block.dataset.height);
    return { element: block, home, x: 0, y: home, angle: 0, loose: false };
  });
  const over = blocks.slice(INSIDE, BLOCKS.length), top = blocks[BLOCKS.length];
  // Its spring bends the blocks instead of turning the whole.
  spring.draw = () => {
    element.setAttribute("transform", `translate(${spring.x} ${spring.y})`);
    blocks.forEach((block) => place(block, spring.angle));
  };
  spring.draw();

  function rebuild() {
    const from = blocks.map(({ x, y, angle }) => ({ x, y, angle }));
    number.textContent = `${PLANNED_KM} km`;
    slide.play(REBUILD_MS, (part) => {
      const done = 1 - (1 - part) ** 3;
      blocks.forEach((block, i) => Object.assign(block, {
        x: from[i].x * (1 - done),
        y: from[i].y + (block.home - from[i].y) * done,
        angle: from[i].angle * (1 - done),
        loose: part < 1 && block.loose,
      }));
      spring.draw();
    });
  }

  function breakOff() {
    over.forEach(throwOff);
    spring.speed += TOWER_JOLT;
    wake();
    if (reducedMotion.matches) {
      over.forEach((block, i) => Object.assign(block, { x: LANDING_X[i], y: block.floor }));
    } else {
      slide.simulate(FALL_MS, (seconds) => {
        over.forEach((block) => fall(block, seconds));
        spring.draw();
      });
    }
    const from = top.y;
    slide.play(LABEL_FALL_MS, (part) => {
      top.y = from + (LIMIT_KM * UNITS_PER_KM - from) * part * part;
      spring.draw();
    }, () => {
      number.textContent = `${LIMIT_KM} km`;
      nudge(slide.index, 40);
    });
  }

  return () => (slide.toggle() ? breakOff() : rebuild());
}

export const limit = {
  picture: { sky: "#ffd98a", onTable: tower + limitLine + limitSign },
  startsOnShake: true,
  start,
};
