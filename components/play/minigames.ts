// Mini-games on place cards. Data only: which place has which game, and the questions.
// No score here is a client result and none is ever sent anywhere: bests live in the visitor's own browser.

export type TapGame = {
  kind: "tap";
  title: string;
  blurb: string;
  cols: number;
  rows: number;
  seconds: number;
  hit: string; // what a lit square says
  unit: string; // "bookings", "parakeets"
};
export type QuizGame = { kind: "quiz"; title: string; blurb: string; questions: { q: string; options: string[]; answer: number; note: string }[] };
export type MiniGameDef = TapGame | QuizGame;

export const MINI_GAMES: Record<string, MiniGameDef> = {
  ayuri: {
    kind: "tap",
    title: "Fill the diary",
    blurb: "Appointments pop up in the booking diary. Tap each one before it goes.",
    cols: 4,
    rows: 3,
    seconds: 20,
    hit: "Book",
    unit: "bookings",
  },
  "agent-parrot": {
    kind: "tap",
    title: "Catch the parakeet",
    blurb: "The green parakeet hops between perches. Tap it as fast as you can.",
    cols: 3,
    rows: 3,
    seconds: 20,
    hit: "🦜",
    unit: "catches",
  },
  cathedral: {
    kind: "quiz",
    title: "Lincoln quiz",
    blurb: "Five quick questions about the city.",
    questions: [
      {
        q: "What did the angel do to the Lincoln Imp?",
        options: ["Turned him to stone", "Chased him out of town", "Gave him a job"],
        answer: 0,
        note: "As the legend goes, he's been sitting in the Angel Choir ever since.",
      },
      {
        q: "What was Lincoln called in Roman times?",
        options: ["Lindum Colonia", "Lincolnium Magna", "Eboracum"],
        answer: 0,
        note: "Eboracum was York. Lincoln's name comes from Lindum Colonia.",
      },
      {
        q: "Which river runs through the middle of Lincoln?",
        options: ["The Trent", "The Witham", "The Ouse"],
        answer: 1,
        note: "The Witham runs through the city and the Brayford Pool is on it.",
      },
      {
        q: "From 1311 until 1548 the cathedral's central spire made it the tallest building in...",
        options: ["England only", "The world", "Lincolnshire only"],
        answer: 1,
        note: "The spire fell in a storm in 1548.",
      },
      {
        q: "Which famous document does Lincoln Castle keep a copy of?",
        options: ["Domesday Book", "Magna Carta", "The Bill of Rights"],
        answer: 1,
        note: "The Lincoln Magna Carta is on display at the castle.",
      },
    ],
  },
};
