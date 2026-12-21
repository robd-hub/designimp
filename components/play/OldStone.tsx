import { useEffect, useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, signTexture, STONE, STONE_DARK, WINDOW } from "./toon";
import { placeEvents } from "./store";

const BRONZE = 0x4a4a3e;
const DOOR = 0x4a3326;

// Pottergate Arch: the narrow stone gateway through the cathedral close wall, with a pointed-looking round arch, a
// stone parapet over it and a few weathered blocks. The passage runs along local z, so with rot PI/2 it runs east to
// west along the road out of the close. Its piers are solid (EXTRA_BOXES in colliders.ts); the opening is walkable.
export const POTTERGATE = { open: 1.0, spring: 1.9 };
export function PottergateArch({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture(p.name, "#5b5262", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.arches(p.w, p.h, p.d, [[0, POTTERGATE.open * 2, POTTERGATE.spring]])} color={p.wall} outline={0.08} />
      {[-1, 1].map((sz) => (
        <Part key={sz} geometry={geo.smile(POTTERGATE.open + 0.25, 0.25)} color={STONE} outline={0.03} position={[0, POTTERGATE.spring, sz * (p.d / 2 + 0.03)]} rotation-z={Math.PI} scale={[1, 1, 0.25]} />
      ))}
      <Part geometry={geo.box(p.w + 0.2, 0.25, p.d + 0.2)} color={STONE_DARK} outline={0.04} position-y={p.h + 0.12} />
      {[-1.2, 0, 1.2].map((x) => (
        <Part key={x} geometry={geo.box(0.7, 0.45, p.d - 0.3)} color={p.wall} outline={0.04} position={[x, p.h + 0.5, 0]} />
      ))}
      <mesh position={[0, p.h - 0.45, p.d / 2 + 0.05]}>
        <planeGeometry args={[2.6, 0.55]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}

// The Tennyson statue on the cathedral's south lawn: a stone pedestal and the bronze poet in a cloak and wide hat,
// looking down at the flower in his hand, with his wolfhound at his feet. Stylised, and a good deal smaller than life
// in the way of everything here.
export function TennysonStatue({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture("Tennyson", "#4a4a3e", font), [font]);
  useEffect(() => () => sign.dispose(), [sign]);
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(1.7, 0.25, 1.7)} color={STONE_DARK} outline={0.04} position-y={0.12} />
      <Part geometry={geo.box(1.3, 1.1, 1.3)} color={STONE} outline={0.06} position-y={0.8} />
      <Part geometry={geo.box(1.5, 0.2, 1.5)} color={STONE_DARK} outline={0.04} position-y={1.45} />
      {/* the poet: a long cloak, a head and a wide-brimmed hat */}
      <Part geometry={geo.cyl(0.28, 0.5, 1.6, 8)} color={BRONZE} outline={0.05} position-y={2.35} />
      <Part geometry={geo.sphere(0.24)} color={BRONZE} outline={0.04} position={[0, 3.3, 0.04]} />
      <Part geometry={geo.cyl(0.46, 0.46, 0.05, 14)} color={BRONZE} outline={0.03} position-y={3.5} />
      <Part geometry={geo.cyl(0.22, 0.26, 0.25, 10)} color={BRONZE} outline={0.03} position-y={3.65} />
      {/* his arm held out in front, and the wolfhound at his side */}
      <Part geometry={geo.box(0.16, 0.16, 0.6)} color={BRONZE} outline={0.03} position={[0.2, 2.85, 0.45]} />
      <Part geometry={geo.box(0.3, 0.3, 0.95)} color={BRONZE} outline={0.03} position={[-0.95, 0.46, 0.3]} />
      <Part geometry={geo.sphere(0.2)} color={BRONZE} outline={0.03} position={[-0.95, 0.62, 0.9]} />
      <Part geometry={geo.box(0.16, 0.5, 0.16)} color={BRONZE} outline={0.03} position={[-0.95, 0.25, 0.6]} />
      <mesh position={[0, 0.85, 0.67]}>
        <planeGeometry args={[1, 0.25]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}

// Greyfriars, the old Franciscan friary building by the library: a long stone hall with a steep roof, a row of tall
// lancet windows down each side, buttresses between them and a door in the gable end. Stylised.
export function Greyfriars({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture(p.name, "#4d4257", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const r = p.d / 1.5;
  const n = 5,
    step = (p.w - 1.4) / n;
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(p.w + 0.3, 0.3, p.d + 0.3)} color={STONE_DARK} outline={0.04} position-y={0.15} />
      <Part geometry={geo.box(p.w, p.h, p.d)} color={p.wall} outline={0.07} position-y={p.h / 2} />
      <group position-y={p.h + (p.d / 1.5) * 0.275} rotation-y={Math.PI / 2}>
        <Part geometry={geo.cyl(r, r, p.w + 0.3, 3)} color={p.roof} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.6]} />
      </group>
      {/* tall pointed windows and buttresses along both long sides */}
      {[1, -1].map((sz) => (
        <group key={sz} rotation-y={sz > 0 ? 0 : Math.PI}>
          {Array.from({ length: n }, (_, i) => {
            const x = -p.w / 2 + 0.7 + step * (i + 0.5);
            return (
              <group key={i} position={[x, 0, p.d / 2 + 0.03]}>
                <Part geometry={geo.box(0.5, 1.7, 0.1)} color={WINDOW} outline={0.03} position-y={2.0} />
                <Part geometry={geo.cone(0.3, 0.6, 4)} color={WINDOW} outline={0.03} position-y={3.15} rotation-y={Math.PI / 4} scale={[1, 1, 0.2]} />
              </group>
            );
          })}
          {Array.from({ length: n + 1 }, (_, i) => (
            <Part key={i} geometry={geo.box(0.35, p.h - 0.4, 0.4)} color={STONE_DARK} outline={0.03} position={[-p.w / 2 + 0.7 + step * i, (p.h - 0.4) / 2, p.d / 2 + 0.1]} />
          ))}
        </group>
      ))}
      {/* the door in the west gable end, under a pointed window, and the name over it */}
      <group rotation-y={-Math.PI / 2} position={[-p.w / 2, 0, 0]}>
        <Part geometry={geo.box(1.1, 2, 0.14)} color={DOOR} outline={0.04} position={[0, 1, 0.05]} />
        <Part geometry={geo.box(0.6, 1.2, 0.1)} color={WINDOW} outline={0.03} position={[0, 3.5, 0.03]} />
        <mesh position={[0, 2.5, 0.1]}>
          <planeGeometry args={[2.2, 0.5]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
