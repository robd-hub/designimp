"use client";

import { BailgateShop, type Look } from "./Bailgate";
import { CARLINE, DRURY, DRURY_FRONTS, SPRING, SPRING_FRONTS, WEST_END_TERRACES } from "./colliders";
import { Instances, NameSign, TerraceHouses, type Item } from "./SincilStreets";
import { geo, LAMP } from "./toon";
import { groundY, Strip } from "./terrain";
import { NamePlate } from "./Wharf";
import { usePlay } from "./store";

// The West End, below The Lawn and west of the castle (laid out as DRURY, DRURY_FRONTS, CARLINE and WEST_END_TERRACES
// in colliders.ts): Drury Lane down the hill from the castle's south-west corner to West Parade, and Carline Road west
// off it between its terraces. Made-up names on the lane: they stand for the area's corner shops and locals, not any
// real one. The To Let plot on the corner of Carline Road is a place of its own (tolet-carline-road).
const LOOKS: Record<number, Look[]> = {
  // the west side, from the top of the lane down: three above Carline Road, the last of them the corner shop, four below
  [-1]: [
    { name: "", kind: "house", tudor: true, wall: 0xfaf3e3, front: 0x1f4d3a },
    { name: "", kind: "house", tudor: false, wall: 0xcdb994, front: 0x6b1f2a },
    { name: "Hilltop Stores", kind: "shop", tudor: false, wall: 0xa9553f, front: 0x2f8f5b },
    { name: "The Tipsy Gargoyle", kind: "pub", tudor: true, wall: 0xf2ead8, front: 0x2b2633 },
    { name: "", kind: "house", tudor: false, wall: 0xe6d3b0, front: 0x2b59c3 },
    { name: "", kind: "house", tudor: false, wall: 0xb5553a, front: 0x1f4d3a },
    { name: "", kind: "house", tudor: false, wall: 0xf5dfa0, front: 0x7a3b8f },
  ],
  [1]: [
    { name: "", kind: "house", tudor: false, wall: 0xe6d3b0, front: 0x2b2633 },
    { name: "Kettle & Cobble", kind: "tea", tudor: true, wall: 0xfaf3e3, front: 0x9fc7b3 },
    { name: "", kind: "house", tudor: false, wall: 0xc9dbe8, front: 0x6b1f2a },
    { name: "", kind: "house", tudor: false, wall: 0xa9553f, front: 0x2b59c3 },
    { name: "", kind: "house", tudor: true, wall: 0xf2e2c4, front: 0x1f4d3a },
    { name: "", kind: "house", tudor: false, wall: 0xcdb994, front: 0x7a3b8f },
    { name: "", kind: "house", tudor: false, wall: 0xe8c36a, front: 0x2b2633 },
  ],
};
// Spring Hill's made-up names, from the Carline Road end down: a corner pub, a bakery and a few houses
const SPRING_LOOKS: Record<number, Look[]> = {
  [-1]: [
    { name: "The Wishing Well", kind: "pub", tudor: true, wall: 0xf2ead8, front: 0x1f4d3a },
    { name: "", kind: "house", tudor: false, wall: 0xe6d3b0, front: 0x6b1f2a },
    { name: "", kind: "house", tudor: false, wall: 0xb5553a, front: 0x2b59c3 },
  ],
  [1]: [
    { name: "", kind: "house", tudor: true, wall: 0xfaf3e3, front: 0x7a3b8f },
    { name: "Crumb & Crust", kind: "shop", tudor: false, wall: 0xf5dfa0, front: 0xa9553f },
    { name: "", kind: "house", tudor: false, wall: 0xc9dbe8, front: 0x2b2633 },
  ],
};
const SETTS = 0xc4b597;
const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const POLE = 0x2b2633;
const WALLS = [0xb5553a, 0xa9553f, 0xc0644a, 0xe6d3b0, 0x9c4a35];

const C = CARLINE,
  D = DRURY;
const cLen = C.x1 - C.x0;
// lamps along Carline Road, alternating sides
const LAMPS: [number, number][] = Array.from({ length: Math.floor(cLen / 12) }, (_, i): [number, number] => [C.x0 + 6 + i * 12, C.z + (i % 2 ? 1 : -1) * (C.half + 0.1)]);
const POLES = LAMPS.map(([x, z]): Item => ({ at: [x, groundY(z) + 1.6, z], rot: 0 }));
const BULBS = LAMPS.map(([x, z]): Item => ({ at: [x, groundY(z) + 3.3, z], rot: 0 }));

export default function WestEnd({ font }: { font: string }) {
  const night = usePlay((s) => s.night);
  return (
    <group>
      <group raycast={() => null}>
        <Strip w={cLen} d={C.half * 2 + 0.8} color={PAVE} x={(C.x0 + C.x1) / 2} z={C.z} y={0.033} />
        <Strip w={cLen} d={C.half * 2 - 0.6} color={ROAD} x={(C.x0 + C.x1) / 2} z={C.z} y={0.043} />
        <TerraceHouses list={WEST_END_TERRACES} walls={WALLS} />
        <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
        <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />
        <NameSign text="Carline Road" font={font} x={C.x1 - 7} z={C.z - C.half - 0.4} rot={0} />
      </group>
      <Strip w={2 * D.half} d={D.z1 - D.z0} color={SETTS} x={D.x} z={(D.z0 + D.z1) / 2} y={0.05} />
      {[-1, 1].flatMap((side) =>
        DRURY_FRONTS.filter((o) => o.side === side).map((o, i) => (
          <BailgateShop key={`${o.x},${o.z}`} at={{ x: o.x, z: o.z, w: o.len, d: o.deep, rot: (-side * Math.PI) / 2 }} look={LOOKS[side][i]} i={i} font={font} night={night} />
        )),
      )}
      <Strip w={2 * SPRING.half} d={SPRING.z1 - SPRING.z0} color={SETTS} x={SPRING.x} z={(SPRING.z0 + SPRING.z1) / 2} y={0.05} />
      {[-1, 1].flatMap((side) =>
        SPRING_FRONTS.filter((o) => o.side === side).map((o, i) => (
          <BailgateShop key={`${o.x},${o.z}`} at={{ x: o.x, z: o.z, w: o.len, d: o.deep, rot: (-side * Math.PI) / 2 }} look={SPRING_LOOKS[side][i]} i={i} font={font} night={night} />
        )),
      )}
      <NamePlate text="Spring Hill" font={font} position={[SPRING.x + SPRING.half + 0.8, groundY(SPRING.z1 - 1.2), SPRING.z1 - 1.2]} rot={-Math.PI / 2} />
      <NamePlate text="Drury Lane" font={font} position={[D.x + D.half + 0.8, groundY(D.z1 - 1.2), D.z1 - 1.2]} rot={-Math.PI / 2} />
    </group>
  );
}
