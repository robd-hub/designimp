import { todaysEvents, eventLine, type TownEvent } from "./events";
import * as THREE from "three";
import { FOOTPATH_ROUTE, ROUNDABOUT, NEWS_STAND } from "./colliders";

// Townsfolk who stroll the streets. Walk up to one and press E to chat.
export type Npc = {
  id: string;
  name: string;
  shirt: number;
  legs: number;
  skin: number;
  hat?: number;
  hair?: number;
  dog?: number; // walks a dog of this colour on a lead
  path: [number, number][]; // walked as a loop
  speed: number;
  lines: string[];
  extra?: boolean; // added to fill the streets; phones only show the first few (Townsfolk.tsx)
};

export const NPCS: Npc[] = [
  {
    id: "christine",
    name: "Christine",
    shirt: 0x1d1c20,
    legs: 0xd9a37a, // bare legs under a white polka-dot skirt
    skin: 0xd9a37a,
    hair: 0x33211a,
    path: [[-19, -6], [-16.8, -6]],
    speed: 0.9,
    lines: [
      "Welcome to Ayuri Beauty! Customers can book their appointments online now, no phone call needed.",
      "Working with Rob was really easy. He listened to all my suggestions and put together a really pretty website.",
      "Three months after the new website went live, we were full most days. I'm even planning a second salon.",
    ],
  },
  // Fred Doughty, selling newspapers at his stand in St Marks
  {
    id: "fred",
    name: "Fred Doughty",
    shirt: 0x6b7f5a, // a green knitted waistcoat look
    legs: 0x3a3a46,
    skin: 0xf2d0b5,
    hat: 0x4a4038, // flat cap
    path: [[NEWS_STAND.x - 1.2, NEWS_STAND.z - 1.6], [NEWS_STAND.x + 1.2, NEWS_STAND.z - 1.6]],
    speed: 0.5,
    lines: [
      "Morning papers! Get your newspaper here, fresh today.",
      "I sold papers here at St Marks for 25 years.",
      "Welcome to St Marks. Mind the pigeons, they like a bit of print.",
    ],
  },
  // Reg, out in the field at Lindum Sports Club's cricket ground, in whites
  {
    id: "reg",
    name: "Reg Doughty",
    shirt: 0xf6f3ea,
    legs: 0xf6f3ea,
    skin: 0xf2d0b5,
    hat: 0xf6f3ea, // white cricket cap
    path: [[62.5, -170], [64.5, -170.6]],
    speed: 0.5,
    // the cricket highlights are from the Lincoln papers, which print "R. Doughty", as Rob gave them
    lines: [
      "I played for Clayton's from 1947 to 1966, mostly as a bowler.",
      "1950: three wickets in four balls at Saxilby. 1951: six for 49 against South Cliffe, and a score of 32.",
      "1953: a score of 72. 1966: five for 25 against Hartsholme, when I was 40.",
    ],
  },
  {
    id: "justyna",
    name: "Justyna",
    shirt: 0x9b6bff,
    legs: 0x1a1320,
    skin: 0xf2d0b5,
    hair: 0x8a5a33,
    path: [[16.8, -6], [19, -6]],
    speed: 0.9,
    lines: [
      "Hello! I teach ballroom, Latin and Salsa Fit classes here in Lincoln, for adults and children.",
      "I didn't have a website before. Now new students can find my classes, prices and how to join.",
      "I'm really happy with what Rob made for me. The colour scheme and the layout of the website were just what I needed.",
    ],
  },
  // Rob himself, by the door of Design Imp HQ
  {
    id: "rob",
    name: "Rob",
    shirt: 0xbcd3ea, // light blue shirt, as in his photo
    legs: 0x2b3a55,
    skin: 0xf0c8a8,
    hair: 0x6b5540,
    path: [[8.4, 5.6], [9.8, 5.6]], // on the corner pavement just west of HQ, where the default camera can see him
    speed: 0.6,
    lines: [
      "Hi, I'm Rob, the owner of Design Imp. Welcome to Lincoln!",
      "I built this game myself, street by street, as a fun way to show the kind of thing I can make.",
      "My day job is designing websites for small businesses. My clients have their own buildings here on the High Street.",
      "If you'd like a free mockup of a website for your business, pop into HQ behind me, or put your name on one of the To Let signs.",
    ],
  },
  // The Bandstand Bell (cases.ts): three locals in the Arboretum, each saying their part of the case when talked to.
  {
    id: "pettifer",
    name: "Mr Pettifer",
    shirt: 0x4a6b3a,
    legs: 0x3a3226,
    skin: 0xf2d0b5,
    hat: 0x33401f,
    path: [[112.6, -61.4], [113.6, -61.4]], // just inside the Arboretum gates, beside the path
    speed: 0.5,
    lines: ["Mind the flower beds, please. Lovely park, the Arboretum."],
  },
  {
    id: "dot",
    name: "Dot",
    shirt: 0xf2b234,
    legs: 0x5a4636,
    skin: 0xf2d0b5,
    hair: 0xd6cfe0,
    path: [[121.4, -68.4], [122.2, -68.4]], // by the pond
    speed: 0.5,
    lines: ["Tea, toast and the best view of the pond in Lincoln."],
  },
  {
    id: "bernard",
    name: "Bernard",
    shirt: 0xb23a48,
    legs: 0x1a1a22,
    skin: 0xd9a37a,
    hat: 0x1a1a22,
    hair: 0xb8b0a6,
    path: [[111.3, -75.4], [111.3, -74.4]], // on the path round the bandstand
    speed: 0.5,
    lines: ["Tuba's tuned. Pull up a bench."],
  },
  {
    id: "elizabeth",
    name: "Elizabeth",
    shirt: 0x1f2a4a,
    legs: 0x2b3a8c,
    skin: 0xf2d0b5,
    hair: 0xe3c37e,
    dog: 0x8a5a3c, // a brown cavapoo
    path: [[3.7, -8], [3.7, -116], [-3.7, -116], [-3.7, -8]],
    speed: 2.2,
    lines: [
      "Morning! Have you been up to the cathedral yet? Keep walking north.",
      "They say there's a little stone imp hiding up there. I've never spotted him.",
    ],
  },
  {
    id: "alan",
    name: "Alan",
    shirt: 0x1c2340,
    legs: 0xd9d3c3,
    skin: 0xf2d0b5,
    hat: 0xc9c4b2,
    // Elizabeth's loop the other way round, so the two of them keep meeting for a chat
    path: [[3.7, -116], [3.7, -8], [-3.7, -8], [-3.7, -116]],
    speed: 2.2,
    lines: [
      "Afternoon! Lovely day for a stroll up the High Street.",
      "Mind how you go on Steep Hill. It's called that for a reason.",
    ],
  },
  {
    id: "tom",
    name: "Tom",
    shirt: 0x3d8bff,
    legs: 0x4a3a2a,
    skin: 0xffc39e,
    hat: 0x2f8f5b,
    path: [[8, 3.7], [64, 3.7], [64, -3.7], [8, -3.7]],
    speed: 2.6,
    lines: [
      "I run a shop out of town. A Stanford study found the look of a website came up more than anything else when people judged whether to trust it.",
      "I'm thinking of grabbing that empty plot down the road. Free mockup, apparently.",
    ],
  },
  {
    id: "elsie",
    name: "Elsie",
    shirt: 0x3fae9f,
    legs: 0x1a1320,
    skin: 0xf2d0b5,
    hair: 0xd6cfe0,
    path: [[-8, -3.7], [-52, -3.7], [-52, 3.7], [-8, 3.7]], // turning back short of the roundabout
    speed: 1.6,
    lines: [
      "Over half of visitors give up on a website if it takes more than 3 seconds to load. I'd give up too!",
      "WellSway Dance is just up there. I go to the Salsa Fit class on Tuesdays.",
    ],
  },
  {
    id: "steve",
    name: "Steve",
    shirt: 0xa9c4e0, // a light blue Oxford shirt
    legs: 0x2b2633,
    skin: 0xf2d0b5,
    hair: 0x3a2a20,
    path: [[-3.7, 8], [-3.7, 124], [3.7, 124], [3.7, 8]],
    speed: 2.4,
    lines: [
      "Google found over half of mobile visits are given up if a page takes more than three seconds to load. Harsh, but fair.",
      "The Workshop's where all the websites get built. You can hear the hammering from here.",
    ],
  },
  {
    id: "bea",
    name: "Bea",
    shirt: 0xff6fa8,
    legs: 0x2b3a8c,
    skin: 0xffc39e,
    hair: 0xc8973a,
    path: Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      // round the pavement on the outside of the tank's roundabout
      return [ROUNDABOUT.x + Math.cos(a) * 7.5, ROUNDABOUT.z + Math.sin(a) * 7.5] as [number, number];
    }),
    speed: 1.4,
    lines: [
      "See the tank? The first tanks were built right here in Lincoln, back in 1915.",
      "I just had my nails done at Ayuri Beauty. You can book online now, no phone call!",
      "Got a question about getting a website? The Town Hall has all the answers.",
    ],
  },
  {
    id: "ollie",
    name: "Ollie",
    shirt: 0x1fb5a8,
    legs: 0x4a3a2a,
    skin: 0xf2d0b5,
    hat: 0x1a1320,
    path: [[25, -123], [32.5, -123]], // up and down Minster Yard's forecourt, in front of the west door
    speed: 1.2,
    lines: [
      "Lovely, isn't she? Building started on this cathedral over 900 years ago.",
      "Good design pays, you know. McKinsey found the most design-led companies grew their revenue much faster than the rest.",
    ],
  },
  {
    id: "maya",
    name: "Maya",
    shirt: 0x7a1f3d,
    legs: 0x2b3a8c,
    skin: 0xc68a5e,
    hair: 0x1a1320,
    // there and back along the footpath, from the main road up to the castle gate
    path: [...FOOTPATH_ROUTE, ...FOOTPATH_ROUTE.slice(1, -1).reverse()],
    speed: 1.8,
    lines: [
      "Lectures are done for the day, so I'm off for a wander. This path goes past the Brayford all the way up to the castle.",
      "You can walk right round the castle walls up there. Best view in Lincoln.",
    ],
  },
  {
    id: "frank",
    name: "Frank",
    shirt: 0x5b6b7a,
    legs: 0x1a1320,
    skin: 0xffc39e,
    hat: 0x8a5a33,
    dog: 0xf4efe4,
    path: [...FOOTPATH_ROUTE.slice().reverse(), ...FOOTPATH_ROUTE.slice(1, -1)],
    speed: 1.3,
    lines: [
      "Just been up to the castle. My knees prefer the walk back down.",
      "I like to stop by the Brayford on the way and say hello to the swans.",
    ],
  },
  // a firefighter on the fire station's forecourt
  {
    id: "dev",
    name: "Dev",
    shirt: 0x1f2a4a,
    legs: 0x1f2a4a,
    skin: 0xc68e5e,
    hair: 0x1a1320,
    path: [
      [74.5, 142.3],
      [74.5, 145.2],
    ],
    speed: 0.5,
    lines: [
      "Kettle's just boiled. Watch, that's usually when the call comes in.",
      "Keep the forecourt clear, little one. When those doors go up, we're out in seconds.",
      "We check the kit every morning: hoses, ladders, breathing sets. The crew next door check their ambulances too.",
    ],
  },
  // plane-spotters at the airfield fence, by the east end of the runway
  {
    id: "ken",
    name: "Ken",
    shirt: 0x4a5a3a,
    legs: 0x2b2633,
    skin: 0xf2d0b5,
    hat: 0x2b3a55,
    path: [
      [-27.2, 122.5],
      [-27.2, 127],
    ],
    speed: 0.5,
    lines: [
      "Keep your eyes on the sky. When the jet on the apron taxis out, the whole team won't be far behind.",
      "Nine of them, wingtip to wingtip. You hear them before you see them.",
      "When that jet's on the runway, it's closed. Even to imps.",
    ],
  },
  {
    id: "val",
    name: "Val",
    shirt: 0xd0202e,
    legs: 0x1f2a4a,
    skin: 0xd9a37a,
    hair: 0x33211a,
    path: [
      [-27.2, 129.5],
      [-27.2, 132.5],
    ],
    speed: 0.45,
    lines: [
      "Red smoke on the left, blue on the right and white down the middle. I never get tired of it.",
      "Pop in to the Nissen hut by the hangar. It's all about 617 Squadron, who flew from here in the war.",
      "The windsock tells you which way they'll take off. Mind you, here it's always west.",
    ],
  },
  {
    // a shopper doing laps of Tritton Retail Park's car park, made up for the game
    id: "pat",
    name: "Pat",
    shirt: 0x2f8f5b,
    legs: 0x2b3a55,
    skin: 0xf2d0b5,
    hair: 0xb8b0a6,
    path: [
      [-79, 59.5],
      [-50.2, 59.5],
      [-50.2, 37.6],
      [-79, 37.6],
    ],
    speed: 1.1,
    lines: [
      "Paint, a flat-pack shelf and a bag of dog food. Now to remember where I parked.",
      "The coffee place by the way in does a decent flat white, if you don't mind queueing with the cars.",
      "That empty unit at the end has been to let for a while. Somebody ought to open something in it.",
    ],
  },
  // more people about town, all made up for the game. Phones only show the first few of these.
  {
    id: "joe",
    name: "Joe",
    shirt: 0xf26b21, // out for a run down the south road
    legs: 0x1f2a4a,
    skin: 0xc68a5e,
    hair: 0x1a1320,
    path: [[3.7, 24], [3.7, 120], [-3.7, 120], [-3.7, 24]],
    speed: 3.2,
    extra: true,
    lines: ["Just doing my laps. Down to the stadium and back.", "Mind the level crossing. The barriers come down quick."],
  },
  {
    id: "priya",
    name: "Priya",
    shirt: 0xe8b13a,
    legs: 0x3a2a4a,
    skin: 0xc68a5e,
    hair: 0x1a1320,
    path: [[-3.7, -14], [-3.7, -46], [3.7, -46], [3.7, -14]],
    speed: 1.5,
    extra: true,
    lines: ["I'm just window shopping. I love the old buildings on this street.", "Have you tried the shops by the river? Lovely."],
  },
  {
    id: "mabel",
    name: "Mabel",
    shirt: 0xb86fa8,
    legs: 0x5a4a3a,
    skin: 0xf2d0b5,
    hair: 0xe5e1dc,
    path: [[-12, 3.7], [-50, 3.7], [-50, -3.7], [-12, -3.7]],
    speed: 1,
    extra: true,
    lines: ["No rush. I like a gentle wander down to the university.", "In my day you could hear the trains from here."],
  },
  {
    id: "kai",
    name: "Kai",
    shirt: 0x2b59c3,
    legs: 0x1a1320,
    skin: 0xe0b58f,
    hat: 0xd1242f,
    path: [[62, -3.7], [14, -3.7], [14, 3.7], [62, 3.7]],
    speed: 2,
    extra: true,
    lines: ["On my way to the station. Don't tell anyone I'm running late.", "The buses here are always on time. Unless they're not."],
  },
  {
    id: "raj",
    name: "Raj",
    shirt: 0x2f8f5b,
    legs: 0x4a3a2a,
    skin: 0xc68a5e,
    hair: 0x1a1320,
    path: [[3.7, -58], [3.7, -110], [-3.7, -110], [-3.7, -58]],
    speed: 1.4,
    extra: true,
    lines: ["Steep Hill is a real workout. Worth it for the view.", "The cathedral was the tallest building in the world for a few hundred years. Imagine that."],
  },
  {
    id: "gwen",
    name: "Gwen",
    shirt: 0xd0202e,
    legs: 0x2b3a55,
    skin: 0xf2d0b5,
    hair: 0xb8b0a6,
    dog: 0xd8d2c4, // a little white terrier
    path: (() => {
      const loop = [...FOOTPATH_ROUTE, ...FOOTPATH_ROUTE.slice(1, -1).reverse()];
      const k = Math.floor(loop.length / 2);
      return [...loop.slice(k), ...loop.slice(0, k)];
    })(),
    speed: 1.2,
    extra: true,
    lines: ["She likes the swans. They don't like her.", "We do this walk every day, rain or shine."],
  },
  {
    id: "omar",
    name: "Omar",
    shirt: 0x7a1f3d,
    legs: 0x2b2633,
    skin: 0xd9a37a,
    hair: 0x33211a,
    path: Array.from({ length: 12 }, (_, i) => {
      const a = (-i / 12) * Math.PI * 2;
      return [ROUNDABOUT.x + Math.cos(a) * 7.5, ROUNDABOUT.z + Math.sin(a) * 7.5] as [number, number];
    }),
    speed: 1.3,
    extra: true,
    lines: ["That tank is bigger than it looks in photos.", "Roundabouts are a lot calmer on foot."],
  },
];

// What townsfolk say when they stop to chat with each other, by speaker then listener. Anyone else
// just says hello.
const CHATS: Record<string, Record<string, string>> = {
  elizabeth: { alan: "There you are, Alan! Shall we stop for a coffee at High Bridge?" },
  alan: { elizabeth: "Go on then, Elizabeth. I'll get the cakes." },
  frank: { maya: "Morning, Maya! Mind the hill, it's steeper than it looks." },
  maya: { frank: "Thanks, Frank! Say hello to the swans for me." },
};
// On a day with something on, the first to speak mentions it (the events are worked out once per visit).
let today: TownEvent[] | null = null;
export const chatLine = (from: Npc, to: Npc, first: boolean) => {
  const set = CHATS[from.id]?.[to.id];
  if (set) return set;
  today ??= todaysEvents();
  if (first && today.length) {
    const e = today[(from.id.length + to.id.length) % today.length];
    return eventLine(e, from.id.charCodeAt(0) + to.id.charCodeAt(0));
  }
  return first ? `Morning, ${to.name}!` : `Hello, ${to.name}! Lovely day for a walk.`;
};

// Live positions, written every frame by each townsperson.
export const npcPos = new Map(NPCS.map((n) => [n.id, new THREE.Vector3(n.path[0][0], 0, n.path[0][1])]));
