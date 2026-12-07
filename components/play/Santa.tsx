"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Part, geo } from "./toon";
import { PLACES } from "./places";
import { groundY } from "./terrain";
import { game } from "./store";
import { AUDIO, santaSays } from "./sound";

// December nights only (mounted from Town.tsx while `season` is "xmas" and it's night): once, Santa's sleigh
// and reindeer sweep across the sky near the Imp, Rudolph's nose glowing, a trail of gold sparkles behind, with sleigh
// bells (AUDIO.sleigh, in sound.ts): slowly across the screen just over the roofs in front of the Imp, where the map
// view can see the air, just the once, saying "Ho ho ho, merry Christmas!!", climbing over the cathedral's towers and the like. Nothing flies for anyone who prefers reduced motion.
const RED = 0xd0202e;
const WHITE = 0xfafafa;
const GOLD = 0xf2c14e;
const BROWN = 0x8a5a32;
const DARK = 0x5a3a22;
const SKIN = 0xf2c4a0;
const ANTLER = 0xe8d7b0;

const PASS = 32; // seconds across the screen: slow enough to read the greeting
const SPAN = 22; // how far either side of the Imp a pass starts and ends
const LOW = 7; // the lowest it flies above the ground, just over the roofs, at the map view's closest zoom
const SPARKS = 14;
const CATH = PLACES.find((p) => p.id === "cathedral")!;
const at = (id: string) => {
  const p = PLACES.find((q) => q.id === id)!;
  return { x: p.x, z: p.z };
};
const TALL = [
  { x: CATH.x, z: CATH.z, r: 45, up: 48 }, // the cathedral's towers, on the hill
  { ...at("water-tower"), r: 10, up: 12 },
  { ...at("ibcc"), r: 14, up: 22 }, // the Bomber Command Centre's spire
  { x: 14, z: 10, r: 7, up: 5 }, // HQ
  { x: -62, z: -157, r: 8, up: 5 }, // Ellis Mill's sails
  { x: -55, z: -13, r: 22, up: 6 }, // the university's buildings
];

// The height to fly at over a point: over the roofs (higher the further out the camera is), and up over the tall landmarks.
function flyY(x: number, z: number, low: number) {
  let y = groundY(z) + low;
  for (const t of TALL) {
    const d = Math.hypot(x - t.x, z - t.z);
    if (d < t.r) {
      const k = 1 - d / t.r;
      y += t.up * k * k * (3 - 2 * k);
    }
  }
  return y;
}

// One reindeer, its legs galloping.
function Reindeer({ at, lead, legs }: { at: [number, number, number]; lead?: boolean; legs: React.RefObject<THREE.Group[]> }) {
  const add = (g: THREE.Group | null) => {
    if (g && !legs.current.includes(g)) legs.current.push(g);
  };
  return (
    <group position={at}>
      <Part geometry={geo.box(0.42, 0.42, 1)} color={BROWN} outline={0.03} />
      <Part geometry={geo.box(0.22, 0.4, 0.22)} color={BROWN} outline={0.02} position={[0, 0.3, 0.5]} rotation-x={-0.5} />
      <Part geometry={geo.sphere(0.2)} color={BROWN} outline={0.02} position={[0, 0.52, 0.66]} />
      {lead ? (
        <mesh geometry={geo.sphere(0.09)} position={[0, 0.48, 0.86]}>
          <meshBasicMaterial color={0xff2a2a} toneMapped={false} />
        </mesh>
      ) : (
        <Part geometry={geo.sphere(0.06)} color={DARK} outline={0} position={[0, 0.48, 0.85]} />
      )}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.12, 0.7, 0.6]} rotation-z={s * -0.5}>
          <Part geometry={geo.cyl(0.025, 0.035, 0.42, 5)} color={ANTLER} outline={0.01} position-y={0.2} />
          <Part geometry={geo.cyl(0.02, 0.025, 0.2, 5)} color={ANTLER} outline={0.01} position={[0, 0.25, 0.1]} rotation-x={0.9} />
        </group>
      ))}
      {[
        [-0.13, 0.35],
        [0.13, 0.35],
        [-0.13, -0.35],
        [0.13, -0.35],
      ].map(([x, z], i) => (
        <group key={i} ref={add} position={[x, -0.18, z]} userData={{ phase: i % 2 ? Math.PI : 0 }}>
          <Part geometry={geo.box(0.08, 0.42, 0.08)} color={DARK} outline={0.01} position-y={-0.2} />
        </group>
      ))}
    </group>
  );
}

export default function Santa({ reduce }: { reduce: boolean }) {
  const team = useRef<THREE.Group>(null!);
  const legs = useRef<THREE.Group[]>([]);
  const sparks = useRef<THREE.InstancedMesh>(null!);
  const trail = useMemo(() => Array.from({ length: SPARKS }, () => new THREE.Vector3(0, -100, 0)), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pass = useRef({ n: -1, dir: 1, y: NaN, lastSpark: 0, head: 0 });
  const start = useRef<number | null>(null);
  const said = useRef(false);
  const tapped = useRef(false);
  // The pass waits for the visitor's first tap or key press (the browser won't play sound before one), or 20 seconds.
  useEffect(() => {
    const go = () => (tapped.current = true);
    const ev = ["pointerdown", "pointerup", "click", "touchend", "keydown"];
    ev.forEach((e) => window.addEventListener(e, go, true));
    return () => ev.forEach((e) => window.removeEventListener(e, go, true));
  }, []);
  const [talk, setTalk] = useState(false);
  useEffect(() => () => void (AUDIO.sleigh.on = false), []);

  useFrame(({ clock }, dt) => {
    const g = team.current;
    if (!g) return;
    if (reduce) {
      g.visible = false;
      AUDIO.sleigh.on = false;
      return;
    }
    const now = clock.elapsedTime;
    if (start.current === null) {
      // the one and only pass: a couple of seconds after the first tap, or 20 seconds after nightfall
      if (!tapped.current && now < 20) return;
      start.current = now + 2;
    }
    const t = now - start.current;
    const n = 0,
      k = t; // seconds into the pass: Santa flies past just once
    const P = pass.current;
    if (n !== P.n) {
      P.n = n;
      P.dir = 1; // left to right
      P.y = NaN;
      P.lastSpark = 0;
      trail.forEach((v) => v.set(0, -100, 0));
    }
    const flying = k >= 0 && k <= PASS;
    g.visible = flying;
    AUDIO.sleigh.on = flying;
    if (flying) {
      // Across in front of the Imp, between it and the camera, where the map view looks down on the air: the further out
      // the camera (zoomed out, or on a phone), the further in front and the higher, keeping it in the same part of the
      // screen. In street view it crosses overhead just the same.
      const zoom = game.zoom * (window.innerWidth < 600 ? 1.25 : 1);
      const u = k / PASS;
      const speaking = u > 0.25 && u < 0.85;
      if (speaking !== talk) setTalk(speaking);
      if (speaking && !said.current) {
        said.current = true;
        santaSays(game.pos.x + 14, game.pos.z + 7);
      }
      const x = game.pos.x + P.dir * SPAN * (2 * u - 1),
        z = game.pos.z + 7 * zoom;
      const head = P.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      const want = flyY(x, z, LOW * zoom);
      P.y = Number.isNaN(P.y) ? want : P.y + (want - P.y) * Math.min(1, dt * 2.5);
      const y = P.y + Math.sin(now * 2.2) * 0.3;
      g.position.set(x, y, z);
      g.rotation.y = head;
      g.rotation.z = Math.sin(now * 1.3) * 0.06;
      AUDIO.sleigh.x = x;
      AUDIO.sleigh.z = z;
      legs.current.forEach((l) => (l.rotation.x = Math.sin(now * 9 + (l.userData.phase as number)) * 0.6));
      // drop a sparkle behind the sleigh every so often
      if (now - P.lastSpark > 0.1) {
        P.lastSpark = now;
        P.head = (P.head + 1) % SPARKS; // the trail's a ring: the newest sparkle replaces the oldest
        trail[P.head].set(x - Math.sin(head) * 1.6, y - 0.3, z - Math.cos(head) * 1.6);
      }
    }
    const s = sparks.current;
    trail.forEach((v, j) => {
      const i = (P.head - j + SPARKS) % SPARKS; // how many sparkles ago this one was dropped
      const k = flying ? 1 - i / SPARKS : 0;
      m.makeScale(k, k, k).setPosition(v.x, v.y - i * 0.05, v.z);
      s.setMatrixAt(j, m);
    });
    s.instanceMatrix.needsUpdate = true;
  });

  // the team in a line ahead of the sleigh: two pairs, then Rudolph out in front
  const deer: { at: [number, number, number]; lead?: boolean }[] = [
    { at: [-0.4, 0.2, 2.2] },
    { at: [0.4, 0.2, 2.2] },
    { at: [-0.4, 0.25, 3.7] },
    { at: [0.4, 0.25, 3.7] },
    { at: [0, 0.3, 5.2], lead: true },
  ];
  return (
    <>
      <group ref={team} visible={false} raycast={() => null}>
        {/* the sleigh: a red body curling up at the back, gold trim and runners, and a sack of presents */}
        <Part geometry={geo.box(1.3, 0.6, 2)} color={RED} outline={0.04} position-y={0.1} />
        <Part geometry={geo.box(1.3, 0.7, 0.3)} color={RED} outline={0.04} position={[0, 0.55, -0.85]} />
        <Part geometry={geo.box(1.36, 0.08, 2.04)} color={GOLD} outline={0.02} position-y={0.42} />
        {[-0.55, 0.55].map((x) => (
          <group key={x}>
            <Part geometry={geo.box(0.07, 0.07, 2.4)} color={GOLD} outline={0.015} position={[x, -0.4, 0.1]} />
            <Part geometry={geo.box(0.07, 0.4, 0.07)} color={GOLD} outline={0.015} position={[x, -0.22, 1.25]} rotation-x={-0.6} />
            <Part geometry={geo.box(0.06, 0.3, 0.06)} color={GOLD} outline={0.01} position={[x, -0.25, -0.5]} />
          </group>
        ))}
        <Part geometry={geo.sphere(0.45)} color={BROWN} outline={0.03} position={[0, 0.65, -0.35]} scale={[1, 0.9, 1]} />
        {/* Santa */}
        <Part geometry={geo.sphere(0.36)} color={RED} outline={0.03} position={[0, 0.7, 0.3]} />
        <Part geometry={geo.box(0.62, 0.08, 0.5)} color={WHITE} outline={0.01} position={[0, 0.56, 0.3]} />
        <Part geometry={geo.sphere(0.2)} color={SKIN} outline={0.02} position={[0, 1.1, 0.33]} />
        <Part geometry={geo.sphere(0.17)} color={WHITE} outline={0.01} position={[0, 1.0, 0.45]} scale={[1, 1, 0.7]} />
        <Part geometry={geo.cone(0.18, 0.4, 10)} color={RED} outline={0.02} position={[0, 1.38, 0.3]} rotation-x={-0.4} />
        <Part geometry={geo.sphere(0.07)} color={WHITE} outline={0.01} position={[0, 1.55, 0.2]} />
        <Part geometry={geo.cyl(0.2, 0.2, 0.06, 12)} color={WHITE} outline={0.01} position={[0, 1.22, 0.32]} />
        {talk && (
          <Html position={[0, 2.6, 1]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
            <div className="w-max max-w-[240px] rounded-2xl border-2 border-[#1a1320] bg-white px-3 py-1.5 text-center text-xs font-semibold leading-snug text-[#1a1320] shadow-[0_3px_0_#1a1320]">
              Ho ho ho, merry Christmas!!
            </div>
          </Html>
        )}
        {deer.map((d, i) => (
          <Reindeer key={i} at={d.at} lead={d.lead} legs={legs} />
        ))}
        {/* the reins */}
        {[-0.4, 0.4].map((x) => (
          <Part key={x} geometry={geo.box(0.03, 0.03, 4.4)} color={DARK} outline={0} position={[x * 0.7, 0.45, 2.9]} />
        ))}
      </group>
      <instancedMesh ref={sparks} args={[geo.sphere(0.09, 6, 4), undefined, SPARKS]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color={0xffe48a} toneMapped={false} />
      </instancedMesh>
    </>
  );
}
