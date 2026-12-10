"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { site } from "@/content/site";
import { Ambience } from "./ambience";
import type { WorldEngine } from "./engine";
import { Icon } from "./icons";
import {
  art,
  chapters,
  effects,
  landmarks,
  type Action,
  type Chapter,
  type Quality,
  type WorldEvent,
} from "./scene";

type Sheet = Chapter | "guide" | "settings";
const captions: Record<Chapter, string> = {
  about: "The scribe’s house",
  projects: "The orrery",
  creativity: "The workshop",
  achievements: "The trophy hall",
  adventure: "The campsite",
};

export function Atlas({ entries }: { entries: Record<Chapter, ReactNode> }) {
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null),
    viewport = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    guide = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null),
    returnFocus = useRef<HTMLElement | null>(null);
  const engine = useRef<WorldEngine | null>(null),
    ambience = useRef<Ambience | null>(null);
  const debugText = useRef<HTMLOutputElement>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null),
    [sound, setSound] = useState(false);
  const [quality, setQuality] = useState<Quality>("high"),
    qualityRef = useRef<Quality>("high");
  const [ready, setReady] = useState(false),
    [debug, setDebug] = useState(false);
  const [label, setLabel] = useState(""),
    [message, setMessage] = useState("");
  const paused = useRef(false);
  const [enabled, setEnabled] = useState(new Set(effects));

  const open = useCallback((page: Sheet) => {
    if (!dialog.current?.open) {
      const focus = document.activeElement;
      returnFocus.current =
        focus instanceof HTMLElement && focus !== document.body
          ? focus
          : guide.current;
    }
    setSheet(page);
    closeButton.current?.focus();
  }, []);

  const receive = useCallback(
    (event: WorldEvent) => {
      switch (event.type) {
        case "play":
          router.push("/play");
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
            hover: setLabel,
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
      ambience.current?.destroy();
      ambience.current = null;
    };
  }, [receive]);

  useEffect(() => {
    paused.current = Boolean(sheet);
    engine.current?.setPaused(paused.current);
    const modal = dialog.current;
    if (sheet && modal && !modal.open) modal.showModal();
    else if (!sheet && modal?.open) modal.close();
    if (sheet && modal) modal.scrollTop = 0;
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
  async function toggleSound() {
    if (ambience.current) {
      ambience.current.destroy();
      ambience.current = null;
      setSound(false);
    } else {
      try {
        const audio = new Ambience();
        ambience.current = audio;
        await audio.start();
        if (ambience.current === audio) setSound(true);
      } catch {
        ambience.current?.destroy();
        ambience.current = null;
        setMessage("Audio is unavailable in this browser.");
      }
    }
  }
  const isChapter = sheet !== null && sheet in chapters;
  return (
    <main className="atlas">
      <header className="atlas-header">
        <h1>
          <Icon name="compass" size={32} />
          <span>Simon’s Atlas</span>
        </h1>
        <nav aria-label="Professional links">
          <a href="/cv">CV</a>
          <a href={site.contact[2].href}>
            GitHub <span>↗</span>
          </a>
          <a href={site.contact[0].href}>
            Contact <span>↗</span>
          </a>
        </nav>
      </header>
      <div className="map-frame">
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
                {landmarks.map(({ id, action, area, label }) => {
                  const props = {
                    onClick: () => activate(action),
                    onPointerEnter: () => setLabel(label),
                    onPointerLeave: () => setLabel(""),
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
                    <polygon
                      key={id}
                      {...props}
                      points={area.points.join(" ")}
                    />
                  );
                })}
              </svg>
            )}
          </div>
        </div>
        <i className="frame-corner nw" />
        <i className="frame-corner ne" />
        <i className="frame-corner sw" />
        <i className="frame-corner se" />
        {debug && <output ref={debugText} className="world-debug" />}
      </div>
      <footer className="atlas-dock">
        <button
          ref={guide}
          onClick={() => open("guide")}
          className="guide-button"
        >
          <Icon name="book" />
          Field guide
        </button>
        <span className="atlas-hint" aria-live="polite">
          {message || label || "Select a landmark to explore"}
        </span>
        <div className="atlas-tools">
          <button
            aria-label={sound ? "Mute ambience" : "Enable ambience"}
            aria-pressed={sound}
            title={sound ? "Mute ambience" : "Enable ambience"}
            onClick={toggleSound}
          >
            <Icon name={sound ? "sound" : "mute"} />
          </button>
          <button
            aria-label="World settings"
            title="World settings"
            onClick={() => open("settings")}
          >
            <Icon name="sliders" />
          </button>
          <a
            href="/play"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                activate("play");
              }
            }}
          >
            <Icon name="portal" />
            Playground <Icon name="arrow" size={15} />
          </a>
        </div>
      </footer>
      <nav aria-label="Village landmarks" className="mobile-guide">
        {(Object.keys(chapters) as Chapter[]).map((key) => (
          <button key={key} onClick={() => open(key)}>
            {chapters[key]} <span>↗</span>
          </button>
        ))}
      </nav>
      <dialog
        ref={dialog}
        className="atlas-dialog"
        aria-labelledby="entry-title"
        onClose={() => {
          setSheet(null);
          returnFocus.current?.focus({ preventScroll: true });
        }}
        onPointerDown={(e) => {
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
          {isChapter && (
            <>
              <p className="entry-caption">{captions[sheet as Chapter]}</p>
              <h2 id="entry-title">{chapters[sheet as Chapter]}</h2>
              {entries[sheet as Chapter]}
            </>
          )}
          {sheet === "guide" && (
            <>
              <h2 id="entry-title">Village landmarks</h2>
              <div className="chapter-list">
                {(Object.keys(chapters) as Chapter[]).map((key) => (
                  <button key={key} onClick={() => open(key)}>
                    {chapters[key]} <Icon name="arrow" />
                  </button>
                ))}
              </div>
              <div className="entry-links">
                <a href="/cv">CV →</a>
                <Link href="/work">Work index →</Link>
                <a href="/play">3D playground →</a>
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
          <a href="/play">3D playground</a>
        </section>
      </noscript>
    </main>
  );
}
