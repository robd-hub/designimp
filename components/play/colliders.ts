import { PLACES, footprint } from "./places";

export const BOUND = 300; // the west edge of the map, out past the tank roundabout, Tritton Road and Hartsholme Country Park to Carholme Golf Club
export const OLD_WEST = 100; // the town's old west edge: West Parade, Carline Road and their terraces still stop here
export const EAST = 140; // the east edge, well out past the cathedral's long east end, with the Arboretum out along Monks Road
export const MID_X = (EAST - BOUND) / 2; // the map's centre line, east to west
export const SOUTH = 168; // the south road runs a long way down, past rows of shops and houses to Sincil Bank and RAF Scampton
export const NORTH = -164; // the town's old north edge: its streets, terraces and trees are laid out from here
export const MAP_NORTH = -192; // the map now runs further north, out into open country past Newport Arch (Lindum Sports Club's ground)

// Small seeded random so the town is laid out the same on every visit.
export function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

export const STREET_ROW = 3.6; // depth of the house rows either side of Steep Hill
export const STREET_HOUSES = 7;
export const STREET_GAP = 4; // house left out on both sides: a little square halfway up the hill

// The old stone houses that stand in the rows on Steep Hill, in place of an ordinary house each.
const OLD_HOUSES = PLACES.filter((p) => p.kind === "oldhouse");
// The Magna Carta stands on the top house's plot on the east side.
const PUBS = PLACES.filter((p) => p.kind === "pub").map(footprint);

// Steep Hill's houses, bottom of the hill first, in the street's own coordinates.
export function streetHouses(p: { x: number; z: number; w: number; d: number }) {
  const len = p.d / STREET_HOUSES;
  return [-1, 1].flatMap((side) =>
    Array.from({ length: STREET_HOUSES }, (_, i) => ({ side, i, len, x: side * (p.w / 2 - STREET_ROW / 2), z: p.d / 2 - len / 2 - i * len })).filter(
      (h) =>
        h.i !== STREET_GAP &&
        !OLD_HOUSES.some((o) => Math.abs(o.x - p.x - h.x) < 0.5 && Math.abs(o.z - p.z - h.z) < 0.5) &&
        !PUBS.some((f) => p.x + h.x > f.x0 && p.x + h.x < f.x1 && p.z + h.z > f.z0 && p.z + h.z < f.z1),
    ),
  );
}

// The houses lining the south road between the railway and the side roads to Sincil Bank and
// RAF Scampton, in short terraces either side with to-let plots between them. Each faces the road.
export const HOUSE = { w: 5, d: 5, h: 3.4 };
export const HOUSE_X = 12.5;
// On the east side they make way for the side streets to Sincil Bank (Portland, Monson and Scorer Streets).
export const HOUSES = [-1, 1].flatMap((side) =>
  (side < 0 ? [58, 64, 70, 76, 98, 104, 110, 116] : [56, 69, 75, 98, 104, 110]).map((z, i) => ({ x: side * HOUSE_X, z, side, i })),
);

// The paved High Street, from the main road to the foot of Steep Hill: half its width, as wide as the
// Stonebow, so the shopfronts either side and the gate's walkway arches all open onto it.
export const HIGH_ST = 7.6;

// Brayford in its own coordinates: the pool, the Fossdyke running off west to the edge of
// the map, and the row of waterfront buildings along the far quay. The pool's south and east edges stay where they
// are (the Witham leaves its south-east corner and the University is just south); it grows north and west.
export const BRAYFORD = {
  water: { x0: -36, x1: 12, z0: -19, z1: 5 },
  canal: { x0: -BOUND + 46, x1: -36, z0: -2.5, z1: 0.5 }, // runs off west to the map's edge (the Brayford is at x -46)
  front: { x0: -40, x1: 16, z0: -23, z1: -20 },
};

// The road off the south road to Sincil Bank, east of the high street as in real Lincoln.
// It runs from the main road's centre line to the stadium's west-facing entrance.
const stadium = footprint(PLACES.find((p) => p.kind === "stadium")!);
export const STADIUM_ROAD = { z: (stadium.z0 + stadium.z1) / 2, x0: 0, x1: stadium.x0 };

// RAF Scampton in its own coordinates (front faces the road, so +x is north and +z is east, towards the road): a
// runway along the north edge, the hangar at the west end of the apron with its doors onto it, the control tower and
// a car park south of the apron, a Nissen hut for 617 Squadron's heritage centre in the south-west corner, and a drive
// in from the gate, with its guardhouse and barrier. A fence runs right round, with the gap for the drive.
// The jet stands on the apron at stand, nose north, and taxis up the taxiway to the runway.
export const AIRFIELD = {
  runway: { x0: 12, x1: 17.5, z0: -18, z1: 21 },
  taxiway: { x0: 6, x1: 12, z0: -2.5, z1: 0.5 },
  apron: { x0: -6, x1: 6, z0: -11, z1: 10 },
  drive: { x0: -3, x1: 3, z0: 10, z1: 22.5 },
  hangar: { x0: -4, x1: 6, z0: -21, z1: -11 },
  stand: { x: 3.7, z: -1 }, // off to the side of the way in from the gate
  parked: { x0: 1.4, x1: 7, z0: -3.7, z1: 1.7 },
  tower: { x0: -13, x1: -9, z0: 1, z1: 5 },
  heritage: { x0: -18.5, x1: -13, z0: -20, z1: -13 },
  guard: { x0: -6.8, x1: -4.3, z0: 16.5, z1: 19.5 },
  carpark: { x0: -18, x1: -8, z0: 10, z1: 21 },
  cars: [
    { x: -15.5, z: 11.5, k: 0 },
    { x: -15.5, z: 15.9, k: 1 },
    { x: -15.5, z: 18.1, k: 2 },
    { x: -10.5, z: 13.7, k: 3 },
    { x: -10.5, z: 18.1, k: 4 },
  ],
  windsock: { x: 9.5, z: -15 },
  fence: 0.3, // in from the edge
  gate: 3.2, // half the gap in the fence for the drive
  barrier: 21, // z of the barrier across the drive
};
export const AIRFIELD_CAR = { w: 1.5, len: 3.3 }; // len along x
// What the jet is doing, set every frame by the airfield: the runway (and the taxiway up to it) is closed to walkers
// while the jet is using it, and its stand is solid only while it's parked there.
export const AIRFIELD_STATE = { runway: false, parked: true };
// A rect in a place's own coordinates, turned and moved into world coordinates.
export function toWorld(p: { x: number; z: number; rot: number }, r: { x0: number; x1: number; z0: number; z1: number }) {
  const c = Math.round(Math.cos(p.rot)),
    s = Math.round(Math.sin(p.rot));
  const xs = [r.x0 * c + r.z0 * s, r.x1 * c + r.z1 * s],
    zs = [-r.x0 * s + r.z0 * c, -r.x1 * s + r.z1 * c];
  return { x0: p.x + Math.min(...xs), x1: p.x + Math.max(...xs), z0: p.z + Math.min(...zs), z1: p.z + Math.max(...zs) };
}

// The road west off the south road to RAF Scampton, opposite the one to Sincil Bank.
const airfieldPlace = PLACES.find((p) => p.kind === "airfield")!;
const airfield = footprint(airfieldPlace);
export const AIRFIELD_ROAD = { z: (airfield.z0 + airfield.z1) / 2, x0: airfield.x1, x1: 0 };
// The same in world coordinates. The fence, as thin solid boxes with the gap for the drive on the road side; the
// gate's points just outside and inside it, which walks in or out go through; and the closable runway and stand.
const AF = AIRFIELD,
  half = { x: airfieldPlace.w / 2 - AF.fence, z: airfieldPlace.d / 2 - AF.fence };
export const AIRFIELD_FENCE = [
  { x0: -half.x, x1: half.x, z0: -half.z - 0.15, z1: -half.z + 0.15 },
  { x0: -half.x - 0.15, x1: -half.x + 0.15, z0: -half.z, z1: half.z },
  { x0: half.x - 0.15, x1: half.x + 0.15, z0: -half.z, z1: half.z },
  { x0: -half.x, x1: -AF.gate, z0: half.z - 0.15, z1: half.z + 0.15 },
  { x0: AF.gate, x1: half.x, z0: half.z - 0.15, z1: half.z + 0.15 },
];
const fenceWorld = toWorld(airfieldPlace, { x0: -half.x, x1: half.x, z0: -half.z, z1: half.z });
const gateAt = (z: number) => {
  const w = toWorld(airfieldPlace, { x0: 0, x1: 0, z0: z, z1: z });
  return [w.x0, w.z0] as [number, number];
};
const AF_OUT = gateAt(half.z + 2.6),
  AF_IN = gateAt(half.z - 4);
export const AIRFIELD_GATE = gateAt(AF.barrier);
const RUNWAY_BOX = (() => {
  const r = toWorld(airfieldPlace, AF.runway),
    t = toWorld(airfieldPlace, { x0: AF.parked.x0, x1: AF.runway.x0, z0: AF.parked.z0, z1: AF.parked.z1 });
  return [r, t];
})();
const STAND_BOX = toWorld(airfieldPlace, AF.parked);
// Whether the Imp is on the runway or the jet's way up to it (with a margin), so the jet waits before using it.
export const onRunway = (x: number, z: number, pad = 1) => RUNWAY_BOX.some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
const inAirfield = ([x, z]: [number, number]) => x > fenceWorld.x0 && x < fenceWorld.x1 && z > fenceWorld.z0 && z < fenceWorld.z1;
const nearAirfield = (x: number, z: number, pad: number) => x > airfield.x0 - pad && x < airfield.x1 + pad && z > airfield.z0 - pad && z < airfield.z1 + pad;
// Round the airfield's fence, by its north or south side, whichever is shorter, for any leg that would cut across it.
function crossesBox(a: [number, number], b: [number, number], r: { x0: number; x1: number; z0: number; z1: number }) {
  let t0 = 0,
    t1 = 1;
  const d = [b[0] - a[0], b[1] - a[1]];
  for (const [p, q] of [
    [-d[0], a[0] - r.x0],
    [d[0], r.x1 - a[0]],
    [-d[1], a[1] - r.z0],
    [d[1], r.z1 - a[1]],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
    }
  }
  return t0 < t1;
}
// Any leg of a route that cuts across box goes round it instead: round one of the corners (pad out from it), or two
// next to each other, whichever clear way is shortest. skip leaves a leg alone.
function aroundBox(route: [number, number][], box: { x0: number; x1: number; z0: number; z1: number }, pad: number, skip?: (a: [number, number], b: [number, number]) => boolean) {
  const corners: [number, number][] = [
    [box.x0 - pad, box.z0 - pad],
    [box.x1 + pad, box.z0 - pad],
    [box.x1 + pad, box.z1 + pad],
    [box.x0 - pad, box.z1 + pad],
  ];
  const len = (pts: [number, number][]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const out: [number, number][] = [route[0]];
  for (const b of route.slice(1)) {
    const a = out.at(-1)!;
    if (!skip?.(a, b) && crossesBox(a, b, box)) {
      const ways = [...corners.map((c) => [c]), ...corners.flatMap((c, i) => [corners[(i + 1) % 4], corners[(i + 3) % 4]].map((d) => [c, d]))];
      const clear = ways.filter((w) => [...w, b].every((p, i, all) => !crossesBox(i ? all[i - 1] : a, p, box)));
      const best = clear.sort((x, y) => len([a, ...x, b]) - len([a, ...y, b]))[0];
      if (best) out.push(...best);
    }
    out.push(b);
  }
  return out;
}
// Up on the hill: walks that would cut through the cathedral go round it along the path round the precinct, and ones up
// the slope south of it go round the Bishop's Old Palace (up the Greestone Stairs or the open ground west of it) and
// the row of houses on the yard's south side, and round the Usher Gallery further down, rather than into their walls.
function aroundClose(route: [number, number][]) {
  const palace = footprint(PLACES.find((p) => p.kind === "ruins")!);
  const south = MINSTER.south.map(yardBox),
    row = { x0: south[0].x0, x1: south.at(-1)!.x1, z0: south[0].z0, z1: south[0].z1 };
  // (and through Temple Gardens behind the gallery by the steps, or round the ends of its terrace walls)
  const closed = TG_WALLS.reduce((acc, b) => aroundBox(acc, b, 0.7), aroundBox(aroundBox(aroundBox(aroundBox(route, cathedral, P.w / 2 + 0.6), gallery, 2), palace, 2.5), row, 1.5));
  // and round the two sides of Danesgate (and of Michaelgate) and the runs of terraces along Clasketgate and Monks Road, turning on the
  // middle of the lane or the road (a few times over, as the way round one run can cut across another)
  const pass = (r: [number, number][]) =>
    westRows().reduce((acc, b) => aroundBox(acc, b, CARLINE.half), eastRows().reduce((acc, b) => aroundBox(acc, b, CLASKET.half + 0.4), [...DANES_ROWS, ...michaelRows()].reduce((acc, b) => aroundBox(acc, b, DANESGATE.half), r)));
  return untangle(pass(pass(pass(closed))));
}
// The passes can stack detours on one another, leaving a walk that goes up a lane and back down it again. Cut out any
// loop back to a point already passed, and any turn that doubles straight back along the same line (the shortened
// walk only retraces ground the longer one already covered, so it stays clear).
function untangle(route: [number, number][]) {
  const same = (a: [number, number], b: [number, number]) => Math.abs(a[0] - b[0]) < 0.05 && Math.abs(a[1] - b[1]) < 0.05;
  const r = route.slice();
  for (let i = 0; i < r.length; i++)
    for (let j = r.length - 1; j > i; j--)
      if (same(r[i], r[j])) {
        r.splice(i + 1, j - i);
        break;
      }
  for (let i = 1; i < r.length - 1; ) {
    const [a, b, c] = [r[i - 1], r[i], r[i + 1]];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]),
      dot = (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
    if (Math.abs(cross) < 0.01 && dot < 0) {
      r.splice(i, 1);
      i = Math.max(1, i - 1);
    } else i++;
  }
  return r;
}
// The runs of houses along Clasketgate and Monks Road as single boxes, a new run wherever there's a gap between houses.
let EAST_ROWS: { x0: number; x1: number; z0: number; z1: number }[] | null = null;
function eastRows() {
  if (EAST_ROWS) return EAST_ROWS;
  const rows: { x0: number; x1: number; z0: number; z1: number }[] = [];
  for (const b of [...EAST_TERRACES].map(terraceBox).sort((p, q) => p.z0 - q.z0 || p.x0 - q.x0)) {
    const last = rows.at(-1);
    if (last && last.z0 === b.z0 && b.x0 - last.x1 < 3) last.x1 = b.x1;
    else rows.push({ ...b });
  }
  // the first run on Clasketgate's south side joins up with the High Street's shops round the corner from it, down to
  // the river beside Waterside, so walks up the High Street turn in at the Stonebow
  const first = (z: number) => rows.filter((r) => Math.abs(r.z0 + r.z1 - 2 * z) < 0.1).sort((p, q) => p.x0 - q.x0)[0];
  const south = first(CLASKET.z + CLASKET.half + UP_SET);
  if (south) Object.assign(south, { x0: HIGH_ST, z1: -36.6 });
  // the Theatre Royal and the Drill Hall stand in the rows too, deeper than the houses: one run with the houses beside them
  for (const b of [theatreBox, drillBox]) {
    const next = rows.find((r) => Math.abs(r.x0 - b.x1) < 1 && r.z0 < b.z1 && r.z1 > b.z0);
    if (next) Object.assign(next, { x0: b.x0, z0: Math.min(next.z0, b.z0), z1: Math.max(next.z1, b.z1) });
    else rows.push({ ...b });
  }
  return (EAST_ROWS = rows);
}
// Round the airfield's fence from outside it, and round the jet on its stand inside.
const aroundAirfield = (route: [number, number][]) => aroundBox(route, airfield, 2.5, (a, b) => inAirfield(a) || inAirfield(b));
const aroundStand = (route: [number, number][]) => aroundBox(route, STAND_BOX, 0.8);

// Footpaths in world coordinates: one runs north from the main road past the university and
// the Brayford's east quay, then climbs the hill alongside the castle wall to its gate on Castle Square.
const castlePlace = PLACES.find((p) => p.kind === "castle")!;
const castle = footprint(castlePlace);
const PATH_X = castle.x1 + 1;
// Another runs right round the cathedral, crossing its west front where it meets Castle Square.
const cathedral = footprint(PLACES.find((p) => p.kind === "cathedral")!);
const PRECINCT = { x0: cathedral.x0 - 3, x1: cathedral.x1 + 3, z0: cathedral.z0 - 3, z1: cathedral.z1 + 3, w: 2.4 };
const P = PRECINCT;
// And the Greestone Stairs, from the south side of the precinct down the hill between the Bishop's
// Old Palace and the Usher Gallery, turning along the gallery's front at the bottom.
const gallery = footprint(PLACES.find((p) => p.kind === "gallery")!);
export const GREESTONE = [
  { x0: gallery.x0 - 2.5, x1: gallery.x0 - 0.5, z0: P.z1 - 0.2, z1: gallery.z1 + 2.6 },
  { x0: gallery.x0 - 2.5, x1: gallery.x1, z0: gallery.z1 + 0.6, z1: gallery.z1 + 2.6 },
];
// From the foot of the stairs a path heads west along the gallery's front and turns south, down past the
// bus station's west end and over the Witham on a footbridge to the main road.
const EAST_PATH_X = gallery.x0 - 10;
// Temple Gardens: the hillside behind the Usher Gallery, up to the row of houses below the cathedral, between the
// Greestone Stairs and Lindum Hill. Three lawn terraces held up by low walls, with steps up the middle from behind the
// gallery to the little temple at the top (the place temple-gardens), flower beds either side and benches by the
// temple. Open at both ends, onto the stairs and the hill.
const templePlace = PLACES.find((p) => p.id === "temple-gardens")!;
export const TEMPLE_GARDENS = {
  x0: gallery.x0 + 1,
  x1: gallery.x1 + 13,
  z0: templePlace.z - templePlace.d / 2 - 0.3,
  z1: gallery.z0 - 1.5,
  cx: templePlace.x,
  steps: 1.4, // half the width of the steps
  walls: [-98.6, -95.2],
  wallEnds: 1.5, // the walls stop short of each side, to walk round
  beds: [
    { x0: 64, x1: 70, z0: -94.4, z1: -93.3 },
    { x0: 76, x1: 82, z0: -94.4, z1: -93.3 },
    { x0: 63, x1: 70, z0: -97.6, z1: -96.5 },
    { x0: 76, x1: 83, z0: -97.6, z1: -96.5 },
  ],
  benches: [67.5, 78.5].map((x) => ({ x, z: -101.2 })),
  trees: [
    [61, -103.2, 1.1],
    [85, -103.4, 1.2],
    [60.6, -97, 0.9],
    [85.6, -96.8, 1],
  ] as [number, number, number][],
};
const TG = TEMPLE_GARDENS;
// for planning walks: each side of each terrace wall together with the flower bed below it, as one block to go round,
// and the benches
const TG_WALLS = TG.walls.flatMap((z) => {
  const below = TG.beds.filter((b) => b.z0 > z && b.z0 < z + 2);
  const z1 = Math.max(z + 0.25, ...below.map((b) => b.z1));
  return [
    { x0: TG.x0 + TG.wallEnds, x1: TG.cx - TG.steps, z0: z - 0.25, z1 },
    { x0: TG.cx + TG.steps, x1: TG.x1 - TG.wallEnds, z0: z - 0.25, z1 },
  ];
}).concat(TG.benches.map((b) => ({ x0: b.x - 0.9, x1: b.x + 0.9, z0: b.z - 0.3, z1: b.z + 0.3 })));
const TG_BOXES = [
  ...TG.walls.flatMap((z) => [
    { x0: TG.x0 + TG.wallEnds, x1: TG.cx - TG.steps, z0: z - 0.25, z1: z + 0.25 },
    { x0: TG.cx + TG.steps, x1: TG.x1 - TG.wallEnds, z0: z - 0.25, z1: z + 0.25 },
  ]),
  ...TG.beds,
  ...TG.benches.map((b) => ({ x0: b.x - 0.9, x1: b.x + 0.9, z0: b.z - 0.3, z1: b.z + 0.3 })),
  ...TG.trees.map(([x, z, s]) => ({ x0: x - 0.3 * s - 0.15, x1: x + 0.3 * s + 0.15, z0: z - 0.3 * s - 0.15, z1: z + 0.3 * s + 0.15 })),
];
const inTempleGardens = (x: number, z: number, pad: number) => x > TG.x0 - pad && x < TG.x1 + pad && z > TG.z0 - pad && z < TG.z1 + pad;
export const EAST_FOOTPATH = [
  { x0: EAST_PATH_X - 1, x1: gallery.x0 - 2.5, z0: gallery.z1 + 0.6, z1: gallery.z1 + 2.6 },
  { x0: EAST_PATH_X - 1, x1: EAST_PATH_X + 1, z0: gallery.z1 + 2.6, z1: -4.3 },
];
// Paths out to the landmarks beyond the streets: Ellis Mill's yard off Westgate, and the path west to The Lawn's gate.
const doorAt = (id: string) => {
  const p = PLACES.find((q) => q.id === id)!;
  const off = p.d / 2 + 1.8;
  return { x: p.x + Math.round(Math.sin(p.rot)) * off, z: p.z + Math.round(Math.cos(p.rot)) * off };
};
// The Exchequer Gate closes the east side of Castle Square; walks go through its big arch, between these two points
// either side of it, the west one a little south so as to come in clear of the farmers' market stalls.
const gatePlace = PLACES.find((p) => p.kind === "gatehouse")!;
const ARCH_WEST: [number, number] = [gatePlace.x - gatePlace.d / 2 - 1.1, gatePlace.z + 1.2];
const ARCH_EAST: [number, number] = [gatePlace.x + gatePlace.d / 2 + 1.1, gatePlace.z];
// Minster Yard's close houses, along the north side of the lawn: reached along the path round the cathedral and up a spur.
const yardPlace = PLACES.find((p) => p.kind === "yard")!;
const YARD_SPUR_X = yardPlace.x;
const MILL_DOOR = doorAt("ellis-mill"),
  TOWER_DOOR = doorAt("water-tower"),
  ARBORETUM_DOOR = doorAt("arboretum"),
  IBCC_DOOR = doorAt("ibcc"),
  GOLF_DOOR = doorAt("canwick-golf"),
  WADDINGTON_GATE = doorAt("raf-waddington"),
  MARKET_DOOR = doorAt("christmas-market"),
  LAWN_DOOR = doorAt("the-lawn");
const MUSEUM_DOOR = doorAt("lincs-life");
const LAWN_PATH_Z = LAWN_DOOR.z + 0.7; // just south of The Lawn's gate, clear of the castle
// The streets round the castle (CastleStreets.tsx): Westgate west off Bailgate along the castle's north side, Union
// Road south off it down the castle's west side between the walls and The Lawn, to the path in to The Lawn's gate,
// and Burton Road north off Westgate's west end, with Ellis Mill on the corner. (The real mill is a little way up
// Burton Road and along Mill Road; here it fronts Westgate.)
const lawnBox = footprint(PLACES.find((p) => p.id === "the-lawn")!);
export const BURTON = { x: -70, half: 2.5, z0: MAP_NORTH + 3, z1: castle.z0 - 2.4 }; // runs up the ridge to the map's north edge, out past the old town edge
export const WESTGATE = { z: castle.z0 - 5, half: 2.6, x0: BURTON.x - BURTON.half, x1: -4.3 }; // east end: Bailgate's west side
export const UNION = { x: (castle.x0 + lawnBox.x1) / 2 - 0.3, half: 1.9, z0: WESTGATE.z + WESTGATE.half, z1: LAWN_PATH_Z + 1 };
export const CASTLE_ROADS = [
  { x0: WESTGATE.x0, x1: WESTGATE.x1, z0: WESTGATE.z - WESTGATE.half, z1: WESTGATE.z + WESTGATE.half },
  { x0: UNION.x - UNION.half, x1: UNION.x + UNION.half, z0: UNION.z0, z1: UNION.z1 },
  { x0: BURTON.x - BURTON.half, x1: BURTON.x + BURTON.half, z0: BURTON.z0, z1: WESTGATE.z - WESTGATE.half },
];
// The Bomber Command Centre's path runs east off Canwick Road's east kerb (the Pelham Bridge place's east edge) to its entrance.
const CANWICK_EAST = footprint(PLACES.find((p) => p.kind === "flyover")!).x1;
export const LANDMARK_PATHS = [
  { x0: MILL_DOOR.x - 1, x1: MILL_DOOR.x + 1, z0: MILL_DOOR.z - 0.6, z1: WESTGATE.z - WESTGATE.half }, // the mill's yard, off Westgate
  { x0: LAWN_DOOR.x - 1, x1: PATH_X - 1, z0: LAWN_PATH_Z - 1, z1: LAWN_PATH_Z + 1 }, // west off the castle footpath to The Lawn's gate
  { x0: CANWICK_EAST, x1: GOLF_DOOR.x + 1, z0: IBCC_DOOR.z - 1, z1: IBCC_DOOR.z + 1 }, // east off Canwick Road to the Bomber Command Centre, and on to the golf course's gate (the golf door is level with it)
];
// Lindum Hill: the steep road up the east side of the hill. Broadgate brings it up from the main road, over the Witham on
// a road bridge and past the Arboretum's gates where Monks Road comes in; from there it climbs north past the Usher Gallery's east end,
// then at the top sweeps in a smooth curve east, clear of the cathedral's south-east corner, and on north along the
// cathedral's east end, with a footway across to the path round the precinct. Tall townhouses line both sides of the
// hill, left out on the west side where the gallery and the path along its front come up to it, and on the east side
// at the top where the road curves away.
const lindum = PLACES.find((p) => p.kind === "hill")!;
const LH = footprint(lindum);
// Clasketgate, east off the High Street just north of the Stonebow (in place of the shop that stood there) up to
// Broadgate, and Monks Road straight on east from the junction to the map's edge, past the Arboretum's gates on its
// north side (EastStreets.tsx). In real Lincoln, Lindum Hill climbs away from the junction straight away; here the foot
// of the hill is a few units north of it.
export const CLASKET = { z: -55.9, half: 2.1, x0: HIGH_ST, x1: LH.x0 };
export const MONKS = { z: CLASKET.z, half: CLASKET.half, x0: LH.x1, x1: EAST };
export const LINDUM_ROW = 3.2; // depth of the house rows
const LINDUM_N = 7;
const lindumLen = (LH.z1 - 0.5 - LH.z0) / LINDUM_N;
const LINDUM_HALF = (LH.x1 - LH.x0) / 2;
const LEG_X = 104; // the road's centre line along the cathedral's east end
const CURVE_Z = -88; // where the straight road ends and the curve begins
const LEG_END = -141;
// Greetwell Road carries on north from the end of the Lindum Hill road to the map's edge, past HMP Lincoln (Greetwell.tsx)
export const GREETWELL = { x0: LEG_X - LINDUM_HALF, x1: LEG_X + LINDUM_HALF, z0: MAP_NORTH, z1: LEG_END };
// The centre line of the road on from the top of the hill, a cubic curve from the end of the straight road (heading north)
// round to the north along the east end, then straight on. It starts well down the hill so the bend is gentle.
const bend = (t: number): [number, number] => {
  const u = 1 - t,
    P: [number, number][] = [[lindum.x, CURVE_Z], [lindum.x, -100], [LEG_X, -102], [LEG_X, -114]];
  return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]];
};
export const LINDUM_PATH: [number, number][] = [...Array.from({ length: 41 }, (_, i) => bend(i / 40)), [LEG_X, -120], [LEG_X, -130], [LEG_X, LEG_END]];
export const LINDUM = {
  road: { ...LH, z0: CURVE_Z }, // the straight part, up to where the curve begins
  half: LINDUM_HALF,
  path: LINDUM_PATH,
  broadgate: { x0: LH.x0, x1: LH.x1, z0: LH.z1, z1: -4.3 }, // down to the main road's pavement
  link: { x0: P.x1, x1: LEG_X - LINDUM_HALF + 0.2, z0: -126, z1: -124 }, // a footway across to the path round the precinct
  // each side listed from the bottom of the hill up; side -1 is the west row, its fronts facing east onto the road
  houses: [-1, 1].flatMap((side) =>
    Array.from({ length: LINDUM_N }, (_, i) => ({
      side,
      i,
      len: lindumLen,
      x: side < 0 ? LH.x0 - LINDUM_ROW / 2 : LH.x1 + LINDUM_ROW / 2,
      z: LH.z1 - 0.5 - lindumLen * (i + 0.5),
    }))
      .filter((h) => h.z - h.len / 2 >= CURVE_Z - 0.5) // the houses stop where the road starts to curve away
      .filter((h) => side > 0 || h.z + h.len / 2 < gallery.z0 - 1.5 || h.z - h.len / 2 > gallery.z1 + 3.2),
  ),
};
// Rectangles round the curved road, so trees keep off it.
const LINDUM_ROADBOXES = LINDUM_PATH.map(([x, z]) => ({ x0: x - LINDUM_HALF, x1: x + LINDUM_HALF, z0: z - LINDUM_HALF, z1: z + LINDUM_HALF }));
// Pelham Bridge, Broadgate's way on south of the main road: flat to a, up a ramp to the deck at b, high over the railway
// to c, down again to d and flat on to the end of the road. h is the deck's height; only the road itself is lifted
// (deckY in terrain.tsx), with a parapet each side keeping walkers on it.
const flyover = footprint(PLACES.find((p) => p.kind === "flyover")!);
export const PELHAM = { x0: flyover.x0, x1: flyover.x1, z0: flyover.z0, a: 4.5, b: 14.5, c: 23, d: 33, z1: flyover.z1, h: 6 };
const PELHAM_PARAPETS = [-1, 1].map((s) => {
  const x = s < 0 ? PELHAM.x0 - 0.2 : PELHAM.x1 + 0.2;
  return { x0: x - 0.25, x1: x + 0.25, z0: PELHAM.a + 1, z1: PELHAM.d - 1 };
});
export const lindumBox = (h: (typeof LINDUM.houses)[number]) => ({
  x0: h.x - LINDUM_ROW / 2,
  x1: h.x + LINDUM_ROW / 2,
  z0: h.z - h.len / 2,
  z1: h.z + h.len / 2,
});
// Going to one of them (or the Christmas market) from Go to: join its path at the nearest of these points and follow it in.
// the foot of Brayford Way, off the tank roundabout's north-west edge (as BRAYFORD_WAY.link, laid out further down)
const BW_X = PLACES.find((p) => p.id === "brayford-way")!.x,
  BW_TANK = PLACES.find((p) => p.kind === "tank")!;
const BW_FOOT: [number, number] = [BW_TANK.x - 8.2 * Math.SQRT1_2, BW_TANK.z - 8.2 * Math.SQRT1_2];
export const APPROACH: Record<string, [number, number][]> = {
  // down Canwick Road to level with its path, then east along it
  ibcc: [[CANWICK_EAST - 1.5, IBCC_DOOR.z], [CANWICK_EAST + 1, IBCC_DOOR.z]],
  // the same path takes the golf course's gate, a little further on
  "canwick-golf": [[CANWICK_EAST - 1.5, GOLF_DOOR.z], [CANWICK_EAST + 1, GOLF_DOOR.z]],
  // and the same to RAF Waddington's gate
  "raf-waddington": [[CANWICK_EAST - 1.5, WADDINGTON_GATE.z], [CANWICK_EAST + 0.6, WADDINGTON_GATE.z]],
  // up Bailgate to the corner of Westgate, then west along it to the wall
  "mint-wall": [[0, WESTGATE.z]],
  // up Bailgate to the top of Castle Square, then east through the gap between Bailgate shops (z -143) to the open ground by the Exchequer Gate's north stub
  "east-gate": [[0, -143], [25, -143]],
  "roman-wall": [[0, -143], [16, -143], [16, -151]],
  "white-hart": [[0, -134.15]],
  "lion-and-snake": [[0, -141.55]],
  // down the south road to level with each (the Wigford churches and the market, on its east side)
  "st-mary-wigford": [[0, 62.5]],
  "central-market": [[0, 90]],
  "st-peter-gowts": [[0, 120]],
  // off the main road, up Broadgate and Lindum Hill, round the bend at the top and on north along Greetwell Road (the Lindum Hill road's way on)
  "hmp-lincoln": [[lindum.x, 0], [lindum.x, CLASKET.z], ...[10, 20, 30, 40].map((i) => LINDUM_PATH[i]), [LEG_X, LEG_END], [LEG_X, -158]],
  // the same way along, then east to the gate on the south side of Lindum Sports Club's ground, well north of the arch
  "lindum-sports": [[0, -156], [42, -156]],
  // along the main road east past the Sincil Dyke, then up the open ground west of the works to its car park, on the river side
  "titanic-works": [[108, 0], [108, -23]],
  // over the east footbridge and up the path to the library's steps, rather than straight at it past Waterside
  "central-library": [[EAST_PATH_X, -34.5]],
  // up the castle footpath, west along the path to The Lawn, up Union Road and along Westgate to the mill
  // off the tank roundabout up Brayford Way to its bridge
  "brayford-way": [BW_FOOT, [BW_X, -10]],
  "ellis-mill": [
    [PATH_X, 0],
    [PATH_X, LAWN_PATH_Z],
    [UNION.x, LAWN_PATH_Z],
    [UNION.x, WESTGATE.z],
    [MILL_DOOR.x, WESTGATE.z],
  ],
  // the same way round to Westgate, then west along it and up Burton Road to the museum
  "lincs-life": [
    [PATH_X, 0],
    [PATH_X, LAWN_PATH_Z],
    [UNION.x, LAWN_PATH_Z],
    [UNION.x, WESTGATE.z],
    [BURTON.x, WESTGATE.z],
    [BURTON.x, MUSEUM_DOOR.z],
    [MUSEUM_DOOR.x, MUSEUM_DOOR.z],
  ],
  // the same way round to Westgate, then east along it to the water tower (from Bailgate, walks join it on Westgate)
  "water-tower": [
    [PATH_X, 0],
    [PATH_X, LAWN_PATH_Z],
    [UNION.x, LAWN_PATH_Z],
    [UNION.x, WESTGATE.z],
    [TOWER_DOOR.x, WESTGATE.z],
  ],
  // up Broadgate to the corner of Monks Road and along it to the gates
  arboretum: [
    [lindum.x, 0],
    [lindum.x, CLASKET.z],
    [ARBORETUM_DOOR.x, CLASKET.z],
  ],
  // up the castle footpath and west along the path south of the castle to the gate
  "the-lawn": [
    [PATH_X, 0],
    [PATH_X, LAWN_PATH_Z],
    [UNION.x, LAWN_PATH_Z], // the foot of Union Road, shared with the way to the mill
    [LAWN_DOOR.x, LAWN_PATH_Z],
  ],
  // off the main road and up Broadgate to the foot of the hill
  "lindum-hill": [
    [lindum.x, 0],
    [lindum.x, CLASKET.z], // the Monks Road corner, shared with the way to the Arboretum
  ],
  // the chalets line the north side of Minster Yard's forecourt: up Steep Hill, across the square and through the gate
  "christmas-market": [
    [0, 0],
    [0, -121],
    ARCH_WEST,
    ARCH_EAST,
    [MARKET_DOOR.x, MARKET_DOOR.z],
  ],
  // the gatehouse's doorway on the square: from the top of Steep Hill, clear of Bailgate's shops and the stalls
  "exchequer-gate": [[0, -121]],
  // the castle: square on to the East Gate, between the cannons, as the footpath comes in
  castle: [[castlePlace.x + castlePlace.d / 2 + 5.2, castlePlace.z]],
  // through the gate, north up the path along the west front and east along the north side to the spur
  "minster-yard": [
    [0, -121],
    ARCH_WEST,
    ARCH_EAST,
    [P.x0 + P.w / 2, gatePlace.z - 1.5],
    [P.x0 + P.w / 2, P.z0 + P.w / 2],
    [YARD_SPUR_X, P.z0 + P.w / 2],
  ],
};
// The same way round the north side and down the cathedral's east end, then on to the statue on the south lawn or
// out to Pottergate Arch in the gap east of the cathedral.
const EAST_RING_NORTH: [number, number] = [P.x1 - P.w / 2, P.z0 + P.w / 2];
APPROACH["tennyson-statue"] = [...APPROACH["minster-yard"], EAST_RING_NORTH, [P.x1 - P.w / 2, P.z1 - P.w / 2], [84, P.z1 - P.w / 2]];
APPROACH["pottergate-arch"] = [...APPROACH["minster-yard"], EAST_RING_NORTH, [P.x1 - P.w / 2, -127.2], [106, -127.2]];
// The path round the cathedral is Minster Yard's, laid in setts (Town.tsx), with a spur north across the lawn to
// the close houses' doors.
export const RING_PATHS = [
  { x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z0 + P.w },
  { x0: P.x0, x1: P.x1, z0: P.z1 - P.w, z1: P.z1 },
  { x0: P.x0, x1: P.x0 + P.w, z0: P.z0 + P.w, z1: P.z1 - P.w },
  { x0: P.x1 - P.w, x1: P.x1, z0: P.z0 + P.w, z1: P.z1 - P.w },
  { x0: YARD_SPUR_X - 1, x1: YARD_SPUR_X + 1, z0: footprint(yardPlace).z1, z1: P.z0 },
];
export const FOOTPATHS = [
  { x0: PATH_X - 1, x1: PATH_X + 1, z0: castlePlace.z + 5, z1: -4.3 },
  ...RING_PATHS,
  ...GREESTONE,
  ...EAST_FOOTPATH,
  ...LANDMARK_PATHS,
];
// The walk along it, from the main road to the castle gate.
// It stops short of the East Gate's south tower and comes round in front of the cannons to walk straight in at the arch.
const GATE_OUT = castlePlace.x + castlePlace.d / 2 + 5.2; // the same spot as the castle's APPROACH
export const FOOTPATH_ROUTE: [number, number][] = [
  [PATH_X, -5],
  [PATH_X, castlePlace.z + 6],
  [GATE_OUT, castlePlace.z + 6],
  [GATE_OUT, castlePlace.z],
];

// The River Witham, flowing east out of Brayford Pool, under High Bridge on the High Street just
// south of the Stonebow, and on across the town to the east edge of the map. bridges are where it can
// be crossed, west to east: the footbridge on the castle footpath, High Bridge, from the timber-framed
// shops on its west side across the street to the parapet on its east side, and the footbridge on the
// path down from the Greestone Stairs. foot marks the footbridges.
const brayford = PLACES.find((p) => p.kind === "water")!;
const highBridge = PLACES.find((p) => p.kind === "bridge")!;
export const RIVER = {
  z: highBridge.z,
  half: 1.5,
  x0: brayford.x + BRAYFORD.water.x1,
  x1: EAST,
  bridges: [
    { x: PATH_X, x0: PATH_X - 1.2, x1: PATH_X + 1.2, foot: true },
    { x: 0, x0: footprint(highBridge).x0, x1: 4.3, foot: false },
    { x: EAST_PATH_X, x0: EAST_PATH_X - 1.2, x1: EAST_PATH_X + 1.2, foot: true },
    // and Broadgate's road bridge, on the way up to Lindum Hill (drawn with it)
    { x: lindum.x, x0: LH.x0, x1: LH.x1, foot: false },
  ],
};
const RIVER_BANKS = [RIVER.x0, ...RIVER.bridges.flatMap((b) => [b.x0, b.x1]), RIVER.x1];
// The open water between the bridges, west to east.
export const RIVER_RUNS = Array.from({ length: RIVER_BANKS.length / 2 }, (_, i) => [RIVER_BANKS[2 * i], RIVER_BANKS[2 * i + 1]] as [number, number]);
const RIVER_BOXES = RIVER_RUNS.map(([x0, x1]) => ({ x0, x1, z0: RIVER.z - RIVER.half - 0.3, z1: RIVER.z + RIVER.half + 0.3 }));
// Which side of the river z is on: -1 north, 1 south, 0 on a bridge.
const riverSide = (z: number) => (z < RIVER.z - RIVER.half - 1 ? -1 : z > RIVER.z + RIVER.half + 1 ? 1 : 0);
// Waypoints for a walk from one side of the river to the other, over whichever bridge is the shorter way round.
export function overRiver([fx, fz]: [number, number], [tx, tz]: [number, number]) {
  const a = riverSide(fz),
    b = riverSide(tz);
  const pts: [number, number][] = [];
  if (a === b) return pts;
  const bridge = RIVER.bridges.reduce((m, br) => (Math.abs(fx - br.x) + Math.abs(tx - br.x) < Math.abs(fx - m.x) + Math.abs(tx - m.x) ? br : m));
  if (a) pts.push([bridge.x, RIVER.z + a * (RIVER.half + 1.5)]);
  if (b) pts.push([bridge.x, RIVER.z + b * (RIVER.half + 1.5)]);
  return pts;
}

// Brayford Wharf: a paved quay along the south bank of the Witham, from the Brayford's east quay to the Post
// by High Bridge, with bars and restaurants facing the water across it. Brayford Wharf East runs south off it,
// down the east side of the pool to the main road, with two more bars along its east side facing west.
// Each bar is [x, z, along, deep, rot], rot turning its front to face the quay or the lane.
const post = footprint(PLACES.find((p) => p.id === "post")!);
export const WHARF = { x0: PATH_X - 2, x1: post.x0 - 0.6, z0: RIVER.z + RIVER.half + 0.3, z1: RIVER.z + RIVER.half + 4.8 };
export const WHARF_EAST = { x0: PATH_X - 2, x1: PATH_X + 2, z0: WHARF.z1, z1: -4.3 };
const BAR_DEEP = 4.5;
const quayRow = { x0: WHARF_EAST.x1, x1: WHARF.x1, n: 3 },
  laneRow = { z0: WHARF.z1 + BAR_DEEP, z1: -8.5, n: 2 };
export const WHARF_BARS = [
  ...Array.from({ length: quayRow.n }, (_, i) => {
    const len = (quayRow.x1 - quayRow.x0) / quayRow.n;
    return { x: quayRow.x0 + len * (i + 0.5), z: WHARF.z1 + BAR_DEEP / 2, len, deep: BAR_DEEP, rot: Math.PI };
  }),
  ...Array.from({ length: laneRow.n }, (_, i) => {
    const len = (laneRow.z1 - laneRow.z0) / laneRow.n;
    return { x: WHARF_EAST.x1 + BAR_DEEP / 2, z: laneRow.z0 + len * (i + 0.5), len, deep: BAR_DEEP, rot: -Math.PI / 2 };
  }),
];
// A bar's footprint in world coordinates.
export const barBox = (b: (typeof WHARF_BARS)[number]) => {
  const [hx, hz] = Math.abs(Math.sin(b.rot)) > 0.5 ? [b.deep / 2, b.len / 2] : [b.len / 2, b.deep / 2];
  return { x0: b.x - hx, x1: b.x + hx, z0: b.z - hz, z1: b.z + hz };
};

// Newport Arch, the Roman north gate, over the top of Bailgate: a wide arch for the road and a little
// one for people on foot on its east side. open is the half-width of the road arch, and postern the
// little arch's span; only the stonework either side of them is solid.
const arch = PLACES.find((p) => p.kind === "arch")!;
export const NEWPORT = { z: arch.z, half: arch.w / 2, d: arch.d, open: 3.2, postern: [4.6, 6] as [number, number] };
const NEWPORT_PIERS = ([[-NEWPORT.half, -NEWPORT.open], [NEWPORT.open, NEWPORT.postern[0]], [NEWPORT.postern[1], NEWPORT.half]] as const).map(([x0, x1]) => ({
  x0: arch.x + x0,
  x1: arch.x + x1,
  z0: NEWPORT.z - NEWPORT.d / 2,
  z1: NEWPORT.z + NEWPORT.d / 2,
}));

// Castle Square: a pedestrianised square at the top of Steep Hill, from the castle gate
// across to the cathedral, with a row of farmers' market stalls along its north side, either side of the way into Bailgate.
const hill = footprint(PLACES.find((p) => p.kind === "street")!);
export const CLOSE = { x0: castle.x1 - 1, x1: gatePlace.x - gatePlace.d / 2, z0: hill.z0 - 12, z1: hill.z0 + 3 };
// The Exchequer Gate across its east side (local x along the gate, so world z): solid but for its big central arch,
// in line with the cathedral's west door, and a footway arch either side, with a short stub of the close wall off
// each end.
export const EXCHEQUER = { x: gatePlace.x, z: gatePlace.z, half: gatePlace.w / 2, d: gatePlace.d, arch: 1.6, foot: [2.9, 4.3], stub: 3.5, t: 0.3 };
const E = EXCHEQUER;
export const EXCHEQUER_BOXES = [
  ...([[-E.half, -E.foot[1]], [-E.foot[0], -E.arch], [E.arch, E.foot[0]], [E.foot[1], E.half]] as const).map(([z0, z1]) => ({ x0: E.x - E.d / 2, x1: E.x + E.d / 2, z0: E.z + z0, z1: E.z + z1 })),
  ...[-1, 1].map((s) => ({ x0: E.x - E.t, x1: E.x + E.t, z0: Math.min(E.z + s * E.half, E.z + s * (E.half + E.stub)), z1: Math.max(E.z + s * E.half, E.z + s * (E.half + E.stub)) })),
];
// Minster Yard beyond it: a paved forecourt out to the path along the cathedral's west front, the lawn north of the
// cathedral in front of the close houses, and a plainer row of houses on the south side, east of the Greestone Stairs,
// looking north onto the path.
export const MINSTER = {
  forecourt: { x0: E.x + E.d / 2, x1: P.x0, z0: E.z - 7, z1: E.z + 7 },
  lawn: { x0: P.x0, x1: P.x1, z0: footprint(yardPlace).z1, z1: P.z0 },
  south: Array.from({ length: 5 }, (_, i) => ({ x: 63.2 + i * 6.4, z: P.z1 + 4.3, w: 6.4, d: 3.6 })),
  // More of the close (MinsterYard.tsx, scenery without cards): three more houses on the north side, west of the row;
  // the Deanery at the row's east end; the Chancery, its brick front facing the cathedral's east end across the road,
  // with a short row of houses north of it; and the Bishop's Old Palace's grounds on the slope below its vineyard
  // terrace, walled, with more vines and a gate onto the Greestone path. (w is always the x extent, d the z extent.)
  closeWest: [39, 44, 49].map((x) => ({ x, z: yardPlace.z, w: 5, d: yardPlace.d })),
  deanery: { x: 93.65, z: -156, w: 10.5, d: 7 },
  chancery: { x: 111.6, z: -120, w: 5.2, d: 11 },
  east: [-139.4, -135.2, -131].map((z) => ({ x: 110.8, z, w: 3.6, d: 4.2 })),
  grounds: { x0: P.x0 + 1.5, x1: gallery.x0 - 3.5, z0: -95.5, z1: -83 },
};
export const yardBox = (h: { x: number; z: number; w: number; d: number }) => ({ x0: h.x - h.w / 2, x1: h.x + h.w / 2, z0: h.z - h.d / 2, z1: h.z + h.d / 2 });
// A few trees on the lawn, clear of the walk from the path to the spur.
export const YARD_TREES: [number, number, number][] = [
  [40, -149.4, 1],
  [47, -150, 0.9],
  [80, -147.2, 1.05],
  [87, -146.6, 0.95],
  [93, -148.4, 1],
];
// Walks across the line of the gate and its wall stubs go through the big arch, square on. On the square side, setting
// off from (or heading to) north of the market stalls' front, step south of them first so as not to cut through them.
const STALLS_FRONT = hill.z0 - 6;
// On the yard side, from the lawn or the path north of the cathedral, come down the path along the west front and
// into the forecourt south of the Christmas chalets along its north edge.
const WEST_PATH: [number, number] = [P.x0 + P.w / 2, E.z - 2.5];
const yardSteps = ([x, z]: [number, number]): [number, number][] =>
  z > WEST_PATH[1] - 0.5 ? [] : x > P.x0 + P.w ? [[WEST_PATH[0], P.z0 + P.w / 2], WEST_PATH] : [[WEST_PATH[0], z], WEST_PATH];
// Between the forecourt (or the west door) and the lawn north of the cathedral, the same way round its corner.
const inForecourt = ([x, z]: [number, number]) => x > E.x && x < P.x0 + P.w && z > WEST_PATH[1] - 0.5;
const northOfCathedral = ([x, z]: [number, number]) => x > E.x && z < cathedral.z0 - 0.5;
function throughGate(route: [number, number][]) {
  const out: [number, number][] = [route[0]];
  for (const b of route.slice(1)) {
    const a = out.at(-1)!;
    if ((a[0] - E.x) * (b[0] - E.x) < 0 && Math.max(Math.abs(a[0] - E.x), Math.abs(b[0] - E.x)) > E.d / 2 + 1.5) {
      const z = a[1] + ((E.x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
      if (Math.abs(z - E.z) < E.half + E.stub + 0.5) {
        const [west, east] = a[0] < E.x ? [a, b] : [b, a];
        const step: [number, number][] = west[1] < STALLS_FRONT - 0.5 ? [[west[0], STALLS_FRONT]] : [];
        const yard = yardSteps(east);
        out.push(...(a === west ? [...step, ARCH_WEST, ARCH_EAST, ...yard.slice().reverse()] : [...yard, ARCH_EAST, ARCH_WEST, ...step]));
      }
    } else if (inForecourt(a) && northOfCathedral(b)) out.push(...yardSteps(b).reverse());
    else if (northOfCathedral(a) && inForecourt(b)) out.push(...yardSteps(a));
    out.push(b);
  }
  return out;
}
// Bailgate, pedestrianised too, running north from the square between the castle and the cathedral.
// West Parade: west off the High Street at the foot of Steep Hill, in place of the top shop on that side, and on out
// to the map's west edge, crossing the castle footpath on the way (CastleStreets.tsx). In real Lincoln it begins a
// little further from the High Street, where Beaumont Fee comes up to meet it.
// It runs out west past Brayford Way (which now joins it as a side turning) to the east edge of West Common, where real
// West Parade carries on as Carholme Road.
const commonEdge = PLACES.find((p) => p.id === "west-common")!;
const WP_WEST = commonEdge.x + commonEdge.w / 2 + 3;
const WP_SHOP = 11.6 / 3; // the length of each of the three shops it replaced one of
export const WEST_PARADE = { z: -76 + WP_SHOP / 2, half: WP_SHOP / 2, x0: WP_WEST, x1: -HIGH_ST };
export const BAILGATE = { x0: -4.3, x1: 4.3, z0: NORTH + 3, z1: CLOSE.z0 + 0.5 };
export const STALL = { w: 4, d: 2.4 };

// Cornhill: Lincoln's old market place, south of High Bridge on the east side of the High Street, between the
// river and the railway. The Corn Exchange stands along its north side, its front facing south onto the square.
// The square runs from the shops at its west end across to the footpath down from the Greestone Stairs; a way in
// runs south to the main road between WellSway and the plot opposite the station, and Sincil Street east to the
// bus station's kerb.
const exchange = footprint(PLACES.find((p) => p.kind === "exchange")!);
const busKerb = footprint(PLACES.find((p) => p.kind === "busstation")!).x0 - 1.5; // the west end of the kerb under the canopy
export const CORNHILL = [
  { x0: 19.8, x1: 46, z0: exchange.z0 + 0.3, z1: -15.8 },
  { x0: 19.8, x1: 30.4, z0: -15.8, z1: -4.3 },
  { x0: 46, x1: busKerb, z0: exchange.z1 + 0.4, z1: -15.8 },
];
export const inCornhill = (x: number, z: number) => CORNHILL.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
// The way in off the main road, for walks to the Corn Exchange from outside the square.
export const CORNHILL_WAY = (CORNHILL[1].x0 + CORNHILL[1].x1) / 2;

export const STALLS = [
  // (the east pair a little in from the Exchequer Gate, to leave its doorway and the way through its arch clear)
  // (the west pair clear of the door of the To Let plot on the corner of Bailgate)
  ...[-20.5, -15.5, 8, 13.5].map((x) => ({ x, z: CLOSE.z0 + 2.5 })),
  // and two more on Cornhill, west of the Corn Exchange
  ...[22.2, 26.6].map((x) => ({ x, z: exchange.z0 + 3.4 })),
];

// Plain shopfronts lining the High Street either side of the Stonebow, and both sides of Bailgate up to
// Newport Arch, so the old streets read as streets. Each run is [side, front, z0, z1, shops]: front is how
// far its frontage stands from the centre line, and the run is split into shops of equal length.
// A run can also have its own centre line, cx, for the row along the west side of Cornhill.
export const SHOPFRONT = { deep: 5, bailgate: 4 };
const BAILGATE_LOT = footprint(PLACES.find((p) => p.id === "tolet-bailgate")!);
const SHOP_RUNS: [number, number, number, number, number, number?][] = [
  ...[-1, 1].flatMap((side) => [
    // from the side streets by the river up to the Stonebow
    [side, HIGH_ST, -50.2, -36.6, 3],
    // north of the Stonebow, either side of the to-let plots, on up to the foot of Steep Hill
    [side, HIGH_ST, -58, -53.8, side < 0 ? 1 : 0], // none on the east side, where Clasketgate comes in (kept, empty, so the other shops keep their colours)
    side < 0 ? [side, HIGH_ST, WEST_PARADE.z + WEST_PARADE.half, -64.4, 2] : [side, HIGH_ST, -76, -64.4, 3], // West Parade takes the top plot on the west side
  ] as [number, number, number, number, number][]),
  [-1, BAILGATE.x1, WESTGATE.z + WESTGATE.half, CLOSE.z0, 4], // the west side stops at the corner of Westgate
  [1, BAILGATE.x1, NEWPORT.z + NEWPORT.d / 2 + 0.6, BAILGATE_LOT.z0, 2], // the east side, north of its To Let plot
  [-1, 5, CORNHILL[0].z0, CORNHILL[0].z1, 3, CORNHILL[0].x0 + 5], // backing onto the Town Hall, fronts onto the square
  [1, BAILGATE.x1, BAILGATE_LOT.z1, CLOSE.z0, 2], // and south of it (last, so the runs before keep their colours)
];
const ALL_SHOPFRONTS = SHOP_RUNS.flatMap(([side, front, z0, z1, n, cx = 0], r) => {
  const len = (z1 - z0) / n,
    deep = front === HIGH_ST ? SHOPFRONT.deep : SHOPFRONT.bailgate;
  return Array.from({ length: n }, (_, i) => ({ side, x: cx + side * (front + deep / 2), z: z0 + len * (i + 0.5), len, deep, k: r * 2 + i, i, bailgate: front === BAILGATE.x1 }));
});
// The way in to Waterside off the High Street, as in real Lincoln: the middle of the three shops on the east side
// between the river and the Stonebow makes way for a paved passage through to the centre's west entrance.
const watersidePlace = footprint(PLACES.find((p) => p.id === "waterside")!);
const WAY_Z = -50.2 + ((-36.6 + 50.2) / 3) * 1.5;
export const WATERSIDE_WAY = { x0: HIGH_ST, x1: watersidePlace.x0, z0: WAY_Z - 1.7, z1: WAY_Z + 1.7 };
// The White Hart Hotel and the Lion and Snake each take two of Bailgate's shops (the east side's two by Castle Square, the west side's two by Westgate).
const PUB_SITES = ["white-hart", "lion-and-snake"].map((id) => PLACES.find((p) => p.id === id)!);
const inPubSite = (s: { x: number; z: number }) => PUB_SITES.some((p) => Math.abs(s.x - p.x) < 1 && Math.abs(s.z - p.z) < p.w / 2);
export const SHOPFRONTS = ALL_SHOPFRONTS.filter((s) => !(s.side === 1 && !s.bailgate && Math.abs(s.z - WAY_Z) < 0.1) && !(s.bailgate && inPubSite(s)));

// The buildings along Castle Square's north side, either side of Bailgate (west of it two shops and the To Let plot on
// the corner, keeping clear the footpath north to Westgate; east of it the big timber-framed house on the corner and a
// little shop up to the Exchequer Gate), and the two houses on Minster Yard's north side just past the gate. All face
// south, onto the square or the yard: each runs x0 to x1 along the row, d deep back from its front at z = front.
const SQ_FRONT = CLOSE.z0 - 0.3,
  YARD_FRONT = -136;
export const SQUARE_FRONTS = [
  { id: "sq-west-1", x0: -22.4, x1: -18.1, front: SQ_FRONT, d: 5 },
  { id: "sq-west-2", x0: -17.9, x1: -13.8, front: SQ_FRONT, d: 5 },
  { id: "timber-house", x0: 8.7, x1: 15.9, front: SQ_FRONT, d: 5.4 },
  { id: "sq-east", x0: 16.1, x1: 19.4, front: SQ_FRONT, d: 5 },
  { id: "yard-stone", x0: 24.8, x1: 29, front: YARD_FRONT, d: 4.5 },
  { id: "yard-white", x0: 29.2, x1: 32.6, front: YARD_FRONT, d: 4 },
];
export const frontBox = (f: (typeof SQUARE_FRONTS)[number]) => ({ x0: f.x0, x1: f.x1, z0: f.front - f.d, z1: f.front });

// Danesgate: a cobbled lane climbing the hill just east of Steep Hill, as in real Lincoln, from Clasketgate up to the
// south-east corner of Castle Square. Its west side is a row of shops with a To Let plot at the foot, where the lane
// levels out, and an alley through to Steep Hill (as Christ's Hospital Terrace does) opposite the gap in Steep Hill's
// houses; its east side has shops up the hill and older houses lower down, with an alley between them. Each plot is
// like a Bailgate shop: side -1 (west) or 1 (east), centred at x, z, len along the lane and deep across it, its front
// onto the lane.
export const DANESGATE = { x: 17, half: 2.1, z0: CLOSE.z1, z1: CLASKET.z - CLASKET.half };
const DANES_LOT = footprint(PLACES.find((p) => p.id === "tolet-danesgate")!);
const DANES_DEEP = 4,
  DANES_ALLEY = 2.6;
// each run of plots: [side, z0, z1, plots]
const DANES_RUNS: [-1 | 1, number, number, number][] = [
  [-1, -113.5, -103.5 - DANES_ALLEY / 2, 2],
  [-1, -103.5 + DANES_ALLEY / 2, DANES_LOT.z0, 5],
  // (the east side starts a little down from the top, so walks turning round its top end clear the Exchequer Gate)
  [1, -110, -86, 6],
  [1, -86 + DANES_ALLEY, -63, 5],
];
export const DANES_FRONTS = DANES_RUNS.flatMap(([side, z0, z1, n]) =>
  Array.from({ length: n }, (_, i) => {
    const len = (z1 - z0) / n;
    return { side, x: DANESGATE.x + side * (DANESGATE.half + DANES_DEEP / 2), z: z0 + len * (i + 0.5), len, deep: DANES_DEEP };
  }),
);
const danesBox = (h: (typeof DANES_FRONTS)[number]) => ({ x0: h.x - h.deep / 2, x1: h.x + h.deep / 2, z0: h.z - h.len / 2, z1: h.z + h.len / 2 });
// For planning walks, each side as one block to go round, turning on the middle of the lane, Steep Hill or Clasketgate
// (the alleys are there to wander through, but a walk somewhere goes round by the ends): on the west, Steep Hill's
// houses and Danesgate's west side together, from the top of the hill down to the High Street's shops; on the east,
// the whole side, down to Clasketgate's kerb, where the terraces along Clasketgate carry on from it.
const DANES_ROWS = [
  // (with the Magna Carta at its top, its foot clear of the High Street plot's sign)
  { x0: 2.6, x1: DANESGATE.x - DANESGATE.half, z0: footprint(PLACES.find((p) => p.id === "magna-carta")!).z0, z1: -65.2 },
  { x0: DANESGATE.x + DANESGATE.half, x1: DANESGATE.x + DANESGATE.half + DANES_DEEP, z0: -110, z1: DANESGATE.z1 },
];
export const DANES_ROAD = { x0: DANESGATE.x - DANESGATE.half, x1: DANESGATE.x + DANESGATE.half, z0: DANESGATE.z0, z1: DANESGATE.z1 };

// Michaelgate: the cobbled lane off the west side of Steep Hill, from the gap in its houses halfway up (opposite the
// alley through to Danesgate) a short way west, then down the hill to West Parade at the foot. (The real Michaelgate
// drops south-west off Steep Hill on a slant; here it turns square, as the map's lanes do.) Shops and houses line both
// sides, laid out like Danesgate's, and the To Let plot (tolet-michaelgate) is at the foot of the west side, where the
// lane levels out. It stands in place of a run of West Parade's terraces.
const MG_LOT = footprint(PLACES.find((p) => p.id === "tolet-michaelgate")!);
const MG_DEEP = 4,
  MG_ALLEY = 2.6;
export const MICHAELGATE = { x: PATH_X + 4.5 + MG_DEEP + 2.1, half: 2.1, z0: -105.8, z1: WEST_PARADE.z - WEST_PARADE.half };
// the way in off Steep Hill, through the gap in its west row (houses at STREET_GAP)
export const MICHAEL_STUB = { x0: MICHAELGATE.x + MICHAELGATE.half, x1: -4.3, z0: MICHAELGATE.z0, z1: MICHAELGATE.z0 + 2 * MICHAELGATE.half };
// each run of plots: [side, z0, z1, plots]
const MG_RUNS: [-1 | 1, number, number, number][] = [
  [-1, MICHAELGATE.z0 - 2.2, -94.6, 3],
  [-1, -94.6 + MG_ALLEY, MG_LOT.z0, 3],
  [1, MICHAEL_STUB.z1, -89.6, 3],
  [1, -89.6 + MG_ALLEY, MICHAELGATE.z1, 3],
];
export const MICHAEL_FRONTS = MG_RUNS.flatMap(([side, z0, z1, n]) =>
  Array.from({ length: n }, (_, i) => {
    const len = (z1 - z0) / n;
    return { side, x: MICHAELGATE.x + side * (MICHAELGATE.half + MG_DEEP / 2), z: z0 + len * (i + 0.5), len, deep: MG_DEEP };
  }),
);
export const MICHAEL_ROADS = [
  { x0: MICHAELGATE.x - MICHAELGATE.half, x1: MICHAELGATE.x + MICHAELGATE.half, z0: MICHAELGATE.z0, z1: MICHAELGATE.z1 },
  MICHAEL_STUB,
];
// For planning walks, each side as one block to go round, turning on the middle of the lane, Steep Hill or West
// Parade: on the west, the whole side with its plot; on the east, its side and Steep Hill's west houses below the gap.
const MICHAEL_ROWS = [
  { x0: MICHAELGATE.x - MICHAELGATE.half - MG_DEEP, x1: MICHAELGATE.x - MICHAELGATE.half, z0: MICHAELGATE.z0 - 2.2, z1: MICHAELGATE.z1 },
  { x0: MICHAELGATE.x + MICHAELGATE.half, x1: -4.3, z0: MICHAEL_STUB.z1, z1: MICHAELGATE.z1 },
];
// and the run of West Parade's houses opposite its foot, with the High Street's shops beside them, so walks coming down the lane go along West Parade to get
// round them (worked out when first needed: the terraces are laid out further down)
let MG_OPPOSITE: { x0: number; x1: number; z0: number; z1: number } | null = null;
const michaelRows = () => {
  if (!MG_OPPOSITE) {
    const run = WEST_PARADE_TERRACES.filter((t) => t.z > WEST_PARADE.z && t.x > PATH_X).map(terraceBox);
    MG_OPPOSITE = {
      x0: Math.min(...run.map((b) => b.x0)),
      x1: -DANESGATE.half, // on past the High Street's shops beside them, so the way round turns on the middle of the street
      z0: Math.min(...run.map((b) => b.z0)),
      z1: Math.max(...run.map((b) => b.z1)),
    };
  }
  return [...MICHAEL_ROWS, MG_OPPOSITE];
};
const nearMichael = (x: number, z: number, pad: number) =>
  [...MICHAEL_ROADS, ...MICHAEL_FRONTS.map(danesBox), MG_LOT].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);

// The West End, on the slope below The Lawn and west of the castle (WestEnd.tsx). Drury Lane drops from the path in to
// The Lawn's gate, by the castle's south-west corner, down to West Parade: cobbled, with old houses and a couple of
// shops either side, laid out like Michaelgate's. Carline Road runs west off it across the hillside to the edge of the
// map, Victorian terraces both sides (WEST_END_TERRACES, laid out further down with the other terraces), and the To Let
// plot (tolet-carline-road) at its east end, on the corner of Drury Lane. (The real Drury Lane bends down to Spring Hill
// and the real Carline Road runs on further west, past Yarborough Road; here both run square, as the map's streets do.)
const DL_DEEP = 4,
  DL_ALLEY = 2.6;
export const DRURY = { x: -50, half: 2.1, z0: LAWN_PATH_Z + 1, z1: WEST_PARADE.z - WEST_PARADE.half };
export const CARLINE = { z: -93, half: 2.1, x0: -OLD_WEST, x1: DRURY.x - DRURY.half };
const CL_LOT = footprint(PLACES.find((p) => p.id === "tolet-carline-road")!);
// each run of plots: [side, z0, z1, plots], from the top of the lane down; the west side is broken by Carline Road
const DL_RUNS: [-1 | 1, number, number, number][] = [
  [-1, DRURY.z0 + 0.3, CARLINE.z - CARLINE.half, 3],
  [-1, CARLINE.z + CARLINE.half, DRURY.z1, 4],
  [1, DRURY.z0 + 0.3, CARLINE.z - DL_ALLEY / 2, 3],
  [1, CARLINE.z + DL_ALLEY / 2, DRURY.z1, 4],
];
export const DRURY_FRONTS = DL_RUNS.flatMap(([side, z0, z1, n]) =>
  Array.from({ length: n }, (_, i) => {
    const len = (z1 - z0) / n;
    return { side, x: DRURY.x + side * (DRURY.half + DL_DEEP / 2), z: z0 + len * (i + 0.5), len, deep: DL_DEEP };
  }),
);
export const WEST_END_ROADS = [
  { x0: DRURY.x - DRURY.half, x1: DRURY.x + DRURY.half, z0: DRURY.z0, z1: DRURY.z1 },
  { x0: CARLINE.x0, x1: CARLINE.x1, z0: CARLINE.z - CARLINE.half, z1: CARLINE.z + CARLINE.half },
];
// For planning walks: each run of Drury Lane's fronts as one block, and each run of terraces along Carline Road and
// West Parade's north side (the alleys are there to wander through; a walk somewhere goes round by the ends), turning
// on the middle of the road. Worked out when first needed, as the terraces are laid out further down.
let WEST_ROWS: { x0: number; x1: number; z0: number; z1: number }[] | null = null;
function westRows() {
  if (WEST_ROWS) return WEST_ROWS;
  const rows: { x0: number; x1: number; z0: number; z1: number }[] = [];
  const houses = [...WEST_END_TERRACES, ...WEST_PARADE_TERRACES.filter((t) => t.z < WEST_PARADE.z && t.x < PATH_X)].map(terraceBox);
  for (const b of [...houses, CL_LOT].sort((p, q) => p.z0 - q.z0 || p.x0 - q.x0)) {
    const last = rows.at(-1);
    if (last && Math.abs(last.z0 - b.z0) < 0.1 && b.x0 - last.x1 < 3) last.x1 = Math.max(last.x1, b.x1);
    else rows.push({ ...b });
  }
  for (const [side, z0, z1] of DL_RUNS) {
    const x = DRURY.x + side * (DRURY.half + DL_DEEP / 2);
    rows.push({ x0: x - DL_DEEP / 2, x1: x + DL_DEEP / 2, z0, z1 });
  }
  return (WEST_ROWS = rows);
}
const nearWestEnd = (x: number, z: number, pad: number) =>
  [...WEST_END_ROADS, ...DRURY_FRONTS.map(danesBox), ...WEST_END_TERRACES.map(terraceBox), CL_LOT].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);

// The Stonebow: the old city gate with the Guildhall above it, spanning the pedestrianised
// High Street just north of the Post and the Town Hall, partway up to Steep Hill. As on the real
// south front, a low segmental arch over the street is flanked by two narrow walkway arches either
// side. Each arch is [centre x, span, height its head springs, rise of a segmental head]; only the
// piers between them are solid.
const gate = PLACES.find((p) => p.kind === "gate")!;
export const STONEBOW = {
  z: gate.z,
  half: gate.w / 2,
  d: gate.d,
  arches: [[0, 5.2, 2.6, 1], ...[-1, 1].flatMap((s) => [[s * 4.4, 1.4, 2.1], [s * 6.2, 1.4, 2.1]])] as [number, number, number, number?][],
};
const stonebowEdges = [-STONEBOW.half, ...STONEBOW.arches.map(([x, span]) => [x - span / 2, x + span / 2]).sort((a, b) => a[0] - b[0]).flat(), STONEBOW.half];
const STONEBOW_PIERS = Array.from({ length: stonebowEdges.length / 2 }, (_, i) => ({
  x0: gate.x + stonebowEdges[2 * i],
  x1: gate.x + stonebowEdges[2 * i + 1],
  z0: STONEBOW.z - STONEBOW.d / 2,
  z1: STONEBOW.z + STONEBOW.d / 2,
}));

// The paved side streets off the High Street just north of High Bridge, along the north bank of the Witham:
// west to the Brayford's east quay, and east in front of Waterside as far as the footbridge over to Cornhill.
// The Stonebow stands a little further up the High Street, beyond Waterside, as in real Lincoln.
const sideZ = { z0: -36.2, z1: RIVER.z - RIVER.half - 1.2 };
export const STONEBOW_STREETS = [
  { x0: brayford.x + BRAYFORD.water.x1 + 0.4, x1: -HIGH_ST, ...sideZ },
  { x0: HIGH_ST, x1: EAST_PATH_X + 1, ...sideZ },
  WATERSIDE_WAY,
];

// The railway: two tracks running east to west across the town, south of the Workshop and HQ,
// fenced off on both sides. It crosses the main road at a level crossing, as the real line crosses
// Lincoln's High Street. gap is each track's offset from the centre line, fence the fences' offset,
// and crossing the half-width of the gap left in the fences for the road and its pavements.
export const RAIL = { z: 18.5, gap: 1.6, fence: 3.6, crossing: 4.6 };
// Set every frame by the railway while the barriers are down.
// wharf is the same for the crossing on Brayford Wharf East.
export const CROSSING = { closed: false, wharf: false, tritton: false };
// Tritton Road and Tritton Retail Park, out west: the road runs south off the tank roundabout, over the railway on a
// level crossing of its own, to the retail park on the west side of the Witham. The park is a car park with an L of
// big shop units round its south and east sides (their fronts facing it), a to-let unit at the south end of the east
// row and a coffee drive-through by the way in. The east row leaves a walkway through from the Witham footbridge. Each unit is
// [x0, x1, z0, z1] with face "n" or "w" for the side its front is on; bays are the parked cars, in world coordinates.
const TRITTON_X = PLACES.find((p) => p.kind === "tank")!.x;
const TRITTON_PARK = { x0: -79, x1: -50, z0: 30, z1: 60 };
const BAY_XS = Array.from({ length: 9 }, (_, i) => -76.65 + i * 2.7);
const BAY_ROWS = [
  { z: 33, face: 1 },
  { z: 49, face: -1 },
  { z: 54, face: 1 },
];
const bayRand = seeded(91);
export const TRITTON = {
  x: TRITTON_X,
  road: { half: 3, pave: 4.3, z0: 4.3, z1: SOUTH }, // on south over the Witham on a road bridge, to the edge of the map
  bridge: { z: 100, half: 2.6 }, // where it crosses the Witham's westward stretch
  park: TRITTON_PARK,
  units: [
    { name: "DIY", x0: -79, x1: -66, z0: 63, z1: 73, face: "n", color: 0xe8732a },
    { name: "Furniture", x0: -66, x1: -56, z0: 63, z1: 73, face: "n", color: 0x2b59c3 },
    { name: "Electricals", x0: -56, x1: -47, z0: 63, z1: 73, face: "n", color: 0xd1242f },
    { name: "Sports", x0: -47, x1: -38.5, z0: 63, z1: 73, face: "n", color: 0x2f8f5b },
    { name: "Pets", x0: -48, x1: -38.5, z0: 28, z1: 39.5, face: "w", color: 0x1fb5a8 },

  ],
  pod: { name: "Coffee", x0: -71, x1: -65, z0: 20, z1: 25, color: 0x7a4a2e },
  // round the back of the south row: a lorry unloading at the DIY unit's loading bay
  lorry: { x0: -78.5, x1: -65.5, z0: 75.8, z1: 78.2 },
  // a planted island with a tree at the east end of the double row of bays, trolley shelters on it and on the
  // pavement in front of the DIY unit, and a bus stop on Tritton Road by the way in
  island: { x0: -53.6, x1: -52.6, z0: 46.5, z1: 56.5 },
  shelters: [
    { x: -53.1, z: 53.5, rot: Math.PI / 2 },
    { x: -73, z: 61.9, rot: 0 },
  ],
  busStop: { x: -89.6, z: 34, rot: Math.PI / 2 },
  // the to-let unit is an empty shell with its own frontage, solid like the rest (in its own coordinates)
  shell: { x0: -5.7, x1: 5.7, z0: -4.75, z1: 3.4 },
  bays: BAY_ROWS.flatMap((r) => BAY_XS.map((x) => ({ x, z: r.z, face: r.face }))),
  cars: [] as { x: number; z: number; face: number; k: number }[],
};
TRITTON.cars = TRITTON.bays.filter(() => bayRand() < 0.6).map((b, k) => ({ ...b, k }));
export const TRITTON_CAR = { w: 1.5, len: 3.3 };
export const TRITTON_SHELTER = { w: 2.6, d: 1.1 };
const TRITTON_BOXES = [
  ...TRITTON.units.map((u) => ({ x0: u.x0, x1: u.x1, z0: u.z0, z1: u.z1 })),
  { x0: TRITTON.pod.x0, x1: TRITTON.pod.x1, z0: TRITTON.pod.z0, z1: TRITTON.pod.z1 },
  TRITTON.lorry,
  ...[...TRITTON.shelters, TRITTON.busStop].map((sh) => {
    const side = Math.abs(Math.sin(sh.rot)) > 0.5;
    const [hx, hz] = side ? [TRITTON_SHELTER.d / 2, TRITTON_SHELTER.w / 2] : [TRITTON_SHELTER.w / 2, TRITTON_SHELTER.d / 2];
    return { x0: sh.x - hx, x1: sh.x + hx, z0: sh.z - hz, z1: sh.z + hz };
  }),
  ...TRITTON.cars.map((c) => ({ x0: c.x - TRITTON_CAR.w / 2, x1: c.x + TRITTON_CAR.w / 2, z0: c.z - TRITTON_CAR.len / 2, z1: c.z + TRITTON_CAR.len / 2 })),
];
const TRITTON_PAVED = [
  { x0: TRITTON_X - TRITTON.road.pave, x1: TRITTON_X + TRITTON.road.pave, z0: TRITTON.road.z0, z1: TRITTON.road.z1 },
  { x0: TRITTON_PARK.x0, x1: -38.5, z0: 20, z1: 73 },
  { x0: -79, x1: -64, z0: 73, z1: 80 }, // the loading yard
];
const nearTritton = (x: number, z: number, pad: number) => TRITTON_PAVED.some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
// (and the airfield's runway while the jet is using it: walkers wait at its edge, and one caught on it can walk off)
export const atBarrier = (x: number, z: number) =>
  (AIRFIELD_STATE.runway && onRunway(x, z, 0)) ||
  (WAD_STATE.closed && wadAirside(x, z)) ||
  (Math.abs(z - RAIL.z) < RAIL.fence + 0.4 &&
    ((CROSSING.closed && Math.abs(x) < RAIL.crossing) || (CROSSING.wharf && Math.abs(x - WHARF_CROSSING.x) < WHARF_CROSSING.half) || (CROSSING.tritton && Math.abs(x - TRITTON_X) < RAIL.crossing)));
// Lincoln Central, just east of the crossing as in real Lincoln: the station building on the main road,
// a platform along each track and a covered footbridge between them at the east end. edge is the
// platform edges' offset from the line's centre, and the fences are left out alongside the platforms.
const stationPlace = PLACES.find((p) => p.kind === "station")!;
const PLATFORM = { edge: RAIL.gap + 1.3, depth: 2.6 };
export const STATION = {
  x: stationPlace.x,
  x0: stationPlace.x - 10,
  x1: stationPlace.x + 10,
  platforms: [-1, 1].map((s) => {
    const a = RAIL.z + s * PLATFORM.edge,
      b = a + s * PLATFORM.depth;
    return { side: s, z0: Math.min(a, b), z1: Math.max(a, b), edge: a };
  }),
  bridge: { x0: stationPlace.x + 8, x1: stationPlace.x + 10 }, // the stair towers stand on the platforms' east ends
};
// Lincoln Central Bus Station, across the main road from the railway station: the concourse along the back,
// a kerb under its canopy where the buses pull in, the lane past the bays, and a way in off the main road at
// the west end and out at the east end, with a grassy island between them. Buses go round one way, west to east,
// so their doors on the left open onto the kerb. bay is the lane's centre line, and stops where each bus waits.
const busPlace = PLACES.find((p) => p.kind === "busstation")!;
const concourse = footprint(busPlace);
const BUS_X0 = concourse.x0 - 1.5,
  BUS_X1 = concourse.x1 + 1.5;
export const BUS_STATION = {
  entry: concourse.x0 + 1,
  exit: concourse.x1 - 1,
  bay: concourse.z1 + 6.5,
  stops: [concourse.x0 + 6, concourse.x0 + 16],
  kerb: { x0: BUS_X0, x1: BUS_X1, z0: concourse.z1, z1: concourse.z1 + 4 },
  tarmac: [
    { x0: BUS_X0, x1: BUS_X1, z0: concourse.z1 + 4, z1: concourse.z1 + 9 },
    { x0: concourse.x0 - 3, x1: concourse.x0 + 4.5, z0: concourse.z1 + 9, z1: -3 },
    { x0: concourse.x1 - 4.5, x1: concourse.x1 + 3, z0: concourse.z1 + 9, z1: -3 },
  ],
};
const pool = { x1: brayford.x + BRAYFORD.water.x1, z1: brayford.z + BRAYFORD.water.z1 };
const ROAD_EDGE = 4.3; // the main road's pavements
// St Marks: a paved street of shops off the High Street just south of the level crossing, running back from the
// pavement to Brayford Wharf East, with the old station building on the corner and two to-let units on its south side.
const stMarks = footprint(PLACES.find((p) => p.id === "st-marks")!);
const stMarksLot = footprint(PLACES.find((p) => p.id === "st-marks-1")!);
export const ST_MARKS = {
  street: { x0: WHARF_EAST.x0, x1: -ROAD_EDGE, z0: stMarks.z1, z1: stMarksLot.z0 },
  // the shops along the street: two in a row west of the old station building facing south onto it, and one
  // on the south side west of the two to-let units, facing north. Each is [x, z, along, deep, rot] like a bar.
  units: [
    ...[0, 1].map((i) => ({ x: WHARF_EAST.x1 + 2.5 + i * 5, z: (stMarks.z0 + stMarks.z1) / 2, len: 5, deep: stMarks.z1 - stMarks.z0, rot: 0 })),
    { x: WHARF_EAST.x1 + 2.5, z: (stMarksLot.z0 + stMarksLot.z1) / 2, len: 5, deep: stMarksLot.z1 - stMarksLot.z0, rot: Math.PI },
  ],
};
// Fred Doughty's newspaper stand on the south side of the St Marks street, near the High Street end, with Fred
// pacing the paving in front of it (npcs.ts). The stand is solid.
export const NEWS_STAND = { x: ST_MARKS.street.x1 - 8, z: ST_MARKS.street.z1 - 1.4, w: 2.6, d: 1.2 };
// The Witham coming up from the south into the Brayford's south-east corner, between the University on its
// west bank and Brayford Wharf East on its east bank, as in real Lincoln. It passes under the main road on a road
// bridge and under the railway on a rail bridge, runs on south past the back of St Marks, then turns west at
// bend and leaves the map towards Boultham. foot is the footbridge from the end of the St Marks street over to
// the open ground on its west bank. uni is the University Bridge, the concrete footbridge from Brayford Wharf East
// over to the campus, level with the middle of the University building, and uniHalf half its width.
const university = PLACES.find((p) => p.kind === "campus")!;
export const WITHAM = { x: pool.x1 + 1, half: RIVER.half, z0: pool.z1, bend: 100, foot: (ST_MARKS.street.z0 + ST_MARKS.street.z1) / 2, footHalf: 1.2, uni: university.z, uniHalf: 1.4 };
// Brayford Wharf East carried on south of the main road, over the railway on its own level crossing for people on
// foot, down the river bank to the end of the St Marks street.
export const WHARF_EAST_SOUTH = { x0: WHARF_EAST.x0, x1: WHARF_EAST.x1, z0: ROAD_EDGE, z1: ST_MARKS.street.z1 };
export const WHARF_CROSSING = { x: (WHARF_EAST.x0 + WHARF_EAST.x1) / 2, half: (WHARF_EAST.x1 - WHARF_EAST.x0) / 2 };
// The path along the Witham's west bank between the University and the water, from the Brayford's south quay to the main road.
const W0 = WITHAM.x - WITHAM.half;
export const WEST_BANK = { x0: W0 - 2.9, x1: W0 - 0.5, z0: brayford.z + brayford.d / 2, z1: -ROAD_EDGE };
// The open water, north to south and then the stretch running off west: out of the pool to the road bridge,
// either side of the University Bridge, on to the rail bridge, on south past St Marks either side of the footbridge
// to the bend, and away west.
const footZ = [WITHAM.foot - WITHAM.footHalf, WITHAM.foot + WITHAM.footHalf];
export const WITHAM_RUNS = [
  [WITHAM.z0, WITHAM.uni - WITHAM.uniHalf],
  [WITHAM.uni + WITHAM.uniHalf, -ROAD_EDGE],
  [ROAD_EDGE, RAIL.z - RAIL.fence],
  [RAIL.z + RAIL.fence, footZ[0]],
  [footZ[1], WITHAM.bend - WITHAM.half],
]
  .map(([z0, z1]) => ({ x0: W0, x1: WITHAM.x + WITHAM.half, z0, z1 }))
  .concat({ x0: -BOUND - 4, x1: WITHAM.x + WITHAM.half, z0: WITHAM.bend - WITHAM.half, z1: WITHAM.bend + WITHAM.half });
const WITHAM_BOXES = WITHAM_RUNS.map((r) => ({ ...r, x0: r.x0 - 0.3, x1: r.x1 + 0.3, z1: r.z1 === WITHAM.bend + WITHAM.half ? r.z1 + 0.3 : r.z1 })).flatMap((b) =>
  // open where Tritton Road's bridge crosses the westward stretch
  b.z1 > WITHAM.bend && b.x0 < TRITTON_X ? [{ ...b, x1: TRITTON_X - TRITTON.road.pave }, { ...b, x0: TRITTON_X + TRITTON.road.pave }] : [b],
);
// The two pockets of ground on the Witham's west bank, closed in by the river, the pool and the Fossdyke or the
// railway: n north of the railway, reached over the road bridge or the University Bridge, and s south of it, reached
// over the footbridge. For each, the points either side of its bridge, east bank first.
const pocket = (x: number, z: number) =>
  x > W0 - 0.4 ? null : z > WITHAM.z0 && z < RAIL.z - RAIL.fence ? "n" : z > RAIL.z + RAIL.fence && z < WITHAM.bend - WITHAM.half ? "s" : null;
const WEST_PATH_X = (WEST_BANK.x0 + WEST_BANK.x1) / 2;
// The Brayford's door is on its south quay, in the gap between the University and the Engine Shed: go up the west bank
// path to the quay and along it, rather than straight at the door through the shed.
APPROACH.brayford = [
  [WEST_PATH_X, -21],
  [-46, -20.4],
];
// The Architecture building is out west past the campus, and the straight line to its door from the bridge landing runs
// through the Engine Shed: go along the grass in front of the campus instead.
APPROACH.architecture = [
  [WEST_PATH_X, -6],
  [-79.5, -6.5],
];
// Tritton Retail Park: its door is on Tritton Road at the end of the aisle between the parking rows, and the to-let
// unit's at the east end of that aisle, by the walkway off the Witham footbridge.
// Bullwhip sits behind Front Desk with its door on the Brayford Wharf East path: in off the main road at the top of
// the path and down it over the wharf's own level crossing, rather than through Front Desk from the High Street. Both
// points stay up on the main road so a walk from south of the railway joins the path at its top as well (a point down
// by the door would be the nearest one, and the walk to it would cut across Front Desk).
APPROACH.bullwhip = [
  [WHARF_CROSSING.x, 0],
  [WHARF_CROSSING.x, ROAD_EDGE - 1.3],
];
APPROACH["tritton-park"] = [[-78, 42]];
APPROACH["tritton-unit"] = [
  [-44, 43.5],
  [-49.8, 46],
];
// Hartsholme Country Park (HartsholmePark.tsx), out west past the retail park and south of the Witham's westward stretch, on
// the strip of map added for it: the real park is south-west of the city beyond Boultham. A lane runs west off Tritton Road to its
// east gate; inside, a lake (an ellipse, solid but for the white footbridge across it), a path round it, a café and woodland.
// All in world coordinates; the place is the whole park, and its door is at the gate.
// Rounds off a closed polygon's corners by cutting each a quarter of the way along its sides, `n` times over.
function chaikin(pts: [number, number][], n: number): [number, number][] {
  let out = pts;
  for (let k = 0; k < n; k++)
    out = out.flatMap(([ax, az], i): [number, number][] => {
      const [bx, bz] = out[(i + 1) % out.length];
      return [
        [ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25],
        [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75],
      ];
    });
  return out;
}
const hartsholme = PLACES.find((p) => p.id === "hartsholme")!;
export const HARTSHOLME = (() => {
  const f = footprint(hartsholme);
  // The lake after the real one (Hartsholme's, by Skellingthorpe Road): a broad main body to the north and a narrower arm bending away
  // south-west, as a polygon (x east, z south, from the point x, z). The footbridge crosses the neck between the two, east to west.
  const lake = {
    x: hartsholme.x - 4,
    z: hartsholme.z - 2,
    poly: chaikin([[-4, -24], [4, -24], [9, -20], [12, -13], [12.5, -5], [10, 2], [6, 8], [5, 14], [3, 19.5], [-1, 23.5], [-5.5, 23], [-8.5, 18], [-7, 12], [-10, 7], [-14, 1], [-14, -8], [-12, -17], [-9, -22]].map(([x, z]): [number, number] => [x, z * 0.85]), 2), // squashed a little north to south to fit the map
  };
  const bridge = { z0: lake.z + 12, z1: lake.z + 14.6, xa: 0, xb: 0 }; // the footbridge's deck, east to west across the neck (xa and xb are its ends, set below)
  const cafe = { x0: hartsholme.x + 13, x1: hartsholme.x + 22, z0: hartsholme.z - 17, z1: hartsholme.z - 11 }; // its door faces the path along the south
  const lane = { x0: f.x1, x1: TRITTON_X - TRITTON.road.pave, z: hartsholme.z, half: 2.4 };
  const carPark = { x0: f.x1 + 4, x1: f.x1 + 20, z0: hartsholme.z - 12, z1: hartsholme.z - 3.4 };
  const glade = { x: hartsholme.x + 21, z: hartsholme.z + 8.5, r: 6.5 }; // a clearing in the woods, where the deer grazes
  // a corner of campsite in the south-east woods (the real one is on the Skellingthorpe Road side): tents, a caravan, a campfire
  const camp = { x0: hartsholme.x + 4, x1: hartsholme.x + 20, z0: hartsholme.z + 16.5, z1: hartsholme.z + 25.5 }; // the map's south edge is just beyond
  const tents: [number, number, number][] = [[camp.x0 + 3, camp.z0 + 2.6, 0], [camp.x0 + 7.5, camp.z0 + 6.6, 0.4], [camp.x0 + 12.6, camp.z0 + 2.4, -0.3]]; // x, z, turn
  const caravan = { x: camp.x1 - 2.4, z: camp.z1 - 3, w: 2.2, d: 4.6 };
  const fire = { x: camp.x0 + 8.2, z: camp.z0 + 2.4 };
  // woodland paths, as points along each: east from the lake to the glade, the glade down to the campsite, and round the north woods
  const trails: [number, number][][] = [
    [[hartsholme.x + 3.6, lake.z + 13.3], [hartsholme.x + 9, lake.z + 13.3], [glade.x - glade.r + 0.5, glade.z + 1]],
    [[glade.x - 2, glade.z + glade.r - 0.5], [hartsholme.x + 16.5, camp.z0 + 0.5]],
    [[hartsholme.x - 5, lake.z - 21.6], [hartsholme.x + 2, hartsholme.z - 30.5], [hartsholme.x + 12, hartsholme.z - 30.5], [f.x1 - 0.4, hartsholme.z - 30.5]],
  ];
  const benches: { x: number; z: number; face: number }[] = []; // round the lake path, looking out over the water (set below)
  return { ...f, lake, bridge, cafe, lane, carPark, glade, camp, tents, caravan, fire, trails, benches };
})();
// How far a world point is from the lake's edge: negative inside, positive outside.
export function lakeDist(x: number, z: number) {
  const { lake } = HARTSHOLME;
  const px = x - lake.x,
    pz = z - lake.z;
  let d = Infinity,
    inside = false;
  const n = lake.poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [ax, az] = lake.poly[j],
      [bx, bz] = lake.poly[i];
    if (az > pz !== bz > pz && px < ((bx - ax) * (pz - az)) / (bz - az) + ax) inside = !inside;
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
    d = Math.min(d, Math.hypot(px - (ax + dx * t), pz - (az + dz * t)));
  }
  return inside ? -d : d;
}
// The lake's edge on a line of constant z: its east and west ends.
export function lakeSpan(z: number): [number, number] {
  const { lake } = HARTSHOLME;
  let w = lake.x,
    e = lake.x;
  for (let x = lake.x - 30; x < lake.x + 30; x += 0.1) if (lakeDist(x, z) < 0) { w = x; break; }
  for (let x = lake.x + 30; x > lake.x - 30; x -= 0.1) if (lakeDist(x, z) < 0) { e = x; break; }
  return [w, e];
}
{
  const H = HARTSHOLME;
  const [w, e] = lakeSpan((H.bridge.z0 + H.bridge.z1) / 2);
  H.bridge.xa = w - 1;
  H.bridge.xb = e + 1;
  // east-side benches face west over the water, west-side ones east
  for (const [dz, side] of [[7, 1], [-14, -1], [-3, -1], [17, -1]] as const) {
    const z = H.lake.z + dz;
    const x = lakeSpan(z)[side > 0 ? 1 : 0] + side * 3.9;
    H.benches.push({ x, z, face: side > 0 ? -Math.PI / 2 : Math.PI / 2 });
  }
}
// A farm in the big green space north of the Witham's westward stretch, across the river from Hartsholme and west of Tritton Road
// (HartsholmeFarm.tsx, drawn from HartsholmePark): a patchwork of fields of different sizes, like the real ones north-west of
// Tritton Road (crop, grass left for hay, ploughed, stubble with round bales, wheat, meadow and rough ground), split by hedges
// with gateways between them, a paddock at the north-east, a fence round the outside with a gateway on the east, a track from it
// to Tritton Road, and a farmyard at the east end with a barn, a stack of square bales, a parked tractor and a trough. A big
// tractor and trailer drive round the ploughed field (not solid). Made up, not a real farm.
export const FARM = (() => {
  const x0 = -182, x1 = -96, z0 = 28, z1 = 93;
  type Kind = "crop" | "crop2" | "hay" | "plough" | "plough2" | "stubble" | "wheat" | "meadow" | "rough" | "paddock";
  // Rows of fields of different widths: each entry is [east edge, kind]; a row's last field ends at x -112 (then the yard), but
  // the top row ends in the paddock.
  const rows: { z0: number; z1: number; cols: [number, Kind][] }[] = [
    { z0, z1: 46, cols: [[-155, "crop"], [-131, "plough2"], [-112, "hay"], [x1, "paddock"]] },
    { z0: 46, z1: 66, cols: [[-168, "wheat"], [-137, "plough"], [-112, "stubble"]] },
    { z0: 66, z1: 80, cols: [[-150, "meadow"], [-124, "crop2"], [-112, "rough"]] },
    { z0: 80, z1, cols: [[-165, "stubble"], [-140, "wheat"], [-112, "meadow"]] },
  ];
  const fields: { x0: number; x1: number; z0: number; z1: number; kind: Kind }[] = [];
  const hedges: { x0: number; x1: number; z0: number; z1: number }[] = [];
  // a hedge along one axis with gateways left open (gaps in ascending order)
  const hedge = (axis: "x" | "z", at: number, a: number, b: number, gaps: [number, number][]) => {
    let from = a;
    for (const [g0, g1] of [...gaps, [b, b] as [number, number]]) {
      if (g0 > from) hedges.push(axis === "x" ? { x0: at - 0.45, x1: at + 0.45, z0: from, z1: g0 } : { x0: from, x1: g0, z0: at - 0.45, z1: at + 0.45 });
      from = g1;
    }
  };
  for (const r of rows) {
    let left = x0;
    const mid = (r.z0 + r.z1) / 2;
    for (const [xe, kind] of r.cols) {
      fields.push({ x0: left, x1: xe, z0: r.z0, z1: r.z1, kind });
      if (xe < x1) hedge("x", xe, r.z0, r.z1, [[mid - 2.5, mid + 2.5]]);
      left = xe;
    }
  }
  hedge("z", 46, x0, x1, [[-176, -171], [-126, -121], [-108, -103]]);
  hedge("z", 66, x0, -112, [[-176, -171], [-152, -147], [-130, -125]]);
  hedge("z", 80, x0, -112, [[-160, -155], [-146, -141], [-122, -117]]);
  const plough = fields.find((f) => f.kind === "plough")!;
  const barn = { x: -103.5, z: 59, w: 11, d: 7.4 }; // its doors face south onto the yard
  const gap = { z0: 68, z1: 73 }; // the gateway in the east fence
  const track = { x0: x1, x1: TRITTON_X - TRITTON.road.pave, z: 70.5, half: 1.6 };
  const parked = { x: -104.5, z: 81, scale: 1.6 };
  const stack = { x: -99, z: 83, w: 1.6, d: 4.4 };
  const trough = { x: -109.5, z: 70.5 };
  const bales: [number, number][] = [[-132, 50], [-125, 54], [-118, 50], [-130, 61], [-120, 62], [-116, 57], [-124, 34], [-118, 40], [-127, 42], [-132, 86], [-122, 89], [-174, 86]];
  const fences = [
    { x0: x0 - 0.15, x1: x0 + 0.15, z0, z1 }, // west
    { x0, x1, z0: z1 - 0.15, z1: z1 + 0.15 }, // south
    { x0: x1 - 0.15, x1: x1 + 0.15, z0, z1: gap.z0 }, // east, north of the gateway
    { x0: x1 - 0.15, x1: x1 + 0.15, z0: gap.z1, z1 }, // east, south of the gateway
    { x0, x1, z0: z0 - 0.55, z1: z0 + 0.55 }, // the hedge along the north
    ...hedges,
  ];
  return { x0, x1, z0, z1, fields, hedges, plough, barn, gap, track, parked, stack, trough, bales, fences };
})();
const FARM_BOXES = [
  ...FARM.fences,
  { x0: FARM.barn.x - FARM.barn.w / 2, x1: FARM.barn.x + FARM.barn.w / 2, z0: FARM.barn.z - FARM.barn.d / 2, z1: FARM.barn.z + FARM.barn.d / 2 },
  { x0: FARM.parked.x - 1.1 * FARM.parked.scale, x1: FARM.parked.x + 1.1 * FARM.parked.scale, z0: FARM.parked.z - 0.75 * FARM.parked.scale, z1: FARM.parked.z + 0.75 * FARM.parked.scale },
  { x0: FARM.stack.x - FARM.stack.w / 2, x1: FARM.stack.x + FARM.stack.w / 2, z0: FARM.stack.z - FARM.stack.d / 2, z1: FARM.stack.z + FARM.stack.d / 2 },
  { x0: FARM.trough.x - 1.4, x1: FARM.trough.x + 1.4, z0: FARM.trough.z - 0.5, z1: FARM.trough.z + 0.5 },
  ...FARM.bales.map(([x, z]) => ({ x0: x - 0.9, x1: x + 0.9, z0: z - 0.9, z1: z + 0.9 })),
];
const nearFarm = (x: number, z: number, pad: number) => x > FARM.x0 - pad && x < FARM.x1 + pad && z > FARM.z0 - pad && z < FARM.z1 + pad;
// Pyewipe (Pyewipe.tsx), on the Fossdyke's north bank out at the west end of the map: the inn, its lodge to the east, a terrace
// and towpath between them and the canal, and a car park behind. The inn's front and the terrace face south onto the water.
const pyewipeInn = PLACES.find((p) => p.id === "pyewipe-inn")!;
export const PYEWIPE = (() => {
  const inn = footprint(pyewipeInn);
  const lodge = { x0: inn.x1 + 1, x1: inn.x1 + 10, z0: inn.z0 + 0.5, z1: inn.z1 - 0.5 };
  const b = PLACES.find((p) => p.kind === "water")!;
  const canal = { x0: b.x + BRAYFORD.canal.x0, x1: b.x + BRAYFORD.canal.x1, z0: b.z + BRAYFORD.canal.z0, z1: b.z + BRAYFORD.canal.z1 };
  const terrace = { x0: inn.x0 - 8, x1: lodge.x1 + 2, z0: inn.z1, z1: canal.z0 };
  // a small car park on the grass east of the lodge, between it and Saxilby Road, so Carholme Road can run on west behind the inn
  const carPark = { x0: lodge.x1 + 1.5, x1: lodge.x1 + 8, z0: inn.z0, z1: inn.z1 + 0.5 };
  return { inn, lodge, canal, terrace, carPark };
})();
// The lake's solid part: columns 1.2 wide down the lake, none across the footbridge's deck.
const HARTSHOLME_LAKE_BOXES = (() => {
  const { lake, bridge } = HARTSHOLME;
  const out: { x0: number; x1: number; z0: number; z1: number }[] = [];
  const run = (x0: number, x1: number, a: number, b: number) => {
    if (b - a > 0.3) out.push({ x0, x1, z0: a, z1: b });
  };
  for (let x = lake.x - 15; x < lake.x + 14; x += 1.2) {
    let start: number | null = null;
    for (let z = lake.z - 26; z <= lake.z + 27; z += 0.6) {
      const wet = [x, x + 1.2].every((xx) => lakeDist(xx, z) < -0.3) && !(z > bridge.z0 && z < bridge.z1);
      if (wet && start === null) start = z;
      if (!wet && start !== null) {
        run(x, x + 1.2, start, z - 0.6);
        start = null;
      }
    }
  }
  return out;
})();
const HARTSHOLME_BOXES = [
  ...HARTSHOLME_LAKE_BOXES,
  ...HARTSHOLME.tents.map(([x, z]) => ({ x0: x - 1.3, x1: x + 1.3, z0: z - 1.3, z1: z + 1.3 })),
  { x0: HARTSHOLME.caravan.x - HARTSHOLME.caravan.w / 2, x1: HARTSHOLME.caravan.x + HARTSHOLME.caravan.w / 2, z0: HARTSHOLME.caravan.z - HARTSHOLME.caravan.d / 2, z1: HARTSHOLME.caravan.z + HARTSHOLME.caravan.d / 2 },
  ...FARM_BOXES,
  { x0: HARTSHOLME.cafe.x0 - 0.3, x1: HARTSHOLME.cafe.x1 + 0.3, z0: HARTSHOLME.cafe.z0 - 0.3, z1: HARTSHOLME.cafe.z1 + 0.3 },
  ...[0, 1, 2, 3].map((i) => ({ x0: HARTSHOLME.carPark.x0 + 1.3 + i * 3.6, x1: HARTSHOLME.carPark.x0 + 4.7 + i * 3.6, z0: HARTSHOLME.carPark.z0 + 1.8, z1: HARTSHOLME.carPark.z0 + 3.6 })),
];
// Over the bridge to the retail park's way in on Tritton Road, then down it and over the Witham, and west along the lane to the gate.
APPROACH.hartsholme = [
  [TRITTON_X, 42],
  [TRITTON_X, 96],
  [TRITTON_X, 106],
  [TRITTON_X, HARTSHOLME.lane.z],
  [HARTSHOLME.x1 + 4, HARTSHOLME.lane.z],
];
const POCKET_BRIDGES: Record<"n" | "s" | "uni", [number, number][]> = {
  n: [
    [WHARF_CROSSING.x, 0],
    [WEST_PATH_X, 0],
  ],
  // in off the High Street along the St Marks street, so as not to cut across the shops
  s: [
    [-ROAD_EDGE - 1.5, WITHAM.foot],
    [WHARF_CROSSING.x, WITHAM.foot],
    [W0 - 2.5, WITHAM.foot],
  ],
  uni: [
    [WHARF_CROSSING.x, WITHAM.uni],
    [WEST_PATH_X, WITHAM.uni],
  ],
};
// Which bridge a walk into or out of a pocket uses: from the north pocket's campus side to anywhere north of the main
// road, the University Bridge; otherwise the pocket's own.
const pocketBridge = (p: "n" | "s", [, z]: [number, number], [, oz]: [number, number]) =>
  p === "n" && z < -ROAD_EDGE && oz < -ROAD_EDGE ? POCKET_BRIDGES.uni : POCKET_BRIDGES[p];
// Waypoints out of a west-bank pocket to the east bank, and the other way in, other being the far end of the walk.
// The University and the Brayford's south quay are reached along the west bank path.
function leaveWitham([x, z]: [number, number], other: [number, number]) {
  const p = pocket(x, z);
  if (!p) return [];
  const pts: [number, number][] = p === "n" && z < -ROAD_EDGE ? [[WEST_PATH_X, z]] : [];
  return [...pts, ...pocketBridge(p, [x, z], other).slice().reverse()];
}
function enterWitham([x, z]: [number, number], other: [number, number]) {
  const p = pocket(x, z);
  if (!p) return [];
  const pts = pocketBridge(p, [x, z], other).slice();
  if (p === "n" && z < -ROAD_EDGE) pts.push([WEST_PATH_X, z]);
  return pts;
}

// Runs of fence along each side of the line, west to east.
export const RAIL_FENCE_RUNS: [number, number][] = [
  [-BOUND, TRITTON_X - RAIL.crossing], // open where Tritton Road crosses
  [TRITTON_X + RAIL.crossing, WHARF_EAST.x0],
  [WHARF_EAST.x1, -RAIL.crossing],
  [RAIL.crossing, STATION.x0],
  [STATION.x1, PELHAM.x0 - 0.6], // left open under Pelham Bridge
  [PELHAM.x1 + 0.6, EAST],
];
const RAIL_FENCES = RAIL_FENCE_RUNS.flatMap(([x0, x1]) =>
  [-1, 1].map((sz) => ({ x0, x1, z0: RAIL.z + sz * RAIL.fence - 0.3, z1: RAIL.z + sz * RAIL.fence + 0.3 })),
);
// Nobody steps off the platform edges onto the line, and the footbridge's stair towers are solid.
const STATION_BOXES = STATION.platforms.flatMap((p) => [
  { x0: STATION.x0 - 0.3, x1: STATION.x1 + 0.3, z0: p.edge - 0.35, z1: p.edge + 0.35 },
  { x0: STATION.bridge.x0, x1: STATION.bridge.x1, z0: p.z0, z1: p.z1 },
]);
// Which side of the railway z is on: -1 north, 1 south, 0 on the crossing itself.
const railSide = (z: number) => (z < RAIL.z - RAIL.fence ? -1 : z > RAIL.z + RAIL.fence ? 1 : 0);
// Waypoints for a walk from one side of the railway to the other: onto the main road, over the
// level crossing, and back off the road on the far side. Empty when the walk doesn't cross the line.
export function overRailway([fx, fz]: [number, number], [tx, tz]: [number, number]) {
  const a = railSide(fz),
    b = railSide(tz);
  const pts: [number, number][] = [];
  if (a === b) return pts;
  if (a && Math.abs(fx) > 7) pts.push([0, fz]);
  if (a) pts.push([0, RAIL.z + a * (RAIL.fence + 1)]);
  if (b) pts.push([0, RAIL.z + b * (RAIL.fence + 1)]);
  if (b && Math.abs(tx) > 7) pts.push([0, tz]);
  return pts;
}

// Waypoints for a walk across the river, the railway or both, in the order it comes to them.
// Out of a pocket on the Witham's west bank first, if setting off from one, and into one last.
// In or out of the airfield, through its gate; and round its fence otherwise.
export function crossings(from: [number, number], to: [number, number]): [number, number][] {
  const bw = offBwBridge(from, to);
  if (bw.pre.length || bw.post.length) {
    const a = bw.pre.at(-1) ?? from,
      b = bw.post[0] ?? to;
    return [...bw.pre, ...groundCrossings(a, b), ...bw.post];
  }
  const down = offWalls(from);
  if (down.length) return [...down, ...groundCrossings(down.at(-1)!, to)];
  const out = outOfPassage(from, to);
  if (out.length) return [...out, ...groundCrossings(out.at(-1)!, to)];
  return groundCrossings(from, to);
}
// Setting off from the passage in to Waterside, or the gap south of it between the last shop and the centre down to the
// riverside street: out onto the High Street or down to the riverside street first, whichever leaves nearer where the
// walk is going, rather than straight through the centre or the shops.
function outOfPassage([x, z]: [number, number], to: [number, number]): [number, number][] {
  const w = WATERSIDE_WAY,
    gapX = (HIGH_ST + SHOPFRONT.deep + w.x1) / 2,
    midZ = (w.z0 + w.z1) / 2;
  const inWay = (px: number, pz: number) => px > HIGH_ST && px < w.x1 && pz > w.z0 && pz < w.z1;
  const inGap = (px: number, pz: number) => px > HIGH_ST + SHOPFRONT.deep && px < w.x1 && pz >= w.z1 && pz < STONEBOW_STREETS[1].z0;
  if (!(inWay(x, z) || inGap(x, z)) || inWay(...to) || inGap(...to)) return [];
  const street: [number, number][] = inGap(x, z) ? [[gapX, STONEBOW_STREETS[1].z0 + 0.6]] : [[gapX, midZ], [gapX, STONEBOW_STREETS[1].z0 + 0.6]];
  const high: [number, number][] = inGap(x, z) ? [[gapX, midZ], [HIGH_ST - 1, midZ]] : [[HIGH_ST - 1, midZ]];
  const far = (r: [number, number][]) => Math.hypot(r.at(-1)![0] - to[0], r.at(-1)![1] - to[1]);
  return far(street) < far(high) ? street : high;
}
function groundCrossings(from: [number, number], to: [number, number]): [number, number][] {
  const a = inAirfield(from),
    b = inAirfield(to);
  const outside = (f: [number, number], t: [number, number]) => aroundAirfield([f, ...townCrossings(f, t), t]).slice(1, -1);
  if (a && b) return aroundStand([from, to]).slice(1, -1);
  if (a) return [...aroundStand([from, AF_IN]).slice(1), AF_OUT, ...outside(AF_OUT, to)];
  if (b) return [...outside(from, AF_OUT), AF_OUT, ...aroundStand([AF_IN, to]).slice(0, -1)];
  // into or out of RAF Waddington: through its gate, and round the hangars and the aircraft inside
  const wa = inWaddington(from),
    wb = inWaddington(to);
  if (wa && wb) return insideWaddington([from, to]).slice(1, -1);
  if (wa) return [...insideWaddington([from, WAD_IN]).slice(1), ...[...CHECKPOINT].reverse(), WAD_OUT, ...groundCrossings(WAD_OUT, to)];
  if (wb) return [...groundCrossings(from, WAD_OUT), WAD_OUT, ...CHECKPOINT, ...insideWaddington([WAD_IN, to]).slice(0, -1)];
  // into or out of the Arboretum: by way of its gates, and the rest of the walk from or to just outside them
  if (inPark(to) && !inPark(from)) return [...groundCrossings(from, PARK_OUT), PARK_OUT, ...throughPark([PARK_OUT, to]).slice(1, -1)];
  if (inPark(from) && !inPark(to)) return [...throughPark([from, PARK_OUT]).slice(1), ...groundCrossings(PARK_OUT, to)];
  // over the Fossdyke west of Brayford Pool: by Brayford Way's bridge
  const foss = overFossdyke(from, to);
  if (foss) return chain([from, ...foss, to], true);
  // and from Brayford Way down to the roundabout and beyond, or back up it
  if (onBrayfordWay(from) && to[1] > BW.z1 - 2 && !onBrayfordWay(to)) return chain([from, ...bwDown(to), to], false);
  if (onBrayfordWay(to) && from[1] > BW.z1 - 2 && !onBrayfordWay(from)) return chain([from, ...bwDown(from).reverse(), to], true);
  // between the streets west of the castle (The Lawn, Union Road, Westgate) and anywhere down the hill: along the path
  // below the castle's south wall, then down Drury Lane into the West End, or on to the castle footpath for the rest
  const plain = (f: [number, number], t: [number, number]) => throughPark(throughCastle(aroundClose([f, ...outside(f, t), t]))).slice(1, -1);
  const a1 = aboveWestEnd(from),
    b1 = aboveWestEnd(to);
  const low = a1 ? to : from;
  if (a1 !== b1 && low[1] > LAWN_PATH_Z + 1) {
    const way: [number, number][] = [[UNION.x, LAWN_PATH_Z], inWestEnd(low) ? [DRURY.x, LAWN_PATH_Z] : [PATH_X, LAWN_PATH_Z]];
    if (b1) way.reverse();
    const pts: [number, number][] = [from, ...way, to];
    return pts.slice(1).flatMap((t, i) => [...plain(pts[i], t), ...(i < way.length ? [t] : [])]);
  }
  // and between the West End and the town below or Steep Hill's side: by the foot of Drury Lane, along West Parade
  // from the castle footpath
  const a2 = inWestEnd(from),
    b2 = inWestEnd(to);
  const other = a2 ? to : from;
  // (or from up by the castle, along the path below its south wall to the top of Drury Lane)
  const north = other[1] < LAWN_PATH_Z + 1,
    south = other[1] > WEST_PARADE.z - WEST_PARADE.half || other[0] > PATH_X - 1;
  if (a2 !== b2 && (north || south)) {
    const way: [number, number][] = north
      ? [[PATH_X, LAWN_PATH_Z], [DRURY.x, LAWN_PATH_Z]]
      : other[0] > DRURY.x ? [[PATH_X, WEST_PARADE.z], [DRURY.x, WEST_PARADE.z]] : [[DRURY.x, WEST_PARADE.z]];
    if (a2) way.reverse();
    const pts: [number, number][] = [from, ...way, to];
    return pts.slice(1).flatMap((t, i) => [...plain(pts[i], t), ...(i < way.length ? [t] : [])]);
  }
  return plain(from, to);
}
// West of the castle and north of the path below its south wall (The Lawn, Union Road, Westgate and Burton Road), and
// the West End's streets down the slope below it.
const aboveWestEnd = ([x, z]: [number, number]) => x < castle.x0 && z < LAWN_PATH_Z + 1;
const inWestEnd = ([x, z]: [number, number]) => x < PATH_X - 1 && z >= LAWN_PATH_Z + 1 && z < WEST_PARADE.z - WEST_PARADE.half;
function townCrossings(from: [number, number], to: [number, number]): [number, number][] {
  const off = leaveDyke(from, to),
    on = leaveDyke(to, from).reverse();
  if (off.length || on.length) return aroundDyke([from, ...off, ...townCrossings(off.at(-1) ?? from, on[0] ?? to), ...on, to]).slice(1, -1);
  const a = pocket(...from),
    b = pocket(...to);
  if (a && a === b) return [];
  if (a && b) {
    // both on the Witham's west bank, either side of the railway: over Tritton Road's level crossing
    // (round the east side of the roundabout's island from north of the main road, and down the road to the car park's
    // aisle for the retail park)
    const [np, sp] = a === "n" ? [from, to] : [to, from];
    const north: [number, number][] = [...(np[1] < ROAD_EDGE ? [[TRITTON_X + 7, 0] as [number, number]] : []), [TRITTON_X, RAIL.z - RAIL.fence - 1]];
    const south: [number, number][] = [[TRITTON_X, RAIL.z + RAIL.fence + 1], ...(sp[1] > TRITTON_PARK.z0 && sp[0] > TRITTON_X ? [[TRITTON_X, 42] as [number, number]] : [])];
    const way = [...north, ...south];
    return throughGate(aroundDyke([from, ...(a === "n" ? way : way.reverse()), to])).slice(1, -1);
  }
  const pts: [number, number][] = leaveWitham(from, to);
  let at = pts.at(-1) ?? from;
  const end = enterWitham(to, from);
  const goal = end[0] ?? to;
  for (const leg of goal[1] > at[1] ? [overRiver, overRailway] : [overRailway, overRiver]) {
    const p = leg(at, goal);
    pts.push(...p);
    at = p.at(-1) ?? at;
  }
  return throughGate(aroundDyke([from, ...pts, ...end, to])).slice(1, -1);
}

// The roundabout on the main road out west with the tank memorial in the middle, as at the start of
// Tritton Road. island is the radius of the raised middle, ring the outer edge of the road round it,
// and edge the outer edge of the pavement.
const tank = PLACES.find((p) => p.kind === "tank")!;
export const ROUNDABOUT = { x: tank.x, z: tank.z, island: 4.3, ring: 6.8, edge: 8.2 };

// RAF Waddington (Waddington.tsx), the place raf-waddington: a fenced airfield east of Canwick Road, walked into through
// its gate in the middle of the west fence. Laid out from the place's middle, x west to east and z north to south.
const wadPlace = PLACES.find((p) => p.id === "raf-waddington")!;
type LBox = { x0: number; x1: number; z0: number; z1: number };
const lbox = (x: number, z: number, w: number, d: number): LBox => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
export const WADDINGTON = {
  hw: 22.5, // half its width, west to east
  hd: 34, // half its length, north to south
  gate: 3.5, // half the gate's width
  runway: { x0: 8.5, x1: 15.5, z0: -30, z1: 30 },
  taxiway: { x0: 1, x1: 4, z0: -26, z1: 26 },
  apron: { x0: -18, x1: 1, z0: -27, z1: -8 },
  pads: [lbox(-1.5, 7, 9, 10), lbox(-1.5, 21, 9, 10), lbox(-3.5, 30.5, 11, 5)], // in front of each hangar, and the drone's
  hangars: [
    { x: -12.5, z: 7, w: 13, d: 11 },
    { x: -12.5, z: 21, w: 13, d: 11 },
  ],
  tower: { x: -14, z: -30, w: 5, d: 4.5 },
  guard: { x: -24.3, z: 5.4, w: 2.4, d: 2.4 }, // outside the gate, on the verge by Canwick Road
  awacs: { x: -8.5, z: -17 }, // nose to the south
  typhoons: [
    { x: -0.8, z: 7 },
    { x: -0.8, z: 21 },
  ], // noses east, out of the hangars
  protector: { x: -3.5, z: 30.5 }, // nose east
  // the fuel bowser by the AWACS and the crash tender by the tower (solid), and the radar mast, the apron's floodlights
  // and the flagpole inside the gate (not: the Imp can brush past a pole)
  kit: [
    { x: -15.5, z: -24, w: 1.7, d: 4.2 },
    { x: -7, z: -30.5, w: 2, d: 4.4 },
  ],
  poles: [
    { x: -20.5, z: -31 },
    { x: -18.6, z: -26.5 },
    { x: -18.6, z: -9 },
    { x: -21.9, z: -7.4 },
  ],
  cars: Array.from({ length: 6 }, (_, i) => ({ x: -20 + (i % 3) * 2.6, z: -12.4 + Math.floor(i / 3) * 3 })), // north of the entrance lane
  // The checkpoint just inside the gate: three concrete chicane blocks that make the way in an S-bend (south of the
  // first, north of the second, south of the third), a second barrier at the end of the bend and its guard hut.
  chicane: [lbox(-20.6, -3.85, 1.2, 3.6), lbox(-17.2, -1.05, 1.2, 3.6), lbox(-13.8, -3.85, 1.2, 3.6)],
  lane: { x0: -22.3, x1: -10.5, z0: -5.8, z1: 0.9 }, // low walls along both sides of the checkpoint lane (hangar 1 starts at z 1.5, so it sits north of the gate's middle)
  barrier2: { x: -11.5, z0: -5.65, z1: 0.75 },
  hut: { x: -11.5, z: -7.3, w: 2.6, d: 2.4 },
};
const WD = WADDINGTON;
// the solid parts, in the place's own coordinates: the fence (open at the gate), the buildings, the cars and the aircraft
// (the AWACS's fuselage and engines, and the drone's fuselage: you can walk under their wings)
const WAD_FENCE: LBox[] = [
  { x0: -WD.hw, x1: WD.hw, z0: -WD.hd - 0.15, z1: -WD.hd + 0.15 },
  { x0: -WD.hw, x1: WD.hw, z0: WD.hd - 0.15, z1: WD.hd + 0.15 },
  { x0: WD.hw - 0.15, x1: WD.hw + 0.15, z0: -WD.hd, z1: WD.hd },
  { x0: -WD.hw - 0.15, x1: -WD.hw + 0.15, z0: -WD.hd, z1: -WD.gate },
  { x0: -WD.hw - 0.15, x1: -WD.hw + 0.15, z0: WD.gate, z1: WD.hd },
];
const WAD_SOLID: LBox[] = [
  ...WD.hangars.map((h) => lbox(h.x, h.z, h.w, h.d)),
  lbox(WD.tower.x, WD.tower.z, WD.tower.w, WD.tower.d),
  lbox(WD.hut.x, WD.hut.z, WD.hut.w, WD.hut.d),
  ...WD.cars.map((c) => lbox(c.x, c.z, 1.4, 2.6)),
  lbox(WD.awacs.x, WD.awacs.z - 0.5, 2.2, 19),
  ...[-5.6, -2.8, 2.8, 5.6].map((dx) => lbox(WD.awacs.x + dx, WD.awacs.z + 0.4 - Math.abs(dx) * 0.35, 1, 2)),
  lbox(WD.protector.x, WD.protector.z, 5, 0.9),
  ...WD.kit.map((k) => lbox(k.x, k.z, k.w, k.d)),
];
// the chicane blocks and the low walls along the checkpoint lane: solid, but walks go through the lane by CHECKPOINT
const WAD_LANE: LBox[] = [
  ...WD.chicane,
  ...[WD.lane.z0, WD.lane.z1].map((z) => lbox((WD.lane.x0 + WD.lane.x1) / 2, z, WD.lane.x1 - WD.lane.x0, 0.3)),
];
// the Typhoons on their pads: solid while they're parked, and planned round always
const WAD_JETS: LBox[] = WD.typhoons.map((t) => lbox(t.x, t.z, 6.6, 4.6));
// While the Typhoons are taxiing, taking off or landing (`closed`) the taxiway, the runway and the pads are shut to
// walkers, who wait at their edge (atBarrier) and can walk off if caught on them; `parked` while both are home.
export const WAD_STATE = { closed: false, parked: true };
const WAD_AIRSIDE: LBox[] = [
  { x0: WD.taxiway.x0, x1: WD.runway.x1, z0: WD.runway.z0, z1: WD.runway.z1 },
  ...WD.pads.slice(0, 2),
];
export const wadAirside = (x: number, z: number, pad = 0) =>
  WAD_AIRSIDE.some((b) => x > wadPlace.x + b.x0 - pad && x < wadPlace.x + b.x1 + pad && z > wadPlace.z + b.z0 - pad && z < wadPlace.z + b.z1 + pad);
const wadJetAt = (x: number, z: number) =>
  WAD_JETS.some((b) => x > wadPlace.x + b.x0 && x < wadPlace.x + b.x1 && z > wadPlace.z + b.z0 && z < wadPlace.z + b.z1);
const wadWorld = (b: LBox): LBox => ({ x0: wadPlace.x + b.x0, x1: wadPlace.x + b.x1, z0: wadPlace.z + b.z0, z1: wadPlace.z + b.z1 });
export const WAD_BOXES = [...WAD_FENCE, lbox(WD.guard.x, WD.guard.z, WD.guard.w, WD.guard.d), ...WAD_LANE, ...WAD_SOLID].map(wadWorld);
const WAD_INSIDE = [...WAD_SOLID, ...WAD_JETS].map(wadWorld);
const inWaddington = ([x, z]: [number, number]) => Math.abs(x - wadPlace.x) < WD.hw && Math.abs(z - wadPlace.z) < WD.hd;
// just outside the gate on Canwick Road's pavement, and just inside it
const WAD_OUT: [number, number] = [wadPlace.x - WD.hw - 2.2, wadPlace.z],
  WAD_IN: [number, number] = [wadPlace.x - WD.hw + 13, wadPlace.z - 0.65];
// the way in through the checkpoint: the S-bend round the chicane blocks, then out past the second barrier
const CHECKPOINT: [number, number][] = [[-21.7, -0.65], [-20.6, -0.65], [-19, -2.5], [-17.2, -4.25], [-15.5, -2.5], [-13.8, -0.65], [-12.2, -0.65]].map(([x, z]) => [wadPlace.x + x, wadPlace.z + z]);
// (a few times over, as the way round one thing can cut across another)
const wadPass = (route: [number, number][]) => WAD_INSIDE.reduce((acc, b) => aroundBox(acc, b, 0.9), route);
const insideWaddington = (route: [number, number][]) => untangle(wadPass(wadPass(wadPass(route))));
// St Catherine's roundabout, at the very bottom of the south road (the place st-catherines, drawn by StCatherines.tsx):
// the High Street comes in from the north and Newark Road leaves south off the map. (The real one also has South Park
// going off east along the Sincil Dyke, where here the stadium and the ambulance station stand.)
const scPlace = PLACES.find((p) => p.id === "st-catherines")!;
export const ST_CATHERINES = { x: scPlace.x, z: scPlace.z, island: scPlace.w / 2, ring: scPlace.w / 2 + 2.6, edge: scPlace.w / 2 + 4 };

// Brayford Way (BrayfordWay.tsx): north off the tank roundabout, bearing north-west from it at first (`link`, from the
// roundabout's edge to the foot of the straight), then straight up the west side of the map over the Fossdyke on a low
// road bridge (the place brayford-way, its deck from z0 to z1 of `bridge`) and on to the west end of West Parade. (The
// real road also bridges the railway, which here runs south of the roundabout, and ends at Carholme Road, which here
// is West Parade.)
const brayfordPlace = PLACES.find((p) => p.id === "brayford")!;
// the Fossdyke in world coordinates (west of the pool)
export const FOSSDYKE = { x0: brayfordPlace.x + BRAYFORD.canal.x0, x1: brayfordPlace.x + BRAYFORD.canal.x1, z0: brayfordPlace.z + BRAYFORD.canal.z0, z1: brayfordPlace.z + BRAYFORD.canal.z1 };
const FOSS = FOSSDYKE;
const bwPlace = PLACES.find((p) => p.id === "brayford-way")!;
export const BRAYFORD_WAY = {
  x: bwPlace.x,
  half: 3,
  pave: 4.3,
  z0: WEST_PARADE.z + WEST_PARADE.half,
  z1: -10,
  // the deck, high enough for the narrowboats and for walkers on the towpaths under it, on long ramps up from the road
  bridge: { z0: bwPlace.z - bwPlace.d / 2, z1: bwPlace.z + bwPlace.d / 2, top: 4.2, ramp: 12 },
  // the bend off the roundabout: from its north-west edge to the foot of the straight
  link: { from: [ROUNDABOUT.x - ROUNDABOUT.edge * Math.SQRT1_2, ROUNDABOUT.z - ROUNDABOUT.edge * Math.SQRT1_2] as [number, number], to: [bwPlace.x, -10] as [number, number] },
};
const BW = BRAYFORD_WAY;
// The bend's middle line, a smooth curve from the foot of the straight (heading south) round into the roundabout's ring
// (heading in towards its middle, from the north-west), drawn in BrayfordWay.tsx with its pavements.
export const BW_BEND: [number, number][] = (() => {
  const r = Math.SQRT1_2;
  const p0: [number, number] = [BW.x, BW.z1],
    p3: [number, number] = [ROUNDABOUT.x - ROUNDABOUT.ring * r, ROUNDABOUT.z - ROUNDABOUT.ring * r];
  const p1: [number, number] = [p0[0], p0[1] + 3],
    p2: [number, number] = [p3[0] - 2.5 * r, p3[1] - 2.5 * r];
  return Array.from({ length: 17 }, (_, i) => {
    const t = i / 16,
      u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [k[0] * p0[0] + k[1] * p1[0] + k[2] * p2[0] + k[3] * p3[0], k[0] * p0[1] + k[1] * p1[1] + k[2] * p2[1] + k[3] * p3[1]] as [number, number];
  });
})();
// The bridge is two levels, like the castle's walls: up on the road (on its ramps and deck, between the parapets) or
// down on the ground, where the towpaths and the quays run on under the deck. The Imp gets up only by the foot of a
// ramp, and BW_LEVEL.up says which it's on (updated each step by settleLevel). The ramps are solid embankments to
// anyone down on the ground, and under the deck the canal is water again and the piers along each quay are solid.
export const BW_LEVEL = { up: false };
const BW_N_FOOT = BW.bridge.z0 - BW.bridge.ramp,
  BW_S_FOOT = BW.bridge.z1 + BW.bridge.ramp;
// the piers holding the deck up: a row along the edge of each quay, either side of the canal
export const BW_PIERS: [number, number][] = [FOSS.z0 - 0.5, FOSS.z1 + 0.5].flatMap((z) => [-3, 0, 3].map((dx): [number, number] => [BW.x + dx, z]));
const BW_PIER_BOXES = BW_PIERS.map(([x, z]) => ({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 }));
// Whether a point is on the bridge's footprint, ramps and all, out to the outside of its parapets.
const onBwBridge = (x: number, z: number) => Math.abs(x - BW.x) < BW.pave + 0.35 && z > BW_N_FOOT && z < BW_S_FOOT;
const onBwRoad = (x: number, z: number) => Math.abs(x - BW.x) < BW.pave - 0.1 && z > BW_N_FOOT && z < BW_S_FOOT;
const underDeck = (z: number) => z > BW.bridge.z0 && z < BW.bridge.z1;
// near the bottom of a ramp, low enough to step on (or off)
const atBwFoot = (x: number, z: number) => onBwRoad(x, z) && (z < BW_N_FOOT + 0.9 || z > BW_S_FOOT - 0.9);
// Whether the bridge blocks a point for the Imp on the level it's on, or null where the bridge has no say.
function bwBlocked(x: number, z: number, up: boolean): boolean | null {
  if (!onBwBridge(x, z)) return null;
  if (up) return !onBwRoad(x, z);
  if (underDeck(z)) return null; // the ground under the deck: the piers and the canal (in boxes) are solid
  return !atBwFoot(x, z); // the embankment under a ramp
}
// After a step: on the road over the bridge, or down on the ground.
function settleBw(x: number, z: number) {
  BW_LEVEL.up = onBwRoad(x, z) && (BW_LEVEL.up || atBwFoot(x, z));
}
// Dropped somewhere by a ride: on the ground, or up on the bridge if that's where it is.
export function dropLevel(x: number, z: number) {
  WALL_WALK.level = "ground";
  BW_LEVEL.up = onBwRoad(x, z);
}
// Each end of the road over the bridge, just off the bottom of its ramp.
const BW_ENDS: [number, number][] = [
  [BW.x, BW_N_FOOT - 1],
  [BW.x, BW_S_FOOT + 1],
];
// From a point beside the ramps or down under the deck to an end of the road over the bridge: out along the foot of
// the embankment first, rather than cutting the corner up its side (and the way back, reversed).
function toBwEnd(p: [number, number], end: [number, number]): [number, number][] {
  const beside = Math.abs(p[0] - BW.x) > BW.pave - 0.1 && p[1] > BW_N_FOOT - 1 && p[1] < BW_S_FOOT + 1;
  return beside ? [[BW.x + Math.sign(p[0] - BW.x) * (BW.pave + 0.75), end[1]], end] : [end];
}
const nearer = (ps: [number, number][], [x, z]: [number, number]) => ps.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a));
// Walks starting up on the bridge come off it by the end nearer where they're going, unless they stay on the road; walks
// to a point up on it from down below go up by the end nearer the start.
function offBwBridge(from: [number, number], to: [number, number]): { pre: [number, number][]; post: [number, number][] } {
  const toRoad = onBwRoad(...to) && !underDeck(to[1]);
  if (BW_LEVEL.up && !onBwRoad(...to)) {
    const end = nearer(BW_ENDS, to);
    return { pre: toBwEnd(to, end).reverse(), post: [] };
  }
  if (!BW_LEVEL.up && toRoad && !atBwFoot(...to)) return { pre: [], post: toBwEnd(from, nearer(BW_ENDS, from)) };
  return { pre: [], post: [] };
}
const BW_PAVED = { x0: BW.x - BW.pave, x1: BW.x + BW.pave, z0: BW.z0, z1: BW.z1 };
const nearBrayfordWay = (x: number, z: number, pad: number) => {
  if (x > BW_PAVED.x0 - pad && x < BW_PAVED.x1 + pad && z > BW_PAVED.z0 - pad && z < BW_PAVED.z1 + pad) return true;
  // and along the bend, and the corner of pavement between it and the main road
  if (x > BW.x - BW.pave - pad && x < BW_BEND[BW_BEND.length - 1][0] && z > BW.z1 - pad && z < -ROAD_EDGE + pad) return true;
  return BW_BEND.some(([ax, az], i) => {
    if (i === 0) return false;
    const [bx, bz] = BW_BEND[i - 1];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    return Math.hypot(x - (ax + t * (bx - ax)), z - (az + t * (bz - az))) < BW.pave + pad;
  });
};
// A walk from one side of the Fossdyke to the other, west of Brayford Pool, crosses on the bridge.
function overFossdyke(from: [number, number], to: [number, number]): [number, number][] | null {
  const mid = (FOSS.z0 + FOSS.z1) / 2;
  if (from[1] < mid === to[1] < mid) return null;
  const x = from[0] + ((to[0] - from[0]) * (mid - from[1])) / (to[1] - from[1]);
  if (x > FOSS.x1 + 1.5) return null;
  const [n, s] = BW_ENDS;
  // and on the south side, down the road and round the bend when going on towards the roundabout, clear of the
  // Architecture building
  const south = from[1] < mid ? to : from,
    north = from[1] < mid ? from : to;
  const way: [number, number][] = [...toBwEnd(north, n), ...(south[1] > BW.z1 - 2 ? [s, ...bwDown(south)] : toBwEnd(south, s).reverse())];
  return from[1] < mid ? way : way.reverse();
}
// Down Brayford Way from south of the bridge to the roundabout: round the bend, and over the top of the roundabout's
// ring for anywhere east of it (clear of the tank on its island).
function bwDown(other: [number, number]): [number, number][] {
  return [[BW.x, BW.z1], BW.link.from, ...(other[0] > ROUNDABOUT.x ? [[ROUNDABOUT.x, ROUNDABOUT.z - ROUNDABOUT.ring] as [number, number]] : [])];
}

// Over the Fossdyke by Brayford Way's bridge, down off the north end of it and back beside the ramp (between it and the
// grandstand) to the towpath, then west along the north bank to the inn's terrace.
APPROACH["pyewipe-inn"] = [
  BW_ENDS[1],
  BW_ENDS[0],
  [BW.x - BW.pave - 0.75, BW_ENDS[0][1]],
  [BW.x - BW.pave - 0.75, PYEWIPE.terrace.z0 + 2.5],
  [PYEWIPE.inn.x0 + 8, PYEWIPE.terrace.z1 - 1.8],
];

// Carholme Road (WestCommon.tsx): west off Brayford Way beside the Fossdyke, out to the map's edge, with West Common
// (the place west-common, the old racecourse) on its north side and the racecourse grandstand opposite, on its south
// side. Real Carholme Road runs on from West Parade; here West Parade stops at the foot of the hill and this road
// branches off Brayford Way on the flat ground below it, so the common is level.
const commonPlace = PLACES.find((p) => p.id === "west-common")!;
export const CARHOLME = {
  z: -54,
  half: 3,
  pave: 4.3,
  x0: -299, // the road runs on west past the common and behind the Pyewipe Inn, to the map's edge
  x1: BRAYFORD_WAY.x - BRAYFORD_WAY.pave + 0.2,
  // the grandstand, facing north across the road: its middle, width and depth (solid, see WestCommon.tsx). As in real
  // Lincoln it stands at the town end of the common, on the far side of the road from the course, between the Pyewipe's
  // car park and Brayford Way.
  stand: { x: -151.5, z: -45, w: 24, d: 7.4 },
  // the old course: an oval of worn turf with the winning post on its south side, in the common's own middle
  course: { x: commonPlace.x, z: commonPlace.z, rx: 30, rz: 6.2 },
};
export const CARHOLME_BOXES = [{ x0: CARHOLME.stand.x - CARHOLME.stand.w / 2, x1: CARHOLME.stand.x + CARHOLME.stand.w / 2, z0: CARHOLME.stand.z - CARHOLME.stand.d / 2, z1: CARHOLME.stand.z + CARHOLME.stand.d / 2 },
  // the cars in the little car park beside it to the west (WestCommon.tsx)
  { x0: CARHOLME.stand.x - CARHOLME.stand.w / 2 - 6.6, x1: CARHOLME.stand.x - CARHOLME.stand.w / 2 - 1, z0: CARHOLME.stand.z + 0.1, z1: CARHOLME.stand.z + 2.3 },
  // the brick outbuilding behind the stone block at the east end
  { x0: CARHOLME.stand.x + CARHOLME.stand.w / 2 - 3.9, x1: CARHOLME.stand.x + CARHOLME.stand.w / 2 - 0.5, z0: CARHOLME.stand.z + CARHOLME.stand.d / 2, z1: CARHOLME.stand.z + CARHOLME.stand.d / 2 + 2.6 },
];
const nearCarholme = (x: number, z: number, pad: number) =>
  x < CARHOLME.x1 + pad && z > commonPlace.z - commonPlace.d / 2 - pad && z < CARHOLME.z + CARHOLME.pave + 8 + pad;
// up Brayford Way over the Fossdyke, then west along the road's north pavement to the common
APPROACH["west-common"] = [BW_FOOT, [BW_X, -10], [BW_X, CARHOLME.z], [commonPlace.x, CARHOLME.z - CARHOLME.half - 0.5]];

// Saxilby Road (SaxilbyRoad.tsx) turns north off the end of Carholme Road at the west end of the common (the real A57 runs on
// north-west). The Carholme golf course that stood west of it was taken out.
export const SAXILBY = { x: -254, half: 3, pave: 4.3, z0: -82, z1: CARHOLME.z + CARHOLME.pave };
const onBrayfordWay = ([x, z]: [number, number]) => Math.abs(x - BW.x) < BW.pave + 1 && z > BW.bridge.z1 && z < BW.z1 + 0.5;
// The walk through a chain of points: straight between them, routed as usual only into the first and out of the last.
function chain(pts: [number, number][], routeFirst: boolean): [number, number][] {
  const n = pts.length;
  return pts.slice(1).flatMap((t, i) => [...((i === 0 && routeFirst) || i === n - 2 ? groundCrossings(pts[i], t) : []), ...(i < n - 2 ? [t] : [])]);
}

// Two cannons guarding the castle gate, one either side of the way in, out in front of the gate's towers (in the
// castle's own coordinates).
export const CANNONS = [-3.4, 3.4].map((x) => ({ x, z: castlePlace.d / 2 + 3.4 }));

// Lincoln Castle's bailey, in the castle's own coordinates: x along the East Gate's wall (+x north), z from the back
// wall to the front (+z east, the East Gate on Castle Square). The walls and their towers, the two mottes on the south
// side (Lucy Tower's at the west end, the Observatory Tower's at the east end, as in real Lincoln), and the buildings
// inside are solid; the rest of the bailey is open lawn, reached through the East Gate or the West Gate. The bailey
// is drawn square-cornered: the real one is an irregular four-sided shape.
const CHW = castlePlace.w / 2,
  CHD = castlePlace.d / 2;
// The front wall stands a little in from the front of the plot, so its outer face is clear of the castle footpath
// coming up alongside it; the East Gate's towers stand out from it, either side of the arch.
const FZ = CHD - 0.4;
// The walls are thick enough to walk along the top (the Medieval Wall Walk, see WALL_WALK below): the battlements
// stand along the outer edge, the walkway inside them.
const THICK = 2;
export const CASTLE = {
  hw: CHW,
  hd: CHD,
  front: FZ, // the front wall's middle line
  wall: 5,
  thick: THICK,
  westGate: 7, // where the West Gate sits along the back wall
  lucy: { x: -CHW + 5.5, z: -CHD + 5.5, r: 6.2, h: 3 },
  observatory: { x: -CHW + 5, z: CHD - 5, r: 4.6, h: 2.5 },
  // the round towers at the north corners, Cobb Hall the big one at the north-east; their roofs are on the wall walk,
  // a step up from the walls
  towers: [
    { x: CHW, z: FZ, r: 2.2 },
    { x: CHW, z: -CHD, r: 1.7 },
  ],
  towerTop: 6.2,
  // the steps up to the wall walk, against the front wall's inside just north of the East Gate, climbing north (+x)
  // from the foot at x0 to a landing at the top
  stair: { x0: 4.5, x1: 11, z0: FZ - THICK / 2 - 1.6, z1: FZ - THICK / 2 + 0.15, landing: 1.2 },
  // the East Gate: a tall middle block with the pointed arch through it, between two round-fronted towers that stand
  // out from the wall, with the walkway passing behind them through the middle block
  eastGate: { half: 2.3, open: 1.3, back: FZ - 1.6, face: FZ + 1.4, tower: { x: 2.95, z: FZ + 1.4, r: 1.4, h: 8.8 } },
  // the Victorian prison along the north wall, the Magna Carta Vault beside it, the Crown Court facing the East Gate
  // across the bailey, beside the West Gate
  prison: { x0: CHW - 6.5, x1: CHW - THICK / 2, z0: -3, z1: 7 },
  vault: { x0: CHW - 5, x1: CHW - THICK / 2, z0: -10, z1: -4 },
  court: { x0: -5, x1: 5, z0: -CHD + 2, z1: -CHD + 7.5 },
};
const sq = (x: number, z: number, r: number) => ({ x0: x - r, x1: x + r, z0: z - r, z1: z + r });
const padded = (b: { x0: number; x1: number; z0: number; z1: number }, pad = 0.3) => ({ x0: b.x0 - pad, x1: b.x1 + pad, z0: b.z0 - pad, z1: b.z1 + pad });
const WG = CASTLE.westGate;
const TH = THICK / 2;
const CASTLE_BOXES = [
  // north and south walls
  { x0: CHW - TH, x1: CHW + TH, z0: -CHD, z1: CHD },
  { x0: -CHW - TH, x1: -CHW + TH, z0: -CHD, z1: CHD },
  // back wall either side of the West Gate, its gatehouse a little deeper
  { x0: -CHW, x1: WG - 1.2, z0: -CHD - TH, z1: -CHD + TH },
  { x0: WG + 1.2, x1: CHW, z0: -CHD - TH, z1: -CHD + TH },
  { x0: WG - 2.2, x1: WG - 1.2, z0: -CHD - 1.2, z1: -CHD + 1.2 },
  { x0: WG + 1.2, x1: WG + 2.2, z0: -CHD - 1.2, z1: -CHD + 1.2 },
  // front wall either side of the East Gate, the gatehouse deeper but set back inside the wall line, so the footpath up
  // alongside the wall stays clear
  { x0: -CHW, x1: -1.2, z0: FZ - TH, z1: FZ + TH },
  { x0: 1.2, x1: CHW, z0: FZ - TH, z1: FZ + TH },
  ...[-1, 1].flatMap((s) => {
    const g = CASTLE.eastGate,
      t = g.tower;
    const [a, b] = s < 0 ? [-g.half, -g.open] : [g.open, g.half];
    return [
      { x0: a, x1: b, z0: g.back, z1: g.face },
      { x0: s * t.x - t.r, x1: s * t.x + t.r, z0: t.z - t.r, z1: t.z + t.r },
    ];
  }),
  // round towers at the north corners, Cobb Hall the big one at the north-east (the south corners are the mottes')
  ...CASTLE.towers.map((t) => sq(t.x, t.z, t.r + 0.1)),
  // the mottes, too steep to walk up
  sq(CASTLE.lucy.x, CASTLE.lucy.z, CASTLE.lucy.r * 0.85),
  sq(CASTLE.observatory.x, CASTLE.observatory.z, CASTLE.observatory.r * 0.85),
  CASTLE.prison,
  CASTLE.vault,
  CASTLE.court,
  ...CANNONS.map((c) => ({ x0: c.x - 0.4, x1: c.x + 0.4, z0: c.z - 1, z1: c.z + 1 })),
].map((b) => padded(b));
// Just outside and just inside each gate, in world coordinates, for walks into and out of the bailey.
const castleAt = (x: number, z: number): [number, number] => {
  const b = toWorld(castlePlace, { x0: x, x1: x, z0: z, z1: z });
  return [b.x0, b.z0];
};
const CASTLE_GATES = [
  { out: castleAt(0, CASTLE.eastGate.tower.z + 1.6), in: castleAt(0, FZ - 3) },
  { out: castleAt(WG, -CHD - 2.4), in: castleAt(WG, -CHD + 7.5) }, // in past the Crown Court's front
];
const inBailey = ([x, z]: [number, number]) => x > castle.x0 + 1.5 && x < castle.x1 - 1.5 && z > castle.z0 + 1.5 && z < castle.z1 - 1.5;
// A walk into or out of the bailey goes through whichever gate is nearer the end that's outside.
function throughCastle(route: [number, number][]) {
  const out: [number, number][] = [route[0]];
  for (const b of route.slice(1)) {
    const a = out.at(-1)!;
    if (inBailey(a) !== inBailey(b)) {
      const far = inBailey(a) ? b : a;
      const d = (g: (typeof CASTLE_GATES)[number]) => Math.hypot(g.out[0] - far[0], g.out[1] - far[1]);
      const g = CASTLE_GATES.reduce((m, g) => (d(g) < d(m) ? g : m));
      out.push(...(inBailey(a) ? [g.in, g.out] : [g.out, g.in]));
    }
    out.push(b);
  }
  return out;
}

// The Medieval Wall Walk, right round the top of the castle walls as at the real castle. The Imp is on the ground, on
// the steps or up on the walls (WALL_WALK.level), and each has its own walkable ground: off the steps only at their
// foot, onto the walls only from the landing at the top. Up there the walkway runs along every wall inside the
// battlements, through both gatehouses at that height and over the tops of the two north towers, a step up from the
// walls. All in the castle's own coordinates.
export type WalkLevel = "ground" | "stair" | "wall";
const ST = CASTLE.stair;
const BAND = { in: TH - 0.1, out: -0.1 }; // the walkway, from each wall's centre line: in to near the inner face, out to the battlements
const WALKWAY = [
  { x0: CHW - BAND.in, x1: CHW + BAND.out, z0: -CHD, z1: CHD }, // north wall
  { x0: -CHW - BAND.out, x1: -CHW + BAND.in, z0: -CHD, z1: CHD }, // south wall
  { x0: -CHW, x1: CHW, z0: -CHD - BAND.out, z1: -CHD + BAND.in }, // back wall
  { x0: -CHW, x1: CHW, z0: FZ - BAND.in, z1: FZ + BAND.out }, // front wall
];
export const WALL_WALK = {
  level: "ground" as WalkLevel,
  walkway: WALKWAY,
  // the walkway's middle line round the walls, corner to corner: NE (Cobb Hall), NW, SW (Lucy Tower), SE
  ring: [
    [CHW - 0.5, FZ - 0.5],
    [CHW - 0.5, -CHD + 0.5],
    [-CHW + 0.5, -CHD + 0.5],
    [-CHW + 0.5, FZ - 0.5],
  ] as [number, number][],
};
const toCastle = (x: number, z: number): [number, number] => [castlePlace.z - z, x - castlePlace.x];
const inRect = (b: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
const onWalkway = (x: number, z: number) => WALKWAY.some((b) => inRect(b, x, z)) || CASTLE.towers.some((t) => Math.hypot(x - t.x, z - t.z) < t.r - 0.3);
const onStair = (x: number, z: number) => inRect(ST, x, z);
// How far up the steps (0 at the foot, 1 on the landing), for a point beside them too.
export const stairT = (x: number) => Math.min(1, Math.max(0, (x - ST.x0) / (ST.x1 - ST.landing - ST.x0)));
const smooth = (t: number) => t * t * (3 - 2 * t);
// The walkway's height at a point up on the walls (castle coordinates): the walls' top, stepping up onto a tower's
// roof over the last stretch before it.
export function walkwayY(x: number, z: number) {
  const up = Math.max(0, ...CASTLE.towers.map((t) => 1 - Math.max(0, Math.hypot(x - t.x, z - t.z) - (t.r - 0.2)) / 1.4));
  return CASTLE.wall + (CASTLE.towerTop - CASTLE.wall) * smooth(Math.min(1, up));
}
// How high the Imp stands above the castle's ground at a point on the level it's on.
export function wallWalkY(wx: number, wz: number, level: WalkLevel) {
  if (level === "ground") return 0;
  const [x, z] = toCastle(wx, wz);
  return level === "stair" ? CASTLE.wall * stairT(x) : walkwayY(x, z);
}
// Which level the Imp would be on at a point, coming from the level it's on now, or null if it can't go there.
function walkLevel(wx: number, wz: number, from: WalkLevel, barrier: boolean): WalkLevel | null {
  const [x, z] = toCastle(wx, wz);
  const stair = onStair(x, z),
    t = stairT(x);
  if (from === "ground") {
    if (stair) return t < 0.12 ? "stair" : null; // the steps' side is a solid wall of stone
    return groundBlocked(wx, wz, barrier) ? null : "ground";
  }
  if (from === "stair") {
    if (stair) return "stair";
    if (onWalkway(x, z)) return t > 0.88 ? "wall" : null;
    return t < 0.12 && !groundBlocked(wx, wz, barrier) ? "ground" : null;
  }
  if (onWalkway(x, z)) return "wall";
  return stair && t > 0.88 ? "stair" : null;
}
// After a step: the level the Imp is on now.
export function settleLevel(wx: number, wz: number) {
  WALL_WALK.level = walkLevel(wx, wz, WALL_WALK.level, false) ?? WALL_WALK.level;
  settleBw(wx, wz); // and up onto Brayford Way's bridge, or back down
}
// Points for walks up and down: the foot of the steps (just off them in the bailey), the landing, and onto the walkway.
const STAIR_Z = (ST.z0 + ST.z1) / 2 - 0.2;
const STAIR_FOOT = castleAt(ST.x0 - 0.8, STAIR_Z);
const STAIR_HEAD = castleAt(ST.x1 - ST.landing / 2, STAIR_Z);
const WALL_IN = castleAt(ST.x1 - ST.landing / 2, FZ - 0.5);
// Along the walkway from a to b (both up on the walls, in world coordinates), the shorter way round: the corners
// passed on the way, then b's nearest point on the walkway's middle line.
function alongWalls(a: [number, number], b: [number, number]): [number, number][] {
  const R = WALL_WALK.ring,
    n = R.length;
  const seg = (i: number) => [R[i], R[(i + 1) % n]] as const;
  const lens = R.map((_, i) => {
    const [p, q] = seg(i);
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  const total = lens.reduce((s, l) => s + l, 0);
  const corners = lens.map((_, i) => lens.slice(0, i).reduce((s, l) => s + l, 0));
  // where a point is round the ring, as a distance from the first corner, and its nearest point on it
  const at = (w: [number, number]) => {
    const [x, z] = toCastle(...w);
    let best = { d: Infinity, s: 0, p: R[0] };
    R.forEach((_, i) => {
      const [p, q] = seg(i);
      const t = Math.min(1, Math.max(0, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / (lens[i] * lens[i])));
      const c: [number, number] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const d = Math.hypot(x - c[0], z - c[1]);
      if (d < best.d) best = { d, s: corners[i] + t * lens[i], p: c };
    });
    return best;
  };
  const A = at(a),
    B = at(b);
  const fwd = (B.s - A.s + total) % total;
  const dir = fwd <= total / 2 ? 1 : -1;
  const span = dir > 0 ? fwd : total - fwd;
  const passed = corners
    .map((s, i) => ({ i, k: (dir > 0 ? s - A.s + total : A.s - s + total) % total }))
    .filter((c) => c.k > 0.01 && c.k < span - 0.01)
    .sort((p, q) => p.k - q.k)
    .map((c) => castleAt(...R[c.i]));
  return [...passed, castleAt(...B.p)];
}
// Walks starting up on the walls or on the steps come down the steps first, then on from their foot.
function offWalls(from: [number, number]): [number, number][] {
  if (WALL_WALK.level === "wall") return [...alongWalls(from, WALL_IN), WALL_IN, STAIR_HEAD, STAIR_FOOT];
  if (WALL_WALK.level === "stair") return [STAIR_FOOT];
  return [];
}
// Whether the Imp is up on the walls or the steps, so a walk from here can't set off along a path on the ground.
export const upOnWalls = () => WALL_WALK.level !== "ground";

// The terraced streets east of the south road, down towards the football ground, as in real Lincoln. Canwick Road
// carries on south from the foot of Pelham Bridge. Tentercroft Street (nearest the railway, at the foot of the bridge),
// Portland Street, Monson Street and Scorer Street (just north of the ground) each run east from the south road, across Sincil Bank,
// to Canwick Road. Sincil Bank runs south past the ground's west side, where the turnstiles are. half is the road's
// half width, pave the pavement's outer edge. Each house is in its own coordinates, front (the door) at +z, turned by
// rot to face its street.
export const SIDE = { half: 2.6, pave: 3.3 };
export const CANWICK = { x: (PELHAM.x0 + PELHAM.x1) / 2, half: 3, pave: (PELHAM.x1 - PELHAM.x0) / 2, z0: PELHAM.z1 - 2, z1: SOUTH };
export const SINCIL = { x: 24, z0: 32.4, z1: 160 };
// The fire station and the ambulance station behind the stadium, both facing Canwick Road across a forecourt that runs
// out to its pavement. bays are the z of each bay door along their fronts; lanes are the driving lines' offsets from a
// road's centre (on the left, as in the UK) on Canwick Road and on the narrower streets.
const firePlace = PLACES.find((p) => p.id === "fire-station")!,
  ambPlace = PLACES.find((p) => p.id === "ambulance-station")!;
const fireBox = footprint(firePlace),
  ambBox = footprint(ambPlace);
export const EMERGENCY = {
  front: fireBox.x1, // both fronts line up
  fire: { ...fireBox, bays: [fireBox.z0 + 2.6, fireBox.z0 + 6.6, fireBox.z0 + 10.6] },
  amb: { ...ambBox, bays: [ambBox.z0 + 2.2, ambBox.z0 + 5.8] },
  forecourts: [
    { x0: fireBox.x1, x1: CANWICK.x - CANWICK.pave, z0: fireBox.z0, z1: fireBox.z1 },
    { x0: ambBox.x1, x1: CANWICK.x - CANWICK.pave, z0: ambBox.z0, z1: ambBox.z1 },
  ],
  lane: 1.5,
  sideLane: 1.2,
};
const nearEmergency = (x: number, z: number, pad: number) =>
  [fireBox, ambBox, ...EMERGENCY.forecourts].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
// Tentercroft and Scorer Streets fixed at either end, the four evenly spaced between them.
const STREET_N = 35.75,
  STREET_S = 117,
  SIDE_GAP = (STREET_S - STREET_N) / 3;
export const SIDE_STREETS = ["Tentercroft Street", "Portland Street", "Monson Street", "Scorer Street"].map((name, i) => ({ name, z: STREET_N + i * SIDE_GAP, x0: 0, x1: CANWICK.x }));
// Walks to either come down Canwick Road to the corner of Scorer Street, then across the forecourt, clear of the
// street's terraces.
// down Canwick Road to level with the cemetery's gate
APPROACH["lincoln-cemetery"] = [[CANWICK.x - CANWICK.pave + 0.8, 48.8], [CANWICK.x - CANWICK.pave - 0.8, 48.8]];
APPROACH["fire-station"] = APPROACH["ambulance-station"] = [[CANWICK.x - CANWICK.pave + 0.8, SIDE_STREETS[3].z]];
export const TERRACE = { w: 4.4, d: 4, h: 3.6, gap: 0.1, alley: 2.6 };
const TERRACE_SET = SIDE.pave + 0.3 + TERRACE.d / 2; // from the street's centre line to the middle of a house
type TerraceHouse = { x: number; z: number; rot: number; k: number };
// a row of houses from a to b along a street, with an alley through after every fifth house so the backs can be reached
function terraceRow(a: number, b: number, at: (u: number) => [number, number], rot: number, seed: number): TerraceHouse[] {
  const out: TerraceHouse[] = [];
  for (let u = a, n = 0; u + TERRACE.w <= b; n++) {
    if (n % 6 === 5) {
      u += TERRACE.alley;
      continue;
    }
    const [x, z] = at(u + TERRACE.w / 2);
    out.push({ x, z, rot, k: seed + n });
    u += TERRACE.w + TERRACE.gap;
  }
  return out;
}
const stadiumEnd = stadium.x1 + 3.5; // Scorer Street's south side only has houses past the ground
const ROW_X0 = SINCIL.x + SIDE.pave + 2.4,
  ROW_X1 = CANWICK.x - CANWICK.pave - 0.8;
export const TERRACES: TerraceHouse[] = SIDE_STREETS.flatMap((st, i) => [
  ...terraceRow(ROW_X0, ROW_X1, (x) => [x, st.z - TERRACE_SET], 0, i * 40), // north side, facing south onto the street
  ...terraceRow(st.name === "Scorer Street" ? stadiumEnd : ROW_X0, ROW_X1, (x) => [x, st.z + TERRACE_SET], Math.PI, i * 40 + 20),
  // and a pair along Sincil Bank's east side between this street and the next, facing west
  ...(i < SIDE_STREETS.length - 1
    ? terraceRow(st.z + TERRACE_SET + TERRACE.d / 2 + 1, SIDE_STREETS[i + 1].z - TERRACE_SET - TERRACE.d / 2 - 1, (z) => [SINCIL.x + TERRACE_SET, z], -Math.PI / 2, 200 + i * 10)
    : []),
]);
// Older houses along the streets round the castle, in the same terraced rows: along Westgate's north side from Ellis
// Mill to Bailgate, both sides of the castle on its south side (between Burton Road and Union Road, and from the
// castle's north-east corner to Bailgate), and down Burton Road's west side.
const UP_SET = 0.4 + TERRACE.d / 2;
const millBox = footprint(PLACES.find((p) => p.id === "ellis-mill")!);
const museumBox = footprint(PLACES.find((p) => p.id === "lincs-life")!); // the Museum of Lincolnshire Life, on Burton Road's west side, in place of its terraces
const mintBox = footprint(PLACES.find((p) => p.id === "mint-wall")!);
const towerBox = footprint(PLACES.find((p) => p.id === "water-tower")!); // the Westgate Water Tower, in the row on Westgate's north side // the Mint Wall takes the east end of Westgate's north row
const WG_N = WESTGATE.z - WESTGATE.half - UP_SET,
  WG_S = WESTGATE.z + WESTGATE.half + UP_SET;
// Victorian terraces both sides of West Parade, leaving the castle footpath's crossing clear.
const WP_N = WEST_PARADE.z - WEST_PARADE.half - UP_SET,
  WP_S = WEST_PARADE.z + WEST_PARADE.half + UP_SET;
const DRURY_FOOT = { x0: DRURY.x - DRURY.half - DL_DEEP - 0.3, x1: DRURY.x + DRURY.half + DL_DEEP + 0.3 }; // Drury Lane's foot
export const WEST_PARADE_TERRACES: TerraceHouse[] = [
  ...terraceRow(WP_WEST + 4, PATH_X - 2.5, (x) => [x, WP_N], 0, 400).filter((t) => t.x + TERRACE.w / 2 < DRURY_FOOT.x0 || t.x - TERRACE.w / 2 > DRURY_FOOT.x1),
  // (Michaelgate's foot stands where the next run was)
  ...terraceRow(WP_WEST + 4, PATH_X - 2.5, (x) => [x, WP_S], Math.PI, 460).filter((t) => t.x - TERRACE.w / 2 > BRAYFORD_WAY.x + BRAYFORD_WAY.pave + 0.3), // Brayford Way comes in at its west end
  ...terraceRow(PATH_X + 2.5, -HIGH_ST - 5.5, (x) => [x, WP_S], Math.PI, 500),
];
// Carline Road's terraces, both sides from the edge of the map to Drury Lane (on the south side, to the To Let plot).
const CL_N = CARLINE.z - CARLINE.half - UP_SET,
  CL_S = CARLINE.z + CARLINE.half + UP_SET;
export const WEST_END_TERRACES: TerraceHouse[] = [
  ...terraceRow(-OLD_WEST + 4, DRURY.x - DRURY.half - DL_DEEP - 0.6, (x) => [x, CL_N], 0, 800),
  ...terraceRow(-OLD_WEST + 4, CL_LOT.x0 - 0.4, (x) => [x, CL_S], Math.PI, 840),
];
// Victorian terraces along both sides of Carholme Road between Brayford Way and the common / the grandstand, as on the real
// road; the north side stops at the common's east edge and the south side short of the grandstand.
// (set back behind the pavement, with front gardens and low walls)
const CH_SET = CARHOLME.pave + 1.4 + TERRACE.d / 2;
const CH_N = CARHOLME.z - CH_SET,
  CH_S = CARHOLME.z + CH_SET;
export const CARHOLME_TERRACES: TerraceHouse[] = [
  ...terraceRow(commonPlace.x + commonPlace.w / 2 + 2, CARHOLME.x1 - 3, (x) => [x, CH_N], 0, 900),
  ...terraceRow(CARHOLME.stand.x + CARHOLME.stand.w / 2 + 2, CARHOLME.x1 - 3, (x) => [x, CH_S], Math.PI, 960),
];
// Terraces along Clasketgate, either side of the path down from the Usher Gallery, and along Monks Road: its south
// side all the way out, its north side either side of the Arboretum.
const arbBox = footprint(PLACES.find((p) => p.id === "arboretum")!);
// Inside the Arboretum (Arboretum.tsx): open lawn behind its railings, in through the gates off Monks Road. Gravel
// paths wind past the stone lion on the west side and the pond on the east to the bandstand in the middle, with one
// straight up from the gates, and on up to a bench along the top. Local coordinates from the park's middle, +z south
// towards the gates. A few creatures to spot along the way make up the Arboretum trail.
type Pt = [number, number];
const ARB_HW = (arbBox.x1 - arbBox.x0) / 2,
  ARB_HD = (arbBox.z1 - arbBox.z0) / 2;
const ARB_X = (arbBox.x0 + arbBox.x1) / 2,
  ARB_Z = (arbBox.z0 + arbBox.z1) / 2;
const ARB_BAND: Pt = [0, -5];
const ring = (i: number): Pt => [ARB_BAND[0] + Math.sin((i * Math.PI) / 4) * 3.9, ARB_BAND[1] + Math.cos((i * Math.PI) / 4) * 3.9];
// the path network: named points, and the paths as runs of them
const AP: Record<string, Pt> = {
  gate: [0, ARB_HD - 0.2],
  in: [0, 10.5],
  fork: [0, 7.5],
  w1: [-4, 5.6],
  w2: [-6.8, 2.5],
  w3: [-7, -1.6],
  e1: [4, 5.6],
  e2: [5.6, 2.2],
  e3: [5.6, -1.6],
  top: [0, -10.4],
  tw: [-7, -10.4],
  te: [7, -10.4],
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`r${i}`, ring(i)])),
};
const ARB_RUNS: string[][] = [
  ["gate", "in", "fork", "r0"], // straight up from the gates to the bandstand
  ["fork", "w1", "w2", "w3", "r6"], // round past the lion
  ["fork", "e1", "e2", "e3", "r2"], // round past the pond
  ["r0", "r1", "r2", "r3", "r4", "r5", "r6", "r7", "r0"], // round the bandstand
  ["r4", "top"],
  ["tw", "top", "te"], // along the top, past the bench
];
export const ARBORETUM = {
  x: ARB_X,
  z: ARB_Z,
  hw: ARB_HW,
  hd: ARB_HD,
  gate: 1.8, // half the gateway's width
  band: ARB_BAND,
  lion: { x: -10.2, z: 2.5 },
  pond: { x: 10, z: 2.5, rx: 2.9, rz: 2 },
  bench: { x: -3, z: -11.7 },
  paths: ARB_RUNS.map((r) => r.map((k) => AP[k])),
  // the Bandstand Bell case (cases.ts): clues to find, each picked up by walking within `r` of it, and the old oak with the nest
  case: {
    feather: { x: 1.3, z: -1.5, r: 1.9 },
    oak: { x: -10.5, z: -8.8, r: 3.4 },
  },
  // the Arboretum trail: things to spot, each picked up by walking within `r` of it
  finds: [
    { id: "squirrel", x: -10, z: -4.5, r: 1.9, name: "A grey squirrel", clue: "Something bushy-tailed on the lawn west of the bandstand." },
    { id: "ducks", x: 9.6, z: 2.6, r: 3.6, name: "Ducks on the pond", clue: "Something paddling on the pond." },
    { id: "robin", x: -3, z: -12.05, r: 2.2, name: "A robin on the bench", clue: "Someone resting on the bench along the top path." },
    { id: "hedgehog", x: 11, z: -8.5, r: 1.9, name: "A hedgehog", clue: "Something prickly under the trees in the far north-east corner." },
  ],
};
export const ARB_WORLD = ([x, z]: Pt): Pt => [ARB_X + x, ARB_Z + z];
const segDist = ([px, pz]: Pt, [ax, az]: Pt, [bx, bz]: Pt) => {
  const dx = bx - ax,
    dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
};
export const nearArbPath = (p: Pt, d: number) => ARBORETUM.paths.some((run) => run.slice(1).some((b, i) => segDist(p, run[i], b) < d));
// The trees, in the same local coordinates: kept off the paths and clear of everything else.
export const ARB_TREES: { x: number; z: number; s: number }[] = (() => {
  const A = ARBORETUM;
  const rand = seeded(73);
  const out: { x: number; z: number; s: number }[] = [];
  const clear = (x: number, z: number) =>
    !nearArbPath([x, z], 2) &&
    Math.hypot(x - A.band[0], z - A.band[1]) > 6 &&
    Math.hypot((x - A.pond.x) / (A.pond.rx + 1.6), (z - A.pond.z) / (A.pond.rz + 1.6)) > 1 &&
    Math.hypot(x - A.lion.x, z - A.lion.z) > 2.8 &&
    Math.hypot(x - A.bench.x, z - A.bench.z) > 2.4 &&
    A.finds.every((f) => Math.hypot(x - f.x, z - f.z) > 2.2) &&
    Math.hypot(x - A.case.oak.x, z - A.case.oak.z) > 3 &&
    !(Math.abs(x) < 4 && z > A.hd - 4);
  for (let tries = 0; out.length < 20 && tries < 2000; tries++) {
    const x = -A.hw + 1.6 + rand() * (2 * A.hw - 3.2),
      z = -A.hd + 1.6 + rand() * (2 * A.hd - 3.2);
    if (!clear(x, z) || out.some((t) => Math.hypot(t.x - x, t.z - z) < 3)) continue;
    out.push({ x, z, s: 0.8 + rand() * 0.6 });
  }
  return out;
})();
const ARB_BOXES = (() => {
  const A = ARBORETUM,
    T = 0.2;
  const local = [
    // the railings all round, open at the gates
    { x0: -A.hw - T, x1: A.hw + T, z0: -A.hd - T, z1: -A.hd + T },
    { x0: -A.hw - T, x1: -A.hw + T, z0: -A.hd, z1: A.hd },
    { x0: A.hw - T, x1: A.hw + T, z0: -A.hd, z1: A.hd },
    { x0: -A.hw - T, x1: -A.gate, z0: A.hd - T, z1: A.hd + T },
    { x0: A.gate, x1: A.hw + T, z0: A.hd - T, z1: A.hd + T },
    sq(A.band[0], A.band[1], 2.45), // the bandstand
    { x0: A.lion.x - 1.15, x1: A.lion.x + 1.15, z0: A.lion.z - 0.65, z1: A.lion.z + 0.65 }, // the lion's plinth, side on
    { x0: A.pond.x - A.pond.rx, x1: A.pond.x + A.pond.rx, z0: A.pond.z - A.pond.rz, z1: A.pond.z + A.pond.rz },
    { x0: A.bench.x - 1, x1: A.bench.x + 1, z0: A.bench.z - 0.3, z1: A.bench.z + 0.3 },
    sq(A.case.oak.x, A.case.oak.z, 0.5), // the old oak's trunk
    ...ARB_TREES.map((t) => sq(t.x, t.z, 0.3 * t.s + 0.15)), // trunks only: the Imp can walk under the branches
  ];
  return local.map((b) => ({ x0: ARB_X + b.x0, x1: ARB_X + b.x1, z0: ARB_Z + b.z0, z1: ARB_Z + b.z1 }));
})();
const inPark = ([x, z]: Pt) => x > arbBox.x0 + 0.5 && x < arbBox.x1 - 0.5 && z > arbBox.z0 + 0.5 && z < arbBox.z1 - 0.5;
const PARK_IN = ARB_WORLD(AP.in),
  PARK_OUT = ARB_WORLD([0, ARB_HD + 1.8]);
// The way between two points in the park, along the paths unless it's a straight walk anyway: the points in between.
const ARB_NODES = Object.keys(AP);
const ARB_EDGES = new Map<string, string[]>(ARB_NODES.map((k) => [k, []]));
for (const run of ARB_RUNS)
  run.slice(1).forEach((b, i) => {
    ARB_EDGES.get(run[i])!.push(b);
    ARB_EDGES.get(b)!.push(run[i]);
  });
function parkWay(a: Pt, b: Pt): Pt[] {
  if (clearLine(a, b)) return [];
  const w = (k: string) => ARB_WORLD(AP[k]);
  const d = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const nearest = (p: Pt) => ARB_NODES.filter((k) => clearLine(p, w(k))).sort((k, l) => d(p, w(k)) - d(p, w(l)))[0] ?? ARB_NODES.sort((k, l) => d(p, w(k)) - d(p, w(l)))[0];
  const s = nearest(a),
    t = nearest(b);
  // Dijkstra over the few dozen path points
  const dist = new Map(ARB_NODES.map((k) => [k, Infinity])),
    prev = new Map<string, string>(),
    todo = new Set(ARB_NODES);
  dist.set(s, 0);
  while (todo.size) {
    const u = [...todo].reduce((m, k) => (dist.get(k)! < dist.get(m)! ? k : m));
    todo.delete(u);
    if (u === t) break;
    for (const v of ARB_EDGES.get(u)!) {
      const alt = dist.get(u)! + d(w(u), w(v));
      if (alt < dist.get(v)!) {
        dist.set(v, alt);
        prev.set(v, u);
      }
    }
  }
  const way: string[] = [t];
  while (way[0] !== s) way.unshift(prev.get(way[0])!);
  return way.map(w);
}
// A walk into or out of the Arboretum goes through its gates and along its paths.
function throughPark(route: Pt[]) {
  const out: Pt[] = [route[0]];
  for (const b of route.slice(1)) {
    const a = out.at(-1)!;
    const ia = inPark(a),
      ib = inPark(b);
    if (ia && ib) out.push(...parkWay(a, b));
    else if (ia) out.push(...parkWay(a, PARK_IN), PARK_IN, PARK_OUT);
    else if (ib) out.push(PARK_OUT, PARK_IN, ...parkWay(PARK_IN, b));
    out.push(b);
  }
  return out;
}
// The Theatre Royal takes the corner of Danesgate on the north side, and the Drill Hall the run east of the footpath on
// the south side; the houses carry on from beside them.
const theatreBox = footprint(PLACES.find((p) => p.id === "theatre-royal")!);
const drillBox = footprint(PLACES.find((p) => p.id === "drill-hall")!);
const CG_N = CLASKET.z - CLASKET.half - UP_SET,
  CG_S = CLASKET.z + CLASKET.half + UP_SET;
export const EAST_TERRACES: TerraceHouse[] = [
  ...terraceRow(theatreBox.x1 + 0.6, EAST_PATH_X - 2, (x) => [x, CG_N], 0, 600), // from beside the Theatre Royal, on the corner of Danesgate
  ...terraceRow(EAST_PATH_X + 2, LH.x0 - 3.5, (x) => [x, CG_N], 0, 620),
  ...terraceRow(HIGH_ST + 5.5, EAST_PATH_X - 2, (x) => [x, CG_S], Math.PI, 640),
  ...terraceRow(drillBox.x1 + 0.6, LH.x0 - 0.4, (x) => [x, CG_S], Math.PI, 660), // from beside the Drill Hall
  ...terraceRow(LH.x1 + 0.4, EAST - 1, (x) => [x, CG_S], Math.PI, 680),
  ...terraceRow(LH.x1 + 3.7, arbBox.x0 - 0.5, (x) => [x, CG_N], 0, 720),
  ...terraceRow(arbBox.x1 + 0.5, EAST - 1, (x) => [x, CG_N], 0, 740),
];
// Burton Road's east side, from the north end down to Ellis Mill; the mill and its yard take the rest (houses facing west).
const BURTON_EAST = terraceRow(BURTON.z0 + 1, millBox.z0 - 0.8, (z) => [BURTON.x + BURTON.half + UP_SET, z], -Math.PI / 2, 400);
// Newport, the north road beyond the arch: terraced houses either side, set back behind a verge with street trees, out to the
// cricket ground on the east side (so the east gardens are short). Generic, with no cards.
export const NEWPORT_ROAD = { x0: -4.3, x1: 4.3, z0: MAP_NORTH, z1: -163 };
const NP_W = NEWPORT_ROAD.x1 + 2.2 + TERRACE.d / 2, // from the road's centre line to the middle of a west-side house
  NP_E = NEWPORT_ROAD.x1 + 1.3 + TERRACE.d / 2; // the east side sits closer: the cricket ground's fence is behind
export const NEWPORT_TERRACES: TerraceHouse[] = [
  ...terraceRow(MAP_NORTH + 1, -163.5, (z) => [-NP_W, z], Math.PI / 2, 900), // west side, facing east onto the road
  ...terraceRow(MAP_NORTH + 1, -163.5, (z) => [NP_E, z], -Math.PI / 2, 920), // east side, facing west
];
export const NEWPORT_TREES: [number, number, number][] = [-190, -181, -172].flatMap((z, i): [number, number, number][] => [[-4.9, z + 2.2, 0.85 + 0.1 * i], [4.7, z - 2.4, 0.9 + 0.1 * i]]);
export const CASTLE_TERRACES: TerraceHouse[] = [
  ...terraceRow(millBox.x1 + 2, mintBox.x0 - 0.6, (x) => [x, WG_N], 0, 300).filter((t) => t.x + TERRACE.w / 2 < towerBox.x0 || t.x - TERRACE.w / 2 > towerBox.x1), // the water tower takes two
  ...terraceRow(BURTON.x - BURTON.half, UNION.x - UNION.half - 0.4, (x) => [x, WG_S], Math.PI, 340),
  ...terraceRow(castle.x1 + 3, WESTGATE.x1 - 4.5, (x) => [x, WG_S], Math.PI, 360),
  ...terraceRow(BURTON.z0 + 1, WESTGATE.z + WESTGATE.half, (z) => [BURTON.x - BURTON.half - UP_SET, z], Math.PI / 2, 380).filter((t) => t.z + TERRACE.w / 2 < museumBox.z0 - 0.3 || t.z - TERRACE.w / 2 > museumBox.z1 + 0.3), // the museum takes a run of them
  ...BURTON_EAST,
];
export const terraceBox = (h: TerraceHouse) => {
  const side = Math.abs(Math.sin(h.rot)) > 0.5;
  const [hx, hz] = side ? [TERRACE.d / 2, TERRACE.w / 2] : [TERRACE.w / 2, TERRACE.d / 2];
  return { x0: h.x - hx, x1: h.x + hx, z0: h.z - hz, z1: h.z + hz };
};
// The streets' paved area, for keeping trees off them.
export const SINCIL_PAVED = [
  ...SIDE_STREETS.map((st) => ({ x0: st.x0, x1: st.x1, z0: st.z - SIDE.pave, z1: st.z + SIDE.pave })),
  { x0: SINCIL.x - SIDE.pave, x1: SINCIL.x + SIDE.pave, z0: SINCIL.z0, z1: SINCIL.z1 },
  { x0: CANWICK.x - CANWICK.pave, x1: CANWICK.x + CANWICK.pave, z0: CANWICK.z0, z1: CANWICK.z1 },
];
const nearSincil = (x: number, z: number, pad: number) => [...SINCIL_PAVED, ...TERRACES.map(terraceBox), ...DYKE_RUNS].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);

// The Sincil Dyke: water in stone banks down the west side of Sincil Bank (the street), north up to the railway, east
// behind the station's south platform and on under Pelham Bridge, then north under the railway and the main road to
// join the Witham east of Broadgate, near Stamp End. It goes through a culvert under each road it meets, which is
// where it can be crossed on foot. x is the stretch beside Sincil Bank, z the stretch behind the station, east the
// stretch up to the river.
export const DYKE = { half: 1, x: SINCIL.x - SIDE.pave - 1.4, z: 25.6, east: 100, north: RIVER.z + RIVER.half - 0.4 };
const DYKE_A_GAPS: [number, number][] = [...SIDE_STREETS.map((st): [number, number] => [st.z - SIDE.pave, st.z + SIDE.pave]), [STADIUM_ROAD.z - 4.3, STADIUM_ROAD.z + 4.3]];
const DYKE_C_GAPS: [number, number][] = [
  [-ROAD_EDGE, ROAD_EDGE],
  [RAIL.z - RAIL.fence - 0.3, RAIL.z + RAIL.fence + 0.3],
];
export const DYKE_CULVERTS = { a: DYKE_A_GAPS, c: DYKE_C_GAPS };
// the open water from a to b, broken where gaps cross it
const between = (a: number, b: number, gaps: [number, number][]) => {
  const cuts = [a, ...gaps.flatMap(([g0, g1]) => [g0, g1]), b];
  return Array.from({ length: cuts.length / 2 }, (_, i): [number, number] => [cuts[2 * i], cuts[2 * i + 1]]);
};
const DH = DYKE.half;
export const DYKE_RUNS = [
  ...between(DYKE.z - DH, SOUTH + 6, DYKE_A_GAPS).map(([z0, z1]) => ({ x0: DYKE.x - DH, x1: DYKE.x + DH, z0, z1 })),
  { x0: DYKE.x - DH, x1: DYKE.east + DH, z0: DYKE.z - DH, z1: DYKE.z + DH }, // runs on under Pelham Bridge, high above it
  ...between(DYKE.north, DYKE.z + DH, DYKE_C_GAPS).map(([z0, z1]) => ({ x0: DYKE.east - DH, x1: DYKE.east + DH, z0, z1 })),
];
// Solid like the river's banks, bar under Pelham Bridge, where the Imp walks over it on the deck.
const DYKE_BOXES = DYKE_RUNS.flatMap((r) => {
  const box = { x0: r.x0 - 0.3, x1: r.x1 + 0.3, z0: r.z0 - 0.3, z1: r.z1 + 0.3 };
  if (r.z1 - r.z0 > r.x1 - r.x0) return [box];
  return [
    { ...box, x1: PELHAM.x0 },
    { ...box, x0: PELHAM.x1 },
  ];
});
// Which side of the dyke a point is on: past the stretch beside Sincil Bank (the side streets' east ends, Canwick Road
// and beyond), or past the stretch up to the river (between the main road and the Witham, east of it).
const eastOfA = ([x, z]: [number, number]) => x > DYKE.x && z > DYKE.z + DH;
const eastOfC = ([x, z]: [number, number]) => x > DYKE.east && z > DYKE.north && z < RAIL.z;
// Leaving one of those for anywhere else: over the dyke at the culvert that's least out of the way first.
// Along its street to the culvert (the stadium road's only for the ground's own entrance side), then over.
function leaveDyke(p: [number, number], other: [number, number]): [number, number][] {
  if (eastOfA(p) && !eastOfA(other)) {
    const oz = Math.max(other[1], DYKE.z);
    const ways = DYKE_A_WAYS.filter((c) => c !== STADIUM_ROAD.z || p[0] < stadium.x0 + 1);
    const c = ways.reduce((m, c) => (2 * Math.abs(p[1] - c) + Math.abs(oz - c) < 2 * Math.abs(p[1] - m) + Math.abs(oz - m) ? c : m));
    const along: [number, number][] = p[0] > DYKE.x + 3.5 && Math.abs(p[1] - c) > 0.5 ? [[p[0], c]] : [];
    return [...along, [DYKE.x + 3, c], [DYKE.x - 3, c], [0, c]]; // and out onto the south road
  }
  if (eastOfC(p) && !eastOfC(other))
    return [
      [DYKE.east + 3, 0],
      [DYKE.east - 3, 0],
    ];
  return [];
}
// Waypoints round the dyke: a walk that would still cross it away from a culvert goes over the nearest one instead.
const DYKE_A_WAYS = DYKE_A_GAPS.map(([g0, g1]) => (g0 + g1) / 2);
function aroundDyke(route: [number, number][]) {
  const out: [number, number][] = [route[0]];
  const cross = (a: [number, number], b: [number, number], x: number) => a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
  for (const b of route.slice(1)) {
    const a = out.at(-1)!;
    if ((a[0] - DYKE.x) * (b[0] - DYKE.x) < 0) {
      const z = cross(a, b, DYKE.x);
      if (z > DYKE.z - DH - 0.5 && !DYKE_A_GAPS.some(([g0, g1]) => z > g0 + 0.6 && z < g1 - 0.6)) {
        const c = DYKE_A_WAYS.reduce((m, c) => (Math.abs(a[1] - c) + Math.abs(b[1] - c) < Math.abs(a[1] - m) + Math.abs(b[1] - m) ? c : m));
        const s = Math.sign(a[0] - DYKE.x);
        out.push([DYKE.x + s * 3, c], [DYKE.x - s * 3, c]);
      }
    }
    if ((a[0] - DYKE.east) * (b[0] - DYKE.east) < 0) {
      const z = cross(a, b, DYKE.east);
      if (z > DYKE.north - 0.5 && z < DYKE.z + DH + 0.5 && Math.abs(z) > ROAD_EDGE - 0.6) {
        const s = Math.sign(a[0] - DYKE.east);
        out.push([DYKE.east + s * 3, 0], [DYKE.east - s * 3, 0]);
      }
    }
    out.push(b);
  }
  return out;
}

// Lindum Sports Club's ground north of Newport Arch (CricketGround.tsx) keeps its own solid parts in EXTRA_BOXES.
const NF_AREA = { x0: 11, x1: 76, z0: NORTH, z1: -143 }; // kept clear of trees

// The seasonal market adds its own solid parts while it's in town (MoreLandmarks.tsx).
const boxes = PLACES.filter((p) => !["tank", "gate", "arch", "market", "gatehouse", "lawn", "retailpark", "cricket", "countrypark", "common", "golf", "gatearch", "cemetery"].includes(p.kind ?? "shop")).flatMap((p) => {
  const f = footprint(p);
  if (p.kind === "lot") {
    // only the signboard at the back of the plot is solid
    const back = -p.d / 2 + 1,
      side = Math.abs(Math.sin(p.rot)) > 0.5;
    const xs = p.x + Math.sin(p.rot) * back,
      zs = p.z + Math.cos(p.rot) * back,
      [hx, hz] = side ? [0.6, 1.6] : [1.6, 0.6];
    return [{ x0: xs - hx, x1: xs + hx, z0: zs - hz, z1: zs + hz }];
  }
  if (p.kind === "hill") return LINDUM.houses.map(lindumBox); // the road is open, its houses solid
  if (p.kind === "flyover") return PELHAM_PARAPETS;
  if (p.kind === "street") {
    // two rows of houses with a walkable lane between them
    return streetHouses(p).map((h) => ({
      x0: p.x + h.x - STREET_ROW / 2,
      x1: p.x + h.x + STREET_ROW / 2,
      z0: p.z + h.z - h.len / 2,
      z1: p.z + h.z + h.len / 2,
    }));
  }
  if (p.kind === "water") {
    // (the canal runs on under Brayford Way's bridge: up on its deck, bwBlocked has the say)
    return Object.values(BRAYFORD).map((b) => ({ x0: p.x + b.x0, x1: p.x + b.x1, z0: p.z + b.z0, z1: p.z + b.z1 }));
  }
  if (p.kind === "roadbridge") return BW_PIER_BOXES; // the piers under the deck (its parapets and ramps in bwBlocked)
  if (p.kind === "inn") return [{ x0: f.x0 - 0.2, x1: f.x1 + 0.2, z0: f.z0 - 0.2, z1: f.z1 + 0.2 }, { x0: PYEWIPE.lodge.x0 - 0.2, x1: PYEWIPE.lodge.x1 + 0.2, z0: PYEWIPE.lodge.z0 - 0.2, z1: PYEWIPE.lodge.z1 + 0.2 }]; // the inn and its lodge
  if (p.kind === "castle") return CASTLE_BOXES.map((b) => toWorld(p, b)); // the bailey's open, its walls and buildings solid
  if (p.kind === "temple") return [{ x0: f.x0 - 0.2, x1: f.x1 + 0.2, z0: f.z0 - 0.2, z1: f.z1 + 0.2 }, ...TG_BOXES]; // and the gardens' walls, beds, benches and trees
  if (p.kind === "park") return ARB_BOXES; // the lawn's open, its railings, bandstand, lion, pond, bench and tree trunks solid
  if (p.kind === "stcatherines") return []; // its island is a circle, in groundBlocked
  if (p.kind === "waddington") return WAD_BOXES;
  if (p.kind === "oldhouse") return [f]; // fills its plot in the row exactly, like the houses either side
  if (p.kind === "airfield") {
    // the runway and apron are walkable; the buildings, the cars and the fence are solid (the parked jet only while it's
    // there, in blocked)
    const cars = AIRFIELD.cars.map((c) => ({ x0: c.x - AIRFIELD_CAR.len / 2, x1: c.x + AIRFIELD_CAR.len / 2, z0: c.z - AIRFIELD_CAR.w / 2, z1: c.z + AIRFIELD_CAR.w / 2 }));
    return [AIRFIELD.hangar, AIRFIELD.tower, AIRFIELD.heritage, AIRFIELD.guard, ...cars, ...AIRFIELD_FENCE].map((b) => toWorld(p, b));
  }
  return [{ x0: f.x0 - 0.4, x1: f.x1 + 0.4, z0: f.z0 - 0.4, z1: f.z1 + 0.4 }];
}).concat(HOUSES.map((h) => ({ x0: h.x - HOUSE.d / 2, x1: h.x + HOUSE.d / 2, z0: h.z - HOUSE.w / 2, z1: h.z + HOUSE.w / 2 })), SHOPFRONTS.map((h) => ({ x0: h.x - h.deep / 2, x1: h.x + h.deep / 2, z0: h.z - h.len / 2, z1: h.z + h.len / 2 })), STALLS.map((s) => ({ x0: s.x - STALL.w / 2, x1: s.x + STALL.w / 2, z0: s.z - STALL.d / 2, z1: s.z + STALL.d / 2 })), WHARF_BARS.map(barBox), ST_MARKS.units.map(barBox), TERRACES.map(terraceBox), NEWPORT_TERRACES.map(terraceBox), CASTLE_TERRACES.map(terraceBox), WEST_PARADE_TERRACES.map(terraceBox), WEST_END_TERRACES.map(terraceBox), CARHOLME_TERRACES.map(terraceBox), DRURY_FRONTS.map(danesBox), EAST_TERRACES.map(terraceBox), SQUARE_FRONTS.map(frontBox), DANES_FRONTS.map(danesBox), MICHAEL_FRONTS.map(danesBox), TRITTON_BOXES, HARTSHOLME_BOXES, STONEBOW_PIERS, NEWPORT_PIERS, EXCHEQUER_BOXES, MINSTER.south.map(yardBox), [...MINSTER.closeWest, MINSTER.deanery, MINSTER.chancery, ...MINSTER.east].map(yardBox), RIVER_BOXES, WITHAM_BOXES, RAIL_FENCES, STATION_BOXES, DYKE_BOXES);

const HIGH_STREET = { x0: -HIGH_ST, x1: HIGH_ST, z0: hill.z1, z1: -4.3 };
const onRoad = (x: number, z: number) =>
  Math.abs(x) < 7 ||
  (Math.abs(z) < 7 && x > -BOUND && x < EAST) ||
  (Math.abs(z - STADIUM_ROAD.z) < 7 && x < STADIUM_ROAD.x1) ||
  (Math.abs(z - AIRFIELD_ROAD.z) < 7 && x > AIRFIELD_ROAD.x0) ||
  Math.abs(z - RAIL.z) < RAIL.fence + 2 ||
  [CLOSE, BAILGATE, HIGH_STREET, ...CORNHILL, ...STONEBOW_STREETS, WHARF, WHARF_EAST, BUS_STATION.kerb, ...BUS_STATION.tarmac, ...STONEBOW_PIERS, ...NEWPORT_PIERS, ...EXCHEQUER_BOXES, MINSTER.forecourt, MINSTER.lawn, ...LINDUM_ROADBOXES, GREETWELL, LINDUM.broadgate, LINDUM.link, flyover, ...RIVER_BOXES, ...WITHAM_RUNS, WHARF_EAST_SOUTH, ST_MARKS.street, WEST_BANK, ...ST_MARKS.units.map(barBox), ...FOOTPATHS.filter((f) => f !== LANDMARK_PATHS[0] && f !== LANDMARK_PATHS[2]), ...OLD_MILL_PATHS, OLD_IBCC_PATH, OLD_MONKS_PATH, TITANIC_PARK, ...STATION.platforms.map((pl) => ({ ...pl, x0: STATION.x0, x1: STATION.x1 }))].some((f) => x > f.x0 - 2 && x < f.x1 + 2 && z > f.z0 - 2 && z < f.z1 + 2);
const nearBuilding = (x: number, z: number, pad: number) =>
  (x > NF_AREA.x0 - pad && x < NF_AREA.x1 + pad && z > NF_AREA.z0 - pad && z < NF_AREA.z1 + pad) ||
  HOUSES.some((h) => Math.abs(x - h.x) < HOUSE.d / 2 + pad && Math.abs(z - h.z) < HOUSE.w / 2 + pad) ||
  ALL_SHOPFRONTS.some((h) => Math.abs(x - h.x) < h.deep / 2 + pad && Math.abs(z - h.z) < h.len / 2 + pad) || // (with the one that made way for the passage to Waterside, so the trees stay put)
  SQUARE_FRONTS.map(frontBox).some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) ||
  [DANES_ROAD, ...DANES_FRONTS.map(danesBox)].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) ||
  [...[...WHARF_BARS, ...ST_MARKS.units].map(barBox), ...MINSTER.south.map(yardBox), ...LINDUM.houses.map(lindumBox), OLD_BAILGATE_WEST, OLD_HIGH_ST_TOP, OLD_CLASKET_SHOP].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) ||
  PLACES.some((p) => {
    if (p.id.startsWith("tritton-") || EMERGENCY_IDS.includes(p.id) || LATER_IDS.includes(p.id)) return false; // added later, and cleared of trees afterwards instead
    const f = p.kind === "airfield" ? OLD_AIRFIELD : p.id === "ellis-mill" ? OLD_MILL : p.id === "arboretum" ? OLD_ARBORETUM : p.id === "ibcc" ? OLD_IBCC : footprint(p); // the airfield grew later, the mill moved; as for Tritton
    const door = p.kind === "lot" ? 0 : 4; // keep the approach to each entrance clear
    const side = p.id === "arboretum" || Math.abs(Math.sin(p.rot)) > 0.5; // entrance on an east or west face (the Arboretum's was, before it moved)
    const dx = side ? door : 0,
      dz = side ? 0 : door;
    return x > f.x0 - pad - dx && x < f.x1 + pad + dx && z > f.z0 - pad - dz && z < f.z1 + pad + dz;
  });

// Trees scattered everywhere that isn't road, building or doorway. The first lot are laid out as they were before the
// map was widened west (so they haven't moved), then a second lot fill the new strip.
const OLD_BOUND = 76;
const EMERGENCY_IDS = ["fire-station", "ambulance-station"];
// The Theatre Royal, the Mint Wall, the Drill Hall, the Central Library, the two Labs shops, Agent Parrot and MTDbadger, and Michaelgate's plot came later still.
const LATER_IDS = ["theatre-royal", "mint-wall", "drill-hall", "central-library", "agent-report-card", "cheap-first", "agent-parrot", "mtdbadger", "tolet-michaelgate", "temple-gardens", "tolet-carline-road", "raf-waddington", "st-catherines", "brayford-way", "water-tower", "east-gate", "tolet-north-road", "lindum-sports", "roman-wall", "hmp-lincoln", "titanic-works", "pyewipe-inn", "west-common", "canwick-golf"];
LATER_IDS.push("lincs-life", "st-mary-wigford", "central-market", "st-peter-gowts", "pottergate-arch", "tennyson-statue", "greyfriars", "lincoln-cemetery"); // the Museum of Lincolnshire Life came later too
// (a few of the first lot landed in Brayford Pool itself)
const inPool = (x: number, z: number) => {
  const p = PLACES.find((q) => q.kind === "water")!;
  return [BRAYFORD.water, BRAYFORD.canal].some((b) => x > p.x + b.x0 - 1.5 && x < p.x + b.x1 + 1.5 && z > p.z + b.z0 - 1.5 && z < p.z + b.z1 + 1.5);
};
const nearLater = (x: number, z: number, pad: number) => LATER_IDS.map((id) => footprint(PLACES.find((p) => p.id === id)!)).some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
const OLD_AIRFIELD = { x0: -59, x1: -29, z0: 126, z1: 154 };
// The Bomber Command Centre stood in the south-east corner, where RAF Waddington is now, its path in off Canwick Road.
const OLD_IBCC = { x0: 104, x1: 120, z0: 117, z1: 131 };
const nearIbcc = (x: number, z: number, pad: number) => {
  const b = footprint(PLACES.find((p) => p.id === "ibcc")!);
  return x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad;
};
// Canwick Park Golf Course's third hole runs south along the east side of the Bomber Command Centre (CanwickGolf.tsx); no trees there.
export const GOLF_EXTRA = { x0: 123.5, x1: 139.6, z0: 56, z1: 96.5 };
const nearGolf = (x: number, z: number, pad: number) => x > GOLF_EXTRA.x0 - pad && x < GOLF_EXTRA.x1 + pad && z > GOLF_EXTRA.z0 - pad && z < GOLF_EXTRA.z1 + pad;
const OLD_IBCC_PATH = { x0: CANWICK_EAST, x1: 113, z0: 114.2, z1: 116.2 };
// Ellis Mill stood a little further south, and Bailgate's west shops ran on north past where Westgate now comes in.
const OLD_MILL = { x0: -65, x1: -59, z0: -155, z1: -149 };
const OLD_MILL_PATHS = [
  { x0: PATH_X + 4, x1: PATH_X + 6, z0: -148.2, z1: castlePlace.z - 4 },
  { x0: -63, x1: PATH_X + 4, z0: -148.2, z1: -146.2 },
];
const OLD_BAILGATE_WEST = { x0: -8.3, x1: -4.3, z0: -151.8, z1: -130 };
// Monks Road was a footpath, the Arboretum stood south of it facing west, and a shop stood where Clasketgate comes in.
// The Titanic Works' car park, on its north side, between it and the river (the works face north, rot PI).
const titanicBox = footprint(PLACES.find((p) => p.id === "titanic-works")!);
export const TITANIC_PARK = { x0: titanicBox.x0, x1: titanicBox.x1, z0: titanicBox.z0 - 7.2, z1: titanicBox.z0 - 0.2 };
const OLD_MONKS_PATH = { x0: 48, x1: 106.2, z0: -51, z1: -49 };
const OLD_ARBORETUM = { x0: 107, x1: 133, z0: -65, z1: -35 };
const OLD_CLASKET_SHOP = { x0: HIGH_ST, x1: HIGH_ST + 5, z0: -58, z1: -53.8 };
export const EAST_ROADS = [
  { x0: CLASKET.x0, x1: CLASKET.x1, z0: CLASKET.z - CLASKET.half, z1: CLASKET.z + CLASKET.half },
  { x0: MONKS.x0, x1: MONKS.x1, z0: MONKS.z - MONKS.half, z1: MONKS.z + MONKS.half },
];
const nearNewport = (x: number, z: number, pad: number) =>
  [NEWPORT_ROAD, ...NEWPORT_TERRACES.map(terraceBox)].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
const nearEastStreets = (x: number, z: number, pad: number) =>
  [...EAST_ROADS, ...EAST_TERRACES.map(terraceBox), footprint(PLACES.find((p) => p.id === "arboretum")!)].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
const OLD_HIGH_ST_TOP = { x0: -HIGH_ST - 5, x1: -HIGH_ST, z0: -76, z1: -76 + WP_SHOP }; // the shop West Parade replaced
const WP_ROAD = { x0: WEST_PARADE.x0, x1: WEST_PARADE.x1, z0: WEST_PARADE.z - WEST_PARADE.half, z1: WEST_PARADE.z + WEST_PARADE.half };
const nearWestParade = (x: number, z: number, pad: number) =>
  [WP_ROAD, ...WEST_PARADE_TERRACES.map(terraceBox)].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
const nearMinsterMore = (x: number, z: number, pad: number) =>
  [...MINSTER.closeWest, MINSTER.deanery, MINSTER.chancery, ...MINSTER.east].map(yardBox).concat(MINSTER.grounds).some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
const nearCastleStreets = (x: number, z: number, pad: number) =>
  [...CASTLE_ROADS, ...CASTLE_TERRACES.map(terraceBox), ...LANDMARK_PATHS, millBox].some((b) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad);
// West Common's few trees: a ragged line along its north edge and a clump or two by the Fossdyke, clear of the road, the course and the grandstand.
function westCommonTrees() {
  const rand = seeded(91);
  const out: [number, number, number][] = [];
  for (let x = commonPlace.x - commonPlace.w / 2 + 5; x < commonPlace.x + commonPlace.w / 2 - 3; x += 9 + rand() * 7) out.push([x, commonPlace.z - commonPlace.d / 2 + 0.6 + rand() * 1.6, 0.9 + (out.length % 4) * 0.14]);
  [[-216, -40], [-205, -38.5], [-161, -38.5], [-154, -39], [-221, -62]].forEach(([x, z]) => out.push([x, z, 1 + (out.length % 3) * 0.12]));
  return out.filter(([, z]) => !(Math.abs(z - CARHOLME.z) < CARHOLME.pave + 1));
}
// Hartsholme's woods (HartsholmeWoods.tsx): oaks, birches and pines, thick round the park's edges and thinner inside, with
// willows along the lake shore. Kept clear of the lake and the path round it, the café, the gate path, the glade, the campsite,
// the woodland paths and the picnic lawn. Only their trunks are solid, so the Imp can slip between them.
function distToTrail(x: number, z: number) {
  let d = Infinity;
  for (const t of HARTSHOLME.trails)
    for (let i = 1; i < t.length; i++) {
      const [ax, az] = t[i - 1],
        [bx, bz] = t[i];
      const dx = bx - ax,
        dz = bz - az;
      const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      d = Math.min(d, Math.hypot(x - (ax + dx * k), z - (az + dz * k)));
    }
  return d;
}
const GATE_PATH_W = lakeSpan(HARTSHOLME.lane.z)[1]; // where the path in from the gate meets the lake
// Whether a point in the park is free for a tree or undergrowth, `pad` clear of everything kept open.
export function woodsClear(x: number, z: number, pad: number) {
  const { cafe, lane, glade, camp, x0, x1, z0, z1 } = HARTSHOLME;
  if (x < x0 + 0.8 || x > x1 - 0.8 || z < z0 + 0.8 || z > z1 - 0.8) return false;
  if (lakeDist(x, z) < 3.8 + pad) return false; // the lake and the path round it
  if (x > cafe.x0 - 4 - pad && x < cafe.x1 + 4 + pad && z > cafe.z0 - 4 - pad && z < cafe.z1 + 11 + pad) return false; // the café, its tables and its path
  if (Math.abs(z - lane.z) < 2.2 + pad && x > GATE_PATH_W) return false; // the path in from the gate
  if (x > x1 - 16 - pad && z > lane.z - 9 - pad && z < lane.z + 2.5 + pad) return false; // the lawn inside the gate
  if (x > x1 - 16 - pad && x < x1 - 6 + pad && z > z0 + 5 - pad && z < z0 + 13 + pad) return false; // the picnic spot
  if (Math.hypot(x - glade.x, z - glade.z) < glade.r + pad) return false;
  if (x > camp.x0 - pad && x < camp.x1 + pad && z > camp.z0 - pad && z < camp.z1 + pad) return false;
  if (distToTrail(x, z) < 1.6 + pad) return false;
  if (HARTSHOLME.benches.some((b) => Math.hypot(x - b.x, z - b.z) < 1.8 + pad)) return false;
  return true;
}
export type WoodTree = { kind: "oak" | "birch" | "pine" | "willow"; x: number; z: number; s: number };
export const HARTSHOLME_WOODS: WoodTree[] = (() => {
  const { lake, bridge, lane, x0, x1, z0, z1 } = HARTSHOLME;
  const rand = seeded(77);
  const out: WoodTree[] = [];
  const near = (x: number, z: number, d: number) => out.some((t) => Math.hypot(t.x - x, t.z - z) < d);
  // willows round the shore, just beyond the path, leaving the bridge ends and the gate path open
  for (let a = 0; a < Math.PI * 2; a += 0.21) {
    let x = lake.x,
      z = lake.z;
    for (let r = 0; r < 40; r += 0.2) {
      x = lake.x + Math.cos(a) * r * 0.6;
      z = lake.z + Math.sin(a) * r;
      if (lakeDist(x, z) > 6) break;
    }
    if (Math.abs(z - (bridge.z0 + bridge.z1) / 2) < 4.5 || Math.abs(z - lane.z) < 4) continue;
    if (x < x0 + 1 || x > x1 - 1 || z < z0 + 1 || z > z1 - 1 || near(x, z, 4) || rand() < 0.15) continue;
    if (!woodsClear(x, z, -0.9)) continue;
    out.push({ kind: "willow", x, z, s: 0.9 + rand() * 0.3 });
  }
  for (let tries = 0; out.length < 230 && tries < 9000; tries++) {
    const x = x0 + 1 + rand() * (x1 - x0 - 2),
      z = z0 + 1 + rand() * (z1 - z0 - 2);
    const edge = Math.min(x - x0, x1 - x, z - z0, z1 - z);
    if (rand() > (edge < 10 ? 1 : 0.5)) continue;
    if (!woodsClear(x, z, 1.3) || near(x, z, 2.3)) continue; // crowns kept off the paths, where street view's eyes are
    const r = rand();
    out.push({ kind: r < 0.42 ? "oak" : r < 0.72 ? "birch" : "pine", x, z, s: 0.8 + rand() * 0.45 });
  }
  return out;
})();
const WOOD_CIRCLES = HARTSHOLME_WOODS.map((t) => ({ cx: t.x, cz: t.z, r: (t.kind === "birch" ? 0.18 : 0.3) * t.s + 0.25 }));

export const TREES: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  const free = (x: number, z: number) =>
    !onRoad(x, z) && !nearBuilding(x, z, 3) && Math.hypot(x - ROUNDABOUT.x, z - ROUNDABOUT.z) >= ROUNDABOUT.edge + 2 && !out.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 5);
  const rand = seeded(11);
  for (let tries = 0; out.length < 140 && tries < 6000; tries++) {
    const x = -OLD_BOUND + 3 + rand() * (OLD_BOUND + EAST - 6),
      z = NORTH + 3 + rand() * (SOUTH - NORTH - 6);
    if (free(x, z)) out.push([x, z, 0.85 + (out.length % 4) * 0.12]);
  }
  const west = seeded(12);
  for (let tries = 0, n = 0; n < 30 && tries < 3000; tries++) {
    const x = -OLD_WEST + 3 + west() * (OLD_WEST - OLD_BOUND),
      z = NORTH + 3 + west() * (SOUTH - NORTH - 6);
    if (free(x, z)) {
      out.push([x, z, 0.85 + (n % 4) * 0.12]);
      n++;
    }
  }
  // the streets down to Sincil Bank came later: the trees already there stay put, bar any in their way
  return [...out.filter(([x, z]) => !nearSincil(x, z, 2) && !nearTritton(x, z, 2) && !nearAirfield(x, z, 3.5) && !nearEmergency(x, z, 2) && !nearCastleStreets(x, z, 2) && !nearMinsterMore(x, z, 2) && !nearWestParade(x, z, 2) && !nearEastStreets(x, z, 2) && !nearNewport(x, z, 2) && !nearMichael(x, z, 2) && Math.hypot(x - ST_CATHERINES.x, z - ST_CATHERINES.z) > ST_CATHERINES.edge + 2 && !nearBrayfordWay(x, z, 2) && !nearCarholme(x, z, 2) && !nearWestEnd(x, z, 2) && !inPool(x, z) && !inTempleGardens(x, z, 1.5) && !nearLater(x, z, 3.5) && !nearIbcc(x, z, 3.5) && !nearGolf(x, z, 2) && !nearFarm(x, z, 2.5)), ...YARD_TREES, ...NEWPORT_TREES, ...westCommonTrees()];
})();

const circles = [...TREES.map(([cx, cz, s]) => ({ cx, cz, r: 0.7 * s + 0.5 })), ...WOOD_CIRCLES];

// Solid boxes that come and go while the town is up, like a visitor's own shop built on a plot, by id.
export const EXTRA_BOXES = new Map<string, { x0: number; x1: number; z0: number; z1: number }>();
// The Old Cemetery on Canwick Road (Cemetery.tsx): its walls (the gate in the east side, onto the road) and two chapels are
// solid, the ground inside is open.
{
  const cp = PLACES.find((p) => p.id === "lincoln-cemetery")!,
    f = footprint(cp),
    t = 0.5,
    gate = 1.5;
  EXTRA_BOXES.set("cemetery-n", { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z0 + t });
  EXTRA_BOXES.set("cemetery-s", { x0: f.x0, x1: f.x1, z0: f.z1 - t, z1: f.z1 });
  EXTRA_BOXES.set("cemetery-w", { x0: f.x0, x1: f.x0 + t, z0: f.z0, z1: f.z1 });
  EXTRA_BOXES.set("cemetery-ne", { x0: f.x1 - t, x1: f.x1, z0: f.z0, z1: cp.z - gate });
  EXTRA_BOXES.set("cemetery-se", { x0: f.x1 - t, x1: f.x1, z0: cp.z + gate, z1: f.z1 });
  for (const s of [-1, 1]) EXTRA_BOXES.set(`cemetery-chapel${s}`, { x0: f.x1 - 5.7, x1: f.x1 - 2.3, z0: cp.z + s * 3.2 - 1.7, z1: cp.z + s * 3.2 + 1.7 });
}
// Pottergate Arch (OldStone.tsx): the piers either side of the opening are solid, the opening itself is open.
{
  const a = footprint(PLACES.find((p) => p.id === "pottergate-arch")!),
    mid = (a.z0 + a.z1) / 2;
  EXTRA_BOXES.set("pottergate-n", { x0: a.x0, x1: a.x1, z0: a.z0, z1: mid - 1 });
  EXTRA_BOXES.set("pottergate-s", { x0: a.x0, x1: a.x1, z0: mid + 1, z1: a.z1 });
}

// barrier: whether the level crossing counts as blocked while its barriers are down.
// Whether the Imp can't stand at a point, on the level it's on (the ground, the castle's steps or its walls).
export function blocked(x: number, z: number, barrier = true, level = WALL_WALK.level, up = BW_LEVEL.up) {
  const bw = bwBlocked(x, z, up);
  if (bw !== null) return bw;
  return walkLevel(x, z, level, barrier) === null;
}
function groundBlocked(x: number, z: number, barrier: boolean) {
  if (barrier && atBarrier(x, z)) return true;
  if (WAD_STATE.parked && wadJetAt(x, z)) return true;
  if (AIRFIELD_STATE.parked && x > STAND_BOX.x0 && x < STAND_BOX.x1 && z > STAND_BOX.z0 && z < STAND_BOX.z1) return true;
  if (x < -BOUND || x > EAST || z > SOUTH || z < MAP_NORTH) return true;
  if (Math.hypot(x - ROUNDABOUT.x, z - ROUNDABOUT.z) < ROUNDABOUT.island) return true;
  if (Math.hypot(x - ST_CATHERINES.x, z - ST_CATHERINES.z) < ST_CATHERINES.island) return true;
  for (const c of circles) if (Math.hypot(x - c.cx, z - c.cz) < c.r) return true;
  for (const b of boxes) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
  for (const b of EXTRA_BOXES.values()) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
  return false;
}

// Whether the Imp could walk straight from a to b without running into anything (it's checked only at its centre).
export function clearLine([ax, az]: [number, number], [bx, bz]: [number, number]) {
  const len = Math.hypot(bx - ax, bz - az);
  if (len < 0.01) return true;
  const ux = (bx - ax) / len,
    uz = (bz - az) / len;
  for (let t = 0; t <= len; t += 0.4) if (blocked(ax + ux * t, az + uz * t, false)) return false;
  return true;
}
