import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { render, THEMES, SHAPES, escapeXml, rng } from "../src/index.js";

const cli = new URL("../bin/orbit-banner.js", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

test("renders a well-formed svg with the title", () => {
  const svg = render({ title: "Ada Lovelace", subtitle: "analyst" });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /<\/svg>\s*$/);
  assert.ok(svg.includes(">Ada Lovelace</text>"));
  assert.ok(svg.includes('aria-label="Ada Lovelace — analyst"'));
});

test("same options give byte-identical output (deterministic)", () => {
  assert.equal(render({ title: "x", seed: 42 }), render({ title: "x", seed: 42 }));
  assert.notEqual(render({ title: "x", seed: 1 }), render({ title: "x", seed: 2 }));
});

test("escapes user text so it cannot inject markup", () => {
  const svg = render({ title: '<script>alert("x")</script>', subtitle: "a & b" });
  assert.ok(!svg.includes("<script>"));
  assert.ok(svg.includes("&lt;script&gt;"));
  assert.ok(svg.includes("a &amp; b"));
  assert.equal(escapeXml(`'"<>&`), "&apos;&quot;&lt;&gt;&amp;");
});

test("every theme and shape renders", () => {
  for (const theme of Object.keys(THEMES)) for (const shape of SHAPES) {
    const svg = render({ title: "t", theme, shape });
    assert.ok(svg.includes(THEMES[theme].bg), `${theme}/${shape}`);
  }
});

test("draws exactly the requested number of orbiting particles", () => {
  for (const shape of SHAPES) {
    const svg = render({ title: "t", shape, particles: 123 });
    const spinGroups = [...svg.matchAll(/<g class="spin"[^>]*>([\s\S]*?)<\/g>/g)];
    const total = spinGroups.reduce((n, m) => n + (m[1].match(/<circle cx=/g) || []).length, 0);
    assert.equal(total, 123, shape);
  }
});

test("animates: rotating dust and comets on a motion path", () => {
  const svg = render({ title: "t" });
  assert.ok(svg.includes('<animateTransform attributeName="transform" type="rotate"'));
  assert.ok(svg.includes("<animateMotion"));
  assert.ok(svg.includes("prefers-reduced-motion"));
});

test("speed scales animation durations", () => {
  const slow = render({ title: "t", speed: 1 }).match(/type="rotate" from="0" to="-?360" dur="([\d.]+)s"/)[1];
  const fast = render({ title: "t", speed: 2 }).match(/type="rotate" from="0" to="-?360" dur="([\d.]+)s"/)[1];
  assert.equal(Number(slow) / 2, Number(fast));
});

test("custom theme objects merge over the default theme", () => {
  const svg = render({ title: "t", theme: { bg: "#123456" } });
  assert.ok(svg.includes('fill="#123456"'));
  assert.ok(svg.includes(THEMES.night.particle));
});

test("rejects bad options with a clear message", () => {
  assert.throws(() => render({ theme: "nope" }), /Unknown theme/);
  assert.throws(() => render({ shape: "cube" }), /Unknown shape/);
  assert.throws(() => render({ width: -1 }), /positive/);
  assert.throws(() => render({ particles: 5000 }), /capped/);
  assert.throws(() => render({ align: "right" }), /align/);
});

test("rng is seedable and stays in [0, 1)", () => {
  const a = rng(5), b = rng(5);
  for (let i = 0; i < 1000; i++) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); }
});

test("cli writes svg to stdout and validates input", () => {
  const out = execFileSync(process.execPath, [cli, "--title", "Hi", "--theme", "ocean"], { encoding: "utf8" });
  assert.ok(out.startsWith("<svg"));
  assert.throws(() => execFileSync(process.execPath, [cli], { stdio: "pipe" }), /--title is required/);
});
