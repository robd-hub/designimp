"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Part, geo, toon, LAMP } from "./toon";
import { BAILGATE, EXTRA_BOXES, HIGH_ST, SHOPFRONTS, blocked } from "./colliders";
import { PLACES } from "./places";
import { groundY } from "./terrain";
import { Many, type Inst } from "./MoreLandmarks";

// December across the whole town (mounted from Town.tsx beside Christmas.tsx while `season` is "xmas"):
// the big tree in the middle of the High Street with strings of lights fanned out to the shop eaves, strings across
// the High Street and Bailgate and along every shop's eaves, wreaths on the shop doors and lamp posts, a small lit
// tree beside a good number of landmarks, and snowy shop roofs and ground (those two are in Town.tsx). Everything
// is instanced, so a handful of draw calls; the tree is the only solid part.

type V3 = [number, number, number];
const BULBS = [0xff4d4d, 0xffd84d, 0x6dff8a, 0xfff1a8, 0x6db8ff];
const GREEN = 0x2f6d45;
const SNOW = 0xf6f9fc;

// The big tree: in the open middle of the High Street, north of the Stonebow and clear of the Waterside passage.
export const HS_TREE = { x: 0, z: -48, h: 13.5, r: 4.3 };

function festoon(a: V3, b: V3, n: number, sag: number, seed: number): Inst[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t] as V3, color: BULBS[(i + seed) % BULBS.length] };
  });
}

// where a small lit tree could stand beside each of these places: the first spot found on a ring round it that is open ground
const TREE_BESIDE = [
  "station", "bus-station", "cathedral", "castle", "newport-arch", "east-gate", "university", "engine-shed", "ibcc", "fire-station",
  "titanic-works", "st-marks", "corn-exchange", "high-bridge", "hq", "ayuri", "wellsway", "frontdesk", "leadexchange", "theatre-royal",
  "usher-gallery", "lincs-life", "magna-carta", "post", "townhall", "pelham-bridge", "tritton-park", "ellis-mill", "the-lawn", "sincil-bank",
];

function treeSites(): V3[] {
  const open = (x: number, z: number) => [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([dx, dz]) => !blocked(x + dx, z + dz));
  const out: V3[] = [];
  for (const id of TREE_BESIDE) {
    const p = PLACES.find((q) => q.id === id);
    if (!p) continue;
    const base = Math.min(Math.max(p.w, p.d) / 2, 16) + 2.5;
    let found = false;
    for (let ring = 0; ring < 4 && !found; ring++) {
      for (let k = 0; k < 12 && !found; k++) {
        const a = (k / 12) * Math.PI * 2 + id.length;
        const x = p.x + Math.cos(a) * (base + ring * 1.8),
          z = p.z + Math.sin(a) * (base + ring * 1.8);
        if (open(x, z)) {
          out.push([x, groundY(z), z]);
          found = true;
        }
      }
    }
  }
  return out;
}

export function XmasTown({ lamps }: { lamps: [number, number][] }) {
  const ty = groundY(HS_TREE.z);
  const wreath = useMemo(() => new THREE.TorusGeometry(0.3, 0.09, 6, 14), []);
  const doorWreath = useMemo(() => new THREE.TorusGeometry(0.3, 0.1, 6, 14), []);
  const sites = useMemo(() => (typeof window === "undefined" ? [] : treeSites()), []);
  useEffect(() => () => {
    wreath.dispose();
    doorWreath.dispose();
  }, [wreath, doorWreath]);

  useEffect(() => {
    EXTRA_BOXES.set("xmas-high-street-tree", { x0: HS_TREE.x - 1.5, x1: HS_TREE.x + 1.5, z0: HS_TREE.z - 1.5, z1: HS_TREE.z + 1.5 });
    return () => void EXTRA_BOXES.delete("xmas-high-street-tree");
  }, []);

  // strings of lights
  const lights = useMemo(() => {
    const out: Inst[] = [];
    const shops = SHOPFRONTS;
    shops.forEach((o, k) => {
      const frontX = o.side * (o.bailgate ? BAILGATE.x1 : HIGH_ST) - o.side * 0.2;
      const y = groundY(o.z) + 2.95;
      // along the eaves of every shop
      out.push(...festoon([frontX, y, o.z - o.len / 2 + 0.2], [frontX, y, o.z + o.len / 2 - 0.2], 8, 0.25, k));
    });
    // across the street where a shop stands on both sides
    shops.filter((o) => o.side < 0).forEach((o, k) => {
      const e = shops.find((s) => s.side > 0 && s.bailgate === o.bailgate && Math.abs(s.z - o.z) < 1.2);
      if (!e) return;
      const edge = o.bailgate ? BAILGATE.x1 : HIGH_ST;
      const y = groundY(o.z) + (o.bailgate ? 4.1 : 4.3);
      const z = (o.z + e.z) / 2;
      out.push(...festoon([-edge + 0.1, y, z], [edge - 0.1, y, z], o.bailgate ? 12 : 22, 0.7, k));
    });
    // the big tree's strings, fanned out to the eaves on both sides
    const top: V3 = [HS_TREE.x, ty + HS_TREE.h - 0.4, HS_TREE.z];
    [-1, 1].forEach((side) =>
      [-7, 7].forEach((dz, j) => {
        const z = HS_TREE.z + dz;
        out.push(...festoon(top, [side * (HIGH_ST - 0.2), groundY(z) + 4.2, z], 26, 1.4, j + side + 2));
      }),
    );
    // along each side of the road between the lamp posts
    const sorted = [...lamps].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (let i = 0; i + 1 < sorted.length; i++) {
      const a = sorted[i],
        b = sorted[i + 1];
      if (a[1] === b[1] && Math.abs(b[0] - a[0]) < 19) {
        const y = groundY(a[1]) + 3.25;
        out.push(...festoon([a[0], y, a[1]], [b[0], y, b[1]], 14, 1.0, i));
      }
    }
    // each lamp post's own ring of bulbs
    lamps.forEach(([x, z], i) => {
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2;
        out.push({ at: [x + Math.cos(a) * 0.34, groundY(z) + 2.35, z + Math.sin(a) * 0.34], color: BULBS[(i + j) % BULBS.length] });
      }
    });
    return out;
  }, [lamps, ty]);

  // baubles and spiralling lights on the big tree
  const treeLights = useMemo(() => {
    const out: Inst[] = [];
    for (let i = 0; i < 150; i++) {
      const t = (i + 0.5) / 150;
      const a = t * Math.PI * 2 * 9;
      const r = (1 - t) * (HS_TREE.r - 0.2) + 0.25;
      out.push({ at: [HS_TREE.x + Math.sin(a) * r, ty + 1.8 + t * (HS_TREE.h - 3.3), HS_TREE.z + Math.cos(a) * r], color: BULBS[i % BULBS.length] });
    }
    return out;
  }, [ty]);
  const baubles = useMemo(() => {
    const out: Inst[] = [];
    let s = 23;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 60; i++) {
      const t = 0.08 + rand() * 0.8,
        a = rand() * Math.PI * 2,
        r = (1 - t) * (HS_TREE.r + 0.1);
      out.push({ at: [HS_TREE.x + Math.sin(a) * r, ty + 1.6 + t * (HS_TREE.h - 3), HS_TREE.z + Math.cos(a) * r], color: [0xd0202e, 0xffd84d, 0xc0c8d8, 0x9b5de5][i % 4] });
    }
    return out;
  }, [ty]);

  // wreaths: on every High Street shop's door and round each lamp post
  const doors = useMemo(
    () =>
      SHOPFRONTS.filter((o) => !o.bailgate).map((o) => {
        const w = o.len - 0.15;
        return { at: [o.x - o.side * (o.deep / 2 + 0.22), groundY(o.z) + 1.95, o.z + o.side * (w / 2 - 0.85)] as V3, rot: [0, Math.PI / 2, 0] as V3 };
      }),
    [],
  );
  const doorBows = useMemo(() => doors.map((d) => ({ at: [d.at[0] + (d.at[0] > 0 ? -0.1 : 0.1), d.at[1] - 0.3, d.at[2]] as V3 })), [doors]);
  const lampWreaths = useMemo(() => lamps.map(([x, z]) => ({ at: [x, groundY(z) + 2.7, z] as V3, rot: [Math.PI / 2, 0, 0] as V3 })), [lamps]);
  const lampBows = useMemo(() => lamps.map(([x, z]) => ({ at: [x + 0.3, groundY(z) + 2.7, z] as V3, scale: [1.3, 1, 1] as V3 })), [lamps]);
  const lampSnow = useMemo(() => lamps.map(([x, z]) => ({ at: [x, groundY(z) + 3.6, z] as V3 })), [lamps]);

  // presents round the foot of the big tree
  const presents: { p: V3; s: V3; c: number }[] = [
    { p: [1.9, 0.4, 1.2], s: [0.9, 0.8, 0.9], c: 0xd0202e },
    { p: [-2.1, 0.3, 1.8], s: [1.1, 0.6, 0.8], c: 0x2f6bd0 },
    { p: [0.4, 0.35, 2.6], s: [0.8, 0.7, 0.8], c: 0xf2d06b },
    { p: [2.6, 0.25, -1.4], s: [0.7, 0.5, 1.0], c: 0x9b5de5 },
    { p: [-1.5, 0.45, -2.3], s: [1.0, 0.9, 1.0], c: 0xd0202e },
    { p: [-2.9, 0.25, -0.2], s: [0.7, 0.5, 0.7], c: 0x2f6d55 },
  ];

  return (
    <>
      {/* the big tree */}
      <group position={[HS_TREE.x, ty, HS_TREE.z]}>
        <mesh geometry={geo.cyl(0.5, 0.7, 1.8, 8)} material={toon(0x6b4a2e)} position-y={0.9} />
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i}>
            <Part geometry={geo.cone(HS_TREE.r - i * 0.72, 3.6, 14)} color={GREEN} outline={0.06} position-y={2.6 + i * 2.15} />
            <mesh geometry={geo.cone((HS_TREE.r - i * 0.72) * 0.62, 1.7, 14)} material={toon(SNOW)} position-y={3.55 + i * 2.15} raycast={() => null} />
          </group>
        ))}
        <Part geometry={geo.sphere(0.5, 10, 8)} color={0xffd84d} outline={0.04} position-y={HS_TREE.h + 0.35} />
        {presents.map((g, i) => (
          <group key={i} position={g.p}>
            <Part geometry={geo.box(...g.s)} color={g.c} outline={0.03} />
            <mesh geometry={geo.box(g.s[0] + 0.02, g.s[1] + 0.02, 0.12)} material={toon(0xfff1a8)} />
          </group>
        ))}
      </group>
      <Many geometry={geo.sphere(0.2, 8, 6)} color={LAMP} list={baubles} glow />
      <Many geometry={geo.sphere(0.13, 6, 4)} color={LAMP} list={treeLights} glow />
      <Many geometry={geo.sphere(0.1, 6, 4)} color={LAMP} list={lights} glow />
      {/* wreaths and bows */}
      <Many geometry={doorWreath} color={0x2f7d45} list={doors} />
      <Many geometry={geo.sphere(0.13, 6, 4)} color={0xd0202e} list={doorBows} />
      <Many geometry={wreath} color={0x2f7d45} list={lampWreaths} />
      <Many geometry={geo.sphere(0.14, 6, 4)} color={0xd0202e} list={lampBows} />
      <Many geometry={geo.sphere(0.27, 8, 4)} color={SNOW} list={lampSnow} />
      {/* a small lit tree beside each of a good many landmarks */}
      {sites.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh geometry={geo.cyl(0.12, 0.16, 0.6, 6)} material={toon(0x6b4a2e)} position-y={0.3} />
          <Part geometry={geo.cone(1.1, 1.8, 10)} color={GREEN} outline={0.04} position-y={1.4} />
          <Part geometry={geo.cone(0.8, 1.5, 10)} color={GREEN} outline={0.04} position-y={2.3} />
          <mesh geometry={geo.cone(0.5, 0.9, 10)} material={toon(SNOW)} position-y={2.65} raycast={() => null} />
        </group>
      ))}
      <Many geometry={geo.sphere(0.16, 6, 4)} color={LAMP} list={sites.map(([x, y, z]) => ({ at: [x, y + 3.2, z] as V3, color: 0xffd84d }))} glow />
      <Many geometry={geo.sphere(0.09, 6, 4)} color={LAMP} list={sites.flatMap(([x, y, z], i) => Array.from({ length: 10 }, (_, j) => {
        const t = (j + 0.5) / 10, a = t * Math.PI * 5 + i;
        return { at: [x + Math.sin(a) * (1.05 - t * 0.8), y + 0.9 + t * 1.9, z + Math.cos(a) * (1.05 - t * 0.8)] as V3, color: BULBS[(i + j) % BULBS.length] };
      }))} glow />
    </>
  );
}
