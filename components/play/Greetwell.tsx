"use client";

import type { Place } from "./places";
import { useEffect } from "react";
import { EXTRA_BOXES, GREETWELL } from "./colliders";
import { Part, geo, STONE, STONE_DARK, WINDOW, LAMP } from "./toon";
import { Strip } from "./terrain";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";

// Greetwell Road's way on north from the top of Lindum Hill to the map's edge, with HMP Lincoln on its east side and
// Lincoln County Hospital on its west. Both are stylised and made up, not copies of the real buildings, and kept plain:
// the prison is a wall, a gate and towers seen from the road, the hospital a recognisable block with an ambulance bay
// and a helipad on the roof. Each place's front faces the road (turned by rot).
const TARMAC = 0x6b6573;
const PAVEMENT = 0xe8dcc2;
const DARK = 0x3a3f4a;

export function GreetwellRoad() {
  const g = GREETWELL;
  const w = g.x1 - g.x0,
    d = g.z1 - g.z0,
    cx = (g.x0 + g.x1) / 2,
    cz = (g.z0 + g.z1) / 2;
  const dashes = Array.from({ length: Math.floor(d / 4) }, (_, i) => g.z1 - 4 - i * 4);
  return (
    <>
      <Strip w={w} d={d} color={TARMAC} x={cx} z={cz} y={0.16} raycast={() => null} />
      {dashes.map((z) => (
        <Strip key={z} w={0.22} d={1.8} color={0xfff8e7} x={cx} z={z} y={0.17} raycast={() => null} />
      ))}
      <Strip w={w} d={2.4} color={PAVEMENT} x={cx} z={g.z0 + 1.2} y={0.17} raycast={() => null} />
    </>
  );
}

// HMP Lincoln: a high brick wall right round, a gatehouse on the road side with the gate shut, a long red-brick wing
// inside under a slate roof, and a watch tower at each back corner. Nothing more than that.
export function Prison({ p, font }: { p: Place; font: string }) {
  const sign = useSign("HMP Lincoln", "#2b2633", font);
  const hw = p.w / 2,
    hd = p.d / 2;
  const roof = useRoof(7.4, 1.8, 20.8);
  const WALL = 0x9b8b7a;
  const WH = 3.6;
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(p.w, 0.06, p.d)} color={0x9a948a} outline={0} shadow={false} position-y={0.03} />
      {/* the wall: back and sides, and the front either side of the gate */}
      <Part geometry={geo.box(p.w, WH, 0.8)} color={WALL} outline={0.05} position={[0, WH / 2, -hd + 0.4]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.8, WH, p.d)} color={WALL} outline={0.05} position={[s * (hw - 0.4), WH / 2, 0]} />
      ))}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(hw - 2.5 - 2.8, WH, 0.8)} color={WALL} outline={0.05} position={[s * ((hw + 5.3) / 2), WH / 2, hd - 0.4]} />
      ))}
      {/* the gatehouse: a tower either side of the gate, a lintel over it with the name, the gate itself shut */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.9, 0, hd - 1.4]}>
          <Part geometry={geo.box(2.8, 6, 2.8)} color={0xa9553d} outline={0.05} position-y={3} />
          <Part geometry={geo.box(3.2, 0.3, 3.2)} color={STONE_DARK} outline={0.03} position-y={6.1} />
          <Part geometry={geo.box(0.9, 1, 0.12)} color={WINDOW} outline={0.03} position={[0, 4.4, 1.46]} />
        </group>
      ))}
      <Part geometry={geo.box(5.2, 2.2, 2.8)} color={0xa9553d} outline={0.05} position={[0, 4.9, hd - 1.4]} />
      <Part geometry={geo.box(4.6, 3.4, 0.2)} color={DARK} outline={0.03} position={[0, 1.7, hd - 0.9]} />
      <Sign map={sign} w={4.6} h={0.8} position={[0, 4.9, hd + 0.02]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.sphere(0.2, 8, 6)} color={LAMP} outline={0} shadow={false} position={[s * 2.8, 3.8, hd + 0.4]} />
      ))}
      {/* the cell wing inside, with a slate roof, rows of small windows, and a ventilation turret on the ridge */}
      <group position={[0, 0, -2.5]}>
        <Part geometry={geo.box(20, 6.5, 7)} color={0xa9553d} outline={0.06} position-y={3.25} />
        <Part geometry={roof} color={p.roof} outline={0.05} position-y={6.5} />
        <Part geometry={geo.box(1.8, 1.8, 1.8)} color={STONE} outline={0.04} position-y={8.2} />
        <Part geometry={geo.cone(1.4, 1.3, 4)} color={p.roof} outline={0.04} position-y={9.7} rotation-y={Math.PI / 4} />
        {[-8, -5.4, -2.8, -0.2, 2.4, 5, 7.6].flatMap((x) =>
          [2, 4.4].map((y) => <Part key={`${x},${y}`} geometry={geo.box(0.6, 0.9, 0.12)} color={WINDOW} outline={0.02} position={[x, y, 3.52]} />),
        )}
      </group>
      {/* a watch tower at each back corner, standing a little out from the wall */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (hw - 0.4), 0, -hd + 0.4]}>
          <Part geometry={geo.box(2.4, 8, 2.4)} color={WALL} outline={0.05} position-y={4} />
          <Part geometry={geo.box(3.4, 1.7, 3.4)} color={STONE_DARK} outline={0.05} position-y={8.9} />
          <Part geometry={geo.box(3.5, 0.9, 3.5)} color={WINDOW} outline={0.03} position-y={8.9} />
          <Part geometry={geo.box(3.8, 0.3, 3.8)} color={DARK} outline={0.04} position-y={9.9} />
        </group>
      ))}
      {/* the pavement outside the gate */}
      <Part geometry={geo.box(p.w, 0.05, 2.4)} color={PAVEMENT} outline={0} shadow={false} position={[0, 0.03, hd + 1.2]} />
    </group>
  );
}

// Lincoln County Hospital: a low entrance block with glass doors under a canopy, a taller ward block behind it with
// a helipad on its roof and a green cross on its face, and an ambulance bay under its own canopy at one end of the front.
const BAY_X = -10; // the ambulance bay's place along the front
export function Hospital({ p, font }: { p: Place; font: string }) {
  const sign = useSign("Lincoln County Hospital", "#2b2633", font);
  const hd = p.d / 2;
  const GREEN = 0x2f9e5b;
  // the ambulance waiting in the bay is solid
  useEffect(() => {
    const id = `${p.id}-ambulance`;
    // local (BAY_X, hd + 1.6) turned by rot (a quarter turn east): local z is world x, local x is world -z
    const cx = p.x + hd + 1.6,
      cz = p.z - BAY_X * Math.sin(p.rot);
    EXTRA_BOXES.set(id, { x0: cx - 1.6, x1: cx + 1.6, z0: cz - 0.8, z1: cz + 0.8 });
    return () => void EXTRA_BOXES.delete(id);
  }, [p, hd]);
  const podiumH = 4.2;
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      {/* the ward block at the back, and the lower entrance block in front of it */}
      <Part geometry={geo.box(22, p.h, 10)} color={p.wall} outline={0.06} position={[0, p.h / 2, -6]} />
      <Part geometry={geo.box(p.w, podiumH, 12)} color={p.wall} outline={0.06} position={[0, podiumH / 2, hd - 6]} />
      <Part geometry={geo.box(p.w + 0.4, 0.3, 12.4)} color={p.roof} outline={0.04} position={[0, podiumH + 0.15, hd - 6]} />
      <Part geometry={geo.box(22.4, 0.3, 10.4)} color={p.roof} outline={0.04} position={[0, p.h + 0.15, -6]} />
      {/* windows: a glass band across the front of the entrance block, rows up the ward block */}
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(9, 1.5, 0.12)} color={WINDOW} outline={0.03} position={[s * 9.5, 2.2, hd + 0.02]} />
      ))}
      {[-9.5, -6.5, -3.5, -0.5, 2.5, 5.5, 8.5].flatMap((x) =>
        [5.8, 7.9].map((y) => <Part key={`${x},${y}`} geometry={geo.box(1.7, 1.1, 0.12)} color={WINDOW} outline={0.02} position={[x, y, -0.98]} />),
      )}
      {[-1, 1].map((s) =>
        [-9, -6, -3].flatMap((z) =>
          [2.8, 5.8, 7.9].map((y) => <Part key={`${s},${z},${y}`} geometry={geo.box(0.12, 1.1, 1.7)} color={WINDOW} outline={0.02} position={[s * 11.02, y, z]} />),
        ),
      )}
      {/* the main entrance: glass doors under a canopy on posts, the name above */}
      <Part geometry={geo.box(3.2, 2.6, 0.14)} color={WINDOW} outline={0.03} position={[0, 1.4, hd + 0.03]} />
      <Part geometry={geo.box(6.4, 0.3, 2.8)} color={STONE} outline={0.04} position={[0, 3.2, hd + 1.4]} />
      {[-1, 1].map((s) => (
        <Part key={s} geometry={geo.box(0.22, 3.1, 0.22)} color={STONE_DARK} outline={0.03} position={[s * 2.9, 1.55, hd + 2.6]} />
      ))}
      <Sign map={sign} w={6.2} h={0.7} position={[0, 3.85, hd + 0.03]} />
      {/* the green cross on the ward block's face */}
      <Part geometry={geo.box(2.8, 0.8, 0.14)} color={GREEN} outline={0.03} position={[7, 6.9, -0.96]} />
      <Part geometry={geo.box(0.8, 2.8, 0.14)} color={GREEN} outline={0.03} position={[7, 6.9, -0.96]} />
      {/* the ambulance bay: a yellow-edged canopy out over the pavement, an ambulance waiting under it */}
      <group position={[BAY_X, 0, hd]}>
        <Part geometry={geo.box(7, 0.3, 2.8)} color={0xdfe3e6} outline={0.04} position={[0, 3.4, 1.4]} />
        <Part geometry={geo.box(7, 0.4, 0.14)} color={0xf2d21b} outline={0.02} position={[0, 3.35, 2.85]} />
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.box(0.22, 3.3, 0.22)} color={STONE_DARK} outline={0.03} position={[s * 3.3, 1.65, 2.6]} />
        ))}
        <Part geometry={geo.box(3.4, 0.05, 3.2)} color={0x7d7885} outline={0} shadow={false} position={[0, 0.03, 1.6]} />
        <group position={[0, 0, 1.6]} rotation-y={Math.PI / 2}>
          <Part geometry={geo.box(3.2, 1.7, 1.5)} color={0xf4f1ea} outline={0.04} position-y={1.05} />
          <Part geometry={geo.box(1, 1.1, 1.52)} color={WINDOW} outline={0.03} position={[1.15, 1.35, 0]} />
          <Part geometry={geo.box(3.22, 0.3, 1.52)} color={0xf2d21b} outline={0.02} position-y={0.75} />
          <Part geometry={geo.box(0.4, 0.2, 0.8)} color={0x2b59c3} outline={0.02} position={[0.6, 2, 0]} />
        </group>
      </group>
      {/* the helipad on the ward block's roof: a ring, a pad and a white H */}
      <group position={[4, p.h + 0.3, -6]}>
        <Part geometry={geo.cyl(4.2, 4.2, 0.2, 32)} color={0xf2d21b} outline={0.03} position-y={0.1} />
        <Part geometry={geo.cyl(3.7, 3.7, 0.26, 32)} color={0x4a5560} outline={0} shadow={false} position-y={0.12} />
        <Part geometry={geo.box(0.6, 0.06, 3)} color={0xffffff} outline={0} shadow={false} position={[-0.9, 0.28, 0]} />
        <Part geometry={geo.box(0.6, 0.06, 3)} color={0xffffff} outline={0} shadow={false} position={[0.9, 0.28, 0]} />
        <Part geometry={geo.box(1.8, 0.06, 0.6)} color={0xffffff} outline={0} shadow={false} position={[0, 0.28, 0]} />
      </group>
      {/* the pavement out front */}
      <Part geometry={geo.box(p.w, 0.05, 3.2)} color={PAVEMENT} outline={0} shadow={false} position={[0, 0.03, hd + 1.6]} />
    </group>
  );
}
