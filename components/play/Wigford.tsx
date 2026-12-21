import { useEffect, useMemo } from "react";
import type { Place } from "./places";
import { Part, geo, signTexture, STONE, STONE_DARK, WINDOW } from "./toon";
import { placeEvents } from "./store";

const DOOR = 0x4a3326;
const BELFRY = 0x3a3340;

// Wigford's two churches, St Mary le Wigford and St Peter at Gowts, on the south road: a stone nave with a pitched
// roof along the street and a square tower at one end, long-and-short quoins up its corners, pairs of belfry openings
// at the top and a small cap. Stylised: the real ones are bigger and more broken up, but the Saxon towers are the point.
// The front (local +z) faces the road; the tower is at the north end (local -x).
export function Church({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture(p.name, "#4d4257", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const tw = 2.6, // the tower's width
    th = p.h + 4.2, // and height
    nw = p.w - tw, // the nave's length
    nx = tw / 2, // its centre, east of the tower's
    nd = p.d - 0.6,
    r = nd / 1.6;
  const caps = p.id === "st-peter-gowts";
  const quoins = [0.5, 1.9, 3.3, 4.7, 6.1, 7.5].filter((y) => y < th - 0.6);
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      {/* the nave, and its roof */}
      <Part geometry={geo.box(nw, 0.3, nd + 0.3)} color={STONE_DARK} outline={0.04} position={[nx, 0.15, 0]} />
      <Part geometry={geo.box(nw, p.h, nd)} color={p.wall} outline={0.07} position={[nx, p.h / 2, 0]} />
      <group position={[nx, p.h + (nd / 1.6) * 0.275, 0]} rotation-y={Math.PI / 2}>
        <Part geometry={geo.cyl(r, r, nw + 0.3, 3)} color={p.roof} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
      </group>
      {/* tall round-headed windows along the nave's front, and the south door, off centre */}
      {[-1.4, 0.4, 2.2].map((x) => (
        <group key={x} position={[nx + x - 0.2, 0, nd / 2 + 0.03]}>
          <Part geometry={geo.box(0.7, 1.7, 0.1)} color={WINDOW} outline={0.03} position-y={1.9} />
          <Part geometry={geo.cyl(0.35, 0.35, 0.1, 12)} color={WINDOW} outline={0.03} position-y={2.75} rotation-x={Math.PI / 2} />
        </group>
      ))}
      <Part geometry={geo.box(1.1, 1.9, 0.14)} color={DOOR} outline={0.04} position={[nx + nw / 2 - 0.9, 0.95, nd / 2 + 0.05]} />
      <Part geometry={geo.box(1.5, 0.2, 0.3)} color={STONE_DARK} outline={0.03} position={[nx + nw / 2 - 0.9, 2.05, nd / 2 + 0.1]} />
      {/* the tower, with a long-and-short stone quoin up each corner */}
      <Part geometry={geo.box(tw + 0.2, 0.5, tw + 0.2)} color={STONE_DARK} outline={0.04} position={[-p.w / 2 + tw / 2, 0.25, 0]} />
      <Part geometry={geo.box(tw, th, tw)} color={STONE} outline={0.07} position={[-p.w / 2 + tw / 2, th / 2, 0]} />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].flatMap((sz) =>
          quoins.map((y, i) => (
            <Part key={`${sx}${sz}${y}`} geometry={geo.box(i % 2 ? 0.5 : 0.3, 1.2, i % 2 ? 0.3 : 0.5)} color={STONE_DARK} outline={0.02} position={[-p.w / 2 + tw / 2 + sx * (tw / 2 - 0.12), y + 0.6, sz * (tw / 2 - 0.12)]} />
          )),
        ),
      )}
      {/* a slit window low down, pairs of belfry openings under the top */}
      <Part geometry={geo.box(0.22, 1.1, 0.1)} color={BELFRY} outline={0.02} position={[-p.w / 2 + tw / 2, 3.2, tw / 2 + 0.03]} />
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((rot) => (
        <group key={rot} position={[-p.w / 2 + tw / 2, 0, 0]} rotation-y={rot}>
          {[-0.4, 0.4].map((x) => (
            <Part key={x} geometry={geo.box(0.34, 1, 0.1)} color={BELFRY} outline={0.02} position={[x, th - 1, tw / 2 + 0.03]} />
          ))}
        </group>
      ))}
      <Part geometry={geo.box(tw + 0.3, 0.25, tw + 0.3)} color={STONE_DARK} outline={0.04} position={[-p.w / 2 + tw / 2, th + 0.1, 0]} />
      {caps ? (
        <Part geometry={geo.cone(tw * 0.75, 1.6, 4)} color={p.roof} outline={0.05} position={[-p.w / 2 + tw / 2, th + 1, 0]} rotation-y={Math.PI / 4} />
      ) : (
        [-1, 1].flatMap((sx) =>
          [-1, 0, 1].map((k) => (
            <Part key={`${sx}${k}`} geometry={geo.box(0.4, 0.5, 0.4)} color={STONE} outline={0.03} position={[-p.w / 2 + tw / 2 + sx * (tw / 2 - 0.2), th + 0.5, k * 0.85]} />
          ))
        )
      )}
      {/* the name, over the door */}
      <mesh position={[nx + nw / 2 - 0.9, 3.05, nd / 2 + 0.06]}>
        <planeGeometry args={[2.4, 0.6]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}

const AWNINGS = [0xc23b3b, 0x2f7f5b, 0xd8a13a, 0x3b6fb0];

// Lincoln Central Market, as a covered market hall: a brick hall with a pitched roof, a wide arched entrance on the road
// side and stall awnings in four colours along the front. Stylised: a generic market hall, not a copy of the real one.
// The front (local +z) faces the road.
export function MarketHall({ p, font }: { p: Place; font: string }) {
  const sign = useMemo(() => signTexture(p.name, "#8a3b2e", font), [p, font]);
  useEffect(() => () => sign.dispose(), [sign]);
  const r = p.d / 1.6;
  const n = 4,
    step = (p.w - 1.4) / n;
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(p.w + 0.3, 0.3, p.d + 0.3)} color={STONE_DARK} outline={0.04} position-y={0.15} />
      <Part geometry={geo.box(p.w, p.h, p.d)} color={p.wall} outline={0.08} position-y={p.h / 2} />
      <Part geometry={geo.box(p.w + 0.2, 0.25, p.d + 0.2)} color={STONE} outline={0.03} position-y={p.h - 0.1} />
      <group position-y={p.h + (p.d / 1.6) * 0.275} rotation-y={Math.PI / 2}>
        <Part geometry={geo.cyl(r, r, p.w + 0.3, 3)} color={p.roof} outline={0.07} rotation-x={-Math.PI / 2} scale={[1, 1, 0.55]} />
      </group>
      {/* the arched entrance in the middle */}
      <Part geometry={geo.box(2.4, 2.6, 0.14)} color={DOOR} outline={0.04} position={[0, 1.3, p.d / 2 + 0.05]} />
      <Part geometry={geo.cyl(1.2, 1.2, 0.14, 14)} color={DOOR} outline={0.04} position={[0, 2.6, p.d / 2 + 0.05]} rotation-x={Math.PI / 2} />
      {/* stalls under striped awnings either side, with goods on the counters */}
      {Array.from({ length: n }, (_, i) => {
        const x = -p.w / 2 + 0.7 + step * (i + 0.5);
        if (Math.abs(x) < 1.7) return null;
        return (
          <group key={i} position={[x, 0, p.d / 2 + 0.7]}>
            <Part geometry={geo.box(step - 0.3, 0.12, 1.3)} color={AWNINGS[i % 4]} outline={0.03} position-y={2.1} rotation-x={0.25} />
            <Part geometry={geo.box(step - 0.5, 0.8, 0.7)} color={0x6b4f36} outline={0.03} position={[0, 0.4, 0.1]} />
            <Part geometry={geo.box(step - 0.7, 0.2, 0.5)} color={AWNINGS[(i + 2) % 4]} outline={0.02} position={[0, 0.9, 0.1]} />
          </group>
        );
      })}
      {/* the name, over the entrance */}
      <mesh position={[0, p.h - 0.9, p.d / 2 + 0.14]}>
        <planeGeometry args={[4.2, 0.9]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}
