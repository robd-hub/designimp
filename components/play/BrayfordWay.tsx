"use client";

import { useMemo } from "react";
import type { Place } from "./places";
import { BRAYFORD_WAY } from "./colliders";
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
const [ax, az] = B.link.from,
  [bx, bz] = B.link.to;
const linkLen = Math.hypot(bx - ax, bz - az) + 1.5; // run a little into the straight and the roundabout
const linkRot = Math.atan2(bx - ax, bz - az);
// lamps up the east side, clear of the bridge; dashes down the middle, off the bridge
const off = (z: number) => z < B.bridge.z0 - B.bridge.ramp - 1 || z > B.bridge.z1 + B.bridge.ramp + 1;
const LAMPS = Array.from({ length: Math.floor(len / 12) }, (_, i) => B.z0 + 6 + i * 12).filter(off);
const POLES = LAMPS.map((z): Item => ({ at: [B.x + B.half + 0.6, groundY(z) + 1.6, z], rot: 0 }));
const BULBS = LAMPS.map((z): Item => ({ at: [B.x + B.half + 0.6, groundY(z) + 3.3, z], rot: 0 }));
const DASHES = Array.from({ length: Math.floor(len / 3) }, (_, i) => B.z0 + 1.5 + i * 3)
  .filter(off)
  .map((z): Item => ({ at: [B.x, 0.06, z], rot: 0 }));

export default function BrayfordWay({ font }: { font: string }) {
  return (
    <group raycast={() => null}>
      <Strip w={B.pave * 2} d={len} color={PAVE} x={B.x} z={(B.z0 + B.z1) / 2} y={0.032} />
      <Strip w={B.half * 2} d={len} color={ROAD} x={B.x} z={(B.z0 + B.z1) / 2} y={0.042} />
      {/* the bend off the roundabout */}
      <group position={[(ax + bx) / 2, 0, (az + bz) / 2]} rotation-y={linkRot}>
        <mesh geometry={geo.box(B.pave * 2, 0.02, linkLen)} material={toon(PAVE)} position-y={0.031} receiveShadow />
        <mesh geometry={geo.box(B.half * 2, 0.02, linkLen)} material={toon(ROAD)} position-y={0.041} receiveShadow />
      </group>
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
