"use client";

import Link from "next/link";
import { useState } from "react";
import { usePlay } from "./store";
import { shopLink, shopPicture } from "./share";
import { track } from "./track";
import { SHOP_TYPES, SHOP_COLOURS, mockupHref } from "./shop";
import x from "./extras.module.css";

// Dress the plot's new shop: what kind of business it is (which sets the window display) and the colour
// of its front. Saved in the browser along with the name; nothing is sent anywhere.
export default function ShopStyle({ lot }: { lot: string }) {
  const shop = usePlay((st) => (st.shop?.lot === lot ? st.shop : null));
  const styleShop = usePlay((st) => st.styleShop);
  const type = shop?.type ?? "shop";
  const [note, setNote] = useState("");
  async function copyLink() {
    if (!shop) return;
    const url = shopLink(shop);
    try {
      if (navigator.share) await navigator.share({ title: `${shop.name} on Imp's High Street`, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("Link copied. Anyone who opens it sees your shop on the plot.");
      }
      track("play_shop_shared", { lot, how: "link" });
    } catch {
      setNote("Couldn't copy the link. Copy it from the address bar instead.");
    }
  }
  async function savePicture() {
    if (!shop) return;
    const blob = await shopPicture(shop);
    if (!blob) return setNote("Couldn't take the picture. Try again once the town has loaded.");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "my-shop-on-imps-high-street.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    track("play_shop_shared", { lot, how: "picture" });
  }
  return (
    <div className={x.style}>
      <div className={x.pick} role="group" aria-label="Type of shop">
        {SHOP_TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => styleShop(lot, { type: t.id })}>
            {t.label}
          </button>
        ))}
      </div>
      <div className={x.swatches} role="group" aria-label="Shopfront colour">
        {SHOP_COLOURS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Colour ${c}`}
            aria-pressed={(shop?.colour ?? SHOP_COLOURS[0]) === c}
            style={{ background: c }}
            onClick={() => styleShop(lot, { colour: c })}
          />
        ))}
      </div>
      {shop?.name.trim() && (
        <div className={x.share}>
          <button type="button" onClick={copyLink}>
            Share my shop link
          </button>
          <button type="button" onClick={savePicture}>
            Save a picture
          </button>
          {note && <span role="status">{note}</span>}
        </div>
      )}
      {shop?.name.trim() && (
        <Link className={x.mockup} href={mockupHref(shop.name)}>
          Get a free mockup of your real website →
        </Link>
      )}
    </div>
  );
}
