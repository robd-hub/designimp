import { useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, STONE, STONE_DARK } from "./toon";
import { placeEvents } from "./store";
import { TEMPLE_GARDENS } from "./colliders";
import { groundTilt, Strip } from "./terrain";
import { lift, Many, type Inst } from "./MoreLandmarks";

type V3 = [number, number, number];

// Temple Gardens: lawn terraces climbing the hill behind the Usher Gallery, held up by low stone walls, with steps up
// the middle to the little classical temple at the top, flower beds either side and benches by the temple. The layout,
// and what's solid, is TEMPLE_GARDENS in colliders.ts. Drawn from the temple (the place), in world axes; heights
// follow the slope, which runs north-south.
const G = TEMPLE_GARDENS;
const LAWN = 0x86cf6e;
const FLOWERS = [0xff7eb6, 0xffd23f, 0xe03a3e, 0xb36bff, 0xfff8e7];

export function TempleGardens({ p }: { p: Place; font: string; reduce: boolean }) {
  const y = lift(p);
  // the gardens' own coordinates, from the temple
  const X = (x: number) => x - p.x,
    Z = (z: number) => z - p.z;
  const { steps, blooms } = useMemo(() => {
    const steps: Inst[] = [];
    for (let z = G.z1 - 0.3; z > p.z + p.d / 2 + 0.2; z -= 0.55) steps.push({ at: [X(G.cx), y(Z(z)) + 0.04, Z(z)], rot: [groundTilt(z), 0, 0] });
    // one batch per colour of flower
    const blooms: Inst[][] = FLOWERS.map(() => []);
    G.beds.forEach((b, i) => {
      for (let x = b.x0 + 0.35; x < b.x1; x += 0.55)
        for (const z of [b.z0 + 0.3, b.z1 - 0.3]) blooms[(Math.round(x * 2) + i) % FLOWERS.length].push({ at: [X(x), y(Z(z)) + 0.42, Z(z)] });
    });
    return { steps, blooms };
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const cx = X(G.cx);
  return (
    <group position={[p.x, 0, p.z]}>
      {/* the lawns, and the steps up the middle */}
      <Strip w={G.x1 - G.x0} d={G.z1 - G.z0} color={LAWN} x={X((G.x0 + G.x1) / 2)} z={Z((G.z0 + G.z1) / 2)} y={0.03} wz={p.z} />
      <Strip w={G.steps * 2} d={G.z1 - p.z - p.d / 2} color={0xd9ccb2} x={cx} z={Z((G.z1 + p.z + p.d / 2) / 2)} y={0.05} wz={p.z} />
      <Many geometry={geo.box(G.steps * 2, 0.08, 0.12)} color={STONE_DARK} list={steps} />
      {/* the terrace walls, either side of the steps, stepping down with the hill */}
      {G.walls.flatMap((z) =>
        [
          [G.x0 + G.wallEnds, G.cx - G.steps],
          [G.cx + G.steps, G.x1 - G.wallEnds],
        ].map(([a, b]) => (
          <group key={`${z},${a}`} position={[X((a + b) / 2), y(Z(z)), Z(z)]}>
            <Part geometry={geo.box(b - a, 0.9, 0.5)} color={STONE} outline={0.04} position-y={0.2} />
            <Part geometry={geo.box(b - a + 0.1, 0.12, 0.62)} color={STONE_DARK} outline={0.02} position-y={0.7} />
          </group>
        )),
      )}
      {/* flower beds */}
      {G.beds.map((b) => (
        <Part key={`${b.x0},${b.z0}`} geometry={geo.box(b.x1 - b.x0, 0.3, b.z1 - b.z0)} color={0x6b4a2e} outline={0.03} position={[X((b.x0 + b.x1) / 2), y(Z((b.z0 + b.z1) / 2)) + 0.15, Z((b.z0 + b.z1) / 2)]} />
      ))}
      {blooms.map((list, i) => (
        <Many key={i} geometry={geo.sphere(0.2, 8, 6)} color={FLOWERS[i]} list={list} />
      ))}
      {/* benches either side of the temple, looking back down the gardens */}
      {G.benches.map((b) => (
        <group key={b.x} position={[X(b.x), y(Z(b.z)), Z(b.z)]}>
          <Part geometry={geo.box(1.8, 0.1, 0.45)} color={0x8a5a32} outline={0.02} position-y={0.45} />
          <Part geometry={geo.box(1.8, 0.4, 0.08)} color={0x8a5a32} outline={0.02} position={[0, 0.75, -0.22]} />
        </group>
      ))}
      {/* trees in the corners */}
      {G.trees.map(([x, z, s]) => (
        <group key={x} position={[X(x), y(Z(z)), Z(z)]} scale={s}>
          <Part geometry={geo.cyl(0.18, 0.24, 1.6, 6)} color={0x6b4a2e} outline={0.03} position-y={0.8} />
          <Part geometry={geo.sphere(1.3, 10, 8)} color={0x3f8f3a} outline={0.04} position-y={2.4} />
        </group>
      ))}
      <Temple p={p} />
    </group>
  );
}

// The little temple: four columns along the front and two down each side on a stepped base, under a pediment facing
// down the gardens, with a back wall.
function Temple({ p }: { p: Place }) {
  const y = lift(p)(0);
  const w = p.w,
    d = p.d,
    col = 2.4;
  const cols: V3[] = [];
  for (let i = 0; i < 4; i++) cols.push([-w / 2 + 0.55 + (i * (w - 1.1)) / 3, 0, d / 2 - 0.5]);
  cols.push([-w / 2 + 0.55, 0, 0], [w / 2 - 0.55, 0, 0]);
  return (
    <group position-y={y} {...placeEvents(p)}>
      <Part geometry={geo.box(w + 0.6, 0.25, d + 0.6)} color={STONE_DARK} outline={0.04} position-y={0.12} />
      <Part geometry={geo.box(w + 0.2, 0.25, d + 0.2)} color={STONE} outline={0.04} position-y={0.37} />
      {cols.map((c) => (
        <Part key={`${c[0]},${c[2]}`} geometry={geo.cyl(0.18, 0.2, col, 10)} color={0xf2ead8} outline={0.03} position={[c[0], 0.5 + col / 2, c[2]]} />
      ))}
      <Part geometry={geo.box(w - 0.4, col, 0.25)} color={STONE} outline={0.04} position={[0, 0.5 + col / 2, -d / 2 + 0.3]} />
      <Part geometry={geo.box(w + 0.1, 0.4, d + 0.1)} color={0xf2ead8} outline={0.04} position-y={0.5 + col + 0.2} />
      {/* the pediment */}
      <Part geometry={geo.cyl(w / 2 + 0.1, w / 2 + 0.1, d + 0.1, 3)} color={0xf2ead8} outline={0.05} position-y={0.5 + col + 0.4 + 0.27} rotation-x={-Math.PI / 2} scale={[1, 1, 0.22]} />
    </group>
  );
}
