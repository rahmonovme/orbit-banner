<p align="center">
  <img src="examples/night-orbit.svg" alt="An animated orbit-banner: a title on the left, a tilted ring of particles with two comets on the right" width="100%">
</p>

<h1 align="center">orbit-banner</h1>

<p align="center">
  <b>Animated particle-orbit SVG banners for your GitHub README.</b><br>
  One command, one self-contained <code>.svg</code>, zero dependencies.
</p>

<p align="center">
  <a href="https://github.com/rahmonovme/orbit-banner/actions/workflows/ci.yml"><img src="https://github.com/rahmonovme/orbit-banner/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <img src="https://img.shields.io/badge/dependencies-0-2ea44f" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/node-%E2%89%A518.3-339933?logo=node.js&logoColor=white" alt="Node 18.3 or newer">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

---

Profile READMEs all start to look the same: a typing-text GIF and a row of stat cards.
**orbit-banner** draws something calmer — a tilted orbit of drifting particles, a glowing core and
bright comets that lap the ring — and it is just an SVG, so GitHub renders and animates it in place.
No GIF, no external service at view time, nothing to host.

## Gallery

| | |
|---|---|
| <img src="examples/aurora-galaxy.svg" alt="aurora theme, galaxy shape"> `--theme aurora --shape galaxy` | <img src="examples/ember-atom.svg" alt="ember theme, atom shape"> `--theme ember --shape atom` |
| <img src="examples/ocean-halo.svg" alt="ocean theme, halo shape, centred"> `--theme ocean --shape halo --align center` | <img src="examples/paper-orbit.svg" alt="paper theme for light READMEs"> `--theme paper` |

## Quick start

```bash
npx github:rahmonovme/orbit-banner --title "Your Name" --subtitle "what you do" --out banner.svg
```

Then put it at the top of your README:

```md
<img src="banner.svg" alt="Your Name — what you do" width="100%">
```

## Three ways to use it

### 1 · CLI

```bash
orbit-banner \
  --title "Ada Lovelace" \
  --subtitle "analyst of the analytical engine" \
  --eyebrow "— PORTFOLIO · LONDON" \
  --meta "MATHEMATICS · ALGORITHMS · POETRY" \
  --theme night --shape orbit --out banner.svg
```

Options can also live in a JSON file: `orbit-banner --config banner.json` (flags still win).

### 2 · Library

```js
import { render } from "orbit-banner";

const svg = render({ title: "Ada Lovelace", theme: "aurora", shape: "galaxy", seed: 3 });
```

Types ship with the package (`src/index.d.ts`).

### 3 · GitHub Action

Regenerate the banner whenever you like — on a schedule, on push, or by hand:

```yaml
# .github/workflows/banner.yml
name: banner
on: { workflow_dispatch: {}, push: { branches: [main] } }
permissions: { contents: write }
jobs:
  banner:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: rahmonovme/orbit-banner@v1
        with:
          title: Ada Lovelace
          subtitle: analyst of the analytical engine
          theme: night
          out: assets/banner.svg
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add assets/banner.svg
          git diff --cached --quiet || git commit -m "chore: refresh banner" && git push
```

## Options

| Option | Default | |
|---|---|---|
| `title` | — | Main line. Required on the CLI. |
| `subtitle` | | Second line, italic serif. |
| `eyebrow` | | Small caps line above the title. |
| `meta` | | Small caps line at the bottom. |
| `theme` | `night` | `night` · `aurora` · `ember` · `ocean` · `paper`, or an object (library) that overrides any colour. |
| `shape` | `orbit` | `orbit` · `galaxy` · `atom` · `halo` |
| `align` | `left` | `left` puts the orbit on the right; `center` puts it behind the text. |
| `width` × `height` | `1200` × `360` | Pixels. The SVG scales cleanly, so set `width="100%"` in your README. |
| `particles` | `220` | Up to 2000. ~220 keeps the file around 30 KB. |
| `speed` | `1` | Multiplies every animation speed. |
| `seed` | `7` | Same seed → byte-identical SVG, so your git history stays clean. |
| `border` | `true` | Hairline border. CLI: `--no-border`. |

## How it works

* Particles are placed on rings, and each ring is one SVG group rotated with SMIL
  `<animateTransform>`. The group is squashed vertically, which turns a circle into a tilted
  ellipse — so particles visibly speed up and slow down as they swing around, giving depth
  without any 3D math at view time.
* Comets ride a true ellipse with `<animateMotion>`; their tails are the same motion started a few
  milliseconds earlier, so the trail always follows the curve.
* Text and the glowing core use CSS keyframes inside the SVG, and stop for visitors who set
  `prefers-reduced-motion`.
* A seeded PRNG (mulberry32) makes the output deterministic.

GitHub serves README images through its image proxy as `<img>`, which allows SMIL and CSS animation
but not scripts — orbit-banner uses no scripts at all.

## Contributing

Ideas for new shapes and themes are very welcome. Read [CONTRIBUTING](https://github.com/rahmonovme/.github/blob/main/CONTRIBUTING.md),
run `npm test`, and if you change rendering run `npm run examples` so the gallery stays current.

## License

[MIT](LICENSE) © [Ismoil Rahmonov](https://ismoilrahmonov.com)
