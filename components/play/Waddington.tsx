"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Place } from "./places";
import { Part, geo, signTexture, toon, WINDOW } from "./toon";
import { Instances, type Item } from "./SincilStreets";
import { WADDINGTON } from "./colliders";
import { placeEvents, usePlay } from "./store";
import { Roundel, TyphoonPair } from "./WaddingtonJets";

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
const DRONE = 0xc9ccd1;
const { lane: LANE, chicane: CHICANE, hut: HUT, barrier2: BARRIER2 } = WADDINGTON;
const HIVIS = 0xf2d230;
const BLUE = 0x1f3a5f;

// A guard on duty: dark uniform, hi-vis vest, cap. Faces +z at rot 0.
function Guard({ x, z, rot }: { x: number; z: number; rot: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={rot}>
      {[-0.13, 0.13].map((dx) => (
        <Part key={dx} geometry={geo.box(0.2, 0.62, 0.22)} color={0x2b3a52} outline={0.02} position={[dx, 0.31, 0]} />
      ))}
      <Part geometry={geo.box(0.58, 0.7, 0.34)} color={HIVIS} outline={0.03} position-y={0.97} />
      {[-0.35, 0.35].map((dx) => (
        <Part key={dx} geometry={geo.box(0.14, 0.62, 0.2)} color={0x2b3a52} outline={0.02} position={[dx, 0.95, 0]} />
      ))}
      <Part geometry={geo.sphere(0.2, 10, 8)} color={0xf0c8a0} outline={0.03} position-y={1.52} />
      <Part geometry={geo.box(0.42, 0.14, 0.42)} color={BLUE} outline={0.02} position-y={1.7} />
    </group>
  );
}

// A raised barrier: post at one side of the lane, the red and white arm pointing up.
function RaisedBarrier({ x, z, len }: { x: number; z: number; len: number }) {
  return (
    <>
      <Part geometry={geo.box(0.3, 1, 0.3)} color={0x2b2633} outline={0.02} position={[x, 0.5, z]} />
      <group position={[x, 0.95, z]} rotation-x={-1.35}>
        <Part geometry={geo.box(0.12, 0.12, len)} color={0xd0202e} outline={0.02} position-z={-len / 2} />
        {[0.2, 0.9, 1.6].map((dz) => (
          <Part key={dz} geometry={geo.box(0.13, 0.13, 0.5)} color={0xfafafa} outline={0} position-z={-len + 0.4 + dz} />
        ))}
      </group>
    </>
  );
}

// The checkpoint just inside the gate: low walls down both sides of the lane, three striped blocks that make it an
// S-bend, a second barrier and a guard hut at the far end, a STOP board, and guards.
function Checkpoint({ font, night }: { font: string; night: boolean }) {
  const stop = useMemo(() => signTexture("STOP · GUARDROOM", "#a8232f", font), [font]);
  useEffect(() => () => stop.dispose(), [stop]);
  const mid = (LANE.x0 + LANE.x1) / 2,
    long = LANE.x1 - LANE.x0;
  return (
    <group raycast={() => null}>
      {[LANE.z0, LANE.z1].map((z) => (
        <group key={z}>
          <Part geometry={geo.box(long, 0.55, 0.3)} color={CONCRETE} outline={0.02} position={[mid, 0.28, z]} />
          <Part geometry={geo.box(long, 0.1, 0.34)} color={0xd0202e} outline={0} position={[mid, 0.58, z]} />
        </group>
      ))}
      {CHICANE.map((b, i) => (
        <group key={i} position={[(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2]}>
          <Part geometry={geo.box(b.x1 - b.x0, 0.9, b.z1 - b.z0)} color={PAINT} outline={0.03} position-y={0.45} />
          {[-1.2, 0, 1.2].map((dz) => (
            <Part key={dz} geometry={geo.box(b.x1 - b.x0 + 0.04, 0.9, 0.6)} color={0xd0202e} outline={0} position={[0, 0.45, dz]} />
          ))}
        </group>
      ))}
      <mesh position={[CHICANE[0].x0 - 0.08, 1.45, (CHICANE[0].z0 + CHICANE[0].z1) / 2]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshBasicMaterial map={stop} toneMapped={false} />
      </mesh>
      {[-0.8, 0.8].map((dz) => (
        <Part key={dz} geometry={geo.box(0.1, 0.55, 0.1)} color={0x2b2633} outline={0.01} position={[CHICANE[0].x0 - 0.05, 1.1, (CHICANE[0].z0 + CHICANE[0].z1) / 2 + dz]} />
      ))}
      <RaisedBarrier x={BARRIER2.x} z={BARRIER2.z1 + 0.3} len={BARRIER2.z1 - BARRIER2.z0} />
      <Part geometry={geo.box(HUT.w, 2.2, HUT.d)} color={TOWER} outline={0.04} position={[HUT.x, 1.1, HUT.z]} />
      <Part geometry={geo.box(HUT.w + 0.4, 0.25, HUT.d + 0.4)} color={BLUE} outline={0.03} position={[HUT.x, 2.3, HUT.z]} />
      <Part geometry={geo.box(1.8, 0.8, 0.1)} color={WINDOW} outline={0.02} position={[HUT.x, 1.4, HUT.z + HUT.d / 2 + 0.02]} />
      <mesh geometry={geo.sphere(0.16, 8, 6)} position={[HUT.x + 1.1, 2.6, HUT.z + 1]}>
        <meshBasicMaterial color={night ? 0xff5a4a : 0x8a5a55} toneMapped={false} />
      </mesh>
      <Guard x={-HW - 1.1} z={-4.4} rot={-Math.PI / 2} />
      <Guard x={-HW - 1.4} z={3.5} rot={-Math.PI / 2} />
      <Guard x={BARRIER2.x - 2.6} z={LANE.z0 - 0.5} rot={0} />
      <Guard x={BARRIER2.x + 2.3} z={LANE.z0 - 0.5} rot={0} />
    </group>
  );
}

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
// the taxiway's yellow centre line, down its length and along the links to the runway
const TAXI_LINE: Item[] = [];
for (let z = TW.z0; z <= TW.z1; z += 2) TAXI_LINE.push({ at: [(TW.x0 + TW.x1) / 2, 0.06, z], rot: 0 });
for (const z of [TW.z0, TW.z1]) for (let x = TW.x1; x < RW.x0; x += 2) TAXI_LINE.push({ at: [x, 0.06, z], rot: Math.PI / 2 });
const [BOWSER, TENDER] = WADDINGTON.kit;
const [RADAR, FLOOD_N, FLOOD_S, FLAG] = WADDINGTON.poles;

// The RAF ensign on its pole: air-force blue with the Union flag in the corner and a roundel in the fly.
function Ensign({ x, z }: { x: number; z: number }) {
  const w = 1.5,
    h = 0.85,
    pole = 4;
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.cyl(0.05, 0.06, pole, 6)} color={0xe8e4da} outline={0.02} position-y={pole / 2} />
      <Part geometry={geo.sphere(0.09, 8, 6)} color={0xd4af37} outline={0.02} position-y={pole + 0.05} />
      <group position={[0, pole - h / 2 - 0.08, 0]}>
        <Part geometry={geo.box(w, h, 0.03)} color={0x5d8fd0} outline={0.02} position-x={w / 2} />
        <group position={[w / 4, h / 4, 0.03]}>
          <Part geometry={geo.box(w / 2, h / 2, 0.02)} color={0x1f3a8f} outline={0} />
          <Part geometry={geo.box(w / 2, 0.1, 0.03)} color={0xf5f5f0} outline={0} />
          <Part geometry={geo.box(0.1, h / 2, 0.03)} color={0xf5f5f0} outline={0} />
          <Part geometry={geo.box(w / 2, 0.05, 0.04)} color={0xd0202e} outline={0} />
          <Part geometry={geo.box(0.05, h / 2, 0.04)} color={0xd0202e} outline={0} />
        </group>
        {[1, -1].map((s) => (
          <Roundel key={s} r={0.2} position={[w * 0.72, -h / 6, s * 0.03]} rotation-x={Math.PI / 2} />
        ))}
      </group>
    </group>
  );
}

// The air traffic radar by the tower: a mast with the long antenna sweeping round on top.
function Radar({ x, z, reduce }: { x: number; z: number; reduce: boolean }) {
  const spin = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    if (!reduce) spin.current.rotation.y += dt * 1.6;
  });
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(0.9, 0.5, 0.9)} color={TOWER} outline={0.02} position-y={0.25} />
      <Part geometry={geo.cyl(0.12, 0.16, 3.4, 8)} color={0xd8d4c8} outline={0.02} position-y={2.2} />
      <group ref={spin} position-y={4}>
        <Part geometry={geo.box(2.6, 0.5, 0.18)} color={PAINT} outline={0.02} position-z={0.15} rotation-x={-0.2} />
        <Part geometry={geo.box(0.3, 0.3, 0.3)} color={0x2b2633} outline={0.02} />
      </group>
    </group>
  );
}

// A floodlight mast over the apron, its lamps lit at night.
function Flood({ x, z, night }: { x: number; z: number; night: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.cyl(0.08, 0.12, 6, 6)} color={0x8d939a} outline={0.02} position-y={3} />
      <Part geometry={geo.box(1.4, 0.35, 0.4)} color={0x2b2633} outline={0.02} position={[0.3, 6, 0]} />
      <mesh geometry={geo.box(1.2, 0.1, 0.3)} position={[0.3, 5.8, 0]} raycast={() => null}>
        <meshBasicMaterial color={night ? 0xfff1a8 : 0xd8d2b0} toneMapped={false} />
      </mesh>
    </group>
  );
}

// A truck: the cab at the front (+z), the body behind.
function Truck({ x, z, rot, cab, body, tank }: { x: number; z: number; rot: number; cab: number; body: number; tank?: boolean }) {
  return (
    <group position={[x, 0, z]} rotation-y={rot}>
      <Part geometry={geo.box(1.5, 1.2, 1.2)} color={cab} outline={0.03} position={[0, 0.95, 1.4]} />
      <Part geometry={geo.box(1.3, 0.45, 0.1)} color={WINDOW} outline={0.01} position={[0, 1.25, 2.02]} />
      {tank ? (
        <Part geometry={geo.cyl(0.7, 0.7, 2.6, 14)} color={body} outline={0.03} position={[0, 1.15, -0.55]} rotation-x={Math.PI / 2} />
      ) : (
        <>
          <Part geometry={geo.box(1.6, 1.5, 2.8)} color={body} outline={0.03} position={[0, 1.1, -0.5]} />
          <Part geometry={geo.box(1.62, 0.2, 2.82)} color={0xd0202e} outline={0} position={[0, 1.1, -0.5]} />
          <Part geometry={geo.box(0.9, 0.2, 0.3)} color={0x2b8cff} outline={0.01} position={[0, 1.6, 1.4]} />
        </>
      )}
      {[-1.4, 0, 1.4].map((wz) =>
        [-1, 1].map((s) => (
          <Part key={`${wz},${s}`} geometry={geo.cyl(0.32, 0.32, 0.25, 10)} color={0x2b2633} outline={0.01} position={[s * 0.72, 0.32, wz]} rotation-z={Math.PI / 2} />
        )),
      )}
    </group>
  );
}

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

// The AWACS on the apron, nose to the south: a long grey fuselage up on its gear (high enough to walk under the wings),
// swept wings with four engines, a tall fin, roundels, and the radar dish on two struts over the back, turning slowly.
const LIFT = 1.4;
function Awacs({ x, z, reduce }: { x: number; z: number; reduce: boolean }) {
  const dish = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    if (!reduce) dish.current.rotation.y += dt * 0.6;
  });
  return (
    <group position={[x, 0, z]}>
      {/* the gear: the nose wheel and the two main legs */}
      {[
        [0, 6, 1],
        [-1.2, -0.5, 2],
        [1.2, -0.5, 2],
      ].map(([wx, wz, n], i) => (
        <group key={i} position={[wx, 0, wz]}>
          <Part geometry={geo.box(0.14, 2.2, 0.14)} color={GREY_DARK} outline={0.02} position-y={1.4} />
          {Array.from({ length: n }, (_, k) => (
            <Part key={k} geometry={geo.cyl(0.35, 0.35, 0.3, 10)} color={0x2b2633} outline={0.02} position={[0, 0.35, (k - (n - 1) / 2) * 0.75]} rotation-z={Math.PI / 2} />
          ))}
        </group>
      ))}
      <group position-y={LIFT}>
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
        {/* the cockpit windows, and a row of little windows down each side */}
        <Part geometry={geo.box(1.2, 0.3, 0.6)} color={WINDOW} outline={0.02} position={[0, 2.65, 8.3]} rotation-x={-0.4} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Part geometry={geo.box(0.05, 0.16, 9)} color={WINDOW} outline={0} position={[s * 0.99, 2.35, 1.5]} />
            <Roundel r={0.42} position={[s * 1.01, 2, -5]} rotation-z={(s * Math.PI) / 2} />
          </group>
        ))}
        {/* wings, swept back, with two engines under each */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Part geometry={geo.box(8, 0.25, 2.6)} color={GREY_DARK} outline={0.04} position={[s * 4.6, 1.6, -2.1]} rotation-y={s * 0.35} />
            <Roundel r={0.6} position={[s * 6, 1.74, -2.6]} />
            {[2.8, 5.6].map((d) => (
              <group key={d} position={[s * d, 1.05, 0.4 - d * 0.35]}>
                <Part geometry={geo.cyl(0.42, 0.42, 1.8, 12)} color={GREY} outline={0.03} rotation-x={Math.PI / 2} />
                <Part geometry={geo.box(0.12, 0.45, 1)} color={GREY_DARK} outline={0.01} position={[0, 0.4, -0.2]} />
              </group>
            ))}
            <Part geometry={geo.box(3, 0.18, 1.3)} color={GREY_DARK} outline={0.03} position={[s * 1.9, 2.5, -8.3]} rotation-y={s * 0.3} />
          </group>
        ))}
        <Part geometry={geo.box(0.25, 3, 2.2)} color={GREY_DARK} outline={0.04} position={[0, 4, -8.3]} rotation-x={-0.3} />
        {[0xd0202e, 0xf5f5f0, 0x1f3a8f].map((c, i) => (
          <Part key={c} geometry={geo.box(0.3, 0.7, 0.4)} color={c} outline={0} position={[0, 4.4, -8.1 - i * 0.4]} rotation-x={-0.3} />
        ))}
      </group>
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
        <mesh geometry={geo.box(7, 0.03, GATE * 2 - 0.6)} material={toon(TAXI)} position={[-HW - 1.5, 0.036, 0]} receiveShadow />
        <mesh geometry={geo.box(LANE.x1 - LANE.x0, 0.03, LANE.z1 - LANE.z0)} material={toon(TAXI)} position={[(LANE.x0 + LANE.x1) / 2, 0.036, (LANE.z0 + LANE.z1) / 2]} receiveShadow />
        <mesh geometry={geo.box(9, 0.03, 6.4)} material={toon(TAXI)} position={[-17.4, 0.036, -10.8]} receiveShadow />
        <mesh geometry={geo.box(RW.x1 - RW.x0, 0.03, RW.z1 - RW.z0)} material={toon(RUNWAY)} position={[(RW.x0 + RW.x1) / 2, 0.041, 0]} receiveShadow />
        <mesh geometry={geo.box(TW.x1 - TW.x0, 0.03, TW.z1 - TW.z0)} material={toon(TAXI)} position={[(TW.x0 + TW.x1) / 2, 0.036, 0]} receiveShadow />
        {[TW.z0, TW.z1].map((z) => (
          <mesh key={z} geometry={geo.box(RW.x0 - TW.x1, 0.03, 3)} material={toon(TAXI)} position={[(TW.x1 + RW.x0) / 2, 0.036, z]} receiveShadow />
        ))}
        {PADS.map((b) => (
          <mesh key={b.z0} geometry={geo.box(b.x1 - b.x0, 0.03, b.z1 - b.z0)} material={toon(CONCRETE)} position={[(b.x0 + b.x1) / 2, 0.046, (b.z0 + b.z1) / 2]} receiveShadow />
        ))}
        <mesh geometry={geo.box(APRON.x1 - APRON.x0, 0.03, APRON.z1 - APRON.z0)} material={toon(CONCRETE)} position={[(APRON.x0 + APRON.x1) / 2, 0.046, (APRON.z0 + APRON.z1) / 2]} receiveShadow />
        {/* runway markings: the centre line, and the threshold bars at each end */}
        <Instances geometry={geo.box(0.25, 0.02, 2)} color={PAINT} list={DASHES} />
        {[RW.z0 + 1.5, RW.z1 - 1.5].map((z) =>
          [-2.4, -1.2, 0, 1.2, 2.4].map((dx) => <mesh key={`${z},${dx}`} geometry={geo.box(0.6, 0.02, 2.4)} material={toon(PAINT)} position={[(RW.x0 + RW.x1) / 2 + dx, 0.07, z]} />),
        )}
      </group>
      <RunwayLights night={night} />
      {/* the taxiway's centre line, and green lights across each end of the runway */}
      <Instances geometry={geo.box(0.18, 0.02, 1.1)} color={0xf2c230} list={TAXI_LINE} />
      {[RW.z0 + 0.3, RW.z1 - 0.3].map((z) =>
        [-3, -2, -1, 0, 1, 2, 3].map((dx) => (
          <mesh key={`${z},${dx}`} geometry={geo.sphere(0.14, 8, 6)} position={[(RW.x0 + RW.x1) / 2 + dx, 0.12, z]} raycast={() => null}>
            <meshBasicMaterial color={night ? 0x7dff9a : 0x9fcfa6} toneMapped={false} />
          </mesh>
        )),
      )}
      <Truck x={BOWSER.x} z={BOWSER.z} rot={Math.PI} cab={0x3d5a3a} body={0xd8d4c8} tank />
      <mesh geometry={geo.box(3.2, 0.03, 5.6)} material={toon(CONCRETE)} position={[TENDER.x, 0.046, TENDER.z]} receiveShadow />
      <Truck x={TENDER.x} z={TENDER.z} rot={Math.PI} cab={0xf2c230} body={0xf2c230} />
      <Radar x={RADAR.x} z={RADAR.z} reduce={reduce} />
      <Flood x={FLOOD_N.x} z={FLOOD_N.z} night={night} />
      <Flood x={FLOOD_S.x} z={FLOOD_S.z} night={night} />
      <Ensign x={FLAG.x} z={FLAG.z} />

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
      <Checkpoint font={font} night={night} />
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
          {/* lamps over the doors, lit at night */}
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={geo.box(0.3, 0.18, 0.6)} position={[h.w / 2 + 0.2, 3.3, s * (h.d / 3)]} raycast={() => null}>
              <meshBasicMaterial color={night ? 0xfff1a8 : 0x6d7882} toneMapped={false} />
            </mesh>
          ))}
          <Roundel r={0.9} position={[-h.w / 4, 1.8, h.d / 2 + 0.03]} rotation-x={Math.PI / 2} />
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
      <TyphoonPair reduce={reduce} />
      <Protector x={WADDINGTON.protector.x} z={WADDINGTON.protector.z} rot={Math.PI / 2} reduce={reduce} />

      {/* the windsock by the runway */}
      <Part geometry={geo.cyl(0.07, 0.07, 3.2, 6)} color={0x2b2633} outline={0.02} position={[18.5, 1.6, -22]} />
      <Part geometry={geo.cone(0.4, 1.8, 10)} color={0xff7a1a} outline={0.02} position={[19.4, 3, -22]} rotation-z={Math.PI / 2} />
    </group>
  );
}
