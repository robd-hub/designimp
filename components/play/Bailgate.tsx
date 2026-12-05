import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Place } from "./places";
import { Part, geo, toon, signTexture, WINDOW, LAMP } from "./toon";
import { BAILGATE, CLOSE, SHOPFRONTS, SQUARE_FRONTS } from "./colliders";
import { groundY, groundTilt } from "./terrain";
import { placeEvents, usePlay } from "./store";
import { NamePlate } from "./Wharf";

const TIMBER = 0x3a2a20;
const IRON = 0x2b2633;
const SASH = 0xfff8e7;

// Bailgate's shops, each side listed from Newport Arch down to Castle Square. Made-up names: these stand for the
// street's pubs, tea rooms and independents, not any real one. Georgian fronts are three storeys of brick or render
// behind a parapet; Tudor ones have a jettied, timber-framed upper floor under a gable onto the street.
// a house has no shopfront: a front door and windows, with front the colour of its door
export type Look = { name: string; kind: "pub" | "tea" | "shop" | "house"; tudor: boolean; wall: number; front: number };
const LOOKS: Record<number, Look[]> = {
  [-1]: [
    { name: "The Roman Gate", kind: "pub", tudor: false, wall: 0xa9553f, front: 0x1f4d3a },
    { name: "Thimble & Thread", kind: "shop", tudor: true, wall: 0xfaf3e3, front: 0x7a3b8f },
    { name: "Quill & Ink", kind: "shop", tudor: false, wall: 0xf5dfa0, front: 0x2b59c3 },
    { name: "Pennyfeather Teas", kind: "tea", tudor: true, wall: 0xe8c36a, front: 0x9fc7b3 },
  ],
  // the east side, with its To Let plot between the second and third
  [1]: [
    { name: "The Bishop's Mitre", kind: "pub", tudor: true, wall: 0xfaf3e3, front: 0x1f2f5a },
    { name: "Cobble Cheese Co.", kind: "shop", tudor: false, wall: 0xc9dbe8, front: 0xffb627 },
    { name: "Bailgate Books", kind: "shop", tudor: false, wall: 0xa9553f, front: 0x2f8f5b },
    { name: "Minster Teacups", kind: "tea", tudor: true, wall: 0xe8f0d8, front: 0xd77a61 },
  ],
};
// The shops along Castle Square's north side (SQUARE_FRONTS in colliders.ts), made up like Bailgate's.
const SQUARE_LOOKS: Record<string, Look> = {
  "sq-west-1": { name: "Honeycomb Sweets", kind: "shop", tudor: true, wall: 0xf2d6c4, front: 0xe03a3e },
  "sq-west-2": { name: "The Wandering Imp", kind: "pub", tudor: false, wall: 0xf2e2c4, front: 0x6b1f2a },
  "sq-east": { name: "Portcullis Coffee", kind: "tea", tudor: false, wall: 0xa9553f, front: 0x1f3f6b },
};

const SHOPS = SHOPFRONTS.filter((s) => s.bailgate);
const JETTY = 0.35; // how far a Tudor upper floor oversails the shop below
const GROUND = 2.9; // height of the ground floor

// After dark a soft halo hangs round each lantern.
const haloMat = new THREE.MeshBasicMaterial({ color: 0xffc96b, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

function useSign(text: string, fg: string, font: string) {
  const t = useMemo(() => signTexture(text, fg, font), [text, fg, font]);
  useEffect(() => () => t.dispose(), [t]);
  return t;
}

// A sash window in its white frame, with the glazing bar across the middle.
function Sash({ x, y, z, w = 0.62, h = 0.95 }: { x: number; y: number; z: number; w?: number; h?: number }) {
  return (
    <group position={[x, y, z]}>
      <Part geometry={geo.box(w + 0.16, h + 0.16, 0.08)} color={SASH} outline={0.03} />
      <Part geometry={geo.box(w, h, 0.1)} color={WINDOW} outline={0} position-z={0.02} />
      <Part geometry={geo.box(w, 0.06, 0.12)} color={SASH} outline={0} position-z={0.03} />
    </group>
  );
}

// A hanging sign on an iron bracket, standing out from the wall so it reads from along the street.
function HangingSign({ sign, color, x, y, z }: { sign: THREE.Texture; color: number; x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <Part geometry={geo.box(0.08, 0.08, 1.5)} color={IRON} outline={0.02} position={[0, 0, 0.75]} />
      <Part geometry={geo.box(0.06, 0.4, 0.06)} color={IRON} outline={0.01} position={[0, -0.2, 0.18]} rotation-x={0.8} />
      {[0.5, 1.3].map((z) => (
        <Part key={z} geometry={geo.box(0.03, 0.2, 0.03)} color={IRON} outline={0} position={[0, -0.1, z]} />
      ))}
      <group position={[0, -0.62, 0.9]}>
        <Part geometry={geo.box(0.08, 0.84, 1.32)} color={color} outline={0.03} />
        {[-1, 1].map((s) => (
          <mesh key={s} position-x={s * 0.05} rotation-y={(s * Math.PI) / 2}>
            <planeGeometry args={[1.16, 0.5]} />
            <meshBasicMaterial map={sign} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// A lantern on a bracket off the wall, glowing after dark.
function Lantern({ x, y, z, night }: { x: number; y: number; z: number; night: boolean }) {
  return (
    <group position={[x, y, z]}>
      <Part geometry={geo.box(0.06, 0.06, 0.45)} color={IRON} outline={0.02} position={[0, 0.3, 0.22]} />
      <Part geometry={geo.box(0.28, 0.38, 0.28)} color={LAMP} outline={0.03} position={[0, 0, 0.45]} />
      <Part geometry={geo.cone(0.24, 0.2, 4)} color={IRON} outline={0.02} position={[0, 0.29, 0.45]} rotation-y={Math.PI / 4} />
      {night && <mesh geometry={geo.sphere(0.6)} material={haloMat} position={[0, 0, 0.45]} raycast={() => null} />}
    </group>
  );
}

// One of the old shops, its front (+z here) onto Bailgate or Castle Square, w along the front and d deep, turned by rot.
// It is drawn level, on a plinth that takes up the slope.
export type Spot = { x: number; z: number; w: number; d: number; rot: number };
export function BailgateShop({ at, look, i, font, night }: { at: Spot; look: Look; i: number; font: string; night: boolean }) {
  const fascia = useSign(look.name, "#1a1320", font);
  const hanging = useSign(look.name.replace(/^The /, "").replace(" ", "\n"), "#1a1320", font);
  const w = at.w - 0.15,
    d = at.d,
    f = d / 2;
  const h = look.tudor ? 5.4 : 6.2 + (i % 2) * 0.4;
  const jetty = look.tudor ? JETTY : 0;
  // the ground under the shop falls away to the south, so the floor sits on the higher, north end
  const reach = Math.abs(Math.sin(at.rot)) > 0.5 ? at.w / 2 : at.d / 2;
  const low = Math.min(groundY(at.z - reach), groundY(at.z + reach));
  const floor = Math.max(groundY(at.z - reach), groundY(at.z + reach));
  return (
    <group position={[at.x, floor, at.z]} rotation-y={at.rot}>
      <Part geometry={geo.box(w, floor - low + 0.4, d)} color={0xb3a68a} outline={0.05} position-y={(low - floor - 0.4) / 2} />
      {look.tudor ? (
        <>
          <Part geometry={geo.box(w, GROUND, d)} color={0xd9cfb6} outline={0.07} position-y={GROUND / 2} />
          {/* the jettied upper floor: plaster between dark timber studs and rails */}
          <Part geometry={geo.box(w + 0.1, h - GROUND, d + jetty)} color={look.wall} outline={0.07} position={[0, (h + GROUND) / 2, jetty / 2]} />
          {[GROUND + 0.06, h - 0.06, (GROUND + h) / 2 + 0.55].map((y) => (
            <Part key={y} geometry={geo.box(w + 0.12, 0.12, 0.06)} color={TIMBER} outline={0} position={[0, y, f + jetty + 0.03]} />
          ))}
          {Array.from({ length: Math.floor(w / 0.55) + 1 }, (_, k) => -w / 2 + 0.05 + (k * (w - 0.1)) / Math.floor(w / 0.55))
            .filter((x) => Math.abs(Math.abs(x) - w / 4) > 0.5)
            .map((x) => (
              <Part key={x} geometry={geo.box(0.12, h - GROUND, 0.06)} color={TIMBER} outline={0} position={[x, (h + GROUND) / 2, f + jetty + 0.03]} />
            ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <Part geometry={geo.box(0.95, 0.8, 0.08)} color={TIMBER} outline={0} position={[(s * w) / 4, (GROUND + h) / 2 - 0.05, f + jetty + 0.03]} />
              <Part geometry={geo.box(0.8, 0.66, 0.1)} color={WINDOW} outline={0} position={[(s * w) / 4, (GROUND + h) / 2 - 0.05, f + jetty + 0.05]} />
              <Part geometry={geo.box(0.05, 0.66, 0.12)} color={TIMBER} outline={0} position={[(s * w) / 4, (GROUND + h) / 2 - 0.05, f + jetty + 0.06]} />
            </group>
          ))}
          {/* the gable onto the street, with a little window in it */}
          <group position={[0, h + ((w + 0.1) / 1.6) * 0.275, jetty / 2]}>
            <Part geometry={geo.cyl((w + 0.1) / 1.6, (w + 0.1) / 1.6, d + jetty + 0.3, 3)} color={0x5a3a2e} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
          </group>
          <Part geometry={geo.box(w * 0.86, 0.06, 0.06)} color={TIMBER} outline={0} position={[0, h + 0.06, f + jetty + 0.18]} />
          <Part geometry={geo.box(0.5, 0.45, 0.08)} color={WINDOW} outline={0.03} position={[0, h + 0.65, f + jetty + 0.18]} />
        </>
      ) : (
        <>
          <Part geometry={geo.box(w, h, d)} color={look.wall} outline={0.07} position-y={h / 2} />
          {/* cornice, parapet and the slate roof behind it */}
          <Part geometry={geo.box(w + 0.1, 0.18, d + 0.2)} color={SASH} outline={0.03} position-y={h - 0.5} />
          <Part geometry={geo.box(w + 0.05, 0.45, 0.25)} color={look.wall} outline={0.04} position={[0, h + 0.2, f - 0.1]} />
          <group position-y={h + (d / 1.8) * 0.275 - 0.1} rotation-y={Math.PI / 2}>
            <Part geometry={geo.cyl(d / 1.8, d / 1.8, w - 0.1, 3)} color={0x5b6b7a} outline={0.06} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
          </group>
          <Part geometry={geo.box(0.4, 1, 0.5)} color={0x9a5a44} outline={0.04} position={[w / 2 - 0.35, h + 0.9, 0]} />
          {[3.7, 5.05].map((y) =>
            [-1, 0, 1].map((k) => <Sash key={`${y}${k}`} x={(k * w) / 3.3} y={y} z={f + 0.04} />),
          )}
        </>
      )}
      {look.kind === "house" ? (
        <>
          {/* a house: its front door, and a window beside it */}
          <Part geometry={geo.box(0.95, 2, 0.12)} color={look.front} outline={0.04} position={[w / 2 - 0.85, 1, f + 0.06]} />
          <Part geometry={geo.box(0.95, 0.3, 0.12)} color={WINDOW} outline={0.02} position={[w / 2 - 0.85, 2.2, f + 0.06]} />
          <Sash x={-w * 0.15} y={1.4} z={f + 0.04} w={0.8} h={1.1} />
        </>
      ) : (
        <>
        {/* the shopfront: a painted frame round the window and door, under a fascia with the name on it */}
        <Part geometry={geo.box(w - 0.3, GROUND - 0.25, 0.12)} color={look.front} outline={0.04} position={[0, (GROUND - 0.25) / 2, f + 0.06]} />
        <Part geometry={geo.box(w * 0.5, 1.4, 0.12)} color={WINDOW} outline={0.03} position={[-w * 0.13, 1.15, f + 0.12]} />
        <Part geometry={geo.box(0.05, 1.4, 0.16)} color={look.front} outline={0} position={[-w * 0.13, 1.15, f + 0.13]} />
        <Part geometry={geo.box(0.85, 1.9, 0.14)} color={0x3a2a20} outline={0.04} position={[w / 2 - 0.75, 0.95, f + 0.1]} />
        <Part geometry={geo.box(0.85, 0.3, 0.14)} color={WINDOW} outline={0.02} position={[w / 2 - 0.75, 2.08, f + 0.1]} />
        <Part geometry={geo.box(Math.min(w - 0.5, 3), 0.56, 0.1)} color={0xfff8e7} outline={0.03} position={[-0.25, 2.5, f + 0.16]} />
        <mesh position={[-0.25, 2.5, f + 0.22]}>
          <planeGeometry args={[Math.min(w - 0.6, 2.9), 0.5]} />
          <meshBasicMaterial map={fascia} toneMapped={false} />
        </mesh>
        </>
      )}
      {/* a lantern over the door, and a sign hung out over the street for the pubs and tea rooms */}
      <Lantern x={w / 2 - 0.12} y={1.95} z={f + 0.05} night={night} />
      {(look.kind === "pub" || look.kind === "tea") && <HangingSign sign={hanging} color={look.front} x={-w / 2 + 0.25} y={3.75} z={f} />}
      {/* the shops put a tub of flowers out under the window */}
      {look.kind === "shop" && (
        <group position={[-w * 0.13, 0, f + 0.45]}>
          <Part geometry={geo.box(w * 0.42, 0.45, 0.5)} color={0x6b4426} outline={0.03} position-y={0.22} />
          {Array.from({ length: 4 }, (_, k) => (
            <Part key={k} geometry={geo.sphere(0.2, 8, 6)} color={[0xe03a3e, 0xffd23f, 0xff7eb6, 0xffffff][(k + i) % 4]} outline={0.02} position={[(k - 1.5) * w * 0.1, 0.55, 0]} />
          ))}
        </group>
      )}
      {/* tea rooms put a table out on the cobbles */}
      {look.kind === "tea" && (
        <group position={[-w * 0.13, 0, f + 1.1]}>
          <Part geometry={geo.cyl(0.36, 0.36, 0.06, 10)} color={0xffffff} outline={0.03} position-y={0.72} />
          <Part geometry={geo.cyl(0.05, 0.05, 0.72, 6)} color={IRON} outline={0.02} position-y={0.36} />
          <Part geometry={geo.sphere(0.09, 8, 6)} color={look.front} outline={0.02} position={[0.1, 0.82, 0]} />
          {[-0.62, 0.62].map((x) => (
            <Part key={x} geometry={geo.box(0.34, 0.42, 0.34)} color={0x8a5a33} outline={0.02} position={[x, 0.21, 0]} />
          ))}
        </group>
      )}
    </group>
  );
}

// Bailgate's cobbles: rows of stone setts over a darker bed, laid on the gentle climb to Newport Arch.
const SETT = { w: 0.5, d: 0.34, gap: 0.07 };
const SETT_COLORS = [0xc9bba0, 0xbcae92, 0xd4c7ad];
function Setts() {
  const rows = useMemo(() => {
    const out: [number, number][][] = SETT_COLORS.map(() => []);
    const r = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
    let k = 0;
    for (let z = BAILGATE.z0 + 0.3, row = 0; z < BAILGATE.z1 - 0.2; z += SETT.d + SETT.gap, row++) {
      for (let x = BAILGATE.x0 + 0.3 + (row % 2) * (SETT.w / 2); x < BAILGATE.x1 - 0.3; x += SETT.w + SETT.gap) out[Math.floor(r(++k) * SETT_COLORS.length)].push([x, z]);
    }
    return out;
  }, []);
  return (
    <>
      {rows.map((list, c) => (
        <SettMesh key={c} list={list} color={SETT_COLORS[c]} />
      ))}
    </>
  );
}

function SettMesh({ list, color }: { list: [number, number][]; color: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    list.forEach(([x, z], i) => {
      m.position.set(x, groundY(z) + 0.05, z);
      m.rotation.set(groundTilt(z), 0, 0);
      m.updateMatrix();
      ref.current.setMatrixAt(i, m.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [list]);
  return <instancedMesh ref={ref} args={[geo.box(SETT.w, 0.05, SETT.d), toon(color), list.length]} receiveShadow raycast={() => null} />;
}

// The big timber-framed house on the corner of Castle Square and Bailgate's east side: black-and-white close studding,
// two jettied upper floors under three gables onto the square, rows of leaded windows, and a shop on the ground floor.
// Front at +z.
const PLASTER = 0xf6f1e4;
function TimberHouse({ w, d, font, night }: { w: number; d: number; font: string; night: boolean }) {
  const fascia = useSign("Castle Square Gifts", "#1a1320", font);
  const f = d / 2;
  const floors = [
    { y: 0, h: 2.9, out: 0 },
    { y: 2.9, h: 2.4, out: 0.35 },
    { y: 5.3, h: 2.3, out: 0.7 },
  ];
  const gable = w / 3;
  const top = 7.6;
  return (
    <group>
      {floors.map(({ y, h, out }, n) => (
        <group key={n} position-y={y}>
          <Part geometry={geo.box(w + out * 0.3, h, d + out)} color={PLASTER} outline={0.07} position={[0, h / 2, out / 2]} />
          {/* the studs, close set, and a rail along the top and bottom of each floor */}
          {Array.from({ length: Math.floor(w / 0.42) + 1 }, (_, k) => (
            <Part key={k} geometry={geo.box(0.11, h, 0.05)} color={TIMBER} outline={0} position={[-w / 2 + 0.06 + k * 0.42, h / 2, f + out + 0.03]} />
          ))}
          {[0.06, h - 0.06].map((ry) => (
            <Part key={ry} geometry={geo.box(w + out * 0.3 + 0.04, 0.13, 0.07)} color={TIMBER} outline={0} position={[0, ry, f + out + 0.04]} />
          ))}
          {/* upstairs, a long run of leaded windows under each gable */}
          {n > 0 &&
            [-1, 0, 1].map((g) => (
              <group key={g} position={[g * gable, h / 2 + 0.1, f + out + 0.06]}>
                <Part geometry={geo.box(gable * 0.72, 0.85, 0.06)} color={TIMBER} outline={0.02} />
                <Part geometry={geo.box(gable * 0.66, 0.72, 0.07)} color={WINDOW} outline={0} />
                {[-1, 0, 1].map((k) => (
                  <Part key={k} geometry={geo.box(0.05, 0.72, 0.09)} color={TIMBER} outline={0} position-x={(k * gable) / 5} />
                ))}
              </group>
            ))}
        </group>
      ))}
      {/* three gables onto the square, their bargeboards dark */}
      {[-1, 0, 1].map((g) => (
        <group key={g} position={[g * gable, top + gable * 0.3, 0.35]}>
          <Part geometry={geo.cyl(gable / 1.55, gable / 1.55, d + 0.7, 3)} color={0x4a4038} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.62]} />
          <Part geometry={geo.box(gable * 0.6, gable * 0.36, 0.06)} color={PLASTER} outline={0.02} position={[0, -gable * 0.12, f + 0.36]} />
          <Part geometry={geo.box(0.1, gable * 0.36, 0.08)} color={TIMBER} outline={0} position={[0, -gable * 0.12, f + 0.4]} />
        </group>
      ))}
      <Part geometry={geo.box(0.5, 1.6, 0.6)} color={0x9a5a44} outline={0.04} position={[w / 2 - 0.6, top + 1.6, -0.8]} />
      {/* the shop on the ground floor: two windows either side of the door, the name over them */}
      {[-1, 1].map((sx) => (
        <Part key={sx} geometry={geo.box(w * 0.3, 1.4, 0.1)} color={WINDOW} outline={0.03} position={[sx * w * 0.24, 1.25, f + 0.08]} />
      ))}
      <Part geometry={geo.box(0.95, 2, 0.12)} color={0x3a2a20} outline={0.04} position={[0, 1, f + 0.08]} />
      <Part geometry={geo.box(3.4, 0.5, 0.08)} color={0x1a1320} outline={0.03} position={[0, 2.45, f + 0.1]} />
      <mesh position={[0, 2.45, f + 0.15]}>
        <planeGeometry args={[3.2, 0.44]} />
        <meshBasicMaterial map={fascia} toneMapped={false} />
      </mesh>
      {[-1, 1].map((sx) => (
        <Lantern key={sx} x={sx * 0.75} y={1.9} z={f + 0.05} night={night} />
      ))}
      {/* a bench out on the square */}
      <group position={[-w * 0.3, 0, f + 1]}>
        <Part geometry={geo.box(1.6, 0.1, 0.5)} color={0x8a5a33} outline={0.03} position-y={0.45} />
        <Part geometry={geo.box(1.6, 0.45, 0.08)} color={0x8a5a33} outline={0.03} position={[0, 0.75, -0.22]} />
        {[-0.65, 0.65].map((x) => (
          <Part key={x} geometry={geo.box(0.08, 0.45, 0.5)} color={IRON} outline={0.02} position={[x, 0.22, 0]} />
        ))}
      </group>
    </group>
  );
}

// On Minster Yard's north side, just past the Exchequer Gate: a Tudor house of pale stone with stone-mullioned windows,
// steps up to its door and tall brick chimneys, and beside it a white-rendered Georgian house with a blue door.
const LIMESTONE = 0xcdb98e;
function StoneHouse({ w, d }: { w: number; d: number }) {
  const f = d / 2,
    h = 5.6;
  return (
    <group>
      <Part geometry={geo.box(w, h, d)} color={LIMESTONE} outline={0.08} position-y={h / 2} />
      <group position-y={h + (d / 1.7) * 0.29} rotation-y={Math.PI / 2}>
        <Part geometry={geo.cyl(d / 1.7, d / 1.7, w + 0.2, 3)} color={0x6b6258} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.58]} />
      </group>
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.6, 2.6, 0.7)} color={0x9a4a34} outline={0.05} position={[s * (w / 2 - 0.35), h + 1.6, -0.4]} />
      ))}
      {/* mullioned windows, two on each floor */}
      {[1.6, 4].flatMap((y) =>
        [-1, 1].map((s) => (
          <group key={`${y}${s}`} position={[s * w * 0.27, y, f + 0.04]}>
            <Part geometry={geo.box(1.4, 1.05, 0.08)} color={0xe2d4b0} outline={0.03} />
            <Part geometry={geo.box(1.2, 0.85, 0.09)} color={WINDOW} outline={0} />
            {[-0.3, 0, 0.3].map((x) => (
              <Part key={x} geometry={geo.box(0.07, 0.85, 0.11)} color={0xe2d4b0} outline={0} position-x={x} />
            ))}
            <Part geometry={geo.box(1.2, 0.07, 0.11)} color={0xe2d4b0} outline={0} />
          </group>
        )),
      )}
      {/* the door in its arch, up two steps */}
      <mesh geometry={geo.arches(1.5, 2.6, 0.2, [[0, 0.9, 1.6]])} material={toon(0xe2d4b0)} position={[0, 0, f + 0.1]} />
      <Part geometry={geo.box(0.9, 2.05, 0.06)} color={0x3a2a20} outline={0.03} position={[0, 1.02, f + 0.03]} />
      {[0, 1].map((k) => (
        <Part key={k} geometry={geo.box(1.8 - k * 0.4, 0.18, 0.9 - k * 0.35)} color={0xb8a98a} outline={0.03} position={[0, 0.09 + k * 0.18, f + 0.45 - k * 0.17]} />
      ))}
    </group>
  );
}
function WhiteHouse({ w, d }: { w: number; d: number }) {
  const f = d / 2,
    h = 6.4;
  return (
    <group>
      <Part geometry={geo.box(w, h, d)} color={0xf4f1ea} outline={0.08} position-y={h / 2} />
      <Part geometry={geo.box(w + 0.1, 0.18, d + 0.2)} color={SASH} outline={0.03} position-y={h - 0.3} />
      <group position-y={h + (d / 1.8) * 0.275 - 0.05} rotation-y={Math.PI / 2}>
        <Part geometry={geo.cyl(d / 1.8, d / 1.8, w, 3)} color={0x5b6b7a} outline={0.06} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
      </group>
      <Part geometry={geo.box(0.5, 1.4, 0.6)} color={0x9a5a44} outline={0.04} position={[w / 2 - 0.4, h + 1.1, 0]} />
      {[1.5, 3.4, 5.2].flatMap((y) =>
        [-1, 1].map((s) => (y === 1.5 && s > 0 ? null : <Sash key={`${y}${s}`} x={s * w * 0.24} y={y} z={f + 0.04} w={0.6} h={y > 5 ? 0.75 : 0.95} />)),
      )}
      {/* the blue front door with a fanlight over it */}
      <Part geometry={geo.box(0.85, 1.9, 0.08)} color={0x2b59c3} outline={0.03} position={[w * 0.24, 0.95, f + 0.05]} />
      <Part geometry={geo.box(0.85, 0.3, 0.08)} color={WINDOW} outline={0.02} position={[w * 0.24, 2.08, f + 0.05]} />
      <Part geometry={geo.box(1.15, 0.12, 0.25)} color={SASH} outline={0.02} position={[w * 0.24, 2.3, f + 0.12]} />
    </group>
  );
}

// Bailgate: the old street running north from Castle Square between the castle and the cathedral, climbing
// gently to Newport Arch. Cobbled, lined with Georgian and Tudor fronts, pubs, tea rooms and little shops; and the
// buildings along Castle Square's north side and by the Exchequer Gate on Minster Yard.
export default function Bailgate({ font }: { font: string }) {
  const night = usePlay((s) => s.night);
  return (
    <group>
      <Setts />
      {[-1, 1].flatMap((side) =>
        SHOPS.filter((o) => o.side === side).map((o, i) => (
          <BailgateShop key={`${o.x},${o.z}`} at={{ x: o.x, z: o.z, w: o.len, d: o.deep, rot: (-side * Math.PI) / 2 }} look={LOOKS[side][i]} i={i} font={font} night={night} />
        )),
      )}
      {SQUARE_FRONTS.map((b, i) => {
        const w = b.x1 - b.x0,
          z = b.front - b.d / 2,
          x = (b.x0 + b.x1) / 2;
        const look = SQUARE_LOOKS[b.id];
        if (look) return <BailgateShop key={b.id} at={{ x, z, w, d: b.d, rot: 0 }} look={look} i={i} font={font} night={night} />;
        const C = { "timber-house": TimberHouse, "yard-stone": StoneHouse, "yard-white": WhiteHouse }[b.id]!;
        return (
          <group key={b.id} position={[x, groundY(b.front - b.d), z]}>
            <C w={w} d={b.d} font={font} night={night} />
          </group>
        );
      })}
      <NamePlate text="Bailgate" font={font} position={[-5.9, groundY(CLOSE.z0 + 1.6), CLOSE.z0 + 1.6]} />
    </group>
  );
}

// The Magna Carta: a red-brick Georgian pub on the corner at the top of Steep Hill, as in real Lincoln: three
// storeys under a slate roof, bay windows on the first floor, and a black-and-white painted pub frontage with white
// pilasters on the ground floor. Its front door opens onto Castle Square; its back looks down the hill, so the
// camera coming up Steep Hill sees a painted frontage and the name there too.
const HANG: Record<string, string> = { "magna-carta": "The Magna\nCarta", "white-hart": "White Hart\nHotel", "lion-and-snake": "Lion and\nSnake" };
export function Pub({ p, font }: { p: Place; font: string }) {
  const night = usePlay((s) => s.night);
  const fascia = useSign(p.name.replace(/^The /, "").toUpperCase(), "#1a1320", font);
  const hanging = useSign(HANG[p.id] ?? p.name, "#1a1320", font);
  const front = 0x1a1320;
  // the ground climbs to the north (the front), so the floor sits at the square's level on a plinth
  const y = (dz: number) => groundY(p.z + dz * Math.cos(p.rot)) - groundY(p.z);
  const floor = Math.max(y(p.d / 2), y(-p.d / 2)),
    low = Math.min(y(p.d / 2), y(-p.d / 2)) - 0.3;
  const w = p.w,
    d = p.d,
    h = p.h,
    f = d / 2;
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(w + 0.2, floor - low, d + 0.2)} color={0xb3a68a} outline={0.05} position-y={(floor + low) / 2} />
      <group position-y={floor}>
        <Part geometry={geo.box(w, h, d)} color={p.wall} outline={0.08} position-y={h / 2} />
        <Part geometry={geo.box(w + 0.15, 0.2, d + 0.15)} color={0x1a1320} outline={0.03} position-y={GROUND + 0.1} />
        <Part geometry={geo.box(w + 0.2, 0.18, d + 0.2)} color={SASH} outline={0.03} position-y={h - 0.09} />
        <group position-y={h + (d / 1.6) * 0.275} rotation-y={Math.PI / 2}>
          <Part geometry={geo.cyl(d / 1.6, d / 1.6, w + 0.3, 3)} color={p.roof} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
        </group>
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.box(0.8, 1.8, 1)} color={0x9a4a34} outline={0.04} position={[s * (w / 2 - 0.3), h + 1.7, 0]} />
        ))}
        {/* the first floor's bay windows and the sash windows above, on both faces */}
        {[0, Math.PI].map((r) => (
          <group key={r} rotation-y={r}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 2.2, GROUND + 1.3, f + 0.25]}>
                <Part geometry={geo.box(1.7, 1.5, 0.5)} color={front} outline={0.04} />
                <Part geometry={geo.box(1.4, 1.2, 0.52)} color={WINDOW} outline={0} />
                {[-0.35, 0.35].map((x) => (
                  <Part key={x} geometry={geo.box(0.06, 1.2, 0.56)} color={front} outline={0} position-x={x} />
                ))}
              </group>
            ))}
            {[-2.2, 0, 2.2].map((x) => (
              <Sash key={x} x={x} y={h - 1.1} z={f + 0.04} w={0.75} h={1} />
            ))}
            <Sash x={0} y={GROUND + 1.3} z={f + 0.04} w={0.75} h={1.1} />
          </group>
        ))}
        {/* the same painted frontage on both faces: the door onto the square and the windows down the hill */}
        {[0, Math.PI].map((r) => (
          <group key={r} rotation-y={r}>
            <Part geometry={geo.box(w - 0.4, GROUND - 0.2, 0.12)} color={front} outline={0.04} position={[0, (GROUND - 0.2) / 2, f + 0.06]} />
            {[-3.6, -0.75, 0.75, 3.6].map((x) => (
              <Part key={x} geometry={geo.box(0.22, GROUND - 0.2, 0.18)} color={SASH} outline={0.02} position={[x, (GROUND - 0.2) / 2, f + 0.1]} />
            ))}
            {[-1, 1].map((s) => (
              <Part key={s} geometry={geo.box(2.1, 1.4, 0.12)} color={WINDOW} outline={0.03} position={[s * 2.3, 1.2, f + 0.12]} />
            ))}
            {r === 0 ? (
              <>
                <Part geometry={geo.box(1.1, 2, 0.14)} color={0x3a2a20} outline={0.04} position={[0, 1, f + 0.12]} />
                <Part geometry={geo.box(1.1, 0.3, 0.14)} color={WINDOW} outline={0.02} position={[0, 2.2, f + 0.12]} />
                {[-1, 1].map((s) => (
                  <Lantern key={s} x={s * 1} y={1.75} z={f + 0.1} night={night} />
                ))}
              </>
            ) : (
              <Part geometry={geo.box(1.1, 1.4, 0.12)} color={WINDOW} outline={0.03} position={[0, 1.2, f + 0.12]} />
            )}
            <Part geometry={geo.box(w - 0.8, 0.6, 0.1)} color={0x1a1320} outline={0.03} position={[0, 2.52, f + 0.16]} />
            <mesh position={[0, 2.52, f + 0.22]}>
              <planeGeometry args={[4.2, 0.56]} />
              <meshBasicMaterial map={fascia} toneMapped={false} />
            </mesh>
          </group>
        ))}
        {/* ground-floor windows along the west side (local +x, as the pub is turned to face north), onto the top of Steep Hill,
            and the pub sign on its bracket at the corner, readable from the hill and the square */}
        <group position={[w / 2 + 0.02, 0, 0]} rotation-y={Math.PI / 2}>
          {[-1.4, 1.4].map((x) => (
            <group key={x}>
              <Sash x={x} y={GROUND + 1.3} z={0} />
              <Sash x={x} y={p.h - 1.1} z={0} />
              <Part geometry={geo.box(1.1, 1.2, 0.12)} color={WINDOW} outline={0.03} position={[x, 1.3, 0.04]} />
            </group>
          ))}
          <HangingSign sign={hanging} color={0x1a1320} x={-2.4} y={3.75} z={0} />
        </group>
        {/* benches out on the square either side of the door */}
        {(p.id === "magna-carta" ? [-1, 1] : []).map((s) => (
          <group key={s} position={[s * 2.7, 0, f + 1.3]}>
            <Part geometry={geo.box(1.8, 0.1, 0.7)} color={0x8a5a33} outline={0.03} position-y={0.72} />
            {[-1, 1].map((sz) => (
              <Part key={sz} geometry={geo.box(1.8, 0.08, 0.3)} color={0x8a5a33} outline={0.02} position={[0, 0.42, sz * 0.62]} />
            ))}
            {[-0.75, 0.75].map((x) => (
              <Part key={x} geometry={geo.box(0.1, 0.72, 1.4)} color={0x6b4426} outline={0.02} position={[x, 0.36, 0]} />
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
