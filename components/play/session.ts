import { track } from "./track";

// How a visit to /play goes, as a few anonymous events: did they move, how long did they stay,
// how much did they see. Only counts and fixed labels; nothing a visitor typed, no ids.

const MILESTONES = [1, 3, 10]; // minutes of time with the page on screen
const visit = { start: 0, shown: 0, since: 0, moved: false, opened: new Set<string>(), walked: 0, ended: false };

// Seconds the page has been on screen (time in a background tab doesn't count).
function onScreen() {
  return visit.shown + (visit.since ? (performance.now() - visit.since) / 1000 : 0);
}

// Coarse buckets read better in the dashboard than raw seconds.
function band(sec: number) {
  if (sec < 30) return "under 30s";
  if (sec < 120) return "30s to 2m";
  if (sec < 300) return "2 to 5m";
  if (sec < 900) return "5 to 15m";
  return "over 15m";
}

// Call once when /play mounts. Returns a cleanup.
export function startVisit() {
  visit.start = performance.now();
  visit.since = document.visibilityState === "visible" ? visit.start : 0;
  let next = 0;
  const tick = setInterval(() => {
    while (next < MILESTONES.length && onScreen() >= MILESTONES[next] * 60) {
      track("play_time_reached", { minutes: MILESTONES[next] });
      next++;
    }
  }, 5000);
  const vis = () => {
    if (document.visibilityState === "hidden") {
      visit.shown = onScreen();
      visit.since = 0;
      endVisit(); // the last reliable moment on phones, which rarely fire pagehide
    } else if (!visit.since) visit.since = performance.now();
  };
  document.addEventListener("visibilitychange", vis);
  window.addEventListener("pagehide", endVisit);
  return () => {
    clearInterval(tick);
    document.removeEventListener("visibilitychange", vis);
    window.removeEventListener("pagehide", endVisit);
  };
}

// The first time the Imp moves, and how it was moved.
export function noteMove(how: "keys" | "joystick" | "walk_to") {
  if (visit.moved) return;
  visit.moved = true;
  track("play_first_move", { how, after: band(onScreen()) });
}

export function noteWalked(units: number) {
  visit.walked += units;
}

export function noteOpened(placeId: string) {
  visit.opened.add(placeId);
}

// Sent once, when the visitor leaves or switches away for the first time.
function endVisit() {
  if (visit.ended || !visit.start) return;
  visit.ended = true;
  const sec = Math.round(onScreen());
  const w = visit.walked;
  track("play_visit_ended", {
    time: band(sec),
    seconds: sec,
    places: visit.opened.size,
    moved: visit.moved,
    walked: w < 1 ? "none" : w < 50 ? "a little" : w < 300 ? "some" : w < 1000 ? "lots" : "the whole town",
  });
}
