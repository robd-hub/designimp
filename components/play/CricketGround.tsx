"use client";

import type { Place } from "./places";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { EXTRA_BOXES } from "./colliders";
import { Part, geo } from "./toon";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";

// Lindum Sports Club's ground out on Newport, north of the arch and the town's old edge: a fenced field with a mown oval, a square with the pitch
// and stumps, a white pavilion with a veranda facing the pitch, sightscreens at both ends, a scoreboard, and some
// cricketers in whites. Every few seconds the bowler runs in and bowls, the batter plays and the keeper takes it (still
// under reduced motion). Stylised and made up, not a copy of the real ground. The place is the whole fenced rectangle;
// its local origin is the middle of it, and the oval sits to the east of the pavilion.
const OV = { x: 13, rx: 15, rz: 11 }; // the oval's centre (local x) and half-sizes
const GATE = { x: 0, half: 1.6 }; // in the middle of the south fence, where the place's door is // the gap in the south fence, with the entrance sign over it
const FENCE = 0xf4f0e6;
const WHITES = 0xf6f3ea;
const SKIN = 0xe3b48f;
const BOARD = 0x23303a;
const STUMP = 0xe8d9a8;
const PITCH_HALF = 3; // the stumps stand this far either side of the oval's centre
// where the fielders stand, as fractions of the oval's half-sizes from its middle
const FIELDERS: [number, number][] = [
  [-0.55, 0.3], [-0.3, -0.55], [0.1, -0.6], [0.6, -0.4], [0.75, 0.05], [0.55, 0.5], [0.1, 0.6], [-0.4, 0.45], [-0.25, 0.22],
];
const RINGS = 7;

function Cricketer({ x, z, face = 0, shirt = WHITES, cap = 0xf6f3ea }: { x: number; z: number; face?: number; shirt?: number; cap?: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={face}>
      <Person shirt={shirt} cap={cap} />
    </group>
  );
}

function Person({ shirt = WHITES, cap = 0xf6f3ea }: { shirt?: number; cap?: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.17, 0.5, 0.2)} color={WHITES} outline={0.02} position={[s * 0.1, 0.25, 0]} />
      ))}
      <Part geometry={geo.box(0.42, 0.55, 0.28)} color={shirt} outline={0.03} position-y={0.78} />
      <Part geometry={geo.sphere(0.19, 10, 8)} color={SKIN} outline={0.025} position-y={1.2} />
      <Part geometry={geo.box(0.34, 0.08, 0.34)} color={cap} outline={0.02} position-y={1.34} />
    </>
  );
}

const LOOP = 9; // seconds for one ball
function Play({ reduce }: { reduce: boolean }) {
  const bowler = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const bat = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const H = PITCH_HALF;
  useFrame((_, dt) => {
    if (!bowler.current || !ball.current || !bat.current) return;
    if (!reduce) clock.current = (clock.current + dt) % LOOP;
    const t = clock.current;
    const b = bowler.current;
    if (t < 2.2) {
      b.position.x = -H - 6 + (t / 2.2) * 5.4; // the run-up
      b.rotation.y = Math.PI / 2;
    } else if (t < 3.7) {
      b.position.x = -H - 0.6;
      b.rotation.y = Math.PI / 2;
    } else {
      b.position.x = Math.max(-H - 6, -H - 0.6 - ((t - 3.7) / 3.5) * 5.4); // and the walk back
      b.rotation.y = -Math.PI / 2;
    }
    b.position.y = t < 2.2 ? Math.abs(Math.sin(t * 9)) * 0.07 : 0;
    const flying = !reduce && t >= 2.2 && t < 3.6;
    ball.current.visible = flying;
    if (flying) {
      const k = (t - 2.2) / 0.8; // delivery to the batter, one bounce on the way
      if (k < 1) {
        const x = -H + k * (2 * H);
        ball.current.position.set(x, 1.5 - 1.45 * Math.min(1, k / 0.7) + (k > 0.7 ? 0.35 * Math.sin(((k - 0.7) / 0.3) * Math.PI) : 0), 0);
      } else {
        const j = (t - 3.0) / 0.6; // the keeper takes it behind the stumps
        ball.current.position.set(H + 0.2 + j * 2.4, 0.5 + j * 0.5, 0);
      }
    }
    // the batter's shot, a quick swing as the ball arrives
    const s = t > 2.9 && t < 3.3 ? Math.sin(((t - 2.9) / 0.4) * Math.PI) : 0;
    bat.current.rotation.x = 0.3 + s * 1.9;
  });
  return (
    <>
      <group ref={bowler} position={[-H - 6, 0, 0]}>
        <Person shirt={0x3b6fb5} />
      </group>
      <mesh ref={ball} visible={false} geometry={geo.sphere(0.1, 8, 6)}>
        <meshToonMaterial color={0xc0392b} />
      </mesh>
      {/* the batter at the far end, facing the bowler, with the bat held low */}
      <group position={[H + 0.45, 0, 0.1]} rotation-y={-Math.PI / 2}>
        <Person shirt={0xd9b44a} cap={0x3b6fb5} />
        <group ref={bat} position={[0.3, 0.55, 0.15]}>
          <Part geometry={geo.box(0.1, 0.8, 0.04)} color={0xd9b57a} outline={0.02} position-y={-0.3} />
        </group>
      </group>
    </>
  );
}

function Stumps({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0]}>
      {[-0.1, 0, 0.1].map((z) => (
        <Part key={z} geometry={geo.cyl(0.025, 0.025, 0.75, 6)} color={STUMP} outline={0.01} shadow={false} position={[0, 0.375, z]} />
      ))}
    </group>
  );
}

export function CricketGround({ p, font, reduce }: { p: Place; font: string; reduce?: boolean }) {
  const sign = useSign(p.name, "#1f3d2a", font);
  const hw = p.w / 2,
    hd = p.d / 2;
  const roof = useRoof(5.4, 2, 10.6);
  const veranda = useRoof(2.6, 0.6, 10.6);
  const stripes = Array.from({ length: RINGS }, (_, i) => i);
  // the fence, the pavilion and the scoreboard are solid; the oval and the pitch are open to walk on
  useEffect(() => {
    const at = (lx: number, lz: number, w: number, d: number) => ({ x0: p.x + lx - w / 2, x1: p.x + lx + w / 2, z0: p.z + lz - d / 2, z1: p.z + lz + d / 2 });
    const left = -hw,
      gapL = GATE.x - GATE.half,
      gapR = GATE.x + GATE.half;
    const boxes: Record<string, { x0: number; x1: number; z0: number; z1: number }> = {
      north: at(0, -hd, p.w, 0.3),
      west: at(-hw, 0, 0.3, p.d),
      east: at(hw, 0, 0.3, p.d),
      southW: at((left + gapL) / 2, hd, gapL - left, 0.3),
      southE: at((gapR + hw) / 2, hd, hw - gapR, 0.3),
      pavilion: at(-22, 0, 6, 11),
      scoreboard: at(18, -hd + 1.6, 3.4, 1),
    };
    for (const [k, b] of Object.entries(boxes)) EXTRA_BOXES.set(`${p.id}-${k}`, b);
    return () => void Object.keys(boxes).forEach((k) => EXTRA_BOXES.delete(`${p.id}-${k}`));
  }, [p, hw, hd]);

  return (
    <group position={[p.x, 0, p.z]} {...placeEvents(p)}>
      {/* the mown oval: rings of lighter and darker grass, the square in the middle and the pitch */}
      {stripes.map((i) => {
        const k = 1 - i * 0.13;
        return (
          <Part key={i} geometry={geo.cyl(1, 1, 0.05, 56)} color={i % 2 ? 0x7fc268 : 0x68b256} outline={0} shadow={false} position={[OV.x, 0.03 + i * 0.012, 0]} scale={[OV.rx * k, 1, OV.rz * k]} />
        );
      })}
      <Part geometry={geo.box(9, 0.05, 5.4)} color={0x9fd47a} outline={0} shadow={false} position={[OV.x, 0.12, 0]} />
      <Part geometry={geo.box(2 * PITCH_HALF + 1.6, 0.05, 1.1)} color={0xd9c48e} outline={0} shadow={false} position={[OV.x, 0.15, 0]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.05, 0.05, 1.5)} color={0xffffff} outline={0} shadow={false} position={[OV.x + s * (PITCH_HALF - 0.45), 0.18, 0]} />
      ))}
      <group position={[OV.x, 0.15, 0]}>
        <Stumps x={-PITCH_HALF} />
        <Stumps x={PITCH_HALF} />
        <Play reduce={!!reduce} />
        <Cricketer x={PITCH_HALF + 2.9} z={0} face={-Math.PI / 2} shirt={0x2f2f35} cap={0x2f2f35} />
        {/* two umpires, one behind the bowler's stumps and one square of the wicket */}
        <Cricketer x={-PITCH_HALF - 1.1} z={-0.8} face={Math.PI / 2} shirt={0x222226} cap={0xf6f3ea} />
        <Cricketer x={0} z={3.4} face={Math.PI} shirt={0x222226} cap={0xf6f3ea} />
        {FIELDERS.map(([fx, fz], i) => (
          <Cricketer key={i} x={fx * OV.rx} z={fz * OV.rz} face={Math.atan2(PITCH_HALF - fx * OV.rx, -fz * OV.rz)} shirt={i % 2 ? 0xd9b44a : WHITES} cap={i % 2 ? 0x3b6fb5 : 0xf6f3ea} />
        ))}
      </group>
      {/* boundary rope posts round the oval */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        return <Part key={i} geometry={geo.cyl(0.07, 0.07, 0.5, 6)} color={0xffffff} outline={0.02} shadow={false} position={[OV.x + Math.cos(a) * (OV.rx + 0.5), 0.25, Math.sin(a) * (OV.rz + 0.5)]} />;
      })}
      {/* sightscreens at either end of the pitch, and the scoreboard by the north fence */}
      {[-1, 1].map((s) => (
        <group key={s} position={[OV.x + s * (OV.rx + 1.5), 0, 0]}>
          <Part geometry={geo.box(0.15, 2.4, 4.2)} color={0xffffff} outline={0.04} position-y={1.4} />
          <Part geometry={geo.box(0.3, 0.2, 4.4)} color={0x5b4a3a} outline={0.03} position-y={0.1} />
        </group>
      ))}
      <group position={[18, 0, -hd + 1.6]}>
        <Part geometry={geo.box(3.2, 1.8, 0.8)} color={0xf4f0e6} outline={0.05} position-y={1.4} />
        <Part geometry={geo.box(3.4, 0.15, 1)} color={0x7a3b2e} outline={0.03} position-y={2.4} />
        <Part geometry={geo.box(2.7, 1.2, 0.1)} color={BOARD} outline={0.02} position={[0, 1.5, 0.45]} />
        {[-1, -0.35, 0.35, 1].map((x) => (
          <Part key={x} geometry={geo.box(0.4, 0.55, 0.04)} color={0xf4f0e6} outline={0} position={[x * 0.95, 1.5, 0.52]} />
        ))}
      </group>
      {/* the pavilion, its front (and veranda) towards the pitch */}
      <group position={[-22, 0, 0]} rotation-y={Math.PI / 2}>
        <Part geometry={geo.box(10, 0.35, 4.6)} color={0xc8c0b0} outline={0.04} position-y={0.17} />
        <Part geometry={geo.box(10, 2.8, 4.4)} color={0xf3ece0} outline={0.06} position-y={1.75} />
        <Part geometry={roof} color={0x7a3b2e} outline={0.05} position={[0, 3.15, 0]} />
        <Part geometry={geo.box(0.7, 1.5, 0.7)} color={0xb5694f} outline={0.04} position={[-3.6, 4.4, -0.8]} />
        {/* the clock turret on the ridge */}
        <Part geometry={geo.box(1.1, 1.3, 1.1)} color={0xf3ece0} outline={0.04} position={[0, 5.4, 0]} />
        <Part geometry={geo.box(0.8, 0.8, 0.06)} color={0xfff8e7} outline={0.02} position={[0, 5.45, 0.57]} />
        <Part geometry={geo.cone(0.85, 0.9, 4)} color={0x7a3b2e} outline={0.04} position={[0, 6.5, 0]} rotation-y={Math.PI / 4} />
        <Part geometry={geo.sphere(0.12, 8, 6)} color={0xd9b44a} outline={0.02} position={[0, 7.05, 0]} />
        {/* the veranda along the front: a slope of roof on posts, with a white rail */}
        <Part geometry={veranda} color={0x7a3b2e} outline={0.04} position={[0, 2.5, 3.5]} scale={[1, 1, 1]} />
        {[-4.7, -2.4, 0, 2.4, 4.7].map((x) => (
          <Part key={x} geometry={geo.box(0.16, 2.3, 0.16)} color={0xffffff} outline={0.03} position={[x, 1.5, 4.5]} />
        ))}
        <Part geometry={geo.box(10, 0.1, 0.1)} color={0xffffff} outline={0.02} position={[0, 0.95, 4.5]} />
        {/* door, and tall windows either side */}
        <Part geometry={geo.box(1.2, 2, 0.1)} color={0x3a2f3f} outline={0.03} position={[0, 1.35, 2.25]} />
        {[-3.6, -2, 2, 3.6].map((x) => (
          <Part key={x} geometry={geo.box(0.9, 1.3, 0.1)} color={0xbff0ff} outline={0.03} position={[x, 1.8, 2.25]} />
        ))}
      </group>
      {/* gravel path from the gate to the pavilion */}
      <Part geometry={geo.box(2.4, 0.05, hd - 4)} color={0xb8ab90} outline={0} shadow={false} position={[GATE.x, 0.03, (hd + 4) / 2]} />
      <Part geometry={geo.box(17, 0.05, 2.4)} color={0xb8ab90} outline={0} shadow={false} position={[-8, 0.03, 4]} />
      {/* the white picket fence all round, with the gate open */}
      {[
        { x0: -hw, x1: GATE.x - GATE.half, z: hd },
        { x0: GATE.x + GATE.half, x1: hw, z: hd },
        { x0: -hw, x1: hw, z: -hd },
      ].map((s, i) => (
        <Part key={i} geometry={geo.box(s.x1 - s.x0, 0.6, 0.12)} color={FENCE} outline={0.03} shadow={false} position={[(s.x0 + s.x1) / 2, 0.4, s.z]} />
      ))}
      {[-hw, hw].map((x) => (
        <Part key={x} geometry={geo.box(0.12, 0.6, p.d)} color={FENCE} outline={0.03} shadow={false} position={[x, 0.4, 0]} />
      ))}
      {/* the gate: two posts, a cross-beam and the club's sign */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.3, 2.3, 0.3)} color={0x7a3b2e} outline={0.04} position={[GATE.x + s * GATE.half, 1.15, hd]} />
      ))}
      <Part geometry={geo.box(2 * GATE.half + 0.3, 0.2, 0.3)} color={0x7a3b2e} outline={0.04} position={[GATE.x, 2.4, hd]} />
      <Sign map={sign} w={3.4} h={0.85} position={[GATE.x, 3.05, hd + 0.2]} />
    </group>
  );
}
