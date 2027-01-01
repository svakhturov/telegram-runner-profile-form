// Shaking the phone, with Telegram's motion sensor.
import { reducedMotion } from "./motion.js";
import { push } from "./wobble.js";

const SIDEWAYS_FROM = .5;
const UP_DOWN_FROM = 1.2;
const HARD_SWING = 5; // sideways, what counts towards starting a scene
const HARD_SECONDS = .25;

// The sensor's values include gravity, so only changes against this slow average count.
let average = null;
let lastReading = 0;
let shakenSlide = 0;
let hardFor = 0;

function pushThings({ x, y, z }, slideIndex, seconds) {
  if (!average) {
    average = { x, y, z };
    return;
  }
  const follow = Math.min(1, seconds * 5);
  const dx = x - average.x, dy = y - average.y, dz = z - average.z;
  average.x += dx * follow;
  average.y += dy * follow;
  average.z += dz * follow;
  const upDown = Math.abs(dy) + Math.abs(dz);
  const sideways = Math.abs(dx) > SIDEWAYS_FROM ? dx : 0;
  if (sideways || upDown >= UP_DOWN_FROM) push(slideIndex, sideways, upDown > UP_DOWN_FROM ? upDown : 0, seconds);
}

function onReading(sensor, { currentSlide, onFirstReading, sceneToStart }) {
  const now = performance.now(), seconds = Math.min(.05, (now - lastReading) / 1000);
  lastReading = now;
  if (!average) onFirstReading();
  const slideIndex = currentSlide();
  pushThings(sensor, slideIndex, seconds);
  if (slideIndex !== shakenSlide) [shakenSlide, hardFor] = [slideIndex, 0]; // each slide needs a shake of its own
  const hard = Math.abs(sensor.x - average.x) > HARD_SWING;
  hardFor = Math.max(0, hardFor * (1 - seconds * 2) + (hard ? seconds : 0));
  const start = hardFor > HARD_SECONDS && sceneToStart();
  if (start) {
    hardFor = 0;
    start();
  }
}

// Telegram has the sensor from 8.0. Without it, or if it fails, the app works as it is.
export function listenForShakes(app, handlers) {
  const sensor = app.Accelerometer;
  if (reducedMotion.matches || !sensor || !app.isVersionAtLeast("8.0")) return;
  let on = false, failed = false;
  const setSensor = (wanted) => {
    if (wanted === on || failed) return;
    on = wanted;
    average = null;
    if (on) sensor.start({ refresh_rate: 20 });
    else sensor.stop();
  };
  app.onEvent("accelerometerChanged", () => onReading(sensor, handlers));
  app.onEvent("accelerometerFailed", () => (failed = true));
  app.onEvent("deactivated", () => setSensor(false));
  app.onEvent("activated", () => setSensor(true));
  document.addEventListener("visibilitychange", () => setSensor(!document.hidden));
  setSensor(true);
}
