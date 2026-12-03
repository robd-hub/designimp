"use client";

import { useEffect } from "react";
import { usePlay } from "./store";
import { HIDDEN } from "./hidden";
import s from "./play.module.css";

// The Imp hunt's clue list (opens from the counter) and the "found one" toast.
export default function HuntPanel() {
  const { found, lastFound, clearLastFound, huntOpen, setHuntOpen, badge } = usePlay();
  const total = HIDDEN.length;

  useEffect(() => {
    if (!lastFound) return;
    const t = setTimeout(clearLastFound, 3500);
    return () => clearTimeout(t);
  }, [lastFound, clearLastFound]);

  const got = HIDDEN.find((h) => h.id === lastFound);
  return (
    <>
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
          <button className={s.close} onClick={() => setHuntOpen(false)} aria-label="Close">
            ✕
          </button>
        </div>
      )}
    </>
  );
}
