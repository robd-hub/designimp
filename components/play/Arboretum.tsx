"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { Place } from "./places";
import { Part, geo, toon, STONE, STONE_DARK } from "./toon";
import { game, placeEvents, usePlay } from "./store";
import { ARBORETUM, ARB_TREES } from "./colliders";
import { groundTilt, Strip } from "./terrain";
import { lift, useSign, Sign, Many, type Inst } from "./MoreLandmarks";

type V3 = [number, number, number];
type Props = { p: Place; font: string; reduce: boolean };

// The Arboretum: a railed Victorian park on the hillside, its gates opening south onto Monks Road. Inside, gravel paths
// wind past the stone lion and the pond to the octagonal bandstand and on up to a bench along the top, between plenty
// of trees, with a few creatures to spot along the way (the Arboretum trail). The layout, and what's solid, is
// ARBORETUM in colliders.ts. Drawn in world axes (its lawn follows the slope, which only runs north-south).
const RAIL_GREEN = 0x2f4a3a;
const LAWN = 0x7cc46a;
const GRAVEL = 0xe0d2b4;
const A = ARBORETUM;

export function Park({ p, font, reduce }: Props) {
  const sign = useSign(p.name, "#2f4a3a", font);
  const y = lift(p);
  const { hw, hd, gate } = A;
  const { posts, rails } = useMemo(() => {
    const posts: Inst[] = [],
      rails: Inst[] = [];
    const add = (x: number, z: number, along: "x" | "z") => {
      posts.push({ at: [x, y(z) + 0.55, z] });
      if (along === "x") rails.push({ at: [x + 0.5, y(z) + 1.05, z], scale: [1, 1, 1] });
      else rails.push({ at: [x, y(z + 0.5) + 1.05, z + 0.5], rot: [groundTilt(p.z + z + 0.5), Math.PI / 2, 0] });
    };
    for (let x = -hw; x < hw; x += 1) {
      add(x, -hd, "x");
      if (Math.abs(x + 0.5) > gate) add(x, hd, "x");
    }
    for (let z = -hd; z < hd; z += 1) {
      add(-hw, z, "z");
      add(hw, z, "z");
    }
    return { posts, rails };
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  // the gravel paths, laid as overlapping round patches so they can wind
  const gravel = useMemo(() => {
    const out: Inst[] = [];
    for (const run of A.paths)
      run.slice(1).forEach(([bx, bz], i) => {
        const [ax, az] = run[i];
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5));
        for (let k = 0; k <= n; k++) {
          const x = ax + ((bx - ax) * k) / n,
            z = az + ((bz - az) * k) / n;
          out.push({ at: [x, y(z) + 0.05, z], rot: [groundTilt(p.z + z), 0, 0] });
        }
      });
    return out;
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const trunks = useMemo(() => ARB_TREES.map((t) => ({ at: [t.x, y(t.z) + 0.8 * t.s, t.z] as V3, scale: [t.s, t.s, t.s] as V3 })), [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const crowns = useMemo(() => ARB_TREES.map((t, i) => ({ at: [t.x, y(t.z) + 2.3 * t.s, t.z] as V3, scale: [t.s, t.s * (i % 3 ? 1 : 1.35), t.s] as V3 })), [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const [bx, bz] = A.band;
  const solved = usePlay((s) => s.casesDone.includes("bandstand-bell"));
  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      <Strip w={2 * hw} d={2 * hd} color={LAWN} y={0.03} wz={p.z} />
      <Many geometry={geo.cyl(0.85, 0.85, 0.04, 14)} color={GRAVEL} list={gravel} />
      <Many geometry={geo.box(0.12, 1.1, 0.12)} color={RAIL_GREEN} list={posts} />
      <Many geometry={geo.box(1, 0.08, 0.08)} color={RAIL_GREEN} list={rails} />
      {/* stone gate piers with the name on an iron arch between them */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.7, 2.4, 0.7)} color={STONE} outline={0.04} position={[s * (gate + 0.2), y(hd) + 1.1, hd]} />
      ))}
      <Part geometry={geo.box(2 * gate + 0.8, 0.14, 0.14)} color={RAIL_GREEN} outline={0.02} position={[0, y(hd) + 2.9, hd]} />
      <Sign map={sign} w={3} h={0.75} position={[0, y(hd) + 2.45, hd + 0.09]} />
      {/* the octagonal bandstand */}
      <group position={[bx, y(bz), bz]}>
        <Part geometry={geo.cyl(2.2, 2.35, 1, 8)} color={STONE} outline={0.05} position-y={0.1} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          return <mesh key={i} geometry={geo.cyl(0.08, 0.08, 2.1, 6)} material={toon(0xf2ead8)} position={[Math.sin(a) * 1.9, 1.65, Math.cos(a) * 1.9]} />;
        })}
        <Part geometry={geo.cyl(2.45, 2.45, 0.25, 8)} color={0xf2ead8} outline={0.04} position-y={2.75} />
        <Part geometry={geo.cone(2.5, 1.4, 8)} color={0x2f6d55} outline={0.05} position-y={3.55} />
        <Part geometry={geo.sphere(0.2, 8, 6)} color={0xc8973a} outline={0.03} position-y={4.35} />
        {/* the little brass bell on its hook under the roof: the Bandstand Bell case (cases.ts), back once it's solved */}
        <mesh geometry={geo.box(0.04, 0.4, 0.04)} material={toon(0x3a3228)} position-y={2.45} />
        {solved && <Bell position={[0, 2.05, 0]} />}
      </group>
      {/* the stone lion on his plinth, looking out over the path past him */}
      <group position={[A.lion.x, y(A.lion.z), A.lion.z]} rotation-y={Math.PI / 2}>
        <Part geometry={geo.box(1.3, 1.3, 2.3)} color={STONE_DARK} outline={0.04} position-y={0.45} />
        <group position-y={1.1}>
          <Part geometry={geo.box(0.8, 0.55, 1.6)} color={STONE} outline={0.04} position={[0, 0.3, -0.1]} />
          <Part geometry={geo.sphere(0.5, 12, 10)} color={STONE_DARK} outline={0.04} position={[0, 0.75, 0.65]} />
          <Part geometry={geo.sphere(0.32, 10, 8)} color={STONE} outline={0.03} position={[0, 0.8, 0.98]} />
          <Part geometry={geo.box(0.7, 0.25, 0.5)} color={STONE} outline={0.03} position={[0, 0.12, 1]} />
          <mesh geometry={geo.box(0.08, 0.08, 0.6)} material={toon(STONE_DARK)} position={[0.3, 0.45, -1]} rotation-x={0.6} />
        </group>
      </group>
      {/* the pond, with a stone kerb */}
      <group position={[A.pond.x, y(A.pond.z), A.pond.z]} rotation-x={groundTilt(p.z + A.pond.z)} scale={[A.pond.rx / 2.3, 1, A.pond.rz / 2.3]}>
        <Part geometry={geo.cyl(2.3, 2.3, 0.2, 20)} color={STONE_DARK} outline={0.03} position-y={0.05} />
        <mesh geometry={geo.cyl(2, 2, 0.2, 20)} material={toon(0x3aa6e8)} position-y={0.09} />
      </group>
      {/* a bench along the top path, facing back down the park */}
      <group position={[A.bench.x, y(A.bench.z), A.bench.z]}>
        <Part geometry={geo.box(1.8, 0.1, 0.45)} color={0x8a5a32} outline={0.02} position-y={0.45} />
        <Part geometry={geo.box(1.8, 0.4, 0.08)} color={0x8a5a32} outline={0.02} position={[0, 0.75, -0.22]} />
        {[-0.75, 0.75].map((x) => (
          <mesh key={x} geometry={geo.box(0.08, 0.45, 0.4)} material={toon(RAIL_GREEN)} position={[x, 0.22, 0]} />
        ))}
      </group>
      <Many geometry={geo.cyl(0.18, 0.24, 1.6, 6)} color={0x6b4a2e} list={trunks} />
      <Many geometry={geo.sphere(1.25, 10, 8)} color={0x3f8f3a} list={crowns} />
      <Trail p={p} reduce={reduce} />
      <CaseProps p={p} reduce={reduce} solved={solved} />
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// The Arboretum trail: a squirrel, ducks, a robin and a hedgehog. Walking near one spots it; they stay put afterwards.
function Trail({ p, reduce }: { p: Place; reduce: boolean }) {
  const y = lift(p);
  const seen = usePlay((s) => s.parkSeen);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    A.finds.forEach((f, i) => {
      const g = refs.current[i];
      if (g && !reduce) {
        if (f.id === "ducks") g.rotation.y = t * 0.35;
        else if (f.id === "squirrel") g.position.y = y(f.z) + Math.max(0, Math.sin(t * 5)) * 0.18;
        else if (f.id === "robin") g.rotation.y = Math.sin(t * 1.7) * 0.6;
      }
      if (!seen.includes(f.id) && Math.hypot(game.pos.x - p.x - f.x, game.pos.z - p.z - f.z) < f.r) usePlay.getState().spot(f.id);
    });
  });
  return (
    <>
      {A.finds.map((f, i) => (
        <group key={f.id} ref={(g) => void (refs.current[i] = g)} position={[f.x, y(f.z), f.z]}>
          {f.id === "squirrel" && <Squirrel />}
          {f.id === "ducks" && <Ducks />}
          {f.id === "robin" && <Robin />}
          {f.id === "hedgehog" && <Hedgehog />}
        </group>
      ))}
    </>
  );
}

function Squirrel() {
  const FUR = 0x8f8a86;
  return (
    <group rotation-y={0.8}>
      <Part geometry={geo.sphere(0.22, 10, 8)} color={FUR} outline={0.03} position={[0, 0.25, 0]} scale={[0.9, 1.1, 1.1]} />
      <Part geometry={geo.sphere(0.15, 10, 8)} color={FUR} outline={0.03} position={[0, 0.5, 0.15]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geo.cone(0.05, 0.12, 6)} material={toon(FUR)} position={[s * 0.07, 0.66, 0.13]} />
      ))}
      <Part geometry={geo.sphere(0.2, 10, 8)} color={0xb3aca6} outline={0.03} position={[0, 0.5, -0.28]} scale={[0.8, 1.6, 0.8]} />
    </group>
  );
}

function Duck({ x, z, r }: { x: number; z: number; r: number }) {
  return (
    <group position={[x, 0.15, z]} rotation-y={r}>
      <Part geometry={geo.sphere(0.24, 10, 8)} color={0x7a5a3a} outline={0.03} scale={[0.85, 0.7, 1.2]} />
      <Part geometry={geo.sphere(0.14, 10, 8)} color={0x2f7a4a} outline={0.03} position={[0, 0.24, 0.22]} />
      <mesh geometry={geo.box(0.08, 0.05, 0.14)} material={toon(0xf2b234)} position={[0, 0.22, 0.38]} />
    </group>
  );
}
function Ducks() {
  return (
    <>
      <Duck x={0.9} z={0} r={Math.PI / 2} />
      <Duck x={-0.9} z={0.3} r={-Math.PI / 2} />
    </>
  );
}

function Robin() {
  // perched on the bench's back rail
  return (
    <group position-y={0.98}>
      <Part geometry={geo.sphere(0.12, 10, 8)} color={0x7a5a3a} outline={0.025} scale={[0.9, 1, 1.1]} />
      <mesh geometry={geo.sphere(0.08, 8, 6)} material={toon(0xe2552a)} position={[0, 0.0, 0.08]} />
      <Part geometry={geo.sphere(0.08, 8, 6)} color={0x7a5a3a} outline={0.02} position={[0, 0.14, 0.04]} />
      <mesh geometry={geo.cone(0.02, 0.06, 5)} material={toon(0x2a2420)} position={[0, 0.14, 0.13]} rotation-x={Math.PI / 2} />
    </group>
  );
}

function Hedgehog() {
  return (
    <group rotation-y={-0.6}>
      <Part geometry={geo.dome(0.3)} color={0x5a4636} outline={0.03} scale={[1, 0.8, 1.3]} />
      <Part geometry={geo.sphere(0.12, 8, 6)} color={0xc9a27a} outline={0.02} position={[0, 0.1, 0.38]} scale={[1, 0.9, 1.2]} />
      <mesh geometry={geo.sphere(0.04, 6, 5)} material={toon(0x1a1320)} position={[0, 0.12, 0.52]} />
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// The Bandstand Bell (cases.ts): a magpie's feather by the bandstand steps and the old oak in the north-west corner with
// a nest of shiny things in its crown. Once the case is open, a gold glint marks each clue not yet found, and walking
// near one writes it in the Casebook. The bell is in the nest until the case is solved, then it's back on the bandstand.
function Bell({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <Part geometry={geo.dome(0.2)} color={0xd9a21f} outline={0.03} />
      <mesh geometry={geo.cyl(0.21, 0.23, 0.05, 12)} material={toon(0xb8861a)} position-y={0.02} />
      <mesh geometry={geo.sphere(0.05, 6, 5)} material={toon(0x6b4a2e)} position-y={-0.03} />
    </group>
  );
}

function Glint({ at, reduce }: { at: V3; reduce: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (reduce) return;
    ref.current.rotation.y = t * 2;
    ref.current.position.y = at[1] + Math.sin(t * 2.4) * 0.1;
  });
  return <mesh ref={ref} geometry={geo.cone(0.14, 0.3, 4)} material={toon(0xffd34d)} position={at} />;
}

function CaseProps({ p, reduce, solved }: { p: Place; reduce: boolean; solved: boolean }) {
  const y = lift(p);
  const clues = usePlay((s) => s.caseClues);
  const started = clues.includes("start");
  const { feather, oak } = A.case;
  useFrame(() => {
    if (!started) return;
    const st = usePlay.getState();
    for (const [id, c] of [["feather", feather], ["nest", oak]] as const) {
      if (!st.caseClues.includes(id) && Math.hypot(game.pos.x - p.x - c.x, game.pos.z - p.z - c.z) < c.r) st.addClue(id);
    }
  });
  return (
    <>
      {/* a magpie's feather on the gravel */}
      <group position={[feather.x, y(feather.z) + 0.1, feather.z]} rotation-y={0.7}>
        <Part geometry={geo.sphere(0.1, 8, 6)} color={0x1a1a22} outline={0.02} scale={[0.5, 0.12, 3.2]} />
        <mesh geometry={geo.sphere(0.1, 8, 6)} material={toon(0xf6f3ea)} position={[0.03, 0.02, -0.1]} scale={[0.25, 0.1, 1.6]} />
        <mesh geometry={geo.sphere(0.1, 8, 6)} material={toon(0x1f8f9a)} position={[0, 0.01, 0.28]} scale={[0.45, 0.1, 0.9]} />
      </group>
      {/* the old oak: a broad trunk and a big crown, with the nest on top */}
      <group position={[oak.x, y(oak.z), oak.z]}>
        <Part geometry={geo.cyl(0.4, 0.55, 3.2, 8)} color={0x5a3d24} outline={0.04} position-y={1.6} />
        <Part geometry={geo.sphere(2.2, 12, 10)} color={0x2f7f33} outline={0.04} position-y={4} scale={[1, 0.85, 1]} />
        <Part geometry={geo.sphere(1.5, 10, 8)} color={0x3f8f3a} outline={0.04} position={[0.9, 4.9, -0.6]} />
        <group position={[0.4, 5.6, 0.5]}>
          <Part geometry={geo.cyl(0.55, 0.4, 0.25, 10)} color={0x6b4a2e} outline={0.03} />
          <mesh geometry={geo.sphere(0.07, 6, 5)} material={toon(0xc8c8d0)} position={[0.25, 0.17, 0.15]} />
          <mesh geometry={geo.sphere(0.07, 6, 5)} material={toon(0xe2552a)} position={[-0.2, 0.16, 0.2]} />
          <mesh geometry={geo.box(0.3, 0.03, 0.08)} material={toon(0xd8d8e0)} position={[-0.05, 0.16, -0.25]} rotation-y={0.5} />
          {!solved && <Bell position={[0, 0.12, 0]} />}
        </group>
      </group>
      {started && !clues.includes("feather") && <Glint at={[feather.x, y(feather.z) + 0.9, feather.z]} reduce={reduce} />}
      {started && !clues.includes("nest") && <Glint at={[oak.x + 0.4, y(oak.z) + 6.7, oak.z + 0.5]} reduce={reduce} />}
    </>
  );
}
