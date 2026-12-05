"use client";

import type { Place } from "./places";
import { GREETWELL } from "./colliders";
import { Part, geo, STONE, STONE_DARK, WINDOW, LAMP } from "./toon";
import { Strip } from "./terrain";
import { placeEvents } from "./store";
import { Sign, useRoof, useSign } from "./MoreLandmarks";

// Greetwell Road's way on north from the top of Lindum Hill to the map's edge, with HMP Lincoln on its east side.
// The prison is stylised and made up, not a copy of the real one, and kept plain: a Victorian wall, a gatehouse and
// cell halls seen from the road. Its front faces the road (turned by rot).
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

// HMP Lincoln: a high buff-brick wall with stone coping and buttresses right round, a red-brick gatehouse with a round
// arch (the gate shut), turrets and a gable, three cell halls spreading from a round hub inside, a boiler stack,
// floodlight masts that glow at night and a watch tower at each back corner. Nothing more than that.
export function Prison({ p, font }: { p: Place; font: string }) {
  const sign = useSign("HMP Lincoln", "#2b2633", font);
  const hw = p.w / 2,
    hd = p.d / 2;
  const gableRoof = useRoof(3.8, 1.7, 9.6);
  const wingRoof = useRoof(5.6, 1.7, 8.8);
  const backRoof = useRoof(5.6, 1.7, 8.2);
  const WALL = 0xb59d7e;
  const BRICK = p.wall;
  const BRICK_DARK = 0x8c4331;
  const WH = 4.2;
  const gateX = 4.5; // half the gatehouse's width
  // buttresses along the wall
  const front = [-12, -9, 9, 12];
  const side = [-9, -4.5, 0, 4.5, 9];
  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.rot} {...placeEvents(p)}>
      <Part geometry={geo.box(p.w, 0.06, p.d)} color={0x9a948a} outline={0} shadow={false} position-y={0.03} />
      {/* the wall: back, sides, and the front either side of the gatehouse, with stone coping and buttresses */}
      <Part geometry={geo.box(p.w, WH, 0.9)} color={WALL} outline={0.05} position={[0, WH / 2, -hd + 0.45]} />
      <Part geometry={geo.box(p.w + 0.3, 0.3, 1.2)} color={STONE} outline={0.03} position={[0, WH + 0.15, -hd + 0.45]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.box(0.9, WH, p.d)} color={WALL} outline={0.05} position={[s * (hw - 0.45), WH / 2, 0]} />
          <Part geometry={geo.box(1.2, 0.3, p.d + 0.3)} color={STONE} outline={0.03} position={[s * (hw - 0.45), WH + 0.15, 0]} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geometry={geo.box(hw - gateX, WH, 0.9)} color={WALL} outline={0.05} position={[s * ((hw + gateX) / 2), WH / 2, hd - 0.45]} />
          <Part geometry={geo.box(hw - gateX, 0.3, 1.2)} color={STONE} outline={0.03} position={[s * ((hw + gateX) / 2), WH + 0.15, hd - 0.45]} />
        </group>
      ))}
      {front.map((x) => (
        <Part key={`f${x}`} geometry={geo.box(0.7, WH - 0.4, 0.5)} color={WALL} outline={0.04} position={[x, (WH - 0.4) / 2, hd + 0.2]} />
      ))}
      {side.map((z) => (
        <Part key={`s${z}`} geometry={geo.box(0.5, WH - 0.4, 0.7)} color={WALL} outline={0.04} position={[hw + 0.2, (WH - 0.4) / 2, z]} />
      ))}
      {/* the gatehouse: red brick with a round archway, stone dressings, the name over the arch, a gabled roof, and a turret each side */}
      <group position={[0, 0, hd - 1.8]}>
        <Part geometry={geo.arches(2 * gateX, 7.4, 3.6, [[0, 3.6, 2.4]])} color={BRICK} outline={0.06} />
        <Part geometry={geo.arches(2 * gateX + 0.5, 0.35, 3.9, [])} color={STONE} outline={0.03} position-y={7.4} />
        <Part geometry={gableRoof} color={p.roof} outline={0.05} position-y={7.6} />
        <Part geometry={geo.box(4.5, 0.18, 0.3)} color={STONE} outline={0.03} position={[0, 4.4, 1.85]} />
        <Part geometry={geo.box(5.2, 1, 0.18)} color={STONE} outline={0.03} position={[0, 5.8, 1.82]} />
        <Sign map={sign} w={4.8} h={0.8} position={[0, 5.8, 1.93]} />
        {/* the gate, shut: steel doors filling the arch */}
        <Part geometry={geo.box(3.4, 2.4, 0.18)} color={0x3a3f4a} outline={0.03} position={[0, 1.2, 1.2]} />
        <Part geometry={geo.cyl(1.8, 1.8, 0.18, 20)} color={0x3a3f4a} outline={0.03} position={[0, 2.4, 1.2]} rotation-x={Math.PI / 2} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (gateX + 0.6), 0, 0.2]}>
            <Part geometry={geo.cyl(1.2, 1.3, 8.6, 12)} color={BRICK_DARK} outline={0.05} position-y={4.3} />
            <Part geometry={geo.cyl(1.5, 1.5, 0.3, 12)} color={STONE} outline={0.03} position-y={8.7} />
            <Part geometry={geo.cone(1.45, 2.2, 12)} color={p.roof} outline={0.05} position-y={9.95} />
            {[2.6, 5.4].map((y) => (
              <Part key={y} geometry={geo.box(0.3, 1.1, 0.2)} color={WINDOW} outline={0.02} position={[0, y, 1.25]} />
            ))}
          </group>
        ))}
        {[-1, 1].map((s) => (
          <Part key={s} geometry={geo.sphere(0.22, 8, 6)} color={LAMP} outline={0} shadow={false} position={[s * 2.4, 3.6, 1.95]} />
        ))}
      </group>
      {/* inside: a round hub with three cell halls spreading from it (to the sides and the back), roofs of slate */}
      <group position={[0, 0, -1]}>
        <Part geometry={geo.cyl(3.2, 3.2, 8.4, 8)} color={BRICK} outline={0.06} position-y={4.2} />
        <Part geometry={geo.cyl(3.5, 3.5, 0.3, 8)} color={STONE} outline={0.03} position-y={8.5} />
        <Part geometry={geo.cone(3.4, 3.2, 8)} color={p.roof} outline={0.05} position-y={10.2} />
        <Part geometry={geo.cyl(0.5, 0.5, 1.4, 8)} color={STONE} outline={0.03} position-y={12.4} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 7.3, 0, 0]}>
            <Part geometry={geo.box(8.8, 6.6, 5.6)} color={BRICK} outline={0.06} position-y={3.3} />
            <Part geometry={wingRoof} color={p.roof} outline={0.05} position-y={6.6} />
            {[-3.2, -1.1, 1.1, 3.2].flatMap((x) =>
              [2.2, 4.6].flatMap((y) => [-1, 1].map((f) => <Part key={`${x},${y},${f}`} geometry={geo.box(0.55, 1, 0.12)} color={WINDOW} outline={0.02} position={[x, y, f * 2.83]} />)),
            )}
          </group>
        ))}
        <group position={[0, 0, -7.2]} rotation-y={Math.PI / 2}>
          <Part geometry={geo.box(8.2, 6.6, 5.6)} color={BRICK} outline={0.06} position-y={3.3} />
          <Part geometry={backRoof} color={p.roof} outline={0.05} position-y={6.6} />
          {[-3, -1, 1, 3].flatMap((x) =>
            [2.2, 4.6].flatMap((y) => [-1, 1].map((f) => <Part key={`${x},${y},${f}`} geometry={geo.box(0.55, 1, 0.12)} color={WINDOW} outline={0.02} position={[x, y, f * 2.83]} />)),
          )}
        </group>
      </group>
      {/* a boiler stack in the corner of the yard */}
      <Part geometry={geo.cyl(0.5, 0.75, 10, 10)} color={BRICK_DARK} outline={0.05} position={[-hw + 3, 5, 3]} />
      <Part geometry={geo.cyl(0.75, 0.75, 0.4, 10)} color={STONE} outline={0.03} position={[-hw + 3, 10.1, 3]} />
      {/* floodlight masts at the front corners, glowing at night */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (hw - 1.8), 0, hd - 1.8]}>
          <Part geometry={geo.cyl(0.12, 0.16, 8, 6)} color={0x4a4f58} outline={0.03} position-y={4} />
          <Part geometry={geo.box(1.4, 0.35, 0.5)} color={LAMP} outline={0.02} shadow={false} position-y={8.1} />
        </group>
      ))}
      {/* a watch tower at each back corner, standing a little out from the wall, with a pitched cap */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (hw - 0.45), 0, -hd + 0.45]}>
          <Part geometry={geo.box(2.4, 8, 2.4)} color={WALL} outline={0.05} position-y={4} />
          <Part geometry={geo.box(3.4, 1.7, 3.4)} color={STONE_DARK} outline={0.05} position-y={8.9} />
          <Part geometry={geo.box(3.5, 0.9, 3.5)} color={WINDOW} outline={0.03} position-y={8.9} />
          <Part geometry={geo.cone(2.7, 1.6, 4)} color={p.roof} outline={0.05} position-y={10.55} rotation-y={Math.PI / 4} />
        </group>
      ))}
      {/* the pavement outside the gate */}
      <Part geometry={geo.box(p.w, 0.05, 2.4)} color={PAVEMENT} outline={0} shadow={false} position={[0, 0.03, hd + 1.2]} />
    </group>
  );
}
