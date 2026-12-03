import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { geo, Part } from "./toon";
import { groundY } from "./terrain";
import { PLACES } from "./places";

// Two birds, both drawn from primitives like the rest of the town.
//
// The green parakeet (Agent Parrot's mascot, as a nod to its shop) flies in every minute or so, lands on the
// Agent Parrot roof, says where to find it, then flies off again. The peregrine falcon sits on the cathedral's
// central tower, where a pair really do nest (wild birds, not kept), and now and then takes a lap over the close.
//
// Both stay put in bad weather and at night, never leave the roof/tower for anyone who prefers reduced motion,
// and a tap on either bird opens its note. The bubbles are their own small exception: the townsfolk chats stay
// off (CHAT.on in Townsfolk.tsx). ?birds=now brings both out within a few seconds, to check them.

const AGENT_PARROT = PLACES.find((p) => p.id === "agent-parrot")!;
const CATHEDRAL = PLACES.find((p) => p.id === "cathedral")!;
const FLIES = new Set(["clear", "cloudy"]);
const SOON = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("birds") === "now";

const smooth = (t: number) => t * t * (3 - 2 * t);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Look = {
  back: number;
  belly: number;
  beak: number;
  tail: number;
  tailLen: number;
  wing: number;
  mark?: number;
};

// A bird facing +z: pear body, head, hooked beak, tail and two pivoting wings (rotation z folds them down at 0 and
// lifts them as flap goes up).
function Bird({ look, wings }: { look: Look; wings: React.MutableRefObject<(THREE.Group | null)[]> }) {
  return (
    <group>
      <Part geometry={geo.sphere(0.5)} color={look.back} outline={0.05} scale={[0.85, 0.85, 1.35]} />
      <Part geometry={geo.sphere(0.4)} color={look.belly} outline={0.03} position={[0, -0.12, 0.2]} scale={[0.8, 0.8, 1.2]} />
      <Part geometry={geo.sphere(0.3)} color={look.back} outline={0.04} position={[0, 0.3, 0.62]} />
      {look.mark !== undefined && <Part geometry={geo.box(0.06, 0.2, 0.2)} color={look.mark} outline={0} position={[0, 0.2, 0.72]} />}
      <Part geometry={geo.cone(0.1, 0.24, 8)} color={look.beak} outline={0.03} position={[0, 0.26, 0.92]} rotation-x={Math.PI / 2 + 0.5} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geo.sphere(0.05)} position={[s * 0.19, 0.36, 0.8]}>
          <meshBasicMaterial color={0x1a1320} />
        </mesh>
      ))}
      <Part geometry={geo.box(0.3, 0.06, look.tailLen)} color={look.tail} outline={0.03} position={[0, -0.05, -0.55 - look.tailLen / 2]} rotation-x={0.12} />
      {[-1, 1].map((s, i) => (
        <group key={s} ref={(g) => void (wings.current[i] = g)} position={[s * 0.3, 0.15, 0.1]}>
          <Part geometry={geo.box(0.9, 0.05, 0.62)} color={look.wing} outline={0.03} position={[s * 0.45, 0, -0.05]} />
        </group>
      ))}
    </group>
  );
}

function setWings(wings: (THREE.Group | null)[], angle: number) {
  wings.forEach((w, i) => w && (w.rotation.z = (i ? -1 : 1) * -angle));
}

const FOLDED = -1.15; // wings down by the sides
const OPEN = 0.12; // wings out, slightly raised

function Note({ text, href, label, onClose }: { text: string; href?: string; label?: string; onClose: () => void }) {
  return (
    <Html position={[0, 1.4, 0]} center zIndexRange={[20, 0]}>
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="max-w-[210px] w-max rounded-2xl border-2 border-[#1a1320] bg-white px-3 py-1.5 text-center text-xs font-semibold leading-snug text-[#1a1320] shadow-[0_3px_0_#1a1320]"
      >
        {text}
        {href && (
          <>
            {" "}
            <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-[#0e7a47] underline">
              {label}
            </a>
          </>
        )}
        <button type="button" aria-label="Close" onClick={onClose} className="ml-1.5 text-[#1a1320]/60">
          ✕
        </button>
      </div>
    </Html>
  );
}

// --- the parakeet ---

const PARAKEET: Look = { back: 0x3fbf4f, belly: 0x9fe07a, beak: 0xe5483a, tail: 0x2a9d8f, tailLen: 0.9, wing: 0x2fa84a };
const ROOF = { x: AGENT_PARROT.x, y: AGENT_PARROT.h + 0.5, z: AGENT_PARROT.z };
const COME = new THREE.Vector3(96, 26, -45);
const GO = new THREE.Vector3(-30, 30, -55);
const PARAKEET_SCALE = 1.5;

function Parakeet({ reduce, flies }: { reduce: boolean; flies: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const wings = useRef<(THREE.Group | null)[]>([]);
  const st = useRef({ phase: "away" as "away" | "in" | "perch" | "out", t0: 0, wait: SOON ? 3 : 15, heading: 0, sat: 0 });
  const [here, setHere] = useState(reduce);
  const [note, setNote] = useState(false);
  const home = useMemo(() => new THREE.Vector3(ROOF.x, groundY(ROOF.z) + ROOF.y, ROOF.z), []);
  const prev = useMemo(() => new THREE.Vector3(), []);

  const to = (phase: "away" | "in" | "perch" | "out", t: number) => {
    st.current.phase = phase;
    st.current.t0 = t;
  };

  useFrame(({ clock }) => {
    const s = st.current,
      t = clock.elapsedTime,
      p = g.current.position,
      age = t - s.t0;
    if (reduce) {
      // no flying: it just sits on the roof when the weather is fine
      g.current.visible = flies;
      p.copy(home);
      setWings(wings.current, FOLDED);
      return;
    }
    if (s.phase === "away") {
      g.current.visible = false;
      if (flies && age > s.wait) {
        to("in", t);
        setHere(true);
      }
      return;
    }
    g.current.visible = true;
    prev.copy(p);
    if (s.phase === "in") {
      const u = Math.min(1, age / 11),
        e = 1 - (1 - u) * (1 - u);
      p.lerpVectors(COME, home, e);
      p.y += Math.sin(Math.PI * u) * 7 + Math.sin(u * 22) * 0.5 * (1 - u);
      setWings(wings.current, OPEN + Math.sin(t * 34) * 0.6 * (u > 0.97 ? 0.3 : 1));
      if (u >= 1) {
        to("perch", t);
        setNote(true);
      }
    } else if (s.phase === "perch") {
      p.copy(home);
      setWings(wings.current, FOLDED);
      g.current.rotation.x = 0;
      g.current.rotation.z = 0;
      g.current.rotation.y += (s.heading - g.current.rotation.y) * 0.05;
      g.current.position.y = home.y + Math.abs(Math.sin(t * 3)) * (age % 5 < 0.4 ? 0.12 : 0);
      if (age > 9 || !flies) {
        to("out", t);
        setNote(false);
      }
      return;
    } else {
      const u = Math.min(1, age / 9),
        e = u * u;
      p.lerpVectors(home, GO, e);
      p.y += Math.sin(Math.PI * Math.min(1, u * 1.2)) * 3;
      setWings(wings.current, OPEN + Math.sin(t * 34) * 0.6);
      if (u >= 1) {
        s.wait = rand(45, 90);
        to("away", t);
        setHere(false);
        setNote(false);
        return;
      }
    }
    const dx = p.x - prev.x,
      dz = p.z - prev.z,
      dy = p.y - prev.y;
    if (dx * dx + dz * dz > 1e-8) {
      s.heading = Math.atan2(dx, dz);
      g.current.rotation.order = "YXZ";
      g.current.rotation.y = s.heading;
      g.current.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)) * 0.6;
      g.current.rotation.z = Math.sin(t * 17) * 0.06;
    }
  });

  return (
    <group
      ref={g}
      scale={PARAKEET_SCALE}
      visible={false}
      onClick={(e) => {
        e.stopPropagation();
        if (here) setNote((n) => !n);
      }}
    >
      <Bird look={PARAKEET} wings={wings} />
      {here && note && (
        <Note text="Squawk! Come and find me at" href="https://agentparrot.app" label="agentparrot.app" onClose={() => setNote(false)} />
      )}
    </group>
  );
}

// --- the peregrine ---

const FALCON: Look = { back: 0x5d6b78, belly: 0xece3d2, beak: 0xf2c230, tail: 0x4a5560, tailLen: 0.8, wing: 0x4f5c68, mark: 0x1a1320 };
const FALCON_SCALE = 2;
const LAP = 18; // seconds for a lap

// The central tower in the cathedral's own coordinates (see Cathedral in Town.tsx): its centre on the main
// crossing, the parapet top at the tower's height, and the falcon on the west edge looking out over the square.
const TOWER = (() => {
  const c = CATHEDRAL,
    cross = -c.d / 2 + 30,
    cos = Math.cos(c.rot),
    sin = Math.sin(c.rot),
    at = (lx: number, lz: number) => new THREE.Vector3(c.x + lx * cos + lz * sin, 0, c.z - lx * sin + lz * cos);
  const centre = at(0, cross),
    perch = at(0, cross + 3.1);
  return { centre, perch, top: 37.65 };
})();

function Falcon({ reduce, flies }: { reduce: boolean; flies: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const wings = useRef<(THREE.Group | null)[]>([]);
  const st = useRef({ flying: false, t0: 0, next: SOON ? 4 : 25, heading: -Math.PI / 2 });
  const [note, setNote] = useState(false);
  const perch = useMemo(() => new THREE.Vector3(TOWER.perch.x, TOWER.top, TOWER.perch.z), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  // where the falcon is u of the way round its lap: climbing in a widening circle over the tower, a long stoop across
  // it, then in to land on the west edge.
  const lap = (u: number, out: THREE.Vector3) => {
    const c = TOWER.centre,
      top = TOWER.top;
    if (u < 0.55) {
      const k = u / 0.55,
        r = 3 + 17 * smooth(Math.min(1, k * 1.4)),
        a = k * Math.PI * 2;
      return out.set(c.x + Math.cos(a) * r, top + 22 * smooth(k), c.z + Math.sin(a) * r);
    }
    if (u < 0.8) {
      const k = smooth((u - 0.55) / 0.25);
      return out.set(c.x + 20 - 32 * k, top + 22 - 19 * k, c.z);
    }
    const k = smooth((u - 0.8) / 0.2);
    return out.set(c.x - 12 + (perch.x - (c.x - 12)) * k, top + 3 - 3 * k, c.z + (perch.z - c.z) * k);
  };

  useFrame(({ clock }) => {
    const s = st.current,
      t = clock.elapsedTime,
      p = g.current.position;
    if (!s.flying) {
      p.copy(perch);
      g.current.rotation.set(0, s.heading, 0);
      setWings(wings.current, FOLDED);
      if (!reduce) g.current.rotation.y = s.heading + Math.sin(t * 0.4) * 0.35; // watching the square
      if (!reduce && flies && t > s.next) {
        s.flying = true;
        s.t0 = t;
        setNote(false);
      }
      return;
    }
    const u = Math.min(1, (t - s.t0) / LAP);
    lap(u, p);
    lap(Math.min(1, u + 0.004), tmp);
    const dx = tmp.x - p.x,
      dy = tmp.y - p.y,
      dz = tmp.z - p.z;
    g.current.rotation.order = "YXZ";
    if (dx * dx + dz * dz > 1e-8) {
      s.heading = Math.atan2(dx, dz);
      g.current.rotation.y = s.heading;
    }
    const flap = u < 0.2 || u > 0.85;
    g.current.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)) * 0.8;
    g.current.rotation.z = u < 0.55 ? -0.35 : 0;
    setWings(wings.current, u > 0.55 && u < 0.8 ? FOLDED * 0.6 : OPEN + (flap ? Math.sin(t * 16) * 0.5 : Math.sin(t * 1.5) * 0.05));
    if (u >= 1) {
      s.flying = false;
      s.next = t + rand(50, 100);
      s.heading = Math.atan2(dx, dz) || s.heading;
    }
  });

  return (
    <group
      ref={g}
      scale={FALCON_SCALE}
      onClick={(e) => {
        e.stopPropagation();
        setNote((n) => !n);
      }}
    >
      <Bird look={FALCON} wings={wings} />
      {note && (
        <Note text="A peregrine falcon. A pair nest on the cathedral's central tower. They're wild birds." onClose={() => setNote(false)} />
      )}
    </group>
  );
}

export default function Birds({ reduce, sky, night }: { reduce: boolean; sky: string; night: boolean }) {
  const flies = !night && FLIES.has(sky);
  return (
    <>
      <Parakeet reduce={reduce} flies={flies} />
      <Falcon reduce={reduce} flies={flies} />
    </>
  );
}
