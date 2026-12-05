"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Place } from "./places";
import { BRAYFORD_WAY, BW_BEND, ROUNDABOUT } from "./colliders";
import { Instances, NameSign, type Item } from "./SincilStreets";
import { Part, geo, toon, LAMP } from "./toon";
import { Strip, groundY } from "./terrain";
import { placeEvents } from "./store";

// Brayford Way (laid out as BRAYFORD_WAY in colliders.ts): north off the tank roundabout, bearing north-west at first,
// then straight up the west side of the map over the Fossdyke to West Parade. The road is drawn here; its bridge over
// the Fossdyke is the place brayford-way, drawn by RoadBridge below.
const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const LINE = 0xf2d06b;
const POLE = 0x2b2633;
const STONE = 0xc9bfa6;
const STONE_DARK = 0xa99f86;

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
      <Strip w={B.pave * 2} d={len} color={PAVE} x={B.x} z={(B.z0 + B.z1) / 2} y={0.032} />
      <Strip w={B.half * 2} d={len} color={ROAD} x={B.x} z={(B.z0 + B.z1) / 2} y={0.042} />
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

// The bridge over the Fossdyke: a low stone deck with parapets, ramped up from the road either side.
export function RoadBridge({ p }: { p: Place; font: string }) {
  const T = B.bridge.top,
    R = B.bridge.ramp;
  const ramp = useMemo(() => ({ l: Math.hypot(R, T), a: Math.atan2(T, R) }), [R, T]);
  const hd = p.d / 2;
  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      <Part geometry={geo.box(B.pave * 2 + 0.6, 0.3, p.d)} color={STONE} outline={0.05} position-y={T - 0.15} />
      <mesh geometry={geo.box(B.pave * 2, 0.02, p.d)} material={toon(PAVE)} position-y={T + 0.01} />
      <mesh geometry={geo.box(B.half * 2, 0.02, p.d)} material={toon(ROAD)} position-y={T + 0.02} />
      {/* the ramps up from the road at each end */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, T / 2, s * (hd + R / 2)]} rotation-x={s * ramp.a}>
          <mesh geometry={geo.box(B.pave * 2, 0.04, ramp.l)} material={toon(PAVE)} />
          <mesh geometry={geo.box(B.half * 2, 0.05, ramp.l)} material={toon(ROAD)} position-y={0.01} />
        </group>
      ))}
      {/* parapets, with a pier at each corner */}
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * (B.pave + 0.15)}>
          <Part geometry={geo.box(0.3, 0.8, p.d)} color={STONE} outline={0.04} position-y={T + 0.4} />
          <Part geometry={geo.box(0.32, 0.08, p.d + 0.02)} color={STONE_DARK} outline={0.02} position-y={T + 0.84} />
          {[-1, 1].map((e) => (
            <Part key={e} geometry={geo.box(0.5, 1.1, 0.5)} color={STONE_DARK} outline={0.03} position={[0, T + 0.55, e * (hd - 0.25)]} />
          ))}
        </group>
      ))}
    </group>
  );
}
