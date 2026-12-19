"use client";

import { useState } from "react";
import { usePlay } from "./store";
import { PHOTO_CAPTION, PHOTO_FILTERS, deliver, recordClip, takePhoto, type PhotoFilter } from "./share";
import { track } from "./track";
import { game } from "./store";
import s from "./play.module.css";

// Photo mode: every panel is hidden, the town can still be walked, dragged and zoomed, and the bar at the
// bottom takes a picture or a six second clip, with a filter and the designimp.com caption if wanted.
export default function PhotoMode() {
  const setPhoto = usePlay((st) => st.setPhoto);
  const shop = usePlay((st) => st.shop?.name.trim() ?? "");
  const [filter, setFilter] = useState<PhotoFilter>("normal");
  const [caption, setCaption] = useState(true);
  const [left, setLeft] = useState(0); // seconds of clip still to record
  const [note, setNote] = useState("");
  const text = caption ? (shop ? `${shop} on ${PHOTO_CAPTION}` : PHOTO_CAPTION) : null;

  async function photo() {
    const blob = await takePhoto(filter, text);
    if (!blob) return setNote("Couldn't take the picture. Try again once the town has loaded.");
    const how = await deliver(blob, "imps-high-street");
    setNote(how === "shared" ? "Shared!" : "Saved to your downloads.");
    track("play_photo_taken", { filter, caption });
  }
  async function clip() {
    setNote("");
    setLeft(6);
    const blob = await recordClip(filter, text, 6, setLeft);
    setLeft(0);
    if (!blob) return setNote("This browser can't record clips. Try a picture instead.");
    const how = await deliver(blob, "imps-high-street-clip");
    setNote(how === "shared" ? "Shared!" : "Clip saved to your downloads.");
    track("play_clip_recorded", { filter, caption });
  }
  const busy = left > 0;
  return (
    <div className={`${s.card} ${s.photoBar}`} role="toolbar" aria-label="Photo mode">
      <div className={s.photoRow} role="group" aria-label="Filter">
        {PHOTO_FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className={s.photoRow}>
        <button type="button" aria-pressed={caption} onClick={() => setCaption(!caption)}>
          Caption
        </button>
        <button type="button" className={s.photoGo} disabled={busy} onClick={photo}>
          📷 Photo
        </button>
        <button type="button" className={s.photoGo} disabled={busy} onClick={clip}>
          {busy ? `● ${left}s` : "🎬 6s clip"}
        </button>
        <button type="button" onClick={() => { game.pending = null; setPhoto(false); }}>
          Done
        </button>
      </div>
      <small role="status">{note || "Walk, drag and zoom to frame it. Hold still in a busy spot for a livelier clip."}</small>
    </div>
  );
}
