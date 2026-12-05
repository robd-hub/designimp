"use client";

import type { Place } from "./places";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { HARTSHOLME, lakeSpan } from "./colliders";
import { Part, geo } from "./toon";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";
import { Wildlife } from "./HartsholmeWildlife";
import { Woods } from "./HartsholmeWoods";

// Hartsholme Country Park, out south-west on the strip of map added for it: a lane west off Tritton Road to a gate, a little car
// park, a path in to a lake shaped roughly like the real one (a broad body and a narrower arm to the south-west) with a white
// footbridge across its neck, a path right round it, a café with tables, benches, a picnic spot, an island and swans, all in thick
// woods (HartsholmeWoods.tsx) with a campsite. Stylised and made up, not a plan of the real park.
// The place is the whole park and its local origin is the middle of it; the lane, the lake's solid parts and the café's walls
// are in HARTSHOLME (world coordinates) and are solid from the start.
const PATH = 0xd9c9a3;
const TARMAC = 0x6b6573;
const PAVE = 0xd9ccb2;
const WATER = 0x3aa6e8;
const WHITE = 0xf6f3ea;
const RING_MAT = new THREE.MeshToonMaterial({ color: PATH });

// The lake's outline pushed out by d (positive) or pulled in, in the lake's own coordinates.
function offset(poly: [number, number][], d: number): [number, number][] {
  const n = poly.length;
  return poly.map(([x, z], i) => {
    const [ax, az] = poly[(i + n - 1) % n],
      [bx, bz] = poly[(i + 1) % n];
    const dx = bx - ax,
      dz = bz - az,
      l = Math.hypot(dx, dz) || 1;
    return [x + (dz / l) * d, z - (dx / l) * d]; // the outline runs clockwise on the map, so outwards is to its left
  });
}
// A flat shape on the ground from an outline in x, z.
function flat(poly: [number, number][]) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  return g;
}
// The path round the lake: a band between two outlines.
function band(inner: [number, number][], outer: [number, number][]) {
  const pos: number[] = [],
    idx: number[] = [];
  inner.forEach(([x, z], i) => pos.push(x, 0, z, outer[i][0], 0, outer[i][1]));
  const n = inner.length;
  for (let i = 0; i < n; i++) {
    const a = 2 * i,
      b = 2 * ((i + 1) % n);
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const CAR_COLOURS = [0xc0392b, 0x2b59c3, 0xe8e4da, 0x2f2f35];

function Swan({ lx, lz, rx, rz, phase, speed, reduce }: { lx: number; lz: number; rx: number; rz: number; phase: number; speed: number; reduce: boolean }) {
  const g = useRef<THREE.Group>(null);
  const place = (t: number) => {
    if (!g.current) return;
    const a = phase + t * speed;
    g.current.position.set(lx + Math.cos(a) * rx, 0.08 + Math.sin(t * 2 + phase) * 0.01, lz + Math.sin(a) * rz);
    g.current.rotation.y = Math.atan2(-Math.cos(a) * rz, -Math.sin(a) * rx); // head along its path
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
      <Part geometry={geo.sphere(0.42, 12, 8)} color={WHITE} outline={0.03} scale={[1.5, 0.8, 1]} position-y={0.25} />
      <Part geometry={geo.cyl(0.07, 0.1, 0.7, 6)} color={WHITE} outline={0.02} position={[0.5, 0.75, 0]} rotation-z={-0.25} />
      <Part geometry={geo.sphere(0.13, 8, 6)} color={WHITE} outline={0.02} position={[0.58, 1.12, 0]} />
      <Part geometry={geo.box(0.22, 0.06, 0.08)} color={0xf0902a} outline={0.01} position={[0.74, 1.1, 0]} />
    </group>
  );
}

function Bench({ x, z, face }: { x: number; z: number; face: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={face}>
      <Part geometry={geo.box(1.6, 0.1, 0.5)} color={0x8a5a33} outline={0.02} position-y={0.45} />
      <Part geometry={geo.box(1.6, 0.4, 0.08)} color={0x8a5a33} outline={0.02} position={[0, 0.75, -0.24]} />
      {[-0.65, 0.65].map((s) => (
        <Part key={s} geometry={geo.box(0.08, 0.45, 0.45)} color={0x2f2f35} outline={0.01} position={[s, 0.22, 0]} />
      ))}
    </group>
  );
}

function Table({ x, z, colour }: { x: number; z: number; colour: number }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.cyl(0.05, 0.05, 1.9, 6)} color={0x5b4a3a} outline={0.02} position-y={0.95} />
      <Part geometry={geo.cyl(0.55, 0.55, 0.06, 12)} color={0xf4f0e6} outline={0.02} position-y={0.72} />
      <Part geometry={geo.cone(1.3, 0.55, 12)} color={colour} outline={0.03} position-y={1.95} />
      {[0, Math.PI].map((a) => (
        <Part key={a} geometry={geo.box(0.4, 0.08, 0.4)} color={0x8a5a33} outline={0.02} position={[Math.cos(a) * 0.95, 0.42, Math.sin(a) * 0.95]} />
      ))}
    </group>
  );
}

function Car({ x, z, colour }: { x: number; z: number; colour: number }) {
  return (
    <group position={[x, 0, z]}>
      <Part geometry={geo.box(3.2, 0.7, 1.6)} color={colour} outline={0.04} position-y={0.55} />
      <Part geometry={geo.box(1.7, 0.55, 1.45)} color={colour} outline={0.04} position={[-0.1, 1.15, 0]} />
      <Part geometry={geo.box(1.55, 0.35, 1.5)} color={0xbfe3f5} outline={0.02} position={[-0.1, 1.17, 0]} />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Part key={`${sx}${sz}`} geometry={geo.cyl(0.3, 0.3, 0.2, 10)} color={0x222226} outline={0.02} position={[sx * 1, 0.3, sz * 0.8]} rotation-x={Math.PI / 2} />))}
    </group>
  );
}

export function HartsholmePark({ p, font, reduce }: { p: Place; font: string; reduce?: boolean }) {
  const H = HARTSHOLME;
  const gate = useSign("Hartsholme Country Park", "#1f3d2a", font);
  const cafeSign = useSign("Café", "#4a2b17", font);
  const roof = useRoof(5.8, 1.9, 9.8);
  // world to the place's own coordinates
  const lx = H.lake.x - p.x,
    lz = H.lake.z - p.z;
  const cx = (H.cafe.x0 + H.cafe.x1) / 2 - p.x,
    cz = (H.cafe.z0 + H.cafe.z1) / 2 - p.z;
  const hw = (H.x1 - H.x0) / 2,
    hd = (H.z1 - H.z0) / 2;
  const laneLen = H.lane.x1 - H.lane.x0;
  const laneMid = (H.lane.x0 + H.lane.x1) / 2 - p.x;
  const bz = (H.bridge.z0 + H.bridge.z1) / 2 - p.z,
    bw = H.bridge.z1 - H.bridge.z0;
  const bridgeLen = H.bridge.xb - H.bridge.xa,
    bx = (H.bridge.xa + H.bridge.xb) / 2 - p.x;
  const pathIn = lakeSpan(H.lane.z)[1] - p.x + 1.4; // where the path in from the gate meets the path round the lake
  const shapes = useMemo(() => {
    const poly = H.lake.poly;
    return { water: flat(poly), sand: flat(offset(poly, 0.8)), ring: band(offset(poly, 1.6), offset(poly, 3.6)) };
  }, [H]);
  const cp = { x: (H.carPark.x0 + H.carPark.x1) / 2 - p.x, z: (H.carPark.z0 + H.carPark.z1) / 2 - p.z };

  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      {/* the park's lawns, a little darker than the fields round it */}
      <Part geometry={geo.box(hw * 2, 0.05, hd * 2)} color={0x5fc25c} outline={0} shadow={false} position-y={0.025} />
      {/* the lane in from Tritton Road, with a pavement either side, and the car park off it */}
      <Part geometry={geo.box(laneLen, 0.05, H.lane.half * 2)} color={TARMAC} outline={0} shadow={false} position={[laneMid, 0.04, 0]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(laneLen, 0.05, 1.2)} color={PAVE} outline={0} shadow={false} position={[laneMid, 0.045, s * (H.lane.half + 0.6)]} />
      ))}
      <Part geometry={geo.box(H.carPark.x1 - H.carPark.x0, 0.05, H.carPark.z1 - H.carPark.z0)} color={TARMAC} outline={0} shadow={false} position={[cp.x, 0.04, cp.z]} />
      {CAR_COLOURS.map((c, i) => (
        <Car key={i} x={H.carPark.x0 - p.x + 3 + i * 3.6} z={H.carPark.z0 - p.z + 2.7} colour={c} />
      ))}
      {/* the gate: two stone piers and a sign across, facing the lane */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.9, 2.6, 0.9)} color={0xc9bfa8} outline={0.05} position={[hw, 1.3, s * 3.3]} />
      ))}
      <Part geometry={geo.box(0.3, 0.9, 7.5)} color={0x2f5d3a} outline={0.04} position={[hw, 2.7, 0]} />
      <Sign map={gate} w={6.4} h={0.7} position={[hw + 0.17, 2.7, 0]} rotation-y={Math.PI / 2} />
      {/* the path in from the gate to the lake, and the one right round it */}
      <Part geometry={geo.box(hw - pathIn, 0.05, 2)} color={PATH} outline={0} shadow={false} position={[(hw + pathIn) / 2, 0.06, 0]} />
      <mesh geometry={shapes.ring} material={RING_MAT} position={[lx, 0.065, lz]} receiveShadow />
      <Part geometry={geo.box(2, 0.05, -(cz + 3.6))} color={PATH} outline={0} shadow={false} position={[cx, 0.06, (cz + 3.6) / 2]} />
      {/* the lake, with a sandy edge, and an island with a willow */}
      <mesh geometry={shapes.sand} material={RING_MAT} position={[lx, 0.06, lz]} receiveShadow />
      <Part geometry={shapes.water} color={WATER} outline={0} shadow={false} position={[lx, 0.075, lz]} />
      <group position={[lx - 6, 0, lz - 8.5]}>
        <Part geometry={geo.cyl(2.3, 2.5, 0.2, 14)} color={0x6fb85a} outline={0.04} position-y={0.1} />
        <Part geometry={geo.cyl(0.2, 0.3, 1.8, 7)} color={0x8a5a33} outline={0.04} position-y={1} />
        <Part geometry={geo.sphere(1.5, 12, 8)} color={0x7dbb5a} outline={0.05} position-y={2.5} scale={[1, 0.9, 1]} />
      </group>
      {[[2, -13], [7, -2], [-9, 2], [-10, -14], [8, -13], [-2, 17]].map(([dx, dz], i) => (
        <Part key={i} geometry={geo.cyl(0.55, 0.55, 0.03, 10)} color={0x4a9a4a} outline={0} shadow={false} position={[lx + dx, 0.1, lz + dz]} />
      ))}
      {[0, 1, 2].map((i) => (
        <Swan key={i} lx={lx - 3} lz={lz - 7} rx={7.6 + i * 0.7} rz={8 + i * 0.7} phase={i * 2.1} speed={0.05 + i * 0.012} reduce={!!reduce} />
      ))}
      {/* the white footbridge across the lake's neck: a deck, and a rail either side */}
      <Part geometry={geo.box(bridgeLen, 0.12, bw)} color={WHITE} outline={0.03} position={[bx, 0.14, bz]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.box(bridgeLen, 0.1, 0.1)} color={WHITE} outline={0.02} position={[bx, 1.05, bz + s * bw * 0.5]} />
          {[-1, -0.5, 0, 0.5, 1].map((k) => (
            <Part key={k} geometry={geo.box(0.08, 0.9, 0.08)} color={WHITE} outline={0.015} position={[bx + k * (bridgeLen / 2 - 0.2), 0.6, bz + s * bw * 0.5]} />
          ))}
        </group>
      ))}
      {/* benches round the path, looking out over the water */}
      {H.benches.map((b, i) => (
        <Bench key={i} x={b.x - p.x} z={b.z - p.z} face={b.face} />
      ))}
      {/* the café: a low building with a pitched roof, its door on the south side, tables and parasols in front */}
      <group position={[cx, 0, cz]}>
        <Part geometry={geo.box(9.4, 0.3, 6.4)} color={0xc8c0b0} outline={0.04} position-y={0.15} />
        <Part geometry={geo.box(9, 2.5, 5.9)} color={0xf3ece0} outline={0.06} position-y={1.55} />
        <Part geometry={roof} color={0x6b4a3a} outline={0.05} position={[0, 2.8, 0]} />
        <Part geometry={geo.box(1.1, 1.9, 0.12)} color={0x4a2b17} outline={0.02} position={[0, 1.25, 3.0]} />
        {[-3, 3].map((x) => (
          <Part key={x} geometry={geo.box(1.7, 1.1, 0.1)} color={0xbfe3f5} outline={0.02} position={[x, 1.6, 3.0]} />
        ))}
        <Sign map={cafeSign} w={1.5} h={0.5} position={[0, 2.5, 3.06]} />
        <Table x={-3.2} z={5.6} colour={0xc0392b} />
        <Table x={3.2} z={5.6} colour={0x2b59c3} />
      </group>
      {/* a picnic spot on the lawn by the car park */}
      {[0, 1].map((i) => (
        <group key={i} position={[hw - 14 + i * 4.4, 0, -hd + 8.5 + i * 1.5]} rotation-y={i ? 0.4 : 0}>
          <Part geometry={geo.box(2, 0.09, 0.8)} color={0x8a5a33} outline={0.02} position-y={0.75} />
          {[-1, 1].map((s) => (
            <Part key={s} geometry={geo.box(2, 0.08, 0.35)} color={0x8a5a33} outline={0.02} position={[0, 0.45, s * 0.7]} />
          ))}
          {[-0.8, 0.8].map((s) => (
            <Part key={s} geometry={geo.box(0.1, 0.75, 1.5)} color={0x5b4a3a} outline={0.01} position={[s, 0.38, 0]} />
          ))}
        </group>
      ))}
      {/* the woods, with their undergrowth, paths and campsite */}
      <Woods p={p} font={font} />
      {/* ducks, geese, coots and a heron on the lake, and a deer in the woods */}
      <Wildlife lx={lx} lz={lz} reduce={!!reduce} />
      {/* flower beds either side of the gate path */}
      {[-1, 1].map((s) => (
        <group key={s} position={[hw - 5, 0, s * 3]}>
          <Part geometry={geo.box(3, 0.2, 1.1)} color={0x6b4a3a} outline={0.03} position-y={0.1} />
          {[-1, 0, 1].map((k) => (
            <Part key={k} geometry={geo.sphere(0.3, 8, 6)} color={[0xe8679c, 0xf2c14e, 0xb36ad9][(k + 1 + (s > 0 ? 1 : 0)) % 3]} outline={0.03} position={[k * 0.9, 0.35, 0]} />
          ))}
        </group>
      ))}
    </group>
  );
}
