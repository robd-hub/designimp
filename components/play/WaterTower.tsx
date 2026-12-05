import { useEffect, useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, signTexture, STONE, STONE_DARK, WINDOW } from "./toon";
import { placeEvents } from "./store";

const DOOR = 0x3a2f3f;

// The Westgate Water Tower, on Westgate's north side across from the castle: a tall square shaft with heavier corners,
// tall narrow windows up each face, and the tank on top, wider than the shaft and finished with a battlemented parapet,
// so it reads as a keep standing over the castle walls. Stylised: the real tower is taller and plainer in detail.
const SHAFT = 11,
  TANK = 3.4;
export function WaterTower({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture(p.name, "#5b5262", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const hw = p.w / 2,
    sw = hw - 0.6; // the shaft's half width, inside the plinth and the tank
  const tankY = 0.6 + SHAFT + 0.5;
  const top = tankY + TANK;
  const merlons = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number }[] = [];
    const n = 5,
      step = p.w / n;
    for (let i = 0; i < n; i++) {
      const u = -hw + step * (i + 0.5);
      out.push({ x: u, z: -hw + 0.2, w: step * 0.55, d: 0.4 }, { x: u, z: hw - 0.2, w: step * 0.55, d: 0.4 }, { x: -hw + 0.2, z: u, w: 0.4, d: step * 0.55 }, { x: hw - 0.2, z: u, w: 0.4, d: step * 0.55 });
    }
    return out;
  }, [p.w, hw]);
  const faces = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      {/* plinth and shaft, with heavier corners */}
      <Part geometry={geo.box(p.w - 0.4, 0.6, p.d - 0.4)} color={STONE_DARK} outline={0.05} position-y={0.3} />
      <Part geometry={geo.box(sw * 2, SHAFT, sw * 2)} color={STONE} outline={0.06} position-y={0.6 + SHAFT / 2} />
      {[
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ].map(([sx, sz]) => (
        <Part key={`${sx},${sz}`} geometry={geo.box(0.8, SHAFT, 0.8)} color={STONE_DARK} outline={0.04} position={[sx * (sw - 0.25), 0.6 + SHAFT / 2, sz * (sw - 0.25)]} />
      ))}
      {/* tall narrow windows up the middle of each face, and the door on the street side */}
      {faces.map((r) => (
        <group key={r} rotation-y={r}>
          <Part geometry={geo.box(0.6, 3.2, 0.1)} color={WINDOW} outline={0.03} position={[0, 7.4, sw + 0.02]} />
          <Part geometry={geo.box(0.9, 0.25, 0.25)} color={STONE_DARK} outline={0.02} position={[0, 9.1, sw + 0.08]} />
        </group>
      ))}
      <Part geometry={geo.box(1.3, 2.2, 0.12)} color={DOOR} outline={0.03} position={[0, 1.7, sw + 0.03]} />
      <Part geometry={geo.box(1.8, 0.3, 0.3)} color={STONE_DARK} outline={0.02} position={[0, 2.95, sw + 0.1]} />
      {/* corbelled out to the tank, then the battlemented parapet */}
      <Part geometry={geo.box(sw * 2 + 0.5, 0.5, sw * 2 + 0.5)} color={STONE_DARK} outline={0.04} position-y={tankY - 0.25} />
      <Part geometry={geo.box(p.w, TANK, p.d)} color={STONE} outline={0.06} position-y={tankY + TANK / 2} />
      <Part geometry={geo.box(p.w + 0.1, 0.25, p.d + 0.1)} color={STONE_DARK} outline={0.03} position-y={top - 0.1} />
      {merlons.map((m, i) => (
        <Part key={i} geometry={geo.box(m.w, 0.6, m.d)} color={STONE} outline={0.03} position={[m.x, top + 0.3, m.z]} />
      ))}
      {/* the name, over the door */}
      <mesh position={[0, 3.55, sw + 0.03]}>
        <planeGeometry args={[2.4, 0.6]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}
