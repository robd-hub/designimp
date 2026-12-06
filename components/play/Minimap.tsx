"use client";

import { useEffect, useRef } from "react";
import { PLACES, footprint, hex, inSeason } from "./places";
import { EXCHEQUER, MINSTER, AIRFIELD, AIRFIELD_ROAD, BUS_STATION, EAST_FOOTPATH, GREESTONE, LANDMARK_PATHS, RIVER, BOUND, EAST, SOUTH, HOUSE, HOUSES, HIGH_ST, SHOPFRONTS, BRAYFORD, BAILGATE, CLOSE, CORNHILL, STONEBOW_STREETS, MAP_NORTH, RAIL, ROUNDABOUT, STADIUM_ROAD, STATION, STREET_ROW, ST_MARKS, WEST_BANK, WHARF, WHARF_EAST, WHARF_EAST_SOUTH, WHARF_BARS, WITHAM, WITHAM_RUNS, barBox, streetHouses, toWorld, LINDUM, lindumBox, SINCIL_PAVED, TERRACES, CASTLE_TERRACES, CASTLE_ROADS, WEST_PARADE, WEST_PARADE_TERRACES, EAST_ROADS, EAST_TERRACES, terraceBox, yardBox, SQUARE_FRONTS, frontBox, DANES_FRONTS, DANES_ROAD, MICHAEL_FRONTS, MICHAEL_ROADS, WEST_END_ROADS, WEST_END_TERRACES, DRURY_FRONTS, BRAYFORD_WAY, BW_BEND, TEMPLE_GARDENS, ST_CATHERINES, DYKE_RUNS, TRITTON, EMERGENCY, HARTSHOLME, CARHOLME, CARHOLME_TERRACES, FARM, CARHOLME_GOLF, SAXILBY } from "./colliders";
import { RISE } from "./terrain";
import { game, usePlay, walkTo } from "./store";
import s from "./play.module.css";

const L = -BOUND - 4,
  W = BOUND + EAST + 8;
const TOP = MAP_NORTH - 4,
  H = SOUTH + 4 - TOP;

// A little map of the town. Tap a building to walk there.
const FARM_MAP: Record<string, string> = { crop: "#5aa845", hay: "#8bbf55", plough: "#8a5a33", stubble: "#dcbc60", wheat: "#b9b83e", meadow: "#7cc058", paddock: "#6bb04a", plough2: "#6e4a30", crop2: "#3f8a3a", rough: "#b3b86a" };

export default function Minimap() {
  const me = useRef<SVGGElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      me.current?.setAttribute("transform", `translate(${game.pos.x} ${game.pos.z}) rotate(${(-game.face * 180) / Math.PI})`);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  const water = PLACES.find((p) => p.kind === "water");
  const season = usePlay((st) => st.season);
  return (
    <svg className={`${s.card} ${s.minimap}`} viewBox={`${L} ${TOP} ${W} ${H}`} role="img" aria-label="Map of the town">
      {/* the ground darkens as it climbs the hill */}
      <defs>
        <linearGradient id="minimap-hill" gradientUnits="userSpaceOnUse" x1={0} y1={RISE.z0} x2={0} y2={RISE.z1}>
          <stop offset={0} stopColor="#6fd36b" />
          <stop offset={1} stopColor="#4ea84b" />
        </linearGradient>
      </defs>
      <rect x={L} y={TOP} width={W} height={H} fill="url(#minimap-hill)" />
      <rect x={L} y={RAIL.z - RAIL.gap - 1.5} width={W} height={RAIL.gap * 2 + 3} fill="#a39a8f" />
      <rect x={-3} y={0} width={6} height={SOUTH + 4} fill="#6b6573" />
      {[-1, 1].map((side) => (
        <rect key={side} x={L} y={RAIL.z + side * RAIL.gap - 0.6} width={W} height={1.2} fill="#55505e" pointerEvents="none" />
      ))}
      {STATION.platforms.map((pl) => (
        <rect key={pl.side} x={STATION.x0} y={pl.z0} width={STATION.x1 - STATION.x0} height={pl.z1 - pl.z0} fill="#e8dcc2" pointerEvents="none" />
      ))}
      <rect x={RIVER.x0} y={RIVER.z - RIVER.half} width={RIVER.x1 - RIVER.x0} height={RIVER.half * 2} fill="#3aa6e8" pointerEvents="none" />
      {RIVER.bridges
        .filter((b) => b.foot)
        .map((b) => (
          <rect key={b.x} x={b.x0} y={RIVER.z - RIVER.half - 0.8} width={b.x1 - b.x0} height={RIVER.half * 2 + 1.6} fill="#8a5a33" pointerEvents="none" />
        ))}
      {WITHAM_RUNS.map((r, i) => (
        <rect key={i} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#3aa6e8" pointerEvents="none" />
      ))}
      <rect x={WITHAM.x - WITHAM.half - 0.8} y={WITHAM.uni - WITHAM.uniHalf} width={WITHAM.half * 2 + 1.6} height={WITHAM.uniHalf * 2} fill="#cfcac0" pointerEvents="none" />
      <rect x={WITHAM.x - WITHAM.half - 0.8} y={WITHAM.foot - WITHAM.footHalf} width={WITHAM.half * 2 + 1.6} height={WITHAM.footHalf * 2} fill="#8a5a33" pointerEvents="none" />
      <rect x={-HIGH_ST} y={RISE.z0} width={HIGH_ST * 2} height={-RISE.z0} fill="#d9ccb2" />
      <rect x={BAILGATE.x0} y={MAP_NORTH} width={BAILGATE.x1 - BAILGATE.x0} height={BAILGATE.z0 - MAP_NORTH} fill="#e8dcc2" />
      <rect x={BAILGATE.x0} y={BAILGATE.z0} width={BAILGATE.x1 - BAILGATE.x0} height={BAILGATE.z1 - BAILGATE.z0} fill="#e8dcc2" />
      <rect x={CLOSE.x0} y={CLOSE.z0} width={CLOSE.x1 - CLOSE.x0} height={CLOSE.z1 - CLOSE.z0} fill="#e8dcc2" />
      {/* Minster Yard: the lawn north of the cathedral, the forecourt through the Exchequer Gate, the close wall's stubs
          either side of the gate and the houses on the south side */}
      <rect x={MINSTER.lawn.x0} y={MINSTER.lawn.z0} width={MINSTER.lawn.x1 - MINSTER.lawn.x0} height={MINSTER.lawn.z1 - MINSTER.lawn.z0} fill="#8cc46a" pointerEvents="none" />
      <rect x={MINSTER.forecourt.x0} y={MINSTER.forecourt.z0} width={MINSTER.forecourt.x1 - MINSTER.forecourt.x0} height={MINSTER.forecourt.z1 - MINSTER.forecourt.z0} fill="#e8dcc2" pointerEvents="none" />
      {[-1, 1].map((s) => (
        <rect key={s} x={EXCHEQUER.x - 0.5} y={s < 0 ? EXCHEQUER.z - EXCHEQUER.half - EXCHEQUER.stub : EXCHEQUER.z + EXCHEQUER.half} width={1} height={EXCHEQUER.stub} fill="#8a7d66" pointerEvents="none" />
      ))}
      {MINSTER.south.map((h) => (
        <rect key={h.x} x={h.x - h.w / 2} y={h.z - h.d / 2} width={h.w} height={h.d} fill="#6e4a3a" pointerEvents="none" />
      ))}
      {[...CORNHILL, ...STONEBOW_STREETS, WHARF, WHARF_EAST, WHARF_EAST_SOUTH, ST_MARKS.street].map((r, i) => (
        <rect key={i} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#d9ccb2" pointerEvents="none" />
      ))}
      <rect x={L} y={-3} width={W} height={6} fill="#6b6573" />
      {[...GREESTONE, ...EAST_FOOTPATH, ...LANDMARK_PATHS, WEST_BANK].map((g, i) => (
        <rect key={i} x={g.x0} y={g.z0} width={g.x1 - g.x0} height={g.z1 - g.z0} fill="#e8dcc2" pointerEvents="none" />
      ))}
      {/* Lindum Hill: Broadgate up from the main road, the curve round the top and on along the cathedral's east end, the
          footway across to the precinct and its houses (the road up the hill is its place rect) */}
      <rect x={LINDUM.broadgate.x0} y={LINDUM.broadgate.z0} width={LINDUM.broadgate.x1 - LINDUM.broadgate.x0} height={LINDUM.broadgate.z1 - LINDUM.broadgate.z0} fill="#6b6573" pointerEvents="none" />
      <polyline points={LINDUM.path.map(([x, z]) => `${x},${z}`).join(" ")} fill="none" stroke="#6b6573" strokeWidth={LINDUM.half * 2} strokeLinejoin="round" pointerEvents="none" />
      <rect x={LINDUM.link.x0} y={LINDUM.link.z0} width={LINDUM.link.x1 - LINDUM.link.x0} height={LINDUM.link.z1 - LINDUM.link.z0} fill="#e8dcc2" pointerEvents="none" />
      {LINDUM.houses.map(lindumBox).map((b) => (
        <rect key={`${b.x0},${b.z0}`} x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="#b5523b" pointerEvents="none" />
      ))}
      {[BUS_STATION.kerb, ...BUS_STATION.tarmac].map((r, i) => (
        <rect key={i} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill={i ? "#6b6573" : "#e8dcc2"} pointerEvents="none" />
      ))}
      <circle cx={ROUNDABOUT.x} cy={ROUNDABOUT.z} r={ROUNDABOUT.ring} fill="#6b6573" />
      <circle cx={ST_CATHERINES.x} cy={ST_CATHERINES.z} r={ST_CATHERINES.ring} fill="#6b6573" />
      {/* Tritton Road, south off the tank roundabout to the retail park */}
      <rect x={TRITTON.x - TRITTON.road.half} y={TRITTON.road.z0} width={TRITTON.road.half * 2} height={TRITTON.road.z1 - TRITTON.road.z0} fill="#6b6573" pointerEvents="none" />
      {/* the streets down to Sincil Bank and their terraces */}
      {SINCIL_PAVED.map((r, i) => (
        <rect key={`sb${i}`} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#6b6573" pointerEvents="none" />
      ))}
      {/* the fire and ambulance stations' forecourts */}
      {EMERGENCY.forecourts.map((r, i) => (
        <rect key={`fc${i}`} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#c9c2b4" pointerEvents="none" />
      ))}
      {DYKE_RUNS.map((r, i) => (
        <rect key={`d${i}`} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#3aa6e8" pointerEvents="none" />
      ))}
      {/* the Bishop's Old Palace's grounds, and more of the close round Minster Yard */}
      <rect x={MINSTER.grounds.x0} y={MINSTER.grounds.z0} width={MINSTER.grounds.x1 - MINSTER.grounds.x0} height={MINSTER.grounds.z1 - MINSTER.grounds.z0} fill="#7cc46a" pointerEvents="none" />
      {[...MINSTER.closeWest, MINSTER.deanery, MINSTER.chancery, ...MINSTER.east].map(yardBox).map((b) => (
        <rect key={`mc${b.x0},${b.z0}`} x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="#c98f6e" pointerEvents="none" />
      ))}
      {/* Westgate, Union Road and Burton Road round the castle */}
      {CASTLE_ROADS.map((r, i) => (
        <rect key={`cr${i}`} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#6b6573" pointerEvents="none" />
      ))}
      <rect x={WEST_PARADE.x0} y={WEST_PARADE.z - WEST_PARADE.half} width={WEST_PARADE.x1 - WEST_PARADE.x0} height={WEST_PARADE.half * 2} fill="#6b6573" pointerEvents="none" />
      {EAST_ROADS.map((r, i) => (
        <rect key={`er${i}`} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill="#6b6573" pointerEvents="none" />
      ))}
      <rect x={WEST_END_ROADS[1].x0} y={WEST_END_ROADS[1].z0} width={WEST_END_ROADS[1].x1 - WEST_END_ROADS[1].x0} height={WEST_END_ROADS[1].z1 - WEST_END_ROADS[1].z0} fill="#6b6573" pointerEvents="none" />
      <rect x={BRAYFORD_WAY.x - BRAYFORD_WAY.half} y={BRAYFORD_WAY.z0} width={BRAYFORD_WAY.half * 2} height={BRAYFORD_WAY.z1 - BRAYFORD_WAY.z0} fill="#6b6573" pointerEvents="none" />
      <polyline points={BW_BEND.map(([x, z]) => `${x},${z}`).join(" ")} fill="none" stroke="#6b6573" strokeWidth={BRAYFORD_WAY.half * 2} pointerEvents="none" />
      {[...TERRACES, ...CASTLE_TERRACES, ...WEST_PARADE_TERRACES, ...WEST_END_TERRACES, ...CARHOLME_TERRACES, ...EAST_TERRACES].map(terraceBox).map((b) => (
        <rect key={`t${b.x0},${b.z0}`} x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="#b5523b" pointerEvents="none" />
      ))}
      <rect x={STADIUM_ROAD.x0} y={STADIUM_ROAD.z - 3} width={STADIUM_ROAD.x1 - STADIUM_ROAD.x0} height={6} fill="#6b6573" />
      <rect x={AIRFIELD_ROAD.x0} y={AIRFIELD_ROAD.z - 3} width={AIRFIELD_ROAD.x1 - AIRFIELD_ROAD.x0} height={6} fill="#6b6573" />
      {water &&
        Object.entries(BRAYFORD).map(([k, b]) => (
          <rect key={k} x={water.x + b.x0} y={water.z + b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill={k === "front" ? "#f2e2c4" : "#3aa6e8"} />
        ))}
      <rect x={TEMPLE_GARDENS.x0} y={TEMPLE_GARDENS.z0} width={TEMPLE_GARDENS.x1 - TEMPLE_GARDENS.x0} height={TEMPLE_GARDENS.z1 - TEMPLE_GARDENS.z0} fill="#86cf6e" pointerEvents="none" />
      {PLACES.filter((p) => p.kind !== "water" && inSeason(p, season)).map((p) => {
        const f = footprint(p);
        return (
          <g key={p.id}>
            {/* the path right round the cathedral */}
            {p.kind === "cathedral" && <rect x={f.x0 - 3} y={f.z0 - 3} width={f.x1 - f.x0 + 6} height={f.z1 - f.z0 + 6} fill="#e8dcc2" pointerEvents="none" />}
          <rect
            x={f.x0}
            y={f.z0}
            width={f.x1 - f.x0}
            height={f.z1 - f.z0}
            rx={p.kind === "tank" ? 3.2 : 1.5}
            fill={hex(p.kind === "street" ? 0xb9ad9a : p.kind === "airfield" ? 0x7fcf6a : p.wall)}
            stroke="#1a1320"
            strokeWidth={1.2}
            onClick={() => walkTo(p)}
          >
            <title>{p.name}</title>
          </rect>
          </g>
        );
      })}
      <rect x={CARHOLME.x0} y={CARHOLME.z - CARHOLME.half} width={CARHOLME.x1 - CARHOLME.x0} height={CARHOLME.half * 2} fill="#6b6573" pointerEvents="none" />
      <rect x={CARHOLME.stand.x - CARHOLME.stand.w / 2} y={CARHOLME.stand.z - CARHOLME.stand.d / 2} width={CARHOLME.stand.w} height={CARHOLME.stand.d} fill="#b5694f" stroke="#1a1320" strokeWidth={1} pointerEvents="none" />
      {/* Saxilby Road north off the end of Carholme Road, and Carholme Golf Club west of it: fairways, greens, the drain and the clubhouse */}
      <rect x={SAXILBY.x - SAXILBY.half} y={SAXILBY.z0} width={SAXILBY.half * 2} height={SAXILBY.z1 - SAXILBY.z0} fill="#6b6573" pointerEvents="none" />
      {CARHOLME_GOLF.lanes.map((l) => (
        <g key={l.x} pointerEvents="none">
          <rect x={l.x - l.w / 2} y={l.north} width={l.w} height={l.south - l.north} fill="#95e07a" />
          <circle cx={l.x} cy={l.green} r={l.r} fill="#b4ee93" />
        </g>
      ))}
      <rect x={CARHOLME_GOLF.drain.x0} y={CARHOLME_GOLF.drain.z0} width={CARHOLME_GOLF.drain.x1 - CARHOLME_GOLF.drain.x0} height={CARHOLME_GOLF.drain.z1 - CARHOLME_GOLF.drain.z0} fill="#3aa6e8" pointerEvents="none" />
      <rect x={CARHOLME_GOLF.club.x - CARHOLME_GOLF.club.w / 2} y={CARHOLME_GOLF.club.z - CARHOLME_GOLF.club.d / 2} width={CARHOLME_GOLF.club.w} height={CARHOLME_GOLF.club.d} fill="#9a3b2c" stroke="#1a1320" strokeWidth={1} pointerEvents="none" />
      {/* the farm north of the Witham: its fields, hedges and the barn */}
      {FARM.fields.map((f, i) => (
        <rect key={i} x={f.x0} y={f.z0} width={f.x1 - f.x0} height={f.z1 - f.z0} fill={FARM_MAP[f.kind]} pointerEvents="none" />
      ))}
      {FARM.hedges.map((h, i) => (
        <rect key={`h${i}`} x={h.x0} y={h.z0} width={h.x1 - h.x0} height={h.z1 - h.z0} fill="#3f8f3f" pointerEvents="none" />
      ))}
      <rect x={FARM.barn.x - FARM.barn.w / 2} y={FARM.barn.z - FARM.barn.d / 2} width={FARM.barn.w} height={FARM.barn.d} fill="#9c3a2c" stroke="#1a1320" strokeWidth={1} pointerEvents="none" />
      {/* Hartsholme's lake (its real shape, roughly) and the lane in to it, on top of the park's green patch */}
      <rect x={HARTSHOLME.lane.x0} y={HARTSHOLME.lane.z - HARTSHOLME.lane.half} width={HARTSHOLME.lane.x1 - HARTSHOLME.lane.x0} height={HARTSHOLME.lane.half * 2} fill="#6b6573" pointerEvents="none" />
      <polygon points={HARTSHOLME.lake.poly.map(([x, z]) => `${HARTSHOLME.lake.x + x},${HARTSHOLME.lake.z + z}`).join(" ")} fill="#3aa6e8" pointerEvents="none" />
      {PLACES.filter((p) => p.kind === "street").flatMap((p) =>
        streetHouses(p).map((h) => (
          <rect key={`${p.id}${h.side}${h.i}`} x={p.x + h.x - STREET_ROW / 2} y={p.z + h.z - h.len / 2} width={STREET_ROW} height={h.len} fill={hex(p.roof)} pointerEvents="none" />
        )),
      )}
      <rect x={DANES_ROAD.x0} y={DANES_ROAD.z0} width={DANES_ROAD.x1 - DANES_ROAD.x0} height={DANES_ROAD.z1 - DANES_ROAD.z0} fill="#d8cdb4" pointerEvents="none" />
      {[...MICHAEL_ROADS, WEST_END_ROADS[0]].map((b) => (
        <rect key={`mg${b.x0},${b.z0}`} x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="#d8cdb4" pointerEvents="none" />
      ))}
      {[...SHOPFRONTS, ...DANES_FRONTS, ...MICHAEL_FRONTS, ...DRURY_FRONTS].map((h) => (
        <rect key={`${h.x},${h.z}`} x={h.x - h.deep / 2} y={h.z - h.len / 2} width={h.deep} height={h.len} fill="#b5523b" pointerEvents="none" />
      ))}
      {[...WHARF_BARS, ...ST_MARKS.units].map(barBox).concat(SQUARE_FRONTS.map(frontBox)).map((b) => (
        <rect key={`${b.x0},${b.z0}`} x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} fill="#b5523b" pointerEvents="none" />
      ))}
      {HOUSES.map((h) => (
        <rect key={`${h.side}${h.i}`} x={h.x - HOUSE.d / 2} y={h.z - HOUSE.w / 2} width={HOUSE.d} height={HOUSE.w} fill="#b5523b" pointerEvents="none" />
      ))}
      {PLACES.filter((p) => p.kind === "airfield").flatMap((p) =>
        (["taxiway", "apron", "drive", "carpark", "runway", "hangar", "tower", "heritage"] as const).map((k) => {
          const r = toWorld(p, AIRFIELD[k]);
          const fill = { runway: "#55505e", carpark: "#6b6573", taxiway: "#c9c2b4", apron: "#c9c2b4", drive: "#c9c2b4", hangar: hex(p.wall), tower: "#f2efe6", heritage: "#6b7a5e" }[k];
          return <rect key={k} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill={fill} pointerEvents="none" />;
        }),
      )}
      <g ref={me}>
        <circle r={4.2} fill="#c8973a" stroke="#1a1320" strokeWidth={1.6} />
        <path d="M0 7.5 L-3 3 L3 3 Z" fill="#1a1320" />
      </g>
    </svg>
  );
}
