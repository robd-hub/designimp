"use client";

import type { Place } from "./places";
import { useEffect } from "react";
import { EXTRA_BOXES } from "./colliders";
import { Part, geo, STONE, STONE_DARK, WINDOW } from "./toon";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";

const BRICK_DARK = 0x8c4331;
const DOOR = 0x3a2f3f;
const GREEN = 0x7a6a45;
const TRACK = 0x564a32;

// The Museum of Lincolnshire Life: a long Victorian barracks in red brick with a slate roof, a gabled middle bay with
// the round-headed doorway under a bellcote, two floors of tall windows either side, and a little forecourt in front
// with a First World War tank, nodding to Lincoln's part in inventing it. The front faces +z (turned east by rot).
// Stylised, and not a copy of the real building.
export function MuseumLife({ p, font }: { p: Place; font: string }) {
  const sign = useSign(p.name, "#2b2633", font);
  const hw = p.w / 2,
    hd = p.d / 2;
  const roof = useRoof(p.d + 0.8, 1.9, p.w + 0.8);
  const gable = useRoof(3.6, 1.5, 1.6);
  // the tank is solid; the building itself is blocked as a place
  useEffect(() => {
    const id = `${p.id}-tank`;
    const cx = p.x + hd + 1.8,
      cz = p.z + 3.6;
    EXTRA_BOXES.set(id, { x0: cx - 0.95, x1: cx + 0.95, z0: cz - 1.45, z1: cz + 1.45 });
    return () => void EXTRA_BOXES.delete(id);
  }, [p, hd]);
  const wy = 0.6; // plinth height
  const bays = [-4.2, -2.4, 2.4, 4.2];
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(p.w + 0.3, wy, p.d + 0.3)} color={STONE_DARK} outline={0.05} position-y={wy / 2} />
      <Part geometry={geo.box(p.w, p.h - wy, p.d)} color={p.wall} outline={0.06} position-y={wy + (p.h - wy) / 2} />
      {/* string course between the floors, and a stone eaves band */}
      <Part geometry={geo.box(p.w + 0.12, 0.2, p.d + 0.12)} color={STONE} outline={0.03} position-y={3.4} />
      <Part geometry={geo.box(p.w + 0.3, 0.25, p.d + 0.3)} color={STONE} outline={0.03} position-y={p.h + 0.1} />
      {/* the slate roof, ridge along the length, with a chimney each end */}
      <Part geometry={roof} color={p.roof} outline={0.05} position-y={p.h + 0.2} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.7, 1.8, 0.7)} color={BRICK_DARK} outline={0.04} position={[s * (hw - 1), p.h + 1.3, 0]} />
      ))}
      {/* the front: tall windows on both floors, in the side bays */}
      {bays.map((x) => (
        <group key={x}>
          <Part geometry={geo.box(0.9, 1.5, 0.12)} color={WINDOW} outline={0.03} position={[x, 1.9, hd + 0.02]} />
          <Part geometry={geo.box(1.2, 0.18, 0.2)} color={STONE} outline={0.02} position={[x, 1.1, hd + 0.08]} />
          <Part geometry={geo.box(0.9, 1.3, 0.12)} color={WINDOW} outline={0.03} position={[x, 4.4, hd + 0.02]} />
          <Part geometry={geo.box(1.2, 0.18, 0.2)} color={STONE} outline={0.02} position={[x, 3.7, hd + 0.08]} />
        </group>
      ))}
      {/* the middle bay: a brick projection with a gable, the round-headed doorway and a bellcote on the ridge */}
      <Part geometry={geo.box(3.6, p.h - wy, 0.8)} color={p.wall} outline={0.05} position={[0, wy + (p.h - wy) / 2, hd + 0.4]} />
      <Part geometry={gable} color={p.roof} outline={0.04} position={[0, p.h + 0.2, hd + 0.4]} rotation-y={0} />
      <Part geometry={geo.box(2.1, 2.9, 0.18)} color={STONE} outline={0.03} position={[0, wy + 1.45, hd + 0.85]} />
      <Part geometry={geo.arches(1.5, 2.5, 0.2, [[0, 1.5, 1.7]])} color={DOOR} outline={0.03} position={[0, wy, hd + 0.9]} />
      <Part geometry={geo.box(1.4, 1.6, 0.12)} color={WINDOW} outline={0.03} position={[0, 4.4, hd + 0.82]} />
      <Part geometry={geo.box(1.7, 0.2, 0.2)} color={STONE} outline={0.02} position={[0, 3.55, hd + 0.88]} />
      <Part geometry={geo.box(0.8, 1.1, 0.8)} color={STONE} outline={0.04} position={[0, p.h + 1.9, 0]} />
      <Part geometry={geo.cone(0.7, 0.9, 4)} color={p.roof} outline={0.04} position={[0, p.h + 2.9, 0]} rotation-y={Math.PI / 4} />
      <Sign map={sign} w={3.2} h={0.6} position={[0, 3.85, hd + 0.92]} />
      {/* the sides and back: plain brick with a few windows */}
      {[-1, 1].map((s) =>
        [-2, 0, 2].map((z) => (
          <group key={`${s},${z}`}>
            <Part geometry={geo.box(0.12, 1.4, 0.8)} color={WINDOW} outline={0.03} position={[s * (hw + 0.02), 1.9, z]} />
            <Part geometry={geo.box(0.12, 1.2, 0.8)} color={WINDOW} outline={0.03} position={[s * (hw + 0.02), 4.4, z]} />
          </group>
        )),
      )}
      {/* the forecourt: the tank on a gravel pad */}
      <Part geometry={geo.box(p.w - 1, 0.04, 3)} color={0xb8ab90} outline={0} position={[0, 0.03, hd + 2]} shadow={false} />
      <group position={[-3.6, 0, hd + 1.8]} scale={0.5}>
        {[-1, 1].map((sz) => (
          <Part key={sz} geometry={geo.tankSide()} color={TRACK} outline={0.06} position={[0, 1, sz * 1.05]} />
        ))}
        <Part geometry={geo.box(4, 1.5, 1.5)} color={GREEN} outline={0.06} position={[0, 1.05, 0]} />
        <Part geometry={geo.box(1, 0.55, 1.2)} color={GREEN} outline={0.05} position={[1.2, 2.05, 0]} />
      </group>
    </group>
  );
}
