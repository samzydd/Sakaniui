/**
 * Streamgraph
 *
 * Stacked areas that flow around a centre line instead of sitting on an axis,
 * for "how is the mix changing over time" (traffic by source, revenue by
 * product). A Recharts AreaChart with `stackOffset="wiggle"` and smooth
 * curves, styled with Sakani chart tokens.
 *
 * Hover is the point of it: pointing at a stream (or its legend chip) lifts
 * that stream and dims the rest, a hairline follows the pointer, and the
 * tooltip lists every stream at that date in stacking order, the hovered one
 * bright. The hairline and tooltip are our own layer over the chart: they
 * move with the pointer every frame, and only the tooltip's numbers change
 * when the pointer crosses into the next date, so nothing snaps and the
 * chart itself never re-renders while you scrub. The layers are separated by a thin line in the surface colour so
 * neighbouring shades of one hue still read apart.
 */

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { useChartTokens } from '../../lib/useChartTokens';
import { CHART_PALETTE_FALLBACK } from '../../lib/chartPalette';
import { ChartSkeleton } from '../../lib/ChartLoading';
import { useReducedMotion } from '../../lib/useReducedMotion';
import styles from './Streamgraph.module.css';

export interface StreamgraphSeries {
  /** Key of the value in each datum. */
  key: string;
  /** Name in the legend and tooltip. */
  label: string;
  /** Any CSS colour or `var(--token)`. Overrides the palette for this stream. */
  color?: string;
}

export interface StreamgraphDatum {
  /** X-axis label, also the tooltip title ("May 17"). */
  label: string;
  [key: string]: string | number;
}

export type StreamgraphPalette = 'mono' | 'categorical';
export type StreamgraphSize = 'sm' | 'md' | 'lg';

export interface StreamgraphProps {
  data: StreamgraphDatum[];
  /** The streams, bottom to top. */
  series: StreamgraphSeries[];
  /**
   * `mono` (default): shades of one colour, lightest on top, as in the
   * Figma set. `categorical`: chart-1 … chart-6.
   */
  palette?: StreamgraphPalette;
  /** Base colour for `palette="mono"`. Default `--color-chart-2` (blue). */
  color?: string;
  /** Show the legend chips above the chart. Default true. */
  legend?: boolean;
  /** Which x labels to print: every `tickEvery`-th datum. Default: about six labels. */
  tickEvery?: number;
  /** Exact x labels to print (values of `label`), instead of `tickEvery`. */
  ticks?: string[];
  /** Formats an x label on the axis, e.g. `"May 17"` → `"May"`. The tooltip keeps the full label. */
  tickFormatter?: (label: string) => string;
  /** Formats a value in the tooltip, e.g. `(v) => \`${v} visits\``. */
  formatValue?: (value: number, series: StreamgraphSeries) => React.ReactNode;
  size?: StreamgraphSize;
  height?: number;
  /** Draw the loading silhouette instead of the chart. */
  loading?: boolean;
  className?: string;
}

const heights: Record<StreamgraphSize, number> = { sm: 160, md: 220, lg: 300 };
/** Chart margin above the streams, and the height Recharts gives the x axis. */
const PLOT_TOP = 8;
const AXIS_H = 30;
const GAP = 12;

type Colour = { fill: string; opacity: number };

interface ScrubProps {
  children: React.ReactNode;
  data: StreamgraphDatum[];
  series: StreamgraphSeries[];
  colours: Colour[];
  active: string | null;
  fmt: (v: number, s: StreamgraphSeries) => React.ReactNode;
  height: number;
  onLeave: () => void;
}

/**
 * The hairline + tooltip layer. It owns the hovered date, so scrubbing
 * re-renders only this (the chart arrives as `children`, an unchanged
 * element, which React skips). Positions are written straight to the DOM
 * once per animation frame.
 */
const Scrub: React.FC<ScrubProps> = ({ children, data, series, colours, active, fmt, height, onLeave }) => {
  const wrap = React.useRef<HTMLDivElement>(null);
  const line = React.useRef<HTMLDivElement>(null);
  const tip = React.useRef<HTMLDivElement>(null);
  const pointer = React.useRef<{ x: number; y: number } | null>(null);
  const frame = React.useRef(0);
  const [index, setIndex] = React.useState<number | null>(null);
  const plotH = Math.max(0, height - PLOT_TOP - AXIS_H);

  const place = React.useCallback(() => {
    frame.current = 0;
    const el = wrap.current;
    const p = pointer.current;
    if (!el || !p) return;
    const w = el.clientWidth;
    const x = Math.min(w, Math.max(0, p.x));
    if (line.current) line.current.style.transform = `translate3d(${x}px, 0, 0)`;
    const t = tip.current;
    if (t) {
      const tw = t.offsetWidth;
      const th = t.offsetHeight;
      // Right of the pointer; flip to the left where it would run off the edge.
      const left = x + GAP + tw > w ? x - GAP - tw : x + GAP;
      const top = Math.min(Math.max(p.y - th / 2, 0), Math.max(0, PLOT_TOP + plotH - th));
      t.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    }
    const n = data.length;
    if (n) setIndex(Math.round((x / (w || 1)) * (n - 1)));
  }, [data.length, plotH]);

  // The tooltip mounts (or changes size) after a render: place it again then.
  React.useLayoutEffect(() => { if (index !== null) place(); }, [index, place]);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onMove = (e: React.PointerEvent) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (!frame.current) frame.current = requestAnimationFrame(place);
  };
  const onOut = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pointer.current = null;
    setIndex(null);
    onLeave();
  };

  const d = index !== null ? data[index] : undefined;
  return (
    <div ref={wrap} className={styles.plot} onPointerMove={onMove} onPointerLeave={onOut}>
      {children}
      <div
        ref={line}
        className={[styles.crosshair, d ? styles['is-on'] : ''].filter(Boolean).join(' ')}
        style={{ top: PLOT_TOP, height: plotH }}
        aria-hidden="true"
      />
      {d && (
        <div ref={tip} className={styles.tooltip}>
          <span className={styles.title}>{d.label}</span>
          {[...series].reverse().map((s) => {
            // Top of the stack first, as the eye reads the chart.
            const i = series.indexOf(s);
            const dim = active !== null && active !== s.key;
            return (
              <div key={s.key} className={[styles.row, dim ? styles['row--dim'] : ''].filter(Boolean).join(' ')}>
                <span className={styles.dash} style={{ background: colours[i].fill, opacity: colours[i].opacity }} />
                <span className={styles.label}>{s.label}</span>
                <span className={styles.value}>{fmt(Number(d[s.key] ?? 0), s)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
/** Mono ramp, bottom stream to top: the fill's strength against the surface. */
const MONO_STRENGTH = [1, 0.86, 0.72, 0.58, 0.46, 0.36];

export const Streamgraph: React.FC<StreamgraphProps> = ({
  data, series, palette = 'mono', color, legend = true, tickEvery, ticks: tickList, tickFormatter, formatValue,
  size = 'md', height, loading = false, className,
}) => {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const cssVar = useChartTokens(ref);
  const [active, setActive] = React.useState<string | null>(null);

  const resolve = (c: string | undefined, fallback: string) => {
    if (!c) return fallback;
    const m = /^var\((--[^)]+)\)$/.exec(c.trim());
    return m ? cssVar(m[1]) ?? fallback : c;
  };
  const surface = cssVar('--color-bg-surface') ?? '#ffffff';
  const axis = cssVar('--color-fg-subtle') ?? '#a8a29b';
  const base = resolve(color, cssVar('--color-chart-2') ?? CHART_PALETTE_FALLBACK[1]);

  const colours = series.map((s, i) => {
    if (s.color) return { fill: resolve(s.color, base), opacity: 1 };
    if (palette === 'categorical') {
      return { fill: cssVar(`--color-chart-${(i % 6) + 1}`) ?? CHART_PALETTE_FALLBACK[i % 6], opacity: 1 };
    }
    return { fill: base, opacity: MONO_STRENGTH[i % MONO_STRENGTH.length] };
  });

  const every = tickEvery ?? Math.max(1, Math.round(data.length / 6));
  const ticks = tickList ?? data.filter((_, i) => i % every === Math.floor(every / 2)).map((d) => d.label);

  if (loading) {
    return <ChartSkeleton kind="area" height={height ?? heights[size]} className={className} label="Loading streamgraph" />;
  }

  const fmt = (v: number, s: StreamgraphSeries) => (formatValue ? formatValue(v, s) : v.toLocaleString());
  const chartH = height ?? heights[size];

  return (
    <div ref={ref} className={[styles.root, className ?? ''].filter(Boolean).join(' ')} data-active={active ?? undefined}>
      {legend && (
        <div className={styles.legend} role="list" aria-label="Streams">
          {series.map((s, i) => (
            <button
              key={s.key}
              type="button"
              role="listitem"
              className={[styles.chip, active === s.key ? styles['chip--active'] : '', active && active !== s.key ? styles['chip--dim'] : ''].filter(Boolean).join(' ')}
              onMouseEnter={() => setActive(s.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(s.key)}
              onBlur={() => setActive(null)}
              aria-pressed={active === s.key}
            >
              <span className={styles.swatch} style={{ background: colours[i].fill, opacity: colours[i].opacity }} />
              {s.label}
            </button>
          ))}
        </div>
      )}

      <Scrub data={data} series={series} colours={colours} active={active} fmt={fmt} height={chartH} onLeave={() => setActive(null)}>
        <ResponsiveContainer width="100%" height={chartH}>
          <AreaChart
            data={data}
            stackOffset="wiggle"
            margin={{ top: PLOT_TOP, right: 0, bottom: 0, left: 0 }}
          >
            <XAxis
              dataKey="label"
              height={AXIS_H}
              ticks={ticks}
              stroke={axis}
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={tickFormatter}
              interval={0}
            />
            {/* Fit the band to the streams, so they fill the height instead of a third of it. */}
            <YAxis hide domain={['dataMin', 'dataMax']} />
            {series.map((s, i) => {
              const dim = active !== null && active !== s.key;
              return (
                <Area
                  key={s.key}
                  type="basis"
                  dataKey={s.key}
                  name={s.label}
                  stackId="stream"
                  stroke={surface}
                  strokeWidth={2}
                  fill={colours[i].fill}
                  fillOpacity={colours[i].opacity * (dim ? 0.32 : 1)}
                  activeDot={false}
                  className={styles.area}
                  onMouseEnter={() => setActive(s.key)}
                  isAnimationActive={!reduced}
                  animationDuration={900}
                  animationEasing="ease-out"
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </Scrub>
    </div>
  );
};

export default Streamgraph;
