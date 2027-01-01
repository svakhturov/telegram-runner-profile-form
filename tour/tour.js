// Puts the pictures into the slides, and handles Back, Next, the keys and Telegram.
import { each, PICTURE_HEIGHT, PICTURE_WIDTH, table } from "./drawing.js";
import { reducedMotion, Slide } from "./motion.js";
import { afterRun } from "./scene-after-run.js";
import { evening } from "./scene-evening.js";
import { hardDay } from "./scene-hard-day.js";
import { limit } from "./scene-limit.js";
import { lookBack } from "./scene-look-back.js";
import { morning } from "./scene-morning.js";
import { ownPlan } from "./scene-own-plan.js";
import { racePlan } from "./scene-race-plan.js";
import { story } from "./scene-story.js";
import { trip } from "./scene-trip.js";
import { listenForShakes } from "./shake.js";
import { addSprings, forgetScroll, rockFirstSlide, wake } from "./wobble.js";

const TELEGRAM_SCRIPT = "https://telegram.org/js/telegram-web-app.js";
const OPENING_ROCK_MS = 230;

// By the data-scene of each slide in index.html.
const SCENES = {
  morning, "after-run": afterRun, evening, story, "race-plan": racePlan, "own-plan": ownPlan, limit,
  "hard-day": hardDay, trip, "look-back": lookBack,
};

const byId = (id) => document.getElementById(id);
const deck = byId("deck");
const sections = [...document.querySelectorAll("section")];
const scenes = sections.map((section) => SCENES[section.dataset.scene]);
const slides = sections.map((section, index) => new Slide(section, index));
const telegram = () => window.Telegram?.WebApp;

sections.forEach((section, i) => {
  const { sky, behind = "", onTable } = scenes[i].picture;
  const title = section.querySelector("h2").textContent;
  section.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 ${PICTURE_WIDTH} ${PICTURE_HEIGHT}" role="group"
      aria-label="${title}">
    <rect width="${PICTURE_WIDTH}" height="${PICTURE_HEIGHT}" fill="${sky}"/>
    ${behind}
    ${table}
    ${onTable}
  </svg>`);
});
// The policy blocks style attributes, but not setting the same from a script.
document.querySelectorAll("[data-style]").forEach((element) =>
  element.dataset.style.split(";").forEach((rule) => element.style.setProperty(...rule.split(":"))));
byId("dots").innerHTML = each(sections, () => "<i></i>");
// Before the scenes start, as they move their drawings and a spring takes its size from where they are now.
addSprings(sections);

// What a tap on each slide does.
const taps = scenes.map((scene, i) => scene.start(slides[i]));

sections.forEach((section, i) => section.querySelectorAll(".tap-target").forEach((target) => {
  const tap = () => taps[i](target);
  if (!scenes[i].handlesPointer) target.addEventListener("click", tap);
  target.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    tap();
  });
}));

let current = 0;

function goTo(index, smooth) {
  const behavior = smooth && !reducedMotion.matches ? "smooth" : "instant";
  deck.scrollTo({ left: index * deck.clientWidth, behavior });
}

function markCurrent() {
  current = Math.max(0, Math.min(slides.length - 1, Math.round(deck.scrollLeft / deck.clientWidth) || 0));
  [...byId("dots").children].forEach((dot, i) => (dot.className = i === current ? "current" : ""));
  byId("back").style.visibility = current ? "visible" : "hidden";
  byId("next").textContent = current === slides.length - 1 ? "Done" : "Next";
}

const close = () => telegram()?.close();

deck.onscroll = () => {
  markCurrent();
  wake();
};
byId("next").onclick = () => (current === slides.length - 1 ? close() : goTo(current + 1, true));
byId("back").onclick = () => goTo(current - 1, true);
byId("skip").onclick = close;
addEventListener("keydown", (event) => {
  if (event.key === "Escape") close();
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  const index = current + (event.key === "ArrowRight" ? 1 : -1);
  if (index >= 0 && index < slides.length) goTo(index, true);
});
// A turned phone changes the width: stay on the slide, without a wobble.
addEventListener("resize", () => {
  goTo(current);
  forgetScroll();
});

goTo(0);
markCurrent();
deck.focus({ preventScroll: true });
if (!reducedMotion.matches) setTimeout(rockFirstSlide, OPENING_ROCK_MS);

const shakes = {
  currentSlide: () => current,
  onFirstReading: () => (byId("hint").textContent = byId("hint").dataset.withShake),
  // Some scenes also start with a strong shake, and only start: it never sets one back.
  sceneToStart: () => (scenes[current].startsOnShake && !slides[current].played ? taps[current] : null),
};

const script = document.createElement("script");
script.src = TELEGRAM_SCRIPT;
script.onload = () => {
  const app = telegram();
  app.ready();
  app.expand();
  // So that a drag doesn't close the app.
  if (app.isVersionAtLeast("7.7")) app.disableVerticalSwipes();
  listenForShakes(app, shakes);
};
document.head.append(script);
