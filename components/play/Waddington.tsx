"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Place } from "./places";
import { Part, geo, signTexture, toon, WINDOW } from "./toon";
import { Instances, type Item } from "./SincilStreets";
import { placeEvents, usePlay } from "./store";

// RAF Waddington, east of Canwick Road between Pelham Bridge and the Bomber Command Centre (the place raf-waddington;
// the real station is a few miles south of the city, beyond the Centre). Fenced all round and not open to walk into:
// the gate onto Canwick Road with its barrier down and a guardhouse, a car park, two big hangars, the control tower, an
// apron with a large grey four-engine surveillance jet, a taxiway and a long runway down the east side, its edge
// lights glowing at night. Laid out from the place's middle, x west to east and z north to south.
const GRASS = 0x6fbf5e;
const RUNWAY = 0x55515c;
const TAXI = 0x6b6573;
const CONCRETE = 0x9a978f;
const PAINT = 0xf5f5f0;
const FENCE = 0x3d4a3a;
const HANGAR = 0x8f9aa3;
const HANGAR_ROOF = 0x6d7882;
const DOOR = 0x3a3f46;
const GREY = 0xb8bcc2;
const GREY_DARK = 0x8d939a;
const TOWER = 0xe6e0d0;
const CARS = [0xd0202e, 0x2b59c3, 0xf2f2f2, 0x2b2633, 0x9aa5b1, 0x3aa655];

const HW = 22.5, // half the base's width, west to east
  HD = 34; // half its length, north to south
const GATE = 3.5; // half the gate's width, in the middle of the west fence
const RW = { x0: 8.5, x1: 15.5, z0: -30, z1: 30 };
const TW = { x0: 1, x1: 4, z0: -26, z1: 26 };
const APRON = { x0: -18, x1: 1, z0: -26, z1: -8 };
const HANGARS = [
  { x: -14.5, z: 7, w: 13, d: 11 },
  { x: -14.5, z: 21, w: 13, d: 11 },
];

// fence posts round the edge, leaving the gate
const POSTS: Item[] = [];
for (let x = -HW; x <= HW; x += 3) POSTS.push({ at: [x, 0.8, -HD], rot: 0 }, { at: [x, 0.8, HD], rot: 0 });
for (let z = -HD + 3; z < HD; z += 3) {
  POSTS.push({ at: [HW, 0.8, z], rot: 0 });
  if (Math.abs(z) > GATE) POSTS.push({ at: [-HW, 0.8, z], rot: 0 });
}
// runway edge lights and the centre line's dashes
const LIGHTS: [number, number][] = [];
for (let z = RW.z0 + 1; z <= RW.z1 - 1; z += 4) LIGHTS.push([RW.x0 + 0.3, z], [RW.x1 - 0.3, z]);
const DASHES: Item[] = [];
for (let z = RW.z0 + 6; z <= RW.z1 - 6; z += 4) DASHES.push({ at: [(RW.x0 + RW.x1) / 2, 0.07, z], rot: 0 });
const PARKED = Array.from({ length: 6 }, (_, i) => ({ x: -20 + (i % 3) * 2.6, z: -5 + Math.floor(i / 3) * 4.2, c: CARS[i] }));

function RunwayLights({ night }: { night: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    LIGHTS.forEach(([x, z], i) => ref.current.setMatrixAt(i, m.makeTranslation(x, 0.12, z)));
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[geo.sphere(0.14, 8, 6), undefined, LIGHTS.length]} raycast={() => null}>
      <meshBasicMaterial color={night ? 0xfff1a8 : 0xd8d2b0} toneMapped={false} />
    </instancedMesh>
  );
}

// The big grey jet on the apron, nose to the south: a long fuselage, swept wings with four engines, and a tall fin.
function Jet({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.cyl(1, 1, 15, 16)} color={GREY} outline={0.05} position={[0, 2, 0]} rotation-x={Math.PI / 2} />
      <Part geometry={geo.sphere(1)} color={GREY} outline={0.04} position={[0, 2, 7.5]} scale={[1, 0.95, 1.6]} />
      <Part geometry={geo.cone(1, 3, 16)} color={GREY} outline={0.04} position={[0, 2.2, -8.9]} rotation-x={-Math.PI / 2} />
      {/* the cockpit windows */}
      <Part geometry={geo.box(1.2, 0.3, 0.6)} color={WINDOW} outline={0.02} position={[0, 2.65, 8.3]} rotation-x={-0.4} />
      {/* wings, swept back, with two engines under each */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.box(8, 0.25, 2.6)} color={GREY_DARK} outline={0.04} position={[s * 4.6, 1.6, -0.8]} rotation-y={-s * 0.35} />
          {[2.8, 5.6].map((d) => (
            <Part key={d} geometry={geo.cyl(0.42, 0.42, 1.8, 12)} color={GREY} outline={0.03} position={[s * d, 1.05, 0.4 - d * 0.35]} rotation-x={Math.PI / 2} />
          ))}
          <Part geometry={geo.box(3, 0.18, 1.3)} color={GREY_DARK} outline={0.03} position={[s * 1.9, 2.5, -8.3]} rotation-y={-s * 0.3} />
        </group>
      ))}
      <Part geometry={geo.box(0.25, 3, 2.2)} color={GREY_DARK} outline={0.04} position={[0, 4, -8.3]} rotation-x={-0.3} />
      {/* wheels */}
      {[
        [0, 6],
        [-1.2, -0.5],
        [1.2, -0.5],
      ].map(([wx, wz], i) => (
        <Part key={i} geometry={geo.cyl(0.35, 0.35, 0.3, 10)} color={0x2b2633} outline={0.02} position={[wx, 0.35, wz]} rotation-z={Math.PI / 2} />
      ))}
    </group>
  );
}

export function Waddington({ p, font }: { p: Place; font: string }) {
  const night = usePlay((s) => s.night);
  const sign = useMemo(() => signTexture(p.name, "#1f3a5f", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      <group raycast={() => null}>
        <mesh geometry={geo.box(HW * 2, 0.02, HD * 2)} material={toon(GRASS)} position-y={0.02} receiveShadow />
        {/* the way in off Canwick Road, through the gate to the car park */}
        <mesh geometry={geo.box(7, 0.03, GATE * 2 - 0.6)} material={toon(TAXI)} position={[-HW - 1.5, 0.035, 0]} receiveShadow />
        <mesh geometry={geo.box(10, 0.03, 2.6)} material={toon(TAXI)} position={[-HW + 5, 0.035, -0.5]} receiveShadow />
        <mesh geometry={geo.box(9, 0.03, 9)} material={toon(TAXI)} position={[-17.4, 0.036, -3]} receiveShadow />
        <mesh geometry={geo.box(RW.x1 - RW.x0, 0.03, RW.z1 - RW.z0)} material={toon(RUNWAY)} position={[(RW.x0 + RW.x1) / 2, 0.04, 0]} receiveShadow />
        <mesh geometry={geo.box(TW.x1 - TW.x0, 0.03, TW.z1 - TW.z0)} material={toon(TAXI)} position={[(TW.x0 + TW.x1) / 2, 0.038, 0]} receiveShadow />
        {[TW.z0, TW.z1].map((z) => (
          <mesh key={z} geometry={geo.box(RW.x0 - TW.x0, 0.03, 3)} material={toon(TAXI)} position={[(TW.x0 + RW.x0) / 2, 0.039, z]} receiveShadow />
        ))}
        <mesh geometry={geo.box(APRON.x1 - APRON.x0, 0.03, APRON.z1 - APRON.z0)} material={toon(CONCRETE)} position={[(APRON.x0 + APRON.x1) / 2, 0.037, (APRON.z0 + APRON.z1) / 2]} receiveShadow />
        {/* runway markings: the centre line, and the threshold bars at each end */}
        <Instances geometry={geo.box(0.25, 0.02, 2)} color={PAINT} list={DASHES} />
        {[RW.z0 + 1.5, RW.z1 - 1.5].map((z) =>
          [-2.4, -1.2, 0, 1.2, 2.4].map((dx) => <mesh key={`${z},${dx}`} geometry={geo.box(0.6, 0.02, 2.4)} material={toon(PAINT)} position={[(RW.x0 + RW.x1) / 2 + dx, 0.07, z]} />),
        )}
      </group>
      <RunwayLights night={night} />

      {/* the fence: posts and three strands, with the gate left open in the west side for the barrier */}
      <Instances geometry={geo.box(0.12, 1.6, 0.12)} color={FENCE} list={POSTS} outline={0.02} />
      {[0.5, 1, 1.5].map((y) => (
        <group key={y}>
          {[-HD, HD].map((z) => (
            <Part key={z} geometry={geo.box(HW * 2, 0.05, 0.05)} color={FENCE} outline={0} position={[0, y, z]} />
          ))}
          <Part geometry={geo.box(0.05, 0.05, HD * 2)} color={FENCE} outline={0} position={[HW, y, 0]} />
          {[-1, 1].map((s) => (
            <Part key={s} geometry={geo.box(0.05, 0.05, HD - GATE)} color={FENCE} outline={0} position={[-HW, y, (s * (HD + GATE)) / 2]} />
          ))}
        </group>
      ))}
      {/* the barrier, down, and the guardhouse beside it */}
      <Part geometry={geo.box(0.3, 1, 0.3)} color={0x2b2633} outline={0.02} position={[-HW, 0.5, GATE - 0.3]} />
      <Part geometry={geo.box(0.12, 0.12, GATE * 2 - 0.6)} color={0xd0202e} outline={0.02} position={[-HW, 0.95, 0]} />
      {[-1.6, 0, 1.6].map((dz) => (
        <Part key={dz} geometry={geo.box(0.13, 0.13, 0.5)} color={0xfafafa} outline={0} position={[-HW, 0.95, dz]} />
      ))}
      <Part geometry={geo.box(2.4, 2.2, 2.4)} color={TOWER} outline={0.04} position={[-HW + 2, 1.1, GATE + 1.6]} />
      <Part geometry={geo.box(2.8, 0.25, 2.8)} color={0x1f3a5f} outline={0.03} position={[-HW + 2, 2.3, GATE + 1.6]} />
      <Part geometry={geo.box(0.1, 0.8, 1.6)} color={WINDOW} outline={0.02} position={[-HW + 0.78, 1.4, GATE + 1.6]} />
      {/* the name board outside the gate */}
      {[-1.1, 1.1].map((dz) => (
        <Part key={dz} geometry={geo.box(0.12, 1.6, 0.12)} color={0x2b2633} outline={0.02} position={[-HW - 2, 0.8, -GATE - 2.2 + dz]} />
      ))}
      <mesh position={[-HW - 2.08, 1.55, -GATE - 2.2]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[2.6, 0.7]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>

      {/* the car park */}
      {PARKED.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]}>
          <Part geometry={geo.box(1.4, 0.6, 2.6)} color={c.c} outline={0.03} position-y={0.45} />
          <Part geometry={geo.box(1.2, 0.45, 1.4)} color={WINDOW} outline={0.02} position={[0, 0.95, -0.1]} />
        </group>
      ))}

      {/* the hangars, their great doors facing the taxiway */}
      {HANGARS.map((h) => (
        <group key={h.z} position={[h.x, 0, h.z]}>
          <Part geometry={geo.box(h.w, 3.4, h.d)} color={HANGAR} outline={0.06} position-y={1.7} />
          <Part geometry={geo.cyl(h.d / 2, h.d / 2, h.w, 24)} color={HANGAR_ROOF} outline={0.05} position-y={3.4} rotation-z={Math.PI / 2} scale={[0.55, 1, 1]} />
          <Part geometry={geo.box(0.1, 3, h.d - 1.6)} color={DOOR} outline={0.02} position={[h.w / 2 + 0.03, 1.6, 0]} />
          {[-1, 1].map((s) => (
            <Part key={s} geometry={geo.box(0.12, 3, 0.15)} color={HANGAR_ROOF} outline={0.01} position={[h.w / 2 + 0.06, 1.6, s * (h.d / 4)]} />
          ))}
        </group>
      ))}

      {/* the control tower, looking out over the apron and the runway */}
      <group position={[-14, 0, -30]}>
        <Part geometry={geo.box(5, 4, 4.5)} color={TOWER} outline={0.05} position-y={2} />
        {[0.9, 2.6].map((y) => (
          <Part key={y} geometry={geo.box(5.04, 0.6, 4.54)} color={WINDOW} outline={0.02} position-y={y} />
        ))}
        <Part geometry={geo.box(5.4, 0.2, 4.9)} color={0x2b2633} outline={0.03} position-y={4.1} />
        <Part geometry={geo.box(3.4, 1.5, 3.4)} color={night ? 0xfff1a8 : WINDOW} outline={0.04} position-y={4.95} />
        <Part geometry={geo.box(3.9, 0.25, 3.9)} color={0x2b2633} outline={0.03} position-y={5.8} />
        <Part geometry={geo.cyl(0.06, 0.06, 1.6, 6)} color={0x2b2633} outline={0.01} position={[1.2, 6.7, 1.2]} />
      </group>

      <Jet x={-8.5} z={-17} />

      {/* the windsock by the runway */}
      <Part geometry={geo.cyl(0.07, 0.07, 3.2, 6)} color={0x2b2633} outline={0.02} position={[18.5, 1.6, -22]} />
      <Part geometry={geo.cone(0.4, 1.8, 10)} color={0xff7a1a} outline={0.02} position={[19.4, 3, -22]} rotation-z={Math.PI / 2} />
    </group>
  );
}
