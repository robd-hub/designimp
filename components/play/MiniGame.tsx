"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "./track";
import { MINI_GAMES, type TapGame, type QuizGame } from "./minigames";
import s from "./minigame.module.css";

const bestKey = (id: string) => `imp-best-${id}`;
function loadBest(id: string): number {
  try {
    return Number(localStorage.getItem(bestKey(id))) || 0;
  } catch {
    return 0;
  }
}
function saveBest(id: string, n: number) {
  try {
    localStorage.setItem(bestKey(id), String(n));
  } catch {}
}

// A small game under a place's card, if it has one. Nothing is awarded: it is just for fun.
export default function MiniGame({ place }: { place: string }) {
  const def = MINI_GAMES[place];
  const [on, setOn] = useState(false);
  if (!def) return null;
  if (!on)
    return (
      <div className={s.box}>
        <button
          className={s.start}
          onClick={() => {
            setOn(true);
            track("play_minigame_started", { place });
          }}
        >
          Play: {def.title}
        </button>
      </div>
    );
  return (
    <div className={s.box}>
      <b className={s.title}>{def.title}</b>
      <p className={s.blurb}>{def.blurb}</p>
      {def.kind === "tap" ? <Tap id={place} g={def} /> : <Quiz id={place} g={def} />}
    </div>
  );
}

function Tap({ id, g }: { id: string; g: TapGame }) {
  const cells = g.cols * g.rows;
  const [phase, setPhase] = useState<"ready" | "go" | "done">("ready");
  const [lit, setLit] = useState(-1);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(g.seconds);
  const [best, setBest] = useState(() => loadBest(id));
  const scoreRef = useRef(0);

  useEffect(() => {
    if (phase !== "go") return;
    const end = Date.now() + g.seconds * 1000;
    let last = -1;
    const next = () => {
      let n = last;
      while (n === last) n = Math.floor(Math.random() * cells);
      last = n;
      setLit(n);
    };
    next();
    const hop = setInterval(next, 850);
    const tick = setInterval(() => {
      const r = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(r);
      if (r <= 0) {
        clearInterval(hop);
        clearInterval(tick);
        setLit(-1);
        setPhase("done");
        const sc = scoreRef.current;
        if (sc > loadBest(id)) {
          saveBest(id, sc);
          setBest(sc);
        }
        track("play_minigame_finished", { place: id, score: sc });
      }
    }, 200);
    return () => {
      clearInterval(hop);
      clearInterval(tick);
    };
  }, [phase, cells, g.seconds, id]);

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setLeft(g.seconds);
    setPhase("go");
  };
  const tap = (i: number) => {
    if (phase !== "go" || i !== lit) return;
    scoreRef.current += 1;
    setScore(scoreRef.current);
    // jump on at once rather than wait for the next hop
    setLit(-1);
    setTimeout(() => setLit((cur) => (cur === -1 ? (i + 1 + Math.floor(Math.random() * (cells - 1))) % cells : cur)), 120);
  };

  return (
    <>
      <div className={s.grid} style={{ gridTemplateColumns: `repeat(${g.cols}, 1fr)` }}>
        {Array.from({ length: cells }, (_, i) => (
          <button key={i} className={`${s.cell} ${i === lit ? s.lit : ""}`} onClick={() => tap(i)} aria-label={i === lit ? g.hit : "Empty"} tabIndex={phase === "go" ? 0 : -1}>
            {i === lit ? g.hit : ""}
          </button>
        ))}
      </div>
      <p className={s.status} aria-live="polite">
        {phase === "ready" && `${g.seconds} seconds. Best: ${best} ${g.unit}.`}
        {phase === "go" && `${score} ${g.unit} · ${left}s left`}
        {phase === "done" && `Time. ${score} ${g.unit}${score >= best && score > 0 ? " (your best!)" : ` (best ${best})`}`}
      </p>
      {phase !== "go" && (
        <button className={s.start} onClick={start}>
          {phase === "ready" ? "Start" : "Play again"}
        </button>
      )}
    </>
  );
}

function Quiz({ id, g }: { id: string; g: QuizGame }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadBest(id));
  const q = g.questions[i];
  const done = i >= g.questions.length;

  const pick = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    if (n === q.answer) setScore((x) => x + 1);
  };
  const next = () => {
    const last = i + 1 >= g.questions.length;
    if (last) {
      if (score > loadBest(id)) {
        saveBest(id, score);
        setBest(score);
      }
      track("play_minigame_finished", { place: id, score });
    }
    setPicked(null);
    setI(i + 1);
  };
  const again = () => {
    setI(0);
    setScore(0);
    setPicked(null);
  };

  if (done)
    return (
      <>
        <p className={s.status} aria-live="polite">
          {score} out of {g.questions.length}. Best: {Math.max(best, score)}.
        </p>
        <button className={s.start} onClick={again}>
          Play again
        </button>
      </>
    );
  return (
    <>
      <p className={s.q}>
        {i + 1}/{g.questions.length} · {q.q}
      </p>
      <div className={s.opts}>
        {q.options.map((o, n) => (
          <button key={o} className={`${s.opt} ${picked !== null && n === q.answer ? s.right : ""} ${picked === n && n !== q.answer ? s.wrong : ""}`} onClick={() => pick(n)}>
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <>
          <p className={s.status} aria-live="polite">
            {picked === q.answer ? "Right! " : "Not quite. "}
            {q.note}
          </p>
          <button className={s.start} onClick={next}>
            {i + 1 >= g.questions.length ? "See score" : "Next"}
          </button>
        </>
      )}
    </>
  );
}
