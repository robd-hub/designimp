"use client";

import { useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, toon, WINDOW } from "./toon";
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
const STONE = 0xd8cdb4;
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
      doors: Item[] = [];
    const caps: Inst[] = [],
      vents: Inst[] = [],
      cars: Inst[][] = CAR.map(() => []);
    // the tall block: four bays, a big upper window over a lower pane of smaller panes, the entrance in the second
    const nT = Math.floor(TALL_W / TALL_BAY);
    for (let i = 0; i < nT; i++) {
      const x =
        tx -
        TALL_W / 2 +
        TALL_BAY / 2 +
        i * TALL_BAY +
        (TALL_W - nT * TALL_BAY) / 2;
      win.push({ at: [x, 5.2, front + 0.04], rot: 0 });
      if (i !== 1) win.push({ at: [x, 1.9, front + 0.04], rot: 0 });
      sill.push({ at: [x, 3.75, front + 0.1], rot: 0 });
      pier.push({ at: [x + TALL_BAY / 2, p.h / 2, front + 0.12], rot: 0 });
      if (i === 1) doors.push({ at: [x, 1.2, front + 0.06], rot: 0 });
    }
    // the low wing: a long run of tall arched windows between piers
    const nL = Math.floor((lowW - 1) / LOW_BAY);
    for (let i = 0; i < nL; i++) {
      const x =
        lx -
        lowW / 2 +
        0.5 +
        LOW_BAY / 2 +
        i * LOW_BAY +
        (lowW - 1 - nL * LOW_BAY) / 2;
      arch.push({ at: [x, 2.1, front + 0.04], rot: 0 });
      caps.push({ at: [x, 3.55, front + 0.04], rot: [Math.PI / 2, 0, 0] });
      lowPier.push({ at: [x + LOW_BAY / 2, lowH / 2, front + 0.1], rot: 0 });
      if (i % 4 === 1)
        vents.push({ at: [x, lowH + 1.15, 0], scale: [1, 1, 1] });
    }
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
    return { win, sill, pier, arch, lowPier, doors, caps, vents, cars };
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
        <Many
          geometry={geo.box(0.5, 0.9, 0.5)}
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
