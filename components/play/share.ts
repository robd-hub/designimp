// Sharing the visitor's shop: a link that rebuilds it on the plot (the same /play?shop=… link Rob makes for prospects),
// and a picture of the town as the visitor currently sees it, with the shop's name on a banner.
import { shopSign } from "./places";
import type { ShopType } from "./shop";

type Shop = { name: string; lot: string; type?: ShopType; colour?: string };

export function shopLink(shop: Shop) {
  const q = new URLSearchParams({ shop: shop.name.trim() });
  if (shop.type) q.set("type", shop.type);
  if (shop.colour) q.set("colour", shop.colour.replace("#", ""));
  if (shop.lot !== "lot") q.set("plot", shop.lot);
  return `${window.location.origin}/play?${q.toString()}`;
}

// Set by Town when the canvas is ready: draws one frame and hands back the canvas, so the picture isn't blank.
export const capture: { frame: (() => HTMLCanvasElement) | null } = { frame: null };

export async function shopPicture(shop: Shop): Promise<Blob | null> {
  const src = capture.frame?.();
  if (!src) return null;
  const out = document.createElement("canvas");
  out.width = src.width;
  out.height = src.height;
  const c = out.getContext("2d");
  if (!c) return null;
  c.drawImage(src, 0, 0);
  const pad = Math.round(out.width / 40);
  const big = Math.round(out.width / 22);
  c.fillStyle = "rgba(20,16,10,.82)";
  c.fillRect(0, out.height - big * 2.6, out.width, big * 2.6);
  c.fillStyle = shop.colour ?? "#C8973A";
  c.fillRect(0, out.height - big * 2.6, pad / 2, big * 2.6);
  c.textBaseline = "top";
  c.fillStyle = "#fff";
  c.font = `800 ${big}px system-ui, sans-serif`;
  c.fillText(shopSign(shop.name), pad, out.height - big * 2.3, out.width - pad * 2);
  c.fillStyle = "#C8973A";
  c.font = `600 ${Math.round(big * 0.5)}px system-ui, sans-serif`;
  c.fillText("Now open on Imp's High Street · designimp.com/play", pad, out.height - big * 1.15, out.width - pad * 2);
  return new Promise((res) => out.toBlob(res, "image/png"));
}

// ---- Photo mode: a filtered, captioned picture or a short clip of whatever the visitor is looking at. ----

export const PHOTO_FILTERS = [
  { id: "normal", label: "Normal", css: "none" },
  { id: "warm", label: "Golden", css: "sepia(0.35) saturate(1.3) contrast(1.05) brightness(1.03)" },
  { id: "mono", label: "Mono", css: "grayscale(1) contrast(1.15)" },
  { id: "vivid", label: "Vivid", css: "saturate(1.6) contrast(1.1)" },
  { id: "dusk", label: "Dusk", css: "hue-rotate(-14deg) saturate(1.25) brightness(0.9) contrast(1.1)" },
] as const;
export type PhotoFilter = (typeof PHOTO_FILTERS)[number]["id"];

export const PHOTO_CAPTION = "Imp's High Street · designimp.com/play";

// One frame of the town into a 2D canvas, with the filter and the caption strip applied.
function compose(out: HTMLCanvasElement, filter: PhotoFilter, caption: string | null) {
  const src = capture.frame?.();
  const c = out.getContext("2d");
  if (!src || !c) return false;
  c.filter = PHOTO_FILTERS.find((f) => f.id === filter)?.css ?? "none";
  c.drawImage(src, 0, 0, out.width, out.height);
  c.filter = "none";
  if (caption) {
    const h = Math.round(out.width / 30);
    c.fillStyle = "rgba(20,16,10,.78)";
    c.fillRect(0, out.height - h * 1.9, out.width, h * 1.9);
    c.fillStyle = "#C8973A";
    c.fillRect(0, out.height - h * 1.9, Math.max(4, h / 5), h * 1.9);
    c.fillStyle = "#fff";
    c.textBaseline = "middle";
    c.font = `700 ${h}px system-ui, sans-serif`;
    c.fillText(caption, h, out.height - h * 0.95, out.width - h * 2);
  }
  return true;
}

function sized(maxW: number) {
  const src = capture.frame?.();
  if (!src) return null;
  const out = document.createElement("canvas");
  const k = Math.min(1, maxW / src.width);
  out.width = Math.round(src.width * k);
  out.height = Math.round(src.height * k);
  return out;
}

export async function takePhoto(filter: PhotoFilter, caption: string | null): Promise<Blob | null> {
  const out = sized(2400);
  if (!out || !compose(out, filter, caption)) return null;
  return new Promise((res) => out.toBlob(res, "image/png"));
}

// Records a few seconds of the live town. Resolves with the video, or null where the browser can't record.
export async function recordClip(filter: PhotoFilter, caption: string | null, seconds: number, onTick?: (left: number) => void): Promise<Blob | null> {
  const out = sized(960);
  if (!out || typeof MediaRecorder === "undefined" || !out.captureStream) return null;
  const type = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
  if (!type) return null;
  const rec = new MediaRecorder(out.captureStream(30), { mimeType: type, videoBitsPerSecond: 3_000_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise<Blob>((res) => (rec.onstop = () => res(new Blob(parts, { type }))));
  const t0 = performance.now();
  let stop = false;
  rec.start();
  const loop = () => {
    if (stop) return;
    compose(out, filter, caption);
    const left = seconds - (performance.now() - t0) / 1000;
    onTick?.(Math.max(0, Math.ceil(left)));
    if (left <= 0) {
      stop = true;
      rec.stop();
    } else requestAnimationFrame(loop);
  };
  loop();
  return done;
}

// Hands a picture or clip to the phone's share sheet where there is one, otherwise downloads it.
export async function deliver(blob: Blob, name: string): Promise<"shared" | "saved"> {
  const ext = blob.type.includes("mp4") ? "mp4" : blob.type.includes("webm") ? "webm" : "png";
  const file = new File([blob], `${name}.${ext}`, { type: blob.type.split(";")[0] });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Imp's High Street", text: "Found this on Imp's High Street, a walkable Lincoln: designimp.com/play" });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "shared";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return "saved";
}
