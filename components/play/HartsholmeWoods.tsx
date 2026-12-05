"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Place } from "./places";
import { HARTSHOLME, HARTSHOLME_WOODS, woodsClear, seeded, type WoodTree } from "./colliders";
import { Part, geo, outlineMat, toon, LAMP } from "./toon";
import { Many, useSign, Sign, useRoof, type Inst } from "./MoreLandmarks";

// Hartsholme's woods, drawn inside HartsholmePark in the park's own coordinates: oaks, birches and pines thick round the edges,
// willows along the lake shore, ferns, brown bracken and bushes under them, fallen logs and stumps with toadstools, gravel woodland
// paths, and a corner of campsite in the south-east. The trees' places (and their solid trunks) are HARTSHOLME_WOODS in colliders.ts;
// the undergrowth is scenery and is not solid. Everything is instanced, one draw call per part and colour, so it stays light on phones.
type V3 = [number, number, number];
const BARK = 0x7a5232;
const BIRCH_BARK = 0xf1ede2;
const TRAIL = 0xcdb98e;
// a fern's frond, rising from the middle of the plant outwards (+z), so each plant is a few of these turned round
const FROND = new THREE.BoxGeometry(0.14, 0.03, 0.8).translate(0, 0, 0.4).rotateX(-0.55);

// One part of every tree of a kind: offset is where it sits on a tree of scale 1 (turned with the tree), size scales it.
type Bit = { geometry: THREE.BufferGeometry; color: number; at: V3; size?: V3; outline?: number; pick?: (i: number) => boolean };
const KINDS: Record<WoodTree["kind"], Bit[]> = {
  oak: [
    { geometry: geo.cyl(0.22, 0.32, 1.6, 7), color: BARK, at: [0, 0.8, 0], outline: 0.05 },
    { geometry: geo.sphere(1.3, 10, 8), color: 0x3f9a45, at: [0, 2.6, 0], outline: 0.06, pick: (i) => i % 2 === 0 },
    { geometry: geo.sphere(1.3, 10, 8), color: 0x4aa84c, at: [0, 2.6, 0], outline: 0.06, pick: (i) => i % 2 === 1 },
    { geometry: geo.sphere(0.85, 10, 8), color: 0x3a8f41, at: [0.75, 2.15, 0.3], outline: 0.05 },
    { geometry: geo.sphere(0.8, 10, 8), color: 0x45a249, at: [-0.6, 2.25, -0.35], outline: 0.05 },
  ],
  birch: [
    { geometry: geo.cyl(0.11, 0.15, 2.8, 6), color: BIRCH_BARK, at: [0, 1.4, 0], outline: 0.04 },
    { geometry: geo.box(0.32, 0.08, 0.32), color: 0x2f2f35, at: [0, 0.9, 0], outline: 0 },
    { geometry: geo.box(0.26, 0.07, 0.26), color: 0x2f2f35, at: [0, 1.7, 0], outline: 0 },
    { geometry: geo.sphere(1, 10, 8), color: 0x8cc95a, at: [0, 3.3, 0], size: [0.85, 1.35, 0.85], outline: 0.05 },
  ],
  pine: [
    { geometry: geo.cyl(0.14, 0.2, 2.2, 6), color: 0x6b4a2f, at: [0, 1.1, 0], outline: 0.04 },
    { geometry: geo.cone(1.45, 2.1, 8), color: 0x2f6e48, at: [0, 2.9, 0], outline: 0.05 },
    { geometry: geo.cone(1.1, 1.9, 8), color: 0x2f6e48, at: [0, 3.9, 0], outline: 0.05 },
    { geometry: geo.cone(0.72, 1.6, 8), color: 0x357a50, at: [0, 4.9, 0], outline: 0.05 },
  ],
  willow: [
    { geometry: geo.cyl(0.24, 0.36, 1.9, 7), color: BARK, at: [0, 0.95, 0], outline: 0.05 },
    { geometry: geo.sphere(1.7, 12, 8), color: 0xa3c45a, at: [0, 2.8, 0], size: [1, 0.75, 1], outline: 0.06 },
    { geometry: geo.cyl(1.6, 1.9, 1.7, 12), color: 0x96b952, at: [0, 1.95, 0], outline: 0.05 },
  ],
};

// Many, with the ink outline the rest of the town has: a second instanced mesh, a little bigger, drawn back faces only.
const size = new THREE.Vector3();
function Outlined({ geometry, color, list, outline }: { geometry: THREE.BufferGeometry; color: number; list: Inst[]; outline: number }) {
  const ink = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    if (!ink.current) return; // no outline
    geometry.boundingBox!.getSize(size);
    const k = (n: number) => 1 + (2 * outline) / Math.max(n, 0.05);
    const m = new THREE.Object3D();
    list.forEach((it, i) => {
      const s = it.scale ?? [1, 1, 1];
      m.position.set(...it.at);
      m.rotation.set(...(it.rot ?? [0, 0, 0]));
      m.scale.set(s[0] * k(size.x), s[1] * k(size.y), s[2] * k(size.z));
      m.updateMatrix();
      ink.current.setMatrixAt(i, m.matrix);
    });
    ink.current.instanceMatrix.needsUpdate = true;
    ink.current.computeBoundingSphere();
  }, [geometry, list, outline]);
  return (
    <>
      {outline > 0 && <instancedMesh key={`o${list.length}`} ref={ink} args={[geometry, outlineMat, list.length]} raycast={() => null} />}
      <Many geometry={geometry} color={color} list={list} />
    </>
  );
}

export function Woods({ p, font }: { p: Place; font: string }) {
  const H = HARTSHOLME;
  const sign = useSign("Campsite", "#1f3d2a", font);
  const tentRoof = useRoof(2.4, 1.5, 2.6);
  const parts = useMemo(() => {
    const out: { key: string; bit: Bit; list: Inst[] }[] = [];
    (Object.keys(KINDS) as WoodTree["kind"][]).forEach((kind) => {
      const trees = HARTSHOLME_WOODS.filter((t) => t.kind === kind);
      KINDS[kind].forEach((bit, b) => {
        const list: Inst[] = [];
        trees.forEach((t, i) => {
          if (bit.pick && !bit.pick(i)) return;
          const turn = (t.x * 13.7 + t.z * 7.3) % (Math.PI * 2);
          const c = Math.cos(turn),
            sn = Math.sin(turn);
          const [ox, oy, oz] = bit.at;
          const sz = bit.size ?? [1, 1, 1];
          list.push({ at: [t.x - p.x + (ox * c + oz * sn) * t.s, oy * t.s, t.z - p.z + (-ox * sn + oz * c) * t.s], rot: [0, turn, 0], scale: [sz[0] * t.s, sz[1] * t.s, sz[2] * t.s] });
        });
        if (list.length) out.push({ key: `${kind}${b}`, bit, list });
      });
    });
    return out;
  }, [p]);

  // the undergrowth, round the trees' feet and in the gaps between them
  const under = useMemo(() => {
    const rand = seeded(78);
    const fern: Inst[] = [],
      bracken: Inst[] = [],
      bush: Inst[] = [],
      logs: Inst[] = [],
      stumps: Inst[] = [],
      caps: Inst[] = [],
      stalks: Inst[] = [];
    const frond = (list: Inst[], x: number, z: number, s: number) => {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rand();
        list.push({ at: [x - p.x, 0.05, z - p.z], rot: [0, a, 0], scale: [s, s, s] });
      }
    };
    for (const t of HARTSHOLME_WOODS) {
      if (t.kind === "willow") continue;
      const n = 1 + Math.floor(rand() * 2.5);
      for (let k = 0; k < n; k++) {
        const a = rand() * Math.PI * 2,
          r = 1 + rand() * 1.6;
        const x = t.x + Math.cos(a) * r,
          z = t.z + Math.sin(a) * r;
        if (!woodsClear(x, z, 0)) continue;
        const pick = rand();
        if (pick < 0.4) frond(fern, x, z, 0.8 + rand() * 0.5);
        else if (pick < 0.7) frond(bracken, x, z, 0.8 + rand() * 0.5);
        else bush.push({ at: [x - p.x, 0.32, z - p.z], scale: [0.8 + rand() * 0.5, 0.6 + rand() * 0.3, 0.8 + rand() * 0.5] });
      }
    }
    // fallen logs, a stump or two beside each, and toadstools on some
    for (let tries = 0, n = 0; n < 16 && tries < 800; tries++) {
      const x = H.x0 + 2 + rand() * (H.x1 - H.x0 - 4),
        z = H.z0 + 2 + rand() * (H.z1 - H.z0 - 4);
      if (!woodsClear(x, z, 1.2) || HARTSHOLME_WOODS.some((t) => Math.hypot(t.x - x, t.z - z) < 1.8)) continue;
      const a = rand() * Math.PI;
      const len = 0.8 + rand() * 0.5;
      logs.push({ at: [x - p.x, 0.27, z - p.z], rot: [0, a, Math.PI / 2], scale: [1, len, 1] });
      if (n % 2 === 0) stumps.push({ at: [x - p.x + Math.sin(a) * 2, 0.25, z - p.z + Math.cos(a) * 2] });
      if (n % 3 === 0)
        for (let k = -1; k <= 1; k++) {
          const mx = x - p.x + Math.cos(a) * k * 0.5 + Math.sin(a) * 0.45,
            mz = z - p.z - Math.sin(a) * k * 0.5 + Math.cos(a) * 0.45;
          caps.push({ at: [mx, 0.2, mz] });
          stalks.push({ at: [mx, 0.1, mz] });
        }
      n++;
    }
    return { fern, bracken, bush, logs, stumps, caps, stalks };
  }, [p, H]);

  // gravel along the woodland paths
  const trail = useMemo(() => {
    const out: Inst[] = [];
    for (const t of H.trails)
      for (let i = 1; i < t.length; i++) {
        const [ax, az] = t[i - 1],
          [bx, bz] = t[i];
        const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.7);
        for (let k = 0; k <= n; k++) out.push({ at: [ax + ((bx - ax) * k) / n - p.x, 0.06, az + ((bz - az) * k) / n - p.z] });
      }
    return out;
  }, [p, H]);

  const camp = { x: (H.camp.x0 + H.camp.x1) / 2 - p.x, z: (H.camp.z0 + H.camp.z1) / 2 - p.z };
  const fire: V3 = [H.fire.x - p.x, 0, H.fire.z - p.z];
  return (
    <group>
      {parts.map(({ key, bit, list }) => (
        <Outlined key={key} geometry={bit.geometry} color={bit.color} list={list} outline={bit.outline ?? 0} />
      ))}
      <Many geometry={FROND} color={0x3f8f3a} list={under.fern} />
      <Many geometry={FROND} color={0xa8743a} list={under.bracken} />
      <Outlined geometry={geo.sphere(0.6, 8, 6)} color={0x4c9a45} list={under.bush} outline={0.04} />
      <Outlined geometry={geo.cyl(0.26, 0.3, 3, 8)} color={0x6e4a2c} list={under.logs} outline={0.04} />
      <Outlined geometry={geo.cyl(0.36, 0.42, 0.5, 8)} color={0x7a5232} list={under.stumps} outline={0.04} />
      <Many geometry={geo.dome(0.13)} color={0xd23b2b} list={under.caps} />
      <Many geometry={geo.cyl(0.04, 0.05, 0.2, 5)} color={0xf4f0e6} list={under.stalks} />
      <Many geometry={geo.cyl(0.85, 0.85, 0.04, 10)} color={TRAIL} list={trail} />
      {/* the campsite: a mown pitch, three tents, a caravan, a campfire ringed with stones, and a sign by the path in */}
      <Part geometry={geo.box(H.camp.x1 - H.camp.x0, 0.04, H.camp.z1 - H.camp.z0)} color={0x74c86a} outline={0} shadow={false} position={[camp.x, 0.05, camp.z]} />
      {H.tents.map(([x, z, turn], i) => (
        <group key={i} position={[x - p.x, 0, z - p.z]} rotation-y={turn}>
          <Part geometry={tentRoof} color={[0xe0712f, 0x2b8a6e, 0xf2c14e][i]} outline={0.04} rotation-y={Math.PI / 2} />
          <Part geometry={geo.box(0.6, 0.9, 0.04)} color={0x2f2f35} outline={0} shadow={false} position={[0, 0.45, 1.32]} />
        </group>
      ))}
      <group position={[H.caravan.x - p.x, 0, H.caravan.z - p.z]}>
        <Part geometry={geo.box(H.caravan.w, 1.9, H.caravan.d)} color={0xf3ece0} outline={0.05} position-y={1.25} />
        <Part geometry={geo.box(H.caravan.w + 0.04, 0.35, H.caravan.d + 0.04)} color={0x2b59c3} outline={0} shadow={false} position-y={0.75} />
        <Part geometry={geo.box(H.caravan.w + 0.06, 0.5, 1.4)} color={0xbfe3f5} outline={0.02} position={[0, 1.65, -0.8]} />
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.cyl(0.3, 0.3, 0.2, 10)} color={0x222226} outline={0.02} position={[s * (H.caravan.w / 2), 0.3, 0.3]} rotation-z={Math.PI / 2} />
        ))}
      </group>
      <group position={fire}>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <mesh key={i} geometry={geo.sphere(0.18, 6, 5)} material={toon(0x9a9a9a)} position={[Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6]} />;
        })}
        {[0.6, -0.6].map((a) => (
          <Part key={a} geometry={geo.cyl(0.07, 0.07, 0.9, 6)} color={0x5b3a22} outline={0.02} position-y={0.15} rotation={[0, a, Math.PI / 2]} />
        ))}
        {/* the embers glow at night, as lamps do */}
        <Part geometry={geo.cone(0.28, 0.5, 6)} color={LAMP} outline={0.02} position-y={0.3} />
        {[-1.6, 1.6].map((x) => (
          <Part key={x} geometry={geo.box(0.7, 0.45, 0.5)} color={0x2b59c3} outline={0.02} position={[x, 0.25, -0.3]} />
        ))}
      </group>
      <group position={[H.trails[1][1][0] - p.x + 1.6, 0, H.camp.z0 - p.z - 0.6]}>
        <Part geometry={geo.cyl(0.07, 0.07, 1.7, 6)} color={0x5b3a22} outline={0.02} position-y={0.85} />
        <Sign map={sign} w={1.6} h={0.45} position={[0, 1.55, 0.08]} />
      </group>
    </group>
  );
}
