# Reading a LandedHere report

Use the Markdown copy for an issue and the JSON download for further analysis.
Both come from the same allowlist. The JSON keeps full numeric precision. Markdown
rounds measurements to three decimal places, so a very small offset may display
as zero.

## What to check before sharing

Reports include test modes, pad dimensions, device pixel ratio (DPR), visual viewport scale, hit radius,
target positions, recorded landing positions and measurement summaries. A text
test adds its fixed sample ID, lengths, difference position and edit counts.
The report excludes raw input, screenshots, page URLs, timestamps, browser
identifiers, and arbitrary notes. The dimensions, DPR and counts may still
reveal details about the test environment. Review the report before posting.

To help reproduce a problem, describe the tool and its version, which display
you tested, any scaling or zoom settings, and whether the behavior repeats.
Use the fixed text samples. Keep personal data out of the test and the issue.

## Interpreting differences

Coordinates use CSS pixels measured from the pad's top-left corner. Positive
horizontal error points right. Positive vertical error points down. A row with
a target of (160, 80) and a landing at (163, 76) has Δx = +3, Δy = −4 and a
distance of 5 px. With a radius of 5 px, this counts as a hit.

A comparison requires two measured runs with identical width, height, DPR, visual viewport scale,
radius and ordered targets. The report subtracts the baseline from the current
run. A negative change in mean error means the new clicks landed closer on
average. A positive change in hit count means more targets were hit. Check
individual rows too, since the average can hide a bad corner.

The check cannot tell whether the user moved the browser to another monitor
or changed an external tool. Keep these conditions fixed unless changing one
is the purpose of the experiment. The fit describes the observed coordinates
and cannot establish what caused the error.

## JSON fields

The schema is `landedhere/v1`. The `version` field identifies the app release.
Missing sections are `null`.

| Field | Contents |
| --- | --- |
| `run`, `baseline` | Complete 5- or 9-target measurements. Each includes `mode`, `simulated`, `width`, `height`, `dpr`, `zoom` (visual viewport scale, defaults to 1 when unavailable), `radius`, `rows` and `stats`. |
| `rows[]` | Target `tx, ty`, landing `x, y`, signed differences `dx, dy` and Euclidean distance `error`. |
| `comparison` | `meanDelta`, `hitsDelta` and `errorDeltas` in target order. Unavailable if geometry differs or either run is simulated. |
| `typing` | Fixed sample `id` and aggregate `stats`. The first different code point uses one-based indexing and is `null` for an exact match. |

Measured modes are `manual`, `remote` and `agent`. The mode is a user-supplied
label. Synthetic examples use `demo-scale` or `demo-offset` and are marked
`simulated: true` in JSON and **SIMULATED** in Markdown.

See [pointer measurements](measurement.md) and [text comparison](typing.md)
for the calculation details.
