// Helpers for the pictures, and the drawings that more than one slide uses.
//
// A picture is 390 by 236 units. Whatever stands on the table is drawn with the middle of its base
// at 0,0, so up is negative.

export const PICTURE_WIDTH = 390;
export const PICTURE_HEIGHT = 236;

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const table = `
  <rect y="176" width="390" height="46" fill="#d99a5b"/>
  <path d="M0 188H390M0 206H390" stroke="#c98847" stroke-width="2"/>
  <rect y="222" width="390" height="14" fill="#9a5d2a"/>`;

export const each = (list, draw) => list.map(draw).join("");

// Something that stands on the table and wobbles, with its shadow.
export const thing = ({ x, y, halfWidth, className = "" }, drawing) => `
  <ellipse cx="${x + 7}" cy="${y + 1}" rx="${halfWidth + 9}" ry="5" fill="#5b3413" opacity=".35"/>
  <g class="thing ${className}" data-x="${x}" data-y="${y}" data-half-width="${halfWidth}"
     transform="translate(${x} ${y})">
    ${drawing}
  </g>`;

// Two groups, as a CSS movement would replace the place if both were on one.
export const movable = ({ x, y, className, style }, drawing) => `
  <g transform="translate(${x} ${y})">
    <g class="${className}" data-style="${style}">${drawing}</g>
  </g>`;

export const tapTarget = (name, drawing, { id = "", className = "" } = {}) => `
  <g ${id && `id="${id}"`} class="tap-target ${className}" tabindex="0" role="button" aria-label="${name}">
    ${drawing}
  </g>`;

// The white dot, and around it the unseen place that takes the tap.
export const tapDot = (x, y) => `
  <g class="tap-dot" transform="translate(${x} ${y})">
    <circle r="28" fill="#0000" pointer-events="all"/>
    <circle class="tap-dot-pulse" r="13" fill="none" stroke="#fff" stroke-width="4"/>
    <circle r="11" fill="#fff" stroke="#1f73b7" stroke-width="4"/>
  </g>`;

// One line of text, centred on x.
export const label = (x, y, text, { color = "#1d2430", size = 14 } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${text}</text>`;

// The flat foot under a post or a figure.
export const foot = (halfWidth) =>
  `<rect x="${-halfWidth}" y="-7" width="${2 * halfWidth}" height="7" rx="2.5" fill="#8a5426"/>`;

export const post = (height) => `<path d="M0 -5V${-height}" stroke="#8a5426" stroke-width="5"/>`;

// A board with a prop behind its right side.
export const sign = (width, height, drawing) => `
  <path d="M${width / 2 - 12} -4L${width / 2 - 4} 0H${width / 2 - 22}Z" fill="#8a5426"/>
  <rect x="${-width / 2}" y="${-height}" width="${width}" height="${height}" rx="6" fill="#fffaf0"/>
  ${drawing}`;

export const sun = (postHeight, radius) => `
  ${post(postHeight)}
  ${foot(16)}
  <g transform="translate(0 ${-postHeight - radius + 4})">
    <g class="sun-rays">
      ${each([0, 36, 72, 108, 144, 180, 216, 252, 288, 324], (angle) => `
        <path d="M0 ${-radius - 4}V${-radius - 12}" transform="rotate(${angle})"
              stroke="#ffc93c" stroke-width="6" stroke-linecap="round"/>`)}
    </g>
    <circle r="${radius}" fill="#ffd95e"/>
    <!-- the shaded side -->
    <path d="M0 ${-radius}A${radius} ${radius} 0 0 1 0 ${radius}A${radius * 1.4} ${radius * 1.4} 0 0 0 0 ${-radius}"
          fill="#ffc22e"/>
  </g>`;

// The two drawings of a runner's legs and arms, which take turns while he runs.
export const STRIDE_A = "M30 18L23 36L34 45L31 60M23 36L14 48L3 46M30 18L17 21L11 30M30 18L38 29L48 27";
const STRIDE_B = "M30 18L24 36L31 47L24 60M24 36L27 48L15 53M30 18L22 28L31 35M30 18L34 30L25 36";

export const figure = (color, transform, paths) => `
  <g transform="${transform}" stroke="${color}" stroke-width="7" fill="none"
     stroke-linecap="round" stroke-linejoin="round">
    <circle cx="35" cy="5" r="5" fill="${color}"/>
    ${paths}
  </g>`;

export const runner = (color) => `
  ${foot(22)}
  ${figure(color, "translate(-27 -69) scale(1.05)", `
    <path class="stride-a" d="${STRIDE_A}"/>
    <path class="stride-b" d="${STRIDE_B}"/>`)}`;

export const cloud = `
  <path d="M-34 0a19 19 0 0 1 4-37a29 29 0 0 1 54-5a22 22 0 0 1 12 42Z" fill="#eef3f7"/>
  <path d="M-34 0a19 19 0 0 1-14-13Q0 -4 52 -26a22 22 0 0 1-16 26Z" fill="#bccad6"/>`;

export const raindrop = (x, delaySeconds, color) => `
  <path class="raindrop" data-style="animation-delay:${delaySeconds}s" d="M${x} 6l-5 14"
        stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
