const express = require("express");
const path = require("path");
const { readSubmissions, writeSubmissions, useRedis } = require("./storage");

const app = express();
const PORT = process.env.PORT || 3000;

const CHECKLIST_KEYS = [
  "ptz_camera",
  "hdmi_main",
  "hdmi_backup",
  "audio_main",
  "audio_backup",
  "lip_sync",
  "streaming_test",
  "recording_vmix",
  "recording_kiloview",
  "sync_client",
];

app.use(express.json({ limit: "256kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, storage: useRedis() ? "redis" : "file" });
});

app.get("/api/submissions", async (_req, res) => {
  try {
    const all = await readSubmissions();
    const latestByHall = {};
    for (const sub of all) {
      const key = sub.hall_name.trim().toLowerCase();
      if (!latestByHall[key] || sub.updated_at > latestByHall[key].updated_at) {
        latestByHall[key] = sub;
      }
    }
    res.json(
      Object.values(latestByHall).sort((a, b) =>
        a.hall_name.localeCompare(b.hall_name)
      )
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load submissions." });
  }
});

app.get("/api/submissions/:hall", async (req, res) => {
  try {
    const hall = decodeURIComponent(req.params.hall).trim().toLowerCase();
    const all = (await readSubmissions())
      .filter((s) => s.hall_name.trim().toLowerCase() === hall)
      .sort((a, b) => b.updated_at - a.updated_at);
    res.json(all);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load submissions." });
  }
});

app.post("/api/submissions", async (req, res) => {
  const { hall_name, items, general_remark, tech_name } = req.body;

  if (!hall_name || typeof hall_name !== "string" || !hall_name.trim()) {
    return res.status(400).json({ error: "Hall name is required." });
  }

  if (!items || typeof items !== "object") {
    return res.status(400).json({ error: "Checklist items are required." });
  }

  for (const key of CHECKLIST_KEYS) {
    const item = items[key];
    if (!item || !["ready", "not_ready"].includes(item.status)) {
      return res.status(400).json({ error: `Invalid status for ${key}.` });
    }
  }

  const now = Date.now();
  const submission = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    hall_name: hall_name.trim(),
    tech_name: (tech_name || "").trim(),
    items,
    general_remark: (general_remark || "").trim(),
    updated_at: now,
  };

  try {
    const all = await readSubmissions();
    all.push(submission);
    await writeSubmissions(all);
    res.json({ ok: true, submission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save submission." });
  }
});

app.listen(PORT, () => {
  console.log(`Hall status page running on port ${PORT}`);
  console.log(`Storage: ${useRedis() ? "Upstash Redis (persistent)" : "local file"}`);
});
