"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Part, geo, WINDOW } from "./toon";
import { PLACES } from "./places";
import { WADDINGTON, WAD_STATE, wadAirside } from "./colliders";
import { groundY } from "./terrain";
import { game } from "./store";
import { AUDIO } from "./sound";

// Waddington's pair of Eurofighter Typhoons. They sit on the pads outside the hangars for a while, then taxi out, line
// up together at the north end of the runway, take off south in a pair and turn west, fly a loop round the town (along
// the bottom of the map, up the west side, across the north beyond the castle and the cathedral) and come back down the
// east side on to the runway, land, and taxi back to their pads, where they turn round to face out again. While they're
// on the move the taxiway, the runway and the pads are shut to walkers (WAD_STATE in colliders.ts). Everything here is
// in the place's own coordinates, x west to east and z north to south, like the rest of Waddington.tsx.
const W = WADDINGTON;
const P = PLACES.find((p) => p.id === "raf-waddington")!;
const TYPHOON = 0x7f878f;
const TYPHOON_DARK = 0x5f666d;
const INK = 0x2b2633;
const SOON = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("jets") === "now";
const PARK_SECS = SOON ? 3 : 45; // on the pads between flights

// A track: keyframes of time, position and heading (h: the nose's direction, atan2(dx, dz)), built up a leg at a time.
type Key = { t: number; x: number; y: number; z: number; h: number };
class Track {
  k: Key[];
  v = 0; // the speed at the end so far
  constructor(x: number, y: number, z: number, h: number) {
    this.k = [{ t: 0, x, y, z, h }];
  }
  get last() {
    return this.k[this.k.length - 1];
  }
  get end() {
    return this.last.t;
  }
  // on to a point, the speed changing evenly to v1 on the way
  go(x: number, y: number, z: number, v1: number) {
    const a = this.last,
      dx = x - a.x,
      dy = y - a.y,
      dz = z - a.z;
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-6) return this;
    const v0 = this.v,
      T = (2 * len) / Math.max(v0 + v1, 0.01),
      acc = (v1 - v0) / T;
    const h = Math.hypot(dx, dz) > 1e-6 ? Math.atan2(dx, dz) : a.h;
    const n = Math.max(1, Math.ceil(len / 1.5));
    for (let i = 1; i <= n; i++) {
      const tau = (T * i) / n,
        f = (v0 * tau + 0.5 * acc * tau * tau) / len;
      this.k.push({
        t: a.t + tau,
        x: a.x + dx * f,
        y: a.y + dy * f,
        z: a.z + dz * f,
        h,
      });
    }
    this.v = v1;
    return this;
  }
  // stay put
  hold(secs: number) {
    const a = this.last;
    this.k.push({ ...a, t: a.t + secs });
    this.v = 0;
    return this;
  }
  // turn round where it stands, to face h
  spin(h: number, secs: number) {
    const a = this.last;
    this.k.push({ ...a, t: a.t + secs, h });
    this.v = 0;
    return this;
  }
}

const TAXI = 2.5;
const TX = (W.taxiway.x0 + W.taxiway.x1) / 2; // the taxiway's middle
const RX = (W.runway.x0 + W.runway.x1) / 2; // the runway's
const NORTH_LINK = W.taxiway.z0,
  SOUTH_LINK = W.taxiway.z1;
const SIDE = 1.75, // each jet's distance from the runway's middle, side by side
  BACK = 3; // and how far the second sits behind the leader
const EAST = Math.PI / 2;
const [A, B] = W.typhoons; // the leader's pad (the northern one) and its wingman's
const LINE_Z = W.runway.z0 + 8; // where the leader lines up

// out from the pads to the end of the runway: the leader first, its wingman following it up the taxiway
const outA = new Track(A.x, 0, A.z, EAST)
  .go(TX, 0, A.z, TAXI)
  .go(TX, 0, NORTH_LINK, TAXI)
  .go(RX - SIDE, 0, NORTH_LINK, TAXI)
  .go(RX - SIDE, 0, LINE_Z, 0);
const outB = new Track(B.x, 0, B.z, EAST)
  .go(TX, 0, B.z, TAXI)
  .go(TX, 0, NORTH_LINK, TAXI)
  .go(TX + 1.5, 0, LINE_Z - BACK - 3, TAXI)
  .go(RX + SIDE, 0, LINE_Z - BACK - 3, TAXI)
  .go(RX + SIDE, 0, LINE_Z - BACK, 0);
const LINED = Math.max(outA.end, outB.end) + 2.5; // both lined up, and a moment's pause

// the pair's flight, as the point between them on the runway's middle line: the take-off roll, a climbing turn west,
// the loop round the town in world coordinates (a rectangle with rounded corners), the long final down the east side,
// the landing and the roll out to the far end
const wx = (x: number) => x - P.x,
  wz = (z: number) => z - P.z;
const LIFT_Z = -8; // off the ground a little way down
const loop = { w: -75, n: -161, s: 160, e: P.x + RX, r: 25 };
const CRUISE = 24;
const fly = new Track(RX, 0, LINE_Z, 0).go(RX, 0, LIFT_Z, 20).go(RX, 2.5, wz(loop.s - loop.r), CRUISE);
const air = (x: number, z: number, up: number) => {
  const y = Math.max(groundY(z) + up, 2);
  fly.go(wx(x), y, wz(z), CRUISE);
};
const arc = (cx: number, cz: number, a0: number, a1: number, up0: number, up1: number) => {
  const n = 10;
  for (let i = 1; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    air(cx + loop.r * Math.cos(a), cz + loop.r * Math.sin(a), up0 + ((up1 - up0) * i) / n);
  }
};
arc(loop.e - loop.r, loop.s - loop.r, 0, Math.PI / 2, 3, 9); // the climbing turn west
air(loop.w + loop.r, loop.s, 12); // along the bottom of the map
arc(loop.w + loop.r, loop.s - loop.r, Math.PI / 2, Math.PI, 12, 12);
air(loop.w, loop.n + loop.r, 13); // up the west side
arc(loop.w + loop.r, loop.n + loop.r, Math.PI, (3 * Math.PI) / 2, 13, 14);
air(loop.e - loop.r, loop.n, 14); // across the north, beyond the castle and the cathedral
arc(loop.e - loop.r, loop.n + loop.r, (3 * Math.PI) / 2, 2 * Math.PI, 14, 14);
// the final: down the east side, gliding in over Pelham Bridge to the runway's north end
const TOUCH_Z = W.runway.z0 + 5;
{
  const fromZ = P.z + fly.last.z,
    toZ = P.z + TOUCH_Z,
    y0 = fly.last.y;
  for (let i = 1; i <= 16; i++) {
    const f = i / 16,
      z = fromZ + (toZ - fromZ) * f;
    fly.go(RX, i === 16 ? 0 : Math.max(y0 * (1 - f), groundY(z) + 5 * (1 - f)), wz(z), CRUISE - 8 * f);
  }
}
const TOUCHED = fly.end;
fly.go(RX, 0, SOUTH_LINK - 4, 3).go(RX, 0, SOUTH_LINK - 0.5, 1.5);

// home again: the leader turns off first; its wingman waits a moment, then follows, and turns into the nearer pad
const backFrom = (side: number, back: number) => [RX - side * SIDE, SOUTH_LINK - 0.5 - back] as const;
const [ax, az] = backFrom(1, 0),
  [bx, bz] = backFrom(-1, BACK);
const backA = new Track(ax, 0, az, 0).go(ax, 0, SOUTH_LINK, 2).go(TX, 0, SOUTH_LINK, TAXI).go(TX, 0, A.z, TAXI).go(A.x, 0, A.z, 0).spin(EAST, 3.5);
const backB = new Track(bx, 0, bz, 0).hold(4).go(bx, 0, SOUTH_LINK, 2).go(TX, 0, SOUTH_LINK, TAXI).go(TX, 0, B.z, TAXI).go(B.x, 0, B.z, 0).spin(EAST, 3.5);

const FLY_END = LINED + fly.end;
const BACK_END = Math.max(backA.end, backB.end);

type Pose = {
  x: number;
  y: number;
  z: number;
  h: number;
  pitch: number;
  v: number;
};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
function sample(tr: Track, t: number, out: Pose) {
  const k = tr.k;
  if (t <= 0)
    return Object.assign(out, {
      x: k[0].x,
      y: k[0].y,
      z: k[0].z,
      h: k[0].h,
      pitch: 0,
      v: 0,
    });
  if (t >= tr.end) {
    const e = tr.last;
    return Object.assign(out, {
      x: e.x,
      y: e.y,
      z: e.z,
      h: e.h,
      pitch: 0,
      v: 0,
    });
  }
  let lo = 0,
    hi = k.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (k[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const a = k[lo],
    b = k[hi],
    dt = b.t - a.t,
    f = dt > 0 ? (t - a.t) / dt : 1;
  const run = Math.hypot(b.x - a.x, b.z - a.z);
  out.x = a.x + (b.x - a.x) * f;
  out.y = a.y + (b.y - a.y) * f;
  out.z = a.z + (b.z - a.z) * f;
  out.h = a.h + wrap(b.h - a.h) * f;
  out.pitch = run > 1e-4 ? Math.atan2(b.y - a.y, run) : 0;
  out.v = dt > 0 ? Math.hypot(run, b.y - a.y) / dt : 0;
  return out;
}

// A Eurofighter Typhoon, nose to +z: a slim fuselage with the canopy up front, little canards behind the cockpit,
// delta wings with roundels, one tall fin with the fin flash and two engines at the back, their afterburners lit for
// take-off. The gear and the burners are handed back through refs for the flights to show and hide.
function Typhoon({ gear, burn }: { gear: (g: THREE.Group | null) => void; burn: (g: THREE.Group | null) => void }) {
  return (
    <group>
      <Part geometry={geo.box(0.9, 0.75, 5.2)} color={TYPHOON} outline={0.04} position={[0, 1.15, -0.2]} />
      <Part geometry={geo.cone(0.45, 1.6, 12)} color={TYPHOON} outline={0.03} position={[0, 1.2, 3.2]} rotation-x={Math.PI / 2} />
      <Part geometry={geo.sphere(0.36)} color={WINDOW} outline={0.02} position={[0, 1.6, 1.7]} scale={[0.9, 0.7, 1.9]} />
      <Part geometry={geo.box(1.3, 0.5, 1.2)} color={TYPHOON_DARK} outline={0.03} position={[0, 0.72, 0.6]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* the delta wing: a long root narrowing out to the tip */}
          <Part geometry={geo.box(1.4, 0.1, 2.8)} color={TYPHOON} outline={0.03} position={[s * 1.1, 1.0, -1.1]} />
          <Part geometry={geo.box(1.0, 0.1, 1.7)} color={TYPHOON} outline={0.03} position={[s * 2.0, 1.0, -1.6]} rotation-y={s * 0.35} />
          <Roundel r={0.36} position={[s * 1.35, 1.06, -1.3]} />
          <Part geometry={geo.box(0.7, 0.07, 0.4)} color={TYPHOON} outline={0.02} position={[s * 0.75, 1.35, 1.9]} rotation-y={s * -0.3} />
          <Part geometry={geo.cyl(0.28, 0.32, 0.6, 10)} color={TYPHOON_DARK} outline={0.02} position={[s * 0.25, 1.1, -3]} rotation-x={Math.PI / 2} />
          {/* a roundel on each side of the nose */}
          <Roundel r={0.22} position={[s * 0.46, 1.2, 1.0]} rotation-z={(s * Math.PI) / 2} />
        </group>
      ))}
      <Part geometry={geo.box(0.1, 1.4, 1.5)} color={TYPHOON} outline={0.03} position={[0, 2.1, -2.2]} rotation-x={-0.35} />
      {/* the fin flash: red, white and blue */}
      {[0xd0202e, 0xf5f5f0, 0x1f3a8f].map((c, i) => (
        <Part key={c} geometry={geo.box(0.12, 0.35, 0.18)} color={c} outline={0} position={[0, 2.2, -1.95 - i * 0.18]} rotation-x={-0.35} />
      ))}
      <group ref={gear}>
        {[
          [0, 2.4],
          [-0.8, -1],
          [0.8, -1],
        ].map(([wx, wz], i) => (
          <group key={i} position={[wx, 0, wz]}>
            <Part geometry={geo.box(0.08, 0.7, 0.08)} color={INK} outline={0} position-y={0.55} />
            <Part geometry={geo.cyl(0.22, 0.22, 0.18, 10)} color={INK} outline={0.01} position-y={0.22} rotation-z={Math.PI / 2} />
          </group>
        ))}
      </group>
      <group ref={burn} visible={false}>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={geo.cone(0.24, 1.3, 10)} position={[s * 0.25, 1.1, -3.9]} rotation-x={-Math.PI / 2} raycast={() => null}>
            <meshBasicMaterial color={0xffa040} transparent opacity={0.85} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// The RAF roundel: blue, white and red rings, lying flat (turn it with rotation to stand it on a side).
export function Roundel({ r, ...g }: { r: number; position: [number, number, number]; "rotation-z"?: number; "rotation-x"?: number }) {
  return (
    <group {...g}>
      <Part geometry={geo.cyl(r, r, 0.02, 20)} color={0x1f3a8f} outline={0} shadow={false} />
      <Part geometry={geo.cyl(r * 0.66, r * 0.66, 0.03, 20)} color={0xf5f5f0} outline={0} shadow={false} />
      <Part geometry={geo.cyl(r * 0.33, r * 0.33, 0.04, 16)} color={0xd0202e} outline={0} shadow={false} />
    </group>
  );
}

const SORTIE = { phase: "park" as "park" | "fly" | "back", t: 0 };

export function TyphoonPair({ reduce }: { reduce: boolean }) {
  const outer = useRef<(THREE.Group | null)[]>([]);
  const pitch = useRef<(THREE.Group | null)[]>([]);
  const roll = useRef<(THREE.Group | null)[]>([]);
  const gear = useRef<(THREE.Group | null)[]>([]);
  const burn = useRef<(THREE.Group | null)[]>([]);
  const turnState = useRef(W.typhoons.map(() => ({ bank: 0, lastH: EAST })));
  const lead = useRef<Pose>({ x: 0, y: 0, z: 0, h: 0, pitch: 0, v: 0 });
  const pose = useRef<Pose>({ x: 0, y: 0, z: 0, h: 0, pitch: 0, v: 0 });
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const st = SORTIE;
    const me = game.pos;
    const clear = !wadAirside(me.x, me.z, 1.5);
    if (reduce) {
      st.phase = "park";
      st.t = 0;
    } else {
      st.t += dt;
      if (st.phase === "park" && st.t > PARK_SECS && clear) [st.phase, st.t] = ["fly", 0];
      else if (st.phase === "fly" && st.t > FLY_END) [st.phase, st.t] = ["back", 0];
      else if (st.phase === "back" && st.t > BACK_END) [st.phase, st.t] = ["park", 0];
    }
    const ft = st.t - LINED; // into the flight
    let loud = 0;
    const p = pose.current,
      l = lead.current;
    W.typhoons.forEach((pad, i) => {
      const h = outer.current[i];
      if (!h) return;
      if (st.phase === "park") {
        Object.assign(p, { x: pad.x, y: 0, z: pad.z, h: EAST, pitch: 0, v: 0 });
      } else if (st.phase === "fly" && ft < 0) {
        sample(i === 0 ? outA : outB, st.t, p);
        loud = Math.max(loud, 0.35);
      } else if (st.phase === "fly") {
        sample(fly, ft, l);
        // side by side, the wingman a little behind: the leader to the right of the line, the wingman to its left
        const side = i === 0 ? SIDE : -SIDE,
          back = i === 0 ? 0 : BACK;
        const fx = Math.sin(l.h),
          fz = Math.cos(l.h);
        Object.assign(p, l, {
          x: l.x - fz * side - fx * back,
          z: l.z + fx * side - fz * back,
        });
        loud = Math.max(loud, ft < 1 || ft > TOUCHED + 2 ? 0.6 : 1.2);
      } else {
        sample(i === 0 ? backA : backB, st.t, p);
        loud = Math.max(loud, 0.35);
      }
      h.position.set(p.x, p.y, p.z);
      h.rotation.y = p.h;
      pitch.current[i]!.rotation.x = -p.pitch;
      // bank into the turns, by how fast the heading's changing
      const ts = turnState.current[i];
      const turn = dt > 0 ? wrap(p.h - ts.lastH) / dt : 0;
      ts.lastH = p.h;
      const want = p.y > 1.5 ? THREE.MathUtils.clamp(-turn * 0.9, -1.1, 1.1) : 0;
      ts.bank += (want - ts.bank) * Math.min(1, dt * 3);
      roll.current[i]!.rotation.z = ts.bank;
      gear.current[i]!.visible = p.y < 4;
      burn.current[i]!.visible = st.phase === "fly" && ft > 0 && ft < 6 && p.v > 6;
      if (i === 0) Object.assign(AUDIO.typhoon, { x: P.x + p.x, z: P.z + p.z });
    });
    // the pair's noise, from the leader
    AUDIO.typhoon.on = st.phase !== "park";
    AUDIO.typhoon.loud = loud;
    // walkers kept off the taxiway, the runway and the pads while the jets are on them, or coming in to land
    WAD_STATE.closed = st.phase === "back" || (st.phase === "fly" && (ft < 4 || ft > TOUCHED - 8));
    WAD_STATE.parked = st.phase === "park";
  });
  return (
    <>
      {W.typhoons.map((t, i) => (
        <group
          key={i}
          ref={(g) => {
            outer.current[i] = g;
          }}
          position={[t.x, 0, t.z]}
          rotation-y={EAST}
        >
          <group
            ref={(g) => {
              pitch.current[i] = g;
            }}
          >
            <group
              ref={(g) => {
                roll.current[i] = g;
              }}
            >
              <Typhoon
                gear={(g) => {
                  gear.current[i] = g;
                }}
                burn={(g) => {
                  burn.current[i] = g;
                }}
              />
            </group>
          </group>
        </group>
      ))}
    </>
  );
}
