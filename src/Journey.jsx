import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Sun,
  Moon,
  Sunset,
  Clock,
  CloudSnow,
  Settings2,
  Volume2,
  VolumeX,
  Pause,
  Play,
  ArrowDown,
  ArrowRight,
  Mountain,
} from "lucide-react";
import { sound } from "./sound";
import { travelTo, useMotionPreference } from "./useMotion";
import "./journey.css";

export default function Journey({ active, children }) {
  const reduced = useMotionPreference();
  const [failed, fail] = useState(false);
  const direct = useRef(Boolean(location.hash) || !active);
  const enabled = active && !failed && !reduced && !direct.current;
  const api = useRef(null),
    site = useRef(),
    stage = useRef(),
    canvas = useRef(),
    space = useRef(),
    bar = useRef(),
    meter = useRef();
  const [panel, open] = useState(""),
    [playing, play] = useState(false),
    [ending, end] = useState(false);
  const [settings, change] = useState({
    mode: "Day",
    quality: matchMedia("(max-width:760px)").matches ? "Low" : "Medium",
    weather: "Light",
    mute: false,
    volume: 0.35,
  });
  const state = useRef({ p: 0, x: 0, y: 0, night: 0 });
  const s = state.current;
  Object.assign(s, settings);
  function set(key, value) {
    api.current?.click();
    change((old) => ({ ...old, [key]: value }));
  }
  function jump(p, duration = 0) {
    travelTo(Math.round(space.current.offsetHeight * p), duration);
  }
  function skip() {
    end(false);
    open("");
    jump(1);
    requestAnimationFrame(() => site.current?.focus({ preventScroll: true }));
  }
  function finish() {
    open("");
    end(true);
    jump(0.509, 5);
  }
  async function toggle() {
    if (!api.current) api.current = sound(s);
    if (playing) {
      await api.current.ctx.suspend();
      Array.from(meter.current.children).forEach(
        (b) => (b.style.height = "4px"),
      );
    } else await api.current.ctx.resume();
    play(!playing);
  }
  useEffect(() => {
    const loader = document.getElementById("mountain-load");
    clearTimeout(window.bootTimeout);
    function reveal() {
      document.documentElement.classList.remove("loading-world");
      if (!loader.hidden) {
        loader.style.opacity = "0";
        loader.style.pointerEvents = "none";
        setTimeout(() => {
          loader.hidden = true;
        }, 370);
      }
    }
    if (!enabled) {
      reveal();
      return;
    }
    let disposed = false,
      engine,
      frame,
      trigger,
      entered = false;
    const root = site.current,
      box = stage.current,
      spacer = space.current;
    function move(e) {
      s.x = e.clientX / innerWidth - 0.5;
      s.y = e.clientY / innerHeight - 0.5;
    }
    function fallback() {
      if (!disposed) fail(true);
    }
    const el = canvas.current;
    const timeout = setTimeout(fallback, 20000);
    box.inert = true;
    root.inert = true;
    root.style.opacity = 0;
    function dismiss(e) {
      if (e.key === "Escape") open("");
    }
    window.addEventListener("keydown", dismiss);
    el.addEventListener("webglcontextlost", fallback);
    window.addEventListener("pointermove", move);
    function restore() {
      root.style.cssText = "";
      root.inert = false;
      box.hidden = true;
      entered = true;
    }
    function tick(time) {
      if (disposed) return;
      frame = requestAnimationFrame(tick);
      if (api.current?.ctx.state === "running") {
        const bins = api.current.update();
        Array.from(meter.current.children).forEach(
          (b, i) => (b.style.height = 3 + bins[i] * 0.07 + "px"),
        );
      }
      const p = (s.p = trigger.progress);
      if (p >= 1) {
        if (!entered) restore();
        return;
      }
      const distance = spacer.offsetHeight;
      entered = false;
      box.hidden = false;
      root.inert = true;
      const { scale, height } = engine.draw(p, time);
      const visible = Math.min(scale, height);
      root.style.setProperty(
        "--screen-open",
        Math.min(1, Math.max(0, (visible - 0.46) / 0.54)),
      );
      bar.current.style.transform = "scaleX(" + p + ")";
      box.style.setProperty("--intro", Math.max(0, 1 - p / 0.14));
      box.style.setProperty(
        "--end",
        Math.max(0, Math.min(1, (0.564 - p) * 24)),
      );
      box.style.setProperty("--ui", Math.min(1, (1 - p) * 24));
      box.querySelector(".explore")?.toggleAttribute("hidden", p > 0.14);
      box.querySelector(".farewell")?.toggleAttribute("inert", p > 0.56);
      const preview = p > 0.725 && engine;
      root.style.opacity = preview ? Math.min(1, (p - 0.725) * 24) : 0;
      root.style.transform = preview
        ? "translateY(" +
          (scrollY - distance + (innerHeight * (1 - visible)) / 2) +
          "px) scale(" +
          scale +
          ")"
        : "";
      root.style.clipPath = preview
        ? "inset(0 0 calc(100% - " + (innerHeight * visible) / scale + "px) 0)"
        : "";
    }
    trigger = ScrollTrigger.create({
      trigger: spacer,
      start: "top top",
      end: "bottom top",
      onUpdate(self) {
        if (
          s.ending &&
          (self.progress < 0.49 ||
            (self.direction > 0 && self.progress > 0.57 && self.progress < 1))
        )
          end(false);
      },
    });
    ScrollTrigger.refresh();
    import("./world")
      .then(({ world }) => (disposed ? null : world(el, s)))
      .then(async (result) => {
        if (disposed) return result?.dispose();
        engine = result;
        if (!loader.hidden) {
          travelTo(0, 0);
          engine.draw(0, performance.now());
          await Promise.all([
            document.fonts.ready,
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
          ]);
          if (disposed) return;
        }
        clearTimeout(timeout);
        box.inert = false;
        reveal();
        ScrollTrigger.refresh();
        tick(performance.now());
      })
      .catch((e) => {
        console.warn("Winter landscape unavailable", e);
        fallback();
      });
    return () => {
      disposed = true;
      clearTimeout(timeout);
      reveal();
      cancelAnimationFrame(frame);
      trigger.kill();
      window.removeEventListener("keydown", dismiss);
      restore();
      window.removeEventListener("pointermove", move);
      el.removeEventListener("webglcontextlost", fallback);
      engine?.dispose();
      api.current?.ctx.close();
      api.current = null;
      play(false);
      end(false);
      open("");
    };
  }, [enabled, s]);
  s.ending = ending;
  return (
    <>
      {enabled && (
        <>
          <div className="expanse" ref={space} />
          <div className="winter" ref={stage}>
            <canvas ref={canvas} aria-hidden="true" />
            {!ending && (
              <div className="summit">
                <span>MUHAMMAD AMIN</span>
              </div>
            )}
            {!ending && (
              <button className="explore" onClick={() => jump(0.17, 2)}>
                Scroll to Explore <ArrowDown size={18} />
              </button>
            )}
            <div className="ridge-ui">
              <div className="ridge-top">
                <div className="modes">
                  {[Sun, Sunset, Moon, Clock].map((Icon, i) => {
                    const name = ["Day", "Sunset", "Night", "Auto"][i];
                    return (
                      <button
                        key={name}
                        aria-label={name}
                        title={name}
                        aria-pressed={settings.mode === name}
                        onClick={() => set("mode", name)}
                      >
                        <Icon size={16} />
                        <span>{name}</span>
                      </button>
                    );
                  })}
                </div>
                <button onClick={skip}>
                  Skip Intro <ArrowRight size={16} />
                </button>
              </div>
              <div className="ridge-controls">
                <button
                  aria-label="Weather and graphics"
                  aria-expanded={panel === "sky"}
                  onClick={() => open(panel === "sky" ? "" : "sky")}
                >
                  <CloudSnow size={18} />
                  <Settings2 size={15} />
                </button>
                {panel === "sky" && (
                  <div className="ridge-panel">
                    {[
                      ["weather", "Clear", "Light", "Heavy"],
                      ["quality", "Low", "Medium", "High"],
                    ].map(([key, ...items]) => (
                      <div key={key}>
                        <strong>
                          {key === "weather" ? "Snowfall" : "Graphics"}
                        </strong>
                        <div>
                          {items.map((v) => (
                            <button
                              key={v}
                              aria-pressed={settings[key] === v}
                              onClick={() => set(key, v)}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="music">
                  <button
                    aria-label={playing ? "Pause sound" : "Play sound"}
                    onClick={toggle}
                  >
                    {playing ? <Pause size={16} /> : <Play size={16} />}
                    <span className="meter" ref={meter}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <i key={i} />
                      ))}
                    </span>
                  </button>
                  <button
                    aria-expanded={panel === "audio"}
                    aria-label="Audio settings"
                    onClick={() => open(panel === "audio" ? "" : "audio")}
                  >
                    {settings.mute ? (
                      <VolumeX size={17} />
                    ) : (
                      <Volume2 size={17} />
                    )}
                  </button>
                </div>
                {panel === "audio" && (
                  <div className="ridge-panel volume">
                    <button
                      aria-pressed={settings.mute}
                      onClick={() => set("mute", !settings.mute)}
                    >
                      Mute
                    </button>
                    <input
                      aria-label="Volume"
                      type="range"
                      min="0"
                      max="1"
                      step=".01"
                      value={settings.volume}
                      onChange={(e) => set("volume", +e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>
            {ending && (
              <div className="farewell">
                <strong>Great ideas start with a conversation.</strong>
                <div>
                  <button
                    onClick={() => {
                      skip();
                      travelTo(document.getElementById("contact"), 1);
                    }}
                  >
                    Contact Muhammad
                  </button>
                  <button
                    onClick={() => {
                      end(false);
                      jump(0, 4);
                    }}
                  >
                    Replay experience
                  </button>
                </div>
              </div>
            )}
            <div className="route-progress" ref={bar} />
          </div>
        </>
      )}
      {enabled && playing && (
        <button
          className="pause-trip"
          aria-label="Pause music"
          onClick={toggle}
        >
          <Pause size={17} />
        </button>
      )}
      <div className="real-site" ref={site} tabIndex={-1}>
        {children}
        {enabled && (
          <div className="return-trip">
            <button onClick={finish}>
              <Mountain size={18} />
              Return to Mountains
            </button>
          </div>
        )}
      </div>
    </>
  );
}
