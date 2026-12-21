"use client";

import { useEffect, useState } from "react";
import { usePlay, game } from "./store";
import { HIDDEN } from "./hidden";
import { ARBORETUM } from "./colliders";
import { QUESTS, badges } from "./quests";
import { CASES } from "./cases";
import s from "./play.module.css";

// The Imp hunt's clue list (opens from the counter), with the Arboretum trail under it, and the "found one" toasts.
// Which way the nearest imp not yet found lies, in rough paces and a compass point (north is up the map).
function nearestHint(found: string[]) {
  let best: { name: string; d: number; dx: number; dz: number } | null = null;
  for (const h of HIDDEN) {
    if (found.includes(h.id)) continue;
    const dx = h.x - game.pos.x,
      dz = h.z - game.pos.z,
      d = Math.hypot(dx, dz);
    if (!best || d < best.d) best = { name: h.name, d, dx, dz };
  }
  if (!best) return "You've found them all.";
  if (best.d < 12) return "Very close! Look around you.";
  const dirs = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];
  const a = Math.atan2(best.dz, best.dx); // z grows southwards
  const dir = dirs[(Math.round(a / (Math.PI / 4)) + 8) % 8];
  return `The nearest imp is about ${Math.round(best.d / 5) * 5} paces ${dir} of you.`;
}

export default function HuntPanel() {
  const { quests, lastQuest, badgesOpen, setBadgesOpen, found, lastFound, clearLastFound, huntOpen, setHuntOpen, badge, parkSeen, lastSpotted, casesDone, setCasebookOpen } = usePlay();
  const total = HIDDEN.length;
  const [hint, setHint] = useState("");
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

  useEffect(() => {
    if (!lastQuest) return;
    const t = setTimeout(() => usePlay.setState({ lastQuest: null }), 3500);
    return () => clearTimeout(t);
  }, [lastQuest]);

  const quest = QUESTS.find((q) => q.id === lastQuest);
  const list = badges(found.length, total, parkSeen.length, trail.length, quests.length, casesDone.length, CASES.length);
  const got = HIDDEN.find((h) => h.id === lastFound);
  const spotted = trail.find((f) => f.id === lastSpotted);
  return (
    <>
      {quest && !got && !spotted && (
        <div className={`${s.card} ${s.toast}`} role="status">
          Quest done: {quest.name} ({quests.length}/{QUESTS.length})
        </div>
      )}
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
          <button className={s.hintBtn} onClick={() => setHint(nearestHint(found))}>
            Which way?
          </button>
          {hint && <p className={s.sub}>{hint}</p>}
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
          <h3>Quests</h3>
          <p className={s.sub}>
            {quests.length}/{QUESTS.length} done.
          </p>
          <ul>
            {QUESTS.map((q) => {
              const done = quests.includes(q.id);
              return (
                <li key={q.id} className={done ? s.done : ""}>
                  {done ? "★ " : "☆ "}
                  {done ? q.name : q.clue}
                </li>
              );
            })}
          </ul>
          <button
            className={s.hintBtn}
            onClick={() => {
              setHuntOpen(false);
              setCasebookOpen(true);
            }}
          >
            Casebook ({casesDone.length}/{CASES.length} solved)
          </button>{" "}
          <button className={s.hintBtn} onClick={() => setBadgesOpen(true)}>
            My badges ({list.filter((b) => b.have >= b.of).length}/{list.length})
          </button>
          <button className={s.close} onClick={() => setHuntOpen(false)} aria-label="Close">
            ✕
          </button>
        </div>
      )}
      {badgesOpen && (
        <div className={`${s.card} ${s.badge} ${s.badgeScreen}`} role="dialog" aria-label="My badges">
          <h2>My badges</h2>
          <ul>
            {list.map((b) => {
              const has = b.have >= b.of;
              return (
                <li key={b.id} className={has ? s.has : ""}>
                  <div className={s.medalSm}>{has ? "★" : "☆"}</div>
                  <div>
                    <strong>{b.name}</strong>
                    <br />
                    {b.how} {has ? "Earned!" : `${b.have}/${b.of}`}
                  </div>
                </li>
              );
            })}
          </ul>
          <button className={s.close} onClick={() => setBadgesOpen(false)} aria-label="Close">
            ✕
          </button>
        </div>
      )}
    </>
  );
}
