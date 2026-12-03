"use client";

import { useEffect, useMemo } from "react";
import { Part, geo, toon, LAMP } from "./toon";
import { CLOSE, EXTRA_BOXES, MINSTER, STALL, STALLS } from "./colliders";
import { groundY } from "./terrain";
import { Many, useRoof, type Inst } from "./MoreLandmarks";

// December's extras, mounted from Town.tsx only while `season` is "xmas" (currentSeason() in places.ts, so the
// whole of December, or ?season=xmas while developing and ?season=off to hide it). The chalet row at the
// Exchequer Gate is the "christmas-market" place in MoreLandmarks.tsx; this adds the rest of the market:
// a second row of chalets on the cathedral forecourt, a big tree on Castle Square with strings of lights
// running out to the farmers' stalls, and snow on the stalls' awnings. No new cards, one draw call per kind of part.

type V3 = [number, number, number];
const CHALET = 0x8a5a32;
const SNOW = 0xfafafa;
const GOODS = [0xd0202e, 0xf2d06b, 0x2f6d55, 0xfff8e7, 0x9b5de5];
const BULBS = [0xff4d4d, 0xffd84d, 0x6dff8a, 0xfff1a8];

// Castle Square's tree stands in the open middle of the square, between the stalls and Steep Hill.
const TREE = { x: -11, z: -124.5, h: 9 };
// Poles hold the strings of lights up to the tree; the thin poles are not solid.
const POLES: { x: number; z: number }[] = [
  { x: -24, z: -124 },
  { x: 3, z: -124 },
  { x: -11, z: -128.9 },
];
const POLE_H = 4.4;

// A string of bulbs from a to b, sagging in the middle.
function festoon(a: V3, b: V3, n: number, sag: number, seed: number): Inst[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return {
      at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t] as V3,
      color: BULBS[(i + seed) % BULBS.length],
    };
  });
}

// One wooden chalet with its snowy roof, counter, goods and a red or green awning, facing local +z.
function Chalet({ i, roof }: { i: number; roof: ReturnType<typeof useRoof> }) {
  return (
    <>
      <Part geometry={geo.box(3.2, 2.2, 2.4)} color={CHALET} position={[0, 1.1, -0.1]} />
      <Part geometry={roof} color={SNOW} position-y={2.2} />
      <mesh geometry={geo.box(2.6, 1.1, 0.06)} material={toon(0x3a2418)} position={[0, 1.55, 1.12]} />
      <Part geometry={geo.box(3, 0.9, 0.45)} color={0xb98552} outline={0.03} position={[0, 0.45, 1.25]} />
      {[-0.9, -0.3, 0.3, 0.9].map((gx, j) => (
        <Part key={gx} geometry={geo.box(0.4, 0.28, 0.3)} color={GOODS[(i + j) % GOODS.length]} outline={0.02} position={[gx, 1.04, 1.25]} />
      ))}
      <Part geometry={geo.box(3.3, 0.12, 0.7)} color={i % 2 ? 0x2f6d55 : 0xd0202e} outline={0.03} position={[0, 2.25, 1.45]} rotation-x={0.3} />
    </>
  );
}

export function Christmas() {
  const roof = useRoof(2.9, 1, 3.4);
  // a second row of chalets along the south side of the cathedral forecourt, facing the first across the walkway
  const f = MINSTER.forecourt;
  const row = { x: f.x0 + 4.6, z: f.z1 - 1.5, n: 3 };
  const rowY = groundY(row.z);
  const treeY = groundY(TREE.z);

  useEffect(() => {
    // solid while in town: the chalets, and the tree trunk and lower boughs
    EXTRA_BOXES.set("xmas-row", { x0: row.x - row.n * 1.6 - 0.2, x1: row.x + row.n * 1.6 + 0.2, z0: row.z - 1.9, z1: row.z + 1.5 });
    EXTRA_BOXES.set("xmas-tree", { x0: TREE.x - 1.4, x1: TREE.x + 1.4, z0: TREE.z - 1.4, z1: TREE.z + 1.4 });
    return () => {
      EXTRA_BOXES.delete("xmas-row");
      EXTRA_BOXES.delete("xmas-tree");
    };
  }, [row.x, row.z, row.n]);

  const lights = useMemo(() => {
    const out: Inst[] = [];
    // along the front of each farmers' stall on Castle Square
    STALLS.filter((s) => s.z < CLOSE.z1).forEach((s, k) => {
      const y = groundY(s.z) + 2.5;
      out.push(...festoon([s.x - STALL.w / 2, y, s.z + 1.5], [s.x + STALL.w / 2, y, s.z + 1.5], 7, 0.12, k));
    });
    // the tree's strings down to each pole, and between the poles
    const top: V3 = [TREE.x, treeY + TREE.h - 0.8, TREE.z];
    POLES.forEach((p, k) => {
      const head: V3 = [p.x, groundY(p.z) + POLE_H, p.z];
      out.push(...festoon(top, head, 14, 0.5, k));
    });
    out.push(...festoon([POLES[0].x, groundY(POLES[0].z) + POLE_H, POLES[0].z], [POLES[2].x, groundY(POLES[2].z) + POLE_H, POLES[2].z], 10, 0.4, 1));
    out.push(...festoon([POLES[2].x, groundY(POLES[2].z) + POLE_H, POLES[2].z], [POLES[1].x, groundY(POLES[1].z) + POLE_H, POLES[1].z], 10, 0.4, 2));
    // the south chalets' eaves
    for (let c = 0; c < row.n; c++) {
      const x = row.x - row.n * 1.6 + 1.6 + c * 3.2;
      out.push(...festoon([x + 1.5, rowY + 2.25, row.z - 1.35], [x - 1.5, rowY + 2.25, row.z - 1.35], 7, 0.12, c));
    }
    return out;
  }, [row.x, row.z, row.n, rowY, treeY]);

  const baubles = useMemo(() => {
    const out: Inst[] = [];
    let s = 11;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 40; i++) {
      const t = 0.12 + rand() * 0.78,
        a = rand() * Math.PI * 2,
        r = (1 - t) * 2.9 + 0.12;
      out.push({ at: [TREE.x + Math.sin(a) * r, treeY + 1 + t * (TREE.h - 2), TREE.z + Math.cos(a) * r], color: BULBS[i % BULBS.length] });
    }
    return out;
  }, [treeY]);

  return (
    <>
      {/* chalets facing north, back to the cathedral forecourt's south edge */}
      <group position={[row.x, rowY, row.z]} rotation-y={Math.PI}>
        {Array.from({ length: row.n }, (_, i) => (
          <group key={i} position={[-row.n * 1.6 + 1.6 + i * 3.2, 0, 0]}>
            <Chalet i={i + 1} roof={roof} />
          </group>
        ))}
      </group>
      {/* the tree, its star and baubles */}
      <group position={[TREE.x, treeY, TREE.z]}>
        <mesh geometry={geo.cyl(0.35, 0.5, 1.4, 8)} material={toon(0x6b4a2e)} position-y={0.7} />
        {[0, 1, 2, 3].map((i) => (
          <Part key={i} geometry={geo.cone(3 - i * 0.6, 3.2, 12)} color={0x2f6d45} outline={0.05} position-y={2.3 + i * 1.9} />
        ))}
        <Part geometry={geo.sphere(0.38, 8, 6)} color={0xffd84d} outline={0.03} position-y={TREE.h + 0.2} />
      </group>
      <Many geometry={geo.sphere(0.15, 8, 6)} color={LAMP} list={baubles} glow />
      {/* the poles and every string of bulbs */}
      {POLES.map((p) => (
        <mesh key={`${p.x},${p.z}`} geometry={geo.cyl(0.07, 0.09, POLE_H, 6)} material={toon(0x3a2418)} position={[p.x, groundY(p.z) + POLE_H / 2, p.z]} raycast={() => null} />
      ))}
      <Many geometry={geo.sphere(0.1, 6, 4)} color={LAMP} list={lights} glow />
      {/* a little snow on the farmers' stalls' awnings */}
      {STALLS.filter((s) => s.z < CLOSE.z1).map((s) => (
        <mesh key={`${s.x},${s.z}`} geometry={geo.box(STALL.w + 0.1, 0.14, STALL.d + 0.5)} material={toon(SNOW)} position={[s.x, groundY(s.z) + 2.8, s.z + 0.1]} rotation-x={0.18} raycast={() => null} />
      ))}
    </>
  );
}
