// The Casebook: little cosy mysteries set in real Lincoln places, solved Cluedo-style by naming who, where and why.
// Everything in a case is made up: the people, the creatures and what happened. Nobody is hurt, there is nothing to
// lose, and the culprit is always harmless. The reward is a badge, nothing more. Data only: the notebook is
// Casebook.tsx, clue-giving talk is `caseTalk` below, world clues are drawn in Arboretum.tsx.

export type CaseClue = {
  id: string;
  from: string; // who or what gave it, shown in the notebook
  text: string; // what the notebook says once found
  hint: string; // where to look, before it's found
  bonus?: boolean; // an extra hint: not needed to name the culprit
};
export type Pick = { id: string; name: string };
export type Case = {
  id: string;
  title: string;
  place: string; // the place the case is set in (places.ts id), for "Take me there"
  start: string; // how to begin
  summary: string; // what happened
  clues: CaseClue[];
  who: Pick[];
  where: Pick[];
  why: Pick[];
  answer: { who: string; where: string; why: string };
  reveal: string[];
};

export const CASES: Case[] = [
  {
    id: "bandstand-bell",
    title: "The Bandstand Bell",
    place: "arboretum",
    start: "Talk to Mr Pettifer, the park keeper, just inside the Arboretum gates on Monks Road.",
    summary: "The little brass bell that hangs in the Arboretum's bandstand has gone missing, and the band plays on Sunday.",
    clues: [
      { id: "keeper", from: "Mr Pettifer, park keeper", text: "The gates were locked all night and there isn't a footprint on the bandstand steps. Whoever took the bell didn't walk in.", hint: "The park keeper told you where it began." },
      { id: "pond", from: "Dot, by the pond", text: "The ducks never left the pond: Dot watched them all night, heads tucked in, until morning.", hint: "Someone sells tea beside the pond and sees a lot." },
      { id: "feather", from: "On the bandstand steps", text: "A black and white feather with a blue-green shimmer was lying by the bandstand steps. Squirrels don't have feathers.", hint: "Look closely round the bandstand's steps." },
      { id: "bandsman", from: "Bernard, the bandsman", text: "Bernard says magpies will pinch anything that glints, and they don't care what it's for. One took his cufflink last summer.", hint: "The bandsman rang that bell for years, and may have a theory." },
      { id: "fred", from: "Fred, at the newspaper stand", bonus: true, text: "Fred reads the papers cover to cover and says nobody's been seen sneaking round the Arboretum. If it wasn't a person, who's left? Something with wings, perhaps.", hint: "Bonus hint: someone at St Marks who reads every paper may have a thought." },
      { id: "nest", from: "The old oak", text: "In the old oak in the north-west corner there's a nest lined with buttons, foil and a teaspoon, and the little brass bell is sitting in the middle of it.", hint: "Something might be glinting up a tree, in the far north-west corner." },
    ],
    who: [
      { id: "magpie", name: "A magpie" },
      { id: "squirrel", name: "The grey squirrel" },
      { id: "ducks", name: "The pond ducks" },
      { id: "bernard", name: "Bernard the bandsman" },
    ],
    where: [
      { id: "roof", name: "On the bandstand roof" },
      { id: "pond", name: "In the pond" },
      { id: "oak", name: "In the old oak" },
      { id: "bench", name: "Under the bench" },
    ],
    why: [
      { id: "shine", name: "It couldn't resist the shine" },
      { id: "crumbs", name: "It was after crumbs" },
      { id: "joke", name: "A practical joke" },
      { id: "bath", name: "It wanted a bath" },
    ],
    answer: { who: "magpie", where: "oak", why: "shine" },
    reveal: [
      "It was a magpie! It spotted the shiny bell from the bandstand roof in the night and flew off with it, to add to the buttons, foil and teaspoons in its nest in the old oak.",
      "Mr Pettifer has fetched a ladder and the bell is back on its hook. Nobody was cross, not even the magpie, and the band will play on Sunday.",
    ],
  },
];

// What the people in a case say. `clues` are written into the notebook when they're said. Before the case has been
// started they just chat; "start" isn't a clue, it is the case being opened.
type Said = { lines: string[]; clues: string[] };
export function caseTalk(npc: string, clues: string[], done: string[]): Said | null {
  const started = clues.includes("start");
  const closed = done.includes("bandstand-bell");
  if (npc === "pettifer") {
    if (closed) return { lines: ["The bell's back on its hook and the band can play. You're a marvel!", "I've put a net over the oak. Joking. The magpie has earned it."], clues: [] };
    if (started)
      return {
        lines: ["Any luck? Remember: the gates were locked and there wasn't a footprint on the steps. Whoever took that bell didn't walk in.", "Have a look in your Casebook when you're ready to name who, where and why."],
        clues: ["keeper"],
      };
    return {
      lines: [
        "Morning! Mr Pettifer, park keeper. Terrible business: the little brass bell has gone from the bandstand, and the band plays on Sunday.",
        "I locked the gates myself last night, and there's not a footprint on the bandstand steps. Whoever took it didn't walk in.",
        "Would you have a look round? Dot by the pond and Bernard at the bandstand might know something. Your Casebook will keep track of it all.",
      ],
      clues: ["start", "keeper"],
    };
  }
  if (npc === "dot") {
    if (!started || closed)
      return { lines: closed ? ["Bell's back! I made the tea extra strong to celebrate."] : ["Tea, toast and the best view of the pond in Lincoln. Lovely park, this."], clues: [] };
    return {
      lines: ["The bell? Dreadful. I was packing up the tea trolley late and I watched the ducks, and they never left the pond. All tucked in till morning.", "And that squirrel by the lion is far too busy with my crusts to be bothered with a bell."],
      clues: ["pond"],
    };
  }
  if (npc === "bernard") {
    if (!started || closed)
      return { lines: closed ? ["Back on its hook! I'll ring it twice on Sunday, just for the magpie."] : ["Tuba's tuned. Pull up a bench, I'll give you a tune. Well, a bit of one."], clues: [] };
    return {
      lines: ["Bernard, tuba, forty years at that bandstand. I rang that bell every Sunday until it went.", "Mind you, I wouldn't blame a person. Magpies now: they'll take anything that glints, and never care what it's for. One had my cufflink off the music stand last summer.", "If I were you I'd have a look round the bandstand, and then up at the trees."],
      clues: ["bandsman"],
    };
  }
  if (npc === "fred" && started && !closed)
    return {
      lines: ["The Arboretum bell, gone? I've not seen a word of it in the papers.", "I read them cover to cover, and nobody's been seen sneaking round the park. If it wasn't a person, who's left? Something with wings, perhaps."],
      clues: ["fred"],
    };
  return null;
}
