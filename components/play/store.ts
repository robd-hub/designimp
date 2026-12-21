import { create } from "zustand";
import { track } from "./track";
import { noteOpened } from "./session";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { PLACES, inSeason, currentSeason, type Place, type Season } from "./places";
import { NPCS, npcPos, type Npc } from "./npcs";
import { crossings, inCornhill, CORNHILL_WAY, RAIL, APPROACH, clearLine, upOnWalls, dropLevel, WATERSIDE_WAY } from "./colliders";
import { duskAt } from "./sunclock";
import { cleanName, cleanType, cleanColour, type ShopType } from "./shop";
import { caseTalk, CASES } from "./cases";

type PlayState = {
  ready: boolean;
  open: Place | null;
  near: Place | null;
  nearNpc: Npc | null;
  talk: { npc: Npc; line: number; lines?: string[] } | null; // `lines` replaces the townsperson's own when a case is on (cases.ts)
  setReady: () => void;
  setNear: (p: Place | null, n: Npc | null) => void;
  startTalk: (n: Npc) => void;
  nextLine: () => void;
  endTalk: () => void;
  openPlace: (p: Place) => void;
  close: () => void;
  night: boolean; // follows the real local time (daylight.tsx) unless `manual` is set
  manual: boolean | null; // the sun button's override: true night, false day, null follow the clock
  season: Season; // December: the Christmas market is in town
  toggleNight: () => void;
  photo: boolean; // photo mode: panels hidden, the photo bar shown
  setPhoto: (on: boolean) => void;
  street: boolean; // first-person "street view"
  toggleStreet: () => void;
  tower: boolean; // looking out from the top of the cathedral's central tower
  setTower: (on: boolean) => void;
  found: string[];
  lastFound: string | null; // the imp just picked up, for the "found one" toast
  clearLastFound: () => void;
  parkSeen: string[]; // the Arboretum trail's creatures spotted so far
  lastSpotted: string | null; // the one just spotted, for its toast
  spot: (id: string) => void;
  quests: string[]; // quests done (QUESTS in quests.ts)
  lastQuest: string | null; // the one just done, for its toast
  doQuest: (id: string) => void;
  badgesOpen: boolean; // the badge screen
  setBadgesOpen: (o: boolean) => void;
  caseClues: string[]; // the Casebook: clues gathered ("start" is the case being opened)
  casesDone: string[]; // cases closed
  lastClue: string | null; // the one just found, for its toast
  casebookOpen: boolean;
  setCasebookOpen: (o: boolean) => void;
  addClue: (id: string) => void;
  closeCase: (id: string) => void;
  huntOpen: boolean; // the Imp hunt clue list
  setHuntOpen: (o: boolean) => void;
  collect: (id: string, total: number) => void;
  hydrate: () => void;
  badge: boolean;
  setBadge: (b: boolean) => void;
  hover: { place: Place; x: number; y: number } | null;
  setHover: (h: { place: Place; x: number; y: number } | null) => void;
  // The visitor's business name, painted on the sign of the plot they typed it at.
  // Optionally styled: the kind of business and the colour of its front.
  shop: { name: string; lot: string; type?: ShopType; colour?: string } | null;
  welcome: boolean; // the Imp's hello, once per visit
  setWelcome: (w: boolean) => void;
  setShop: (name: string, lot: string) => void;
  styleShop: (lot: string, style: { type?: ShopType; colour?: string }) => void;
  // Go to by taxi rather than on foot, and the ride in progress.
  taxi: boolean;
  setTaxi: (taxi: boolean) => void;
  ride: Place | null;
  // The guided tour: the index of the stop the visitor is on or heading for, null when there is no tour.
  tour: number | null;
};

let typedShop = false; // one "name entered" event per visit, never the name itself
const FOUND_KEY = "imp-hunt";
function loadFound(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(FOUND_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const PARK_KEY = "imp-arboretum";
function loadSeen(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(PARK_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const QUEST_KEY = "imp-quests";
function loadQuests(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(QUEST_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const CASE_KEY = "imp-casebook";
function loadCases(): { clues: string[]; done: string[] } {
  try {
    const v = JSON.parse(localStorage.getItem(CASE_KEY) ?? "{}");
    const list = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === "string") : []);
    return { clues: list(v.clues), done: list(v.done) };
  } catch {
    return { clues: [], done: [] };
  }
}
function saveCases(clues: string[], done: string[]) {
  try {
    localStorage.setItem(CASE_KEY, JSON.stringify({ clues, done }));
  } catch {}
}
const SHOP_KEY = "imp-shop";
function loadShop(): PlayState["shop"] {
  try {
    const v = JSON.parse(localStorage.getItem(SHOP_KEY) ?? "null");
    if (typeof v?.name !== "string" || typeof v?.lot !== "string") return null;
    return { name: cleanName(v.name).trim(), lot: v.lot, type: cleanType(v.type), colour: cleanColour(v.colour) };
  } catch {
    return null;
  }
}

// A link made for a prospect, /play?shop=Name&type=salon&colour=ff7eb6, puts their shop on a plot: the main To Let
// plot unless &plot= names another. The name goes through the same cleaning as one typed in, and it is kept in the
// browser like one, so the shop is still there if they come back without the link.
export const hasShopLink = () => new URLSearchParams(window.location.search).has("shop");
function shopFromLink(): PlayState["shop"] {
  try {
    const q = new URLSearchParams(window.location.search);
    const name = cleanName(q.get("shop")).trim();
    if (!name) return null;
    const plot = q.get("plot");
    const lot = PLACES.find((p) => p.kind === "lot" && p.id === plot)?.id ?? "lot";
    const c = q.get("colour");
    return { name, lot, type: cleanType(q.get("type")), colour: cleanColour(c && !c.startsWith("#") ? `#${c}` : c) };
  } catch {
    return null;
  }
}

// Greet first-time arrivals, not someone sent straight to a building or their own shop by link. Once the hello has been
// dismissed it stays dismissed on return visits too.
const WELCOME_KEY = "imp-welcome";
function firstArrival() {
  try {
    return !localStorage.getItem(WELCOME_KEY) && !new URLSearchParams(window.location.search).has("place") && !hasShopLink();
  } catch {
    return false;
  }
}

// Sincil Bank: Saturdays are matchdays; ?matchday=1 previews one any day.
export function isMatchday() {
  return new Date().getDay() === 6 || new URLSearchParams(window.location.search).get("matchday") === "1";
}

function isNight() {
  return duskAt(new Date()) > 0.5;
}

function saveShop(shop: PlayState["shop"]) {
  try {
    localStorage.setItem(SHOP_KEY, JSON.stringify(shop));
  } catch {}
}

// Per-frame values live outside React state so movement never re-renders.
export const game = {
  pos: new THREE.Vector3(0, 0, 9),
  face: 0,
  target: null as THREE.Vector3 | null,
  via: [] as THREE.Vector3[], // where to head next after target, e.g. over the level crossing
  pending: null as Place | null,
  pendingNpc: null as Npc | null,
  zoom: 1.25, // start a little zoomed out
  keys: {} as Record<string, boolean>,
  joy: { x: 0, z: 0 }, // touch joystick, -1..1
  joyId: null as number | null, // the finger on the floating pad, so street-view drag-look and pinch leave it alone
  pitch: 0, // street view: look up/down
};

// Camera distance multiplier: smaller is closer.
export function zoomBy(d: number) {
  game.zoom = Math.min(2.4, Math.max(0.55, game.zoom + d));
}

function syncUrl(p: Place | null) {
  const url = new URL(window.location.href);
  if (p) url.searchParams.set("place", p.id);
  else url.searchParams.delete("place");
  window.history.replaceState(null, "", url);
}

export const usePlay = create<PlayState>((set) => ({
  hover: null,
  setHover: (hover) => set({ hover }),
  ready: false,
  open: null,
  near: null,
  nearNpc: null,
  talk: null,
  setReady: () => set({ ready: true }),
  setNear: (near, nearNpc) => set({ near, nearNpc }),
  openPlace: (open) => {
    game.target = null;
    game.pending = null;
    game.pendingNpc = null;
    syncUrl(open);
    if (open) {
      track("play_place_opened", { place: open.id, kind: open.kind ?? "" });
      noteOpened(open.id);
      if (open.id === "magna-carta") usePlay.getState().doQuest("magna-carta");
    }
    set({ open, talk: null });
  },
  startTalk: (npc) => {
    game.target = null;
    game.pendingNpc = null;
    // someone in a case says what the case needs, and the clue goes in the Casebook
    const st = usePlay.getState();
    const said = caseTalk(npc.id, st.caseClues, st.casesDone);
    said?.clues.forEach((c) => st.addClue(c));
    set({ talk: { npc, line: 0, lines: said?.lines } });
  },
  nextLine: () =>
    set(({ talk }) => ({ talk: talk && talk.line + 1 < (talk.lines ?? talk.npc.lines).length ? { ...talk, line: talk.line + 1 } : null })),
  endTalk: () => set({ talk: null }),
  close: () => {
    syncUrl(null);
    set({ open: null });
  },
  // set on mount (not during server render) so the HUD hydrates cleanly
  night: false,
  season: null,
  manual: null,
  toggleNight: () =>
    set(({ night }) => {
      track("play_night_toggled", { night: !night });
      if (!night) usePlay.getState().doQuest("night");
      // pressing it again at the real hour hands control back to the clock
      return { night: !night, manual: !night === isNight() ? null : !night };
    }),
  tower: false,
  setTower: (on) => {
    if (on) {
      // come down again at the cathedral's door, wherever the climb started (the card can be opened from afar)
      const door = DOORS.get("cathedral");
      if (door) game.pos.set(door.x, 0, door.z);
      // and look out south down Steep Hill over the town to start with
      game.target = null;
      game.via = [];
      game.pending = null;
      game.pendingNpc = null;
      game.face = -0.15;
      game.pitch = -0.32;
      syncUrl(null);
      track("play_tower_climbed");
      usePlay.getState().doQuest("tower");
    }
    set(on ? { tower: true, street: false, open: null } : { tower: false });
  },
  photo: false,
  setPhoto: (photo) => {
    set(photo ? { photo, open: null, talk: null } : { photo });
    if (photo) track("play_photo_mode");
  },
  street: false,
  toggleStreet: () =>
    set(({ street }) => {
      if (!street) {
        // Step into street view facing north, the way the map view looks.
        game.face = Math.PI;
        game.pitch = 0;
      }
      track("play_street_view_toggled", { on: !street });
      if (!street) setTimeout(() => usePlay.getState().doQuest("street"), 0);
      return { street: !street, tower: false };
    }),
  found: [],
  lastFound: null,
  clearLastFound: () => set({ lastFound: null }),
  parkSeen: [],
  lastSpotted: null,
  spot: (id) =>
    set(({ parkSeen }) => {
      if (parkSeen.includes(id)) return {};
      const next = [...parkSeen, id];
      try {
        localStorage.setItem(PARK_KEY, JSON.stringify(next));
      } catch {}
      track("play_trail_spotted", { seen: next.length });
      return { parkSeen: next, lastSpotted: id };
    }),
  quests: [],
  lastQuest: null,
  doQuest: (id) =>
    set(({ quests }) => {
      if (quests.includes(id)) return {};
      const next = [...quests, id];
      try {
        localStorage.setItem(QUEST_KEY, JSON.stringify(next));
      } catch {}
      track("play_quest_done", { quest: id, done: next.length });
      return { quests: next, lastQuest: id };
    }),
  badgesOpen: false,
  setBadgesOpen: (badgesOpen) => set({ badgesOpen }),
  caseClues: [],
  casesDone: [],
  lastClue: null,
  casebookOpen: false,
  setCasebookOpen: (casebookOpen) => set({ casebookOpen }),
  addClue: (id) =>
    set(({ caseClues, casesDone }) => {
      if (caseClues.includes(id)) return {};
      const next = [...caseClues, id];
      saveCases(next, casesDone);
      track(id === "start" ? "play_case_started" : "play_case_clue", { clue: id, found: next.length });
      return { caseClues: next, lastClue: id };
    }),
  closeCase: (id) =>
    set(({ caseClues, casesDone }) => {
      if (casesDone.includes(id)) return {};
      const next = [...casesDone, id];
      saveCases(caseClues, next);
      track("play_case_closed", { case: id, done: next.length, of: CASES.length });
      return { casesDone: next };
    }),
  huntOpen: false,
  setHuntOpen: (huntOpen) => set({ huntOpen }),
  hydrate: () => {
    const linked = shopFromLink();
    if (linked) saveShop(linked);
    set({ night: isNight(), season: currentSeason(), found: loadFound(), parkSeen: loadSeen(), quests: loadQuests(), caseClues: loadCases().clues, casesDone: loadCases().done, shop: linked ?? loadShop(), welcome: firstArrival() });
  },
  welcome: false,
  setWelcome: (welcome) => {
    if (!welcome) {
      try {
        localStorage.setItem(WELCOME_KEY, "1");
      } catch {}
    }
    set({ welcome });
  },
  shop: null,
  setShop: (name, lot) => {
    const prev = usePlay.getState().shop;
    const clean = cleanName(name);
    const style = prev?.lot === lot ? { type: prev.type, colour: prev.colour } : {};
    const shop = clean.trim() || style.type || style.colour ? { name: clean, lot, ...style } : null;
    saveShop(shop);
    if (shop?.name && !prev?.name && !typedShop) {
      typedShop = true;
      track("play_plot_name_entered", { lot });
    }
    set({ shop });
  },
  styleShop: (lot, style) => {
    const prev = usePlay.getState().shop;
    const shop = { name: prev?.lot === lot ? prev.name : "", lot, type: cleanType(style.type) ?? (prev?.lot === lot ? prev.type : undefined), colour: cleanColour(style.colour) ?? (prev?.lot === lot ? prev.colour : undefined) };
    saveShop(shop);
    set({ shop });
  },
  taxi: false,
  setTaxi: (taxi) => set({ taxi }),
  ride: null,
  tour: null,
  collect: (id, total) =>
    set(({ found }) => {
      if (found.includes(id)) return {};
      const next = [...found, id];
      try {
        localStorage.setItem(FOUND_KEY, JSON.stringify(next));
      } catch {}
      track("play_imp_found", { found: next.length, of: total });
      if (next.length >= total) track("play_badge_earned");
      return { found: next, lastFound: id, badge: next.length >= total };
    }),
  badge: false,
  setBadge: (badge) => set({ badge }),
}));

export function doorOf(p: Place) {
  const off = p.d / 2 + 1.8;
  return new THREE.Vector3(p.x + Math.sin(p.rot) * off, 0, p.z + Math.cos(p.rot) * off);
}

export const DOORS = new Map(PLACES.map((p) => [p.id, doorOf(p)]));
// Second entrances that also count as being at the door: Waterside's west one, off the High Street.
const SIDE_DOORS = new Map([["waterside", new THREE.Vector3(WATERSIDE_WAY.x1 - 1.8, 0, (WATERSIDE_WAY.z0 + WATERSIDE_WAY.z1) / 2)]]);
const atDoor = (p: Place, at: THREE.Vector3) => DOORS.get(p.id)!.distanceTo(at) < 3.2 || (SIDE_DOORS.get(p.id)?.distanceTo(at) ?? 99) < 3.2;

// If the Imp is out on a landmark's own path (Union Road and Westgate, Monks Road, the market's way across Castle Square),
// the points that lead back along it to where it leaves the road, nearest first.
// Only as far back as needed, though: to where this path and the one to the next place part (The Lawn's and Ellis
// Mill's share the way up to the foot of Union Road), or, for a place without a path of its own, to the first point
// with a clear straight walk to its door.
function leaveApproach(to: string): [number, number][] {
  const at = game.pos;
  const target = APPROACH[to],
    goal = DOORS.get(to)!;
  for (const [id, way] of Object.entries(APPROACH)) {
    if (id === to) continue;
    const d = DOORS.get(id)!;
    const pts: [number, number][] = [...way, [d.x, d.z]];
    let shared = 0;
    while (target && shared < way.length && shared < target.length && way[shared][0] === target[shared][0] && way[shared][1] === target[shared][1]) shared++;
    // back down the path until there's a clear way to the goal from it: a straight line, or the planned walk
    const clear = (a: [number, number]) => {
      const r: [number, number][] = [a, ...crossings(a, [goal.x, goal.z]), [goal.x, goal.z]];
      return r.every((q, k) => k === 0 || clearLine(r[k - 1], q));
    };
    const stop = (j: number) => j < shared || (!target && (clearLine(pts[j], [goal.x, goal.z]) || clear(pts[j])));
    for (let i = pts.length - 2; i > 0; i--) {
      const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
      const len = Math.hypot(bx - ax, bz - az) || 1;
      const t = Math.max(0, Math.min(1, ((at.x - ax) * (bx - ax) + (at.z - az) * (bz - az)) / (len * len)));
      if (Math.hypot(at.x - (ax + t * (bx - ax)), at.z - (az + t * (bz - az))) < 2.5) {
        let j = i;
        while (j > 0 && !stop(j)) j--;
        return pts.slice(j, i + 1).reverse();
      }
    }
  }
  return [];
}

export function walkTo(p: Place, onFoot = false) {
  const s = usePlay.getState();
  if (!s.ready) return s.openPlace(p); // no 3D scene: just open the panel
  if (s.ride) return;
  const door = DOORS.get(p.id)!;
  if (s.taxi && !onFoot && door.distanceTo(game.pos) > TAXI_MIN) return taxiTo(p);
  s.close();
  s.endTalk();
  // Setting off from out along one of those paths: walk back down it to the road before going anywhere else.
  const out = upOnWalls() ? [] : leaveApproach(p.id); // up on the castle walls, the walk comes down the steps first
  const start: [number, number] = out.at(-1) ?? [game.pos.x, game.pos.z];
  const back = out.map(([x, z]) => new THREE.Vector3(x, 0, z));
  // Landmarks out beyond the streets have a path of their own: join it at its nearest point and follow it in.
  const way = APPROACH[p.id];
  if (way) {
    const near = way.reduce((m, [x, z], i) => (Math.hypot(x - start[0], z - start[1]) < Math.hypot(way[m][0] - start[0], way[m][1] - start[1]) ? i : m), 0);
    const pts = way.slice(near);
    const route = [...crossings(start, pts[0]), ...pts].map(([x, z]) => new THREE.Vector3(x, 0, z));
    walkRoute([...back, ...route, door.clone()]);
    game.pending = p;
    game.pendingNpc = null;
    return;
  }
  const route = [...back, ...crossings(start, [door.x, door.z]).map(([x, z]) => new THREE.Vector3(x, 0, z))];
  // Everything south of the railway lines the south road or sits down a side road off it: walk down the road
  // and turn off level with the door, rather than cutting across the shops and houses on the way.
  const from = route.at(-1) ?? game.pos;
  const sideRoad = door.z > RAIL.z + RAIL.fence && Math.abs(door.x) > 7 && Math.abs(from.z - door.z) > 4;
  if (sideRoad && Math.abs(from.x) > 7 && from.z > RAIL.z + RAIL.fence) route.push(new THREE.Vector3(0, 0, from.z));
  if (sideRoad) route.push(new THREE.Vector3(0, 0, door.z));
  // The tank's roundabout is a long way out along the main road: step onto the road first and follow it,
  // rather than cutting across the buildings beside it.
  const alongMain = !sideRoad && Math.abs(door.z) < 7 && Math.abs(from.z) > 4.3 && Math.abs(from.x - door.x) > 12;
  if (alongMain) route.push(new THREE.Vector3(from.x, 0, 0));
  // Cornhill is closed in by the shops round it: come in off the main road, unless already on the square.
  if (inCornhill(door.x, door.z) && !inCornhill(from.x, from.z)) {
    if (from.z < -4.3) route.push(new THREE.Vector3(from.x, 0, 0));
    route.push(new THREE.Vector3(CORNHILL_WAY, 0, 0), new THREE.Vector3(CORNHILL_WAY, 0, -12));
  }
  walkRoute([...route, door.clone()]);
  game.pending = p;
  game.pendingNpc = null;
}

// On the way somewhere picked from Go to, a building or a townsperson: E shouldn't go into whatever we pass.
export function autoWalking() {
  return !!(game.pending || game.pendingNpc);
}

// Walk to each point in turn.
export function walkRoute([first, ...rest]: THREE.Vector3[]) {
  game.target = first;
  game.via = rest;
}

// Taxi: a short ride with the screen faded out, then out at the door and straight in. Anything
// closer than this is quicker on foot.
const TAXI_MIN = 14;
export const RIDE_MS = 1600;
export function taxiTo(p: Place) {
  const s = usePlay.getState();
  s.close();
  s.endTalk();
  game.target = null;
  game.via = [];
  game.pending = p; // so nothing on the way counts as "near" and E does nothing mid-ride
  game.pendingNpc = null;
  usePlay.setState({ ride: p });
  // the screen is fully faded by now: drop the Imp at the door, facing in
  setTimeout(() => {
    const door = DOORS.get(p.id)!;
    game.pos.copy(door);
    dropLevel(door.x, door.z); // on the ground (or up on Brayford Way's bridge, at its card)
    game.face = Math.atan2(p.x - door.x, p.z - door.z);
    game.target = null;
    game.via = [];
  }, RIDE_MS * 0.45);
  setTimeout(() => {
    game.pending = null;
    usePlay.setState({ ride: null });
    usePlay.getState().openPlace(p);
  }, RIDE_MS);
}

export function walkToNpc(n: Npc) {
  const s = usePlay.getState();
  s.close();
  s.endTalk();
  game.pending = null;
  game.pendingNpc = n;
  game.target = npcPos.get(n.id)!.clone();
}

export function nearestNpc(): Npc | null {
  let best: Npc | null = null,
    bestD = 2.6;
  for (const n of NPCS) {
    const d = npcPos.get(n.id)!.distanceTo(game.pos);
    if (d < bestD) [best, bestD] = [n, d];
  }
  return best;
}

export function nearestPlace(): Place | null {
  const { season } = usePlay.getState();
  for (const p of PLACES) if (inSeason(p, season) && atDoor(p, game.pos)) return p;
  return null;
}

// Click handler for a building: walk to its door (ignores drags).
export function placeClick(p: Place) {
  return (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta <= 8) walkTo(p);
  };
}

// Mouse hover over a building shows a little card about it. Pointer-out waits a
// brief moment so the mouse can travel onto the card's Learn more button.
let hideTimer: ReturnType<typeof setTimeout> | undefined;
let onCard = false;
export function keepHover() {
  onCard = true;
  clearTimeout(hideTimer);
}
function cancelHide() {
  clearTimeout(hideTimer);
}
export function leaveCard() {
  onCard = false;
  dropHover();
}
export function dropHover() {
  clearTimeout(hideTimer);
  if (onCard) return;
  hideTimer = setTimeout(() => {
    document.body.style.cursor = "";
    usePlay.getState().setHover(null);
  }, 150);
}
export function placeEvents(p: Place) {
  return {
    onClick: placeClick(p),
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.pointerType !== "mouse") return;
      cancelHide();
      document.body.style.cursor = "pointer";
      const h = usePlay.getState().hover;
      if (h?.place.id !== p.id) usePlay.getState().setHover({ place: p, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY });
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      dropHover();
    },
  };
}
if (typeof window !== "undefined") (window as unknown as { __game: typeof game }).__game = game;
