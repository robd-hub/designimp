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
