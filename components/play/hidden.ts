// Little gold imps hidden round the town. Find them all for the Imp Spotter badge.
// `name` is shown once found; `clue` is the hint in the Imp hunt list. Clues point at the area, not the spot.
export type HiddenImp = { id: string; x: number; z: number; name: string; clue: string };

export const HIDDEN: HiddenImp[] = [
  { id: "castle-corner", x: -70, z: -154, name: "North-west corner", clue: "Right up in the north-west corner of town, beyond the castle." },
  { id: "north-east", x: 52, z: -154, name: "North-east corner", clue: "Up in the north-east corner, past the cathedral." },
  { id: "cathedral-path", x: -12, z: -120, name: "Castle Square", clue: "Castle Square, between the castle and the cathedral." },
  { id: "east-field", x: 62, z: -27, name: "East of the High Street", clue: "Out on open ground east of the High Street." },
  { id: "south-road", x: 0, z: 62, name: "The south road", clue: "Down the south road, a good way past the station." },
  { id: "far-corner", x: 68, z: 66, name: "South-east corner", clue: "The south-east corner of the map." },
  { id: "south-west", x: -50, z: 44, name: "South-west fields", clue: "South-west of the town, off towards Tritton Road." },
  { id: "the-lawn", x: -82, z: -125, name: "The Lawn", clue: "On the green at The Lawn, west of the castle." }, // round the west end of the main building
  { id: "stonebow", x: -4, z: -50, name: "The Stonebow", clue: "Beside the Stonebow, where the High Street ends and Steep Hill begins." },
  { id: "steep-hill", x: 2, z: -96, name: "Steep Hill", clue: "Near the top of Steep Hill, if you've got the breath." },
  { id: "newport-arch", x: 0, z: -150, name: "Newport Arch", clue: "At the Roman Newport Arch, the far end of Bailgate." },
  { id: "brayford", x: -40, z: -24, name: "Brayford Pool", clue: "By the water at Brayford Pool." },
  { id: "arboretum", x: 110, z: -55.9, name: "The Arboretum", clue: "Along Monks Road, near the Arboretum." },
  { id: "pelham-bridge", x: 85.5, z: 5, name: "Pelham Bridge", clue: "On the road up to Pelham Bridge." },
  { id: "engine-shed", x: -36, z: -8, name: "The Engine Shed", clue: "Near the Engine Shed, between the campus and the river." },
  { id: "sincil-bank", x: 44, z: 120, name: "Sincil Bank", clue: "Out on Sincil Bank, by the football." },
  { id: "allotments", x: 20, z: -186.5, name: "Behind the pavilion", clue: "Beyond Newport Arch, round the back of the cricket club's pavilion." },
  { id: "sheep-field", x: 70.5, z: -163.5, name: "The far sightscreen", clue: "Out in the open country north of the cathedral, in the corner of the cricket ground beyond the far sightscreen." },
  { id: "north-road", x: -9, z: -160, name: "The north road", clue: "On the verge of the north road, just past Newport Arch." },
];
