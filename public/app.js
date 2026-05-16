export const CHECKLIST = [
  {
    key: "ptz_camera",
    label: "PTZ camera",
    hint: "Preset and image checked",
  },
  { key: "hdmi_main", label: "HDMI main" },
  { key: "hdmi_backup", label: "HDMI backup" },
  { key: "audio_main", label: "Audio main" },
  { key: "audio_backup", label: "Audio backup" },
  { key: "lip_sync", label: "Lip sync" },
  { key: "streaming_test", label: "Streaming test" },
  { key: "recording_vmix", label: "Recording test — vMix" },
  { key: "recording_kiloview", label: "Recording test — Kiloview" },
  { key: "sync_client", label: "Sync client tested" },
];

export function formatTime(ts) {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function countStatuses(submission) {
  let ready = 0;
  let notReady = 0;
  for (const { key } of CHECKLIST) {
    const s = submission.items[key]?.status;
    if (s === "ready") ready++;
    else if (s === "not_ready") notReady++;
  }
  return { ready, notReady, total: CHECKLIST.length };
}
