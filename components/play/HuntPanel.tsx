"use client";

import { useEffect } from "react";
import { usePlay } from "./store";
import { HIDDEN } from "./hidden";
import { ARBORETUM } from "./colliders";
import s from "./play.module.css";

// The Imp hunt's clue list (opens from the counter), with the Arboretum trail under it, and the "found one" toasts.
export default function HuntPanel() {
  const { found, lastFound, clearLastFound, huntOpen, setHuntOpen, badge, parkSeen, lastSpotted } = usePlay();
  const total = HIDDEN.length;
  const trail = ARBORETUM.finds;

  useEffect(() => {
    if (!lastSpotted) return;
    const t = setTimeout(() => usePlay.setState({ lastSpotted: null }), 3500);
    return () => clearTimeout(t);
  }, [lastSpotted]);

  useEffect(() => {
    if (!lastFound) return;
    const t = setTimeout(clearLastFound, 3500);
    return () => clearTimeout(t);
  }, [lastFound, clearLastFound]);

  const got = HIDDEN.find((h) => h.id === lastFound);
  const spotted = trail.find((f) => f.id === lastSpotted);
  return (
    <>
      {spotted && !got && (
        <div className={`${s.card} ${s.toast}`} role="status">
          {parkSeen.length === trail.length ? `Arboretum trail done: ${spotted.name}` : `Spotted: ${spotted.name} (${parkSeen.length}/${trail.length})`}
        </div>
      )}
      {got && !badge && (
        <div className={`${s.card} ${s.toast}`} role="status">
          Imp found: {got.name} ({found.length}/{total})
        </div>
      )}
      {huntOpen && (
        <div className={`${s.card} ${s.hunt}`} role="dialog" aria-label="Imp hunt">
          <h2>Imp hunt</h2>
          <p className={s.sub}>
            {total} little gold imps are hiding round Lincoln. Walk up to one to find it. {found.length}/{total} found, and finding them all earns the Imp Spotter badge.
          </p>
          <ul>
            {HIDDEN.map((h) => {
              const done = found.includes(h.id);
              return (
                <li key={h.id} className={done ? s.done : ""}>
                  {done ? "★ " : "☆ "}
                  {done ? h.name : h.clue}
                </li>
              );
            })}
          </ul>
          <h3>Arboretum trail</h3>
          <p className={s.sub}>
            Things to spot inside the Arboretum on Monks Road. {parkSeen.length}/{trail.length} spotted.
          </p>
          <ul>
            {trail.map((f) => {
              const done = parkSeen.includes(f.id);
              return (
                <li key={f.id} className={done ? s.done : ""}>
                  {done ? "★ " : "☆ "}
                  {done ? f.name : f.clue}
                </li>
              );
            })}
          </ul>
          <button className={s.close} onClick={() => setHuntOpen(false)} aria-label="Close">
            ✕
          </button>
        </div>
      )}
    </>
  );
}
