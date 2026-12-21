"use client";

import { useEffect, useState } from "react";
import { usePlay, walkTo } from "./store";
import { PLACES } from "./places";
import { CASES, type Case } from "./cases";
import base from "./play.module.css";
import s from "./casebook.module.css";

// The Casebook: the notebook for cosy mysteries (cases.ts). It lists the clues found, and once they are all in it asks
// Cluedo-style: who did it, where is it now, and why. A wrong answer is never a loss: the parts that are right are
// kept and the rest can be tried again. The only reward is the stamp and a badge.
export default function Casebook() {
  const { caseClues, casesDone, lastClue, casebookOpen, setCasebookOpen, closeCase } = usePlay();

  useEffect(() => {
    if (!lastClue) return;
    const t = setTimeout(() => usePlay.setState({ lastClue: null }), 3800);
    return () => clearTimeout(t);
  }, [lastClue]);

  const toastCase = CASES.find((c) => c.clues.some((k) => k.id === lastClue)) ?? CASES[0];
  const clue = toastCase.clues.find((k) => k.id === lastClue);
  return (
    <>
      {lastClue && !casebookOpen && (
        <div className={`${base.card} ${base.toast}`} role="status">
          {lastClue === "start" ? `New case: ${toastCase.title}` : clue ? `New clue: ${clue.from}` : null}
        </div>
      )}
      {casebookOpen && (
        <div className={`${base.card} ${s.book}`} role="dialog" aria-label="Casebook">
          <h2>Casebook</h2>
          {CASES.map((c) => (
            <CaseView key={c.id} c={c} clues={caseClues} done={casesDone.includes(c.id)} onSolved={() => closeCase(c.id)} />
          ))}
          <p className={s.note}>Every case is made up: the people, the creatures and what happened. Nobody loses and nothing is timed.</p>
          <button className={base.close} onClick={() => setCasebookOpen(false)} aria-label="Close">
            ✕
          </button>
        </div>
      )}
    </>
  );
}

function CaseView({ c, clues, done, onSolved }: { c: Case; clues: string[]; done: boolean; onSolved: () => void }) {
  const started = clues.includes("start");
  const needed = c.clues.filter((k) => !k.bonus);
  const found = needed.filter((k) => clues.includes(k.id));
  const all = found.length === needed.length;
  const [pick, setPick] = useState<{ who?: string; where?: string; why?: string }>({});
  const [right, setRight] = useState<{ who?: boolean; where?: boolean; why?: boolean } | null>(null);
  const [asking, setAsking] = useState(false);

  const accuse = () => {
    const ok = { who: pick.who === c.answer.who, where: pick.where === c.answer.where, why: pick.why === c.answer.why };
    setRight(ok);
    if (ok.who && ok.where && ok.why) onSolved();
  };
  const rows = [
    { key: "who", label: "Who did it?", list: c.who },
    { key: "where", label: "Where is the bell now?", list: c.where },
    { key: "why", label: "Why?", list: c.why },
  ] as const;

  return (
    <section className={s.case}>
      <h3>
        {c.title} {done && <span className={s.stamp}>Case closed</span>}
      </h3>
      <p className={s.sub}>{c.summary}</p>
      {!started && (
        <>
          <p className={s.sub}>{c.start}</p>
          <button className={base.hintBtn} onClick={() => walkTo(PLACES.find((p) => p.id === c.place)!)}>
            Take me there
          </button>
        </>
      )}
      {started && (
        <ul className={s.clues}>
          {c.clues.map((k) => {
            const has = clues.includes(k.id);
            return (
              <li key={k.id} className={has ? "" : s.todo}>
                {has ? (
                  <>
                    <b>{k.from}</b>
                    <br />
                    {k.text}
                  </>
                ) : (
                  <>
                    ? <i>{k.hint}</i>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {started && !done && (
        <>
          <p className={s.sub}>
            {found.length}/{needed.length} clues found.
          </p>
          {all && !asking && (
            <button className={base.hintBtn} onClick={() => setAsking(true)}>
              Name the culprit
            </button>
          )}
          {all && asking && (
            <div className={s.accuse}>
              {rows.map((r) => (
                <fieldset key={r.key} className={right?.[r.key] ? s.ok : ""} disabled={right?.[r.key]}>
                  <legend>
                    {r.label} {right?.[r.key] ? "✓" : ""}
                  </legend>
                  {r.list.map((o) => (
                    <button key={o.id} aria-pressed={pick[r.key] === o.id} className={pick[r.key] === o.id ? s.on : ""} onClick={() => setPick({ ...pick, [r.key]: o.id })}>
                      {o.name}
                    </button>
                  ))}
                </fieldset>
              ))}
              <button className={base.hintBtn} disabled={!pick.who || !pick.where || !pick.why} onClick={accuse}>
                That&apos;s my answer
              </button>
              {right && !(right.who && right.where && right.why) && (
                <p className={s.sub}>
                  Not quite. {[right.who, right.where, right.why].filter(Boolean).length} of 3 are right: the ticked ones are kept. Have another look at your clues.
                </p>
              )}
            </div>
          )}
        </>
      )}
      {done && c.reveal.map((t, i) => (
        <p key={i} className={s.reveal}>
          {t}
        </p>
      ))}
    </section>
  );
}
