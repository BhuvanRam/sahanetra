import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

function ensureDir(path) {
  mkdirSync(path, { recursive: true });
}

export function createLocalObjectStore(dataDir) {
  const summariesDir = join(dataDir, "summaries");
  ensureDir(summariesDir);

  function objectPath(key) {
    if (!key || key.includes("..") || key.startsWith("/") || key.includes("\\")) {
      throw new Error("invalid_object_key");
    }
    return join(summariesDir, key);
  }

  return {
    kind: "local",
    putJson(key, value) {
      const path = objectPath(key);
      ensureDir(dirname(path));
      writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    },
    getJson(key) {
      const path = objectPath(key);
      if (!existsSync(path)) {
        return null;
      }
      return JSON.parse(readFileSync(path, "utf8"));
    },
    listJson(prefix = "") {
      if (!existsSync(summariesDir)) {
        return [];
      }
      const keys = [];
      walk(summariesDir, "", keys);
      return keys
        .filter((key) => key.startsWith(prefix) && key.endsWith(".json"))
        .sort()
        .map((key) => this.getJson(key))
        .filter(Boolean);
    },
  };
}

function walk(root, relative, keys) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const nextRelative = relative ? `${relative}/${entry.name}` : entry.name;
    const full = join(root, entry.name);
    if (entry.isDirectory()) {
      walk(full, nextRelative, keys);
    } else if (entry.isFile()) {
      keys.push(nextRelative);
    }
  }
}

export function createSummaryStore(config) {
  if (config.storage !== "local") {
    throw new Error(
      `STORAGE=${config.storage} is not available in this local build. Use STORAGE=local. S3 is the production store and is not contacted here.`,
    );
  }
  return createLocalObjectStore(config.dataDir);
}
