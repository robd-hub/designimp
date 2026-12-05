"use client";

import type { Place } from "./places";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CARHOLME_GOLF, CARHOLME_GOLF_BOXES, EXTRA_BOXES, SAXILBY } from "./colliders";
import { Part, geo } from "./toon";
import { Strip } from "./terrain";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";
import { Instances, NameSign, type Item } from "./SincilStreets";
import { Car, Flag, Person, Tee } from "./CanwickGolf";

// Carholme Golf Club (the place carholme-golf), west of West Common: the course between Saxilby Road and the Fossdyke, with
// Catchwater Drain across its north end. Eight lanes run north and south between belts of trees (the trees themselves are in
// TREES in colliders.ts, so they are solid and drawn with the town's others), each a striped fairway with a tee at one end and
// a green with a flag at the other, and bunkers by the greens. The clubhouse and car park are by the end of Carholme Road,
// just past the grandstand, where Saxilby Road (SaxilbyRoad, mounted from Town.tsx) turns north. Stylised and made up from
// the satellite view, not a plan of the real course: the real fairways run north-west, parallel to the canal.
// Everything here is in the town's own coordinates.
const ROUGH = 0x5fb552;
const STRIPE_A = 0x95e07a;
const STRIPE_B = 0x7fd168;
const GREEN = 0xb4ee93;
const SAND = 0xead79d;
const WATER = 0x3aa6e8;
const BANK = 0x4f9a48;
const GRAVEL = 0xe0d2ae;
const TARMAC = 0x6b6573;
const PAVE = 0xe8dcc2;
const LINE = 0xf2d06b;
const WHITE = 0xf3eee0;

const G = CARHOLME_GOLF;
const STRIPE = 2.2;
const STRIPES: [Item[], Item[]] = [[], []];
for (const l of G.lanes) {
  const n = Math.round((l.south - l.north) / STRIPE);
  const d = (l.south - l.north) / n;
  for (let j = 0; j < n; j++) STRIPES[j % 2].push({ at: [l.x, 0.05, l.north + (j + 0.5) * d], rot: 0 });
}
const S = SAXILBY;
const sLen = S.z1 - S.z0;
const DASHES = Array.from({ length: Math.floor((sLen - 6) / 4) }, (_, i): Item => ({ at: [S.x, 0.06, S.z0 + 2 + i * 4], rot: Math.PI / 2 }));
const CARS = [0xc0392b, 0x2b59c3, 0xe8e4da, 0x2f7a4d];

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

// A golfer swinging on a tee, facing along the lane (dir -1 plays north): the club goes back, through and rests, on a loop.
function Swinger({ x, z, dir, shirt, cap, phase, reduce }: { x: number; z: number; dir: number; shirt: number; cap: number; phase: number; reduce: boolean }) {
  const club = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const set = (t: number) => {
    if (!club.current || !ball.current) return;
    const k = (t + phase) % 8;
    let swing = 0;
    if (k > 3 && k < 4.2) swing = -((k - 3) / 1.2) * 2.4;
    else if (k >= 4.2 && k < 4.5) swing = -2.4 + ((k - 4.2) / 0.3) * 4.2;
    else if (k >= 4.5 && k < 5.5) swing = 1.8 * (1 - (k - 4.5));
    club.current.rotation.z = swing;
    const u = k < 4.4 ? 0 : Math.min(1, (k - 4.4) / 2.2);
    ball.current.position.set(x, 0.16 + Math.sin(u * Math.PI) * 3, z + dir * (0.8 + u * 17));
    ball.current.visible = k < 7;
  };
  useFrame(({ clock }) => {
    if (!reduce) set(clock.elapsedTime);
  });
  return (
    <>
      <group position={[x - 0.55, 0, z]} rotation-y={dir < 0 ? Math.PI / 2 : -Math.PI / 2} scale={1.25}>
        <Person shirt={shirt} cap={cap} />
        <group ref={club} position={[0.28, 0.7, 0.2]}>
          <Part geometry={geo.box(0.04, 0.9, 0.04)} color={0xb8b8c0} outline={0.01} shadow={false} position-y={-0.4} />
        </group>
      </group>
      <mesh
        ref={(el) => {
          ball.current = el;
          set(0);
        }}
        geometry={geo.sphere(0.09, 8, 6)}
      >
        <meshBasicMaterial color={0xffffff} />
      </mesh>
    </>
  );
}

// A golfer walking up and down a fairway pulling a trolley.
function Walker({ x, z0, z1, shirt, cap, period, reduce }: { x: number; z0: number; z1: number; shirt: number; cap: number; period: number; reduce: boolean }) {
  const root = useRef<THREE.Group>(null);
  const set = (t: number) => {
    if (!root.current) return;
    const k = (t / period) * Math.PI * 2;
    root.current.position.set(x, 0, (z0 + z1) / 2 + (Math.sin(k) * (z1 - z0)) / 2);
    root.current.rotation.y = Math.cos(k) > 0 ? 0 : Math.PI;
  };
  useFrame(({ clock }) => {
    if (!reduce) set(clock.elapsedTime);
  });
  return (
    <group
      ref={(el) => {
        root.current = el;
        set(0);
      }}
      scale={1.25}
    >
      <Person shirt={shirt} cap={cap} trousers={0xe8e4da} />
      {/* the trolley behind, with its bag */}
      <group position={[0.35, 0, -0.75]}>
        <Part geometry={geo.box(0.3, 0.75, 0.24)} color={0x2f2f35} outline={0.02} position={[0, 0.55, 0]} rotation-x={0.25} />
        <Part geometry={geo.box(0.05, 0.3, 0.05)} color={0xb8b8c0} outline={0.01} shadow={false} position={[0, 1.02, 0.1]} />
        {[-0.2, 0.2].map((s) => (
          <Part key={s} geometry={geo.cyl(0.14, 0.14, 0.05, 10)} color={0x222222} outline={0.01} shadow={false} position={[s, 0.14, 0]} rotation-z={Math.PI / 2} />
        ))}
      </group>
    </group>
  );
}

export function CarholmeGolf({ p, font, reduce }: { p: Place; font: string; reduce?: boolean }) {
  const gate = useSign("Carholme Golf Club", "#1f3d2a", font);
  const drainSign = useSign("Catchwater Drain", "#1f3d2a", font);
  const { course: C, club, carPark: P, drain: D, lanes } = G;
  const roof = useRoof(club.d + 0.8, 1.7, club.w + 0.8);
  const stripe = useMemo(() => geo.box(lanes[0].w, 0.05, STRIPE + 0.02), [lanes]);

  // the clubhouse and the drain are solid; the fairways, greens, bunkers and car park are open
  useEffect(() => {
    CARHOLME_GOLF_BOXES.forEach((b, i) => EXTRA_BOXES.set(`${p.id}-${i}`, b));
    return () => void CARHOLME_GOLF_BOXES.forEach((_, i) => EXTRA_BOXES.delete(`${p.id}-${i}`));
  }, [p.id]);

  const dW = D.x1 - D.x0,
    dX = (D.x0 + D.x1) / 2,
    dZ = (D.z0 + D.z1) / 2;
  return (
    <group {...placeEvents(p)}>
      {/* the rough, a shade darker than the fields round it */}
      <Part geometry={geo.box(C.x1 - C.x0, 0.04, C.z1 - C.z0)} color={ROUGH} outline={0} shadow={false} position={[(C.x0 + C.x1) / 2, 0.02, (C.z0 + C.z1) / 2]} />
      {/* the striped fairways */}
      <Instances geometry={stripe} color={STRIPE_A} list={STRIPES[0]} />
      <Instances geometry={stripe} color={STRIPE_B} list={STRIPES[1]} />
      {lanes.map((l, i) => (
        <group key={i}>
          <Part geometry={geo.cyl(1, 1, 0.05, 28)} color={GREEN} outline={0} shadow={false} position={[l.x, 0.075, l.green]} scale={[l.r, 1, l.r]} />
          <Flag x={l.x} z={l.green} reduce={reduce} />
          <Tee x={l.x} z={l.tee + (l.up ? 1.2 : -1.2)} face={l.up ? Math.PI / 2 : -Math.PI / 2} colour={i % 2 ? 0xd33a2c : 0xe0b43c} />
        </group>
      ))}
      {G.bunkers.map(([x, z, rx, rz]) => (
        <Part key={`${x},${z}`} geometry={geo.cyl(1, 1, 0.05, 18)} color={SAND} outline={0} shadow={false} position={[x, 0.09, z]} scale={[rx, 1, rz]} />
      ))}

      {/* golfers: one driving off the first tee, one off the sixth, two walking fairways, two putting on the third green */}
      <Swinger x={lanes[0].x} z={lanes[0].tee + 1.2} dir={-1} shirt={0x2f7a4d} cap={0xf3eee0} phase={0} reduce={!!reduce} />
      <Swinger x={lanes[5].x} z={lanes[5].tee - 1.2} dir={1} shirt={0x3b6fb5} cap={0xd33a2c} phase={3.4} reduce={!!reduce} />
      <Walker x={lanes[1].x + 1} z0={lanes[1].north + 6} z1={lanes[1].south - 6} shirt={0xd9b44a} cap={0x3b6fb5} period={46} reduce={!!reduce} />
      <Walker x={lanes[4].x - 1} z0={lanes[4].north + 6} z1={lanes[4].south - 6} shirt={0xc0392b} cap={0xf3eee0} period={54} reduce={!!reduce} />
      <group position={[lanes[2].x - 1.2, 0, lanes[2].green + 0.9]} rotation-y={0.5} scale={1.25}>
        <Person shirt={0x8a4fb0} cap={0xf3eee0} />
      </group>
      <group position={[lanes[2].x + 1.5, 0, lanes[2].green - 0.6]} rotation-y={-2.2} scale={1.25}>
        <Person shirt={0xe8e4da} trousers={0x2f5d3a} cap={0x2f5d3a} />
      </group>

      {/* Catchwater Drain across the north end: water between grassy banks */}
      <Part geometry={geo.box(dW, 0.05, D.z1 - D.z0 + 1.2)} color={BANK} outline={0} shadow={false} position={[dX, 0.035, dZ]} />
      <Part geometry={geo.box(dW, 0.05, D.z1 - D.z0 - 0.5)} color={WATER} outline={0} shadow={false} position={[dX, 0.06, dZ]} />
      <group position={[D.x1 - 3, 0, D.z1 + 1]}>
        <Part geometry={geo.box(0.12, 1.3, 0.12)} color={0x5b4a3a} outline={0.03} position-y={0.65} />
        <Sign map={drainSign} w={2.8} h={0.55} position={[0, 1.35, 0.08]} />
      </group>

      {/* the way in off the end of Carholme Road: sign on two posts, the car park, and a gravel path to the clubhouse and the first tee */}
      <Part geometry={geo.box(P.x1 - P.x0, 0.05, P.z1 - P.z0)} color={TARMAC} outline={0} shadow={false} position={[(P.x0 + P.x1) / 2, 0.05, (P.z0 + P.z1) / 2]} />
      {CARS.map((c, i) => (
        <group key={i} position={[P.x0 + 1.8 + i * 2.9, 0, (P.z0 + P.z1) / 2]} rotation-y={Math.PI / 2}>
          <Car x={0} z={0} colour={c} />
        </group>
      ))}
      <group position={[P.x1 + 4.6, 0, P.z0 + 0.3]}>
        {[-1.5, 1.5].map((s) => (
          <Part key={s} geometry={geo.box(0.14, 1.9, 0.14)} color={0x5b4a3a} outline={0.03} position={[s, 0.95, 0]} />
        ))}
        <Sign map={gate} w={3.6} h={0.8} position={[0, 1.55, -0.1]} rotation-y={Math.PI} />
        <Sign map={gate} w={3.6} h={0.8} position={[0, 1.55, 0.1]} />
      </group>
      <Part geometry={geo.box(1.6, 0.05, club.z - P.z1 + 1)} color={GRAVEL} outline={0} shadow={false} position={[P.x1 + 1.3, 0.05, (club.z + P.z1) / 2 + 0.5]} />
      <Part geometry={geo.box(1.6, 0.05, C.z1 - club.z + 1.5)} color={GRAVEL} outline={0} shadow={false} position={[P.x1 + 1.3, 0.05, (C.z1 + club.z) / 2 + 0.25]} />
      <Part geometry={geo.box(P.x1 + 1.3 - C.x1 + 3, 0.05, 1.4)} color={GRAVEL} outline={0} shadow={false} position={[(P.x1 + 1.3 + C.x1 - 3) / 2, 0.05, C.z1 + 0.6]} />

      {/* the clubhouse: long and low, white walls, a red roof, its door on the east end and windows looking out over the course */}
      <group position={[club.x, 0, club.z]}>
        <Part geometry={geo.box(club.w, 2.7, club.d)} color={WHITE} outline={0.06} position-y={1.35} />
        <Part geometry={roof} color={0x9a3b2c} outline={0.05} position-y={2.7} />
        <Part geometry={geo.box(0.12, 1.8, 1.3)} color={0x4a2b17} outline={0.03} position={[club.w / 2 + 0.03, 0.9, 0]} />
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.box(0.1, 0.9, 0.9)} color={0x9fd0e6} outline={0.02} position={[club.w / 2 + 0.03, 1.5, s * 1.7]} />
        ))}
        {[-3.4, -1.1, 1.2, 3.5].map((s) =>
          [-1, 1].map((f) => <Part key={`${s},${f}`} geometry={geo.box(1.3, 0.9, 0.1)} color={0x9fd0e6} outline={0.02} position={[s, 1.5, f * (club.d / 2 + 0.03)]} />),
        )}
        {/* a veranda on the west end, towards the course */}
        <Part geometry={geo.box(1.6, 0.1, club.d - 1)} color={0xb98a5a} outline={0.02} shadow={false} position={[-club.w / 2 - 0.9, 0.1, 0]} />
      </group>
    </group>
  );
}
