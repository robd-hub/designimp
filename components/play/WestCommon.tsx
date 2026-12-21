"use client";

import type { Place } from "./places";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CARHOLME, CARHOLME_BOXES, CARHOLME_TERRACES, EXTRA_BOXES } from "./colliders";
import { Part, geo, toon, LAMP } from "./toon";
import { TERRACE } from "./colliders";
import { Strip } from "./terrain";
import { placeEvents } from "./store";
import { todaysEvents, RACE_EVERY } from "./events";
import { Sign, useSign } from "./MoreLandmarks";
import { Instances, NameSign, TerraceHouses, type Item } from "./SincilStreets";

// Carholme Road and West Common (the place west-common): the road runs west off Brayford Way beside the Fossdyke to the map's
// edge. On its north side is the common, the old Lincoln racecourse: open grass, the worn oval of the old course with its
// winning post, a golf green with a flag, a few trees and some horses grazing; opposite, on the south side, stands the
// racecourse grandstand, facing north across the road to the course. Stylised and made up, not a plan of the real common.
// The place is the strip of common north of the road and its local origin is the middle of it; the road is drawn by
// CarholmeRoad (mounted from Town.tsx, like Brayford Way) and the grandstand is solid through EXTRA_BOXES.
const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const LINE = 0xf2d06b;
const POLE = 0x2b2633;
const BRICK = 0xb5694f;
const WORN = 0xc2c37a;
const PATH = 0xd9c9a3;
const WHITE = 0xf6f3ea;

const C = CARHOLME;
const len = C.x1 - C.x0;
const midX = (C.x0 + C.x1) / 2;
const LAMPS = Array.from({ length: Math.floor(len / 14) }, (_, i) => C.x1 - 8 - i * 14);
const POLES = LAMPS.map((x, i): Item => ({ at: [x, 1.6, C.z + (i % 2 ? 1 : -1) * (C.half + 0.6)], rot: 0 }));
const BULBS = LAMPS.map((x, i): Item => ({ at: [x, 3.3, C.z + (i % 2 ? 1 : -1) * (C.half + 0.6)], rot: 0 }));
const DASHES = Array.from({ length: Math.floor(len / 4) }, (_, i): Item => ({ at: [C.x0 + 2 + i * 4, 0.06, C.z], rot: 0 }));

// Rob's reference (Carholme Road's real terraces): white bay windows, low brick front walls, hedges and street trees.
const onH = (h: { x: number; z: number; rot: number }, lx: number, y: number, lz: number): Item => ({
  at: [h.x + lx * Math.cos(h.rot) + lz * Math.sin(h.rot), y, h.z - lx * Math.sin(h.rot) + lz * Math.cos(h.rot)],
  rot: h.rot,
});
function FrontGardens() {
  const P = useMemo(() => {
    const bays: Item[] = [], roofs: Item[] = [], walls: Item[] = [], hedges: Item[] = [], trunks: Item[] = [], crowns: Item[] = [];
    const fd = TERRACE.d / 2;
    CARHOLME_TERRACES.forEach((h, i) => {
      const flip = h.k % 2 ? -1 : 1;
      bays.push(onH(h, -flip * 0.75, 1.0, fd + 0.3));
      roofs.push(onH(h, -flip * 0.75, 2.1, fd + 0.3));
      walls.push(onH(h, 0, 0.3, fd + 1.0));
      if (h.k % 3 !== 0) hedges.push(onH(h, flip * 0.3, 0.85, fd + 0.8));
      if (i % 4 === 1) {
        const t = onH(h, TERRACE.w / 2, 0, 3.7);
        trunks.push({ at: [t.at[0], 1.3, t.at[2]], rot: 0 });
        crowns.push({ at: [t.at[0], 3.6, t.at[2]], rot: 0 });
      }
    });
    // parked cars along both kerbs, and a white corner house at the Brayford Way end with a little roof turret
    const carA: Item[] = [], carB: Item[] = [], carC: Item[] = [], cabins: Item[] = [];
    const lists = [carA, carB, carC];
    for (let i = 0; i < 14; i++) {
      const x = C.x1 - 8 - i * 9.5 - (i % 3) * 2;
      const south = i % 2 === 0;
      const z = C.z + (south ? 1 : -1) * (C.half - 1.1);
      lists[i % 3].push({ at: [x, 0.5, z], rot: 0 });
      cabins.push({ at: [x - 0.2, 1.1, z], rot: 0 });
    }
    const c = CARHOLME_TERRACES.filter((h) => h.rot === 0).reduce((a, b) => (b.x > a.x ? b : a));
    const tower: Item[] = [onH(c, 0, 4.6, -0.2)];
    return { bays, roofs, walls, hedges, trunks, crowns, carA, carB, carC, cabins, tower };
  }, []);
  return (
    <group raycast={() => null}>
      <Instances geometry={geo.box(1.6, 1.8, 0.7)} color={WHITE} list={P.bays} outline={0.04} />
      <Instances geometry={geo.box(1.8, 0.15, 0.9)} color={0x4a4650} list={P.roofs} outline={0.03} />
      <Instances geometry={geo.box(TERRACE.w, 0.6, 0.3)} color={0x8a3a2a} list={P.walls} outline={0.04} />
      <Instances geometry={geo.box(TERRACE.w - 1.4, 1.1, 0.6)} color={0x4f8f3c} list={P.hedges} outline={0.04} />
      <Instances geometry={geo.cyl(0.18, 0.24, 2.6, 7)} color={0x5b4a3a} list={P.trunks} outline={0.03} />
      <Instances geometry={geo.box(3.6, 0.8, 1.6)} color={0xc0392b} list={P.carA} outline={0.04} />
      <Instances geometry={geo.box(3.6, 0.8, 1.6)} color={0x6a5fc4} list={P.carB} outline={0.04} />
      <Instances geometry={geo.box(3.6, 0.8, 1.6)} color={0x4aa3df} list={P.carC} outline={0.04} />
      <Instances geometry={geo.box(1.8, 0.6, 1.4)} color={0x2b2d3a} list={P.cabins} outline={0.03} />
      <Instances geometry={geo.box(2, 1.9, 1.8)} color={WHITE} list={P.tower} outline={0.04} />
      <Instances geometry={geo.sphere(1.7)} color={0x3f8a3a} list={P.crowns} outline={0.05} />
    </group>
  );
}

export function CarholmeRoad({ font }: { font: string }) {
  return (
    <group raycast={() => null}>
      <Strip w={len} d={C.pave * 2} color={PAVE} x={midX} z={C.z} y={0.032} />
      <Strip w={len} d={C.half * 2} color={ROAD} x={midX} z={C.z} y={0.042} />
      <Instances geometry={geo.box(1.6, 0.02, 0.16)} color={LINE} list={DASHES} />
      <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
      <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />
      <TerraceHouses list={CARHOLME_TERRACES} walls={[0x8a3a2a, 0x7f3526, 0x93402e, 0xe9e6df, 0xbdbcc0, 0x4a3f42]} chimney={0x7a3324} />
      <FrontGardens />
      <NameSign text="Carholme Road" font={font} x={C.x1 - 3} z={C.z - C.pave - 0.4} rot={Math.PI} />
    </group>
  );
}

// A horse, facing +x: a barrel body with chest and rump, four jointed legs, an arched neck that lifts and lowers the head, ears,
// a mane, forelock and a tail that swishes. Coats vary: bay, chestnut, grey, piebald and a dark bay in a rug; one mare has a foal.
type Coat = { body: number; mane: number; legs: number; sock?: number; blaze?: boolean; patch?: number; rug?: number; dapple?: number };
const COATS: Coat[] = [
  { body: 0x8a5a33, mane: 0x2b1d14, legs: 0x2b1d14, blaze: true }, // bay, black points, white blaze
  { body: 0xb8672f, mane: 0xe0b06a, legs: 0xb8672f, sock: 0xf6f3ea }, // chestnut, flaxen mane, white socks
  { body: 0xd9d6cf, mane: 0xa9a59d, legs: 0xc8c4bc, dapple: 0xb7b3ab }, // dapple grey
  { body: 0xf4f0e6, mane: 0x2b2430, legs: 0xf4f0e6, patch: 0x3a2c28 }, // piebald
  { body: 0x3a2c24, mane: 0x1a1412, legs: 0x1a1412, rug: 0x3b6ea5 }, // dark bay in a blue rug
  { body: 0xc9965a, mane: 0x6b4a2a, legs: 0xc9965a, sock: 0xf6f3ea, blaze: true }, // the foal: pale chestnut
  { body: 0xa8793f, mane: 0x4a331f, legs: 0x4a331f, rug: 0xb8453a }, // golden bay in a red rug
];
type Horse = { x: number; z: number; coat: number; dir: number; reach: number; period: number; phase: number; size?: number };
const HORSES: Horse[] = [
  { x: -22, z: 0.5, coat: 0, dir: 0.15, reach: 4.5, period: 70, phase: 0.1 },
  { x: -17.5, z: 3.5, coat: 1, dir: -0.2, reach: 3, period: 56, phase: 2.3 },
  { x: -17.2, z: 5.2, coat: 5, dir: -0.2, reach: 3, period: 56, phase: 2.45, size: 0.6 }, // her foal, close at her side
  { x: -3, z: 5.5, coat: 2, dir: 0, reach: 4, period: 64, phase: 1.1 },
  { x: 14, z: -5, coat: 3, dir: 0.1, reach: 3.5, period: 60, phase: 4.2 },
  { x: 24, z: 4.5, coat: 4, dir: -0.1, reach: 4, period: 76, phase: 3.3 },
  { x: 32, z: 1.5, coat: 6, dir: 0.2, reach: 3, period: 58, phase: 5.1 },
];
const LEGS: [number, number][] = [
  [0.7, 0.26], // near fore, off fore, near hind, off hind: diagonal pairs move together
  [0.7, -0.26],
  [-0.7, 0.26],
  [-0.7, -0.26],
];

// A racehorse's place at a moment, from RaceDay: where it is, which way it faces, and how hard it's going (0 standing, 1 flat out).
type Ride = { x: number; z: number; dir: number; run: number };

function HorseAt({ h, reduce, ride, silks }: { h: Horse; reduce: boolean; ride?: (t: number) => Ride | null; silks?: number }) {
  const root = useRef<THREE.Group>(null);
  const bob = useRef<THREE.Group>(null);
  const neck = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const ears = useRef<(THREE.Group | null)[]>([]);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const knees = useRef<(THREE.Group | null)[]>([]);
  const gait = useRef({ g: 0, last: 0, rx: 1e9, rz: 0 });
  const c = COATS[h.coat];
  const place = (t: number) => {
    if (!root.current || !bob.current || !neck.current || !head.current || !tail.current) return;
    const r = ride?.(t);
    if (ride) root.current.visible = !!r;
    if (r) {
      // racing: the stride follows the ground covered, long and quick, head up, neck stretched out, rider crouched
      const g = gait.current;
      g.g += Math.hypot(r.x - g.rx, r.z - g.rz) * (g.rx === 1e9 ? 0 : 1);
      g.rx = r.x;
      g.rz = r.z;
      root.current.position.set(r.x, 0, r.z);
      root.current.rotation.y = -r.dir;
      const ph = g.g * 2.3 + h.phase;
      const run = r.run;
      neck.current.rotation.z = THREE.MathUtils.lerp(-0.7, -1.0, run);
      head.current.rotation.z = THREE.MathUtils.lerp(-0.7, -0.35, run);
      bob.current.position.y = Math.abs(Math.sin(ph)) * 0.09 * run;
      bob.current.rotation.z = Math.sin(ph) * 0.05 * run;
      tail.current.rotation.y = 0;
      tail.current.rotation.z = 0.5 * run;
      legs.current.forEach((l, i) => {
        const a = ph + (i === 1 || i === 2 ? 0.9 : 0) + (i > 1 ? 0.5 : 0);
        const kn = knees.current[i];
        if (l) l.rotation.z = Math.sin(a) * 0.95 * run;
        if (kn) kn.rotation.z = -Math.max(0, Math.cos(a)) * 1.1 * run;
      });
      return;
    }
    if (ride) return;
    const k = (t / h.period) * Math.PI * 2 + h.phase;
    // it ambles to and fro along a line: quickest mid-way, standing still (head down, grazing) at each end
    const speed = Math.cos(k);
    const dist = Math.sin(k) * h.reach;
    gait.current.g += Math.abs(dist - gait.current.last);
    gait.current.last = dist;
    root.current.position.set(h.x + Math.cos(h.dir) * dist, 0, h.z + Math.sin(h.dir) * dist);
    root.current.rotation.y = -h.dir + (speed >= 0 ? 0 : Math.PI);
    const up = THREE.MathUtils.smoothstep(Math.abs(speed), 0.2, 0.7); // 0 grazing .. 1 walking
    const ph = gait.current.g * 5.2 + h.phase; // the stride follows the ground covered, so the feet don't slide
    // grazing: neck stretched down, head to the grass, with a little chewing; walking: neck arched up, head nodding
    neck.current.rotation.z = THREE.MathUtils.lerp(-2.05, -0.55, up);
    head.current.rotation.z = THREE.MathUtils.lerp(-1.45, -0.7, up) + Math.sin(t * 5 + h.phase) * 0.04 * (1 - up) + Math.sin(ph * 2) * 0.05 * up;
    bob.current.position.y = Math.abs(Math.sin(ph)) * 0.035 * up;
    bob.current.rotation.z = Math.sin(ph * 2) * 0.012 * up;
    // the tail swishes from side to side, with the odd flick at the flies
    tail.current.rotation.y = Math.sin(t * 1.9 + h.phase) * 0.35 + Math.sin(t * 6.5 + h.phase) * 0.12 * Math.max(0, Math.sin(t * 0.4 + h.phase * 2));
    tail.current.rotation.z = 0.18 + Math.sin(t * 1.4 + h.phase) * 0.05 + up * 0.12;
    ears.current.forEach((e, i) => e && (e.rotation.x = (i ? 1 : -1) * (0.15 + Math.max(0, Math.sin(t * 0.9 + h.phase * 3 + i)) * 0.25)));
    legs.current.forEach((l, i) => {
      const lead = i === 1 || i === 2 ? Math.PI : 0;
      const a = ph + lead;
      const kn = knees.current[i];
      // walking: the upper leg swings, and the knee folds as the foot comes forward; grazing: standing, one fore foot a step ahead
      if (l) l.rotation.z = Math.sin(a) * 0.5 * up + (1 - up) * (i === 0 ? 0.22 : i === 1 ? -0.05 : 0);
      if (kn) kn.rotation.z = -Math.max(0, Math.cos(a)) * 0.7 * up;
    });
  };
  useFrame(({ clock }) => {
    if (!reduce) place(clock.elapsedTime);
  });
  const coat = c.body;
  return (
    <group
      ref={(el) => {
        root.current = el;
        place(0);
      }}
      scale={h.size ?? 1}
    >
      <group ref={bob}>
        {/* a jockey in silks, crouched over the withers */}
        {silks !== undefined && (
          <group position={[0.1, 1.95, 0]} rotation-z={-0.35}>
            <Part geometry={geo.sphere(0.26, 10, 8)} color={silks} outline={0.03} scale={[1.2, 0.9, 0.9]} />
            <Part geometry={geo.sphere(0.15, 8, 6)} color={0xf0c9a0} outline={0.02} position={[0.28, 0.2, 0]} />
            <Part geometry={geo.sphere(0.16, 8, 6)} color={0x222222} outline={0.01} shadow={false} position={[0.28, 0.27, 0]} scale={[1, 0.6, 1]} />
          </group>
        )}
        {/* barrel, chest and rump */}
        <Part geometry={geo.sphere(0.5, 14, 10)} color={coat} outline={0.035} position-y={1.5} scale={[1.55, 0.9, 0.78]} />
        <Part geometry={geo.sphere(0.42, 12, 9)} color={coat} outline={0.03} position={[0.62, 1.55, 0]} scale={[1, 1.1, 0.95]} />
        <Part geometry={geo.sphere(0.44, 12, 9)} color={coat} outline={0.03} position={[-0.58, 1.55, 0]} scale={[1, 1.05, 0.95]} />
        {/* markings: dapples, patches of a second colour, a rug with a strap */}
        {c.dapple &&
          [[0.35, 1.78, 0.3], [-0.15, 1.8, -0.3], [-0.5, 1.75, 0.34], [0.55, 1.5, -0.36], [0, 1.45, 0.38], [-0.62, 1.6, -0.38]].map(([x, y, z], i) => (
            <Part key={i} geometry={geo.sphere(0.2, 8, 6)} color={c.dapple!} outline={0} shadow={false} position={[x, y, z]} scale={[1.2, 0.8, 0.5]} />
          ))}
        {c.patch &&
          [[0.2, 1.7, 0.3, 0.3], [-0.45, 1.62, -0.3, 0.34], [0.7, 1.45, -0.28, 0.22], [-0.7, 1.7, 0.3, 0.24]].map(([x, y, z, r], i) => (
            <Part key={i} geometry={geo.sphere(r, 10, 8)} color={c.patch!} outline={0} shadow={false} position={[x, y, z]} scale={[1.3, 1, 0.5]} />
          ))}
        {c.rug && (
          <group>
            <Part geometry={geo.box(1.0, 0.5, 0.86)} color={c.rug} outline={0.03} position={[-0.02, 1.62, 0]} />
            <Part geometry={geo.box(0.12, 0.62, 0.9)} color={0xf4f0e6} outline={0.02} position={[0.3, 1.5, 0]} />
          </group>
        )}
        {/* four legs: upper leg, a knee that folds, cannon bone, sock and hoof */}
        {LEGS.map(([x, z], i) => (
          <group
            key={i}
            ref={(el) => {
              legs.current[i] = el;
            }}
            position={[x, 1.14, z]}
          >
            <Part geometry={geo.cyl(0.12, 0.08, 0.56, 8)} color={coat} outline={0.025} position-y={-0.27} />
            <group
              ref={(el) => {
                knees.current[i] = el;
              }}
              position-y={-0.55}
            >
              <Part geometry={geo.cyl(0.07, 0.055, 0.5, 8)} color={c.legs} outline={0.02} position-y={-0.25} />
              {c.sock && <Part geometry={geo.cyl(0.078, 0.065, 0.2, 8)} color={c.sock} outline={0} shadow={false} position-y={-0.38} />}
              <Part geometry={geo.box(0.14, 0.1, 0.14)} color={0x2b2633} outline={0.02} position-y={-0.54} />
            </group>
          </group>
        ))}
        {/* neck, hinged at the withers, and the head at its end */}
        <group ref={neck} position={[0.72, 1.72, 0]} rotation-z={-0.55}>
          <Part geometry={geo.cyl(0.14, 0.24, 1.1, 8)} color={coat} outline={0.03} position-y={0.52} scale={[1, 1, 0.85]} />
          <Part geometry={geo.box(0.07, 1.05, 0.12)} color={c.mane} outline={0.01} shadow={false} position={[-0.17, 0.52, 0]} />
          <group ref={head} position-y={1.08} rotation-z={-0.7}>
            <Part geometry={geo.box(0.5, 0.28, 0.26)} color={coat} outline={0.025} position={[0.22, 0, 0]} rotation-z={0.1} />
            <Part geometry={geo.box(0.26, 0.2, 0.2)} color={c.body === 0xf4f0e6 ? 0xf0b8b0 : 0x3a2c28} outline={0.02} position={[0.56, -0.04, 0]} />
            {c.blaze && <Part geometry={geo.box(0.46, 0.03, 0.07)} color={0xf6f3ea} outline={0} shadow={false} position={[0.28, 0.15, 0]} />}
            <Part geometry={geo.box(0.06, 0.05, 0.03)} color={0x1a1320} outline={0} shadow={false} position={[0.3, 0.06, 0.135]} />
            <Part geometry={geo.box(0.06, 0.05, 0.03)} color={0x1a1320} outline={0} shadow={false} position={[0.3, 0.06, -0.135]} />
            {[0.11, -0.11].map((z, i) => (
              <group
                key={z}
                ref={(el) => {
                  ears.current[i] = el;
                }}
                position={[-0.02, 0.15, z]}
              >
                <Part geometry={geo.cone(0.05, 0.2, 5)} color={coat} outline={0.01} position-y={0.08} />
              </group>
            ))}
            <Part geometry={geo.box(0.1, 0.16, 0.1)} color={c.mane} outline={0.01} shadow={false} position={[0.04, 0.17, 0]} />
          </group>
        </group>
        {/* the tail: a dock and a long swishing switch */}
        <group ref={tail} position={[-1.0, 1.78, 0]}>
          <Part geometry={geo.cyl(0.07, 0.12, 0.8, 7)} color={c.mane} outline={0.015} position={[-0.04, -0.38, 0]} />
        </group>
      </group>
    </group>
  );
}

// The grandstand, after the real one: a long, low, open-fronted stand with a pale grey-white pitched roof and a small gabled
// pediment (with a round window) over the middle, carried on a row of slender dark blue-green iron columns, raked seating in
// shadow behind. A little two-storey stone block with an arched window sits at the east end, with a lower brick outbuilding
// behind. Out in front: a white railing, a tall white ticket board and a lamp post, and a little car park beside it to the west.
const IRON = 0x2f5a52;
const ROOF = 0xdcdfdc;
const STONE = 0xd9c58a;
const COLS = 10;
// the cars in the car park: offset west of the stand's west end, and colour
const CARS: [number, number][] = [
  [-6, 0xb8322b],
  [-3.8, 0x2f4a8c],
  [-1.6, 0xe9e6df],
];
function Grandstand({ x, z }: { x: number; z: number }) {
  const S = C.stand;
  const front = -S.d / 2;
  const back = S.d / 2;
  const bw = 4.6; // the stone block's width, at the east end
  const ox = -S.w / 2; // the open stand runs from ox to ox + ow
  const ow = S.w - bw - 0.6;
  const cx = ox + ow / 2;
  const eave = 4.3;
  const ridge = 6.3;
  const slope = Math.atan2(ridge - eave, S.d / 2 + 0.3);
  const panel = Math.hypot(S.d / 2 + 0.3, ridge - eave);
  const cols = useMemo(() => Array.from({ length: COLS }, (_, i) => ox + 0.5 + (i * (ow - 1)) / (COLS - 1)), [ox, ow]);
  const gable = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-S.d / 2 - 0.3, 0);
    sh.lineTo(S.d / 2 + 0.3, 0);
    sh.lineTo(0, ridge - eave);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.computeBoundingBox();
    return g;
  }, [S.d]);
  useEffect(() => () => gable.dispose(), [gable]);
  const pediment = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-1.8, 0);
    sh.lineTo(1.8, 0);
    sh.lineTo(0, 1.5);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false });
    g.computeBoundingBox();
    return g;
  }, []);
  useEffect(() => () => pediment.dispose(), [pediment]);
  const wall = (cx + ow / 2) + 0.3;
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(S.w + 0.4, 0.16, S.d + 0.4)} color={0xb9b6a8} outline={0.03} shadow={false} position-y={0.08} />
      {/* raked seating in shadow, stepping up to the dark back wall */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Part key={i} geometry={geo.box(ow - 1.2, 0.5 + i * 0.5, 0.9)} color={0x3b4650} outline={0.02} position={[cx, 0.16 + (0.5 + i * 0.5) / 2, front + 1.6 + i * 0.9]} />
      ))}
      <Part geometry={geo.box(ow, 4.2, 0.3)} color={0x23303a} outline={0.03} position={[cx, 2.2, back - 0.2]} />
      {/* its outside, facing the Fossdyke: pale boarding with a few small windows */}
      <Part geometry={geo.box(ow, 4.2, 0.06)} color={0xd8d2bf} outline={0.02} position={[cx, 2.2, back - 0.02]} />
      {[-6, -2, 2, 6].map((wx) => (
        <Part key={wx} geometry={geo.box(0.9, 0.9, 0.04)} color={0x35424d} outline={0.02} position={[cx + wx, 2.9, back + 0.02]} />
      ))}
      {/* low stepped walls at the front of the terraces, and a gangway of steps up the middle */}
      <Part geometry={geo.box(ow - 0.6, 0.45, 0.25)} color={0xa9a99c} outline={0.03} position={[cx, 0.4, front + 0.95]} />
      {/* the roof: two slopes up to a ridge, gabled ends, and a gutter along the front */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(ow + 0.9, 0.14, panel)} color={ROOF} outline={0.04} position={[cx, (eave + ridge) / 2 + 0.05, s * (S.d / 4 + 0.05)]} rotation-x={s * slope} />
      ))}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={gable} color={ROOF} outline={0.03} position={[cx + s * (ow / 2 + 0.4), eave - 0.05, 0]} />
      ))}
      <Part geometry={geo.box(ow + 0.9, 0.12, 0.14)} color={0x9aa3a0} outline={0.02} position={[cx, eave - 0.05, front - 0.3]} />
      {/* the little gabled pediment over the middle bay, with its round window */}
      <group position={[cx, eave + 0.1, front - 0.2]}>
        <Part geometry={geo.box(3.4, 0.5, 0.3)} color={0xe7e5dc} outline={0.03} position-y={0.25} />
        <Part geometry={pediment} color={0xe7e5dc} outline={0.03} position={[0, 0.5, -0.15]} />
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.box(2.45, 0.12, 0.9)} color={ROOF} outline={0.03} position={[s * 0.88, 1.3, 0.2]} rotation-z={-s * 0.695} />
        ))}
        <Part geometry={geo.cyl(0.4, 0.4, 0.06, 14)} color={0x2b3640} outline={0.02} position={[0, 0.95, -0.18]} rotation-x={Math.PI / 2} />
      </group>
      {/* slender iron columns along the front, and a second row inside */}
      {cols.map((px) => (
        <Part key={px} geometry={geo.box(0.16, eave - 0.2, 0.16)} color={IRON} outline={0.03} position={[px, (eave - 0.2) / 2 + 0.16, front + 0.3]} />
      ))}
      {cols.filter((_, i) => i % 2 === 0).map((px) => (
        <Part key={px} geometry={geo.box(0.16, eave - 0.2, 0.16)} color={IRON} outline={0.03} position={[px, (eave - 0.2) / 2 + 0.16, 0.5]} />
      ))}
      <Part geometry={geo.box(ow, 0.28, 0.14)} color={IRON} outline={0.02} position={[cx, eave - 0.3, front + 0.3]} />
      {/* the stone block at the east end: two storeys, an arched window, a low roof; a lower brick outbuilding beyond */}
      <Part geometry={geo.box(bw, 4.6, S.d - 0.6)} color={STONE} outline={0.05} position={[wall + bw / 2 - 0.3, 2.45, 0]} />
      <Part geometry={geo.box(bw + 0.4, 0.2, S.d - 0.2)} color={0x7d7a76} outline={0.04} position={[wall + bw / 2 - 0.3, 4.85, 0]} />
      <Part geometry={geo.box(bw * 0.7, 0.3, S.d - 0.6)} color={0x8f8c86} outline={0.03} position={[wall + bw / 2 - 0.3, 5.1, 0]} />
      <Part geometry={geo.box(0.9, 1.5, 0.08)} color={0x35424d} outline={0.02} position={[wall + bw / 2 - 0.3, 3.5, front - 0.02 + 0.3]} />
      <Part geometry={geo.cyl(0.45, 0.45, 0.08, 12)} color={0x35424d} outline={0.02} position={[wall + bw / 2 - 0.3, 4.25, front + 0.28]} rotation-x={Math.PI / 2} />
      <Part geometry={geo.box(1.4, 2, 0.08)} color={0x5b4a3a} outline={0.02} position={[wall + bw / 2 - 0.3, 1.15, front + 0.28]} />
      <Part geometry={geo.box(3.4, 2.4, 2.6)} color={BRICK} outline={0.04} position={[S.w / 2 - 2.2, 1.2, back + 1.3]} />
      <Part geometry={geo.box(3.8, 0.2, 3)} color={0x6f6b66} outline={0.03} position={[S.w / 2 - 2.2, 2.5, back + 1.3]} />
      {/* the white railing fence along the front, across the lawn */}
      {Array.from({ length: 21 }, (_, i) => -S.w / 2 - 6 + i * 1.5).map((fx) => (
        <Part key={fx} geometry={geo.box(0.07, 0.9, 0.07)} color={WHITE} outline={0.01} shadow={false} position={[fx, 0.45, front - 0.55]} />
      ))}
      <Part geometry={geo.box(30, 0.07, 0.06)} color={WHITE} outline={0.01} shadow={false} position={[-S.w / 2 + 9, 0.85, front - 0.55]} />
      <Part geometry={geo.box(30, 0.07, 0.06)} color={WHITE} outline={0.01} shadow={false} position={[-S.w / 2 + 9, 0.55, front - 0.55]} />
      {/* the tall white ticket board, on slender posts with posters, at the west end of the front */}
      <group position={[-S.w / 2 - 2.5, 0, front - 0.25]}>
        {[-1.4, -0.5, 0.5, 1.4].map((bx) => (
          <Part key={bx} geometry={geo.box(0.1, 4.2, 0.1)} color={WHITE} outline={0.02} position={[bx, 2.1, 0]} />
        ))}
        <Part geometry={geo.box(3.2, 0.1, 0.1)} color={WHITE} outline={0.02} position-y={4.15} />
        <Part geometry={geo.box(3.2, 0.1, 0.1)} color={WHITE} outline={0.02} position-y={1.7} />
        {[-0.95, 0, 0.95].map((bx, i) => (
          <Part key={bx} geometry={geo.box(0.8, 1.7, 0.04)} color={[0xe8e2c8, 0xc9d6e0, 0xe8d3c8][i]} outline={0.01} position={[bx, 3, -0.04]} />
        ))}
      </group>
      {/* a lamp post by the railing */}
      <Part geometry={geo.cyl(0.07, 0.09, 4.5, 6)} color={POLE} outline={0.03} position={[-S.w / 2 - 5.5, 2.25, front - 0.4]} />
      <Part geometry={geo.sphere(0.28)} color={LAMP} outline={0.04} position={[-S.w / 2 - 5.5, 4.6, front - 0.4]} />
      {/* the stand's own little car park, beside it to the west, with a few cars parked nose in */}
      <Part geometry={geo.box(7.2, 0.04, 6.4)} color={0x8d8a92} outline={0} shadow={false} position={[-S.w / 2 - 3.8, 0.03, 0.2]} />
      {CARS.map(([dx, col]) => (
        <group key={dx} position={[-S.w / 2 + dx, 0, 1.2]}>
          <Part geometry={geo.box(1.1, 0.7, 2.2)} color={col} outline={0.03} position-y={0.55} />
          <Part geometry={geo.box(1, 0.5, 1.1)} color={0x2b3640} outline={0.03} position={[0, 1.1, 0.1]} />
        </group>
      ))}
    </group>
  );
}

// Race day: a field of six goes once round the old course every RACE_EVERY seconds of the wall clock, and is gone from
// the course in between. The finishing order is worked out from the race's number, so every visitor sees the same one.
const SILKS = [0xc0392b, 0x2f6fb3, 0xe0b030, 0x3a8f4a, 0x7a3f9d, 0xf4f0e6];
const LEAD_IN = 8, // standing at the post before the off
  RUN = 22, // the best time round, seconds
  PULL_UP = 8;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function raceRide(i: number, rx: number, rz: number): (t: number) => Ride | null {
  return () => {
    const now = Date.now() / 1000;
    const race = Math.floor(now / RACE_EVERY);
    const t = now - race * RACE_EVERY;
    const pace = 1 - hash(race * 7 + i) * 0.16; // each runner's own speed in this race
    const T = RUN / pace;
    const u = t - LEAD_IN;
    const lane = 0.9 + (i % 6) * 0.018;
    let p = 0;
    let run = 0;
    if (u > 0) {
      // surges and fades mean the lead changes hands on the way round
      const wob = Math.sin((u / T) * Math.PI * 3 + i * 1.7 + race) * 0.025 * Math.sin((Math.min(u / T, 1)) * Math.PI);
      p = Math.min(1, u / T + wob);
      run = 1;
      if (u > T) {
        const after = u - T;
        if (after > PULL_UP) return null;
        p = 1 + Math.min(0.1, after * 0.03); // pulling up past the post
        run = Math.max(0, 1 - after / 5);
      }
    }
    // the field stands staggered a few lengths apart behind the post, then spreads
    const a0 = Math.PI / 2 + 0.07 + (i % 6) * 0.01;
    const a = a0 - p * Math.PI * 2;
    const x = Math.cos(a) * rx * lane;
    const z = Math.sin(a) * rz * lane;
    // heading: along the way the angle runs
    const dx = Math.sin(a) * rx * lane,
      dz = -Math.cos(a) * rz * lane;
    return { x, z, dir: Math.atan2(dz, dx), run };
  };
}
function RaceDay({ rx, rz, reduce }: { rx: number; rz: number; reduce: boolean }) {
  const runners = useMemo(() => SILKS.map((c, i) => ({ h: { x: 0, z: 0, coat: [0, 1, 2, 3, 4, 6][i], dir: 0, reach: 0, period: 60, phase: i * 1.3, size: 0.9 } as Horse, silks: c, ride: raceRide(i, rx, rz) })), [rx, rz]);
  if (reduce) return null;
  return (
    <>
      {runners.map((r, i) => (
        <HorseAt key={i} h={r.h} reduce={false} ride={r.ride} silks={r.silks} />
      ))}
    </>
  );
}

export function WestCommon({ p, font, reduce }: { p: Place; font: string; reduce?: boolean }) {
  const sign = useSign(p.name, "#1f3d2a", font);
  const hw = p.w / 2,
    hd = p.d / 2;
  const K = C.course;
  const raceDay = useMemo(() => todaysEvents().some((e) => e.id === "race"), []);
  const ring = useMemo(() => new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), []);
  useEffect(() => () => ring.dispose(), [ring]);
  const posts = useMemo(() => Array.from({ length: 30 }, (_, i) => (i / 30) * Math.PI * 2), []);
  // the grandstand is solid
  useEffect(() => {
    CARHOLME_BOXES.forEach((b, i) => EXTRA_BOXES.set(`${p.id}-stand${i}`, b));
    return () => void CARHOLME_BOXES.forEach((_, i) => EXTRA_BOXES.delete(`${p.id}-stand${i}`));
  }, [p.id]);
  const gx = hw - 5; // the golf green, at the east end
  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      {/* the old course: a ring of worn turf, an inner rail of white posts, and the winning post on the near side */}
      <mesh geometry={ring} material={toon(WORN)} position-y={0.028} scale={[K.rx, 1, K.rz]} receiveShadow />
      {posts.map((a, i) => (
        <Part key={i} geometry={geo.box(0.1, 0.7, 0.1)} color={WHITE} outline={0.02} shadow={false} position={[Math.cos(a) * (K.rx * 0.86), 0.35, Math.sin(a) * (K.rz * 0.86)]} />
      ))}
      <group position={[-4, 0, K.rz * 0.93]}>
        <Part geometry={geo.cyl(0.07, 0.07, 3.2, 6)} color={WHITE} outline={0.03} position-y={1.6} />
        <Part geometry={geo.cyl(0.5, 0.5, 0.06, 14)} color={0xc0392b} outline={0.03} position={[0, 3.2, 0]} rotation-x={Math.PI / 2} />
      </group>
      {/* a footpath across the common from the road to the course */}
      <Part geometry={geo.box(1.8, 0.05, hd - K.rz + 0.6)} color={PATH} outline={0} shadow={false} position={[-hw + 22, 0.03, -hd + (hd - K.rz + 0.6) / 2]} />
      {/* a golf green at the east end, with its flag */}
      <Part geometry={geo.cyl(2.6, 2.6, 0.06, 20)} color={0x4aa84a} outline={0} shadow={false} position={[gx, 0.04, -2]} />
      <group position={[gx, 0, -2]}>
        <Part geometry={geo.cyl(0.04, 0.04, 2.2, 6)} color={WHITE} outline={0.02} position-y={1.1} />
        <Part geometry={geo.box(0.7, 0.4, 0.03)} color={0xc0392b} outline={0.02} position={[0.38, 2, 0]} />
      </group>
      {/* the common's sign, on two posts by the road */}
      <group position={[-hw + 9, 0, hd - 0.6]}>
        {[-1.3, 1.3].map((s) => (
          <Part key={s} geometry={geo.box(0.14, 1.9, 0.14)} color={0x5b4a3a} outline={0.03} position={[s, 0.95, 0]} />
        ))}
        <Sign map={sign} w={3.2} h={0.8} position={[0, 1.55, 0.1]} />
        <Sign map={sign} w={3.2} h={0.8} position={[0, 1.55, -0.1]} rotation-y={Math.PI} />
      </group>
      {raceDay && <RaceDay rx={K.rx} rz={K.rz} reduce={!!reduce} />}
      {HORSES.map((h, i) => (
        <HorseAt key={i} h={h} reduce={!!reduce} />
      ))}
      {/* the racecourse grandstand, over the road to the south */}
      <Grandstand x={C.stand.x - p.x} z={C.stand.z - p.z} />
    </group>
  );
}
