#!/usr/bin/env node
// CLI: orbit-banner --title "Ada Lovelace" --subtitle "analyst" --out banner.svg
import { writeFileSync, readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { render, THEMES, SHAPES } from "../src/index.js";

const HELP = `orbit-banner — animated particle-orbit SVG banners for your README

Usage
  orbit-banner --title <text> [options]

Options
  -t, --title <text>       Main line (required)
  -s, --subtitle <text>    Second line, set in italic serif
  -e, --eyebrow <text>     Small caps line above the title
  -m, --meta <text>        Small caps line at the bottom
      --theme <name>       ${Object.keys(THEMES).join(" | ")}   (default: night)
      --shape <name>       ${SHAPES.join(" | ")}   (default: orbit)
      --align <side>       left | center   (default: left)
      --width <px>         default 1200
      --height <px>        default 360
      --particles <n>      default 220 (max 2000)
      --speed <x>          animation speed multiplier, default 1
      --seed <n>           same seed = same banner, default 7
      --no-border          drop the hairline border
  -c, --config <file>      read options from a JSON file (flags still win)
  -o, --out <file>         write to a file instead of stdout
  -h, --help               show this help
  -v, --version            print the version
`;

let args;
try {
  ({ values: args } = parseArgs({
    options: {
      title: { type: "string", short: "t" }, subtitle: { type: "string", short: "s" },
      eyebrow: { type: "string", short: "e" }, meta: { type: "string", short: "m" },
      theme: { type: "string" }, shape: { type: "string" }, align: { type: "string" },
      width: { type: "string" }, height: { type: "string" }, particles: { type: "string" },
      speed: { type: "string" }, seed: { type: "string" }, "no-border": { type: "boolean" },
      config: { type: "string", short: "c" }, out: { type: "string", short: "o" },
      help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" },
    },
  }));
} catch (e) {
  console.error(`orbit-banner: ${e.message}\nRun with --help for usage.`);
  process.exit(2);
}

if (args.help) { process.stdout.write(HELP); process.exit(0); }
if (args.version) {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  console.log(pkg.version); process.exit(0);
}

const fromFile = args.config ? JSON.parse(readFileSync(args.config, "utf8")) : {};
const num = (v) => (v === undefined ? undefined : Number(v));
const opts = {
  ...fromFile,
  ...Object.fromEntries(Object.entries({
    title: args.title, subtitle: args.subtitle, eyebrow: args.eyebrow, meta: args.meta,
    theme: args.theme, shape: args.shape, align: args.align,
    width: num(args.width), height: num(args.height), particles: num(args.particles),
    speed: num(args.speed), seed: num(args.seed), border: args["no-border"] ? false : undefined,
  }).filter(([, v]) => v !== undefined)),
};

if (!opts.title) { console.error("orbit-banner: --title is required. Run with --help for usage."); process.exit(2); }

try {
  const svg = render(opts);
  if (args.out) { writeFileSync(args.out, svg); console.error(`orbit-banner: wrote ${args.out} (${(svg.length / 1024).toFixed(1)} KB)`); }
  else process.stdout.write(svg);
} catch (e) {
  console.error(`orbit-banner: ${e.message}`);
  process.exit(1);
}
