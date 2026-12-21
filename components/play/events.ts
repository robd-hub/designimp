import { PLACES, inSeason, currentSeason } from "./places";
import { usePlay } from "./store";

// What's on in town today, from the visitor's own clock. Nothing here is real-world listings: it's the
// game's own calendar. ?event=matchday|market|carholme|xmas previews one on any day.
export type TownEvent = { id: string; icon: string; title: string; blurb: string; place: string; lines: string[]; status?: (now: number) => string };

// Two things run on the wall clock, so everyone in town sees them at the same moments: a flypast from RAF Scampton every
// quarter of an hour by day, and on race days a race on the old Carholme course every two minutes.
export const FLYPAST_EVERY = 15 * 60; // seconds
export const RACE_EVERY = 120;
const mins = (s: number) => (s >= 90 ? `${Math.round(s / 60)} min` : `${Math.max(1, Math.round(s))} s`);
export const slotAge = (ms: number, every: number) => (ms / 1000) % every; // seconds since the last slot began
export const flypastIn = (ms = Date.now()) => FLYPAST_EVERY - slotAge(ms, FLYPAST_EVERY);
export const raceIn = (ms = Date.now()) => RACE_EVERY - slotAge(ms, RACE_EVERY);

const ALL: Record<string, TownEvent> = {
  matchday: {
    id: "matchday",
    icon: "⚽",
    title: "Matchday at Sincil Bank",
    blurb: "A full house in red and white. Listen for the chant.",
    place: "sincil-bank",
    lines: ["Come on you Imps!", "Are you off to the match? Don't be late.", "I can hear the chanting from here."],
  },
  market: {
    id: "market",
    icon: "🍎",
    title: "Market day on Castle Square",
    blurb: "Striped stalls under the castle wall. Fruit, veg and chat.",
    place: "castle",
    lines: ["Best apples in Lincoln, up on the square.", "I'm only going for one thing from the market. I'll come back with six.", "Mind the hill with those shopping bags."],
  },
  carholme: {
    id: "carholme",
    icon: "🐎",
    title: "Midweek on the Carholme",
    blurb: "Horses out on the old racecourse, and the grandstand's open to look at.",
    place: "west-common",
    lines: ["The horses are out on the common today.", "They raced there until 1964, you know.", "Lovely day for a stroll to the Carholme."],
  },
  race: {
    id: "race",
    icon: "🏇",
    title: "Race day on the Carholme",
    blurb: "A field of six round the old course, a race every two minutes. Watch from the grandstand.",
    place: "west-common",
    lines: ["They're racing on the Carholme again.", "Six in the field and I've backed the grey.", "It's made up, of course, but I'd still put a pound on it."],
    status: (now) => {
      const a = slotAge(now, RACE_EVERY);
      return a < 36 ? "Racing now!" : `Next race in ${mins(RACE_EVERY - a)}`;
    },
  },
  flypast: {
    id: "flypast",
    icon: "✈️",
    title: "Flypast from RAF Scampton",
    blurb: "A Lancaster, then the Red Arrows, over the town every quarter of an hour by day. Look up.",
    place: "scampton",
    lines: ["Did you hear that? The Lancaster's early.", "The Red Arrows come over every quarter hour, near enough.", "I always stop and look up for the Lancaster."],
    status: (now) => (usePlay.getState().night ? "The flypasts rest at night" : `Next flypast in ${mins(FLYPAST_EVERY - slotAge(now, FLYPAST_EVERY))}`),
  },
  xmas: {
    id: "xmas",
    icon: "🎄",
    title: "The Christmas market",
    blurb: "Chalets on the cathedral forecourt and a tree on Castle Square. Look up at night for Santa.",
    place: "christmas-market",
    lines: ["The chalets smell of mulled wine.", "Santa's due over the roofs tonight, they say.", "It's cold, but it's worth it for the lights."],
  },
};

export function todaysEvents(now = new Date(), search = window.location.search): TownEvent[] {
  const ask = new URLSearchParams(search).get("event");
  const d = now.getDay();
  const ids = ask && ALL[ask] ? [ask] : ["flypast", d === 6 && "matchday", d === 5 && "market", d === 0 && "race", d === 3 && "carholme", currentSeason() === "xmas" && "xmas"].filter(Boolean) as string[];
  if (new URLSearchParams(search).get("matchday") === "1" && !ids.includes("matchday")) ids.push("matchday");
  // an event whose place isn't in the town this season is left out
  return ids.map((i) => ALL[i]).filter((e) => PLACES.some((p) => p.id === e.place && inSeason(p, currentSeason())));
}

export const eventLine = (e: TownEvent, k: number) => e.lines[k % e.lines.length];
