// The night fox's haunts. A haunt is a handful of waypoints and the stretches of open ground between them that a
// fox trots along; none cross a road, so the cars never meet it, and none touch a building, a tree or a shopfront
// plot. Real Lincoln foxes live in exactly these places: the High Street's pavements and verges, the cathedral's
// close, the castle's lawns and the fields behind the south road.
export type Haunt = { id: string; nodes: [number, number][]; edges: [number, number][] };

const chain = (from: number, to: number): [number, number][] => Array.from({ length: to - from }, (_, i) => [from + i, from + i + 1]);

export const HAUNTS: Haunt[] = [
  {
    // the pavements either side of the High Street, between the T junction and the Stonebow
    id: "high-street",
    nodes: [[6.2, -10], [6.2, -22], [6.2, -34], [6.2, -46], [-6.2, -10], [-6.2, -22], [-6.2, -34], [-6.2, -46]],
    edges: [...chain(0, 1), ...chain(2, 3), ...chain(4, 5), ...chain(6, 7)], // High Bridge and the river cut each side in two
  },
  {
    // the grass round the cathedral: north and south of the nave, round the east end
    id: "minster-yard",
    nodes: [[40, -143], [70, -143], [100, -143], [102, -127], [100, -111], [70, -111], [40, -111]],
    edges: chain(0, 6),
  },
  {
    // The Lawn, west of the castle
    id: "the-lawn",
    nodes: [[-82, -127], [-72, -127], [-62, -127], [-62, -118], [-62, -110], [-72, -110], [-82, -110], [-82, -118]],
    edges: [...chain(0, 7), [7, 0]],
  },
  {
    // the fields behind the houses west of the south road
    id: "south-fields",
    nodes: [[-24, 78], [-24, 96], [-24, 114], [-40, 114], [-52, 114]],
    edges: chain(0, 4),
  },
];
