# Five clicks on the live page

A smoke test on 26 December 2026 used the [deployed page](https://laozidabo.github.io/LandedHere/) in one cloud Chrome session. After starting the test, a computer-use agent chose each location visually from a new screenshot. Each measurement came from a browser coordinate click. No DOM target lookup, simulation, remote desktop client or hardware mouse was used for these five points. Input source was manually set to **AI agent**.

The same session entered the mixed-language sample with the browser input tool. All 15 code points matched. This checks a browser input path only. An OS input method may behave differently.

The exported pointer measurements below are from the first deployed build at [ef32c5f](https://github.com/laozidabo/LandedHere/tree/ef32c5f4919bc33c7ea0a7ab98fc9acc75d62a16). A later presentation fix hides signed zero in the on-screen table. This run checks that the tool works end to end. It does not estimate accuracy across systems or models.

## LandedHere 0.1.0

Pad-local CSS px. Δ = landed − target. Right and down are positive. Patterns describe observations only.

### Run · agent

Pad 824 × 477.359 CSS px · DPR 1 · viewport scale 1 · radius 16 px

**5/5 hits** · mean 0.317 px · median 0.227 px · RMS 0.343 px · max 0.478 px

Mean Δx 0 px · mean Δy -0.227 px · pattern aligned

| # | Target (x, y) | Landed (x, y) | Δx | Δy | Error |
|---:|---:|---:|---:|---:|---:|
| 1 | 164.8, 95.472 | 165, 95.453 | +0.2 | -0.019 | 0.201 |
| 2 | 659.2, 95.472 | 659, 95.453 | -0.2 | -0.019 | 0.201 |
| 3 | 412, 238.68 | 412, 238.453 | 0 | -0.227 | 0.227 |
| 4 | 164.8, 381.888 | 165, 381.453 | +0.2 | -0.434 | 0.478 |
| 5 | 659.2, 381.888 | 659, 381.453 | -0.2 | -0.434 | 0.478 |
