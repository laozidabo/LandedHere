# Text checks

Use a fixed sample to see what reached a browser text box. Try the same sample locally and through your remote desktop or computer-use agent. Keep the browser, OS input language and keyboard layout constant. Compare typing and paste in separate runs, and wait until any input method has committed the text.

If all characters are lost, click **Record zero characters** while the box is empty. The initial blank box stays unmeasured until you do this.

Use only the provided sample. The comparison result omits both input strings. The receiving page still handles any text you enter, and remote desktop software, browser extensions and input methods may see it.

| Sample ID | What to look for |
| --- | --- |
| `mixed` | Chinese characters, full-width punctuation, Latin letters and an emoji in one field |
| `path` | Literal backslashes in `C:\temp\notes.txt` turning into a tab or newline |
| `lines` | Dropped, reversed or joined lines |
| `korean` | Hangul and Latin letters surviving the same input path |
| `punctuation` | Keyboard layout differences, typographic quotes and punctuation width |
| `combining` | A letter and its accent becoming a single precomposed character |

## Reading the result

`LHText.compare(expected, actual)` converts CRLF and lone CR to LF on both sides. All fields below use those converted strings. Spaces, trailing newlines, case and other characters are preserved.

| Field | Meaning |
| --- | --- |
| `equal` | Identical sequences of Unicode code points |
| `expectedLength`, `actualLength` | Number of code points in each string |
| `first` | One-based position immediately after the common prefix, or `null` on a match |
| `insertions`, `deletions`, `substitutions` | Counts in one shortest sequence of edits from expected to actual |
| `normalizedEqual` | Whether the strings match after additional Unicode NFC normalization |

For example, if the expected text is `a🌱你한` and the received text is `a🌱你你한`, the common prefix is three code points. The first difference is at position 4. The edit counts show one insertion. With two adjacent identical characters, the result cannot tell which one was introduced.

A code point is the unit of comparison. An emoji like 🌱 counts as one. An emoji joined from several symbols can count as several. The combining sample deliberately uses separate accents. If `equal` is false and `normalizedEqual` is true, the strings are canonically equivalent but encoded with different code points. The edit counts retain the original difference.

## Method and limits

Each insertion, deletion and substitution costs one. The sum of the three counts is the Levenshtein distance. Several alignments can have that cost. Backtracking from the end gives priority to a match or substitution, then a deletion, then an insertion. A swap has no special cost. The counts describe text differences and do not reconstruct individual key events.

Each argument must be a string of at most 512 code points after line ending conversion. Invalid types raise `TypeError`. Longer strings raise `RangeError` without returning a partial result. The largest distance table has 513 × 513 unsigned 16-bit cells, about 514 KiB.

A match applies only to this field and this run. Repeat the check in the target native application if it matters. A difference alone cannot identify the responsible keyboard, input method, agent, remote transport or application.

Run the engine tests from the repository root with `node --test tests/text.test.cjs`.
