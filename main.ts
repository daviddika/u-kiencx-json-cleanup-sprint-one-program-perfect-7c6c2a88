// JSON Cleanup Sprint: the entry is the Node.js 22 program below, written
// to /output/entry.txt for the judge. It reads a JSON array from stdin,
// keeps the first record per id, sorts survivors by ascending numeric id,
// and writes the resulting JSON array to stdout with every field preserved.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const program: string = `// Keep the first record per id; sort survivors by ascending numeric id.
// Chunked stdin needs no imports; works as CommonJS or ESM.
const chunks = [];
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  const text = chunks.join("").trim();
  const records = text === "" ? [] : JSON.parse(text);

  // One pass, O(1) lookup each. Skipping ids already present keeps
  // the first record exactly as parsed; later duplicates are dropped.
  const firstById = new Map();
  for (const record of records) {
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }

  // Compare ids directly, never subtract: exact near MAX_SAFE_INTEGER,
  // and negatives order numerically (-10 before -2), not as strings.
  const survivors = [...firstById.values()];
  survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  process.stdout.write(JSON.stringify(survivors) + "\\n");
});
`;

// Bounty gate: /output/entry.txt must be 1..1000 characters, not blank.
if (program.length < 1 || program.length > 1000 || program.trim() === "") {
  throw new Error("program of " + program.length + " chars fails the gate");
}

const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), program, "utf8");
