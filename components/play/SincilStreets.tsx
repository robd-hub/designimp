"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { geo, toon, outlineMat, WINDOW, LAMP } from "./toon";
import { CANWICK, DYKE, DYKE_CULVERTS, DYKE_RUNS, SIDE, SIDE_STREETS, SINCIL, STADIUM_ROAD, TERRACE, TERRACES } from "./colliders";
import { Sign, useRoof, useSign } from "./MoreLandmarks";
import { groundY } from "./terrain";

// The terraced streets down to Sincil Bank (laid out in colliders.ts): Canwick Road on south from the foot of Pelham
// Bridge, Tentercroft, Portland, Monson and Scorer Streets east off the south road to it, and Sincil Bank past the ground.
// Rows of red-brick terraced houses line them, with a lamp every so often and the street's name at each end. The
// houses are generic two-up two-downs, not drawn from particular buildings, and none of them has a card.
const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const BRICKS = [0xa4472f, 0xb5553a, 0x8f3f2c, 0xc06a4a, 0x9a4a3a];
const DOORS = [0x2f4a7a, 0x7a1f3d, 0x1f6b4a, 0x2b2633, 0xf2e2c4];
const SLATE = 0x4b5160;
const POLE = 0x2b2633;
type V3 = [number, number, number];
export type Item = { at: V3; rot: number };

// Many copies of one shape in one draw, optionally with the town's ink outline round each (a second, slightly larger
// copy drawn inside out, as Part does for single meshes).
export function Instances({ geometry, color, list, outline = 0 }: { geometry: THREE.BufferGeometry; color: number; list: Item[]; outline?: number }) {
  const body = useRef<THREE.InstancedMesh>(null!);
  const ink = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new THREE.Vector3());
    const s = (n: number) => 1 + (2 * outline) / Math.max(n, 0.05);
    list.forEach((it, i) => {
      m.position.set(...it.at);
      m.rotation.set(0, it.rot, 0);
      m.scale.set(1, 1, 1);
      m.updateMatrix();
      body.current.setMatrixAt(i, m.matrix);
      if (ink.current) {
        m.scale.set(s(size.x), s(size.y), s(size.z));
        m.updateMatrix();
        ink.current.setMatrixAt(i, m.matrix);
      }
    });
    for (const r of [body.current, ink.current]) {
      if (!r) continue;
      r.instanceMatrix.needsUpdate = true;
      r.computeBoundingSphere();
    }
  }, [geometry, list, outline]);
  return (
    <>
      {outline > 0 && <instancedMesh key={`o${list.length}`} ref={ink} args={[geometry, outlineMat, list.length]} raycast={() => null} />}
      <instancedMesh key={list.length} ref={body} args={[geometry, toon(color), list.length]} castShadow receiveShadow />
    </>
  );
}

// A point on a house, from its own coordinates (front at +z) into the town's, standing on the ground there.
type House = (typeof TERRACES)[number];
const onHouse = (h: House, lx: number, y: number, lz: number): Item => ({
  at: [h.x + lx * Math.cos(h.rot) + lz * Math.sin(h.rot), groundY(h.z) + y, h.z - lx * Math.sin(h.rot) + lz * Math.cos(h.rot)],
  rot: h.rot,
});

const { w: W, d: D, h: H } = TERRACE;
const front = D / 2 + 0.03;
// The houses' parts, sorted by colour so each colour is one draw.
function terraceParts(list: House[], walls: number) {
  const bodies = Array.from({ length: walls }, () => [] as Item[]);
  const doors = DOORS.map(() => [] as Item[]);
  const roofs: Item[] = [],
    chimneys: Item[] = [],
    big: Item[] = [],
    small: Item[] = [],
    sills: Item[] = [];
  list.forEach((h) => {
    const flip = h.k % 2 ? -1 : 1; // neighbours are mirror images, doors side by side
    bodies[(h.k * 7) % walls].push(onHouse(h, 0, H / 2, 0));
    roofs.push(onHouse(h, 0, H, 0));
    chimneys.push(onHouse(h, flip * (W / 2 - 0.35), H + 1.1, -0.4));
    doors[(h.k * 3) % DOORS.length].push(onHouse(h, flip * (W / 2 - 0.85), 0.95, front));
    big.push(onHouse(h, -flip * 0.75, 1.35, front));
    for (const x of [-1.1, 1.1]) small.push(onHouse(h, x, H - 0.95, front));
    sills.push(onHouse(h, -flip * 0.75, 0.72, front + 0.05));
  });
  return { bodies, doors, roofs, chimneys, big, small, sills };
}

// A run of terraced houses, generic two-up two-downs in the given wall colours (red brick unless told otherwise).
export function TerraceHouses({ list, walls = BRICKS, chimney = 0x8f3f2c }: { list: House[]; walls?: number[]; chimney?: number }) {
  const roof = useRoof(D + 0.5, 1.5, W + 0.12);
  const P = useMemo(() => terraceParts(list, walls.length), [list, walls]);
  return (
    <>
      {P.bodies.map((l, i) => (
        <Instances key={i} geometry={geo.box(W, H, D)} color={walls[i]} list={l} outline={0.07} />
      ))}
      <Instances geometry={roof} color={SLATE} list={P.roofs} outline={0.05} />
      <Instances geometry={geo.box(0.5, 1, 0.6)} color={chimney} list={P.chimneys} outline={0.04} />
      {P.doors.map((l, i) => (
        <Instances key={i} geometry={geo.box(0.85, 1.8, 0.1)} color={DOORS[i]} list={l} outline={0.03} />
      ))}
      <Instances geometry={geo.box(1.4, 1.2, 0.1)} color={WINDOW} list={P.big} outline={0.03} />
      <Instances geometry={geo.box(0.9, 0.9, 0.1)} color={WINDOW} list={P.small} outline={0.03} />
      <Instances geometry={geo.box(1.6, 0.12, 0.2)} color={0xe8dcc2} list={P.sills} />
    </>
  );
}


// Back gardens behind the Sincil Bank houses, as on a real terraced street: a small walled yard, brick walls between
// neighbours and along the bottom (some with a timber fence on the bottom instead), a flagstone or lawn patch, and on
// most a single-storey brick outhouse built onto the back of the house, with a pair of bins by the back door. Now and
// then a little tree. The rows between two streets leave a narrow back lane between their yards. The Sincil Bank pair
// back onto short yards. Gardens are scenery: nothing blocks the Imp.
const PATIO = 0xb9a58a;
const TURF = 0x6cb653;
const FENCE = 0xa8744a;
const BINS = [0x3d4a45, 0x5a5f66];
function gardenParts(list: House[], all: boolean, deep: boolean) {
  const patio: Item[] = [], turf: Item[] = [];
  const walls: Item[][] = BRICKS.map(() => []), ends: Item[][] = BRICKS.map(() => []);
  const fences: Item[] = [], outhouses: Item[][] = BRICKS.map(() => []);
  const outRoofs: Item[] = [], bins: Item[][] = BINS.map(() => []);
  const trunks: Item[] = [], crowns: Item[] = [];
  list.forEach((h) => {
    const yard = !deep && h.rot === -Math.PI / 2;
    if (!all && !yard && h.x - W / 2 < 32) return; // the first house of a row is hard by Sincil Bank's pair
    const G = yard ? 2.3 : 5.3;
    const back = -(D / 2);
    const mid = back - G / 2;
    const flip = h.k % 2 ? -1 : 1;
    const brick = (h.k * 7) % BRICKS.length;
    (h.k % 2 ? patio : turf).push(onHouse(h, 0, 0.03, mid - 0.05));
    walls[brick].push(onHouse(h, W / 2 + 0.05, 0.8, mid)); // side wall
    if (h.k % 4 === 3) fences.push(onHouse(h, 0, 0.8, back - G));
    else ends[brick].push(onHouse(h, 0, 0.8, back - G));
    if (!yard && h.k % 5 !== 4) {
      // the outhouse on the side away from the back door
      const ox = -flip * (W / 2 - 1.15);
      const oz = back - 1.5;
      outhouses[brick].push(onHouse(h, ox, 1.1, oz));
      outRoofs.push(onHouse(h, ox, 2.3, oz));
      bins[h.k % BINS.length].push(onHouse(h, flip * (W / 2 - 0.9), 0.5, back - 0.5));
    } else if (!yard) {
      trunks.push(onHouse(h, flip * (W / 2 - 1), 0.7, back - G + 1.2));
      crowns.push(onHouse(h, flip * (W / 2 - 1), 2.1, back - G + 1.2));
    }
  });
  return { patio, turf, walls, ends, fences, outhouses, outRoofs, bins, trunks, crowns };
}
// `all` keeps the first house of each row; `deep` gives east-facing rows full-depth yards too (streets elsewhere in town).
export function BackGardens({ list, all = false, deep = false }: { list: House[]; all?: boolean; deep?: boolean }) {
  const P = useMemo(() => gardenParts(list, all, deep), [list, all, deep]);
  return (
    <>
      <Instances geometry={geo.box(W - 0.2, 0.06, 5.0)} color={PATIO} list={P.patio} />
      <Instances geometry={geo.box(W - 0.2, 0.06, 5.0)} color={TURF} list={P.turf} />
      {P.walls.map((l, i) => (
        <Instances key={i} geometry={geo.box(0.18, 1.6, 5.3)} color={BRICKS[i]} list={l} outline={0.04} />
      ))}
      {P.ends.map((l, i) => (
        <Instances key={i} geometry={geo.box(W + 0.1, 1.6, 0.18)} color={BRICKS[i]} list={l} outline={0.04} />
      ))}
      <Instances geometry={geo.box(W + 0.1, 1.6, 0.08)} color={FENCE} list={P.fences} />
      {P.outhouses.map((l, i) => (
        <Instances key={i} geometry={geo.box(2.1, 2.2, 3.0)} color={BRICKS[i]} list={l} outline={0.05} />
      ))}
      <Instances geometry={geo.box(2.3, 0.14, 3.2)} color={SLATE} list={P.outRoofs} outline={0.04} />
      {P.bins.map((l, i) => (
        <Instances key={i} geometry={geo.box(0.5, 1, 0.5)} color={BINS[i]} list={l} />
      ))}
      <Instances geometry={geo.cyl(0.1, 0.14, 1.4, 6)} color={0x6b4a30} list={P.trunks} />
      <Instances geometry={geo.sphere(0.9)} color={0x3f8f3a} list={P.crowns} outline={0.05} />
    </>
  );
}

// Lamps down the streets, every so often on alternate sides, and the posts for the name signs.
const LAMP_GAP = 13;
const clearOfJunctions = (z: number) => SIDE_STREETS.every((st) => Math.abs(z - st.z) > SIDE.pave + 0.8) && Math.abs(z - STADIUM_ROAD.z) > 5;
const along = (z0: number, z1: number, x: number, off: number): [number, number][] =>
  Array.from({ length: Math.floor((z1 - z0) / LAMP_GAP) }, (_, i): [number, number] => [x + (i % 2 ? 1 : -1) * off, z0 + i * LAMP_GAP]).filter(([, z]) => clearOfJunctions(z));
const LAMPS: [number, number][] = [
  ...SIDE_STREETS.flatMap((st) => Array.from({ length: Math.floor((st.x1 - 30) / LAMP_GAP) }, (_, i): [number, number] => [30 + i * LAMP_GAP, st.z + (i % 2 ? 1 : -1) * (SIDE.pave - 0.35)])),
  ...along(SINCIL.z0 + 8, SINCIL.z1, SINCIL.x, SIDE.pave - 0.35),
  ...along(CANWICK.z0 + 6, CANWICK.z1, CANWICK.x, CANWICK.pave - 0.35),
];
const POLES = LAMPS.map(([x, z]): Item => ({ at: [x, 1.6, z], rot: 0 }));
const BULBS = LAMPS.map(([x, z]): Item => ({ at: [x, 3.3, z], rot: 0 }));
// dashes down the middle of Canwick Road, clear of the junctions
const DASHES = Array.from({ length: Math.floor((CANWICK.z1 - CANWICK.z0) / 4) }, (_, i) => CANWICK.z0 + 2 + i * 4).filter((z) => SIDE_STREETS.every((st) => Math.abs(z - st.z) > SIDE.pave + 1));

// The dyke's culverts: where a road crosses, the water goes into a dark opening under a low stone parapet on each
// side of the road (just the openings under the railway, whose fences stand there already).
const BANK = 0x9c8d6e;
const WATER = 0x3aa6e8;
const CULVERTS = [
  ...DYKE_CULVERTS.a.flatMap(([g0, g1]) => [
    { x: DYKE.x, z: g0, s: -1, wall: true },
    { x: DYKE.x, z: g1, s: 1, wall: true },
  ]),
  ...DYKE_CULVERTS.c.flatMap(([g0, g1], i) => [
    { x: DYKE.east, z: g0, s: -1, wall: i === 0 },
    { x: DYKE.east, z: g1, s: 1, wall: i === 0 },
  ]),
];

function Dyke() {
  return (
    <>
      {DYKE_RUNS.map((r, i) => {
        const along = r.z1 - r.z0 > r.x1 - r.x0;
        const w = r.x1 - r.x0,
          d = r.z1 - r.z0;
        return (
          <group key={i} position={[(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2]}>
            <mesh geometry={geo.box(along ? w + 0.8 : w, 0.3, along ? d : d + 0.8)} material={toon(BANK)} position-y={0.08} receiveShadow />
            <mesh geometry={geo.box(w, 0.12, d)} material={toon(WATER)} position-y={0.2} />
          </group>
        );
      })}
      {CULVERTS.map((c) => (
        <group key={`${c.x},${c.z}`} position={[c.x, 0, c.z]}>
          <mesh geometry={geo.box(DYKE.half * 2 - 0.1, 0.32, 0.06)} material={toon(0x1a1320)} position={[0, 0.3, c.s * 0.04]} />
          {c.wall && <mesh geometry={geo.box(DYKE.half * 2 + 0.9, 0.7, 0.3)} material={toon(0xb8a888)} position={[0, 0.35, -c.s * 0.15]} castShadow />}
        </group>
      ))}
    </>
  );
}

function Flat({ w, d, color, x, z, y }: { w: number; d: number; color: number; x: number; z: number; y: number }) {
  return <mesh geometry={geo.box(w, 0.04, d)} material={toon(color)} position={[x, y, z]} receiveShadow />;
}

// A street name on a post at a corner, readable from both sides.
export function NameSign({ text, font, x, z, rot }: { text: string; font: string; x: number; z: number; rot: number }) {
  const map = useSign(text, "#2b2633", font);
  return (
    <group position={[x, groundY(z), z]} rotation-y={rot}>
      <mesh geometry={geo.box(0.1, 2, 0.1)} material={toon(POLE)} position-y={1} />
      <Sign map={map} w={2.6} h={0.55} position={[0, 2.2, 0.03]} />
      <Sign map={map} w={2.6} h={0.55} position={[0, 2.2, -0.03]} rotation-y={Math.PI} />
    </group>
  );
}

export default function SincilStreets({ font }: { font: string }) {
  const sideLen = useMemo(() => SIDE_STREETS.map((st) => st.x1 - st.x0), []);
  return (
    <group raycast={() => null}>
      {/* the side streets east off the south road, then Sincil Bank and Canwick Road */}
      {SIDE_STREETS.map((st, i) => (
        <group key={st.name}>
          <Flat w={sideLen[i]} d={SIDE.pave * 2} color={PAVE} x={(st.x0 + st.x1) / 2} z={st.z} y={0.012} />
          <Flat w={sideLen[i]} d={SIDE.half * 2} color={ROAD} x={(st.x0 + st.x1) / 2} z={st.z} y={0.022} />
        </group>
      ))}
      <Flat w={SIDE.pave * 2} d={SINCIL.z1 - SINCIL.z0} color={PAVE} x={SINCIL.x} z={(SINCIL.z0 + SINCIL.z1) / 2} y={0.014} />
      <Flat w={SIDE.half * 2} d={SINCIL.z1 - SINCIL.z0 - 1} color={ROAD} x={SINCIL.x} z={(SINCIL.z0 + SINCIL.z1) / 2} y={0.024} />
      <Flat w={CANWICK.pave * 2} d={CANWICK.z1 - CANWICK.z0} color={PAVE} x={CANWICK.x} z={(CANWICK.z0 + CANWICK.z1) / 2} y={0.016} />
      <Flat w={CANWICK.half * 2} d={CANWICK.z1 - CANWICK.z0} color={ROAD} x={CANWICK.x} z={(CANWICK.z0 + CANWICK.z1) / 2} y={0.026} />
      {DASHES.map((z) => (
        <Flat key={z} w={0.25} d={1.8} color={0xffd23f} x={CANWICK.x} z={z} y={0.05} />
      ))}

      <Dyke />

      {/* the terraced houses */}
      <TerraceHouses list={TERRACES} />
      <BackGardens list={TERRACES} />

      {/* street lamps */}
      <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
      <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />

      {/* the names, at each end of each street, facing the road they're seen from */}
      {SIDE_STREETS.flatMap((st) => [
        <NameSign key={`${st.name}w`} text={st.name} font={font} x={5.6} z={st.z - SIDE.pave - 0.3} rot={-Math.PI / 2} />,
        <NameSign key={`${st.name}e`} text={st.name} font={font} x={CANWICK.x - CANWICK.pave - 0.3} z={st.z + SIDE.pave + 0.3} rot={Math.PI / 2} />,
      ])}
      <NameSign text="Sincil Bank" font={font} x={SINCIL.x - SIDE.pave - 0.3} z={SIDE_STREETS[0].z + SIDE.pave + 1.2} rot={0} />
      <NameSign text="Canwick Road" font={font} x={CANWICK.x + CANWICK.pave + 0.3} z={CANWICK.z0 + 4} rot={0} />
    </group>
  );
}
