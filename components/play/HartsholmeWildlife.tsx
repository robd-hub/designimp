"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { HARTSHOLME, lakeSpan } from "./colliders";
import { Part, geo } from "./toon";
import { game } from "./store";

// Hartsholme's wildlife, drawn inside HartsholmePark (positions are in the park's own coordinates; lx, lz is the middle of the
// lake): mallards with ducklings round the island, more mallards, coots and Canada geese paddling either side of the footbridge
// (their circuits keep clear of its deck), ducks resting on the bank, a grey heron in the shallows, a skein of geese that flies
// over now and then, and a deer grazing in a glade in the woods (HARTSHOLME.glade in colliders.ts keeps the trees off it), which looks
// up when the Imp comes near. None of them is solid. Everything keeps still under reduced motion.
const BILL = 0xf0b02a;
const BLACK = 0x1c1c22;
const WHITE = 0xf6f3ea;

type Kind = "drake" | "hen" | "coot" | "goose" | "duckling";
const LOOK: Record<Kind, { size: number; body: number; head: number; bill: number; neck: number }> = {
  drake: { size: 1, body: 0xb9b3a6, head: 0x1f7a4a, bill: BILL, neck: 0 },
  hen: { size: 0.95, body: 0x9a7550, head: 0x8a6644, bill: 0xd98a2a, neck: 0 },
  coot: { size: 0.8, body: BLACK, head: BLACK, bill: WHITE, neck: 0 },
  goose: { size: 1.5, body: 0x8f7d68, head: BLACK, bill: BLACK, neck: 0.42 },
  duckling: { size: 0.42, body: 0xe6c85a, head: 0xcfa94a, bill: 0x8a6644, neck: 0 },
};

// One water bird, facing +x, sitting on the water (or the ground) at its origin.
function Bird({ kind }: { kind: Kind }) {
  const k = LOOK[kind];
  const hy = 0.42 + k.neck; // the head's height
  return (
    <group scale={k.size}>
      <Part geometry={geo.sphere(0.3, 10, 8)} color={k.body} outline={0.03} scale={[1.45, 0.75, 0.95]} position-y={0.17} />
      <Part geometry={geo.cone(0.13, 0.3, 6)} color={kind === "drake" ? BLACK : k.body} outline={0.02} position={[-0.45, 0.26, 0]} rotation-z={1.1} />
      {kind === "drake" && <Part geometry={geo.sphere(0.2, 8, 6)} color={0x7a4a36} outline={0} shadow={false} scale={[0.8, 0.8, 0.9]} position={[0.26, 0.2, 0]} />}
      {kind === "goose" && <Part geometry={geo.sphere(0.2, 8, 6)} color={0xe6dfd0} outline={0} shadow={false} scale={[0.9, 0.8, 0.95]} position={[-0.3, 0.14, 0]} />}
      {k.neck > 0 && <Part geometry={geo.cyl(0.06, 0.08, k.neck + 0.15, 6)} color={k.head} outline={0.02} position={[0.36, 0.3 + k.neck / 2, 0]} rotation-z={-0.15} />}
      {kind === "drake" && <Part geometry={geo.cyl(0.09, 0.1, 0.05, 8)} color={WHITE} outline={0} shadow={false} position={[0.33, 0.31, 0]} />}
      <Part geometry={geo.sphere(0.13, 8, 6)} color={k.head} outline={0.02} position={[0.38, hy, 0]} />
      {kind === "goose" && <Part geometry={geo.sphere(0.07, 6, 5)} color={WHITE} outline={0} shadow={false} scale={[1, 1.1, 1.75]} position={[0.37, hy - 0.03, 0]} />}
      <Part geometry={geo.box(0.17, 0.05, 0.09)} color={k.bill} outline={0.01} position={[0.55, hy - 0.02, 0]} />
      {kind === "coot" && <Part geometry={geo.box(0.05, 0.1, 0.08)} color={WHITE} outline={0} shadow={false} position={[0.49, hy + 0.04, 0]} />}
    </group>
  );
}

// A bird paddling round an ellipse on the water; `lag` puts it a little behind another on the same circuit.
type Circuit = { kind: Kind; cx: number; cz: number; rx: number; rz: number; phase: number; speed: number };
function Paddler({ c, reduce }: { c: Circuit; reduce: boolean }) {
  const g = useRef<THREE.Group>(null);
  const place = (t: number) => {
    if (!g.current) return;
    const a = c.phase + t * c.speed;
    const dir = Math.sign(c.speed) || 1;
    g.current.position.set(c.cx + Math.cos(a) * c.rx, 0.07 + Math.sin(t * 2.4 + c.phase * 7) * 0.012, c.cz + Math.sin(a) * c.rz);
    g.current.rotation.y = Math.atan2(-Math.cos(a) * c.rz * dir, -Math.sin(a) * c.rx * dir); // head along its way
  };
  useFrame(({ clock }) => {
    if (!reduce) place(clock.elapsedTime);
  });
  return (
    <group
      ref={(el) => {
        g.current = el;
        place(0);
      }}
    >
      <Bird kind={c.kind} />
    </group>
  );
}

function Heron({ x, z, face, reduce }: { x: number; z: number; face: number; reduce: boolean }) {
  const neck = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reduce || !neck.current) return;
    const t = clock.elapsedTime;
    neck.current.rotation.y = Math.sin(t * 0.23) * 0.7; // looks slowly about
    neck.current.rotation.z = -(Math.max(0, Math.sin(t * 0.31 + 1)) ** 14) * 0.9; // and now and then stabs at the water
  });
  const GREY = 0x9aa3ad;
  return (
    <group position={[x, 0.07, z]} rotation-y={face}>
      {[-0.08, 0.08].map((s) => (
        <Part key={s} geometry={geo.cyl(0.025, 0.025, 0.8, 5)} color={0x8a7a4a} outline={0.012} position={[0, 0.4, s]} />
      ))}
      <Part geometry={geo.sphere(0.28, 10, 8)} color={GREY} outline={0.03} scale={[1.5, 0.8, 0.85]} position={[-0.05, 0.95, 0]} rotation-z={0.35} />
      <Part geometry={geo.cone(0.12, 0.4, 6)} color={0x5f6873} outline={0.02} position={[-0.5, 0.78, 0]} rotation-z={1.9} />
      <group ref={neck} position={[0.28, 1.05, 0]}>
        <Part geometry={geo.cyl(0.05, 0.07, 0.6, 6)} color={WHITE} outline={0.02} position={[0.06, 0.3, 0]} rotation-z={-0.2} />
        <Part geometry={geo.sphere(0.11, 8, 6)} color={WHITE} outline={0.02} position={[0.14, 0.62, 0]} />
        <Part geometry={geo.box(0.26, 0.04, 0.06)} color={BLACK} outline={0} shadow={false} position={[0.04, 0.7, 0]} />
        <Part geometry={geo.cone(0.04, 0.4, 5)} color={BILL} outline={0.012} position={[0.42, 0.6, 0]} rotation-z={-Math.PI / 2} />
      </group>
    </group>
  );
}

// Five geese in a V, flying over the park from west to east every so often, well above the trees.
const SKEIN = { every: 48, takes: 16, span: 150, height: 15 };
function Skein({ lz }: { lz: number }) {
  const g = useRef<THREE.Group>(null);
  const wings = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = (clock.elapsedTime + 30) % SKEIN.every;
    g.current.visible = t < SKEIN.takes;
    if (!g.current.visible) return;
    const k = t / SKEIN.takes;
    g.current.position.set(-SKEIN.span / 2 + k * SKEIN.span, SKEIN.height + Math.sin(k * Math.PI) * 2, lz + Math.sin(k * 3) * 6);
    const flap = Math.sin(clock.elapsedTime * 9) * 0.55;
    wings.current.forEach((w, i) => w && (w.rotation.x = (i % 2 ? -1 : 1) * (flap + 0.1)));
  });
  return (
    <group ref={g} visible={false}>
      {[[0, 0], [-1.6, 1.3], [-1.6, -1.3], [-3.2, 2.6], [-3.2, -2.6]].map(([x, z], i) => (
        <group key={i} position={[x, (i % 3) * 0.15, z]}>
          <Part geometry={geo.sphere(0.3, 8, 6)} color={0x8f7d68} outline={0.03} scale={[1.7, 0.6, 0.7]} shadow={false} />
          <Part geometry={geo.cyl(0.05, 0.07, 0.6, 5)} color={BLACK} outline={0.02} position={[0.75, 0.03, 0]} rotation-z={-Math.PI / 2 + 0.1} shadow={false} />
          {[-1, 1].map((s, j) => (
            <group
              key={s}
              ref={(el) => {
                wings.current[i * 2 + j] = el;
              }}
            >
              <Part geometry={geo.box(0.5, 0.05, 1.1)} color={0x6f6152} outline={0.02} position={[0, 0.05, s * 0.6]} shadow={false} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

// A deer in its glade: it ambles to and fro along a line, grazing where it stops, and lifts its head to watch the Imp when it
// comes close. (x, z) is the middle of its beat in the park's coordinates; (wx, wz) the same spot in the world's.
const HIDE = 0xb07a48;
const HIDE_DARK = 0x8a5a33;
function Deer({ x, z, wx, wz, reduce }: { x: number; z: number; wx: number; wz: number; reduce: boolean }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const ears = useRef<(THREE.Group | null)[]>([]);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const alert = useRef(0);
  const REACH = 3.6,
    PERIOD = 52,
    DIR = 0.35;
  const place = (t: number, dt: number) => {
    if (!root.current || !head.current || !tail.current) return;
    const k = (t / PERIOD) * Math.PI * 2;
    const speed = Math.cos(k);
    const dist = Math.sin(k) * REACH;
    const px = x + Math.cos(DIR) * dist,
      pz = z + Math.sin(DIR) * dist;
    root.current.position.set(px, 0, pz);
    root.current.rotation.y = -DIR + (speed >= 0 ? 0 : Math.PI);
    const near = Math.hypot(game.pos.x - (wx + px - x), game.pos.z - (wz + pz - z)) < 9;
    alert.current = THREE.MathUtils.damp(alert.current, near ? 1 : 0, 5, dt);
    const up = Math.max(THREE.MathUtils.smoothstep(Math.abs(speed), 0.25, 0.8), alert.current);
    head.current.rotation.z = -1.15 + up * 1.0 + Math.sin(t * 1.4) * 0.04 * (1 - up); // head down to the grass when it stops
    tail.current.rotation.z = Math.sin(t * 7) * 0.3 * (0.3 + alert.current);
    ears.current.forEach((e, i) => e && (e.rotation.x = (i ? -1 : 1) * (0.5 + Math.max(0, Math.sin(t * 1.1 + i * 2)) ** 8 * 0.5)));
    const swing = Math.sin(t * 5) * 0.45 * THREE.MathUtils.smoothstep(Math.abs(speed), 0.25, 0.8);
    legs.current.forEach((l, i) => l && (l.rotation.z = (i % 2 ? swing : -swing) * (i < 2 ? 1 : -1)));
  };
  useFrame(({ clock }, delta) => {
    if (!reduce) place(clock.elapsedTime + 9, Math.min(delta, 0.05));
  });
  return (
    <group
      scale={1.2}
      ref={(el) => {
        root.current = el;
        place(9, 0);
      }}
    >
      <Part geometry={geo.sphere(0.4, 10, 8)} color={HIDE} outline={0.035} scale={[1.75, 0.95, 0.85]} position-y={1.05} />
      <Part geometry={geo.sphere(0.25, 8, 6)} color={0xf1e6d2} outline={0} shadow={false} scale={[0.7, 0.9, 0.9]} position={[-0.58, 1.08, 0]} />
      {[[0.45, 0.16], [0.45, -0.16], [-0.48, 0.16], [-0.48, -0.16]].map(([lx, lz], i) => (
        <group
          key={i}
          position={[lx, 0.85, lz]}
          ref={(el) => {
            legs.current[i] = el;
          }}
        >
          <Part geometry={geo.cyl(0.06, 0.045, 0.85, 6)} color={HIDE_DARK} outline={0.02} position-y={-0.42} />
        </group>
      ))}
      <group ref={tail} position={[-0.7, 1.2, 0]}>
        <Part geometry={geo.cone(0.08, 0.22, 5)} color={0xf1e6d2} outline={0.015} position={[-0.06, -0.05, 0]} rotation-z={-2.4} />
      </group>
      <group ref={head} position={[0.55, 1.2, 0]}>
        <Part geometry={geo.cyl(0.1, 0.14, 0.75, 7)} color={HIDE} outline={0.03} position={[0.14, 0.32, 0]} rotation-z={-0.4} />
        <Part geometry={geo.sphere(0.17, 8, 6)} color={HIDE} outline={0.025} scale={[1.1, 1, 0.9]} position={[0.32, 0.72, 0]} />
        <Part geometry={geo.cone(0.11, 0.3, 6)} color={HIDE} outline={0.02} position={[0.52, 0.66, 0]} rotation-z={-Math.PI / 2 - 0.2} />
        <Part geometry={geo.sphere(0.045, 6, 5)} color={BLACK} outline={0} shadow={false} position={[0.67, 0.63, 0]} />
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.sphere(0.03, 6, 5)} color={BLACK} outline={0} shadow={false} position={[0.4, 0.78, s * 0.13]} />
        ))}
        {[-1, 1].map((s, i) => (
          <group
            key={s}
            position={[0.24, 0.84, s * 0.12]}
            ref={(el) => {
              ears.current[i] = el;
            }}
          >
            <Part geometry={geo.cone(0.06, 0.24, 5)} color={HIDE_DARK} outline={0.015} position-y={0.1} />
          </group>
        ))}
        {/* antlers: a beam each side with two tines */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.28, 0.86, s * 0.07]} rotation-x={s * 0.45}>
            <Part geometry={geo.cyl(0.02, 0.03, 0.55, 5)} color={0xe2d3b5} outline={0.012} position-y={0.27} />
            <Part geometry={geo.cyl(0.015, 0.02, 0.25, 5)} color={0xe2d3b5} outline={0.01} position={[0.09, 0.3, 0]} rotation-z={-0.9} />
            <Part geometry={geo.cyl(0.015, 0.02, 0.22, 5)} color={0xe2d3b5} outline={0.01} position={[0.07, 0.5, 0]} rotation-z={-0.7} />
          </group>
        ))}
      </group>
    </group>
  );
}

export function Wildlife({ lx, lz, reduce }: { lx: number; lz: number; reduce: boolean }) {
  const H = HARTSHOLME;
  const island = { x: lx - 6, z: lz - 8.5 };
  const east = { x: lx + 6.5, z: lz - 7 };
  const circuits: Circuit[] = [
    // a mallard family round the island: the hen, her ducklings in a line behind her, and the drake a little way off
    { kind: "hen", cx: island.x, cz: island.z, rx: 4.4, rz: 4.2, phase: 0, speed: 0.13 },
    ...[1, 2, 3, 4].map((i): Circuit => ({ kind: "duckling", cx: island.x, cz: island.z, rx: 4.4 + (i % 2) * 0.12, rz: 4.2 - (i % 2) * 0.12, phase: -0.12 * i - 0.04, speed: 0.13 })),
    { kind: "drake", cx: island.x, cz: island.z, rx: 5, rz: 4.8, phase: 2.6, speed: 0.13 },
    // a pair of mallards at the south end of the main body, coots under the north bank
    { kind: "drake", cx: lx - 3, cz: lz + 1.7, rx: 3.6, rz: 2, phase: 1, speed: -0.13 },
    { kind: "hen", cx: lx - 3, cz: lz + 1.7, rx: 3.6, rz: 2, phase: 1.35, speed: -0.13 },
    { kind: "coot", cx: lx + 1, cz: lz - 16, rx: 4, rz: 1.4, phase: 0.5, speed: 0.17 },
    { kind: "coot", cx: lx + 1, cz: lz - 16, rx: 3, rz: 1, phase: 3.4, speed: 0.17 },
    // Canada geese on the east side of the main body, with another coot
    { kind: "goose", cx: east.x, cz: east.z, rx: 2.6, rz: 4.2, phase: 0.3, speed: 0.08 },
    { kind: "goose", cx: east.x, cz: east.z, rx: 2.6, rz: 4.2, phase: 0.75, speed: 0.08 },
    { kind: "goose", cx: east.x, cz: east.z, rx: 2.1, rz: 3.6, phase: 1.2, speed: 0.08 },
    { kind: "coot", cx: east.x + 0.3, cz: east.z - 1, rx: 1.3, rz: 2.4, phase: 4, speed: -0.2 },
    // and a pair of mallards down the arm, south of the footbridge
    { kind: "drake", cx: lx - 1.2, cz: lz + 16.8, rx: 1.8, rz: 1.2, phase: 0, speed: 0.15 },
    { kind: "hen", cx: lx - 1.2, cz: lz + 16.8, rx: 1.8, rz: 1.2, phase: 0.5, speed: 0.15 },
  ];
  // ducks resting on the sandy edge either side of where the gate path meets the lake, geese across on the west bank
  const ox = H.lake.x - lx; // from the park's coordinates to the world's
  const shore = (dz: number, side: 1 | -1, out: number): [number, number] => [lakeSpan(H.lake.z + dz)[side > 0 ? 1 : 0] + side * out - ox, lz + dz];
  const resting: { kind: Kind; at: [number, number]; face: number }[] = [
    { kind: "drake", at: shore(-2.6, 1, 0.5), face: 0.6 },
    { kind: "hen", at: shore(-1.8, 1, 0.6), face: 2.2 },
    { kind: "hen", at: shore(-1, 1, 0.45), face: -0.9 },
    { kind: "goose", at: shore(-2, -1, 0.55), face: 2.6 },
    { kind: "goose", at: shore(-0.8, -1, 0.5), face: 3.4 },
  ];
  const [hx, hz] = shore(8.5, -1, -0.9); // the heron, in the shallows on the west side of the neck
  return (
    <group>
      {circuits.map((c, i) => (
        <Paddler key={i} c={c} reduce={reduce} />
      ))}
      {resting.map((r, i) => {
        const [x, z] = r.at;
        return (
          <group key={i} position={[x, 0.06, z]} rotation-y={r.face}>
            <Bird kind={r.kind} />
          </group>
        );
      })}
      <Heron x={hx} z={hz} face={0.3} reduce={reduce} />
      {!reduce && <Skein lz={lz} />}
      <Deer x={H.glade.x - (H.x0 + H.x1) / 2} z={H.glade.z - (H.z0 + H.z1) / 2} wx={H.glade.x} wz={H.glade.z} reduce={reduce} />
    </group>
  );
}
