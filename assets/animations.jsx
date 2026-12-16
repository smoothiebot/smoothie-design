/*! Adapted from Huashu Design. Include licenses/huashu-MIT.txt with redistributed copies.
MIT License

Copyright (c) 2026 alchaincyf (花叔 · 花生)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import * as React from "react";
const { createContext, useContext, useState, useEffect, useRef } = React;

const TimeContext = createContext({ time: 0, duration: 10, playing: false });
const SpriteContext = createContext(null);

const Easing = {
  linear: t => t,
  easeIn: t => t * t,
  easeOut: t => 1 - (1 - t) * (1 - t),
  easeInOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  expoOut: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  overshoot: t => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  spring: t => {
    const c = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c) + 1;
  },
  anticipation: t => {
    if (t < 0.2) return -0.3 * (t / 0.2) * (t / 0.2);
    const adjusted = (t - 0.2) / 0.8;
    return -0.012 + 1.012 * adjusted * adjusted * (3 - 2 * adjusted);
  },
};

function interpolate(t, input, output, easing) {
  const [inStart, inEnd] = input;
  const [outStart, outEnd] = output;

  if (t <= inStart) return outStart;
  if (t >= inEnd) return outEnd;

  let progress = (t - inStart) / (inEnd - inStart);
  if (easing) {
    progress = easing(progress);
  }

  return outStart + (outEnd - outStart) * progress;
}

function useTime() {
  const ctx = useContext(TimeContext);
  return ctx.time;
}

function useSprite() {
  const sprite = useContext(SpriteContext);
  if (!sprite) {
    return { t: 0, elapsed: 0, duration: 0 };
  }
  return sprite;
}

const stageStyles = {
  wrapper: {
    position: 'fixed',
    inset: 0,
    background: '#000',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: '-apple-system, sans-serif',
  },
  stageHolder: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  canvas: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transformOrigin: 'center center',
    background: '#111',
    overflow: 'hidden',
  },
  controls: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    backdropFilter: 'blur(10px)',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    color: '#fff',
    fontSize: 12,
    zIndex: 100,
  },
  button: {
    background: 'none',
    border: '1px solid rgba(255,255,255,0.3)',
    color: '#fff',
    padding: '6px 14px',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 12,
  },
  timeDisplay: {
    fontFamily: 'ui-monospace, monospace',
    fontVariantNumeric: 'tabular-nums',
    minWidth: 90,
  },
};

function Stage({ duration = 10, width = 1920, height = 1080, loop = true, children, bgColor = '#fff' }) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(() => typeof window === 'undefined' || window.__recording || !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [scale, setScale] = useState(1);
  const rafRef = useRef(null);



  const effectiveLoop = (typeof window !== 'undefined' && window.__recording) ? false : loop;

  useEffect(() => {
    function updateScale() {
      const vw = window.innerWidth;
      const vh = window.innerHeight - (window.__recording ? 0 : 56);
      const s = Math.min(vw / width, vh / height);
      setScale(s);
    }
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [width, height]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.__seekRender) {
      window.__ready = true;
      window.__seek = (t) => setTime(Math.min(t, duration - 0.001));
      return () => { delete window.__seek; delete window.__ready; };
    }
    if (!playing) return;
    let cancelled = false;
    let last = null;

    function tick(now) {
      if (cancelled) return;
      if (last === null) {
        last = now;
        if (typeof window !== 'undefined') window.__ready = true;
      }
      const delta = (now - last) / 1000;
      last = now;
      setTime(prev => {
        const next = prev + delta;
        if (next >= duration) {
          return effectiveLoop ? 0 : duration - 0.001;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    }

    const startAfterFonts = () => {
      if (cancelled) return;
      rafRef.current = requestAnimationFrame(tick);
    };
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startAfterFonts);
    } else {
      startAfterFonts();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [playing, duration, effectiveLoop]);



  const ctx = {
    time,
    duration,
    playing,
    setPlaying,
    setTime,
  };

  const canvasStyle = {
    ...stageStyles.canvas,
    width,
    height,
    background: bgColor,
    transform: `translate(-50%, -50%) scale(${scale})`,
  };

  return (
    <TimeContext.Provider value={ctx}>
      <div style={stageStyles.wrapper}>
        <div style={stageStyles.stageHolder}>
          <div style={canvasStyle}>
            {children}
          </div>
        </div>

        {(typeof window === 'undefined' || !window.__recording) && <div style={stageStyles.controls}>
          <button
            style={stageStyles.button}
            onClick={() => setPlaying(p => !p)}
          >
            {playing ? 'Pause' : 'Play'}
          </button>

          <button
            style={stageStyles.button}
            onClick={() => setTime(0)}
          >
            Restart
          </button>

          <div style={stageStyles.timeDisplay}>
            {time.toFixed(2)}s / {duration.toFixed(2)}s
          </div>

          <input type="range" min="0" max={duration} step="any" value={time}
              aria-label="Preview time" style={{ flex: 1, minWidth: 0 }}
              onChange={e => { setPlaying(false); setTime(Math.min(duration - 0.001, Number(e.target.value))); }} />
        </div>}
      </div>
    </TimeContext.Provider>
  );
}

function Sprite({ start = 0, end, children, style }) {
  const { time } = useContext(TimeContext);
  const actualEnd = end == null ? Infinity : end;

  if (time < start || time >= actualEnd) {
    return null;
  }

  const duration = actualEnd - start;
  const elapsed = time - start;
  const t = duration === 0 ? 1 : Math.max(0, Math.min(1, elapsed / duration));

  const spriteValue = { t, elapsed, duration, start, end: actualEnd };

  return (
    <SpriteContext.Provider value={spriteValue}>
      <div style={{ position: 'absolute', inset: 0, ...style }}>
        {children}
      </div>
    </SpriteContext.Provider>
  );
}


export { Stage, Sprite, useTime, useSprite, Easing, interpolate };
