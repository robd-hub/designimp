"use client";

import { track } from "./track";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { PLACES, hex, inSeason, currentSeason, shopSign, type Place } from "./places";
import { game, usePlay, walkTo, zoomBy, keepHover, leaveCard, autoWalking, hasShopLink } from "./store";
import { HIDDEN } from "./hidden";
import HuntPanel from "./HuntPanel";
import Casebook from "./Casebook";
import PlayLeadForm from "./PlayLeadForm";
import MiniGame from "./MiniGame";
import { TravelToggle, TaxiRide } from "./Taxi";
import { WeatherChip } from "./Weather";
import { mockupHref } from "./shop";
import Minimap from "./Minimap";
import WhatsOn from "./WhatsOn";
import { TourBar, TourStep, startTour } from "./Tour";
import Joystick, { FloatingPad } from "./Joystick";
import PhotoMode from "./PhotoMode";
import { useSound } from "./sound";
import s from "./play.module.css";

// First sentence of a place's intro, for the hover card.
function blurb(p: Place) {
  const t = p.intro[0] ?? "";
  const m = t.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : t).trim();
}

function useMedia(q: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(q).matches,
    () => false,
  );
}

export default function Hud() {
  const photo = usePlay((st) => st.photo);
  return photo ? <PhotoMode /> : <HudPanels />;
}

function HudPanels() {
  const setPhoto = usePlay((st) => st.setPhoto);
  const { open, near, nearNpc, talk, ready, openPlace, close, startTalk, nextLine, night, toggleNight, street, toggleStreet, found, badge, setBadge, huntOpen, setHuntOpen, caseClues, casebookOpen, setCasebookOpen, hover, setHover, season } = usePlay();
  const yourShop = usePlay((st) => st.shop?.name.trim() ?? "");
  const openShop = usePlay((st) => (open && st.shop?.lot === open.id ? st.shop.name : ""));
  const total = HIDDEN.length;
  const spotter = found.length >= total;
  const tower = usePlay((st) => st.tower);
  const touch = useMedia("(pointer: coarse)");
  const narrow = useMedia("(max-width: 600px)");
  // left-handed: the pad moves to the left corner, remembered
  const [padLeft, setPadLeft] = useState(() => {
    try {
      return localStorage.getItem("imp-pad") === "left";
    } catch {
      return false;
    }
  });
  const flipPad = () => {
    const next = !padLeft;
    setPadLeft(next);
    try {
      localStorage.setItem("imp-pad", next ? "left" : "right");
    } catch {}
  };
  // floating pad: the stick appears under the thumb instead of sitting in a corner, remembered
  const [padFloat, setPadFloat] = useState(() => {
    try {
      return localStorage.getItem("imp-pad-mode") === "float";
    } catch {
      return false;
    }
  });
  const flipMode = () => {
    const next = !padFloat;
    setPadFloat(next);
    try {
      localStorage.setItem("imp-pad-mode", next ? "float" : "fixed");
    } catch {}
  };
  const [menuOpen, setMenuOpen] = useState(false); // phones: the buttons live in a drop-down
  const [moveOn, setMoveOn] = useState(false); // the joystick is for street view; this brings it back on the map
  const [navPick, setNavOpen] = useState<boolean | null>(null);
  const navOpen = navPick ?? !narrow; // the list starts folded away on phones
  const navRef = useRef<HTMLElement>(null);
  // The Imp's hello, once per visit, pointing straight at a client's shop.
  const { welcome, setWelcome } = usePlay();
  const { on: sound, toggle: toggleSound } = useSound();
  const greet = welcome && ready && !open && !talk;
  // "Walk up to a door" nudge, for an E pressed with nothing in reach
  const [nudge, setNudge] = useState(false);
  const nudgeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The hello steps aside by itself after a few seconds, so it never sits over the street for long.
  useEffect(() => {
    if (!greet) return;
    const t = setTimeout(() => setWelcome(false), 8000);
    return () => clearTimeout(t);
  }, [greet, setWelcome]);

  // Fold the Go to list away on a click or tap anywhere else.
  useEffect(() => {
    if (!navOpen) return;
    const away = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setNavOpen(false);
    };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [navOpen]);

  // Keep the joystick sitting just above the Go to box, however tall it gets.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--nav-h", `${nav.offsetHeight}px`));
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    usePlay.getState().hydrate();
    useSound.getState().hydrate();
    const asked = new URLSearchParams(window.location.search).get("place");
    // links shared before a place was renamed
    const id = asked === "jews-house" ? "normans-house" : asked;
    const p = PLACES.find((x) => x.id === id && inSeason(x, currentSeason()));
    if (p) usePlay.getState().openPlace(p);
  }, []);

  // Sent here by a prospect link: once the town is up, the Imp walks to their shop and its card opens on arrival.
  const sentToShop = useRef(false);
  useEffect(() => {
    if (!ready || sentToShop.current || !hasShopLink() || new URLSearchParams(window.location.search).has("place")) return;
    sentToShop.current = true;
    const lot = usePlay.getState().shop?.lot;
    const p = PLACES.find((x) => x.id === lot);
    if (p) walkTo(p);
  }, [ready]);

  // The taxi rank in town opens Go to, set to taxis.
  useEffect(() => {
    const go = () => setNavOpen(true);
    window.addEventListener("imp:goto", go);
    return () => window.removeEventListener("imp:goto", go);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = usePlay.getState();
      if (e.key === "Escape") {
        st.setTower(false);
        st.setBadge(false);
        st.close();
        st.endTalk();
        setNavOpen(false);
      }
      if (e.key.toLowerCase() !== "e" || st.open || e.repeat) return;
      if (st.talk) st.nextLine();
      else if (autoWalking()) return; // on the way somewhere: don't go into whatever we're passing
      else if (st.nearNpc) st.startTalk(st.nearNpc);
      else if (st.near) st.openPlace(st.near);
      else {
        setNudge(true);
        clearTimeout(nudgeTimer.current);
        nudgeTimer.current = setTimeout(() => setNudge(false), 2000);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {!ready && <div className={s.loading}>Building the town…</div>}
      {!narrow && <div className={`${s.card} ${s.title}`}>
        <h1>Imp&apos;s High Street</h1>
        <p>
          Walk around the work of <Link href="/">Design Imp</Link> · <Link href="/#work">Prefer a list?</Link>
        </p>
      </div>}
      {narrow && (
        <button className={`${s.card} ${s.menuBtn}`} aria-expanded={menuOpen} aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "✕" : "☰"} <span>Menu</span>
        </button>
      )}
      {(!narrow || menuOpen) && (
      <div
        className={narrow ? s.menuPanel : undefined}
        onClick={narrow ? (e) => { if (!(e.target as HTMLElement).closest(`.${s.lbl}`)) setMenuOpen(false); } : undefined}
      >
      <div className={s.status}>
        <Link className={`${s.card} ${s.home}`} href="/" aria-label="Back to the Design Imp home page" title="Back to designimp.com">
          <svg viewBox="0 0 64 64" width="20" height="20" aria-hidden="true">
            <path fill="#C8973A" stroke="#1a1320" strokeWidth="3" strokeLinejoin="round" d="M8 30C8 22 10 12 13 4C16 11 20 16 26 18H38C44 16 48 11 51 4C54 12 56 22 56 30V46C56 53 51 58 44 58H20C13 58 8 53 8 46Z" />
            <path fill="#111113" d="M17 32L28 35.5L27 40C23.5 41 19.5 39.5 17 36Z" />
            <path fill="#111113" d="M47 32L36 35.5L37 40C40.5 41 44.5 39.5 47 36Z" />
            <path fill="none" stroke="#111113" strokeWidth="3.6" strokeLinecap="round" d="M24 47Q32 52.5 40 47" />
          </svg>
          {!narrow && "Home"}
        </Link>
        <button className={`${s.card} ${s.tourBtn}`} onClick={startTour} title="A guided walk past every client, ending at Design Imp HQ">
          {narrow ? "Tour" : "Take the tour"}
        </button>
        <button className={s.card} onClick={toggleNight} aria-label={night ? "Switch to day" : "Switch to night"} title={night ? "Day" : "Night"}>
          {night ? "☾" : "☀"}
        </button>
        <button className={s.card} onClick={toggleSound} aria-pressed={sound} aria-label="Sound" title={sound ? "Sound on" : "Sound off"}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
            {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13" /> : <path d="M17 9l5 6M22 9l-5 6" />}
          </svg>
        </button>
        <button className={s.card} onClick={() => setPhoto(true)} aria-label="Photo mode" title="Photo mode: take a picture or a clip to share">
          📷
        </button>
        <button className={s.card} onClick={toggleStreet} aria-pressed={street} title={street ? "Back to map view" : "Street view"}>
          {narrow ? (street ? "Map" : "Street") : street ? "Map view" : "Street view"}
        </button>
        {caseClues.includes("start") && (
          <button className={s.card} aria-expanded={casebookOpen} onClick={() => setCasebookOpen(!casebookOpen)} title="Your Casebook: clues and cases">
            {narrow ? "Case" : "Casebook"}
          </button>
        )}
        <button className={`${s.card} ${spotter ? s.spotter : ""}`} aria-live="polite" aria-expanded={huntOpen} onClick={() => setHuntOpen(!huntOpen)} title="Imp hunt clues">
          {/* shorter on phones, to save room */}
          {spotter ? (narrow ? "Spotter ★" : "Imp Spotter ★") : `${narrow ? "Imps" : "Imps found"} ${found.length}/${total}`}
        </button>
      </div>
      <nav ref={navRef} className={`${s.card} ${s.places} ${navOpen ? "" : s.shut}`} aria-label="Places">
        <button className={s.lbl} onClick={() => setNavOpen(!navOpen)} aria-expanded={navOpen}>
          Go to {navOpen ? "▴" : "▾"}
        </button>
        {navOpen && <TravelToggle />}
        {navOpen && PLACES.filter((p) => inSeason(p, season)).map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setNavOpen(false);
              track("play_goto_used", { place: p.id });
              walkTo(p);
            }}
          >
            <i style={{ background: hex(p.wall) }} />
            {p.nav ?? (p.kicker.startsWith("Case study") ? p.name : p.kicker)}
          </button>
        ))}
      </nav>
      {narrow && touch && !street && !tower && (
        <button className={`${s.card} ${s.moveBtn}`} aria-pressed={moveOn} onClick={() => setMoveOn(!moveOn)}>
          {moveOn ? "Hide pad" : "Move pad"}
        </button>
      )}
      </div>
      )}
      <HuntPanel />
      <Casebook />
      {!narrow && <WeatherChip narrow={narrow} />}
      <TourBar />
      {!narrow && <WhatsOn />}
      <TowerBar />
      {!narrow && <Minimap />}
      {!narrow && <div className={s.zoom}>
        <button className={s.card} onClick={() => zoomBy(-0.3)} aria-label="Zoom in">
          +
        </button>
        <button className={s.card} onClick={() => zoomBy(0.3)} aria-label="Zoom out">
          −
        </button>
      </div>}
      {touch && (street || tower || moveOn) && (
        <>
          {padFloat ? <FloatingPad left={padLeft} /> : <Joystick left={padLeft} />}
          <button className={`${s.card} ${s.padSide} ${s.padMode} ${padLeft ? s.padSideL : ""}`} onClick={flipMode}>
            {padFloat ? "Pad: floating" : "Pad: fixed"}
          </button>
          <button className={`${s.card} ${s.padSide} ${padLeft ? s.padSideL : ""}`} onClick={flipPad} aria-label={padLeft ? "Move the pad to the right" : "Move the pad to the left"}>
            {padLeft ? "Pad to right ▶" : "◀ Pad to left"}
          </button>
        </>
      )}
      {badge && (
        <div className={`${s.card} ${s.badge}`} role="dialog" aria-label="Imp Spotter badge">
          <div className={s.medal}>★</div>
          <h2>Imp Spotter!</h2>
          <p>You found all {total} hidden imps and earned the Imp Spotter badge. Fancy a free mockup of your own website next?</p>
          <button
            className={s.cta}
            onClick={() => {
              setBadge(false);
              openPlace(PLACES.find((p) => p.id === "tolet-west")!);
            }}
          >
            Get my free mockup →
          </button>
          <button className={s.close} onClick={() => setBadge(false)}>
            ✕
          </button>
        </div>
      )}
      {greet && (
        <div className={`${s.card} ${s.welcome}`} role="dialog" aria-label="Welcome">
          <b>Hello, I&apos;m the Imp!</b>
          <p>Every shop on this street is a real Design Imp client. Pop in to see their new websites.</p>
          <button
            className={s.cta}
            onClick={() => {
              setWelcome(false);
              startTour();
            }}
          >
            Take the tour →
          </button>
          <button className={s.skip} onClick={() => setWelcome(false)}>
            I&apos;ll explore
          </button>
        </div>
      )}
      <div className={`${s.card} ${s.hint}`}>
        {street ? (
          <>
            <kbd>W</kbd>
            <kbd>S</kbd> walk · <kbd>A</kbd>
            <kbd>D</kbd> turn · drag to look · <kbd>E</kbd> enter or chat
          </>
        ) : (
          <>
            <kbd>WASD</kbd> walk · click to go · <kbd>E</kbd> enter or chat
          </>
        )}
      </div>
      {hover && !open && (
        <div
          className={`${s.card} ${s.peek}`}
          style={{ left: Math.min(hover.x + 16, window.innerWidth - 276), top: Math.min(hover.y + 16, window.innerHeight - 190), "--c": hex(hover.place.wall) } as React.CSSProperties}
          onPointerEnter={keepHover}
          onPointerLeave={leaveCard}
        >
          <div className={s.kicker}>{hover.place.kicker}</div>
          <b>{hover.place.name}</b>
          <p>{blurb(hover.place)}</p>
          <button
            onClick={() => {
              leaveCard();
              setHover(null);
              openPlace(hover.place);
            }}
          >
            Learn more →
          </button>
        </div>
      )}
      {talk ? (
        <button className={`${s.card} ${s.speech}`} onClick={nextLine} aria-live="polite">
          <b>{talk.npc.name}</b>
          <span>{(talk.lines ?? talk.npc.lines)[talk.line]}</span>
          <small>
            <kbd>E</kbd> {talk.line + 1 < (talk.lines ?? talk.npc.lines).length ? "more" : "bye"}
          </small>
        </button>
      ) : nearNpc && !open ? (
        <button className={`${s.card} ${s.prompt}`} onClick={() => startTalk(nearNpc)}>
          <kbd>E</kbd>
          <span>Talk to {nearNpc.name}</span>
        </button>
      ) : near && !open ? (
        <button className={`${s.card} ${s.prompt}`} onClick={() => openPlace(near)}>
          <kbd>E</kbd>
          <span>{["lot", "tank", "gate", "bridge", "arch", "oldhouse", "ruins", "mill", "memorial", "romangate"].includes(near.kind ?? "shop") ? "Look at" : "Enter"} {near.name}</span>
        </button>
      ) : (
        nudge &&
        !open && (
          <div className={`${s.card} ${s.nudge}`} role="status">
            Walk up to a door to go in
          </div>
        )
      )}
      <aside
        className={`${s.panel} ${open ? s.open : ""}`}
        style={{ "--c": open ? hex(open.wall) : undefined } as React.CSSProperties}
        aria-live="polite"
        aria-hidden={!open}
        inert={!open}
      >
        <div className={s.awning} />
        <button className={s.close} onClick={close}>
          Close ✕
        </button>
        {open && (
          <div>
            <TourStep open={open} />
            <div className={s.kicker}>{openShop ? "Opening soon" : open.kicker}</div>
            <h2>{openShop ? shopSign(openShop) : open.name}</h2>
            {open.image && (
              <Image className={s.shot} src={open.image.src} alt={open.image.alt} width={800} height={500} sizes="380px" />
            )}
            {open.intro.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {open.items && (
              <ul>
                {open.items.map((i) => (
                  <li key={i.title}>
                    {i.href ? (
                      // an exhibit: a picture of the site, linking to its case study
                      <Link className={s.exhibit} href={i.href} onClick={() => track("play_case_study_clicked", { place: open.id, target: i.href ?? "" })}>
                        {i.image && <Image src={i.image} alt="" width={800} height={500} sizes="340px" />}
                        <b>{i.title} →</b>
                        <span>{i.detail}</span>
                      </Link>
                    ) : (
                      <>
                        <b>{i.title}</b>
                        <span>{i.detail}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {open.results && open.results.length > 0 && (
              <div className={s.results}>
                <h3>Results</h3>
                <dl>
                  {open.results.map((r) => (
                    <div key={r.label}>
                      <dt>{r.value}</dt>
                      <dd>{r.label}</dd>
                      <dd className={s.source}>Source: {r.source}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {open.id === "hq" && (
              <Link className={s.cta} href={mockupHref(yourShop)} onClick={() => track("play_card_link_clicked", { place: "hq-quote" })}>
                {yourShop ? `Get a quote for ${yourShop}` : "Get a quote"} →
              </Link>
            )}
            {open.kind === "cathedral" && (
              <button className={s.cta} onClick={() => usePlay.getState().setTower(true)}>
                Climb the central tower ↑
              </button>
            )}
            <MiniGame key={open.id} place={open.id} />
            {open.kind === "lot" && <PlayLeadForm lot={open.id} styler />}
            {open.link?.external ? (
              <a className={s.cta} href={open.link.href} target="_blank" rel="noopener noreferrer" onClick={() => track("play_external_link_clicked", { place: open.id })}>
                {open.link.label} ↗
              </a>
            ) : (
              open.link && (
                <Link className={s.cta} href={open.kind === "lot" ? mockupHref(openShop) : open.link.href} onClick={() => track("play_card_link_clicked", { place: open.id })}>
                  {open.link.label} →
                </Link>
              )
            )}
          </div>
        )}
      </aside>
      <TaxiRide />
    </>
  );
}

// Up the cathedral's central tower: what you're looking at, buttons to turn, and the way down.
function TowerBar() {
  const tower = usePlay((st) => st.tower);
  if (!tower) return null;
  const turn = (by: number) => {
    game.face += by;
  };
  return (
    <div className={`${s.card} ${s.tourBar}`} role="status" aria-live="polite">
      <small>Lincoln Cathedral · the central tower</small>
      <b>The view over Lincoln</b>
      <div>
        <button className={s.skip} onClick={() => turn(Math.PI / 4)} aria-label="Turn left">
          ◀ Turn
        </button>
        <button className={s.skip} onClick={() => turn(-Math.PI / 4)} aria-label="Turn right">
          Turn ▶
        </button>
        <button className={s.cta} onClick={() => usePlay.getState().setTower(false)}>
          Come down ↓
        </button>
      </div>
    </div>
  );
}
