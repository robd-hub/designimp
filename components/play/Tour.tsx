"use client";

import { useEffect, useState } from "react";
import { PLACES, type Place } from "./places";
import { usePlay, walkTo, autoWalking, game } from "./store";
import { track } from "./track";
import s from "./play.module.css";

// The guided tour: past each client's shopfront in turn, ending at Design Imp HQ and the quote button.
// The order is the order of the pitch (case studies, the services, Rob's Labs agents and his own sites), and
// every stop is a real, walkable building in places.ts, so the usual routes and colliders do the walking.
const IDS = ["ayuri", "wellsway", "frontdesk", "leadexchange", "agent-report-card", "cheap-first", "agent-parrot", "mtdbadger", "hq"];
export const TOUR: Place[] = IDS.map((id) => PLACES.find((p) => p.id === id)).filter((p): p is Place => !!p);

function goStop(i: number) {
  usePlay.setState({ tour: i });
  walkTo(TOUR[i], true); // on foot, even if the visitor has switched to taxis
}

export function startTour() {
  usePlay.getState().setWelcome(false);
  track("play_tour_started");
  goStop(0);
}

export function nextStop() {
  const i = usePlay.getState().tour;
  if (i === null) return;
  if (i + 1 < TOUR.length) goStop(i + 1);
  else stopTour(true);
}

export function stopTour(finished = false) {
  const i = usePlay.getState().tour;
  if (i === null) return;
  track(finished ? "play_tour_finished" : "play_tour_stopped", { stop: i + 1, of: TOUR.length });
  usePlay.setState({ tour: null });
}

// Walking with a tour on: is the Imp still on its way to the stop?
function useEnRoute() {
  const [en, setEn] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setEn(autoWalking() || !!game.target), 250);
    return () => clearInterval(t);
  }, []);
  return en;
}

// Shown while the stop's card is closed: the stop on the way, with Skip and Stop. Reopens a closed card too.
export function TourBar() {
  const tour = usePlay((st) => st.tour);
  const open = usePlay((st) => st.open);
  const ride = usePlay((st) => st.ride);
  const en = useEnRoute();
  if (tour === null || open || ride) return null;
  const stop = TOUR[tour];
  const last = tour === TOUR.length - 1;
  return (
    <div className={`${s.card} ${s.tourBar}`} role="status" aria-live="polite">
      <small>
        Tour · stop {tour + 1} of {TOUR.length}
      </small>
      <b>{en ? `On the way to ${stop.name}` : stop.name}</b>
      <div>
        {!en && (
          <button className={s.cta} onClick={() => (last ? usePlay.getState().openPlace(stop) : nextStop())}>
            {last ? "Open HQ" : `Next: ${TOUR[tour + 1].name}`} →
          </button>
        )}
        {en && !last && (
          <button className={s.skip} onClick={nextStop}>
            Skip this stop
          </button>
        )}
        <button className={s.skip} onClick={() => stopTour()}>
          Stop tour
        </button>
      </div>
    </div>
  );
}

// At the top of the open card, when it is the tour's stop.
export function TourStep({ open }: { open: Place }) {
  const tour = usePlay((st) => st.tour);
  if (tour === null || TOUR[tour].id !== open.id) return null;
  const last = tour === TOUR.length - 1;
  return (
    <div className={s.tourStep}>
      <span>
        Tour · stop {tour + 1} of {TOUR.length}
      </span>
      {last ? (
        <button onClick={() => stopTour(true)}>Finish tour</button>
      ) : (
        <>
          <button className={s.tourNext} onClick={nextStop}>
            Next: {TOUR[tour + 1].name} →
          </button>
          <button onClick={() => stopTour()}>Stop tour</button>
        </>
      )}
    </div>
  );
}
