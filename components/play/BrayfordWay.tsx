"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Place } from "./places";
import { BRAYFORD_WAY, BW_BEND, BW_PIERS, FOSSDYKE, ROUNDABOUT } from "./colliders";
import { Instances, NameSign, type Item } from "./SincilStreets";
import { Part, geo, toon, LAMP } from "./toon";
import { Strip, groundY } from "./terrain";
import { placeEvents } from "./store";

// Brayford Way (laid out as BRAYFORD_WAY in colliders.ts): north off the tank roundabout, bearing north-west at first,
// then straight up the west side of the map over the Fossdyke to West Parade. The road is drawn here; its bridge over
// the Fossdyke is the place brayford-way, drawn by RoadBridge below.
const PAVE = 0xe8dcc2;
const PATH = 0xd6ccb4;
const ROAD = 0x6b6573;
const LINE = 0xf2d06b;
const POLE = 0x2b2633;

const B = BRAYFORD_WAY;
const len = B.z1 - B.z0;
// The bend's edges: each point of its middle line moved out sideways by d (positive to the west and south, the outside
// of the bend), and the shapes drawn from them, flat on the ground (x, z), as Shape points (x, -z).
function edge(d: number): [number, number][] {
  return BW_BEND.map(([x, z], i) => {
    const [px, pz] = BW_BEND[Math.max(0, i - 1)],
      [nx, nz] = BW_BEND[Math.min(BW_BEND.length - 1, i + 1)];
    const l = Math.hypot(nx - px, nz - pz);
    const dx = (nx - px) / l,
      dz = (nz - pz) / l;
    return [x - dz * d, z + dx * d];
  });
}
function flat(pts: [number, number][]) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))));
  g.rotateX(-Math.PI / 2);
  return g;
}
const MAIN_ROAD = 3; // the main road's half width, at the foot of the corner
// The inside of the bend, too tight to follow the curve: a rounded kerb from the straight's east side, d from its middle,
// heading south, turning to meet a circle of radius r round the roundabout at angle deg (from east, round through north)
// running along it.
function kerb(d: number, r: number, deg: number): [number, number][] {
  const a = (deg * Math.PI) / 180;
  const A: [number, number] = [B.x + d, B.z1],
    D: [number, number] = [ROUNDABOUT.x + r * Math.cos(a), ROUNDABOUT.z + r * Math.sin(a)];
  const tx = -Math.sin(a),
    tz = Math.cos(a); // along the circle at D
  const s = (D[0] - A[0]) / tx;
  const C: [number, number] = [A[0], D[1] - s * tz];
  return Array.from({ length: 11 }, (_, i) => {
    const t = i / 10,
      u = 1 - t;
    return [u * u * A[0] + 2 * u * t * C[0] + t * t * D[0], u * u * A[1] + 2 * u * t * C[1] + t * t * D[1]] as [number, number];
  });
}
const RUNS: [number, number][] = [
  [B.z0, B.bridge.z0 - B.bridge.ramp + 0.05],
  [B.bridge.z1 + B.bridge.ramp - 0.05, B.z1],
];
// lamps up the east side, clear of the bridge; dashes down the middle, off the bridge
const off = (z: number) => z < B.bridge.z0 - B.bridge.ramp - 1 || z > B.bridge.z1 + B.bridge.ramp + 1;
const LAMPS = Array.from({ length: Math.floor(len / 12) }, (_, i) => B.z0 + 6 + i * 12).filter(off);
const POLES = LAMPS.map((z): Item => ({ at: [B.x + B.half + 0.6, groundY(z) + 1.6, z], rot: 0 }));
const BULBS = LAMPS.map((z): Item => ({ at: [B.x + B.half + 0.6, groundY(z) + 3.3, z], rot: 0 }));
const DASHES = Array.from({ length: Math.floor(len / 3) }, (_, i) => B.z0 + 1.5 + i * 3)
  .filter(off)
  .map((z): Item => ({ at: [B.x, 0.06, z], rot: 0 }));

export default function BrayfordWay({ font }: { font: string }) {
  // the bend: its road, curving round on the outside and with a straight kerb on the inside (the bend's too tight for the
  // inside to follow the curve), and the pavement under it, filling the outside corner down to the main road and running
  // into the roundabout's own pavement on the inside
  const bend = useMemo(() => {
    const out = edge(B.half);
    const cross = out.findIndex(([, z]) => z > -MAIN_ROAD);
    const [x0, z0] = out[cross - 1],
      [x1, z1] = out[cross];
    const atMain: [number, number] = [x0 + ((x1 - x0) * (-MAIN_ROAD - z0)) / (z1 - z0), -MAIN_ROAD];
    const pave = flat([[B.x - B.pave, B.z1 - 0.3], [B.x - B.pave, -MAIN_ROAD], atMain, BW_BEND[BW_BEND.length - 1], ...kerb(B.pave, ROUNDABOUT.edge - 0.2, -100).reverse(), [B.x + B.pave, B.z1 - 0.3]]);
    const road = flat([[B.x - B.half, B.z1 - 0.3], ...out.slice(1), ...kerb(B.half, ROUNDABOUT.ring, -110).reverse(), [B.x + B.half, B.z1 - 0.3]]);
    return { pave, road };
  }, []);
  useEffect(() => () => Object.values(bend).forEach((g) => g.dispose()), [bend]);
  return (
    <group raycast={() => null}>
      {/* the road up to each end of the bridge (the bridge, its ramps and the ground under them are drawn by RoadBridge) */}
      {RUNS.map(([a, b]) => (
        <group key={a}>
          <Strip w={B.pave * 2} d={b - a} color={PAVE} x={B.x} z={(a + b) / 2} y={0.032} />
          <Strip w={B.half * 2} d={b - a} color={ROAD} x={B.x} z={(a + b) / 2} y={0.042} />
        </group>
      ))}
      {/* the bend off the roundabout */}
      <mesh geometry={bend.pave} material={toon(PAVE)} position-y={0.034} receiveShadow />
      <mesh geometry={bend.road} material={toon(ROAD)} position-y={0.05} receiveShadow />
      <Instances geometry={geo.box(0.16, 0.02, 1.3)} color={LINE} list={DASHES} />
      <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
      <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />
      <NameSign text="Brayford Way" font={font} x={B.x + B.pave + 0.4} z={B.z1 - 3} rot={-Math.PI / 2} />
    </group>
  );
}

// The bridge over the Fossdyke, a big concrete road bridge as in real Lincoln: a thick deck on two rows of round piers
// along the quays, high enough for the narrowboats to go under and for walkers on the towpaths, with solid concrete
// parapets topped by a steel rail and long ramps up from the road on embankments walled in concrete.
const CONCRETE = 0xb9b5ad;
const CONCRETE_DARK = 0x9a958c;
const RAIL = 0x6f7680;
const SLAB = 0.6; // the deck's depth
const FOSS_Z0 = FOSSDYKE.z0,
  FOSS_Z1 = FOSSDYKE.z1;
const PARAPET = 0.9;
// a wedge, rising from nothing at z = R to T at z = 0, across x from -w/2 to w/2
function wedge(w: number, R: number, T: number) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(R, 0), new THREE.Vector2(0, T)]), { depth: w, bevelEnabled: false });
  g.rotateY(-Math.PI / 2); // shape x along z, its depth along -x
  g.translate(w / 2, 0, 0);
  return g;
}
export function RoadBridge({ p }: { p: Place; font: string }) {
  const T = B.bridge.top,
    R = B.bridge.ramp;
  const ramp = useMemo(() => ({ l: Math.hypot(R, T), a: Math.atan2(T, R) }), [R, T]);
  const bank = useMemo(() => wedge(B.pave * 2 + 0.7, R, T), [R, T]);
  useEffect(() => () => bank.dispose(), [bank]);
  const hd = p.d / 2;
  const W = B.pave * 2 + 0.7; // out to the outsides of the parapets
  // the piers, in the bridge's own coordinates, a row along each quay
  const rows = [...new Set(BW_PIERS.map(([, z]) => z - p.z))];
  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      {/* the deck: a thick concrete slab, its road and pavements on top, and a darker fascia along each edge */}
      <Part geometry={geo.box(W, SLAB, p.d)} color={CONCRETE} outline={0.05} position-y={T - SLAB / 2} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.12, SLAB + 0.1, p.d)} color={CONCRETE_DARK} outline={0.02} position={[s * (W / 2 + 0.06), T - SLAB / 2 - 0.05, 0]} />
      ))}
      {/* its underside, kept out of the shadows so it reads as one plain shade from the towpaths */}
      <mesh geometry={geo.box(W, 0.02, p.d)} material={toon(CONCRETE_DARK)} position-y={T - SLAB - 0.02} />
      <mesh geometry={geo.box(B.pave * 2, 0.02, p.d)} material={toon(PAVE)} position-y={T + 0.01} />
      <mesh geometry={geo.box(B.half * 2, 0.02, p.d)} material={toon(ROAD)} position-y={T + 0.02} />
      {/* the piers along each quay, under a cross beam */}
      {rows.map((z) => (
        <group key={z} position-z={z}>
          <Part geometry={geo.box(W - 0.6, 0.45, 1)} color={CONCRETE_DARK} outline={0.04} position-y={T - SLAB - 0.22} />
          {BW_PIERS.filter(([, pz]) => pz - p.z === z).map(([x]) => (
            <Part key={x} geometry={geo.cyl(0.38, 0.38, T - SLAB - 0.4, 14)} color={CONCRETE} outline={0.04} position={[x - p.x, (T - SLAB - 0.4) / 2, 0]} />
          ))}
        </group>
      ))}
      {/* the ramps up from the road at each end, on concrete-walled embankments */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={bank} material={toon(CONCRETE)} position-z={s * hd} scale-z={s} />
          <group position={[0, T / 2, s * (hd + R / 2)]} rotation-x={s * ramp.a}>
            <mesh geometry={geo.box(B.pave * 2, 0.04, ramp.l)} material={toon(PAVE)} position-y={0.02} />
            <mesh geometry={geo.box(B.half * 2, 0.05, ramp.l)} material={toon(ROAD)} position-y={0.03} />
            {/* the ramp's parapets, rising with it */}
            {[-1, 1].map((e) => (
              <group key={e} position-x={e * (B.pave + 0.17)}>
                <Part geometry={geo.box(0.34, PARAPET, ramp.l)} color={CONCRETE} outline={0.04} position-y={PARAPET / 2} />
                <Part geometry={geo.box(0.08, 0.08, ramp.l)} color={RAIL} outline={0.02} position-y={PARAPET + 0.35} />
              </group>
            ))}
          </group>
        </group>
      ))}
      {/* the deck's parapets: solid concrete, a steel rail on posts along the top, and a lamp at each end */}
      {[-1, 1].map((e) => (
        <group key={e} position-x={e * (B.pave + 0.17)}>
          <Part geometry={geo.box(0.34, PARAPET, p.d)} color={CONCRETE} outline={0.04} position-y={T + PARAPET / 2} />
          <Part geometry={geo.box(0.08, 0.08, p.d)} color={RAIL} outline={0.02} position-y={T + PARAPET + 0.35} />
          {Array.from({ length: Math.floor(p.d / 1.6) + 1 }, (_, i) => -hd + 0.2 + (i * (p.d - 0.4)) / Math.floor(p.d / 1.6)).map((z) => (
            <Part key={z} geometry={geo.box(0.06, 0.4, 0.06)} color={RAIL} outline={0.01} position={[0, T + PARAPET + 0.18, z]} />
          ))}
          <group position={[e * 0.1, T, e * (hd - 1)]}>
            <Part geometry={geo.cyl(0.1, 0.12, 5, 8)} color={POLE} outline={0.04} position-y={PARAPET + 2.5} />
            <Part geometry={geo.box(1.1, 0.12, 0.2)} color={POLE} outline={0.03} position={[-e * 0.5, PARAPET + 5, 0]} />
            <Part geometry={geo.box(0.5, 0.14, 0.32)} color={LAMP} outline={0.03} position={[-e * 1, PARAPET + 4.92, 0]} />
          </group>
        </group>
      ))}
      {/* the towpaths along each bank, paved under the deck */}
      <mesh geometry={geo.box(W + 6, 0.03, FOSS_Z0 - B.bridge.z0)} material={toon(PATH)} position={[0, 0.03, (B.bridge.z0 + FOSS_Z0) / 2 - p.z]} receiveShadow />
      <mesh geometry={geo.box(W + 6, 0.03, B.bridge.z1 - FOSS_Z1)} material={toon(PATH)} position={[0, 0.03, (B.bridge.z1 + FOSS_Z1) / 2 - p.z]} receiveShadow />
    </group>
  );
}
