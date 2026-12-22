import { useRef, useState } from 'react';

const SHAPES = [
  { name: 'Triangle', clip: 'polygon(50% 0%, 0% 100%, 100% 100%)' },
  { name: 'Arrow', clip: 'polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)' },
  { name: 'Pentagon', clip: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' },
  { name: 'Hexagon', clip: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' },
  { name: 'Star', clip: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' },
  { name: 'Parallelogram', clip: 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' },
  { name: 'Chevron', clip: 'polygon(100% 0%, 75% 50%, 100% 100%, 25% 100%, 0% 50%, 25% 0%)' },
  { name: 'Circle', clip: 'circle(50% at 50% 50%)' },
  { name: 'Ellipse', clip: 'ellipse(50% 30% at 50% 50%)' },
  { name: 'Rhombus', clip: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  { name: 'Message', clip: 'polygon(0% 0%, 100% 0%, 100% 75%, 75% 75%, 75% 100%, 50% 75%, 0% 75%)' },
  { name: 'Cross', clip: 'polygon(10% 25%, 35% 25%, 35% 0%, 65% 0%, 65% 25%, 90% 25%, 90% 65%, 65% 65%, 65% 100%, 35% 100%, 35% 65%, 10% 65%)' },
];

type Point = [number, number];

// Points of a polygon() preset, in percent. Circles and ellipses have none.
const pointsOf = (clip: string): Point[] =>
  clip.startsWith('polygon') ? [...clip.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(m => [Number(m[1]), Number(m[2])]) : [];

const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

const ARROWS: Record<string, Point> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const copyBtn = (copied: boolean) => ({ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, background: copied ? '#16a34a' : '#6366f1', border: 'none', cursor: 'pointer', color: '#fff', font: '600 12px/1 Inter' } as React.CSSProperties);

export default function ClipPath() {
  const [selected, setSelected] = useState(4);
  const [color1, setColor1] = useState('#6366f1');
  const [color2, setColor2] = useState('#22d3ee');
  const [copied, setCopied] = useState(false);

  const [points, setPoints] = useState<Point[]>(pointsOf(SHAPES[4].clip));
  const box = useRef<HTMLDivElement>(null);

  const select = (index: number) => {
    setSelected(index);
    setPoints(pointsOf(SHAPES[index].clip));
  };

  const movePoint = (index: number, x: number, y: number) =>
    setPoints(prev => prev.map((p, i) => (i === index ? [clamp(x), clamp(y)] : p)));

  const dragPoint = (index: number, e: React.PointerEvent) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    movePoint(index, ((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
  };

  // New point in the middle of the longest side, so the outline does not change until it is moved.
  const addPoint = () => {
    const next = (i: number) => points[(i + 1) % points.length];
    const side = (i: number) => Math.hypot(next(i)[0] - points[i][0], next(i)[1] - points[i][1]);
    const at = points.reduce((best, _, i) => (side(i) > side(best) ? i : best), 0);
    const middle: Point = [clamp((points[at][0] + next(at)[0]) / 2), clamp((points[at][1] + next(at)[1]) / 2)];
    setPoints([...points.slice(0, at + 1), middle, ...points.slice(at + 1)]);
  };

  const clip = points.length ? `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(', ')})` : SHAPES[selected].clip;
  const css = `.element {\n  clip-path: ${clip};\n}`;

  const copy = async () => {
    await navigator.clipboard.writeText(css);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ width: '100%' }}>
      <div className="preset-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10, marginBottom: 24 }}>
        {SHAPES.map((s, i) => (
          <button key={s.name} onClick={() => select(i)}
            style={{ padding: '10px 8px', border: selected === i ? '1.5px solid #6366f1' : '1px solid #232330', borderRadius: 10, background: selected === i ? 'rgba(99,102,241,.1)' : '#13131a', cursor: 'pointer', color: '#e6e6ee', font: '600 11px/1 Inter' }}>
            <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <div style={{ width: 32, height: 32, background: `linear-gradient(135deg,${color1},${color2})`, clipPath: s.clip }} />
            </div>
            {s.name}
          </button>
        ))}
      </div>

      <div className="tool-cols" style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        <div className="tool-controls" style={{ flex: 'none', width: 340, border: '1px solid #232330', borderRadius: 14, background: '#14141b', padding: 22 }}>
          <div style={{ marginBottom: 18 }}>
            <div style={{ font: '600 14px/1 Inter', color: '#e6e6ee', marginBottom: 16 }}>Selected: {SHAPES[selected].name}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ font: '500 12.5px/1 Inter', color: '#9b9bab', display: 'block', marginBottom: 8 }}>Color 1</label>
                <input type="color" value={color1} onChange={e => setColor1(e.target.value)} style={{ width: '100%', height: 36, border: '1px solid #2e2e3e', borderRadius: 7, background: '#0f0f13', cursor: 'pointer', padding: 2 }} />
              </div>
              <div>
                <label style={{ font: '500 12.5px/1 Inter', color: '#9b9bab', display: 'block', marginBottom: 8 }}>Color 2</label>
                <input type="color" value={color2} onChange={e => setColor2(e.target.value)} style={{ width: '100%', height: 36, border: '1px solid #2e2e3e', borderRadius: 7, background: '#0f0f13', cursor: 'pointer', padding: 2 }} />
              </div>
            </div>
          </div>
          <div style={{ padding: '12px 14px', border: '1px solid #2e2e3e', borderRadius: 10, background: '#0f0f13' }}>
            <div style={{ font: '500 11px/1 Inter', color: '#6b6b7b', marginBottom: 6 }}>clip-path value</div>
            <code style={{ font: '400 11.5px/1.5 JetBrains Mono,monospace', color: '#a5b4fc', wordBreak: 'break-all' }}>{clip}</code>
          </div>
          {points.length > 0 && (
            <button onClick={addPoint} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 10, border: '1px dashed #2e2e3e', borderRadius: 8, background: 'none', color: '#9b9bab', cursor: 'pointer', width: '100%', marginTop: 12, font: '500 12px/1 Inter' }}>
              <span style={{ color: '#6366f1', fontSize: 16 }}>+</span> Add point
            </button>
          )}
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
          <div style={{ minHeight: 280, border: '1px solid #232330', borderRadius: 14, background: '#13131a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
            <div ref={box} style={{ position: 'relative', width: 200, height: 200 }}>
              <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg,${color1},${color2})`, clipPath: clip }} />
              {points.map(([x, y], i) => (
                <button key={i} type="button" aria-label={`Point ${i + 1}: ${x}% ${y}%`}
                  onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
                  onPointerMove={e => dragPoint(i, e)}
                  onKeyDown={e => {
                    const step = ARROWS[e.key];
                    if (!step) return;
                    e.preventDefault();
                    movePoint(i, x + step[0], y + step[1]);
                  }}
                  style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 24, height: 24, margin: '-12px 0 0 -12px', padding: 0, border: 'none', background: 'none', cursor: 'grab', touchAction: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#fff', border: '2px solid #6366f1', boxShadow: '0 1px 4px rgba(0,0,0,.5)' }} />
                </button>
              ))}
            </div>
          </div>
          <div style={{ border: '1px solid #232330', borderRadius: 14, background: '#0c0c10', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderBottom: '1px solid #1c1c26', background: '#101015' }}>
              <span style={{ font: '500 12px/1 JetBrains Mono,monospace', color: '#6b6b7b' }}>CSS</span>
              <button onClick={copy} style={copyBtn(copied)}>{copied ? '✓ Copied!' : '⎘ Copy CSS'}</button>
            </div>
            <pre style={{ padding: '16px 20px', font: '500 13px/1.85 JetBrains Mono,monospace', margin: 0, overflowX: 'auto', color: '#e6e6ee', whiteSpace: 'pre-wrap' }}>{css}</pre>
          </div>
          <p style={{ font: '400 11.5px/1.4 Inter', color: '#5b5b6b', margin: 0 }}>CSS generated is free to use — no attribution required.</p>
        </div>
      </div>
    </div>
  );
}
