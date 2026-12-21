// Quick quests alongside the Imp hunt. Each is done by doing the thing once; progress is kept in the browser.
// Reward is a badge only. The Arboretum trail counts as a quest too, but it is worked out from `parkSeen`.
export type Quest = { id: string; name: string; clue: string };

export const QUESTS: Quest[] = [
  { id: "magna-carta", name: "Pint of history", clue: "Find the Magna Carta pub on Bailgate and open its card." },
  { id: "tower", name: "Top of the world", clue: "Climb the cathedral's central tower from its card." },
  { id: "red-arrows", name: "Red Arrows", clue: "Walk a long way down the south road towards RAF Scampton and watch the flypast." },
  { id: "night", name: "Lincoln by night", clue: "Press the moon button to see the town at night." },
  { id: "street", name: "Eye level", clue: "Switch to street view and look around." },
];

export type Badge = { id: string; name: string; how: string; have: number; of: number };

// The badge screen: what each badge is for, and how far along the visitor is.
export function badges(found: number, totalImps: number, parkSeen: number, trail: number, quests: number, cases = 0, totalCases = 1): Badge[] {
  return [
    { id: "spotter", name: "Imp Spotter", how: "Find every hidden imp.", have: found, of: totalImps },
    { id: "ranger", name: "Arboretum Ranger", how: "Spot all the creatures on the Arboretum trail.", have: parkSeen, of: trail },
    { id: "explorer", name: "Lincoln Explorer", how: "Finish every quest.", have: quests, of: QUESTS.length },
    { id: "detective", name: "Casebook Detective", how: "Close every case in the Casebook.", have: cases, of: totalCases },
  ];
}
