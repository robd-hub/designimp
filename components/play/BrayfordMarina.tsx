import { useEffect, useMemo } from "react";
import { Part, geo, signTexture, LAMP } from "./toon";
import { BRAYFORD } from "./colliders";
import { usePlay } from "./store";
import { Many, type Inst } from "./MoreLandmarks";

// More of Brayford Pool, drawn inside Brayford (Landmarks.tsx), in the pool's own coordinates: the marina's pontoons
// and moored cruisers at the west end of the pool, the bars' names along the north quay, and strings of lights over
// their tables that glow after dark.
const W = BRAYFORD.water;

// The marina: a pontoon out from the north quay down the west end of the pool, with finger berths off its west side
// and a cruiser in each. It stops short of the Fossdyke's mouth, so boats can still come and go.
export const MARINA = { x: W.x0 + 6, z0: W.z0, z1: -4.6, fingers: [-15.8, -12.2, -8.6, -5], reach: 4.6 };
const CRUISERS = [
  { z: -14, hull: 0xffffff, stripe: 0x2b59c3 },
  { z: -10.4, hull: 0xfff8e7, stripe: 0x1f6b4a },
  { z: -6.8, hull: 0xffffff, stripe: 0xe03a3e },
];
const DECK = 0x8a5a33;

function Cruiser({ z, hull, stripe }: (typeof CRUISERS)[number]) {
  return (
    <group position={[MARINA.x - 0.65 - 1.8, 0.15, z]} rotation-y={-Math.PI / 2}>
      <Part geometry={geo.box(1.4, 0.55, 3.4)} color={hull} outline={0.05} position-y={0.28} />
      <Part geometry={geo.box(1.42, 0.14, 3.42)} color={stripe} outline={0} position-y={0.42} />
      <Part geometry={geo.box(1.1, 0.55, 1.6)} color={hull} outline={0.04} position={[0, 0.82, -0.3]} />
      <Part geometry={geo.box(1.12, 0.28, 1.2)} color={0x9fd8e8} outline={0.02} position={[0, 0.9, -0.1]} />
      <Part geometry={geo.cone(0.7, 0.9, 4)} color={hull} outline={0.04} position={[0, 0.28, 1.95]} rotation={[Math.PI / 2, Math.PI / 4, 0]} scale={[1, 0.6, 0.4]} />
    </group>
  );
}

export function Marina() {
  const M = MARINA;
  const posts = useMemo(() => {
    const out: Inst[] = [];
    for (const z of M.fingers) out.push({ at: [M.x - M.reach, 0.5, z] });
    for (let z = M.z0 + 1; z < M.z1; z += 3) out.push({ at: [M.x + 0.75, 0.5, z] });
    return out;
  }, [M]);
  return (
    <group>
      {/* the walkway out from the quay, and the fingers off it */}
      <Part geometry={geo.box(1.3, 0.22, M.z1 - M.z0)} color={DECK} outline={0.05} position={[M.x, 0.32, (M.z0 + M.z1) / 2]} />
      {M.fingers.map((z) => (
        <Part key={z} geometry={geo.box(M.reach, 0.18, 0.6)} color={DECK} outline={0.04} position={[M.x - M.reach / 2, 0.3, z]} />
      ))}
      <Many geometry={geo.cyl(0.08, 0.08, 1, 6)} color={0x2b2633} list={posts} />
      {CRUISERS.map((c) => (
        <Cruiser key={c.z} {...c} />
      ))}
    </group>
  );
}

// Made-up names: these stand for the waterfront's bars and restaurants, not any real one. One per building along
// the north quay (null for the glass office blocks), the first of them the marina office.
const NAMES = ["Marina", "The Paddling Swan", "Quayside Kitchen", "Tiller & Tap", null, "Pontoon Pizza", null, "The Moorhen", "Fossdyke Coffee"];

export function BarSigns({ front, font }: { front: { x: number; w: number; h: number }[]; font: string }) {
  const F = BRAYFORD.front;
  const signs = useMemo(() => NAMES.map((n) => (n ? signTexture(n, "#1a1320", font) : null)), [font]);
  useEffect(() => () => signs.forEach((t) => t?.dispose()), [signs]);
  return (
    <>
      {front.map((b, i) =>
        signs[i] ? (
          <group key={i} position={[b.x, 3.05, F.z1 + 0.12]}>
            <Part geometry={geo.box(Math.min(4.6, b.w - 1), 0.75, 0.12)} color={0xfff8e7} outline={0.03} />
            <mesh position-z={0.07}>
              <planeGeometry args={[Math.min(4.4, b.w - 1.2), 0.62]} />
              <meshBasicMaterial map={signs[i]!} toneMapped={false} />
            </mesh>
          </group>
        ) : null,
      )}
    </>
  );
}

// Strings of lights along the north quay over the tables, between poles at the quay's edge.
export function Festoons() {
  const night = usePlay((s) => s.night);
  const F = BRAYFORD.front;
  const { poles, bulbs } = useMemo(() => {
    const poles: Inst[] = [],
      bulbs: Inst[] = [];
    const z = F.z1 + 0.9,
      xs = [-36, -24, -12, 0, 12];
    xs.forEach((x) => poles.push({ at: [x, 1.6, z] }));
    xs.slice(1).forEach((x1, i) => {
      const x0 = xs[i];
      for (let k = 1; k < 12; k++) {
        const t = k / 12;
        bulbs.push({ at: [x0 + (x1 - x0) * t, 3.1 - Math.sin(t * Math.PI) * 0.55, z], color: [0xffd23f, 0xff7eb6, 0x6fd3ff, 0xfff8e7][k % 4] });
      }
    });
    return { poles, bulbs };
  }, [F]);
  return (
    <>
      <Many geometry={geo.cyl(0.06, 0.07, 3.2, 6)} color={0x2b2633} list={poles} />
      <Many geometry={geo.sphere(0.11, 6, 5)} color={night ? 0xffffff : LAMP} list={bulbs} glow={night} />
    </>
  );
}
