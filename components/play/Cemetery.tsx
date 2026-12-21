import { useEffect, useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, signTexture, STONE, STONE_DARK, WINDOW } from "./toon";
import { placeEvents } from "./store";
import { Many, type Inst } from "./MoreLandmarks";
import { seeded } from "./colliders";

const GRAVEL = 0xd9cfb6;
const SLATE = 0x5a6068;

// Lincoln's Old Cemetery on Canwick Road (the place `lincoln-cemetery`): a walled burial ground with its gate on the
// road, two small Gothic chapels either side of the way in, gravel paths and rows of headstones, a few yews. Walkable
// inside: the walls and the chapels are solid (EXTRA_BOXES in colliders.ts), the headstones are not.
// With rot PI/2 the gate is on the east side, so local +z is east and local x runs north to south.
export function Cemetery({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture("Old Cemetery", "#4d4257", font), [font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const hw = p.w / 2,
    hd = p.d / 2;
  const stones = useMemo(() => {
    const r = seeded(31);
    const out: Inst[] = [],
      tall: Inst[] = [];
    // rows of stones facing the path, leaving the cross paths clear
    for (let z = -hd + 1.6; z < hd - 5.6; z += 1.5)
      for (let x = -hw + 1.2; x < hw - 0.8; x += 1.3) {
        if (Math.abs(x) < 0.9) continue;
        if (r() < 0.12) continue;
        const h = 0.55 + r() * 0.4;
        (r() < 0.2 ? tall : out).push({ at: [x + (r() - 0.5) * 0.25, h / 2, z + (r() - 0.5) * 0.2], rot: [0, (r() - 0.5) * 0.25, 0], scale: [1, h / 0.7, 1] });
      }
    return { out, tall };
  }, [hw, hd]);
  const yews = useMemo(() => [[-hw + 1.1, -hd + 1.1], [hw - 1.1, -hd + 1.1], [-hw + 1.1, 0.8], [hw - 1.1, 0.8]], [hw, hd]);
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      {/* the low stone wall round three sides, and the east (gate) side in two lengths with gate piers */}
      <Part geometry={geo.box(p.w, 1.3, 0.5)} color={STONE} outline={0.05} position={[0, 0.65, -hd + 0.25]} />
      <Part geometry={geo.box(0.5, 1.3, p.d)} color={STONE} outline={0.05} position={[-hw + 0.25, 0.65, 0]} />
      <Part geometry={geo.box(0.5, 1.3, p.d)} color={STONE} outline={0.05} position={[hw - 0.25, 0.65, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.box(p.w / 2 - 1.5, 1.3, 0.5)} color={STONE} outline={0.05} position={[s * (1.5 + (p.w / 2 - 1.5) / 2), 0.65, hd - 0.25]} />
          <Part geometry={geo.box(0.7, 2.1, 0.7)} color={STONE_DARK} outline={0.05} position={[s * 1.6, 1.05, hd - 0.25]} />
          <Part geometry={geo.box(0.9, 0.2, 0.9)} color={STONE} outline={0.03} position={[s * 1.6, 2.2, hd - 0.25]} />
        </group>
      ))}
      {/* gravel: the way in, and a cross path through the middle */}
      <Part geometry={geo.box(2.2, 0.06, p.d - 0.6)} color={GRAVEL} outline={0} shadow={false} position={[0, 0.04, 0]} rotation-y={0} />
      <Part geometry={geo.box(p.w - 0.6, 0.06, 1.6)} color={GRAVEL} outline={0} shadow={false} position={[0, 0.04, -1.2]} />
      {/* the two chapels either side of the way in, each with a steep roof, a pointed window and a little spire */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.2, 0, hd - 4]}>
          <Part geometry={geo.box(3.4, 2.4, 3.4)} color={STONE} outline={0.07} position-y={1.2} />
          <group position-y={2.4 + 0.9} rotation-y={Math.PI / 2}>
            <Part geometry={geo.cyl(2.1, 2.1, 3.7, 3)} color={SLATE} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
          </group>
          <Part geometry={geo.box(0.7, 1.2, 0.1)} color={WINDOW} outline={0.03} position={[0, 1.5, 1.72]} />
          <Part geometry={geo.cone(0.38, 0.6, 4)} color={WINDOW} outline={0.03} position={[0, 2.35, 1.72]} rotation-y={Math.PI / 4} scale={[1, 1, 0.2]} />
          <Part geometry={geo.cone(0.55, 1.6, 4)} color={SLATE} outline={0.05} position={[s * 0.9, 4.3, 0]} rotation-y={Math.PI / 4} />
        </group>
      ))}
      {/* headstones and the odd taller monument, not solid */}
      <Many geometry={geo.box(0.5, 0.7, 0.14)} color={0xb9b3a8} list={stones.out} />
      <Many geometry={geo.box(0.5, 0.7, 0.14)} color={0x8d8a84} list={stones.tall} />
      {yews.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Part geometry={geo.cyl(0.18, 0.22, 0.8, 6)} color={0x4a3326} outline={0.03} position-y={0.4} />
          <Part geometry={geo.cone(0.8, 2.6, 8)} color={0x2f6b3c} outline={0.05} position-y={1.9} />
        </group>
      ))}
      <Part geometry={geo.box(3.4, 0.5, 0.4)} color={STONE_DARK} outline={0.04} position={[0, 2.35, hd - 0.25]} />
      <mesh position={[0, 2.35, hd - 0.25 + 0.22]}>
        <planeGeometry args={[2.4, 0.42]} />
        <meshBasicMaterial map={sign} toneMapped={false} transparent />
      </mesh>
    </group>
  );
}
