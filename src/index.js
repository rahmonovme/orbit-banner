// orbit-banner — animated particle-orbit SVG banners for READMEs.
// Zero dependencies. Output is a single self-contained SVG that animates on GitHub
// (SMIL + CSS inside the SVG), respects prefers-reduced-motion and is deterministic per seed.

/** Built-in colour themes. Every colour is a plain CSS colour string. */
export const THEMES = {
  night: { bg: "#07070a", glow: "#f2c7a5", particle: "#ece6d8", title: "#eceae4", subtitle: "#f2c7a5", meta: "#8b8a91", border: "#ece6d8" },
  aurora: { bg: "#050b12", glow: "#3ee8b5", particle: "#c9fff0", title: "#eafff8", subtitle: "#3ee8b5", meta: "#6f8f8a", border: "#3ee8b5" },
  ember: { bg: "#0d0605", glow: "#ff6a3d", particle: "#ffd2b8", title: "#fff1ea", subtitle: "#ff8a5c", meta: "#9a7c72", border: "#ff6a3d" },
  ocean: { bg: "#040814", glow: "#4f8cff", particle: "#cfe0ff", title: "#eef4ff", subtitle: "#7fb0ff", meta: "#7482a0", border: "#4f8cff" },
  paper: { bg: "#f6f3ec", glow: "#d9a37a", particle: "#3a3530", title: "#1b1917", subtitle: "#a4683f", meta: "#7a746c", border: "#1b1917" },
};

export const SHAPES = ["orbit", "galaxy", "atom", "halo"];

const DEFAULTS = {
  title: "Hello, world",
  subtitle: "",
  eyebrow: "",
  meta: "",
  theme: "night",
  shape: "orbit",
  width: 1200,
  height: 360,
  particles: 220,
  seed: 7,
  speed: 1,
  align: "left",
  radius: 18,
  border: true,
};

/** Small, fast, seedable PRNG (mulberry32) so the same options always give the same SVG. */
export function rng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Escape text for safe use inside SVG/XML text and attribute values. */
export function escapeXml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
}

const r2 = (n) => Math.round(n * 100) / 100;
const gauss = (rand) => {
  // Box–Muller, clamped so a bad draw never throws a particle across the banner
  const u = 1 - rand(), v = rand();
  return Math.max(-3, Math.min(3, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)));
};

function validate(o) {
  if (!THEMES[o.theme] && typeof o.theme !== "object") throw new Error(`Unknown theme "${o.theme}". Use one of: ${Object.keys(THEMES).join(", ")}`);
  if (!SHAPES.includes(o.shape)) throw new Error(`Unknown shape "${o.shape}". Use one of: ${SHAPES.join(", ")}`);
  for (const k of ["width", "height", "particles", "speed"]) {
    if (!Number.isFinite(+o[k]) || +o[k] <= 0) throw new Error(`"${k}" must be a positive number`);
  }
  if (o.particles > 2000) throw new Error('"particles" is capped at 2000 to keep the SVG small');
  if (!["left", "center"].includes(o.align)) throw new Error('"align" must be "left" or "center"');
}

/**
 * Orbit layers for a shape. Each layer is a ring of particles that rotates as one group;
 * squashing the group vertically (ry/rx) turns a circle into a tilted orbit, so particles
 * visibly speed up and slow down as they swing around — that is the depth effect.
 */
function layers(shape) {
  switch (shape) {
    case "galaxy": return [
      { share: 0.45, r: 0.5, spread: 0.28, tilt: 0.34, rot: -12, dur: 70 },
      { share: 0.35, r: 0.82, spread: 0.12, tilt: 0.34, rot: -12, dur: 110 },
      { share: 0.2, r: 0.2, spread: 0.18, tilt: 0.5, rot: -12, dur: 40 },
    ];
    case "atom": return [
      { share: 0.34, r: 0.85, spread: 0.05, tilt: 0.3, rot: 0, dur: 22 },
      { share: 0.33, r: 0.85, spread: 0.05, tilt: 0.3, rot: 60, dur: 26 },
      { share: 0.33, r: 0.85, spread: 0.05, tilt: 0.3, rot: -60, dur: 30 },
    ];
    case "halo": return [
      { share: 0.7, r: 0.9, spread: 0.06, tilt: 1, rot: 0, dur: 90 },
      { share: 0.3, r: 0.62, spread: 0.08, tilt: 1, rot: 0, dur: 60, reverse: true },
    ];
    default: return [ // orbit
      { share: 0.62, r: 0.82, spread: 0.1, tilt: 0.36, rot: -8, dur: 48 },
      { share: 0.38, r: 0.55, spread: 0.12, tilt: 0.36, rot: -8, dur: 30, reverse: true },
    ];
  }
}

/**
 * Render a banner.
 * @param {Partial<typeof DEFAULTS> & {theme?: string|object}} options
 * @returns {string} SVG markup
 */
export function render(options = {}) {
  const o = { ...DEFAULTS, ...Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined)) };
  validate(o);
  const W = Math.round(+o.width), H = Math.round(+o.height);
  const t = typeof o.theme === "object" ? { ...THEMES.night, ...o.theme } : THEMES[o.theme];
  const rand = rng(o.seed);
  const speed = +o.speed;
  const center = o.align === "center";

  // Orbit sits on the right for left-aligned text, behind the text when centred.
  const cx = center ? W / 2 : W * 0.75;
  const cy = H / 2;
  const R = Math.min(center ? W * 0.42 : W * 0.21, H * 0.95);

  const parts = [];
  let made = 0;
  const L = layers(o.shape);
  L.forEach((layer, li) => {
    const n = li === L.length - 1 ? o.particles - made : Math.round(o.particles * layer.share);
    made += n;
    const dots = [];
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2;
      const rr = R * (layer.r + gauss(rand) * layer.spread * 0.5);
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      const size = r2(0.9 + rand() * rand() * 2.6);
      const op = r2(0.4 + rand() * 0.6);
      const tw = r2(2 + rand() * 5), tb = r2(rand() * 6);
      // only some particles twinkle: keeps the file small and the motion calm
      const twinkle = rand() < 0.35
        ? `<animate attributeName="opacity" values="${op};${r2(op * 0.15)};${op}" dur="${tw}s" begin="${tb}s" repeatCount="indefinite"/>`
        : "";
      dots.push(`<circle cx="${r2(x)}" cy="${r2(y)}" r="${size}" opacity="${op}">${twinkle}</circle>`);
    }
    const dur = r2(layer.dur / speed);
    const to = layer.reverse ? -360 : 360;
    const ringR = r2(R * layer.r);
    // the orbit's own path: drawn as a faint guide line and reused by the comet below
    const path = `M ${ringR} 0 A ${ringR} ${ringR} 0 1 ${layer.reverse ? 0 : 1} ${-ringR} 0 A ${ringR} ${ringR} 0 1 ${layer.reverse ? 0 : 1} ${ringR} 0`;
    // A bright comet with a fading tail laps each orbit several times faster than the dust,
    // so the motion reads at a glance even in a small README preview. It lives outside the
    // squashed group (its path is a real ellipse) so the head stays round, not a flat smear.
    const lap = r2(Math.max(4, layer.dur / 5) / speed);
    const ry = r2(ringR * layer.tilt), sw = layer.reverse ? 0 : 1;
    const epath = `M ${ringR} 0 A ${ringR} ${ry} 0 1 ${sw} ${-ringR} 0 A ${ringR} ${ry} 0 1 ${sw} ${ringR} 0`;
    const comet = [];
    if (li < 2) {
      const tail = 18;
      for (let k = tail; k >= 0; k--) {
        const begin = `${r2(-k * lap * 0.009 - li * lap * 0.45)}s`;
        const motion = `<animateMotion dur="${lap}s" begin="${begin}" repeatCount="indefinite" path="${epath}"/>`;
        if (k === 0) {
          comet.push(`<circle r="11" fill="${t.glow}" opacity=".28" filter="url(#ob-blur)">${motion}</circle>`);
          comet.push(`<circle r="3.6" fill="#fff">${motion}</circle>`);
        } else {
          const f = 1 - k / (tail + 1);
          comet.push(`<circle r="${r2(0.6 + 2.6 * f)}" fill="${t.glow}" opacity="${r2(0.85 * f)}">${motion}</circle>`);
        }
      }
    }
    parts.push(
      `<g transform="translate(${r2(cx)} ${r2(cy)}) rotate(${layer.rot}) scale(1 ${layer.tilt})">` +
      `<path d="${path}" fill="none" stroke="${t.particle}" stroke-opacity=".1" vector-effect="non-scaling-stroke"/>` +
      `<g class="spin" fill="${t.particle}"><animateTransform attributeName="transform" type="rotate" from="0" to="${to}" dur="${dur}s" repeatCount="indefinite"/>${dots.join("")}</g>` +
      `</g>` +
      (comet.length ? `<g transform="translate(${r2(cx)} ${r2(cy)}) rotate(${layer.rot})">${comet.join("")}</g>` : "")
    );
  });

  // a few slow stars in the background
  const stars = [];
  for (let i = 0; i < Math.round(o.particles / 4); i++) {
    stars.push(`<circle cx="${r2(rand() * W)}" cy="${r2(rand() * H)}" r="${r2(0.3 + rand() * 0.7)}" opacity="${r2(0.08 + rand() * 0.3)}"/>`);
  }

  // text block
  const tx = center ? W / 2 : Math.round(W * 0.055);
  const anchor = center ? "middle" : "start";
  const titleSize = Math.round(Math.min(H * 0.21, (center ? W * 0.9 : W * 0.6) / Math.max(6, [...o.title].length) * 1.75));
  const lines = [];
  let y = H / 2 - (o.subtitle ? titleSize * 0.18 : -titleSize * 0.3);
  if (o.eyebrow) lines.push(`<text x="${tx}" y="${r2(y - titleSize * 1.05)}" class="ob-eyebrow" text-anchor="${anchor}">${escapeXml(o.eyebrow)}</text>`);
  lines.push(`<text x="${tx}" y="${r2(y)}" class="ob-title" text-anchor="${anchor}" font-size="${titleSize}">${escapeXml(o.title)}</text>`);
  if (o.subtitle) lines.push(`<text x="${tx}" y="${r2(y + titleSize * 0.72)}" class="ob-sub" text-anchor="${anchor}" font-size="${Math.round(titleSize * 0.42)}">${escapeXml(o.subtitle)}</text>`);
  if (o.meta) lines.push(`<text x="${tx}" y="${r2(H - H * 0.14)}" class="ob-meta" text-anchor="${anchor}">${escapeXml(o.meta)}</text>`);

  const rx = Math.max(0, +o.radius);
  const glowR = r2(R * 1.15);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml([o.title, o.subtitle].filter(Boolean).join(" — "))}">
<title>${escapeXml([o.title, o.subtitle].filter(Boolean).join(" — "))}</title>
<defs>
<radialGradient id="ob-glow" cx="${r2(cx)}" cy="${r2(cy)}" r="${glowR}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${t.glow}" stop-opacity=".32"/><stop offset=".45" stop-color="${t.glow}" stop-opacity=".08"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>
<filter id="ob-blur" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath id="ob-clip"><rect width="${W}" height="${H}" rx="${rx}"/></clipPath>
<style>
.ob-title{font-family:"Segoe UI",Inter,"Helvetica Neue",Arial,sans-serif;font-weight:650;letter-spacing:-.02em;fill:${t.title};animation:ob-rise 1.1s cubic-bezier(.2,.8,.2,1) both}
.ob-sub{font-family:Georgia,"Times New Roman",serif;font-style:italic;fill:${t.subtitle};animation:ob-rise 1.1s .25s cubic-bezier(.2,.8,.2,1) both}
.ob-eyebrow,.ob-meta{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:${Math.max(11, Math.round(H * 0.038))}px;letter-spacing:.28em;fill:${t.meta};animation:ob-fade 1.4s .5s both}
.ob-core{animation:ob-pulse ${r2(6 / speed)}s ease-in-out infinite;transform-origin:${r2(cx)}px ${r2(cy)}px}
@keyframes ob-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes ob-fade{from{opacity:0}to{opacity:1}}
@keyframes ob-pulse{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){.ob-title,.ob-sub,.ob-eyebrow,.ob-meta,.ob-core{animation:none}}
</style>
</defs>
<g clip-path="url(#ob-clip)">
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<circle class="ob-core" cx="${r2(cx)}" cy="${r2(cy)}" r="${glowR}" fill="url(#ob-glow)"/>
<g fill="${t.particle}">${stars.join("")}</g>
${parts.join("\n")}
${lines.join("\n")}
</g>
${o.border ? `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${rx}" fill="none" stroke="${t.border}" stroke-opacity=".14"/>` : ""}
</svg>
`;
}

export default render;
