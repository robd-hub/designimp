import { useEffect, useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, signTexture, toon } from "./toon";
import { placeEvents } from "./store";

const STONE = [0xd2c7ab, 0xc4b898, 0xdacfb4];
const TILE = 0xa9553f;

// The Roman East Gate's remains, on Eastgate north of the cathedral: the footings of the gate's two round towers either
// side of the road through, a broken run of the city wall behind them, and a few cobbles of the Roman road, behind a
// low railing. Laid out low and open, as it sits in the street in real life (the real towers are below street level, by
// the Lincoln Hotel; the main road through here is Eastgate). Local z is the depth, the street side at +z.
export function EastGate({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture(p.name, "#5b5262", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const hw = p.w / 2,
    hd = p.d / 2,
    tx = 3.3;
  const tops = [0.9, 0.6, 0.8, 0.5, 0.75, 0.95, 0.55, 0.85];
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      {/* the paved, fenced area */}
      <mesh geometry={geo.box(p.w, 0.08, p.d)} material={toon(0x8d8576)} position-y={0.04} receiveShadow />
      {/* the Roman road through the gate, a darker run of cobbles with a worn middle */}
      <mesh geometry={geo.box(2 * tx - 3.6, 0.1, p.d - 0.4)} material={toon(0x6f6759)} position-y={0.05} receiveShadow />
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} geometry={geo.box(0.12, 0.12, p.d - 0.8)} material={toon(0x857b69)} position={[x, 0.06, 0]} />
      ))}
      {/* the two tower footings: a ring of coursed stone round a grassed middle */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * tx, 0, -0.4]}>
          <Part geometry={geo.cyl(1.7, 1.8, 1.1, 18)} color={STONE[s > 0 ? 0 : 1]} outline={0.05} position-y={0.55} />
          <mesh geometry={geo.cyl(1.05, 1.05, 0.06, 16)} material={toon(0x7cc46a)} position-y={1.12} />
          <Part geometry={geo.cyl(1.72, 1.82, 0.12, 18)} color={TILE} outline={0.02} position-y={0.45} />
        </group>
      ))}
      {/* the city wall running back from each tower, broken off unevenly */}
      {[-1, 1].flatMap((s) =>
        tops.slice(0, 4).map((t, i) => {
          const h = 1.7 * t,
            seg = (hw - tx - 1.4) / 4;
          return <Part key={`${s}${i}`} geometry={geo.box(seg + 0.02, h, 1.1)} color={STONE[(i + (s > 0 ? 1 : 0)) % 3]} outline={0.05} position={[s * (tx + 1.5 + seg * (i + 0.5)), h / 2, -hd + 0.9]} />;
        }),
      )}
      {/* the tile course, along the wall's face */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(hw - tx - 1.4, 0.1, 1.16)} color={TILE} outline={0.02} position={[s * (tx + 1.5 + (hw - tx - 1.4) / 2), 0.6, -hd + 0.9]} />
      ))}
      {/* a few fallen blocks */}
      {[-1.4, 1.1].map((x, i) => (
        <Part key={x} geometry={geo.box(0.6, 0.35, 0.45)} color={STONE[i + 1]} outline={0.04} position={[x, 0.2, -hd + 1.4]} rotation-y={0.4 - i * 0.7} />
      ))}
      {/* the low railing along the street side, with a gap at each end of the walk */}
      {Array.from({ length: 9 }, (_, i) => -hw + 0.3 + ((p.w - 0.6) * i) / 8).map((x) => (
        <Part key={x} geometry={geo.box(0.1, 0.8, 0.1)} color={0x2e2a30} outline={0.02} position={[x, 0.4, hd - 0.15]} />
      ))}
      <Part geometry={geo.box(p.w - 0.4, 0.07, 0.07)} color={0x2e2a30} outline={0.02} position={[0, 0.78, hd - 0.15]} />
      {/* the plaque, on a post at the front */}
      <mesh position={[hw - 2.4, 1.0, hd + 0.02]}>
        <planeGeometry args={[2.4, 0.6]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}
