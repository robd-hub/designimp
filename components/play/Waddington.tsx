"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Place } from "./places";
import { Part, geo, signTexture, toon, WINDOW } from "./toon";
import { Instances, type Item } from "./SincilStreets";
import { WADDINGTON } from "./colliders";
import { placeEvents, usePlay } from "./store";

// RAF Waddington, east of Canwick Road south of the Bomber Command Centre (the place raf-waddington, laid out as
// WADDINGTON in colliders.ts, where its solid parts are): fenced all round, walked into through the gate onto Canwick
// Road with its barrier up and a guardhouse; a car park, two big hangars with a Eurofighter Typhoon on the pad outside
// each, the control tower, an apron with an AWACS (its radar dish turning slowly), the Protector drone on its own pad,
// a taxiway and a long runway down the east side, its edge lights glowing at night. Laid out from the place's middle,
// x west to east and z north to south.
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

const { hw: HW, hd: HD, gate: GATE, runway: RW, taxiway: TW, apron: APRON, hangars: HANGARS, pads: PADS } = WADDINGTON;
const TYPHOON = 0x7f878f;
const TYPHOON_DARK = 0x5f666d;
const DRONE = 0xc9ccd1;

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
const PARKED = WADDINGTON.cars.map((c, i) => ({ ...c, c: CARS[i] }));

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

// The AWACS on the apron, nose to the south: a long grey fuselage, swept wings with four engines, a tall fin, and the
// radar dish on two struts over the back, turning slowly.
function Awacs({ x, z, reduce }: { x: number; z: number; reduce: boolean }) {
  const dish = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    if (!reduce) dish.current.rotation.y += dt * 0.6;
  });
  return (
    <group position={[x, 0, z]}>
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.25, 1.6, 0.6)} color={GREY_DARK} outline={0.02} position={[s * 0.5, 3.4, -2.4]} rotation-z={s * -0.25} />
      ))}
      <group ref={dish} position={[0, 4.35, -2.4]}>
        <Part geometry={geo.cyl(2.8, 2.8, 0.55, 32)} color={GREY} outline={0.05} />
        <Part geometry={geo.cyl(2.84, 2.84, 0.18, 32)} color={0x2b2633} outline={0} />
        <Part geometry={geo.box(4.8, 0.6, 0.25)} color={0x2b2633} outline={0} position-y={0.02} />
      </group>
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

// A Eurofighter Typhoon, nose to +z: a slim fuselage with the canopy up front, little canards behind the cockpit,
// delta wings, one tall fin and two engines at the back.
function Typhoon({ x, z, rot }: { x: number; z: number; rot: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={rot}>
      <Part geometry={geo.box(0.9, 0.75, 5.2)} color={TYPHOON} outline={0.04} position={[0, 1.15, -0.2]} />
      <Part geometry={geo.cone(0.45, 1.6, 12)} color={TYPHOON} outline={0.03} position={[0, 1.2, 3.2]} rotation-x={Math.PI / 2} />
      <Part geometry={geo.sphere(0.36)} color={WINDOW} outline={0.02} position={[0, 1.6, 1.7]} scale={[0.9, 0.7, 1.9]} />
      <Part geometry={geo.box(1.3, 0.5, 1.2)} color={TYPHOON_DARK} outline={0.03} position={[0, 0.72, 0.6]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* the delta wing: a long root narrowing out to the tip */}
          <Part geometry={geo.box(1.4, 0.1, 2.8)} color={TYPHOON} outline={0.03} position={[s * 1.1, 1.0, -1.1]} />
          <Part geometry={geo.box(1.0, 0.1, 1.7)} color={TYPHOON} outline={0.03} position={[s * 2.0, 1.0, -1.6]} rotation-y={s * 0.35} />
          <Part geometry={geo.box(0.7, 0.07, 0.4)} color={TYPHOON} outline={0.02} position={[s * 0.75, 1.35, 1.9]} rotation-y={s * -0.3} />
          <Part geometry={geo.cyl(0.28, 0.32, 0.6, 10)} color={TYPHOON_DARK} outline={0.02} position={[s * 0.25, 1.1, -3]} rotation-x={Math.PI / 2} />
        </group>
      ))}
      <Part geometry={geo.box(0.1, 1.4, 1.5)} color={TYPHOON} outline={0.03} position={[0, 2.1, -2.2]} rotation-x={-0.35} />
      {[
        [0, 2.4],
        [-0.8, -1],
        [0.8, -1],
      ].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0, wz]}>
          <Part geometry={geo.box(0.08, 0.7, 0.08)} color={0x2b2633} outline={0} position-y={0.55} />
          <Part geometry={geo.cyl(0.22, 0.22, 0.18, 10)} color={0x2b2633} outline={0.01} position-y={0.22} rotation-z={Math.PI / 2} />
        </group>
      ))}
    </group>
  );
}

// The Protector drone, nose to +z: a slim body with the bulge of its sensors at the nose, long thin wings, a V tail with
// a fin below, and the propeller at the back, turning.
function Protector({ x, z, rot, reduce }: { x: number; z: number; rot: number; reduce: boolean }) {
  const prop = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    if (!reduce) prop.current.rotation.z += dt * 14;
  });
  return (
    <group position={[x, 0, z]} rotation-y={rot}>
      <Part geometry={geo.cyl(0.32, 0.22, 4.4, 12)} color={DRONE} outline={0.03} position={[0, 1.0, 0]} rotation-x={Math.PI / 2} />
      <Part geometry={geo.sphere(0.45)} color={DRONE} outline={0.03} position={[0, 1.12, 2.1]} scale={[0.9, 0.85, 1.3]} />
      <Part geometry={geo.sphere(0.2)} color={0x2b2633} outline={0.01} position={[0, 0.72, 1.7]} />
      <Part geometry={geo.box(10, 0.08, 0.55)} color={DRONE} outline={0.03} position={[0, 1.32, 0.2]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(1.3, 0.06, 0.45)} color={DRONE} outline={0.02} position={[s * 0.5, 1.35, -2]} rotation-z={s * 0.6} />
      ))}
      <Part geometry={geo.box(0.06, 0.6, 0.4)} color={DRONE} outline={0.02} position={[0, 0.65, -2]} />
      <group ref={prop} position={[0, 1.0, -2.35]}>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a) => (
          <Part key={a} geometry={geo.box(0.12, 0.7, 0.04)} color={0x2b2633} outline={0} position={[Math.sin(a) * 0.35, Math.cos(a) * 0.35, 0]} rotation-z={-a} />
        ))}
      </group>
      {[
        [0, 1.6],
        [-0.6, -0.3],
        [0.6, -0.3],
      ].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0, wz]}>
          <Part geometry={geo.box(0.06, 0.6, 0.06)} color={0x2b2633} outline={0} position-y={0.45} />
          <Part geometry={geo.cyl(0.16, 0.16, 0.12, 10)} color={0x2b2633} outline={0.01} position-y={0.16} rotation-z={Math.PI / 2} />
        </group>
      ))}
    </group>
  );
}

export function Waddington({ p, font, reduce }: { p: Place; font: string; reduce: boolean }) {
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
        {PADS.map((b) => (
          <mesh key={b.z0} geometry={geo.box(b.x1 - b.x0, 0.03, b.z1 - b.z0)} material={toon(CONCRETE)} position={[(b.x0 + b.x1) / 2, 0.037, (b.z0 + b.z1) / 2]} receiveShadow />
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
      {/* the barrier's up: come on in */}
      <group position={[-HW, 0.95, GATE - 0.3]} rotation-x={-1.35}>
        <Part geometry={geo.box(0.12, 0.12, GATE * 2 - 0.6)} color={0xd0202e} outline={0.02} position-z={-(GATE - 0.3)} />
        {[-1.6, 0, 1.6].map((dz) => (
          <Part key={dz} geometry={geo.box(0.13, 0.13, 0.5)} color={0xfafafa} outline={0} position-z={-(GATE - 0.3) + dz} />
        ))}
      </group>
      <Part geometry={geo.box(2.4, 2.2, 2.4)} color={TOWER} outline={0.04} position={[WADDINGTON.guard.x, 1.1, WADDINGTON.guard.z]} />
      <Part geometry={geo.box(2.8, 0.25, 2.8)} color={0x1f3a5f} outline={0.03} position={[WADDINGTON.guard.x, 2.3, WADDINGTON.guard.z]} />
      <Part geometry={geo.box(0.1, 0.8, 1.6)} color={WINDOW} outline={0.02} position={[WADDINGTON.guard.x + 1.22, 1.4, WADDINGTON.guard.z]} />
      <Part geometry={geo.box(0.1, 0.8, 1.6)} color={WINDOW} outline={0.02} position={[WADDINGTON.guard.x - 1.22, 1.4, WADDINGTON.guard.z]} />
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

      <Awacs x={WADDINGTON.awacs.x} z={WADDINGTON.awacs.z} reduce={reduce} />
      {WADDINGTON.typhoons.map((t) => (
        <Typhoon key={t.z} x={t.x} z={t.z} rot={Math.PI / 2} />
      ))}
      <Protector x={WADDINGTON.protector.x} z={WADDINGTON.protector.z} rot={Math.PI / 2} reduce={reduce} />

      {/* the windsock by the runway */}
      <Part geometry={geo.cyl(0.07, 0.07, 3.2, 6)} color={0x2b2633} outline={0.02} position={[18.5, 1.6, -22]} />
      <Part geometry={geo.cone(0.4, 1.8, 10)} color={0xff7a1a} outline={0.02} position={[19.4, 3, -22]} rotation-z={Math.PI / 2} />
    </group>
  );
}
