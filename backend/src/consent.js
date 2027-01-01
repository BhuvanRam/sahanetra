import { readFileSync } from "node:fs";
import { join } from "node:path";

const TEST_LINE = "Agent rule pull request test.";

export function loadConsentText(backendRoot) {
  const path = join(backendRoot, "..", "docs", "specs", "consent.md");
  const raw = readFileSync(path, "utf8");
  return raw
    .split("\n")
    .filter((line) => line.trim() !== TEST_LINE)
    .join("\n")
    .trim();
}
