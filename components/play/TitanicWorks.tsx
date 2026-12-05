"use client";

import { useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, toon, WINDOW, LAMP } from "./toon";
import { placeEvents } from "./store";
import { Instances, type Item } from "./SincilStreets";
import { Many, Sign, useSign, type Inst } from "./MoreLandmarks";
import { TITANIC_PARK } from "./colliders";

type Props = { p: Place; font: string; reduce: boolean };

// ---------------------------------------------------------------------------------------------
// The Titanic Works, as locals call the very long old works building by Sincil Dike: red brick under a dark slate
// roof, a taller block at one end with tall multi-pane windows in grouped bays and the main entrance, then a long
// lower wing with a run of arched windows and little ridge vents, and a big tarmac car park along the front. The front
// is the +z side (rot PI turns it to face north). Generic: no company names on it.
const SLATE = 0x3f4553;
const PIER = 0x8f3f2c;
const STONE = 0xd8cdb4; // local, lighter than toon's STONE so it stays out of the night glow
const DOOR = 0x2b2633;
const TALL_W = 15;
const TALL_BAY = 3.3;
const LOW_BAY = 1.95;
const CAR = [0x8a8f98, 0x2f4a7a, 0xb23a3a, 0xd9d9d9, 0x2b2633, 0x3f7a5a];
export function Works({ p, font }: Props) {
  const sign = useSign("THE TITANIC WORKS", "#f2ead8", font);
  const front = p.d / 2;
  const lowW = p.w - TALL_W;
  const tx = -p.w / 2 + TALL_W / 2; // the tall block's centre, at the west end
  const lx = p.w / 2 - lowW / 2; // the low wing's
  const lowH = p.h - 1.4;
  const L = useMemo(() => {
    const win: Item[] = [],
      sill: Item[] = [],
      pier: Item[] = [],
      arch: Item[] = [],
      lowPier: Item[] = [],
      doors: Item[] = [],
      lintel: Item[] = [],
      planters: Item[] = [],
      ramps: Item[] = [],
      keys: Item[] = [];
    const lampsOn: Inst[] = [],
      sky: Inst[] = [],
      lampPosts: Inst[] = [],
      bays: Inst[] = [],
      caps: Inst[] = [],
      vents: Inst[] = [],
      cars: Inst[][] = CAR.map(() => []);
    // the tall block: four bays, a big upper window over a lower pane of smaller panes, the entrance in the second
    const nT = Math.floor(TALL_W / TALL_BAY);
    for (let i = 0; i < nT; i++) for (const s of [1, -1]) {
      const x =
        tx -
        TALL_W / 2 +
        TALL_BAY / 2 +
        i * TALL_BAY +
        (TALL_W - nT * TALL_BAY) / 2;
      win.push({ at: [x, 5.2, s * (front + 0.04)], rot: 0 });
      if (i !== 1 || s < 0) win.push({ at: [x, 1.9, s * (front + 0.04)], rot: 0 });
      sill.push({ at: [x, 3.75, s * (front + 0.1)], rot: 0 });
      lintel.push({ at: [x, 7.0, s * (front + 0.1)], rot: 0 });
      pier.push({ at: [x + TALL_BAY / 2, p.h / 2, s * (front + 0.12)], rot: 0 });
      if (i === 1 && s > 0) doors.push({ at: [x, 1.2, front + 0.06], rot: 0 });
      if (i === 1 && s > 0) planters.push({ at: [x - 1.7, 0.3, front + 0.9], rot: 0 }, { at: [x + 1.7, 0.3, front + 0.9], rot: 0 });
    }
    // the low wing: a long run of tall arched windows between piers
    const nL = Math.floor((lowW - 1) / LOW_BAY);
    for (let i = 0; i < nL; i++) for (const s of [1, -1]) {
      const x =
        lx -
        lowW / 2 +
        0.5 +
        LOW_BAY / 2 +
        i * LOW_BAY +
        (lowW - 1 - nL * LOW_BAY) / 2;
      // on the back wall one bay near the east end is the loading bay's roller door instead of a window
      const bay = s < 0 && i >= nL - 6 && i % 3 === 0;
      if (bay) {
        doors.push({ at: [x, 1.3, -(front + 0.06)], rot: 0 });
        ramps.push({ at: [x, 0.25, -(front + 1.2)], rot: 0 });
        lampsOn.push({ at: [x, 3.9, -(front + 0.3)] });
      } else {
        arch.push({ at: [x, 2.1, s * (front + 0.04)], rot: 0 });
        caps.push({ at: [x, 3.55, s * (front + 0.04)], rot: [Math.PI / 2, 0, 0] });
        keys.push({ at: [x, 4.1, s * (front + 0.1)], rot: 0 });
      }
      lowPier.push({ at: [x + LOW_BAY / 2, lowH / 2, s * (front + 0.1)], rot: 0 });
      if (s > 0) {
        if (i % 4 === 1) vents.push({ at: [x, lowH + 1.15, 0], scale: [1, 1, 1] });
        if (i % 3 === 1) sky.push({ at: [x, lowH + 1.34, 0], scale: [1, 1, 1] });
      }
    }
    // lamps along the car park's north edge and a few bays marked out
    for (let i = 0; i < 8; i++) lampPosts.push({ at: [TITANIC_PARK.x0 + 3 + i * 4.6, 1.3, TITANIC_PARK.z0 + 0.6] });
    for (let i = 0; i < 15; i++) bays.push({ at: [TITANIC_PARK.x0 + 1 + i * 2.6, 0.08, TITANIC_PARK.z1 - 1.3] });
    // a few cars in the car park, in a row along the building and a second row out from it
    for (let i = 0; i < 28; i++) {
      if (i % 3 === 2 || i % 7 === 4) continue;
      const row = i < 14 ? 0 : 1;
      cars[i % CAR.length].push({
        at: [
          TITANIC_PARK.x0 + 2 + (i % 14) * 2.6,
          0.5,
          TITANIC_PARK.z1 - 1.3 - row * 3.2,
        ],
        rot: [0, Math.PI / 2, 0],
      });
    }
    return { lintel, planters, ramps, keys, lampsOn, sky, lampPosts, bays, win, sill, pier, arch, lowPier, doors, caps, vents, cars };
  }, [tx, lx, lowW, lowH, front, p.h]);
  const park = TITANIC_PARK;
  return (
    <>
      <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
        {/* the long low wing and the taller block */}
        <Part
          geometry={geo.box(lowW, lowH, p.d)}
          color={p.wall}
          outline={0.06}
          position={[lx, lowH / 2, 0]}
        />
        <Part
          geometry={geo.box(lowW + 0.8, 0.5, p.d + 0.8)}
          color={SLATE}
          outline={0.05}
          position={[lx, lowH + 0.25, 0]}
        />
        <Part
          geometry={geo.box(lowW, 0.8, p.d - 2.4)}
          color={SLATE}
          outline={0.05}
          position={[lx, lowH + 0.9, 0]}
        />
        <Part
          geometry={geo.box(TALL_W, p.h, p.d)}
          color={0xb5553a}
          outline={0.06}
          position={[tx, p.h / 2, 0]}
        />
        <Part
          geometry={geo.box(TALL_W + 0.8, 0.5, p.d + 0.8)}
          color={SLATE}
          outline={0.05}
          position={[tx, p.h + 0.25, 0]}
        />
        <Part
          geometry={geo.box(TALL_W, 1, p.d - 2.4)}
          color={SLATE}
          outline={0.05}
          position={[tx, p.h + 1, 0]}
        />
        <Part
          geometry={geo.box(TALL_W, 0.2, p.d + 0.1)}
          color={STONE}
          position={[tx, 3.5, 0]}
        />
        {/* roof: stone ridge caps, glazed skylights, chimneys and a little lantern on the tall block */}
        <Part geometry={geo.box(lowW, 0.15, 0.4)} color={STONE} position={[lx, lowH + 1.38, 0]} />
        <Part geometry={geo.box(TALL_W, 0.15, 0.4)} color={STONE} position={[tx, p.h + 1.58, 0]} />
        <Many geometry={geo.box(1.4, 0.12, 1.5)} color={WINDOW} list={L.sky} />
        {[-5.4, -1.2, 3.2].map((dx, i) => (
          <group key={i} position={[tx + dx, p.h + 1.6, i === 1 ? 1.2 : -1.2]}>
            <Part geometry={geo.box(0.9, 2.2, 0.9)} color={PIER} outline={0.04} position={[0, 0.7, 0]} />
            <Part geometry={geo.box(1.1, 0.2, 1.1)} color={STONE} position={[0, 1.9, 0]} />
          </group>
        ))}
        <Part geometry={geo.box(1.8, 1.1, 1.8)} color={SLATE} outline={0.04} position={[tx + 1.6, p.h + 2.1, 0]} />
        <Part geometry={geo.box(1.5, 0.6, 0.1)} color={WINDOW} position={[tx + 1.6, p.h + 2.1, 0.92]} />
        <Part geometry={geo.cone(1.4, 1, 4)} color={SLATE} position={[tx + 1.6, p.h + 3.2, 0]} rotation={[0, Math.PI / 4, 0]} />
        {/* stone plinth and string course along both walls */}
        {[1, -1].map((s) => (
          <group key={s}>
            <Part geometry={geo.box(p.w, 0.5, 0.2)} color={STONE} position={[0, 0.25, s * (front + 0.05)]} />
            <Part geometry={geo.box(lowW, 0.16, 0.2)} color={STONE} position={[lx, 4.3, s * (front + 0.05)]} />
          </group>
        ))}
        {/* the entrance: stone surround, a canopy and a lamp either side */}
        <Part geometry={geo.box(2.8, 3.1, 0.12)} color={STONE} position={[tx - TALL_W / 2 + TALL_BAY * 1.5 + (TALL_W - 4 * TALL_BAY) / 2 - 0.0, 1.55, front + 0.02]} />
        <Part geometry={geo.box(3.4, 0.2, 1.2)} color={SLATE} outline={0.03} position={[tx - TALL_W / 2 + TALL_BAY * 1.5 + (TALL_W - 4 * TALL_BAY) / 2, 3.2, front + 0.7]} />
        <Many geometry={geo.sphere(0.22)} color={LAMP} glow list={L.lampsOn} />
        <Many geometry={geo.box(0.5, 0.9, 0.5)}
          color={0x6b7078}
          list={L.vents}
        />
        <Sign
          map={sign}
          w={5}
          h={0.9}
          position={[tx - TALL_BAY * 0 - 0.2, 3.1, front + 0.2]}
        />
        {/* windows, piers and doors along the front */}
        <Instances
          geometry={geo.box(0.45, p.h, 0.3)}
          color={PIER}
          list={L.pier}
          outline={0.03}
        />
        <Instances
          geometry={geo.box(2.2, 3.3, 0.06)}
          color={WINDOW}
          list={L.win}
          outline={0.03}
        />
        <Instances
          geometry={geo.box(2.6, 0.14, 0.2)}
          color={STONE}
          list={L.sill}
        />
        <Instances
          geometry={geo.box(0.4, lowH, 0.3)}
          color={PIER}
          list={L.lowPier}
          outline={0.03}
        />
        <Instances
          geometry={geo.box(1.1, 2.6, 0.06)}
          color={WINDOW}
          list={L.arch}
          outline={0.03}
        />
        <Many
          geometry={geo.cyl(0.55, 0.55, 0.06, 10)}
          color={WINDOW}
          list={L.caps}
        />
        <Instances geometry={geo.box(2.6, 0.18, 0.2)} color={STONE} list={L.lintel} />
        <Instances geometry={geo.box(0.3, 0.3, 0.12)} color={STONE} list={L.keys} />
        <Instances geometry={geo.box(1.8, 0.5, 1.6)} color={0x8a8f98} list={L.ramps} />
        <Instances geometry={geo.box(0.9, 0.6, 0.9)} color={0x3f7a4a} list={L.planters} />
        <Instances
          geometry={geo.box(2.0, 2.4, 0.08)}
          color={DOOR}
          list={L.doors}
        />
      </group>
      {/* the car park, between the works and the river, in the town's own coordinates */}
      <group raycast={() => null}>
        <mesh
          geometry={geo.box(park.x1 - park.x0, 0.05, park.z1 - park.z0)}
          material={toon(0x6f6a78)}
          position={[(park.x0 + park.x1) / 2, 0.04, (park.z0 + park.z1) / 2]}
          receiveShadow
        />
        <Many geometry={geo.box(0.12, 2.6, 0.12)} color={0x2b2633} list={L.lampPosts} />
        <Many geometry={geo.sphere(0.28)} color={LAMP} glow list={L.lampPosts.map((l) => ({ ...l, at: [l.at[0], l.at[1] + 1.4, l.at[2]] as [number, number, number] }))} />
        <Many geometry={geo.box(0.08, 0.02, 1.9)} color={0xe8e4d8} list={L.bays} />
        {L.cars.map((l, i) => (
          <Many
            key={i}
            geometry={geo.box(1.0, 0.9, 1.8)}
            color={CAR[i]}
            list={l}
          />
        ))}
      </group>
    </>
  );
}
