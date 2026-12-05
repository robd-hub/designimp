"use client";

import type { Place } from "./places";
import { Part, geo, WINDOW, LAMP } from "./toon";
import { placeEvents, usePlay } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";
import { Boat } from "./Landmarks";
import { PYEWIPE } from "./colliders";

// Pyewipe, out on the Fossdyke's north bank at the west end of the map: the Pyewipe Inn, a white-rendered canalside pub with a
// lower red-brick wing, a long terrace with parasols and moorings, and the Lodge beside it, after a photo of the real pub. The place is the inn and its local origin is the middle of the inn, its front on
// the +z side facing the canal; the lodge, the terrace, the car park and the boats are all drawn from here. The inn and lodge
// walls are solid in PYEWIPE (colliders.ts). Stylised, not an exact copy.
const BRICK = 0xa9502f;
const HIP = 0xd0592b;
const RENDER = 0xf1ede2;
const SLATE = 0x3d3a44;
const TIMBER = 0x8a5a33;
const DARK = 0x2b2633;
const PAVING = 0xd9ccb2;
const TARMAC = 0x6b6573;
const CARS = [0x2b59c3, 0xe8e4da, 0xb23a3a, 0x2f2f35];

function Table({ x, z, canopy }: { x: number; z: number; canopy: number }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.cyl(0.5, 0.5, 0.08, 10)} color={0xffffff} outline={0.03} position-y={0.75} />
      <Part geometry={geo.cyl(0.05, 0.05, 0.75, 6)} color={DARK} outline={0.02} position-y={0.38} />
      <Part geometry={geo.cyl(0.04, 0.04, 1.7, 6)} color={DARK} outline={0.02} position-y={1.2} />
      <Part geometry={geo.cone(1, 0.5, 8)} color={canopy} outline={0.03} position-y={2.1} />
      {[-0.85, 0.85].map((s) => (
        <Part key={s} geometry={geo.box(0.4, 0.08, 0.4)} color={TIMBER} outline={0.02} position={[s, 0.45, 0]} />
      ))}
    </group>
  );
}

function Lamp({ x, z, night }: { x: number; z: number; night: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.cyl(0.06, 0.08, 2.6, 6)} color={DARK} outline={0.02} position-y={1.3} />
      <Part geometry={geo.sphere(0.2, 8, 6)} color={night ? 0xfff1a8 : LAMP} outline={0.02} position-y={2.7} />
    </group>
  );
}

function Bench({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(1.6, 0.1, 0.5)} color={TIMBER} outline={0.02} position-y={0.45} />
      <Part geometry={geo.box(1.6, 0.4, 0.08)} color={TIMBER} outline={0.02} position={[0, 0.75, -0.24]} />
      {[-0.65, 0.65].map((s) => (
        <Part key={s} geometry={geo.box(0.08, 0.45, 0.45)} color={DARK} outline={0.01} position={[s, 0.22, 0]} />
      ))}
    </group>
  );
}

// A pitched-roof house block, its ridge along x and its front on +z, with a row of windows either side of a door.
function Block({ w, d, h, wall, roof, night, door = true, bays }: { w: number; d: number; h: number; wall: number; roof: number; night: boolean; door?: boolean; bays: number }) {
  const ridge = useRoof(d + 0.8, 2.1, w + 0.8);
  const step = w / bays;
  const xs = Array.from({ length: bays }, (_, i) => -w / 2 + step / 2 + i * step);
  const glass = night ? LAMP : WINDOW;
  return (
    <>
      <Part geometry={geo.box(w, h, d)} color={wall} outline={0.08} position-y={h / 2} />
      <Part geometry={geo.box(w + 0.2, 0.2, d + 0.2)} color={0x3b3540} outline={0.03} position-y={0.1} />
      <Part geometry={ridge} color={roof} outline={0.07} position-y={h} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.9, 1.9, 0.9)} color={0x9a4a34} outline={0.04} position={[s * (w / 2 - 1.1), h + 1.6, 0]} />
      ))}
      {[1, -1].map((side) => (
        <group key={side} rotation-y={side === 1 ? 0 : Math.PI}>
          {xs.map((x, i) => {
            const isDoor = door && side === 1 && i === Math.floor(bays / 2);
            return (
              <group key={i} position={[x, 0, d / 2 + 0.04]}>
                {isDoor ? (
                  <Part geometry={geo.box(1.1, 2.1, 0.1)} color={0x6b2f2a} outline={0.03} position-y={1.05} />
                ) : (
                  <Part geometry={geo.box(1.1, 1.2, 0.1)} color={glass} outline={0.03} position-y={1.5} />
                )}
                <Part geometry={geo.box(1.1, 1.1, 0.1)} color={glass} outline={0.03} position-y={h - 1.4} />
              </group>
            );
          })}
        </group>
      ))}
    </>
  );
}

export function Pyewipe({ p, font }: { p: Place; font: string; reduce: boolean }) {
  const night = usePlay((s) => s.night);
  const fascia = useSign("PYEWIPE INN", "#f2ead8", font);
  const hanging = useSign("PYEWIPE", "#f2ead8", font);
  const lodgeSign = useSign("THE LODGE", "#f2ead8", font);
  const L = PYEWIPE;
  const lodgeX = (L.lodge.x0 + L.lodge.x1) / 2 - p.x,
    lodgeZ = (L.lodge.z0 + L.lodge.z1) / 2 - p.z,
    lodgeW = L.lodge.x1 - L.lodge.x0,
    lodgeD = L.lodge.z1 - L.lodge.z0;
  const f = p.d / 2;
  const mainW = 9.5,
    wingW = p.w - mainW + 0.5;
  const canalZ = (L.canal.z0 + L.canal.z1) / 2 - p.z; // the middle of the water, in the inn's own coordinates
  const bankZ = L.canal.z0 - p.z; // the north bank's edge
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      {/* the main block: white render, two storeys, dark tiled roof and two brick chimneys, on the east (right) side */}
      <group position={[p.w / 2 - mainW / 2, 0, 0]}>
        <Block w={mainW} d={p.d} h={p.h} wall={p.wall} roof={p.roof} night={night} bays={3} />
        <Sign map={fascia} w={4.4} h={0.8} position={[0, p.h - 0.9, f + 0.12]} />
        {/* the dark first-floor balcony rail along the front */}
        <Part geometry={geo.box(mainW - 1, 0.08, 0.08)} color={DARK} outline={0.02} position={[0, p.h - 2.2, f + 0.9]} />
        <Part geometry={geo.box(mainW - 1, 0.08, 1.7)} color={DARK} outline={0.02} position={[0, p.h - 2.75, f + 0.05]} />
        {Array.from({ length: 10 }, (_, i) => (
          <Part key={i} geometry={geo.box(0.06, 0.55, 0.06)} color={DARK} outline={0.01} position={[-(mainW - 1) / 2 + 0.2 + i * ((mainW - 1.4) / 9), p.h - 2.5, f + 0.9]} />
        ))}
      </group>
      {/* the lower red-brick wing on the west (left): white-framed windows and an orange-red hipped roof */}
      <group position={[-p.w / 2 + wingW / 2, 0, 0.4]}>
        <Part geometry={geo.box(wingW, 3, p.d - 0.8)} color={BRICK} outline={0.08} position-y={1.5} />
        <group position-y={3} scale={[wingW * 0.78, 1, (p.d - 0.8) * 0.78]} rotation-y={Math.PI / 4}>
          <Part geometry={geo.cone(1, 1.9, 4)} color={HIP} outline={0.05} position-y={0.95} />
        </group>
        {[-1.8, 1.8].map((x) => (
          <group key={x} position={[x, 0, (p.d - 0.8) / 2 + 0.04]}>
            <Part geometry={geo.box(1.3, 1.1, 0.12)} color={0xffffff} outline={0.02} position-y={1.5} />
            <Part geometry={geo.box(1.0, 0.8, 0.14)} color={night ? LAMP : WINDOW} outline={0.01} position-y={1.5} />
          </group>
        ))}
        <Part geometry={geo.box(1.0, 2, 0.12)} color={0xffffff} outline={0.02} position={[0, 1, (p.d - 0.8) / 2 + 0.04]} />
      </group>
      <group position={[lodgeX, 0, lodgeZ]}>
        <Block w={lodgeW} d={lodgeD} h={4.6} wall={RENDER} roof={SLATE} night={night} bays={3} />
        <Sign map={lodgeSign} w={3.2} h={0.6} position={[0, 3.3, lodgeD / 2 + 0.12]} />
      </group>
      {/* the terrace and the towpath edge between the inn and the water */}
      <mesh geometry={geo.box(L.terrace.x1 - L.terrace.x0, 0.08, bankZ - f)} position={[(L.terrace.x0 + L.terrace.x1) / 2 - p.x, 0.04, (f + bankZ) / 2]} receiveShadow>
        <meshToonMaterial color={PAVING} />
      </mesh>
      {/* the pub sign, hanging from a post at the front corner */}
      <group position={[-p.w / 2 + 1.6, 0, f + 1.4]}>
        <Part geometry={geo.cyl(0.07, 0.09, 2.8, 6)} color={DARK} outline={0.02} position-y={1.4} />
        <Part geometry={geo.box(1.2, 0.08, 0.08)} color={DARK} outline={0.02} position={[0.6, 2.7, 0]} />
        <Sign map={hanging} w={1.0} h={0.7} position={[0.7, 2.25, 0]} />
        <Sign map={hanging} w={1.0} h={0.7} position={[0.7, 2.25, 0]} rotation-y={Math.PI} />
      </group>
      {/* tables and parasols on the terrace */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = -p.w / 2 + 1 + (i >> 1) * 3.2 + (i % 2) * 0.8;
        return <Table key={i} x={x} z={f + 2.2 + (i % 2) * 1.6} canopy={0xffffff} />;
      })}
      <Bench x={p.w / 2 - 2} z={f + 1.2} />
      <Bench x={-p.w / 2 - 6} z={bankZ - 0.9} />
      {/* a timber edge along the bank, with the bollards boats tie to */}
      <Part geometry={geo.box(L.terrace.x1 - L.terrace.x0, 0.14, 0.4)} color={TIMBER} outline={0.03} position={[(L.terrace.x0 + L.terrace.x1) / 2 - p.x, 0.12, bankZ - 0.1]} />
      {Array.from({ length: 8 }, (_, i) => L.terrace.x0 + 3 + i * ((L.terrace.x1 - L.terrace.x0 - 6) / 7) - p.x).map((x) => (
        <Part key={x} geometry={geo.cyl(0.1, 0.12, 0.4, 6)} color={DARK} outline={0.02} position={[x, 0.28, bankZ - 0.3]} />
      ))}
      {[-12, -4, 4, 12].map((x) => (
        <Lamp key={x} x={x} z={bankZ - 1.2} night={night} />
      ))}
      {/* narrowboats tied up along the moorings */}
      <Boat color={0x1f6b4a} cabin={0xb23a3a} position={[-9, 0.15, canalZ]} rotation-y={Math.PI / 2} len={6} />
      <Boat color={0xf4f1ea} cabin={0xffffff} position={[-1.5, 0.15, canalZ]} rotation-y={Math.PI / 2} len={5} />
      <Boat color={0xf4f1ea} cabin={0xe8e4da} position={[5, 0.15, canalZ]} rotation-y={Math.PI / 2} len={5.5} />
      <Boat color={0x8f2f35} cabin={0xf2e2c4} position={[12.5, 0.15, canalZ]} rotation-y={Math.PI / 2} len={6} />
      {/* a low post-and-rail fence along the grass bank on the left */}
      {Array.from({ length: 10 }, (_, i) => (
        <Part key={i} geometry={geo.box(0.1, 0.9, 0.1)} color={TIMBER} outline={0.01} position={[-p.w / 2 - 1 - i * 1.6, 0.45, f + 3]} />
      ))}
      <Part geometry={geo.box(15, 0.07, 0.07)} color={TIMBER} outline={0.01} position={[-p.w / 2 - 8.6, 0.8, f + 3]} />
      {/* a small red-roofed outbuilding behind the inn, to the north-east */}
      <group position={[L.carPark.x1 - 3 - p.x, 0, L.carPark.z0 - 4 - p.z]}>
        <Part geometry={geo.box(4, 2.4, 3.4)} color={BRICK} outline={0.06} position-y={1.2} />
        <group position-y={2.4} scale={[3.2, 1, 2.8]} rotation-y={Math.PI / 4}>
          <Part geometry={geo.cone(1, 1.4, 4)} color={HIP} outline={0.04} position-y={0.7} />
        </group>
      </group>
      {/* the car park behind the inn */}
      <mesh geometry={geo.box(L.carPark.x1 - L.carPark.x0, 0.05, L.carPark.z1 - L.carPark.z0)} position={[(L.carPark.x0 + L.carPark.x1) / 2 - p.x, 0.03, (L.carPark.z0 + L.carPark.z1) / 2 - p.z]} receiveShadow>
        <meshToonMaterial color={TARMAC} />
      </mesh>
      {CARS.map((c, i) => (
        <group key={c} position={[L.carPark.x0 + 3 + i * 5.2 - p.x, 0, L.carPark.z0 + 2.4 - p.z]}>
          <Part geometry={geo.box(1.7, 0.7, 3.4)} color={c} outline={0.04} position-y={0.55} />
          <Part geometry={geo.box(1.5, 0.55, 1.8)} color={WINDOW} outline={0.03} position-y={1.1} />
        </group>
      ))}
    </group>
  );
}
