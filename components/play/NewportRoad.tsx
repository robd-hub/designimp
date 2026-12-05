"use client";

import { geo, LAMP } from "./toon";
import { NEWPORT_ROAD, NEWPORT_TERRACES } from "./colliders";
import { BackGardens, Instances, NameSign, TerraceHouses, type Item } from "./SincilStreets";
import { Strip, groundY } from "./terrain";

// Newport, the road north of the arch (laid out as NEWPORT_ROAD and NEWPORT_TERRACES in colliders.ts): older rendered and
// brick terraces either side behind a grass verge with young street trees, each with a walled back garden, out towards
// the cricket ground. Town.tsx lays the bare strip north of Bailgate; here it gets tarmac, kerbs and a centre line. Generic, with no cards.
const OLD_TOWN = [0xe6d3b0, 0xf2ead8, 0xc98f6e, 0xd8c3a0, 0xb5553a];
const POLE = 0x2b2633;
const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const LEN = NEWPORT_ROAD.z1 - NEWPORT_ROAD.z0;
const MID = (NEWPORT_ROAD.z0 + NEWPORT_ROAD.z1) / 2;
const DASHES = Array.from({ length: Math.floor(LEN / 4) }, (_, i) => NEWPORT_ROAD.z0 + 2 + i * 4);
const LAMPS: [number, number][] = Array.from({ length: 4 }, (_, i): [number, number] => [(i % 2 ? 1 : -1) * (NEWPORT_ROAD.x1 + 0.25), -168 - i * 7.5]);
const POLES = LAMPS.map(([x, z]): Item => ({ at: [x, groundY(z) + 1.6, z], rot: 0 }));
const BULBS = LAMPS.map(([x, z]): Item => ({ at: [x, groundY(z) + 3.3, z], rot: 0 }));

export default function NewportRoad({ font }: { font: string }) {
  return (
    <group raycast={() => null}>
      <Strip w={NEWPORT_ROAD.x1 * 2} d={LEN} color={PAVE} z={MID} y={0.037} />
      <Strip w={NEWPORT_ROAD.x1 * 2 - 1.6} d={LEN} color={ROAD} z={MID} y={0.047} />
      {DASHES.map((z) => (
        <Strip key={z} w={0.25} d={1.8} color={0xffd23f} z={z} y={0.052} />
      ))}
      <TerraceHouses list={NEWPORT_TERRACES} walls={OLD_TOWN} chimney={0x9c8f7a} />
      <BackGardens list={NEWPORT_TERRACES} all />
      <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
      <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />
      <NameSign text="Newport" font={font} x={NEWPORT_ROAD.x1 + 0.6} z={NEWPORT_ROAD.z1 - 0.8} rot={0} />
    </group>
  );
}
