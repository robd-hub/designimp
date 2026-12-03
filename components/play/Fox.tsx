import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Part, geo, INK } from "./toon";
import { groundY } from "./terrain";
import { game } from "./store";
import { HAUNTS, type Haunt } from "./foxHaunts";

// A red fox, out after dark only (Town.tsx mounts it at night). It trots between the waypoints of a haunt (fox.ts),
// now and then stopping to sniff the ground or look about, and bolts along its way if the Imp comes too close. It lives
// in whichever haunt is nearest the Imp and moves house, out of sight, if the Imp wanders more than a long way off.
// Under reduced motion it just sits at its first waypoint.

const TROT = 1.9;
const BOLT = 4.6;
const SPOOK = 3; // how close the Imp can come before it bolts
const FAR = 90; // beyond this a fox picks the haunt nearest the Imp instead
const ORANGE = 0xd9632a;
const CREAM = 0xf6efe2;
const SOCKS = 0x2a1d1a;

const nearest = (x: number, z: number) => {
  let best = HAUNTS[0],
    bd = Infinity;
  for (const h of HAUNTS)
    for (const [nx, nz] of h.nodes) {
      const d = Math.hypot(nx - x, nz - z);
      if (d < bd) [best, bd] = [h, d];
    }
  return best;
};
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

type FoxState = ReturnType<typeof makeState>;
function makeState() {
  const haunt: Haunt = nearest(game.pos.x, game.pos.z);
  const at = Math.floor(Math.random() * haunt.nodes.length);
  return { haunt, at, from: at, to: at, x: haunt.nodes[at][0], z: haunt.nodes[at][1], face: 0, pause: 0, look: 0, walkT: 0, v: 0, check: 0 };
}

// pick the next waypoint: any neighbour but the one it just came from, unless that's the only way
function choose(s: FoxState) {
  const nb = s.haunt.edges.flatMap(([a, b]) => (a === s.at ? [b] : b === s.at ? [a] : []));
  const ahead = nb.filter((n) => n !== s.from);
  s.from = s.at;
  s.to = ahead.length ? pick(ahead) : (nb[0] ?? s.at);
}

export default function Fox({ reduce }: { reduce: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const tail = useRef<THREE.Group>(null!);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const st = useRef<FoxState | null>(null);
  if (st.current == null) st.current = makeState();

  useFrame(({ clock }, delta) => {
    const s = (st.current ??= makeState());
    const dt = Math.min(delta, 0.05);
    const now = clock.elapsedTime;
    const ip = game.pos;
    if (!reduce) {
      // every so often, if it's a long way from the Imp, move to the haunt nearest the Imp
      if (now - s.check > 2) {
        s.check = now;
        if (Math.hypot(ip.x - s.x, ip.z - s.z) > FAR) {
          const h = nearest(ip.x, ip.z);
          if (h !== s.haunt) {
            s.haunt = h;
            s.at = s.from = s.to = Math.floor(Math.random() * h.nodes.length);
            [s.x, s.z] = h.nodes[s.at];
            choose(s);
          }
        }
      }
      const spooked = Math.hypot(ip.x - s.x, ip.z - s.z) < SPOOK;
      let want = s.face;
      let moving = false;
      if (s.pause > 0 && !spooked) {
        s.pause -= dt;
        s.look = s.pause;
      } else {
        if (s.to === s.at) choose(s);
        const [tx, tz] = s.haunt.nodes[s.to];
        const dx = tx - s.x,
          dz = tz - s.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.15) {
          s.at = s.to;
          // at a waypoint a fox sometimes stops to sniff about
          if (!spooked && Math.random() < 0.45) s.pause = 2 + Math.random() * 3.5;
          choose(s);
        } else {
          const speed = spooked ? BOLT : TROT;
          const step = Math.min(dist, speed * dt);
          s.x += (dx / dist) * step;
          s.z += (dz / dist) * step;
          want = Math.atan2(dx, dz);
          moving = true;
          s.v = speed;
          s.walkT += dt * speed * 3.2;
        }
      }
      let d = want - s.face;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      s.face += d * Math.min(1, dt * (moving ? 9 : 4));
      // sniffing: nose down and bobbing, then a glance each way
      const sniff = s.pause > 0 ? Math.min(1, s.pause) : 0;
      const phase = (s.look * 1.6) % 2;
      head.current.rotation.x = sniff * (phase < 1 ? 0.55 + Math.sin(now * 14) * 0.08 : 0);
      head.current.rotation.y = sniff * (phase >= 1 ? Math.sin(now * 2.2) * 0.7 : 0);
      tail.current.rotation.y = Math.sin(now * (moving ? 5 : 1.8)) * (moving ? 0.18 : 0.35);
      const swing = moving ? Math.sin(s.walkT) * 0.6 : 0;
      legs.current.forEach((l, i) => l && (l.rotation.x = i === 0 || i === 3 ? swing : -swing));
    }
    root.current.position.set(s.x, groundY(s.z) + (reduce ? 0 : Math.abs(Math.sin(s.walkT)) * 0.03), s.z);
    root.current.rotation.y = s.face;
  });

  return (
    <group ref={root} raycast={() => null} scale={0.85}>
      {/* body, with a cream chest and belly */}
      <Part geometry={geo.sphere(0.36)} color={ORANGE} outline={0.04} position={[0, 0.58, 0]} scale={[0.8, 0.78, 1.65]} />
      <Part geometry={geo.sphere(0.26)} color={CREAM} outline={0.03} position={[0, 0.5, 0.36]} scale={[0.85, 0.9, 1]} />
      {/* four legs in dark socks */}
      {[
        [-0.15, 0.4],
        [0.15, 0.4],
        [-0.15, -0.4],
        [0.15, -0.4],
      ].map(([x, z], i) => (
        <group key={i} ref={(g) => void (legs.current[i] = g)} position={[x, 0.4, z]}>
          <Part geometry={geo.cyl(0.06, 0.05, 0.42, 6)} color={SOCKS} outline={0.03} position={[0, -0.2, 0]} />
        </group>
      ))}
      {/* head: narrow muzzle, black nose, pointed ears with dark backs */}
      <group ref={head} position={[0, 0.82, 0.62]}>
        <Part geometry={geo.sphere(0.25)} color={ORANGE} outline={0.04} />
        <Part geometry={geo.sphere(0.14)} color={CREAM} outline={0.03} position={[0, -0.06, 0.24]} scale={[0.8, 0.7, 1.5]} />
        <mesh geometry={geo.sphere(0.045)} position={[0, -0.02, 0.45]}>
          <meshBasicMaterial color={INK} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh geometry={geo.sphere(0.035)} position={[s * 0.11, 0.06, 0.21]}>
              <meshBasicMaterial color={0xffe39a} />
            </mesh>
            <Part geometry={geo.cone(0.1, 0.3, 4)} color={SOCKS} outline={0.03} position={[s * 0.14, 0.3, -0.02]} rotation-z={-s * 0.18} />
          </group>
        ))}
      </group>
      {/* the brush: a long bushy tail with a white tip */}
      <group ref={tail} position={[0, 0.66, -0.58]} rotation-x={-0.5}>
        <Part geometry={geo.sphere(0.17)} color={ORANGE} outline={0.04} position={[0, 0, -0.38]} scale={[1, 1, 2.6]} />
        <Part geometry={geo.sphere(0.13)} color={CREAM} outline={0.03} position={[0, 0, -0.88]} scale={[1, 1, 1.5]} />
      </group>
    </group>
  );
}
