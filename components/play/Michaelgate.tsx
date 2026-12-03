import { BailgateShop, type Look } from "./Bailgate";
import { MICHAELGATE, MICHAEL_STUB, MICHAEL_FRONTS } from "./colliders";
import { groundY, Strip } from "./terrain";
import { NamePlate } from "./Wharf";
import { usePlay } from "./store";

// Michaelgate's shops and houses (laid out as MICHAELGATE and MICHAEL_FRONTS in colliders.ts), each side listed from
// the top of the lane down; the alley between each side's two runs is left out. Made-up names: these stand for the
// lane's independents, not any real one. The west side's To Let plot is a place of its own (tolet-michaelgate), below
// the last of these.
const LOOKS: Record<number, Look[]> = {
  [-1]: [
    { name: "The Castle Steps", kind: "pub", tudor: true, wall: 0xfaf3e3, front: 0x1f4d3a },
    { name: "Quill & Parchment", kind: "shop", tudor: false, wall: 0xe8c36a, front: 0x6b1f2a },
    { name: "Bramble Bakehouse", kind: "tea", tudor: false, wall: 0xf2d6c4, front: 0xd77a61 },
    { name: "Gatekeeper Antiques", kind: "shop", tudor: true, wall: 0xc9dbe8, front: 0x2b2633 },
    { name: "", kind: "house", tudor: false, wall: 0xa9553f, front: 0x2b59c3 },
    { name: "", kind: "house", tudor: false, wall: 0xf5dfa0, front: 0x1f4d3a },
  ],
  [1]: [
    { name: "Cobble & Thread", kind: "shop", tudor: false, wall: 0xa9553f, front: 0x2f8f5b },
    { name: "The Little Map Shop", kind: "shop", tudor: true, wall: 0xfaf3e3, front: 0x3fa7d6 },
    { name: "Lantern Lane Tea", kind: "tea", tudor: false, wall: 0xe8f0d8, front: 0x9fc7b3 },
    { name: "", kind: "house", tudor: true, wall: 0xe8c36a, front: 0x7a3b8f },
    { name: "", kind: "house", tudor: false, wall: 0xf2e2c4, front: 0x6b1f2a },
    { name: "", kind: "house", tudor: false, wall: 0xc9dbe8, front: 0x2b2633 },
  ],
};
const SETTS = 0xc4b597;

// Michaelgate: the cobbled lane off Steep Hill's west side, down the hill to West Parade.
export default function Michaelgate({ font }: { font: string }) {
  const night = usePlay((s) => s.night);
  const M = MICHAELGATE,
    S = MICHAEL_STUB;
  return (
    <group>
      <Strip w={2 * M.half} d={M.z1 - M.z0} color={SETTS} x={M.x} z={(M.z0 + M.z1) / 2} y={0.05} />
      <Strip w={S.x1 - S.x0 + 0.2} d={S.z1 - S.z0} color={SETTS} x={(S.x0 + S.x1) / 2} z={(S.z0 + S.z1) / 2} y={0.05} />
      {[-1, 1].flatMap((side) =>
        MICHAEL_FRONTS.filter((o) => o.side === side).map((o, i) => (
          <BailgateShop key={`${o.x},${o.z}`} at={{ x: o.x, z: o.z, w: o.len, d: o.deep, rot: (-side * Math.PI) / 2 }} look={LOOKS[side][i]} i={i} font={font} night={night} />
        )),
      )}
      <NamePlate text="Michaelgate" font={font} position={[M.x + M.half + 0.8, groundY(M.z1 - 1.2), M.z1 - 1.2]} rot={-Math.PI / 2} />
    </group>
  );
}
