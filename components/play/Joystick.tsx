"use client";

import { useEffect, useRef, useState } from "react";
import { game } from "./store";
import s from "./play.module.css";

const R = 52;

// On-screen thumbstick for phones and tablets.
export default function Joystick({ left = false }: { left?: boolean }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  // hiding the pad mid-drag must not leave the Imp walking
  useEffect(() => () => void (game.joy = { x: 0, z: 0 }), []);

  const move = (e: React.PointerEvent) => {
    if (e.pointerId !== id.current) return;
    const b = base.current!.getBoundingClientRect();
    let x = e.clientX - (b.left + b.width / 2),
      y = e.clientY - (b.top + b.height / 2);
    const l = Math.hypot(x, y);
    if (l > R) [x, y] = [(x / l) * R, (y / l) * R];
    setKnob({ x, y });
    game.joy = { x: x / R, z: y / R };
    game.target = null;
    game.pending = null;
    game.pendingNpc = null;
  };
  const end = (e: React.PointerEvent) => {
    if (e.pointerId !== id.current) return;
    id.current = null;
    setKnob({ x: 0, y: 0 });
    game.joy = { x: 0, z: 0 };
  };

  return (
    <div
      ref={base}
      className={left ? `${s.joy} ${s.joyL}` : s.joy}
      aria-hidden
      onPointerDown={(e) => {
        id.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      <i style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}

// The floating pad: put a thumb down anywhere in the lower part of the pad's side of the screen (the right, or the left
// for left-handers) and the stick appears under it. It listens on the window for touches that start on the canvas inside
// that zone, so a tap there still reaches click-to-walk and a drag anywhere else still looks round in street view.
const inZone = (x: number, y: number, left: boolean) => {
  const w = window.innerWidth,
    h = window.innerHeight;
  return y > h * 0.4 && (left ? x < w * 0.55 : x > w * 0.45);
};

export function FloatingPad({ left = false }: { left?: boolean }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const leftRef = useRef(left);
  useEffect(() => {
    leftRef.current = left;
  }, [left]);
  useEffect(() => {
    let id: number | null = null;
    let ox = 0,
      oy = 0;
    const stop = () => {
      id = null;
      game.joyId = null;
      game.joy = { x: 0, z: 0 };
      setAt(null);
      setKnob({ x: 0, y: 0 });
    };
    const down = (e: PointerEvent) => {
      if (id !== null || e.pointerType === "mouse" || !(e.target instanceof HTMLCanvasElement) || !inZone(e.clientX, e.clientY, leftRef.current)) return;
      id = e.pointerId;
      game.joyId = id;
      ox = e.clientX;
      oy = e.clientY;
      setAt({ x: ox, y: oy });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      let x = e.clientX - ox,
        y = e.clientY - oy;
      const l = Math.hypot(x, y);
      if (l > R) [x, y] = [(x / l) * R, (y / l) * R];
      setKnob({ x, y });
      // a tap stays a tap: the Imp only sets off once the thumb has really moved
      if (l < 8) return game.joy.x === 0 && game.joy.z === 0 ? undefined : void (game.joy = { x: 0, z: 0 });
      game.joy = { x: x / R, z: y / R };
      game.target = null;
      game.pending = null;
      game.pendingNpc = null;
    };
    const up = (e: PointerEvent) => e.pointerId === id && stop();
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      stop();
    };
  }, []);

  return (
    <>
      {/* where it waits when nobody is touching it */}
      {!at && <div className={`${s.joy} ${left ? s.joyL : ""} ${s.joyHint}`} aria-hidden />}
      {at && (
        <div className={`${s.joy} ${s.joyFloat}`} style={{ left: at.x - 64, top: at.y - 64 }} aria-hidden>
          <i style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
        </div>
      )}
    </>
  );
}
