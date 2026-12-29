[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/Liamabukcubung22/csvcol-3d3d3f78-20261229/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/Liamabukcubung22/csvcol-3d3d3f78-20261229/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

# CSV Column Count

Entry for the make.fun bounty
[u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78).

Each test gives one UTF-8 text file of CSV lines; the entry writes one
integer per line: the field count of that line. Fields are separated by
commas outside double-quoted sections. A double-quote opens a quoted
section until the next double-quote, and a doubled double-quote inside a
quoted section is one literal double-quote. Field count is
`1 + outside-quote commas`, so an empty line counts as 1 field.

## Design

`main.ts` (Node, no network, no dependencies) reads the single
`/input/<id>.in` file and writes `/output/<id>.out`, creating the output
directory if needed.

The whole input is scanned once, left to right, as raw bytes. Working on
bytes is safe because LF, CR, `"` and `,` are ASCII and no byte of a
multi-byte UTF-8 sequence (including a BOM) can equal one of them, so
unicode content never disturbs the state machine.

State per line: the running field count (starting at 1) and whether the
scan is inside a quoted section. Quote state resets at every LF, CR is
ignored (CRLF counts exactly like LF), a quote inside a quoted section
followed by another quote is a literal quote and the scan stays inside,
and any other quote toggles the quoted state. A final line without LF
still counts if it has any byte; a trailing LF or an empty file produces
no extra line. Output lines are joined once and written once.

## Local validation

Validated locally against an independent naive reference implementation
written from the specification (split into lines first, then count),
plus hand-computed edge cases. Exact results:

- 39 hand-computed edge cases, each run as its own file (empty file,
  empty lines, quoted commas, doubled quotes, unclosed quote, quote
  reset across lines, CRLF, lone CR, unicode/emoji, BOM, missing final
  newline, 1000 commas quoted and unquoted): 0 mismatches.
- Exhaustive single-line strings over `{a, ,, "}` of length 0–10:
  88,573 cases, 0 mismatches.
- Exhaustive strings over `{a, ,, ", LF}` of length 0–7: 21,845 cases,
  0 mismatches.
- Exhaustive strings over `{a, ,, ", LF, CR}` of length 0–6: 19,531
  cases, 0 mismatches.
- 3,000 random fuzz inputs (weighted tokens including quotes, commas,
  LF, CR, tabs, unicode and BOM, up to 200 tokens), the first 200 also
  run as individual files: 0 mismatches.
- 5,000 structured CSV rows with field counts known by construction
  (plain, quoted, and doubled-quote fields): 0 mismatches.
- 3 large random files (~100 KB, ~500 KB, ~1 MB of tokens) compared
  against the reference: 0 mismatches.
