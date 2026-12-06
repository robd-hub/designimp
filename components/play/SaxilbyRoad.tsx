"use client";

import { SAXILBY } from "./colliders";
import { geo } from "./toon";
import { Strip } from "./terrain";
import { Instances, NameSign, type Item } from "./SincilStreets";

// Saxilby Road: turns north off the end of Carholme Road at the west end of West Common, to the map's north-west corner.
const TARMAC = 0x6b6573;
const PAVE = 0xe8dcc2;
const LINE = 0xf2d06b;
const S = SAXILBY;
const sLen = S.z1 - S.z0;
const DASHES = Array.from({ length: Math.floor((sLen - 6) / 4) }, (_, i): Item => ({ at: [S.x, 0.06, S.z0 + 2 + i * 4], rot: Math.PI / 2 }));

export function SaxilbyRoad({ font }: { font: string }) {
  return (
    <group raycast={() => null}>
      <Strip w={S.pave * 2} d={sLen} color={PAVE} x={S.x} z={(S.z0 + S.z1) / 2} y={0.032} />
      <Strip w={S.half * 2} d={sLen - 1.3} color={TARMAC} x={S.x} z={(S.z0 + S.z1) / 2 - 0.65} y={0.042} />
      {/* the corner, where Carholme Road comes in */}
      <Strip w={1.6} d={5.96} color={TARMAC} x={S.x + S.half + 0.7} z={S.z1 - 4.3} y={0.043} />
      <Instances geometry={geo.box(1.6, 0.02, 0.16)} color={LINE} list={DASHES} />
      <NameSign text="Saxilby Road" font={font} x={S.x + S.pave + 0.4} z={S.z1 - 12} rot={Math.PI / 2} />
    </group>
  );
}
