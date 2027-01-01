// Everything on the table is a spring. The speed of a swipe tilts it, and when the slide stops it
// rocks on the edges of its base.
import { clamp, LONGEST_FRAME_SECONDS, reducedMotion } from "./motion.js";

// Angles are in degrees.
const LEAN_PER_SPEED = 5;
const MOST_LEAN_OF_A_SWIPE = 11;
const MOST_ANGLE = 20;
const RESTING_ANGLE = .05;
const RESTING_SPEED = .6;
const MOST_SHAKE_SPEED = 320;
const SUBSTEPS = 4; // a stiff spring would fly apart in one step a frame
const KEEP_AWAKE_MS = 250;
const SPEED_SMOOTHING = .45;
const SLIDES_IN_REACH = 1.2; // further away, nothing can be seen
const TAP_KICK = 130;

const deck = document.getElementById("deck");
const springs = [];

class Spring {
  angle = 0;
  speed = 0;
  fallen = 0; // how far a bar of the last slide has fallen to the left

  constructor(element, index, slideIndex) {
    const height = Math.max(30, element.getBBox().height);
    const { x, y, halfWidth } = element.dataset;
    this.element = element;
    this.slideIndex = slideIndex;
    this.x = Number(x);
    this.y = Number(y);
    this.halfWidth = Number(halfWidth);
    // Tall things are softer and give more, wide ones give less. The damping varies so they don't swing in step.
    this.stiffness = 9000 / (height + 26);
    this.damping = 3.4 + (index % 3) * .5;
    this.give = Math.min(1.25, .45 + height / 150) * (this.halfWidth > 40 ? .55 : 1);
  }

  draw() {
    // A fallen bar turns on its left edge.
    const [turn, edge] = this.fallen
      ? [this.angle * .15 - this.fallen, -this.halfWidth]
      : [this.angle, this.angle > 0 ? this.halfWidth : -this.halfWidth];
    this.element.setAttribute("transform", `translate(${this.x} ${this.y}) rotate(${turn.toFixed(2)} ${edge} 0)`);
  }

  swing(towards, seconds) {
    for (let n = 0; n < SUBSTEPS; n++) {
      this.speed += ((towards - this.angle) * this.stiffness - this.speed * this.damping) * seconds / SUBSTEPS;
      this.angle += this.speed * seconds / SUBSTEPS;
    }
    this.angle = clamp(this.angle, -MOST_ANGLE, MOST_ANGLE);
  }

  get moving() {
    return Math.abs(this.angle) > RESTING_ANGLE || Math.abs(this.speed) > RESTING_SPEED;
  }

  stop() {
    this.angle = this.speed = 0;
  }
}

let running = false;
let awakeUntil = 0;
let lastFrame = 0;
let scrolled = 0;
let scrollSpeed = 0; // in slides a second, smoothed

export function wake() {
  awakeUntil = performance.now() + KEEP_AWAKE_MS;
  if (running || reducedMotion.matches) return;
  running = true;
  lastFrame = performance.now();
  requestAnimationFrame(step);
}

// Returns which slide shows, such as 1.5 between the second and the third.
function followScroll(seconds) {
  const position = deck.scrollLeft, width = deck.clientWidth || 1;
  scrollSpeed += ((position - scrolled) / width / seconds - scrollSpeed) * SPEED_SMOOTHING;
  scrolled = position;
  return position / width;
}

// One frame of one spring. Returns whether it still moves.
function move(spring, shown, seconds) {
  if (Math.abs(spring.slideIndex - shown) > SLIDES_IN_REACH) {
    if (spring.angle) {
      spring.stop();
      spring.draw();
    }
    return false;
  }
  const lean = clamp(scrollSpeed * LEAN_PER_SPEED, -MOST_LEAN_OF_A_SWIPE, MOST_LEAN_OF_A_SWIPE);
  spring.swing(lean * spring.give, seconds);
  const moving = spring.moving;
  if (!moving) spring.stop();
  spring.draw();
  return moving;
}

function step(now) {
  const seconds = Math.min(LONGEST_FRAME_SECONDS, (now - lastFrame) / 1000) || .016;
  lastFrame = now;
  const shown = followScroll(seconds);
  let busy = now < awakeUntil || Math.abs(scrollSpeed) > .01;
  for (const spring of springs) {
    if (move(spring, shown, seconds)) busy = true;
  }
  if (busy) requestAnimationFrame(step);
  else {
    running = false;
    scrollSpeed = 0;
  }
}

// Call after the pictures are drawn. A tap on a thing shakes it.
export function addSprings(slides) {
  document.querySelectorAll(".thing").forEach((element, index) => {
    const spring = new Spring(element, index, slides.indexOf(element.closest("section")));
    element.addEventListener("click", () => {
      spring.speed += (index % 2 ? 1 : -1) * TAP_KICK;
      wake();
    });
    spring.draw();
    springs.push(spring);
  });
}

export const springOf = (element) => springs.find((spring) => spring.element === element);

export function nudge(slideIndex, force) {
  springs.filter((spring) => spring.slideIndex === slideIndex)
    .forEach((spring, n) => (spring.speed += (n % 2 ? 1 : -1) * force * spring.give));
  wake();
}

// The first slide rocks a little when the page opens.
export function rockFirstSlide() {
  springs.filter((spring) => spring.slideIndex === 0)
    .forEach((spring, n) => (spring.speed += 70 * spring.give * (n % 2 ? 1 : .8)));
  wake();
}

// The phone moved: sideways is signed, upDown is a strength.
export function push(slideIndex, sideways, upDown, seconds) {
  springs.forEach((spring, index) => {
    if (spring.slideIndex !== slideIndex) return;
    const force = sideways * 150 + (index % 2 ? 1 : -1) * upDown * 45;
    spring.speed = clamp(spring.speed - force * seconds * spring.give, -MOST_SHAKE_SPEED, MOST_SHAKE_SPEED);
  });
  wake();
}

// A turned phone scrolls to the same slide at its new width, which is no swipe.
export function forgetScroll() {
  scrolled = deck.scrollLeft;
}
