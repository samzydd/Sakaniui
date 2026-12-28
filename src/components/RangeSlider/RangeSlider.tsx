/**
 * RangeSlider
 *
 * Two thumbs on one track, for picking a span ("$120 – $200", "2–4 guests").
 * Pass `histogram` (one count per bucket, low to high) and a bar chart of how
 * the values are spread sits on the track, the bars inside the range in the
 * accent colour and the rest muted, so people can see where most of the
 * options are while they drag. That is the "Nightly rate" filter on booking
 * sites.
 *
 * Each thumb is a real slider (role="slider"): ← / → step, Shift+arrows ten
 * steps, Home / End to the ends, Page Up / Down ten steps. Pressing the track
 * moves the nearer thumb there and keeps dragging it. The thumbs never cross;
 * `minGap` keeps them apart.
 */

import React from 'react';
import styles from './RangeSlider.module.css';

export type RangeValue = [number, number];

export interface RangeSliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Text above the slider, e.g. "Nightly rate". */
  label?: React.ReactNode;
  min?: number;
  max?: number;
  step?: number;
  /** Controlled value, `[low, high]`. */
  value?: RangeValue;
  /** Initial value when uncontrolled. Default `[min, max]`. */
  defaultValue?: RangeValue;
  /** Called on every change while dragging. */
  onChange?: (value: RangeValue) => void;
  /** Called once when a drag or key press ends. */
  onChangeEnd?: (value: RangeValue) => void;
  /** Smallest allowed distance between the thumbs. Default `step`. */
  minGap?: number;
  /** Formats each end in the readout and for screen readers. Default `String`. */
  formatValue?: (value: number) => string;
  /** Show the "low – high" readout beside the label. Default true. */
  showValue?: boolean;
  /** Counts per bucket, spread evenly from `min` to `max`. Draws the bar chart over the track. */
  histogram?: number[];
  /** Height of the histogram in px. Default 72. */
  histogramHeight?: number;
  /** Accessible names of the two thumbs. Default ["Minimum", "Maximum"]. */
  thumbLabels?: [string, string];
  disabled?: boolean;
}

export const RangeSlider = React.forwardRef<HTMLDivElement, RangeSliderProps>(({
  label, min = 0, max = 100, step = 1, value, defaultValue, onChange, onChangeEnd, minGap,
  formatValue = String, showValue = true, histogram, histogramHeight = 72,
  thumbLabels = ['Minimum', 'Maximum'], disabled, className, ...rest
}, ref) => {
  const gap = minGap ?? step;
  const snap = React.useCallback((v: number) => {
    const s = Math.round((v - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(s.toFixed(10))));
  }, [min, max, step]);

  const [internal, setInternal] = React.useState<RangeValue>(defaultValue ?? [min, max]);
  const current: RangeValue = value ?? internal;
  const latest = React.useRef(current);
  latest.current = current;

  const track = React.useRef<HTMLDivElement>(null);
  const thumbs = [React.useRef<HTMLDivElement>(null), React.useRef<HTMLDivElement>(null)];
  const [dragging, setDragging] = React.useState<0 | 1 | null>(null);

  const commit = (next: RangeValue) => {
    if (next[0] === latest.current[0] && next[1] === latest.current[1]) return;
    latest.current = next;
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const move = (which: 0 | 1, raw: number) => {
    const [lo, hi] = latest.current;
    const v = snap(raw);
    commit(which === 0 ? [Math.min(v, hi - gap), hi] : [lo, Math.max(v, lo + gap)]);
  };

  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const fromX = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    return min + ((clientX - r.left) / r.width) * (max - min);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const v = fromX(e.clientX);
    const [lo, hi] = latest.current;
    // The nearer thumb; on a tie, the one on the side you pressed.
    const which: 0 | 1 = Math.abs(v - lo) < Math.abs(v - hi) ? 0 : Math.abs(v - lo) > Math.abs(v - hi) ? 1 : v < lo ? 0 : 1;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(which);
    move(which, v);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging === null) return;
    move(dragging, fromX(e.clientX));
  };
  const onPointerUp = () => {
    if (dragging === null) return;
    setDragging(null);
    onChangeEnd?.(latest.current);
  };

  const onKeyDown = (which: 0 | 1) => (e: React.KeyboardEvent) => {
    if (disabled) return;
    const v = latest.current[which];
    const big = step * 10;
    const map: Record<string, number> = {
      ArrowLeft: v - (e.shiftKey ? big : step), ArrowDown: v - (e.shiftKey ? big : step),
      ArrowRight: v + (e.shiftKey ? big : step), ArrowUp: v + (e.shiftKey ? big : step),
      PageDown: v - big, PageUp: v + big, Home: min, End: max,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    move(which, map[e.key]);
    onChangeEnd?.(latest.current);
  };

  const [lo, hi] = current;
  const peak = histogram ? Math.max(1, ...histogram) : 1;

  return (
    <div
      ref={ref}
      className={[styles.root, disabled ? styles['root--disabled'] : '', className ?? ''].filter(Boolean).join(' ')}
      {...rest}
    >
      {(label || showValue) && (
        <div className={styles.header}>
          {label && <span className={styles.label}>{label}</span>}
          {showValue && (
            <span className={styles.readout} aria-hidden="true">
              {formatValue(lo)}<span className={styles.dash}>–</span>{formatValue(hi)}
            </span>
          )}
        </div>
      )}

      <div
        className={styles.control}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {histogram && histogram.length > 0 && (
          <div className={styles.bars} style={{ height: histogramHeight }} aria-hidden="true">
            {histogram.map((count, i) => {
              const centre = min + ((i + 0.5) / histogram.length) * (max - min);
              const inside = centre >= lo && centre <= hi;
              return (
                <span
                  key={i}
                  className={[styles.bar, inside ? styles['bar--in'] : ''].filter(Boolean).join(' ')}
                  style={{ height: `${Math.max(4, (count / peak) * 100)}%`, transitionDelay: `${Math.min(i, 40) * 4}ms` }}
                />
              );
            })}
          </div>
        )}

        <div ref={track} className={styles.track}>
          <div className={styles.fill} style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
          {([0, 1] as const).map((which) => (
            <div
              key={which}
              ref={thumbs[which]}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={thumbLabels[which]}
              aria-valuemin={which === 0 ? min : lo + gap}
              aria-valuemax={which === 0 ? hi - gap : max}
              aria-valuenow={current[which]}
              aria-valuetext={formatValue(current[which])}
              aria-disabled={disabled || undefined}
              className={[styles.thumb, dragging === which ? styles['thumb--active'] : ''].filter(Boolean).join(' ')}
              style={{ left: `${pct(current[which])}%`, zIndex: dragging === which ? 3 : 2 }}
              onKeyDown={onKeyDown(which)}
            />
          ))}
        </div>
      </div>
    </div>
  );
});

RangeSlider.displayName = 'RangeSlider';
export default RangeSlider;
