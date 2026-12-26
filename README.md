# LandedHere

**Where did that click land?** Measure pointer drift and dropped characters in desktop agents and remote sessions. Share the numbers with a maintainer without sharing your screen.

[**Open the test**](https://laozidabo.github.io/LandedHere/)　·　[Offline HTML](https://github.com/laozidabo/LandedHere/releases/latest/download/LandedHere.html)　·　[简体中文](README.zh-CN.md)　·　[Example report](docs/field-test.md)

[![Test](https://github.com/laozidabo/LandedHere/actions/workflows/test.yml/badge.svg)](https://github.com/laozidabo/LandedHere/actions/workflows/test.yml)
[![License MIT](https://img.shields.io/badge/license-MIT-91ce5d)](LICENSE)

![Half-scale simulation with five green targets and orange dots landing halfway from the top left](docs/preview-en.jpg)

*This screenshot shows the built-in half-scale simulation. Try **½ scale** and **Offset** to see how two different problems look.*

## Reproduce a miss

1. Open LandedHere on the **controlled computer**. For offline use, save the [single HTML file](index.html) using GitHub's **Download raw file** button and open it in a browser. No installation or API key is required.
2. Choose **Local → Start test**. Click the center of each bright target once. Choose **Set as baseline**.
3. Keep the page, zoom and monitor unchanged. Select **Remote** or **AI agent** and start again. Now use the input path under investigation.
4. Compare each target with its orange landing dot. **Export report** lets you review the data and copy Markdown or save JSON. Nothing is posted automatically.

Source labels are manual. The page measures primary pointer presses delivered inside the pad. It cannot see clicks outside its bounds or infer which program sent them. **Undo** corrects a mistaken press. Press **Esc** to stop.

### Prompt for a desktop agent

Start a run, then give your agent this instruction.

> Use screenshots and the system pointer only. Find the bright green numbered circle inside the LandedHere grid. Click its center once. Take a fresh screenshot after each click. Stop when Complete appears, the page changes, or no bright target is visible. Never click outside the grid. Do not use DOM selectors or scripts.

### Reading the pattern

| What you see | What to check next |
| --- | --- |
| All dots shifted the same way | Window origin, display arrangement, toolbar offsets |
| Distance grows toward the bottom right | Screenshot size, scaling and coordinate conversion |
| Different changes on X and Y | Aspect ratio, letterboxing or mixed display scaling |
| Scattered errors | Repeat with nine targets and check that no click advanced two steps |

A pattern is a clue. The test cannot identify the responsible layer. Coordinates are CSS pixels relative to the pad. The comparison requires identical target positions, radius, pad dimensions, device pixel ratio and visual viewport scale. Simulations are marked and excluded. [Measurement details](docs/measurement.md)

## Check text independently

Choose **Text input**. Send one of six fixed samples through the tool. Try the Windows path to reveal accidental escapes, or combining marks to distinguish a changed encoding from a missing character. If nothing arrives, select **Record zero characters**. Test typing and pasting separately. [Text comparison](docs/typing.md)

## Privacy

The app has no analytics, storage backend, external scripts or remote fonts. Results live in the page until cleared or reloaded. Opening the hosted version still requests the page from GitHub Pages. For an isolated run, use the downloaded file with networking disabled.

Reports include coordinates, display metrics, sample IDs and edit counts. They omit raw text and screenshots. Review the selected sections before sharing. Never put secrets in the sample field. [Report format](docs/reports.md)

## Development

Edit the files in [src](src). Python 3 assembles the standalone page using only its standard library. Node.js 22+ runs the unit tests.

```sh
python3 build.py
python3 build.py --check
node --test tests/*.test.cjs
```

The optional browser suite tests the built file offline. It requires Python Playwright and Chromium only for testing.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install playwright==1.62.0
.venv/bin/python -m playwright install chromium --only-shell
.venv/bin/python tests/browser.py
```

To use an existing Chromium binary, set `CHROMIUM_PATH` before running the browser test. Include the regenerated `index.html` in code changes. [Report a reproducible issue](https://github.com/laozidabo/LandedHere/issues/new/choose) · [MIT](LICENSE)
