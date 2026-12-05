"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Part, geo } from "./toon";
import { groundY } from "./terrain";
import { NORTH_FIELDS, seeded } from "./colliders";

// The open country north of Newport Arch: a few allotment plots with their sheds and water butts, and a flock of sheep
// grazing the field beyond. All made up, not any real allotments. The sheep drift slowly about inside their field and
// sit still under reduced motion.

const WOOL = 0xf4efe4;
const FACE = 0x3a2e2a;
const SOIL = 0x6b4a30;
const LEAF = 0x3f9a4a;
const SHED = [0xb5895a, 0x7da2c4, 0xc97b6b, 0xa9b86a];

function Sheep({ i, reduce }: { i: number; reduce: boolean }) {
  const g = useRef<THREE.Group>(null);
  const f = NORTH_FIELDS.sheep;
  const st = useRef({ x: 0, z: 0, tx: 0, tz: 0, wait: 0, face: 0, init: false });
  useFrame((_, dt) => {
    const o = g.current,
      s = st.current;
    if (!o) return;
    if (!s.init) {
      const r = seeded(i * 97 + 11);
      s.x = s.tx = f.x0 + 2 + r() * (f.x1 - f.x0 - 4);
      s.z = s.tz = f.z0 + 2 + r() * (f.z1 - f.z0 - 4);
      s.face = r() * 6.28;
      s.wait = r() * 4;
      s.init = true;
    }
    if (!reduce) {
      const d = Math.hypot(s.tx - s.x, s.tz - s.z);
      if (d > 0.15) {
        const k = Math.min(0.35 * dt, d);
        s.x += ((s.tx - s.x) / d) * k;
        s.z += ((s.tz - s.z) / d) * k;
        s.face = Math.atan2(s.tx - s.x, s.tz - s.z);
      } else if ((s.wait -= dt) <= 0) {
        s.wait = 3 + Math.random() * 6;
        s.tx = Math.min(f.x1 - 1, Math.max(f.x0 + 1, s.x + (Math.random() - 0.5) * 6));
        s.tz = Math.min(f.z1 - 1, Math.max(f.z0 + 1, s.z + (Math.random() - 0.5) * 6));
      }
    }
    o.position.set(s.x, 0, s.z);
    o.rotation.y = s.face;
  });
  return (
    <group ref={g}>
      <Part geometry={geo.sphere(0.55, 12, 9)} color={WOOL} outline={0.04} position={[0, 0.75, 0]} scale={[0.85, 0.8, 1.15]} />
      <Part geometry={geo.sphere(0.27, 10, 8)} color={FACE} outline={0.03} position={[0, 0.8, 0.62]} />
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <Part geometry={geo.box(0.14, 0.35, 0.14)} color={FACE} outline={0.02} position={[sx * 0.2, 0.2, 0.3]} />
          <Part geometry={geo.box(0.14, 0.35, 0.14)} color={FACE} outline={0.02} position={[sx * 0.2, 0.2, -0.3]} />
        </group>
      ))}
    </group>
  );
}

function Allotment({ x, z, shed }: { x: number; z: number; shed: number }) {
  const { w, d } = NORTH_FIELDS.plot;
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(w, 0.06, d)} color={SOIL} outline={0.03} shadow={false} position-y={0.03} />
      {[-1, 0, 1].map((r) => (
        <Part key={r} geometry={geo.box(w - 0.8, 0.3, 0.45)} color={LEAF} outline={0.03} position={[0, 0.2, r * 0.9 - 0.2]} />
      ))}
      <Part geometry={geo.box(1.3, 1.2, 1.1)} color={SHED[shed % SHED.length]} outline={0.05} position={[w / 2 - 0.9, 0.6, d / 2 - 0.7]} />
      <Part geometry={geo.box(1.5, 0.12, 1.3)} color={0x4a4f58} outline={0.04} position={[w / 2 - 0.9, 1.26, d / 2 - 0.7]} />
      <Part geometry={geo.cyl(0.3, 0.3, 0.7, 10)} color={0x2f6f8f} outline={0.03} position={[-w / 2 + 0.5, 0.35, d / 2 - 0.5]} />
    </group>
  );
}

export default function NorthFields({ reduce }: { reduce: boolean }) {
  const f = NORTH_FIELDS;
  return (
    <group position-y={groundY(-155)}>
      {f.plots.map((p, i) => (
        <Allotment key={i} x={p.x} z={p.z} shed={i} />
      ))}
      {/* a low fence round the sheep's field, gap-free but low enough to see over */}
      {Array.from({ length: 4 }, (_, i) => i).map((i) => (
        <Part
          key={i}
          geometry={geo.box(i < 2 ? f.sheep.x1 - f.sheep.x0 : 0.12, 0.5, i < 2 ? 0.12 : f.sheep.z1 - f.sheep.z0)}
          color={0x8a5a33}
          outline={0.03}
          shadow={false}
          position={[i < 2 ? (f.sheep.x0 + f.sheep.x1) / 2 : i === 2 ? f.sheep.x0 : f.sheep.x1, 0.45, i < 2 ? (i === 0 ? f.sheep.z0 : f.sheep.z1) : (f.sheep.z0 + f.sheep.z1) / 2]}
        />
      ))}
      {Array.from({ length: f.flock }, (_, i) => (
        <Sheep key={i} i={i} reduce={reduce} />
      ))}
    </group>
  );
}
