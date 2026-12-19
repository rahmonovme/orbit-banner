// Regenerates the preview images used in the README.
import { writeFileSync } from "node:fs";
import { render } from "../src/index.js";

const ex = {
  "night-orbit": { title: "Ada Lovelace", subtitle: "analyst of the analytical engine", eyebrow: "— PORTFOLIO · LONDON", meta: "MATHEMATICS · ALGORITHMS · POETRY", theme: "night", shape: "orbit" },
  "aurora-galaxy": { title: "aurora-db", subtitle: "a tiny key–value store", eyebrow: "— v2.0 IS OUT", theme: "aurora", shape: "galaxy", seed: 3 },
  "ember-atom": { title: "Ember Labs", subtitle: "hardware that ships", theme: "ember", shape: "atom", seed: 11 },
  "ocean-halo": { title: "Hello, I'm Sam", subtitle: "I build things for the web", theme: "ocean", shape: "halo", align: "center", seed: 5 },
  "paper-orbit": { title: "Field Notes", subtitle: "a weekly newsletter", eyebrow: "— ISSUE 42", theme: "paper", shape: "orbit", seed: 9 },
};
for (const [name, o] of Object.entries(ex)) writeFileSync(new URL(`../examples/${name}.svg`, import.meta.url), render(o));
console.log(`wrote ${Object.keys(ex).length} examples`);
