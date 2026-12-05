import { useEffect, useMemo } from "react";
import type { Place } from "./places";
import { ST_CATHERINES } from "./colliders";
import { NameSign } from "./SincilStreets";
import { Part, geo, signTexture, toon } from "./toon";
import { placeEvents } from "./store";

const PAVE = 0xe8dcc2;
const ROAD = 0x6b6573;
const KERB = 0xd6cfe0;
const GRASS = 0x5fbf5a;
const POLE = 0x2b2633;
const FLOWERS = [0xff7eb6, 0xffd23f, 0xffffff, 0xb36bff];

// St Catherine's roundabout, at the very bottom of the south road (laid out as ST_CATHERINES in colliders.ts): a ring
// of road round a kerbed grass island with a few flowers and a sign facing traffic coming down the High Street, the
// south road running on through it as Newark Road.
export function StCatherines({ p, font }: { p: Place; font: string }) {
  const { edge, ring, island } = ST_CATHERINES;
  const sign = useMemo(() => signTexture(p.name, "#2b2633", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const beds = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ a: (i / 10) * Math.PI * 2 + 0.3, c: FLOWERS[i % FLOWERS.length] })), []);
  return (
    <group position={[p.x, 0, p.z]}>
      <group raycast={() => null}>
        <mesh geometry={geo.cyl(edge, edge, 0.06, 48)} material={toon(PAVE)} position-y={0.045} receiveShadow />
        {/* the south road carries on through the pavement to the ring, both ways */}
        <mesh geometry={geo.box(6, 0.04, edge * 2 + 0.2)} material={toon(ROAD)} position-y={0.06} receiveShadow />
        <mesh geometry={geo.cyl(ring, ring, 0.06, 48)} material={toon(ROAD)} position-y={0.055} receiveShadow />
      </group>
      <group {...placeEvents(p)}>
        <Part geometry={geo.cyl(island, island + 0.1, 0.3, 32)} color={KERB} outline={0.04} position-y={0.15} />
        <mesh geometry={geo.cyl(island - 0.15, island - 0.15, 0.06, 32)} material={toon(GRASS)} position-y={0.31} />
        {beds.map(({ a, c }) => (
          <Part key={a} geometry={geo.sphere(0.22)} color={c} outline={0.02} shadow={false} position={[Math.sin(a) * (island - 0.7), 0.42, Math.cos(a) * (island - 0.7)]} />
        ))}
        {/* the name, facing traffic coming down the High Street */}
        {[-0.9, 0.9].map((x) => (
          <Part key={x} geometry={geo.cyl(0.06, 0.06, 1.4, 6)} color={POLE} outline={0.02} position={[x, 1, -0.6]} />
        ))}
        <mesh position={[0, 1.5, -0.66]} rotation-y={Math.PI}>
          <planeGeometry args={[2.4, 0.6]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.5, -0.6]} geometry={geo.box(2.5, 0.7, 0.08)} material={toon(0xffffff)} />
      </group>
      <NameSign text="Newark Road" font={font} x={4.9} z={edge + 2.5} rot={0} />
    </group>
  );
}
