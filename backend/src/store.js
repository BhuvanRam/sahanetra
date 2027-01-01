import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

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
    async putJson(key, value) {
      const path = objectPath(key);
      ensureDir(dirname(path));
      writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    },
    async getJson(key) {
      const path = objectPath(key);
      if (!existsSync(path)) {
        return null;
      }
      return JSON.parse(readFileSync(path, "utf8"));
    },
    async listJson(prefix = "") {
      if (!existsSync(summariesDir)) {
        return [];
      }
      const keys = [];
      walk(summariesDir, "", keys);
      const records = [];
      for (const key of keys.filter((item) => item.startsWith(prefix) && item.endsWith(".json")).sort()) {
        records.push(await this.getJson(key));
      }
      return records.filter(Boolean);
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

function assertObjectKey(key) {
  if (!key || key.includes("..") || key.startsWith("/") || key.includes("\\")) {
    throw new Error("invalid_object_key");
  }
}

export function createS3ObjectStore(config) {
  if (!config.summariesBucket) {
    throw new Error("SUMMARIES_BUCKET is required when STORAGE=s3.");
  }

  const client = new S3Client({ region: config.awsRegion });
  const bucket = config.summariesBucket;
  const prefix = "summaries/";

  async function readJson(key) {
    try {
      const response = await client.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: `${prefix}${key}`,
        }),
      );
      const text = await response.Body.transformToString();
      return JSON.parse(text);
    } catch (error) {
      if (error?.name === "NoSuchKey" || error?.$metadata?.httpStatusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  return {
    kind: "s3",
    async putJson(key, value) {
      assertObjectKey(key);
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: `${prefix}${key}`,
          Body: `${JSON.stringify(value, null, 2)}\n`,
          ContentType: "application/json",
        }),
      );
    },
    async getJson(key) {
      assertObjectKey(key);
      return readJson(key);
    },
    async listJson(prefixKey = "") {
      const keys = [];
      let token;
      do {
        const response = await client.send(
          new ListObjectsV2Command({
            Bucket: bucket,
            Prefix: `${prefix}${prefixKey}`,
            ContinuationToken: token,
          }),
        );
        for (const item of response.Contents ?? []) {
          if (item.Key?.endsWith(".json")) {
            keys.push(item.Key.slice(prefix.length));
          }
        }
        token = response.IsTruncated ? response.NextContinuationToken : undefined;
      } while (token);

      const records = [];
      for (const key of keys.sort()) {
        records.push(await readJson(key));
      }
      return records.filter(Boolean);
    },
  };
}

export function createSummaryStore(config) {
  if (config.storage === "s3") {
    return createS3ObjectStore(config);
  }
  if (config.storage !== "local") {
    throw new Error(`STORAGE=${config.storage} is not supported. Use local or s3.`);
  }
  return createLocalObjectStore(config.dataDir);
}
