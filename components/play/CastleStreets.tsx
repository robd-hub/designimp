"use client";

import { geo, LAMP } from "./toon";
import { BURTON, CASTLE_TERRACES, UNION, WESTGATE, WEST_PARADE, WEST_PARADE_TERRACES } from "./colliders";
import { BackGardens, Instances, NameSign, TerraceHouses, type Item } from "./SincilStreets";
import { Strip, groundY } from "./terrain";

// The streets round the castle (laid out in colliders.ts): Westgate along its north side from Bailgate, Union Road down
// its west side past The Lawn, and Burton Road north past Ellis Mill. Old stone, rendered and brick terraces line
// them, generic like the ones down by Sincil Bank, with no cards. Uphill, so everything follows the ground. And West
// Parade, further down, west off the High Street at the foot of Steep Hill, between its rows of red-brick terraces.
const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const POLE = 0x2b2633;
const WALLS = [0xcdb994, 0xf2ead8, 0xe6d3b0, 0xb5553a, 0xd9c7a0];

const W = WESTGATE,
  U = UNION,
  B = BURTON;
const wgLen = W.x1 - W.x0,
  uLen = U.z1 - U.z0,
  bLen = W.z - W.half - B.z0;

// lamps along Westgate's south side, clear of the corners, and up Union Road's east side
const LAMPS: [number, number][] = [
  ...Array.from({ length: Math.floor((W.x1 - W.x0 - 8) / 12) + 1 }, (_, i): [number, number] => [W.x0 + 6 + i * 12, W.z + W.half - 0.3]).filter(([x]) => Math.abs(x - U.x) > 4 && x < W.x1 - 3),
  ...[-138, -124, -112].map((z): [number, number] => [U.x + U.half - 0.3, z]),
];
// and up Burton Road, alternating sides, clear of the junction
LAMPS.push(...Array.from({ length: Math.floor((W.z - W.half - 4 - B.z0) / 12) }, (_, i): [number, number] => [B.x + (i % 2 ? 1 : -1) * (B.half - 0.3), W.z - W.half - 4 - i * 12]));
const WP = WEST_PARADE;
const wpLen = WP.x1 - WP.x0;
const WP_LAMPS: [number, number][] = Array.from({ length: Math.floor(wpLen / 14) }, (_, i): [number, number] => [WP.x0 + 7 + i * 14, WP.z + (i % 2 ? 1 : -1) * (WP.half + 0.1)]).filter(([x]) => Math.abs(x + 29) > 4);
LAMPS.push(...WP_LAMPS);
// the stretch west of Brayford Way, out to the common: parked cars along the kerbs and a plane tree every so often
const OUT = WP.x0 + 6;
const OUT_END = -94 - 8;
const WP_CARS = [0, 1, 2].map((c) =>
  Array.from({ length: Math.floor((OUT_END - OUT) / 11) }, (_, i): Item => {
    const x = OUT + 3 + i * 11 + (i * 5 + c * 3) % 4;
    const south = (i + c) % 2 === 0;
    return { at: [x, groundY(WP.z) + 0.5, WP.z + (south ? 1 : -1) * (WP.half - 0.9)], rot: 0 };
  }).filter((_, i) => (i + c) % 3 !== 2),
);
const WP_CABINS = WP_CARS.flat().map((it): Item => ({ at: [it.at[0] - 0.2, it.at[1] + 0.6, it.at[2]], rot: 0 }));
const WP_TREES = Array.from({ length: Math.floor((OUT_END - OUT) / 22) }, (_, i): [number, number] => [OUT + 8 + i * 22, WP.z + (i % 2 ? 1 : -1) * (WP.half + 1.0)]);
const WP_TRUNKS = WP_TREES.map(([x, z]): Item => ({ at: [x, groundY(z) + 1.2, z], rot: 0 }));
const WP_CROWNS = WP_TREES.map(([x, z]): Item => ({ at: [x, groundY(z) + 3.4, z], rot: 0 }));
const POLES = LAMPS.map(([x, z]): Item => ({ at: [x, groundY(z) + 1.6, z], rot: 0 }));
const BULBS = LAMPS.map(([x, z]): Item => ({ at: [x, groundY(z) + 3.3, z], rot: 0 }));

export default function CastleStreets({ font }: { font: string }) {
  return (
    <group raycast={() => null}>
      {/* Westgate, east to west, then Union Road and Burton Road off it */}
      <Strip w={wgLen} d={W.half * 2 + 0.8} color={PAVE} x={(W.x0 + W.x1) / 2} z={W.z} y={0.03} />
      <Strip w={wgLen} d={W.half * 2 - 0.6} color={ROAD} x={(W.x0 + W.x1) / 2 + 0.3} z={W.z} y={0.04} />
      <Strip w={U.half * 2 + 0.6} d={uLen} color={PAVE} x={U.x} z={(U.z0 + U.z1) / 2} y={0.032} />
      <Strip w={U.half * 2 - 0.6} d={uLen - 0.3} color={ROAD} x={U.x} z={(U.z0 + U.z1) / 2 - 0.15} y={0.042} />
      <Strip w={B.half * 2 + 0.8} d={bLen} color={PAVE} x={B.x} z={(B.z0 + W.z - W.half) / 2} y={0.034} />
      <Strip w={B.half * 2 - 0.6} d={bLen} color={ROAD} x={B.x} z={(B.z0 + W.z - W.half) / 2} y={0.044} />

      <TerraceHouses list={CASTLE_TERRACES} walls={WALLS} chimney={0x9c8f7a} />
      {/* walled back gardens behind Burton Road's houses */}
      <BackGardens list={CASTLE_TERRACES.filter((t) => Math.abs(t.x - B.x) < B.half + 3.5 && t.z < W.z)} all deep />

      {/* West Parade */}
      <Strip w={wpLen} d={WP.half * 2 + 0.8} color={PAVE} x={(WP.x0 + WP.x1) / 2} z={WP.z} y={0.033} />
      <Strip w={wpLen} d={WP.half * 2 - 0.6} color={ROAD} x={(WP.x0 + WP.x1) / 2} z={WP.z} y={0.043} />
      <TerraceHouses list={WEST_PARADE_TERRACES} />
      <Instances geometry={geo.box(3.6, 0.8, 1.6)} color={0xc0392b} list={WP_CARS[0]} outline={0.04} />
      <Instances geometry={geo.box(3.6, 0.8, 1.6)} color={0x6a5fc4} list={WP_CARS[1]} outline={0.04} />
      <Instances geometry={geo.box(3.6, 0.8, 1.6)} color={0x4aa3df} list={WP_CARS[2]} outline={0.04} />
      <Instances geometry={geo.box(1.8, 0.6, 1.4)} color={0x2b2d3a} list={WP_CABINS} outline={0.03} />
      <Instances geometry={geo.cyl(0.18, 0.24, 2.4, 7)} color={0x5b4a3a} list={WP_TRUNKS} outline={0.03} />
      <Instances geometry={geo.sphere(1.7)} color={0x3f8a3a} list={WP_CROWNS} outline={0.05} />
      <NameSign text="West Parade" font={font} x={WP.x1 - 6.5} z={WP.z + WP.half + 0.5} rot={0} />

      <Instances geometry={geo.cyl(0.1, 0.12, 3.2, 8)} color={POLE} list={POLES} outline={0.04} />
      <Instances geometry={geo.sphere(0.3)} color={LAMP} list={BULBS} outline={0.05} />

      <NameSign text="Westgate" font={font} x={W.x1 - 1.2} z={W.z + W.half + 0.3} rot={Math.PI / 2} />
      <NameSign text="Union Road" font={font} x={U.x + U.half + 0.4} z={W.z + W.half + 0.6} rot={0} />
      <NameSign text="Burton Road" font={font} x={B.x + B.half + 0.4} z={W.z - W.half - 0.3} rot={0} />
    </group>
  );
}
