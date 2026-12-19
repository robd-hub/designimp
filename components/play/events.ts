import { PLACES, inSeason, currentSeason } from "./places";

// What's on in town today, from the visitor's own clock. Nothing here is real-world listings: it's the
// game's own calendar. ?event=matchday|market|carholme|xmas previews one on any day.
export type TownEvent = { id: string; icon: string; title: string; blurb: string; place: string; lines: string[] };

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
    title: "Sunday on the Carholme",
    blurb: "Horses out on the old racecourse, and the grandstand's open to look at.",
    place: "west-common",
    lines: ["The horses are out on the common today.", "They raced there until 1964, you know.", "Lovely day for a stroll to the Carholme."],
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
  const ids = ask && ALL[ask] ? [ask] : [d === 6 && "matchday", d === 5 && "market", d === 0 && "carholme", currentSeason() === "xmas" && "xmas"].filter(Boolean) as string[];
  if (new URLSearchParams(search).get("matchday") === "1" && !ids.includes("matchday")) ids.push("matchday");
  // an event whose place isn't in the town this season is left out
  return ids.map((i) => ALL[i]).filter((e) => PLACES.some((p) => p.id === e.place && inSeason(p, currentSeason())));
}

export const eventLine = (e: TownEvent, k: number) => e.lines[k % e.lines.length];
