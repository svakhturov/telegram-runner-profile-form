// Slide 6, your own plan: drag the marker over the three lines, or tap it and it does the work.
import { each, label, sign, tapDot, tapTarget, thing } from "./drawing.js";
import { clamp, ease } from "./motion.js";
import { nudge } from "./wobble.js";

// The sheet and the watch have room for three.
const LINES = ["Tue 6 × 800 m", "Thu 8 km easy", "Sat 18 km easy"];

// Heights of the plan's lines, from the foot of the sheet.
const SHEET = { x: 88, y: 206 };
const LINE_GAP = 27;
const RULE = -88;
const WRITING = -69;
const STROKE = -73;
const strokeY = (line) => SHEET.y + STROKE + line * LINE_GAP;

// The marker's tip, and how far it is turned. It rests in the cup.
const REST = { x: 226, y: 118, turn: 118 };
const STROKE_FROM_X = 28;
const STROKE_TO_X = 148;

// The marker's ways.
const TO_LINE_MS = 300;
const ALONG_LINE_MS = 400;
const TO_CUP_MS = 420;
const LET_GO_MS = 380;

// For the finger.
const DRAG_FROM = 6; // less is still a tap
const LIFTED_AT = 45; // by now the marker lies flat, its tip just above the finger
const TIP_LEFT = 22;
const TIP_DOWN = 6;
const LINE_LEFT = 18;
const LINE_RIGHT = 162;
const LINE_REACH = 13; // above and below a line
const STRUCK_FROM = 46; // this much of a line has to be crossed

const planSheet = thing({ ...SHEET, halfWidth: 60 }, sign(142, 140, `
  <!-- the clip -->
  <rect x="-24" y="-147" width="48" height="15" rx="5" fill="#4a5664"/>
  ${label(0, -108, "My plan", { color: "#c8372d", size: 17 })}
  ${each(LINES, (line, i) => `
    <path d="M-58 ${RULE + i * LINE_GAP}H58" stroke="#e3d7c2" stroke-width="2"/>
    ${label(0, WRITING + i * LINE_GAP, line)}
    <path class="strike-line" pathLength="1" d="M-60 ${STROKE + i * LINE_GAP}q30 -5 60 -1t60 -2"
          stroke="#c8372d" stroke-width="4.5" fill="none" stroke-linecap="round"/>`)}`));

const yourWatch = thing({ x: 312, y: 206, halfWidth: 19 }, `
  <rect x="-20" y="-150" width="40" height="150" rx="10" fill="#2b3440"/>
  <circle cy="-76" r="47" fill="#4a5664"/>
  <circle cy="-76" r="40" fill="#0d1218"/>
  ${label(0, -90, "Your watch", { color: "#9fd0ff", size: 13 })}
  <text id="watch-count" y="-66" text-anchor="middle" font-size="22" fill="#ffd95e">0 of ${LINES.length}</text>
  ${each([-12, 0, 12], (x) => `<circle class="watch-light" cx="${x}" cy="-50" r="3.5" fill="#4a5664"/>`)}`);

const marker = tapTarget("Take the marker and strike out the plan", `
  <!-- a wide unseen stroke for the finger -->
  <path d="M-14 -20L70 -84" stroke="#0000" stroke-width="34"/>
  <path d="M0 0L5 -11L11 -4Z" fill="#c8372d"/>
  <path d="M8 -7L22 -18" stroke="#3c2a17" stroke-width="12"/>
  <path d="M20 -16L58 -45" stroke="#c8372d" stroke-width="15" stroke-linecap="round"/>
  <path d="M24 -23L56 -47" stroke="#fff8" stroke-width="3" stroke-linecap="round"/>
  ${tapDot(40, -31)}`, { id: "marker" });

// After the marker, so that it stands in it.
const cup = thing({ x: 222, y: 212, halfWidth: 17 }, `
  <path d="M-19 -42H21L17 0H-15Z" fill="#3f9f77"/>
  <path d="M8 -42H21L17 0H6Z" fill="#2f8463"/>`);

// The three lines on the sheet, and the watch that counts the struck ones.
class Plan {
  constructor(slide) {
    this.slide = slide;
    this.strokes = [...slide.element.querySelectorAll(".strike-line")];
    this.watchCount = slide.element.querySelector("#watch-count");
    this.watchLights = slide.element.querySelectorAll(".watch-light");
  }

  isStruck(line) {
    return this.strokes[line].classList.contains("struck");
  }

  get openLines() {
    return [...LINES.keys()].filter((line) => !this.isStruck(line));
  }

  strike(line) {
    if (this.isStruck(line)) return;
    this.strokes[line].classList.add("struck");
    this.showCount(LINES.length - this.openLines.length);
    if (this.openLines.length) return;
    this.slide.element.classList.add("played");
    nudge(this.slide.index, 50);
  }

  reset() {
    this.strokes.forEach((stroke) => stroke.classList.remove("struck"));
    this.slide.element.classList.remove("played");
    this.showCount(0);
  }

  showCount(struck) {
    this.watchCount.textContent = struck === LINES.length ? `${struck} runs` : `${struck} of ${LINES.length}`;
    this.watchLights.forEach((light, i) => light.setAttribute("fill", i < struck ? "#35b35a" : "#4a5664"));
  }
}

class Marker {
  place = REST;
  drag = null; // the finger on it
  writing = false; // while it strikes the lines by itself

  constructor(slide, plan) {
    this.slide = slide;
    this.plan = plan;
    this.element = slide.element.querySelector("#marker");
    this.element.addEventListener("pointerdown", (event) => this.grab(event));
    this.element.addEventListener("pointermove", (event) => this.follow(event));
    this.element.addEventListener("pointerup", (event) => this.letGo(event));
    this.element.addEventListener("pointercancel", (event) => this.letGo(event));
    // So that the finger takes the marker, not the slide or the app.
    this.element.addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });
    this.hold(REST);
  }

  hold(place) {
    this.place = place;
    const { x, y, turn } = place;
    this.element.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})`);
  }

  glide(to, ms, end) {
    const from = this.place;
    this.slide.interrupt(); // only one glide at a time
    this.slide.play(ms, (part) => {
      const done = ease(part);
      this.hold({
        x: from.x + (to.x - from.x) * done,
        y: from.y + (to.y - from.y) * done,
        turn: from.turn + (to.turn - from.turn) * done,
      });
    }, end);
  }

  // By itself
  tap() {
    if (this.writing) return;
    if (this.slide.played) {
      this.plan.reset();
      return;
    }
    this.writing = true;
    this.strikeAll(this.plan.openLines);
  }

  strikeAll([line, ...others]) {
    if (line === undefined) {
      this.writing = false;
      this.glide(REST, TO_CUP_MS);
      return;
    }
    const y = strokeY(line);
    this.glide({ x: STROKE_FROM_X, y, turn: 0 }, TO_LINE_MS, () => {
      this.plan.strike(line);
      this.glide({ x: STROKE_TO_X, y: y - 2, turn: 0 }, ALONG_LINE_MS, () => this.strikeAll(others));
    });
  }

  // Where the finger is, in the picture's units
  pointOf(event) {
    const toPicture = this.element.ownerSVGElement.getScreenCTM().inverse();
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(toPicture);
  }

  grab(event) {
    if (this.writing) return;
    const start = this.pointOf(event);
    this.drag = { start, dx: this.place.x - start.x, dy: this.place.y - start.y, farthest: 0, crossed: [] };
    this.element.setPointerCapture(event.pointerId);
  }

  follow(event) {
    if (!this.drag) return;
    const { drag } = this, point = this.pointOf(event);
    drag.farthest = Math.max(drag.farthest, Math.hypot(point.x - drag.start.x, point.y - drag.start.y));
    if (drag.farthest < DRAG_FROM) return;
    this.slide.interrupt();
    // Once it is taken, the tip goes just above the finger, where one can see it.
    const lifted = Math.min(1, drag.farthest / LIFTED_AT);
    const x = point.x + drag.dx * (1 - lifted) - TIP_LEFT * lifted;
    const y = point.y + drag.dy * (1 - lifted) + TIP_DOWN * lifted;
    // The marker stays in the picture.
    this.hold({ x: clamp(x, 6, 380), y: clamp(y, 10, 228), turn: REST.turn * (1 - lifted) });
    this.cross(x, y);
  }

  // A line counts once the tip has been far enough to both sides on it.
  cross(x, y) {
    if (x <= LINE_LEFT || x >= LINE_RIGHT) return;
    const line = [...LINES.keys()].find((line) => Math.abs(y - strokeY(line)) < LINE_REACH);
    if (line === undefined) return;
    const span = (this.drag.crossed[line] ??= { left: x, right: x });
    span.left = Math.min(span.left, x);
    span.right = Math.max(span.right, x);
    if (span.right - span.left > STRUCK_FROM) this.plan.strike(line);
  }

  letGo(event) {
    if (!this.drag) return;
    const { farthest } = this.drag;
    this.drag = null;
    if (farthest >= DRAG_FROM) this.glide(REST, LET_GO_MS);
    else if (event.type === "pointerup") this.tap();
  }
}

function start(slide) {
  const marker = new Marker(slide, new Plan(slide));
  return () => marker.tap();
}

export const ownPlan = {
  picture: { sky: "#f7b7a3", onTable: planSheet + yourWatch + marker + cup },
  handlesPointer: true, // it tells a tap from a drag itself
  start,
};
