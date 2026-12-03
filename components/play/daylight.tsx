"use client";

// Day and night follow the visitor's own clock. Dusk is a number from 0 (full day) to 1 (full night) that
// eases through twilight, and the scene reads it every frame: sky, fog, light, then windows and lamps.
// The sun button is a manual override; pressing it back to the real hour returns to the clock.
import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { usePlay } from "./store";
import { setNightGlow } from "./toon";
import { duskAt, smooth } from "./sunclock";
import { useSky, DAY_SKY, NIGHT_SKY } from "./Weather";

// ?hour=21 or ?hour=6.5 pins the clock for previewing.
function previewHour(): number | null {
  const h = parseFloat(new URLSearchParams(window.location.search).get("hour") ?? "");
  return Number.isFinite(h) && h >= 0 && h < 24 ? h : null;
}

function clockDusk(pin: number | null) {
  const d = new Date();
  if (pin !== null) d.setHours(Math.floor(pin), Math.round((pin % 1) * 60), 0, 0);
  return duskAt(d);
}

const DAWN = new THREE.Color("#f0955f"); // the warm band between night and day
const NIGHT_GLOW = [0.15, 0.75] as const;

// Read by the lights each frame; lives outside React so the scene never re-renders as the sky changes.
export const daylight = { dusk: 0, warm: 0 };

const hemiColors = { day: [new THREE.Color(0xffffff), new THREE.Color(0x88aa66)], night: [new THREE.Color(0x6a7bd6), new THREE.Color(0x2a3350)] };
const sunColors = { day: new THREE.Color(0xfff3d6), night: new THREE.Color(0x8fa3ff) };
const skyTmp = new THREE.Color();
const nightTmp = new THREE.Color();

// Mounted inside the Canvas: works out dusk from the clock (or the manual override) and sets the sky.
export function DayCycle() {
  const wx = useSky();
  const [pin] = useState(previewHour);
  const dusk = useRef<number | null>(null);

  useFrame(({ scene }, dt) => {
    const s = usePlay.getState();
    const target = s.manual === null ? clockDusk(pin) : s.manual ? 1 : 0;
    // the clock is already smooth; a button press eases over about a second and a half
    const was = dusk.current;
    const d = was === null || s.manual === null ? target : was + (target - was) * Math.min(1, dt * 2.5);
    dusk.current = d;
    daylight.dusk = d;
    daylight.warm = Math.sin(Math.PI * d) * 0.35; // strongest in the middle of dawn or dusk

    const night = d > 0.5;
    if (night !== s.night) usePlay.setState({ night });

    skyTmp.set(DAY_SKY[wx.sky]).lerp(nightTmp.set(NIGHT_SKY[wx.sky]), d).lerp(DAWN, daylight.warm);
    if (scene.background instanceof THREE.Color) scene.background.copy(skyTmp);
    if (scene.fog) scene.fog.color.copy(skyTmp);

    // lamps and windows come on a little before it is properly dark and go off as the sky pales
    setNightGlow(smooth(NIGHT_GLOW[0], NIGHT_GLOW[1], d));
  });
  return null;
}

export function SkyLight() {
  const wx = useSky();
  const light = useRef<THREE.HemisphereLight>(null);
  useFrame(() => {
    const h = light.current;
    if (!h) return;
    const d = daylight.dusk;
    h.color.copy(hemiColors.day[0]).lerp(hemiColors.night[0], d);
    h.groundColor.copy(hemiColors.day[1]).lerp(hemiColors.night[1], d);
    h.intensity = (2 - 0.9 * d) * wx.hemi;
  });
  return <hemisphereLight ref={light} />;
}

// Called by the sun each frame.
export function tuneSun(l: THREE.DirectionalLight, dim: number) {
  const d = daylight.dusk;
  l.color.copy(sunColors.day).lerp(DAWN, daylight.warm).lerp(sunColors.night, d);
  l.intensity = (2.4 - 1.7 * d) * dim;
}
