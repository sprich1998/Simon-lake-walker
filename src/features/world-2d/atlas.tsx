"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ambience } from "./ambience";
import type { WorldEngine } from "./engine";
import { Icon } from "./icons";
import {
  art,
  chapters,
  effects,
  frames,
  landmarks,
  type Action,
  type Chapter,
  type Quality,
  type WorldEvent,
} from "./scene";

type Sheet = Chapter | "guide" | "settings";
const captions: Record<Chapter, string> = {
  about: "The balcony bedroom",
  career: "The observatory",
  creation: "The workshop",
  postOffice: "The village mailroom",
};

export function Atlas({ entries }: { entries: Record<Chapter, ReactNode> }) {
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null),
    viewport = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    guide = useRef<HTMLButtonElement>(null);
  const pressedInDialog = useRef(false);
  const closeButton = useRef<HTMLButtonElement>(null),
    backButton = useRef<HTMLButtonElement>(null),
    returnFocus = useRef<HTMLElement | null>(null);
  const engine = useRef<WorldEngine | null>(null),
    ambience = useRef<Ambience | null>(null);
  const debugText = useRef<HTMLOutputElement>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null),
    [sound, setSound] = useState(true);
  const [quality, setQuality] = useState<Quality>("high"),
    qualityRef = useRef<Quality>("high");
  const [ready, setReady] = useState(false),
    [debug, setDebug] = useState(false);
  const [message, setMessage] = useState("");
  const paused = useRef(false);
  const [enabled, setEnabled] = useState(new Set(effects));

  const open = useCallback((page: Sheet) => {
    if (!dialog.current?.open) {
      pressedInDialog.current = false;
      const focus = document.activeElement;
      returnFocus.current =
        focus instanceof HTMLElement && focus !== document.body
          ? focus
          : guide.current;
    }
    setSheet(page);
  }, []);

  const receive = useCallback(
    (event: WorldEvent) => {
      switch (event.type) {
        case "play":
          router.push("/playground");
          break;
        case "blog":
          router.push("/blog");
          break;
        case "guide":
          open("guide");
          break;
        case "chapter":
          open(event.chapter);
          break;
        case "pet":
          setMessage("The cat leans into your hand.");
          break;
        case "cat":
          setMessage("The cat greets you.");
          break;
      }
    },
    [open, router],
  );

  useEffect(() => {
    const container = host.current!,
      view = viewport.current!;
    view.scrollLeft = (view.scrollWidth - view.clientWidth) * 0.4;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("atlas-quality");
    } catch {}
    const level =
      saved === "low" || saved === "medium" || saved === "high"
        ? saved
        : matchMedia("(pointer:coarse)").matches
          ? "medium"
          : "high";
    qualityRef.current = level;
    let disposed = false;
    let world: WorldEngine | undefined;
    const inspect =
      process.env.NODE_ENV === "development" &&
      new URLSearchParams(location.search).has("worldDebug");
    function fallback() {
      world?.destroy();
      engine.current = null;
      setReady(false);
    }
    container.addEventListener("worldlost", fallback);
    async function boot() {
      try {
        const { WorldEngine } = await import("./engine");
        if (disposed) return;
        setDebug(inspect);
        setQuality(qualityRef.current);
        world = new WorldEngine(
          container,
          {
            event: receive,
            debug: (text) => {
              if (debugText.current) debugText.current.textContent = text;
            },
          },
          inspect,
        );
        await world.start(qualityRef.current);
        if (disposed) return;
        engine.current = world;
        world.setQuality(qualityRef.current);
        world.setPaused(paused.current);
        setReady(true);
      } catch (error) {
        if (!disposed) {
          if (process.env.NODE_ENV === "development")
            console.warn("Atlas renderer unavailable", error);
          fallback();
        }
      }
    }
    void boot();
    return () => {
      disposed = true;
      container.removeEventListener("worldlost", fallback);
      world?.destroy();
      engine.current = null;
    };
  }, [receive]);

  useEffect(() => {
    paused.current = Boolean(sheet);
    engine.current?.setPaused(paused.current);
    const modal = dialog.current;
    if (sheet && modal && !modal.open) modal.showModal();
    else if (!sheet && modal?.open) modal.close();
    if (!sheet || !modal) return;
    modal.scrollTop = 0;
    const focus = sheet in chapters ? backButton : closeButton;
    focus.current?.focus();
  }, [sheet]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2600);
    return () => clearTimeout(timer);
  }, [message]);

  function activate(action: Action) {
    if (engine.current) {
      engine.current.activate(action);
      return;
    }
    if (
      action === "blog" ||
      action === "play" ||
      action === "guide" ||
      action === "cat" ||
      action === "pet"
    )
      receive({ type: action });
    else receive({ type: "chapter", chapter: action });
  }
  function changeQuality(level: Quality) {
    qualityRef.current = level;
    setQuality(level);
    engine.current?.setQuality(level);
    try {
      localStorage.setItem("atlas-quality", level);
    } catch {}
  }
  const createAmbience = useEffectEvent(() => new Ambience(sound));

  useEffect(() => {
    try {
      const audio = createAmbience();
      ambience.current = audio;
      return () => {
        audio.destroy();
        ambience.current = null;
      };
    } catch {
      // Web Audio can be unavailable even when the illustrated map is usable.
    }
  }, []);

  function toggleSound() {
    const enabled = !sound;
    ambience.current?.setEnabled(enabled);
    setSound(enabled);
    if (enabled && !ambience.current)
      setMessage("Audio is unavailable in this browser.");
  }
  const isChapter = sheet !== null && sheet in chapters;
  return (
    <main className="atlas">
      <h1 className="sr-only">Simon’s Atlas</h1>
      <button
        ref={guide}
        className="keyboard-guide"
        onClick={() => open("guide")}
      >
        Open field guide
      </button>
      <div
        ref={viewport}
        className="map-viewport"
        aria-label="Illustrated village"
      >
        <div className="map-art">
          <picture>
            <img
              className="map-poster"
              src={art.background}
              width={art.width}
              height={art.height}
              fetchPriority="high"
              alt="Simon’s lantern-lit village beneath an ancient tree, with five portfolio buildings, a traveler and cat, and a distant castle."
            />
          </picture>
          <div ref={host} className="map-canvas" aria-hidden="true" />
          {!ready && (
            <svg
              className="map-hit"
              viewBox={"0 0 " + art.width + " " + art.height}
              aria-hidden="true"
            >
              {landmarks.map(({ id, action, area }) => {
                const props = {
                  onClick: () => activate(action),
                };
                if (area.type === "rect")
                  return <rect key={id} {...props} {...area} />;
                if (area.type === "circle")
                  return (
                    <circle
                      key={id}
                      {...props}
                      cx={area.x}
                      cy={area.y}
                      r={area.radius}
                    />
                  );
                return (
                  <polygon key={id} {...props} points={area.points.join(" ")} />
                );
              })}
            </svg>
          )}
        </div>
      </div>
      {debug && <output ref={debugText} className="world-debug" />}
      <span className="sr-only" role="status">
        {message}
      </span>
      <button
        className="sound-toggle"
        aria-label={sound ? "Mute sound" : "Unmute sound"}
        title={sound ? "Mute sound" : "Unmute sound"}
        onClick={toggleSound}
      >
        <Icon name={sound ? "sound" : "mute"} size={21} />
      </button>
      <dialog
        ref={dialog}
        className={isChapter ? "atlas-dialog building-screen" : "atlas-dialog"}
        aria-labelledby="entry-title"
        onClose={() => {
          setSheet(null);
          returnFocus.current?.focus({ preventScroll: true });
        }}
        onClickCapture={(e) => {
          // A touch ending on the canvas can synthesize a click inside the newly opened dialog.
          if (e.detail > 0 && !pressedInDialog.current) {
            e.preventDefault();
            e.stopPropagation();
          }
          pressedInDialog.current = false;
        }}
        onPointerDown={(e) => {
          pressedInDialog.current = true;
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              setSheet(null);
          }
        }}
      >
        {isChapter ? (
          <>
            <img
              className="building-painting"
              src={art.background}
              width={art.width}
              height={art.height}
              alt={`The village, framed on ${captions[sheet as Chapter].toLowerCase()}`}
              style={{ objectPosition: frames[sheet as Chapter] }}
            />
            <div className="building-shade" aria-hidden="true" />
            <div className="building-panel">
              <button
                ref={backButton}
                className="building-back"
                autoFocus
                onClick={() => setSheet(null)}
              >
                <Icon name="arrow" />
                Back
              </button>
              <div className="entry-body">
                <p className="entry-caption">{captions[sheet as Chapter]}</p>
                <h2 id="entry-title">{chapters[sheet as Chapter]}</h2>
                {entries[sheet as Chapter]}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="entry-bar">
              <span>
                <Icon name="book" size={16} /> Field guide
              </span>
              <button
                ref={closeButton}
                autoFocus
                aria-label="Close dialog"
                onClick={() => setSheet(null)}
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="entry-body">
              {sheet === "guide" && (
                <>
                  <h2 id="entry-title">Village landmarks</h2>
                  <div className="chapter-list">
                    {(Object.keys(chapters) as Chapter[]).map((key) => (
                      <button key={key} onClick={() => open(key)}>
                        {chapters[key]} <Icon name="arrow" />
                      </button>
                    ))}
                    <Link href="/blog">
                      Blog <Icon name="arrow" />
                    </Link>
                  </div>
                  <div className="entry-links">
                    <button onClick={() => open("settings")}>World settings</button>
                    <a href="/cv">CV →</a>
                    <Link href="/work">Work index →</Link>
                    <a href="/playground">3D playground →</a>
                  </div>
                  <div className="companion-actions">
                    <button
                      onClick={() => {
                        setSheet(null);
                        activate("pet");
                      }}
                    >
                      Pet the cat
                    </button>
                    <button
                      onClick={() => {
                        setSheet(null);
                        activate("cat");
                      }}
                    >
                      Greet the cat
                    </button>
                  </div>
                </>
              )}
              {sheet === "settings" && (
                <>
                  <h2 id="entry-title">World settings</h2>
                  <fieldset>
                    <legend>Graphics quality</legend>
                    <div className="quality-options">
                      {(["low", "medium", "high"] as const).map((level) => (
                        <label key={level}>
                          <input
                            type="radio"
                            name="quality"
                            checked={quality === level}
                            onChange={() => changeQuality(level)}
                          />
                          {level}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {debug && (
                    <fieldset>
                      <legend>Scene effects</legend>
                      {effects.map((effect) => (
                        <label key={effect}>
                          <input
                            type="checkbox"
                            checked={enabled.has(effect)}
                            onChange={(e) => {
                              const on = e.target.checked;
                              const next = new Set(enabled);
                              if (on) next.add(effect);
                              else next.delete(effect);
                              setEnabled(next);
                              engine.current?.toggle(effect, on);
                            }}
                          />
                          {effect}
                        </label>
                      ))}
                    </fieldset>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </dialog>
      <noscript>
        <section className="static-entries">
          <h2>Field guide</h2>
          {(Object.keys(chapters) as Chapter[]).map((key) => (
            <section key={key}>
              <h3>{chapters[key]}</h3>
              {entries[key]}
            </section>
          ))}
          <Link href="/blog">Blog</Link> · <a href="/playground">3D playground</a>
        </section>
      </noscript>
    </main>
  );
}
