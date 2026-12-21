"use client";

import { useEffect, useState } from "react";
import { PLACES } from "./places";
import { usePlay, walkTo } from "./store";
import { todaysEvents, type TownEvent } from "./events";
import { track } from "./track";
import s from "./play.module.css";

// A small "On today" card that shows once a few seconds after the town loads, listing what's on and walking the
// Imp to it. It folds away by itself and never comes back that visit.
export default function WhatsOn() {
  const ready = usePlay((st) => st.ready);
  const busy = usePlay((st) => !!st.open || !!st.talk || st.tour !== null || st.welcome || !!st.tower);
  const [events, setEvents] = useState<TownEvent[]>([]);
  const [shown, setShown] = useState(false);
  const [gone, setGone] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!shown) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [shown]);

  useEffect(() => {
    if (!ready || gone) return;
    const t = setTimeout(() => {
      const today = todaysEvents();
      setEvents(today);
      setShown(today.length > 0);
    }, 6000);
    return () => clearTimeout(t);
  }, [ready, gone]);
  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setGone(true), 30000);
    return () => clearTimeout(t);
  }, [shown]);

  if (!shown || gone || busy) return null;
  return (
    <div className={`${s.card} ${s.tourBar}`} role="status" aria-live="polite">
      <small>On in town today</small>
      {events.map((e) => (
        <div key={e.id}>
          <b>
            {e.icon} {e.title}
          </b>
          <span>{e.blurb}</span>
          {e.status && <em>{e.status(now)}</em>}
          <button
            className={s.cta}
            onClick={() => {
              track("play_event_clicked", { event: e.id });
              const p = PLACES.find((x) => x.id === e.place);
              if (p) walkTo(p);
              setGone(true);
            }}
          >
            Take me there →
          </button>
        </div>
      ))}
      <button className={s.skip} onClick={() => setGone(true)}>
        Not now
      </button>
    </div>
  );
}
