/**
 * RangeBrush
 *
 * A window over a small area chart for choosing a stretch of time ("Feb 17 –
 * Apr 25"): drag either handle to resize it, drag the middle to slide it.
 * Inside the window the line is drawn in the accent colour over a faint fill;
 * outside it fades back, so the chosen stretch reads at a glance. The first
 * and last dates of the selection sit above the chart.
 *
 * It selects whole data points: `value` is `[startIndex, endIndex]` into
 * `data`. Both handles are sliders (← / → one point, Shift ten, Home / End),
 * and the window itself takes ← / → to slide the whole range.
 */

import React from 'react';
import styles from './RangeBrush.module.css';

export interface RangeBrushDatum {
  /** Shown above the chart when this point is an end of the selection, e.g. "Feb 17". */
  label: string;
  value: number;
}

export type RangeBrushValue = [number, number];

export interface RangeBrushProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  data: RangeBrushDatum[];
  /** Controlled selection, `[startIndex, endIndex]`. */
  value?: RangeBrushValue;
  /** Initial selection when uncontrolled. Default: the middle third. */
  defaultValue?: RangeBrushValue;
  onChange?: (value: RangeBrushValue) => void;
  /** Called once when a drag or key press ends. */
  onChangeEnd?: (value: RangeBrushValue) => void;
  /** Fewest points the window can cover, counting both ends. Default 2. */
  minSpan?: number;
  /** Labels under the chart, each centred in an equal slice of it, e.g. six month names for six months of data. */
  axisLabels?: string[];
  /** Show the start / end labels above. Default true. */
  showRange?: boolean;
  /** Height of the chart area in px. Default 120. */
  height?: number;
}

const W = 1000;

/** Monotone cubic (Fritsch–Carlson) through the points, so the line never overshoots the data. */
function smoothPath(pts: [number, number][]) {
  const n = pts.length;
  if (n < 2) return '';
  const dx: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], h = a * a + b * b;
    if (h > 9) { const s = 3 / Math.sqrt(h); t[i] = s * a * m[i]; t[i + 1] = s * b * m[i]; }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const c = dx[i] / 3;
    d += `C${pts[i][0] + c},${pts[i][1] + c * t[i]} ${pts[i + 1][0] - c},${pts[i + 1][1] - c * t[i + 1]} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

export const RangeBrush = React.forwardRef<HTMLDivElement, RangeBrushProps>(({
  data, value, defaultValue, onChange, onChangeEnd, minSpan = 2, axisLabels, showRange = true,
  height = 120, className, ...rest
}, ref) => {
  const n = data.length;
  const last = Math.max(0, n - 1);
  const gap = Math.max(1, minSpan - 1);
  const [internal, setInternal] = React.useState<RangeBrushValue>(
    defaultValue ?? [Math.round(last / 3), Math.round((last * 2) / 3)],
  );
  const current: RangeBrushValue = value ?? internal;
  const latest = React.useRef(current);
  latest.current = current;
  const area = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<null | { kind: 0 | 1 | 'move'; startX: number; from: RangeBrushValue }>(null);
  const [active, setActive] = React.useState<null | 0 | 1 | 'move'>(null);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');

  const commit = (next: RangeBrushValue) => {
    if (next[0] === latest.current[0] && next[1] === latest.current[1]) return;
    latest.current = next;
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };
  const clampPair = (kind: 0 | 1 | 'move', a: number, b: number): RangeBrushValue => {
    if (kind === 'move') {
      const span = b - a;
      const s = Math.min(Math.max(0, a), last - span);
      return [s, s + span];
    }
    if (kind === 0) return [Math.min(Math.max(0, a), b - gap), b];
    return [a, Math.max(Math.min(last, b), a + gap)];
  };

  const indexDelta = (dxPx: number) => {
    const w = area.current?.getBoundingClientRect().width ?? 1;
    return Math.round((dxPx / w) * last);
  };

  const start = (kind: 0 | 1 | 'move') => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { kind, startX: e.clientX, from: latest.current };
    setActive(kind);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const k = indexDelta(e.clientX - d.startX);
    const [a, b] = d.from;
    commit(d.kind === 'move' ? clampPair('move', a + k, b + k) : d.kind === 0 ? clampPair(0, a + k, b) : clampPair(1, a, b + k));
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setActive(null);
    onChangeEnd?.(latest.current);
  };

  const onKey = (kind: 0 | 1 | 'move') => (e: React.KeyboardEvent) => {
    const s = e.shiftKey ? 10 : 1;
    const [a, b] = latest.current;
    let k: number | null = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') k = -s;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') k = s;
    if (e.key === 'Home') k = -n;
    if (e.key === 'End') k = n;
    if (k === null) return;
    e.preventDefault();
    commit(kind === 'move' ? clampPair('move', a + k, b + k) : kind === 0 ? clampPair(0, a + k, b) : clampPair(1, a, b + k));
    onChangeEnd?.(latest.current);
  };

  // Chart geometry in a 1000-wide viewBox, stretched to the box.
  const values = data.map((d) => d.value);
  const lo = Math.min(...values, 0);
  const hi = Math.max(...values, 1);
  const H = height;
  const pad = 10;
  const pts: [number, number][] = data.map((d, i) => [
    last === 0 ? 0 : (i / last) * W,
    H - pad - ((d.value - lo) / (hi - lo || 1)) * (H - pad * 2.4),
  ]);
  const line = smoothPath(pts);
  const fill = line ? `${line}L${W},${H}L0,${H}Z` : '';
  const [a, b] = current;
  const x0 = last === 0 ? 0 : (a / last) * 100;
  const x1 = last === 0 ? 100 : (b / last) * 100;

  return (
    <div ref={ref} className={[styles.root, className ?? ''].filter(Boolean).join(' ')} {...rest}>
      {showRange && n > 0 && (
        <div className={styles.range} aria-live="polite">
          <span>{data[a]?.label}</span>
          <span>{data[b]?.label}</span>
        </div>
      )}

      <div ref={area} className={styles.area} style={{ height }} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id={`${uid}in`}>
              <rect x={(x0 / 100) * W} y={0} width={((x1 - x0) / 100) * W} height={H} />
            </clipPath>
          </defs>
          <path d={fill} className={styles.fillOut} />
          <path d={line} className={styles.lineOut} vectorEffect="non-scaling-stroke" />
          <g clipPath={`url(#${uid}in)`}>
            <path d={fill} className={styles.fillIn} />
            <path d={line} className={styles.lineIn} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        <div
          className={[styles.window, active !== null ? styles['window--active'] : ''].filter(Boolean).join(' ')}
          style={{ left: `${x0}%`, right: `${100 - x1}%` }}
          role="group"
          tabIndex={0}
          aria-label={`Selected range, ${data[a]?.label} to ${data[b]?.label}. Arrow keys move it.`}
          onPointerDown={start('move')}
          onKeyDown={onKey('move')}
        >
          {([0, 1] as const).map((which) => (
            <div
              key={which}
              role="slider"
              tabIndex={0}
              aria-label={which === 0 ? 'Start' : 'End'}
              aria-valuemin={which === 0 ? 0 : a + gap}
              aria-valuemax={which === 0 ? b - gap : last}
              aria-valuenow={current[which]}
              aria-valuetext={data[current[which]]?.label}
              className={[styles.handle, which === 0 ? styles['handle--start'] : styles['handle--end'], active === which ? styles['handle--active'] : ''].filter(Boolean).join(' ')}
              onPointerDown={start(which)}
              onKeyDown={(e) => { e.stopPropagation(); onKey(which)(e); }}
            >
              <span className={styles.grip} />
            </div>
          ))}
        </div>
      </div>

      {axisLabels && axisLabels.length > 0 && (
        <div className={styles.axis} aria-hidden="true">
          {axisLabels.map((l, i) => <span key={i} style={{ left: `${((i + 0.5) / axisLabels.length) * 100}%` }}>{l}</span>)}
        </div>
      )}
    </div>
  );
});

RangeBrush.displayName = 'RangeBrush';
export default RangeBrush;
