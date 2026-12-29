// CSV column count: one integer per input line.
// Fields are separated by commas outside double-quoted sections.
// A double-quote opens a quoted section until the next double-quote;
// a doubled double-quote inside a quoted section is one literal quote.
// Field count = 1 + outside-quote commas; empty line = 1 field.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputDir = "/input";
const outputDir = "/output";

const names = readdirSync(inputDir).filter((n) => n.endsWith(".in"));
names.sort();
const inName = names[0];
const id = inName.slice(0, -3);
const data = readFileSync(inputDir + "/" + inName);

// Single left-to-right scan over the raw bytes. Working on bytes (not
// decoded text) is safe here: LF, CR, '"' and ',' are ASCII, and no
// byte of a multi-byte UTF-8 sequence (including a BOM) can equal one
// of them, so unicode content never disturbs the state machine.
const LF = 10;
const CR = 13;
const QUOTE = 34;
const COMMA = 44;

const out: string[] = [];
let count = 1; // fields on the current line: 1 + outside-quote commas
let inQuote = false; // reset at every LF: quote state never crosses lines
let lineHasBytes = false; // any byte since the last LF (CR included)

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === LF) {
    out.push(count + "\n");
    count = 1;
    inQuote = false;
    lineHasBytes = false;
    continue;
  }
  lineHasBytes = true;
  if (b === CR) {
    continue; // ignored: CRLF counts exactly like LF
  }
  if (b === QUOTE) {
    if (!inQuote) {
      inQuote = true; // opens a quoted section
    } else if (data[i + 1] === QUOTE) {
      i++; // doubled quote inside quotes: one literal quote, stay inside
    } else {
      inQuote = false; // closes the quoted section (also at end of input)
    }
  } else if (b === COMMA && !inQuote) {
    count++;
  }
}
// A final line without LF still counts if it has any byte; a trailing
// LF (or an empty file) creates no extra line.
if (lineHasBytes) {
  out.push(count + "\n");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/" + id + ".out", out.join(""));
