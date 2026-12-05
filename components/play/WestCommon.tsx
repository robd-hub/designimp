"use client";

import type { Place } from "./places";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CARHOLME, CARHOLME_BOXES, EXTRA_BOXES } from "./colliders";
import { Part, geo, toon, LAMP } from "./toon";
import { Strip } from "./terrain";
import { placeEvents } from "./store";
import { Sign, useSign } from "./MoreLandmarks";
import { Instances, NameSign, type Item } from "./SincilStreets";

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

export function CarholmeRoad({ font }: { font: string }) {
  return (
    <group raycast={() => null}>
      <Strip w={len} d={C.pave * 2} color={PAVE} x={midX} z={C.z} y={0.032} />
      <Strip w={len} d={C.half * 2} color={ROAD} x={midX} z={C.z} y={0.042} />
      <Instances geometry={geo.box(1.6, 0.02, 0.16)} color={LINE} list={DASHES} />
      <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
      <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />
      <NameSign text="Carholme Road" font={font} x={C.x1 - 3} z={C.z - C.pave - 0.4} rot={Math.PI} />
    </group>
  );
}

// A horse, facing +x: body, four legs, a neck that raises and lowers the head, a tail.
const COATS: [number, number, number][] = [
  [0x8a5a33, 0x2b1d14, 0x2b1d14], // bay
  [0xb8672f, 0xd9a35e, 0xd9a35e], // chestnut
  [0xe9e6df, 0xcfcac0, 0xcfcac0], // grey
  [0xf4f0e6, 0x5b3a22, 0x5b3a22], // piebald-ish: white with brown mane
  [0x3a2c24, 0x1a1412, 0x1a1412], // dark bay
];
type Horse = { x: number; z: number; coat: number; dir: number; reach: number; period: number; phase: number };
const HORSES: Horse[] = [
  { x: -22, z: 0.5, coat: 0, dir: 0.15, reach: 4.5, period: 70, phase: 0.1 },
  { x: -17.5, z: 3.5, coat: 1, dir: -0.2, reach: 3, period: 56, phase: 2.3 },
  { x: -3, z: 5.5, coat: 2, dir: 0, reach: 4, period: 64, phase: 1.1 },
  { x: 14, z: -5, coat: 3, dir: 0.1, reach: 3.5, period: 60, phase: 4.2 },
  { x: 24, z: 4.5, coat: 4, dir: -0.1, reach: 4, period: 76, phase: 3.3 },
  { x: 32, z: 1.5, coat: 1, dir: 0.2, reach: 3, period: 58, phase: 5.1 },
];

function HorseAt({ h, reduce }: { h: Horse; reduce: boolean }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const [body, mane] = COATS[h.coat];
  const place = (t: number) => {
    if (!root.current || !head.current || !tail.current) return;
    const k = (t / h.period) * Math.PI * 2 + h.phase;
    // it ambles to and fro along a line: quickest mid-way, standing still (head down, grazing) at each end
    const speed = Math.cos(k);
    const dist = Math.sin(k) * h.reach;
    root.current.position.set(h.x + Math.cos(h.dir) * dist, 0, h.z + Math.sin(h.dir) * dist);
    root.current.rotation.y = -h.dir + (speed >= 0 ? 0 : Math.PI);
    const up = THREE.MathUtils.smoothstep(Math.abs(speed), 0.25, 0.8);
    head.current.rotation.z = -1.05 + up * 0.85 + Math.sin(t * 1.3 + h.phase) * 0.04 * (1 - up); // head down to the grass when it stops
    tail.current.rotation.x = Math.sin(t * 2.2 + h.phase) * 0.25;
    const swing = Math.sin(t * 5) * 0.5 * up;
    legs.current.forEach((l, i) => l && (l.rotation.z = (i % 2 ? swing : -swing) * (i < 2 ? 1 : -1)));
  };
  useFrame(({ clock }) => {
    if (!reduce) place(clock.elapsedTime);
  });
  return (
    <group
      ref={(el) => {
        root.current = el;
        place(0);
      }}
    >
      <Part geometry={geo.box(1.9, 0.8, 0.7)} color={body} outline={0.04} position-y={1.35} />
      <Part geometry={geo.sphere(0.45, 10, 8)} color={body} outline={0.03} position={[-0.85, 1.4, 0]} scale={[1, 1.1, 1.05]} />
      {[
        [0.7, 0.28],
        [0.7, -0.28],
        [-0.7, 0.28],
        [-0.7, -0.28],
      ].map(([x, z], i) => (
        <group
          key={i}
          ref={(el) => {
            legs.current[i] = el;
          }}
          position={[x, 1, z]}
        >
          <Part geometry={geo.box(0.16, 1, 0.16)} color={body} outline={0.03} position-y={-0.5} />
          <Part geometry={geo.box(0.18, 0.12, 0.18)} color={0x2b2633} outline={0.02} position-y={-1} />
        </group>
      ))}
      {/* neck and head, hinged at the withers */}
      <group position={[0.95, 1.6, 0]}>
        <group ref={head} rotation-z={-0.6}>
          <Part geometry={geo.box(0.38, 0.9, 0.3)} color={body} outline={0.03} position={[0.12, 0.38, 0]} rotation-z={-0.3} />
          <Part geometry={geo.box(0.7, 0.3, 0.28)} color={body} outline={0.03} position={[0.45, 0.88, 0]} rotation-z={-0.35} />
          <Part geometry={geo.box(0.12, 0.2, 0.06)} color={mane} outline={0.01} position={[0.18, 1.1, 0.1]} />
          <Part geometry={geo.box(0.12, 0.2, 0.06)} color={mane} outline={0.01} position={[0.18, 1.1, -0.1]} />
          <Part geometry={geo.box(0.1, 0.9, 0.12)} color={mane} outline={0.01} position={[-0.08, 0.42, 0]} rotation-z={-0.3} />
        </group>
      </group>
      <group ref={tail} position={[-1, 1.55, 0]}>
        <Part geometry={geo.box(0.14, 0.7, 0.14)} color={mane} outline={0.02} position={[-0.1, -0.3, 0]} rotation-z={0.25} />
      </group>
    </group>
  );
}

// The grandstand's terraces step up from the front (north) to the wall at the back; a long roof of corrugated iron slopes down
// over them on cast-iron posts, with a gable over the middle.
const STAND_STEPS = [0.45, 0.9, 1.35, 1.8];
function Grandstand({ x, z }: { x: number; z: number }) {
  const S = C.stand;
  const front = -S.d / 2;
  const back = S.d / 2;
  const roofLen = Math.hypot(S.d - 0.4, 1.2);
  const posts = useMemo(() => Array.from({ length: 9 }, (_, i) => -S.w / 2 + 0.7 + (i * (S.w - 1.4)) / 8), [S.w]);
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(S.w + 0.6, 0.2, S.d + 0.6)} color={0xc8c0b0} outline={0.04} position-y={0.1} />
      {/* terraces of concrete steps with a timber front */}
      {STAND_STEPS.map((h, i) => (
        <Part key={i} geometry={geo.box(S.w - 1, h, 1.4)} color={0xb9b2a4} outline={0.03} position={[0, h / 2 + 0.2, front + 1.2 + i * 1.3]} />
      ))}
      <Part geometry={geo.box(S.w - 1, 0.5, 0.12)} color={0x6b4a3a} outline={0.02} position={[0, 0.6, front + 0.45]} />
      {/* brick back wall with the little doors and windows, and brick end walls */}
      <Part geometry={geo.box(S.w, 4.8, 0.7)} color={BRICK} outline={0.05} position={[0, 2.6, back - 0.35]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.6, 4.2, S.d - 0.4)} color={BRICK} outline={0.05} position={[s * (S.w / 2 - 0.3), 2.3, 0]} />
      ))}
      {[-8, -4, 4, 8].map((wx) => (
        <Part key={wx} geometry={geo.box(1.1, 1.5, 0.08)} color={0xbfe3f5} outline={0.02} position={[wx, 3, back + 0.04]} />
      ))}
      <Part geometry={geo.box(1.4, 2.2, 0.1)} color={0x4a2b17} outline={0.02} position={[0, 1.3, back + 0.04]} />
      {/* the roof, sloping up to the back, on slim cast-iron posts along the front */}
      <Part geometry={geo.box(S.w + 0.8, 0.16, roofLen)} color={0x8a9a9c} outline={0.04} position={[0, 4.95, 0]} rotation-x={-Math.atan2(1.2, S.d - 0.4)} />
      <Part geometry={geo.box(S.w + 0.9, 0.3, 0.2)} color={0x3f5a4a} outline={0.03} position={[0, 4.25, front - 0.15]} />
      {posts.map((px) => (
        <Part key={px} geometry={geo.box(0.16, 4.1, 0.16)} color={0x2f3a33} outline={0.03} position={[px, 2.15, front + 0.2]} />
      ))}
    </group>
  );
}

export function WestCommon({ p, font, reduce }: { p: Place; font: string; reduce?: boolean }) {
  const sign = useSign(p.name, "#1f3d2a", font);
  const hw = p.w / 2,
    hd = p.d / 2;
  const K = C.course;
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
      {HORSES.map((h, i) => (
        <HorseAt key={i} h={h} reduce={!!reduce} />
      ))}
      {/* the racecourse grandstand, over the road to the south */}
      <Grandstand x={C.stand.x - p.x} z={C.stand.z - p.z} />
      {/* a bench on the stand's forecourt */}
      <Part geometry={geo.box(1.6, 0.1, 0.5)} color={0x8a5a33} outline={0.02} position={[C.stand.x - p.x + 16, 0.45, C.stand.z - p.z - 3]} />
    </group>
  );
}
