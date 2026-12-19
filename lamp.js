'use strict';

// RGB values at the rim and in the brightest part of the opal glass.
const finishes = {
  amber: [[255,121,45], [255,208,125]],
  warm:  [[255,170,87], [255,245,208]],
  cream: [[255,213,151], [255,254,241]],
  cool:  [[144,183,235], [240,250,255]]
};

// Settings follow this order. Each row keeps related lights together.
// The numbers are contact-shadow widths relative to the lamp canvas.
const bases = {
  opal:116, paper:85, linen:93, mushroom:97, stones:101,
  edison:83, lantern:85, votive:113, candle:111, fireplace:155,
  oldhouse:148, cabin:145, crystal:117, moon:90, crescent:113,
  bunny:93, cat:145, bear:126, ghost:138, toast:133
};

function restore(data, now) {
  const end = Number.isSafeInteger(data?.end) && data.end > 0 ? data.end : 0;
  const on = data?.on !== false && (!end || end > now);
  return {
    on, end: on ? end : 0,
    blackBackground: data?.blackBackground !== false,
    model: typeof data?.model === 'string' && Object.hasOwn(bases, data.model) ? data.model : 'opal',
    color: typeof data?.color === 'string' && Object.hasOwn(finishes, data?.color) ? data.color : 'warm',
    brightness: Number.isInteger(data?.brightness) && data.brightness >= 1 && data.brightness <= 100
      ? data.brightness : 55
  };
}

function timeLeft(end, now) {
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

// Small simplified fluted lamp for the home screen icon and missing artwork.
function drawLamp(buffer, width, height, color) {
  const [edge, center] = finishes[color];
  const {abs, pow, sqrt, sin, cos, exp, asin, min, max} = Math;
  const clamp = n => min(1, max(0, n));
  let seed = 327;
  const grain = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296 - .5;
  for (let row = 0; row < height; row++) {
    const y = (row + .5) / width;
    const v = (y - .394) / (y < .394 ? .39 : .349);
    const radius = .496 * pow(max(0, 1 - pow(abs(v), 2.38)), 1 / 2.38);
    const line = grain();
    for (let col = 0; col < width; col++) {
      const x = (col + .5) / width - .5;
      const i = 4 * (row * width + col);
      const u = x / .327;
      const round = sqrt(max(0, 1 - u*u));
      const bevel = .018 * (1 - sqrt(max(0,1 - pow(abs(u),28))));
      const top = .668 + .05 * round;
      const bottom = .867 + .049 * round - bevel;
      const noise = grain();
      const base = abs(u) < 1 && y > top && y <= bottom;
      if (base) {
        // Turned oak with long fibres bending around the cylinder.
        const a = asin(u);
        const t = y - top;
        const d = bottom - y;
        const h = y - .048 * round + .003 * sin(a*4 + 18*y) + .002*cos(a*11 - 23*y);
        const ring = h*262 + 1.4*sin(h*118+2*a) + .25*sin(680*h + 3*a);
        const wood = 6*sin(ring) - 15*pow(.5 + .5*cos(ring*1.13+a),9)
          + 4*sin(h*1450 + 2*sin(a*7)) + 4*line + 12*noise + 5*sin(a*9+h*39);
        const shade = (.63 + .41*round - .09*u + .06*cos(4*a)) *
          (1 - .39*exp(-t*80) - .36*exp(-d*110) - .25*t);
        const glint = 32*exp(-abs(t-.012)*210) + 15*exp(-d*45);
        for (let k=0;k<3;k++) {
          buffer[i+k] = (([188,126,74][k] + wood) * shade + glint) *
            (.68 + .32*edge[k]/[255,170,87][k]);
        }
      } else if (abs(x) < radius) {
        // Narrow vertical flutes wrap around the dome and converge at the crown.
        const z = x / radius;
        const depth = sqrt(1 - z*z);
        const theta = asin(z);
        const phase = theta * 62;
        const flute = cos(phase);
        const crease = pow(.5 - .5*flute, 5);
        const rim = (radius - abs(x)) * min(1, radius*3);

        const bloom = exp(-4.5*x*x - 5*(y-.36)**2);
        const heat = clamp(.02 + 1.12*bloom + .16*depth - .32*abs(v)**3 - .17*z*z);
        const reflection = (6*flute - 14*crease - 5*sin(phase)*z) * (1.3-.64*bloom)
          + 14*exp(-rim*80) + 19*exp(-abs(y-.01)*90) + noise*4;
        for (let k=0;k<3;k++) {
          buffer[i+k] = edge[k] + (center[k]-edge[k])*heat + reflection;
        }
      } else continue;
      buffer[i+3] = base
        ? 255 * clamp(width * min(.327 - abs(x), bottom - y))
        : 255 * clamp(width * (radius - abs(x)) * min(1, radius * 2.5));
    }
  }
}

if (typeof module !== 'undefined') module.exports = { drawLamp, restore, timeLeft, finishes, bases };
