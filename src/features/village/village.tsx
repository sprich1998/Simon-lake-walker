"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Controls } from "./controller";
import styles from "./village.module.css";

function Icon({ name }: { name: "back" | "camera" | "reset" | "up" | "down" }) {
  const paths = {
    back: "M19 12H5m6-6-6 6 6 6",
    camera:
      "M3 7h4l1.5-2h7L17 7h4v12H3z M15.5 12.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
    reset: "M4 10a8 8 0 1 1 1 7 M4 4v6h6",
    up: "M5 15l7-7 7 7",
    down: "M5 9l7 7 7-7",
  };
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Village() {
  const canvas = useRef<HTMLCanvasElement>(null),
    controls = useRef<Controls | null>(null),
    knob = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"),
    [free, setFree] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true,
      close: (() => void) | undefined;
    import("./engine")
      .then(({ startVillage }) => {
        if (!active || !canvas.current) return;
        close = startVillage(
          canvas.current,
          (c) => {
            controls.current = c;
            setState("ready");
          },
          setFree,
          () => setState("error"),
        );
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
      controls.current = null;
      close?.();
    };
  }, [attempt]);
  const release = () => {
    if (controls.current) {
      controls.current.stickX = 0;
      controls.current.stickY = 0;
    }
    if (knob.current) knob.current.style.transform = "translate(0,0)";
  };
  function steer(e: React.PointerEvent<HTMLDivElement>) {
    const pad = e.currentTarget,
      ctl = controls.current;
    if (!ctl || !pad.hasPointerCapture(e.pointerId)) return;
    const r = pad.getBoundingClientRect(),
      dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height / 2);
    const scale = Math.max(r.width * 0.36, Math.hypot(dx, dy));
    ctl.stickX = dx / scale;
    ctl.stickY = -dy / scale;
    if (knob.current)
      knob.current.style.transform = `translate(${ctl.stickX * 21}px,${-ctl.stickY * 21}px)`;
  }
  return (
    <main className={styles.world} aria-label="Playground">
      <canvas
        key={attempt}
        className={styles.canvas}
        ref={canvas}
        tabIndex={0}
        aria-label="Three-dimensional lantern village"
        aria-describedby="village-help"
      />
      {state !== "ready" && <div className={styles.poster} />}
      <nav className={styles.navigation} aria-label="Playground navigation">
        <Link className={styles.pill} href="/">
          <Icon name="back" />
          Atlas
        </Link>
        {state === "ready" && (
          <div className={styles.tools}>
            <button
              aria-label={free ? "Follow traveler" : "Detach camera"}
              aria-pressed={free}
              title={free ? "Follow traveler (C)" : "Free camera (C)"}
              onClick={() => controls.current?.toggle()}
            >
              <Icon name="camera" />
              <span>{free ? "Follow traveler" : "Free camera"}</span>
            </button>
            <button
              aria-label="Return to starting view"
              title="Return to starting view (R)"
              onClick={() => controls.current?.reset()}
            >
              <Icon name="reset" />
            </button>
          </div>
        )}
      </nav>
      {state === "loading" && (
        <p className={styles.status} role="status">
          <span className={styles.spark} />
          Entering the village
        </p>
      )}
      {state === "error" && (
        <div className={styles.status} role="status">
          The 3D village needs WebGL 2.{" "}
          <button
            onClick={() => {
              setState("loading");
              setAttempt((a) => a + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}
      {state === "ready" && (
        <>
          <div className={styles.guide} id="village-help">
            <span className={styles.keyboard}>
              <kbd>W A S D</kbd>
              {free ? "Fly" : "Walk"}
            </span>
            <span className={styles.touchHint}>
              {free ? "Joystick to fly" : "Joystick to walk"}
            </span>
            <span>Drag to look</span>
            <span className={styles.keyboard}>
              {free ? (
                <>
                  <kbd>Q / E</kbd>Height
                </>
              ) : (
                <>Scroll to zoom</>
              )}
            </span>
          </div>
          <div
            className={styles.pad}
            aria-label="Movement joystick"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              steer(e);
            }}
            onPointerMove={steer}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
          >
            <span ref={knob} />
          </div>
          {free && (
            <div className={styles.lift}>
              {(["up", "down"] as const).map((direction, i) => (
                <button
                  key={direction}
                  aria-label={"Fly " + direction}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    if (controls.current) controls.current.lift = i ? -1 : 1;
                  }}
                  onLostPointerCapture={() => {
                    if (controls.current) controls.current.lift = 0;
                  }}
                >
                  <Icon name={direction} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <noscript>
        <p className={styles.status}>
          Enable JavaScript to walk through the village.
        </p>
      </noscript>
    </main>
  );
}
