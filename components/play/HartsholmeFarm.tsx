"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { FARM } from "./colliders";
import { Part, geo } from "./toon";
import { useRoof } from "./MoreLandmarks";

// The farmer's field north of the Witham, across the river from Hartsholme and west of Tritton Road (FARM in colliders.ts, world
// coordinates), mounted from Town.tsx as scenery without a card. Six fields with hedges and gateways between them, a paddock,
// a tractor and trailer going round the field, a farmyard with a barn, a stack of square bales and a parked tractor, a scarecrow
// and crows. Stylised and made up, not a real farm. The tractor stays parked in the field under reduced motion.
const STUBBLE = [0xdcbc60, 0xcfae52];
const PLOUGHED = [0x8a5a33, 0x7a4d2c];
const HAY = 0xe2c25e;
const HAY_DARK = 0xc9a43f;
const WOOD = 0x8a5a33;
const GREEN = 0x3f9b3f;
const BARN_RED = 0x9c3a2c;

function Tractor({ body, scale = 1 }: { body: number; scale?: number }) {
  // faces +x; the big wheels at the back
  return (
    <group scale={scale}>
      <Part geometry={geo.box(2.2, 0.7, 1.1)} color={body} outline={0.04} position={[0.5, 0.95, 0]} />
      <Part geometry={geo.box(0.7, 0.5, 0.9)} color={body} outline={0.04} position={[1.5, 0.85, 0]} />
      <Part geometry={geo.box(1.1, 1.1, 1.15)} color={0xd8e8f0} outline={0.04} position={[-0.4, 1.8, 0]} />
      <Part geometry={geo.box(1.35, 0.1, 1.35)} color={body} outline={0.03} position={[-0.4, 2.4, 0]} />
      <Part geometry={geo.cyl(0.05, 0.05, 0.9, 6)} color={0x2f2f35} outline={0.02} position={[1.3, 1.6, 0.3]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.cyl(0.78, 0.78, 0.4, 14)} color={0x222226} outline={0.03} position={[-0.6, 0.78, s * 0.78]} rotation-x={Math.PI / 2} />
          <Part geometry={geo.cyl(0.32, 0.32, 0.44, 10)} color={0xe8c13a} outline={0.02} position={[-0.6, 0.78, s * 0.8]} rotation-x={Math.PI / 2} />
          <Part geometry={geo.cyl(0.42, 0.42, 0.3, 12)} color={0x222226} outline={0.03} position={[1.45, 0.42, s * 0.62]} rotation-x={Math.PI / 2} />
          <Part geometry={geo.cyl(0.18, 0.18, 0.34, 8)} color={0xe8c13a} outline={0.02} position={[1.45, 0.42, s * 0.63]} rotation-x={Math.PI / 2} />
        </group>
      ))}
    </group>
  );
}

function Trailer() {
  // a flat trailer piled with square bales, drawn behind the tractor (towed along -x of the tractor)
  return (
    <group>
      <Part geometry={geo.box(3.6, 0.2, 1.7)} color={WOOD} outline={0.04} position-y={0.75} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.cyl(0.5, 0.5, 0.3, 12)} color={0x222226} outline={0.03} position={[-0.8, 0.5, s * 0.9]} rotation-x={Math.PI / 2} />
      ))}
      {[-1.2, 0, 1.2].map((x, i) => (
        <Part key={i} geometry={geo.box(1.05, 0.55, 1.3)} color={i % 2 ? HAY_DARK : HAY} outline={0.03} position={[x, 1.12, 0]} />
      ))}
      {[-0.6, 0.6].map((x) => (
        <Part key={x} geometry={geo.box(1.05, 0.55, 1.3)} color={HAY} outline={0.03} position={[x, 1.67, 0]} />
      ))}
    </group>
  );
}

// The tractor's route: a long loop, two straights joined by semicircles, in the ploughed half of the field.
function loop(s: number, cx: number, cz: number, len: number, r: number) {
  const per = 2 * len + 2 * Math.PI * r;
  const t = ((s % per) + per) % per;
  if (t < len) return { x: cx - len / 2 + t, z: cz - r, h: 0 }; // east along the north side
  if (t < len + Math.PI * r) {
    const a = (t - len) / r; // round the east end, southwards
    return { x: cx + len / 2 + Math.sin(a) * r, z: cz - r * Math.cos(a), h: a };
  }
  if (t < 2 * len + Math.PI * r) return { x: cx + len / 2 - (t - len - Math.PI * r), z: cz + r, h: Math.PI };
  const a = (t - 2 * len - Math.PI * r) / r;
  return { x: cx - len / 2 - Math.sin(a) * r, z: cz + r * Math.cos(a), h: Math.PI + a };
}

function WorkingTractor({ reduce }: { reduce: boolean }) {
  const tractor = useRef<THREE.Group>(null);
  const trailer = useRef<THREE.Group>(null);
  const LEN = 8,
    R = 7;
  const place = (t: number) => {
    const at = (s: number, g: THREE.Group | null) => {
      if (!g) return;
      const p = loop(s, 0, 0, LEN, R);
      g.position.set(p.x, 0, p.z);
      g.rotation.y = -p.h; // h counts the turn from east towards south: three's y rotation runs the other way
    };
    const s = reduce ? 6 : t * 1.6 + 6;
    at(s, tractor.current);
    at(s - 8.5, trailer.current);
  };
  useFrame(({ clock }) => {
    if (!reduce) place(clock.elapsedTime);
  });
  return (
    <>
      <group
        ref={(el) => {
          tractor.current = el;
          place(0);
        }}
      >
        <Tractor body={GREEN} scale={2.1} />
      </group>
      <group
        ref={(el) => {
          trailer.current = el;
          place(0);
        }}
      >
        <group scale={1.7}>
          <Trailer />
        </group>
      </group>
    </>
  );
}

function RoundBale({ x, z, turn }: { x: number; z: number; turn: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={turn}>
      <Part geometry={geo.cyl(0.9, 0.9, 1.3, 14)} color={HAY} outline={0.04} position-y={0.9} rotation-x={Math.PI / 2} />
      <Part geometry={geo.cyl(0.55, 0.55, 1.34, 12)} color={HAY_DARK} outline={0} position-y={0.9} rotation-x={Math.PI / 2} shadow={false} />
    </group>
  );
}

function Scarecrow({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={0.5}>
      <Part geometry={geo.cyl(0.06, 0.06, 2.2, 6)} color={WOOD} outline={0.02} position-y={1.1} />
      <Part geometry={geo.box(0.06, 0.06, 2)} color={WOOD} outline={0.02} position-y={1.6} />
      <Part geometry={geo.box(0.5, 0.7, 0.4)} color={0x3a5fa8} outline={0.03} position-y={1.4} />
      <Part geometry={geo.sphere(0.24, 10, 8)} color={HAY} outline={0.03} position-y={2.05} />
      <Part geometry={geo.cone(0.34, 0.3, 10)} color={0x4a3a2a} outline={0.03} position-y={2.4} />
      <Part geometry={geo.cyl(0.4, 0.4, 0.05, 10)} color={0x4a3a2a} outline={0.02} position-y={2.27} />
    </group>
  );
}

function Crow({ x, z, phase, reduce }: { x: number; z: number; phase: number; reduce: boolean }) {
  const g = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reduce || !g.current || !head.current) return;
    const t = clock.elapsedTime + phase;
    const peck = Math.max(0, Math.sin(t * 1.7)) ** 6; // pecks at the ground now and then
    head.current.rotation.z = -peck * 0.9;
    g.current.position.y = Math.max(0, Math.sin(t * 0.7 + 2)) ** 20 * 0.25; // and the odd hop
  });
  return (
    <group position={[x, 0, z]} rotation-y={phase}>
      <group ref={g}>
        <Part geometry={geo.sphere(0.2, 8, 6)} color={0x1a1a20} outline={0.02} scale={[1.4, 0.9, 0.9]} position-y={0.3} />
        <Part geometry={geo.box(0.3, 0.04, 0.12)} color={0x1a1a20} outline={0.01} position={[-0.32, 0.32, 0]} />
        <group ref={head} position={[0.22, 0.4, 0]}>
          <Part geometry={geo.sphere(0.1, 8, 6)} color={0x1a1a20} outline={0.02} position={[0.04, 0.04, 0]} />
          <Part geometry={geo.box(0.16, 0.05, 0.05)} color={0x33302c} outline={0.01} position={[0.2, 0.03, 0]} />
        </group>
      </group>
    </group>
  );
}

function PostRail({ x0, z0, x1, z1 }: { x0: number; z0: number; x1: number; z1: number }) {
  // a post and rail fence from one point to another, straight along an axis
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(len / 2.6));
  const ang = Math.atan2(-(z1 - z0), x1 - x0);
  return (
    <group position={[x0, 0, z0]} rotation-y={ang}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <Part key={i} geometry={geo.box(0.16, 1.1, 0.16)} color={WOOD} outline={0.02} position={[(i * len) / n, 0.55, 0]} />
      ))}
      {[0.45, 0.85].map((y) => (
        <Part key={y} geometry={geo.box(len, 0.1, 0.08)} color={0xa87444} outline={0.015} position={[len / 2, y, 0]} />
      ))}
    </group>
  );
}

type FieldKind = (typeof FARM.fields)[number]["kind"];
// colours of the two alternating stripes of each field
const STRIPES: Record<FieldKind, [number, number]> = {
  plough: [PLOUGHED[0], PLOUGHED[1]],
  stubble: [STUBBLE[0], STUBBLE[1]],
  crop: [0x5aa845, 0x4b9638],
  wheat: [0xb9b83e, 0xa7a535],
  hay: [0x8bbf55, 0x7cb048],
  meadow: [0x6bb04a, 0x5fa341],
  paddock: [0x6bb04a, 0x78bb55],
  plough2: [0x6e4a30, 0x5f3f28],
  crop2: [0x3f8a3a, 0x357a31],
  rough: [0xb3b86a, 0xa2a85c],
};

function Field({ f }: { f: (typeof FARM.fields)[number] }) {
  // ground in stripes 2 deep along x; the hedges round it cover its edge
  const x0 = f.x0 + 0.5,
    x1 = f.x1 - 0.5,
    z0 = f.z0 + 0.5,
    z1 = f.z1 - 0.5;
  const rows = Math.floor((z1 - z0) / 2);
  const rowH = (z1 - z0) / rows;
  const [a, b] = STRIPES[f.kind];
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <Part key={i} geometry={geo.box(x1 - x0, 0.05, rowH - 0.1)} color={i % 2 ? a : b} outline={0} shadow={false} position={[(x0 + x1) / 2, 0.045, z0 + (i + 0.5) * rowH]} />
      ))}
    </>
  );
}

export function HartsholmeFarm({ reduce }: { reduce?: boolean }) {
  const F = FARM;
  const roof = useRoof(F.barn.d + 0.9, 2.6, F.barn.w + 0.9);
  const yard = { x0: -110.5, x1: F.x1 - 0.6, z0: 51, z1: 91 };
  const hedgeLen = (h: { x0: number; x1: number; z0: number; z1: number }) => ({ w: h.x1 - h.x0, d: h.z1 - h.z0, x: (h.x0 + h.x1) / 2, z: (h.z0 + h.z1) / 2 });

  return (
    <group>
      {/* the fields: crop, hay grass, plough, stubble, wheat, a meadow and the paddock */}
      {F.fields.map((f, i) => (
        <Field key={i} f={f} />
      ))}
      {/* hedges between the fields, open at the gateways */}
      {F.hedges.map((h, i) => {
        const g = hedgeLen(h);
        return (
          <group key={i}>
            <Part geometry={geo.box(g.w, 1.2, g.d)} color={0x3f8f3f} outline={0.05} position={[g.x, 0.6, g.z]} />
            <Part geometry={geo.box(Math.max(0.1, g.w - 0.3), 0.4, Math.max(0.1, g.d - 0.3))} color={0x52a84a} outline={0.03} position={[g.x, 1.35, g.z]} />
          </group>
        );
      })}
      {/* the hedge along the north, and post and rail fence round the rest, with the gateway on the east left open */}
      <Part geometry={geo.box(F.x1 - F.x0, 1.3, 1.1)} color={0x3f8f3f} outline={0.05} position={[(F.x0 + F.x1) / 2, 0.65, F.z0]} />
      <Part geometry={geo.box(F.x1 - F.x0 - 0.4, 0.45, 0.8)} color={0x52a84a} outline={0.04} position={[(F.x0 + F.x1) / 2, 1.5, F.z0]} />
      <PostRail x0={F.x0} z0={F.z0} x1={F.x0} z1={F.z1} />
      <PostRail x0={F.x0} z0={F.z1} x1={F.x1} z1={F.z1} />
      <PostRail x0={F.x1} z0={F.z0} x1={F.x1} z1={F.gap.z0} />
      <PostRail x0={F.x1} z0={F.gap.z1} x1={F.x1} z1={F.z1} />
      {/* the gateway: two gateposts and a gate swung open into the yard, and the track out to Tritton Road */}
      {[F.gap.z0, F.gap.z1].map((z) => (
        <Part key={z} geometry={geo.box(0.34, 1.6, 0.34)} color={0x6b4a3a} outline={0.03} position={[F.x1, 0.8, z]} />
      ))}
      <group position={[F.x1, 0, F.gap.z0 + 0.25]} rotation-y={Math.PI - 0.5}>
        {[0.35, 0.7, 1.05].map((y) => (
          <Part key={y} geometry={geo.box(4.4, 0.09, 0.07)} color={0xa87444} outline={0.015} position={[2.2, y, 0]} />
        ))}
        <Part geometry={geo.box(0.09, 1.05, 0.07)} color={0xa87444} outline={0.015} position={[4.4, 0.55, 0]} />
        <Part geometry={geo.box(4.5, 0.07, 0.07)} color={0xa87444} outline={0.015} position={[2.2, 0.7, 0]} rotation-z={0.16} />
      </group>
      <Part geometry={geo.box(F.track.x1 - F.track.x0, 0.04, F.track.half * 2)} color={0xcdbfa0} outline={0} shadow={false} position={[(F.track.x0 + F.track.x1) / 2, 0.04, F.track.z]} />
      {/* round bales left on the stubble, and a scarecrow keeping watch, with crows pecking about */}
      {F.bales.map(([x, z], i) => (
        <RoundBale key={i} x={x} z={z} turn={i * 0.9} />
      ))}
      <Scarecrow x={-169} z={37} />
      <Scarecrow x={-137} z={73} />
      {[[-128, 58, 0.4], [-126.5, 60.5, 2.1], [-134, 62, 4.3], [-167, 34, 1.3], [-160, 41, 3.1], [-174, 90, 5.2], [-132, 72, 2.4], [-172, 55, 3.6]].map(([x, z, ph], i) => (
        <Crow key={i} x={x} z={z} phase={ph} reduce={!!reduce} />
      ))}
      {/* the big tractor and its trailer, going round the ploughed field */}
      <group position={[(F.plough.x0 + F.plough.x1) / 2, 0, (F.plough.z0 + F.plough.z1) / 2]}>
        <WorkingTractor reduce={!!reduce} />
      </group>
      {/* the farmyard: a gravel apron, the barn, a stack of square bales, a parked tractor and a trough */}
      <Part geometry={geo.box(yard.x1 - yard.x0, 0.04, yard.z1 - yard.z0)} color={0xcdbfa0} outline={0} shadow={false} position={[(yard.x0 + yard.x1) / 2, 0.035, (yard.z0 + yard.z1) / 2]} />
      <group position={[F.barn.x, 0, F.barn.z]}>
        <Part geometry={geo.box(F.barn.w, 3.6, F.barn.d)} color={BARN_RED} outline={0.06} position-y={1.8} />
        <Part geometry={roof} color={0x4a4650} outline={0.05} position={[0, 3.6, 0]} />
        <Part geometry={geo.box(3.4, 2.8, 0.12)} color={0xe9dfc8} outline={0.03} position={[0, 1.4, F.barn.d / 2 + 0.05]} />
        <Part geometry={geo.box(0.14, 2.8, 0.14)} color={0x6b4a3a} outline={0.02} position={[0, 1.4, F.barn.d / 2 + 0.1]} />
        <Part geometry={geo.box(3.3, 0.14, 0.14)} color={0x6b4a3a} outline={0.02} position={[0, 1.4, F.barn.d / 2 + 0.1]} />
        {[-3.9, 3.9].map((x) => (
          <Part key={x} geometry={geo.box(1.3, 1, 0.1)} color={0xe9dfc8} outline={0.02} position={[x, 2.3, F.barn.d / 2 + 0.04]} />
        ))}
      </group>
      {[0, 1, 2].flatMap((r) =>
        (r === 2 ? [-0.5, 0.5] : [-1, 0, 1]).map((k) => (
          <Part key={`${r}${k}`} geometry={geo.box(1.2, 0.55, 1.2)} color={(r + k + 3) % 2 ? HAY : HAY_DARK} outline={0.03} position={[F.stack.x, 0.3 + r * 0.58, F.stack.z + k * 1.4]} />
        )),
      )}
      <group position={[F.parked.x, 0, F.parked.z]} rotation-y={0.35}>
        <Tractor body={0xc0392b} scale={F.parked.scale} />
      </group>
      <group position={[F.trough.x, 0, F.trough.z]}>
        <Part geometry={geo.box(2.6, 0.55, 0.9)} color={0x7d8a94} outline={0.03} position-y={0.28} />
        <Part geometry={geo.box(2.3, 0.06, 0.6)} color={0x3aa6e8} outline={0} shadow={false} position-y={0.5} />
      </group>
    </group>
  );
}
