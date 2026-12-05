"use client";

import type { Place } from "./places";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { EXTRA_BOXES, GOLF_EXTRA } from "./colliders";
import { Part, geo } from "./toon";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";

// The old Canwick Park Golf Club on Canwick Hill, south-east of the city, east of Canwick Road and beside the Bomber Command
// Centre: a parkland course, here boiled down to a clubhouse by the gate, a car park, two short holes in the place's own
// rectangle (a tee, a fairway, bunkers and a green with a flag each, a pond between them) and a third running south along
// the east side of the Bomber Command Centre (GOLF_EXTRA in colliders.ts), with a few sheep, which graze the land now.
// A golfer drives off the first tee every few seconds. Stylised and made up, not a plan of the real course.
// The place's local origin is the middle of the rectangle; north is -z. The gate is in the middle of its south side.
const FAIRWAY = 0x95e07a;
const ROUGH = 0x66bd55;
const GREEN = 0xb4ee93;
const SAND = 0xead79d;
const WATER = 0x3aa6e8;
const GRAVEL = 0xe0d2ae;
const TARMAC = 0x6b6573;
const WHITE = 0xf3eee0;
const SKIN = 0xe3b48f;
const LOOP = 9; // seconds for one drive

// holes: tee [x, z], green [x, z, radius]; fairways are boxes [x, z, w, d]
const H1 = { tee: [-15.5, -7] as const, green: [13.5, -7, 3.1] as const, fairway: [-1, -7, 25, 4.2] as const, flagAt: [13.5, -7] as const };
const H2 = { tee: [15.5, -0.6] as const, green: [-13.4, -0.6, 3] as const, fairway: [1.5, -0.6, 22, 3.6] as const };
const H3 = { tee: [10.5, 19] as const, green: [11, 50, 3.4] as const, fairway: [10.8, 35, 4.8, 28] as const };
const BUNKERS: [number, number, number, number][] = [
  [9.5, -3.9, 2.2, 1.2],
  [15.8, -4.4, 1.7, 1.1],
  [-9.5, 2.4, 1.6, 1],
  [8.4, 44, 2, 1.4],
  [14.2, 52.6, 1.8, 1.2],
];
const POND = { x: 1.6, z: 3.3, rx: 3.2, rz: 1.9 };
const CLUB = { x: -9.5, z: 6.6, w: 8, d: 5 };
const GATE_Z = 11.5; // the south edge, local
const TREES: [number, number, number][] = [
  [-19, -10, 1.2], [-19.4, -5.5, 1], [-19, -1, 1.1], [-19.5, 3.5, 1.2], [-19, 8, 1],
  [-12, -10.8, 1.1], [-5, -10.6, 1.2], [2, -10.9, 1], [9, -10.5, 1.2], [16, -10.8, 1.1],
  [19.2, -4.5, 1.2], [19.3, 1.5, 1], [19.2, 11.5, 1.1],
  [3.5, 24, 1.2], [16.8, 26, 1.1], [17, 38, 1.2], [3.8, 40, 1], [16.5, 55, 1.1], [5, 55, 1.2],
];
const SHEEP: [number, number, number][] = [
  [16.2, 31, 0.5], [17.2, 34, -0.4], [15.8, 38, 1.2], [4.6, 30, 2.4], [5.2, 45, 0.9], [17.4, 45, -1.1],
];
const CARS = [0xc0392b, 0x2b59c3, 0xe8e4da, 0x2f2f35];

export function Flag({ x, z, h = 2.3, reduce }: { x: number; z: number; h?: number; reduce?: boolean }) {
  const cloth = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (cloth.current && !reduce) cloth.current.rotation.y = Math.sin(clock.elapsedTime * 3 + x) * 0.25;
  });
  return (
    <group position={[x, 0.09, z]}>
      <Part geometry={geo.cyl(0.05, 0.05, h, 6)} color={0xf3eee0} outline={0.015} position-y={h / 2} />
      <group ref={cloth} position={[0, h - 0.32, 0]}>
        <Part geometry={geo.box(0.7, 0.4, 0.03)} color={0xd33a2c} outline={0.015} position-x={0.36} />
      </group>
      <Part geometry={geo.cyl(0.14, 0.14, 0.03, 10)} color={0x222222} outline={0} shadow={false} position-y={0.02} />
    </group>
  );
}

export function Tee({ x, z, face, colour = 0xe0b43c }: { x: number; z: number; face: number; colour?: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={face}>
      <Part geometry={geo.box(1.8, 0.05, 1.8)} color={GREEN} outline={0} shadow={false} position-y={0.07} />
      {[-0.6, 0.6].map((s) => (
        <Part key={s} geometry={geo.sphere(0.12, 8, 6)} color={colour} outline={0.01} shadow={false} position={[0.3, 0.18, s]} />
      ))}
    </group>
  );
}

export function Person({ shirt, trousers = 0x4a4f63, cap }: { shirt: number; trousers?: number; cap: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.17, 0.5, 0.2)} color={trousers} outline={0.02} position={[s * 0.1, 0.25, 0]} />
      ))}
      <Part geometry={geo.box(0.42, 0.55, 0.28)} color={shirt} outline={0.03} position-y={0.78} />
      <Part geometry={geo.sphere(0.19, 10, 8)} color={SKIN} outline={0.025} position-y={1.2} />
      <Part geometry={geo.box(0.36, 0.08, 0.36)} color={cap} outline={0.02} position-y={1.35} />
    </>
  );
}

// the golfer on the first tee: swings, the ball flies down the fairway to the green, then everything resets
function Driver({ reduce }: { reduce: boolean }) {
  const club = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const [tx, tz] = H1.tee;
  const [gx, gz] = H1.green;
  const set = (t: number) => {
    if (!club.current || !ball.current) return;
    const k = t % LOOP;
    // 0 to 4: stands; 4 to 5.2 back swing; 5.2 to 5.5 hit; ball in the air for 2.4s; rests on the green until the end
    let swing = 0;
    if (k > 4 && k < 5.2) swing = -((k - 4) / 1.2) * 2.4;
    else if (k >= 5.2 && k < 5.5) swing = -2.4 + ((k - 5.2) / 0.3) * 4.2;
    else if (k >= 5.5 && k < 6.5) swing = 1.8 * (1 - (k - 5.5) / 1);
    club.current.rotation.z = swing;
    if (k < 5.4) ball.current.position.set(tx + 0.9, 0.18, tz + 0.55);
    else if (k < 7.8) {
      const u = (k - 5.4) / 2.4;
      ball.current.position.set(tx + 0.9 + (gx - 1 - tx - 0.9) * u, 0.18 + Math.sin(u * Math.PI) * 3.4, tz + 0.55 + (gz - tz - 0.55) * u);
    } else ball.current.position.set(gx - 1, 0.12, gz + 0.3);
  };
  useFrame(({ clock }) => {
    if (!reduce) set(clock.elapsedTime);
  });
  return (
    <>
      <group position={[tx + 0.1, 0, tz + 0.55]} rotation-y={Math.PI / 2}>
        <Person shirt={0x2f7a4d} cap={0xf3eee0} />
        <group ref={club} position={[0.28, 0.7, 0.2]}>
          <Part geometry={geo.box(0.04, 0.9, 0.04)} color={0xb8b8c0} outline={0.01} shadow={false} position-y={-0.4} />
        </group>
      </group>
      <mesh
        ref={(el) => {
          ball.current = el;
          set(0);
        }}
        geometry={geo.sphere(0.09, 8, 6)}
      >
        <meshBasicMaterial color={0xffffff} />
      </mesh>
    </>
  );
}

function Sheep({ x, z, face }: { x: number; z: number; face: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={face}>
      <Part geometry={geo.sphere(0.42, 10, 8)} color={0xf1ecdf} outline={0.025} scale={[1.35, 0.95, 0.95]} position-y={0.55} />
      <Part geometry={geo.box(0.25, 0.25, 0.22)} color={0x3b3a40} outline={0.02} position={[0.6, 0.62, 0]} />
      {[[-0.3, -0.18], [-0.3, 0.18], [0.3, -0.18], [0.3, 0.18]].map(([lx, lz], i) => (
        <Part key={i} geometry={geo.box(0.07, 0.32, 0.07)} color={0x3b3a40} outline={0.01} shadow={false} position={[lx, 0.16, lz]} />
      ))}
    </group>
  );
}

function Tree({ x, z, s }: { x: number; z: number; s: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <Part geometry={geo.cyl(0.18, 0.24, 1.2, 6)} color={0x7a5233} outline={0.03} position-y={0.6} />
      <Part geometry={geo.cone(1.2, 2.4, 8)} color={0x3f9d4a} outline={0.05} position-y={2.3} />
      <Part geometry={geo.cone(0.9, 1.8, 8)} color={0x4cae58} outline={0.04} position-y={3.2} />
    </group>
  );
}

export function Car({ x, z, colour }: { x: number; z: number; colour: number }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(2.3, 0.6, 1.1)} color={colour} outline={0.03} position-y={0.4} />
      <Part geometry={geo.box(1.2, 0.45, 0.95)} color={0x23303a} outline={0.03} position={[-0.1, 0.9, 0]} />
    </group>
  );
}

export function CanwickGolf({ p, font, reduce }: { p: Place; font: string; reduce?: boolean }) {
  const W = p.w, // rot 0: w runs west to east, d north to south
    D = p.d;
  const gate = useSign("Canwick Park Golf Club", "#1f3d2a", font);
  const clubSign = useSign("Clubhouse", "#4a2b17", font);
  const roof = useRoof(CLUB.d + 0.8, 1.7, CLUB.w + 0.8);
  const ex = GOLF_EXTRA;
  const exW = ex.x1 - ex.x0,
    exD = ex.z1 - ex.z0,
    exX = (ex.x0 + ex.x1) / 2 - p.x,
    exZ = (ex.z0 + ex.z1) / 2 - p.z;

  // the clubhouse, the pond and the trees are solid; the fairways, greens, bunkers and car park are open
  useEffect(() => {
    const at = (lx: number, lz: number, w: number, d: number) => ({ x0: p.x + lx - w / 2, x1: p.x + lx + w / 2, z0: p.z + lz - d / 2, z1: p.z + lz + d / 2 });
    const boxes: Record<string, { x0: number; x1: number; z0: number; z1: number }> = {
      clubhouse: at(CLUB.x, CLUB.z, CLUB.w, CLUB.d),
      pond: at(POND.x, POND.z, POND.rx * 1.7, POND.rz * 1.6),
    };
    TREES.forEach(([x, z], i) => (boxes[`tree${i}`] = at(x, z, 1.2, 1.2)));
    for (const [k, b] of Object.entries(boxes)) EXTRA_BOXES.set(`${p.id}-${k}`, b);
    return () => void Object.keys(boxes).forEach((k) => EXTRA_BOXES.delete(`${p.id}-${k}`));
  }, [p]);

  const fairway = (f: readonly [number, number, number, number]) => <Part geometry={geo.box(f[2], 0.05, f[3])} color={FAIRWAY} outline={0} shadow={false} position={[f[0], 0.05, f[1]]} />;
  const green = (g: readonly [number, number, number]) => <Part geometry={geo.cyl(1, 1, 0.05, 32)} color={GREEN} outline={0} shadow={false} position={[g[0], 0.075, g[1]]} scale={[g[2], 1, g[2]]} />;

  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      {/* the rough, a little darker than the fields round it, round the main part and down the east side */}
      <Part geometry={geo.box(W, 0.04, D)} color={ROUGH} outline={0} shadow={false} position-y={0.02} />
      <Part geometry={geo.box(exW, 0.04, exD)} color={ROUGH} outline={0} shadow={false} position={[exX, 0.02, exZ]} />
      {/* holes 1 and 2 in the main part, hole 3 down the east side */}
      {fairway(H1.fairway)}
      {green(H1.green)}
      <Tee x={H1.tee[0]} z={H1.tee[1]} face={0} />
      <Flag x={H1.green[0]} z={H1.green[1]} reduce={reduce} />
      {fairway(H2.fairway)}
      {green(H2.green)}
      <Tee x={H2.tee[0]} z={H2.tee[1]} face={Math.PI} />
      <Flag x={H2.green[0]} z={H2.green[1]} reduce={reduce} />
      {fairway(H3.fairway)}
      {green(H3.green)}
      <Tee x={H3.tee[0]} z={H3.tee[1]} face={Math.PI / 2} />
      <Flag x={H3.green[0]} z={H3.green[1]} reduce={reduce} />
      {BUNKERS.map(([x, z, rx, rz]) => (
        <Part key={`${x},${z}`} geometry={geo.cyl(1, 1, 0.05, 20)} color={SAND} outline={0} shadow={false} position={[x, 0.09, z]} scale={[rx, 1, rz]} />
      ))}
      {/* the pond between the second fairway and the car park */}
      <Part geometry={geo.cyl(1, 1, 0.05, 28)} color={WATER} outline={0.0} shadow={false} position={[POND.x, 0.07, POND.z]} scale={[POND.rx, 1, POND.rz]} />
      <Driver reduce={!!reduce} />
      {/* a couple more golfers about the second green, one with a trolley */}
      <group position={[-11.4, 0, -2.6]} rotation-y={0.4}>
        <Person shirt={0xd9b44a} cap={0x3b6fb5} />
      </group>
      <group position={[-15.6, 0, -1.9]} rotation-y={-0.8}>
        <Person shirt={0xc0392b} trousers={0xe8e4da} cap={0xe8e4da} />
        <Part geometry={geo.box(0.34, 0.5, 0.12)} color={0x2f2f35} outline={0.02} position={[0.2, 0.45, 0.45]} />
      </group>

      {/* the gate on the south side: two stone piers and a sign across, then the gravel path in to the clubhouse and the car park */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.7, 2.4, 0.7)} color={0xc9bfa8} outline={0.05} position={[s * 2.1, 1.2, GATE_Z]} />
      ))}
      <Part geometry={geo.box(4.9, 0.9, 0.25)} color={0x2f5d3a} outline={0.04} position={[0, 2.5, GATE_Z]} />
      <Sign map={gate} w={4.5} h={0.7} position={[0, 2.5, GATE_Z + 0.14]} />
      <Part geometry={geo.box(2.2, 0.05, GATE_Z + 1 - CLUB.z)} color={GRAVEL} outline={0} shadow={false} position={[0, 0.08, (GATE_Z + 1 + CLUB.z) / 2]} />
      <Part geometry={geo.box(-(CLUB.x + CLUB.w / 2), 0.05, 1.8)} color={GRAVEL} outline={0} shadow={false} position={[(CLUB.x + CLUB.w / 2) / 2, 0.08, CLUB.z]} />
      <Part geometry={geo.box(11, 0.05, 4)} color={TARMAC} outline={0} shadow={false} position={[10.5, 0.07, 8.8]} />
      {CARS.slice(0, 3).map((c, i) => (
        <Car key={i} x={6.5 + i * 3.6} z={8.8} colour={c} />
      ))}

      {/* the clubhouse: whitewashed, a red roof along its length, a veranda, and its door on the east side facing the gate */}
      <group position={[CLUB.x, 0, CLUB.z]}>
        <Part geometry={geo.box(CLUB.w, 2.7, CLUB.d)} color={WHITE} outline={0.06} position-y={1.35} />
        <Part geometry={roof} color={0x9a3b2c} outline={0.05}  position-y={2.7} />
        <Part geometry={geo.box(0.12, 1.8, 1.3)} color={0x4a2b17} outline={0.03} position={[CLUB.w / 2 + 0.03, 0.9, 0]} />
        <Sign map={clubSign} w={2.6} h={0.5} position={[CLUB.w / 2 + 0.08, 2.35, 0]} rotation-y={Math.PI / 2} />
        {[-2.4, 2.4].map((s) => (
          <Part key={s} geometry={geo.box(0.1, 0.9, 0.9)} color={0x9fd0e6} outline={0.02} position={[CLUB.w / 2 + 0.03, 1.5, s * 0.55]} />
        ))}
        {[-2.4, 0, 2.4].map((s) => (
          <Part key={s} geometry={geo.box(1, 0.9, 0.1)} color={0x9fd0e6} outline={0.02} position={[s, 1.5, CLUB.d / 2 + 0.03]} />
        ))}
        <Part geometry={geo.box(CLUB.w - 1, 0.1, 1.4)} color={0xb98a5a} outline={0.02} shadow={false} position={[0, 0.1, -CLUB.d / 2 - 0.8]} />
      </group>

      {TREES.map(([x, z, s], i) => (
        <Tree key={i} x={x} z={z} s={s} />
      ))}
      {SHEEP.map(([x, z, f], i) => (
        <Sheep key={i} x={x} z={z} face={f} />
      ))}
    </group>
  );
}
