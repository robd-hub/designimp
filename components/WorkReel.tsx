"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clamp, drive, range, scrollToY, startScroll } from "./scroll/engine";
import s from "./scroll/reel.module.css";

// Recent work as a sideways reel: while the section is pinned, scrolling down slides the sites past one at a time, the
// one at the focus line sharp and full size, the rest dimmed. The last card is the free mockup.
// Built with the sideways reel pattern from the Scrolltide AI Studio skill (MIT).
//
// Before the script runs (and with no JavaScript) it is a plain row you can swipe or scroll sideways, so nothing is
// ever hidden. Very short screens (a phone on its side) keep that plain row too.

const PROJECTS = [
  {
    name: "Ayuri Beauty",
    what: "Beauty salon · Website, online booking, Google profile",
    proof: "Result: fully booked most days within three months",
    href: "/work/ayuri-beauty",
    image: "/work/ayuri-beauty.jpg",
  },
  {
    name: "WellSway Dance Studio, Lincoln",
    what: "Dance classes · Classes, prices and how to join",
    // Justyna's approved quote, cut with an ellipsis
    proof: "“… now people looking for dance classes in Lincoln can find my classes, my prices and how to join, all in one place.” Justyna Wells",
    href: "/work/wellsway",
    image: "/work/wellswaydance.jpg",
  },
  {
    name: "MTDbadger",
    what: "My own site · A guide to Making Tax Digital software",
    proof: "15 tools compared, ranked by rules written on the site",
    href: "/work/mtdbadger",
    image: "/work/mtdbadger.jpg",
  },
  {
    name: "Agent Parrot",
    what: "My own site · A directory of AI agents, tested and graded",
    proof: "Every graded agent scored by two independent judges",
    href: "/work/agent-parrot",
    image: "/work/agentparrot.jpg",
  },
];

const COUNT = PROJECTS.length + 1; // the sites, then the mockup card
const WINDOW: [number, number] = [0.04, 0.96]; // a little scroll at each end to arrive and leave
const FOCUS = 0.5; // the focus line, as a fraction of the track's visible width

export default function WorkReel() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const [pinned, setPinned] = useState(false);

  // pin only on screens tall enough to show a whole card
  useEffect(() => {
    const mq = matchMedia("(min-height: 560px)");
    const update = () => setPinned(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => startScroll(), []);

  useEffect(() => {
    const el = section.current;
    const row = track.current;
    if (!pinned || !el || !row) return;
    const cards = [...row.querySelectorAll<HTMLElement>("[data-card]")];
    const pics = cards.map((c) => c.querySelector<HTMLElement>("[data-pic]"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = -1;

    const stop = drive(el, (p) => {
      const viewport = row.parentElement!.getBoundingClientRect();
      const k = range(p, ...WINDOW);
      // offsetLeft and scrollWidth are untransformed layout, so they stay put while the track moves
      const first = cards[0];
      const last = cards[cards.length - 1];
      const start = first.offsetLeft + first.offsetWidth / 2;
      const end = last.offsetLeft + last.offsetWidth / 2;
      const focus = viewport.width * FOCUS;
      const x = focus - start - k * (end - start);
      row.style.transform = `translate3d(${x}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;
      cards.forEach((c, i) => {
        const centre = c.offsetLeft + c.offsetWidth / 2 + x;
        const off = (centre - focus) / viewport.width;
        const a = clamp(Math.abs(off) * 1.6);
        c.style.opacity = String(1 - a * 0.6);
        c.style.transform = `scale(${1 - a * 0.08})`;
        const pic = pics[i];
        if (pic && !reduced) pic.style.transform = `translate3d(${off * -30}px, 0, 0)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      if (bar.current) bar.current.style.transform = `scaleX(${k})`;
      if (nearest !== current && now.current) {
        current = nearest;
        now.current.textContent = String(nearest + 1).padStart(2, "0");
      }
    });
    return () => {
      stop();
      row.style.transform = "";
      cards.forEach((c, i) => {
        c.style.opacity = "";
        c.style.transform = "";
        if (pics[i]) pics[i]!.style.transform = "";
      });
    };
  }, [pinned]);

  // Tabbing onto a card scrolls the page to where that card is in focus, so keyboard users see what they're on.
  const onFocus = (i: number) => {
    const el = section.current;
    if (!pinned || !el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const length = el.offsetHeight - window.innerHeight;
    const p = WINDOW[0] + (i / (COUNT - 1)) * (WINDOW[1] - WINDOW[0]);
    scrollToY(top + p * length);
  };

  return (
    <section
      ref={section}
      id="work"
      aria-labelledby="work-title"
      className={`${s.stage} ${pinned ? s.pinned : ""} scroll-mt-24`}
    >
      <div className={s.pin}>
        <div className={s.intro}>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">Recent work</p>
          <h2 id="work-title" className={s.title}>
            Sites I&apos;ve built.
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-muted">
            Two client sites and two of my own. Yours could be next.
          </p>
          <p className={s.count} aria-hidden="true">
            <span ref={now}>01</span> / {String(COUNT).padStart(2, "0")}
            <span className={s.bar}>
              <span ref={bar} />
            </span>
          </p>
        </div>

        <div className={s.viewport}>
          <ol ref={track} className={s.track}>
            {PROJECTS.map((p, i) => (
              <li key={p.name} data-card className={s.card}>
                <Link href={p.href} onFocus={() => onFocus(i)} className={s.link}>
                  <div className={s.frame}>
                    <div data-pic className={s.pic}>
                      <Image
                        src={p.image}
                        alt={`${p.name} website`}
                        fill
                        sizes="(max-width: 767px) 82vw, 38vw"
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col px-5 py-4">
                    <p className="text-lg font-semibold text-foreground">{p.name}</p>
                    <p className="mt-1 text-base text-muted">{p.what}</p>
                    <p className="mt-3 border-t border-border pt-3 text-sm font-medium text-foreground">{p.proof}</p>
                  </div>
                </Link>
              </li>
            ))}
            <li data-card className={s.card}>
              <Link
                href="/get-started"
                onFocus={() => onFocus(COUNT - 1)}
                className={`${s.link} ${s.mockup} items-center justify-center p-8 text-center`}
              >
                <p className="text-2xl font-semibold text-foreground">Your business here?</p>
                <p className="mt-3 max-w-xs text-base text-muted">
                  See what your site could look like before you spend anything.
                </p>
                <span className="btn-shine mt-6 inline-flex items-center gap-3 rounded-full bg-foreground px-6 py-3 text-base font-medium text-background">
                  Get my free mockup
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background/20 text-sm">→</span>
                </span>
              </Link>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
