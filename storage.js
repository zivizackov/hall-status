const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(
  process.env.DATA_DIR || path.join(__dirname, "data"),
  "submissions.json"
);

const REDIS_KEY = "hall_submissions";

function useRedis() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

let redis = null;

function getRedis() {
  if (!redis) {
    const { Redis } = require("@upstash/redis");
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return redis;
}

function readFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeFile(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

async function readSubmissions() {
  if (useRedis()) {
    const data = await getRedis().get(REDIS_KEY);
    return Array.isArray(data) ? data : [];
  }
  return readFile();
}

async function writeSubmissions(data) {
  if (useRedis()) {
    await getRedis().set(REDIS_KEY, data);
    return;
  }
  writeFile(data);
}

module.exports = { readSubmissions, writeSubmissions, useRedis };
