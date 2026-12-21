"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Part, geo, toon, WINDOW } from "./toon";
import { groundY } from "./terrain";
import { game, usePlay } from "./store";
import { AUDIO } from "./sound";
import { Jet, DIAMOND, SMOKE, smokeOf } from "./Scampton";
import { FLYPAST_EVERY } from "./events";

// The flypast: when the Imp walks out along the road towards RAF Scampton (which the game puts at the far end of the
// south road, so that's "north" as Lincoln has it), an Avro Lancaster of the Battle of Britain Memorial Flight goes
// over slowly in front of the Imp, its four Merlins droning, and a few seconds later the Red Arrows follow in their
// diamond of nine, trailing red, white and blue smoke, and break upwards. Both cross left to right across the screen,
// which is the way to Scampton, just above and beyond the Imp so they never hide it (Santa.tsx does the same).
//
// It happens once when the Imp first passes TRIGGER_Z, then at most every COOLDOWN seconds while they stay out there.
// Nothing flies for anyone who prefers reduced motion. Sound is synthesised (AUDIO.lancaster and AUDIO.arrows, in
// sound.ts). ?flyover=now sets it off a few seconds after load, to check it.

const TRIGGER_Z = 70; // how far down the south road the Imp has to be
const COOLDOWN = 240;
const SPAN = 42; // how far either side of the Imp a pass starts and ends
const LANC = { secs: 17, scale: 0.55, y: 6 };
const ARROWS = { after: 19, secs: 7.5, gap: 3, scale: 0.6, y: 6.5, brk: 0.62 };
const PUFFS = 22,
  PUFF_GAP = 0.12;
const NOW = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("flyover") === "now";

const OLIVE = 0x4b5a35;
const DARK_GREEN = 0x2f3a24;
const BLACK = 0x1c1c1c;
const ROUNDEL = 0x2b59c3;

const m4 = new THREE.Matrix4(),
  q = new THREE.Quaternion(),
  v3 = new THREE.Vector3(),
  one = new THREE.Vector3();
const PUFF = geo.sphere(1, 8, 6);

// An Avro Lancaster, nose along +x: olive and dark green above, black below, four Merlins with their propellers
// turning, twin fins, a glazed nose and the bomb bay doors underneath.
function Lancaster({ props }: { props: React.MutableRefObject<THREE.Group[]> }) {
  const add = (g: THREE.Group | null) => {
    if (g && !props.current.includes(g)) props.current.push(g);
  };
  return (
    <group>
      <Part geometry={geo.cyl(0.5, 0.34, 7.4, 12)} color={OLIVE} outline={0.05} rotation-z={-Math.PI / 2} position-x={-0.2} />
      <Part geometry={geo.sphere(0.5, 12, 10)} color={WINDOW} outline={0.04} position={[3.5, -0.02, 0]} scale={[1.1, 0.9, 0.9]} />
      <Part geometry={geo.sphere(0.42, 10, 8)} color={WINDOW} outline={0.03} position={[-3.9, 0.08, 0]} scale={[1.2, 0.7, 0.7]} />
      <Part geometry={geo.box(1.7, 0.1, 0.5)} color={BLACK} outline={0.02} position={[0.2, -0.46, 0]} />
      <Part geometry={geo.sphere(0.34)} color={WINDOW} outline={0.03} position={[2.3, 0.45, 0]} scale={[1.7, 0.7, 0.9]} />
      {/* the wings, the outer parts shorter and a darker green */}
      <Part geometry={geo.box(2.1, 0.17, 6.4)} color={OLIVE} outline={0.04} position={[0.1, -0.12, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.box(1.5, 0.13, 2.6)} color={DARK_GREEN} outline={0.03} position={[0.15, -0.1, s * 4.4]} />
          <Part geometry={geo.cyl(0.18, 0.18, 0.04, 10)} color={ROUNDEL} outline={0} position={[0.1, -0.02, s * 3.4]} />
          <Part geometry={geo.box(1, 0.1, 1.8)} color={OLIVE} outline={0.03} position={[-3.3, 0.1, s * 1.3]} />
          <Part geometry={geo.box(1, 1.5, 0.1)} color={DARK_GREEN} outline={0.03} position={[-3.4, 0.85, s * 1.75]} />
        </group>
      ))}
      {/* four Merlins */}
      {[-3.9, -1.9, 1.9, 3.9].map((z) => (
        <group key={z} position={[1.1, -0.14, z]}>
          <Part geometry={geo.cyl(0.3, 0.34, 1.9, 10)} color={DARK_GREEN} outline={0.04} rotation-z={-Math.PI / 2} />
          <Part geometry={geo.sphere(0.2)} color={BLACK} outline={0.02} position-x={1} />
          <group ref={add} position-x={1.1}>
            <Part geometry={geo.box(0.05, 1.6, 0.16)} color={BLACK} outline={0} />
            <Part geometry={geo.box(0.05, 0.16, 1.6)} color={BLACK} outline={0} />
            <mesh rotation-z={Math.PI / 2} raycast={() => null}>
              <cylinderGeometry args={[0.85, 0.85, 0.02, 14]} />
              <meshBasicMaterial color={0xdddddd} transparent opacity={0.16} depthWrite={false} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

export default function Flyover({ reduce }: { reduce: boolean }) {
  const lanc = useRef<THREE.Group>(null!);
  const props = useRef<THREE.Group[]>([]);
  const team = useRef<{ h: THREE.Group; roll: THREE.Group; pitch: THREE.Group }[]>([]);
  const smoke = useRef<THREE.InstancedMesh[]>([]);
  // the pass in progress: where it's anchored (the Imp when it started), when, and how far out the camera is
  const run = useRef({ on: false, t0: 0, x: 0, z: 0, zoom: 1, last: -1e9, loaded: 0, slot: -1 });
  useEffect(
    () => () => {
      AUDIO.lancaster.on = false;
      AUDIO.arrows.on = false;
    },
    [],
  );

  // one of the nine at tau seconds into its pass, in the world
  const place = (i: number, tau: number, R: typeof run.current, o: THREE.Vector3) => {
    const [b, s] = DIAMOND[i];
    const u = tau / ARROWS.secs;
    const v = (2 * SPAN) / ARROWS.secs;
    const out = Math.max(0, u - ARROWS.brk) / (1 - ARROWS.brk); // 0 until the break, then 0 to 1
    const k = out * out;
    const x = R.x + SPAN - v * tau + b * ARROWS.gap;
    const z = R.z - 1 * R.zoom + s * ARROWS.gap + s * 14 * k;
    const y = groundY(z) + ARROWS.y * R.zoom + k * (s ? 5 : b === 0 ? 14 : 9 + b);
    return o.set(x, y, z);
  };

  useFrame(({ clock }, dt) => {
    const R = run.current;
    const now = clock.elapsedTime;
    if (reduce) {
      lanc.current.visible = false;
      team.current.forEach((j) => (j.h.visible = false));
      AUDIO.lancaster.on = AUDIO.arrows.on = false;
      return;
    }
    // set off by the schedule (the start of every quarter hour by day, wherever the Imp is), by walking out towards
    // Scampton, or by ?flyover=now
    const slot = Math.floor(Date.now() / 1000 / FLYPAST_EVERY);
    const due = R.slot >= 0 && slot !== R.slot; // not on the very first frame
    R.slot = slot; // a quarter hour that begins while it's dark or mid-pass is missed
    if (!R.on) {
      const out = (due && !usePlay.getState().night) || game.pos.z > TRIGGER_Z || (NOW && R.loaded === 0 && now > 4);
      if (out && (due || now - R.last > COOLDOWN)) {
        const zoom = game.zoom * (window.innerWidth < 600 ? 1.25 : 1);
        Object.assign(R, { on: true, t0: now, x: game.pos.x, z: game.pos.z, zoom, last: now, loaded: 1 });
      }
    }
    const t = R.on ? now - R.t0 : -1;
    if (R.on && t > ARROWS.after + 2) usePlay.getState().doQuest("red-arrows");
    if (R.on && t > ARROWS.after + ARROWS.secs + PUFFS * PUFF_GAP) R.on = false;

    // the Lancaster, west across in front of the Imp, in no hurry, gently rocking
    const lt = t / LANC.secs;
    const lancOn = R.on && lt >= 0 && lt <= 1;
    const g = lanc.current;
    g.visible = lancOn;
    AUDIO.lancaster.on = lancOn;
    if (lancOn) {
      const x = R.x + SPAN - 2 * SPAN * lt,
        z = R.z - 1 * R.zoom;
      const y = groundY(z) + LANC.y * R.zoom + Math.sin(now * 0.9) * 0.25;
      g.position.set(x, y, z);
      g.rotation.set(Math.sin(now * 0.7) * 0.03, Math.PI, 0);
      props.current.forEach((p, i) => (p.rotation.x += dt * (22 + i)));
      AUDIO.lancaster.x = x;
      AUDIO.lancaster.z = z;
    }

    // the Red Arrows, in their diamond, a few seconds behind
    const tau = t - ARROWS.after;
    const showing = R.on && tau >= 0 && tau <= ARROWS.secs;
    AUDIO.arrows.on = showing;
    const counts = [0, 0, 0];
    team.current.forEach((j, i) => {
      j.h.visible = showing;
      if (!showing) return;
      place(i, tau, R, j.h.position);
      const [, s] = DIAMOND[i];
      const out = Math.max(0, tau / ARROWS.secs - ARROWS.brk) / (1 - ARROWS.brk);
      j.h.rotation.y = Math.PI - s * out * 0.55;
      j.pitch.rotation.z = out * 0.5;
      j.roll.rotation.x = -s * out * 0.8;
      if (i === 0) {
        AUDIO.arrows.x = j.h.position.x;
        AUDIO.arrows.z = j.h.position.z;
      }
    });
    // smoke along each one's track, from a moment in until a few seconds after they've gone
    if (R.on && tau > 0.4) {
      const c = DIAMOND.length;
      for (let i = 0; i < c; i++) {
        const sm = smokeOf(DIAMOND[i][1]);
        for (let k = 1; k <= PUFFS; k++) {
          const at = tau - k * PUFF_GAP;
          if (at < 0.4) break;
          place(i, at, R, v3);
          const age = k / PUFFS;
          const r = (0.2 + age * 0.35) * (1 - Math.max(0, age - 0.8) * 4);
          smoke.current[sm].setMatrixAt(counts[sm]++, m4.compose(v3, q, one.setScalar(r)));
        }
      }
    }
    smoke.current.forEach((m, c) => {
      m.count = counts[c];
      m.visible = counts[c] > 0;
      m.instanceMatrix.needsUpdate = true;
    });
  });

  const bigSmoke = useMemo(() => SMOKE.map((c) => toon(c)), []);
  return (
    <>
      <group ref={lanc} visible={false} raycast={() => null}>
        <group scale={LANC.scale}>
          <Lancaster props={props} />
        </group>
      </group>
      {DIAMOND.map((_, i) => (
        <group
          key={i}
          visible={false}
          ref={(h) => {
            if (h) team.current[i] = { h, pitch: h.children[0] as THREE.Group, roll: h.children[0].children[0] as THREE.Group };
          }}
        >
          <group>
            <group>
              <Jet lite scale={ARROWS.scale} />
            </group>
          </group>
        </group>
      ))}
      {SMOKE.map((c, i) => (
        <instancedMesh
          key={c}
          ref={(m) => void (m && (smoke.current[i] = m))}
          args={[PUFF, bigSmoke[i], DIAMOND.length * PUFFS]}
          visible={false}
          frustumCulled={false}
          raycast={() => null}
        />
      ))}
    </>
  );
}
