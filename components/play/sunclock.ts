// Sun position and dusk for a clock time. Pure, so the store can use it without pulling in the scene.

const LAT = (53.23 * Math.PI) / 180; // Lincoln: the seasons set how long the day is

// Sun height in degrees for a clock time, using Lincoln's latitude and the date's season. The visitor's
// own clock is taken as local solar time (an hour earlier in summer time), which is close enough for a game.
export function sunHeight(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0).getTime();
  const day = Math.floor((d.getTime() - start) / 86400000);
  const decl = (-23.44 * Math.PI) / 180 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const jan = new Date(d.getFullYear(), 0, 1).getTimezoneOffset();
  const jul = new Date(d.getFullYear(), 6, 1).getTimezoneOffset();
  const summerTime = d.getTimezoneOffset() < Math.max(jan, jul) ? 1 : 0;
  const hours = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 - summerTime;
  const hourAngle = ((hours - 12) * 15 * Math.PI) / 180;
  return (Math.asin(Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(hourAngle)) * 180) / Math.PI;
}

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 0 in daylight, 1 in the dark, easing between as the sun passes from 4 degrees above to 10 below the horizon.
export function duskAt(d: Date): number {
  return 1 - smooth(-10, 4, sunHeight(d));
}

