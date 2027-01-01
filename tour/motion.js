// What the movements share: a slide's state, its timers and its animations.

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// After a pause, such as a hidden page, a frame counts no longer than this. Otherwise things jump.
export const LONGEST_FRAME_SECONDS = .034;

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export const ease = (part) => (part < .5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2);

export class Slide {
  // Rises with every tap, which ends what an earlier tap still has running.
  interruptions = 0;

  constructor(element, index) {
    this.element = element;
    this.index = index;
  }

  get played() {
    return this.element.classList.contains("played");
  }

  interrupt() {
    this.interruptions++;
  }

  // Plays the scene, or sets it back. Returns whether it is played now.
  toggle() {
    this.interrupt();
    return this.element.classList.toggle("played");
  }

  // A check for later: false once the slide was tapped again.
  stillRunning() {
    const before = this.interruptions;
    return () => before === this.interruptions;
  }

  later(ms, action) {
    const running = this.stillRunning();
    setTimeout(() => running() && action(), reducedMotion.matches ? 0 : ms);
  }

  // Calls draw with 0 to 1 over ms, then end. With reduced motion only with 1.
  play(ms, draw, end) {
    if (reducedMotion.matches) {
      draw(1);
      end?.();
      return;
    }
    const running = this.stillRunning(), start = performance.now();
    requestAnimationFrame(function frame(now) {
      if (!running()) return;
      const part = clamp((now - start) / ms, 0, 1);
      draw(part);
      if (part < 1) requestAnimationFrame(frame);
      else end?.();
    });
  }

  // Calls step with the seconds since the last frame, for ms. For what falls and bounces.
  simulate(ms, step, end) {
    const running = this.stillRunning(), start = performance.now();
    let previous = start;
    requestAnimationFrame(function frame(now) {
      if (!running()) return;
      const seconds = Math.min(LONGEST_FRAME_SECONDS, (now - previous) / 1000);
      previous = now;
      step(seconds);
      if (now - start < ms) requestAnimationFrame(frame);
      else end?.();
    });
  }
}
