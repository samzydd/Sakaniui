/**
 * DataGridBlock — Blocks / Application / Data Grid
 *
 * A grouped, spreadsheet-style table. Matches the Figma "Data Grid" page: a title bar, a search row,
 * a header row, colour-coded groups, and rows built from cells (Figma: "Data Grid Cell").
 *
 * Two ways to fill it:
 *  - **Periods** (the default): a label, a formula and one value per period, for models, forecasts and
 *    scenarios. The label and formula columns stay put while the periods scroll sideways. `periodStepper`
 *    lets people show more or fewer period columns.
 *  - **Columns**: pass `columns` and give each row `cells`, for anything else (tasks, accounts, people).
 *    A cell is any node: text, a `Badge`, an `Avatar`, a `Button`, a `DataGridSparkline`...
 *
 * Rows share the design system's gliding hover highlight. `selectable` adds a checkbox column with select-all;
 * clicking anywhere on a row toggles it (buttons, links and inputs inside a cell keep their own click).
 * `reorderable` adds a drag handle to every row: drag it (into another group too) or focus the handle and press
 * ↑ / ↓. `reorderableColumns` does the same for the value columns, with ← / →. Each move is announced.
 * With a `maxHeight` the header stays put while the rows scroll. Like the other blocks it is a composition example: copy the file to change more.
 */

import React from 'react';
import { IconSearch as Search } from '../../icons/outline/search';
import { IconHash as Hash } from '../../icons/outline/hash';
import { IconPercentage as Percentage } from '../../icons/outline/percentage';
import { IconCurrencyDollar as Dollar } from '../../icons/outline/currency-dollar';
import { IconChevronDown as ChevronDown } from '../../icons/outline/chevron-down';
import { IconMinus as Minus } from '../../icons/outline/minus';
import { IconPlus as Plus } from '../../icons/outline/plus';
import { IconGripVertical as GripVertical } from '../../icons/outline/grip-vertical';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { Checkbox } from '../../components/Checkbox';
import { EmptyState } from '../../components/EmptyState';
import { Skeleton } from '../../components/Skeleton';
import { useHoverHighlight } from '../../lib/useHoverHighlight';
import styles from './DataGridBlock.module.css';

export type DataGridBlockState = 'default' | 'loading' | 'empty';

/** Colour of a group's dot and of its period values. Maps to the chart palette. */
export type DataGridTone = 'green' | 'orange' | 'purple' | 'blue' | 'teal' | 'gold';

/** What a row's value is, which picks the small icon before its label. */
export type DataGridValueType = 'number' | 'percent' | 'currency';

export interface DataGridRow {
  /** Unique within the grid; used for selection. Defaults to `label`. */
  id?: string;
  label: string;
  /** A second line under the label. */
  description?: string;
  /** Number (#), percent (%) or currency ($): shows that icon before the label. In columns mode no icon unless set. */
  type?: DataGridValueType;
  /** Periods mode: the input or formula, shown in the second column. */
  formula?: React.ReactNode;
  /** Periods mode: one value per period, in the order of `periods`. Strings or any node. */
  values?: React.ReactNode[];
  /** Columns mode: one cell per column `key`. */
  cells?: Record<string, React.ReactNode>;
}

export interface DataGridGroup {
  label: string;
  /** Defaults to the next colour in the sequence green, orange, purple, blue. */
  tone?: DataGridTone;
  rows: DataGridRow[];
}

export interface DataGridColumn {
  /** The key of the cell in each row's `cells`. */
  key: string;
  header: string;
  /** Width in px. Defaults to 160. */
  width?: number;
  align?: 'left' | 'right';
}

export interface DataGridBlockProps {
  title?: string;
  /** Header of the first (label) column. */
  labelHeader?: string;
  /** Periods mode: header of the formula column. */
  formulaHeader?: string;
  /** Periods mode: the period columns, for example `['Jan \'25', 'Feb \'25']`. */
  periods?: string[];
  /** Columns mode: the columns after the label column. When set, rows use `cells` and there is no formula column. */
  columns?: DataGridColumn[];
  groups?: DataGridGroup[];
  /** Adds a checkbox column with select-all in the header. */
  selectable?: boolean;
  /** Row ids selected at first. */
  defaultSelected?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Periods mode: a − / + control in the search row that shows fewer or more period columns. */
  periodStepper?: boolean;
  /** Periods mode: how many periods show at first. Defaults to all of them. */
  defaultVisiblePeriods?: number;
  /** Adds a drag handle to every row. Drag a row, or focus its handle and press ↑ / ↓. Search turns it off. */
  reorderable?: boolean;
  /** With `reorderable`: whether a row can move into another group. Defaults to true. */
  reorderAcrossGroups?: boolean;
  /** Called with the new groups after a row moves. Pass them back as `groups` to keep the order (or let the block keep it). */
  onReorder?: (groups: DataGridGroup[]) => void;
  /** Adds a drag handle to each value column header (periods or `columns`): drag it, or focus it and press ← / →. */
  reorderableColumns?: boolean;
  /** Called with the new column order: the period labels, or the `columns` keys. */
  onColumnsReorder?: (keys: string[]) => void;
  /** Demonstrates the states the Figma block ships with. */
  state?: DataGridBlockState;
  searchPlaceholder?: string;
  /** Text of the picker at the end of the search row. `null` hides it. */
  scenario?: string | null;
  onScenarioClick?: () => void;
  /** Caps the height of the grid; the rows scroll and the header stays put. Any CSS length. */
  maxHeight?: string | number;
  className?: string;
}

const TONE_ORDER: DataGridTone[] = ['green', 'orange', 'purple', 'blue'];

const TYPE_ICON: Record<DataGridValueType, React.ReactNode> = {
  number: <Hash size={16} />,
  percent: <Percentage size={16} />,
  currency: <Dollar size={16} />,
};

/* ------------------------------------------------------------------ *
 * Sparkline — the Figma "Chart" cell
 * ------------------------------------------------------------------ */
export interface DataGridSparklineProps {
  data: number[];
  /** Defaults to orange, the first colour of the chart palette. */
  tone?: DataGridTone;
  width?: number;
  height?: number;
  /** Read out instead of the line, for example "Up 12% this month". Without it the line is decorative. */
  'aria-label'?: string;
}

export const DataGridSparkline: React.FC<DataGridSparklineProps> = ({ data, tone = 'orange', width = 120, height = 28, ...rest }) => {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => `${((i / (data.length - 1)) * (width - 2) + 1).toFixed(1)},${(height - 1 - ((v - min) / span) * (height - 2)).toFixed(1)}`)
    .join(' ');
  const label = rest['aria-label'];
  return (
    <svg
      className={[styles.sparkline, styles[`tone--${tone}`]].join(' ')}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

/* ------------------------------------------------------------------ *
 * Sample data — replace with your own
 * ------------------------------------------------------------------ */
const SAMPLE_PERIODS = ["Jan '25", "Feb '25", "Mar '25", "Apr '25", "May '25", "Jun '25", "Jul '25", "Aug '25"];
const same = (v: string) => Array(8).fill(v) as string[];

const SAMPLE_GROUPS: DataGridGroup[] = [
  {
    label: 'Inbound',
    rows: [
      { label: 'Inbound leads (initial)', formula: '100', values: ['100', '103', '106', '109', '113', '116', '119', '123'] },
      { label: 'Inbound lead growth', type: 'percent', formula: '3%', values: same('3%') },
      { label: 'Inbound lead marketing booked', type: 'percent', formula: '5%', values: same('5%') },
    ],
  },
  {
    label: 'Outbound',
    rows: [
      { label: 'Outbound messages sent', formula: '1000', values: same('1000') },
      { label: 'Outbound lead marketing booked', type: 'percent', formula: '2%', values: same('2%') },
    ],
  },
  {
    label: 'Sales assumptions',
    rows: [
      { label: 'Existing customers (initial)', formula: '5', values: same('5') },
      { label: 'Meeting demo', type: 'percent', formula: '50%', values: same('50%') },
      { label: 'Demo closed won', type: 'percent', formula: '50%', values: same('50%') },
      { label: 'ACV', type: 'currency', formula: '$15,000', values: same('$15,000') },
      { label: 'Churn rate', type: 'percent', formula: '10%', values: same('10%') },
    ],
  },
  {
    label: 'Sales funnel',
    rows: [
      { label: 'Total meetings held', formula: '45', values: ['45', '46', '48', '49', '51', '53', '54', '56'] },
    ],
  },
];

/* Column widths: the sticky columns are fixed; period columns share whatever is left. */
const DRAG_W = 32;
const CHECK_W = 44;
const LABEL_W = 300;
const FORMULA_W = 140;
const PERIOD_W = 130;
const COLUMN_W = 160;

/** Where a dragged row would land: before or after a row, or at the top of a group. */
type RowTarget = { id: string; pos: 'before' | 'after' } | { group: number };
/** The target plus where to draw the beam: the gap's y, and the visible stretch of the grid it spans. */
type RowOver = RowTarget & { y: number; left: number; w: number };
/** Where a dragged column would land, and where to draw the line. */
interface ColOver { key: string; pos: 'before' | 'after'; x: number; top: number; h: number }

/** Inset of the drop beam from the visible edges of the grid, so it fades out before the block's border. */
const BEAM_INSET = 20;
/** The part of the scroller you can see, in its content coordinates (the beam is drawn inside the scrolled content). */
const visibleSpan = (cell: HTMLElement) => {
  const sc = (cell.closest('table') as HTMLElement).parentElement as HTMLElement;
  const table = cell.closest('table') as HTMLElement;
  return {
    left: sc.scrollLeft + BEAM_INSET,
    w: Math.max(0, Math.min(sc.clientWidth, table.offsetWidth) - BEAM_INSET * 2),
    top: sc.scrollTop + 8,
    h: Math.max(0, Math.min(sc.clientHeight, table.offsetHeight) - 16),
  };
};

const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ');
const rowId = (r: DataGridRow) => r.id ?? r.label;

export const DataGridBlock: React.FC<DataGridBlockProps> = ({
  title = 'SaaS Revenue',
  labelHeader = 'Inputs',
  formulaHeader = 'Formula',
  periods = SAMPLE_PERIODS,
  columns,
  groups = SAMPLE_GROUPS,
  selectable = false,
  defaultSelected,
  onSelectionChange,
  periodStepper = false,
  defaultVisiblePeriods,
  state = 'default',
  searchPlaceholder = 'Search variables',
  scenario = 'Select a scenario',
  onScenarioClick,
  maxHeight,
  reorderable = false,
  reorderAcrossGroups = true,
  onReorder,
  reorderableColumns = false,
  onColumnsReorder,
  className,
}) => {
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<string[]>(defaultSelected ?? []);
  const [periodCount, setPeriodCount] = React.useState(() =>
    Math.max(1, Math.min(periods.length, defaultVisiblePeriods ?? periods.length)));
  const searchId = React.useId();
  // The same flowing highlight as Table, Menu and the lists: one wash glides from row to row.
  const hover = useHoverHighlight<HTMLDivElement>();

  const isColumns = Boolean(columns);

  // ---- row order: the block keeps it, and takes a new `groups` as a fresh start ----
  const [data, setData] = React.useState(groups);
  const [seenGroups, setSeenGroups] = React.useState(groups);
  if (groups !== seenGroups) { setSeenGroups(groups); setData(groups); }

  // ---- column order: keys (period labels or `columns` keys), newest first-come order ----
  const baseKeys = columns ? columns.map((c) => c.key) : periods;
  const [colOrder, setColOrder] = React.useState<string[]>([]);
  const known = colOrder.filter((k) => baseKeys.includes(k));
  const orderedKeys = [...known, ...baseKeys.filter((k) => !known.includes(k))];
  const shownPeriods = orderedKeys.slice(0, Math.min(periodCount, periods.length));

  const needle = query.trim().toLowerCase();
  const visible = React.useMemo(() => {
    if (state === 'empty') return [];
    // The colour is settled before filtering, so a group keeps its colour while you search.
    const toned = data.map((g, i) => ({ ...g, tone: g.tone ?? TONE_ORDER[i % TONE_ORDER.length] }));
    if (!needle) return toned;
    return toned
      .map((g) => ({ ...g, rows: g.rows.filter((r) => `${r.label} ${r.description ?? ''}`.toLowerCase().includes(needle)) }))
      .filter((g) => g.rows.length > 0);
  }, [data, needle, state]);

  // ---- selection (select-all acts on the rows you can see) ----
  const visibleIds = visible.flatMap((g) => g.rows.map(rowId));
  const selectedVisible = visibleIds.filter((id) => selected.includes(id));
  const allOn = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  const someOn = selectedVisible.length > 0 && !allOn;
  const commit = (next: string[]) => { setSelected(next); onSelectionChange?.(next); };
  const toggle = (id: string) => commit(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const toggleAll = () => commit(allOn
    ? selected.filter((id) => !visibleIds.includes(id))
    : Array.from(new Set([...selected, ...visibleIds])));

  // A click anywhere on the row toggles it, except on something interactive (a button, link or input in a
  // cell, or the checkbox itself, which toggles on its own) and while text is being selected.
  const onRowClick = (e: React.MouseEvent, id: string) => {
    if ((e.target as HTMLElement).closest('a, button, input, select, textarea, label, [role="button"], [data-dg-no-select]')) return;
    if (window.getSelection()?.toString()) return;
    toggle(id);
  };

  // ---- reordering ----
  const canReorderRows = reorderable && state === 'default' && !needle;
  const canReorderCols = reorderableColumns && state === 'default';
  const [dragRow, setDragRow] = React.useState<string | null>(null);
  const [rowOver, setRowOver] = React.useState<RowOver | null>(null);
  const [dragCol, setDragCol] = React.useState<string | null>(null);
  const [colOver, setColOver] = React.useState<ColOver | null>(null);
  const [announcement, setAnnouncement] = React.useState('');
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const refocus = React.useRef<{ kind: 'row' | 'col'; id: string } | null>(null);

  // After a keyboard move the row or header remounts or shifts, so put focus back on its handle.
  React.useLayoutEffect(() => {
    const want = refocus.current;
    if (!want) return;
    refocus.current = null;
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-dg-handle]') ?? [])
      .find((n) => n.dataset.dgHandle === `${want.kind}:${want.id}`)?.focus();
  });

  const groupIndexOf = (id: string) => data.findIndex((g) => g.rows.some((r) => rowId(r) === id));

  const setRows = (next: DataGridGroup[]) => { setData(next); onReorder?.(next); };

  /** Moves a row to a place given as a row id and side, or to the top of a group. */
  const dropRow = (id: string, over: RowTarget) => {
    const from = groupIndexOf(id);
    if (from < 0) return;
    const next = data.map((g) => ({ ...g, rows: [...g.rows] }));
    const row = next[from].rows.splice(next[from].rows.findIndex((r) => rowId(r) === id), 1)[0];
    let to: number;
    let at: number;
    if ('group' in over) { to = over.group; at = 0; } else {
      if (over.id === id) return;
      to = next.findIndex((g) => g.rows.some((r) => rowId(r) === over.id));
      if (to < 0) return;
      at = next[to].rows.findIndex((r) => rowId(r) === over.id) + (over.pos === 'after' ? 1 : 0);
    }
    if (!reorderAcrossGroups && to !== from) return;
    next[to].rows.splice(at, 0, row);
    setRows(next);
    const g = next[to];
    setAnnouncement(`${row.label} moved to ${g.label}, position ${at + 1} of ${g.rows.length}`);
  };

  /** ↑ / ↓ on a handle: one place up or down, into the neighbouring group at the edge. */
  const nudgeRow = (id: string, dir: -1 | 1) => {
    const gi = groupIndexOf(id);
    if (gi < 0) return;
    const ri = data[gi].rows.findIndex((r) => rowId(r) === id);
    const edge = dir < 0 ? ri === 0 : ri === data[gi].rows.length - 1;
    let to = gi;
    let at = ri + dir;
    if (edge) {
      to = gi + dir;
      if (!reorderAcrossGroups || to < 0 || to >= data.length) return;
      at = dir < 0 ? data[to].rows.length : 0;
    }
    const next = data.map((g) => ({ ...g, rows: [...g.rows] }));
    const [row] = next[gi].rows.splice(ri, 1);
    next[to].rows.splice(at, 0, row);
    refocus.current = { kind: 'row', id };
    setRows(next);
    setAnnouncement(`${row.label} moved to ${next[to].label}, position ${at + 1} of ${next[to].rows.length}`);
  };

  const commitCols = (next: string[]) => { setColOrder(next); onColumnsReorder?.(next); };
  const dropCol = (key: string, over: ColOver) => {
    if (key === over.key) return;
    const next = orderedKeys.filter((k) => k !== key);
    next.splice(next.indexOf(over.key) + (over.pos === 'after' ? 1 : 0), 0, key);
    commitCols(next);
    setAnnouncement(`${labelOfKey(key)} moved to column ${next.indexOf(key) + 1}`);
  };
  const labelOfKey = (key: string) => columns?.find((c) => c.key === key)?.header ?? key;

  /** ← / → on a column handle: swap with the neighbouring column you can see. */
  const nudgeCol = (key: string, dir: -1 | 1) => {
    const shown = valueCols.map((c) => c.key);
    const neighbour = shown[shown.indexOf(key) + dir];
    if (neighbour === undefined) return;
    const next = orderedKeys.filter((k) => k !== key);
    next.splice(next.indexOf(neighbour) + (dir > 0 ? 1 : 0), 0, key);
    refocus.current = { kind: 'col', id: key };
    commitCols(next);
    setAnnouncement(`${labelOfKey(key)} moved to column ${shown.indexOf(key) + dir + 1} of ${shown.length}`);
  };

  const endRowDrag = () => { setDragRow(null); setRowOver(null); };
  const endColDrag = () => { setDragCol(null); setColOver(null); };
  const startDrag = (e: React.DragEvent, preview: HTMLElement | null, id: string) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id); // Firefox won't start a drag without data
    if (preview) e.dataTransfer.setDragImage(preview, 0, 0);
    hover.showItem(null); // the hover wash would sit on the row being dragged
  };

  // ---- layout ----
  const valueCols: Array<{ key: string; header: string; width: number; align: 'left' | 'right' }> = columns
    ? orderedKeys.map((k) => columns.find((c) => c.key === k)!).map((c) => ({ key: c.key, header: c.header, width: c.width ?? COLUMN_W, align: c.align ?? 'left' }))
    : shownPeriods.map((p) => ({ key: p, header: p, width: PERIOD_W, align: 'right' as const }));
  const dragW = reorderable ? DRAG_W : 0;
  const checkW = selectable ? CHECK_W : 0;
  const colSpan = (reorderable ? 1 : 0) + (selectable ? 1 : 0) + 1 + (isColumns ? 0 : 1) + valueCols.length;
  const tableMinWidth = dragW + checkW + LABEL_W + (isColumns ? 0 : FORMULA_W) + valueCols.reduce((s, c) => s + c.width, 0);
  const style = {
    '--dg-drag-w': `${dragW}px`,
    '--dg-check-w': `${checkW}px`,
    '--dg-label-w': `${LABEL_W}px`,
    maxHeight: maxHeight === undefined ? undefined : typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
  } as React.CSSProperties;

  const header = (
    <thead>
      <tr>
        {reorderable ? <th scope="col" className={cx(styles.th, styles.stickyDrag, styles.dragCell)} aria-label="Reorder" /> : null}
        {selectable ? (
          <th scope="col" className={cx(styles.th, styles.stickyCheck, styles.checkCell)}>
            <Checkbox
              aria-label="Select all rows"
              checked={allOn}
              indeterminate={someOn}
              onChange={toggleAll}
              disabled={state !== 'default' || visibleIds.length === 0}
            />
          </th>
        ) : null}
        <th scope="col" className={cx(styles.th, styles.stickyLabel)}>{labelHeader}</th>
        {!isColumns ? <th scope="col" className={cx(styles.th, styles.stickyFormula, styles.divided)}>{formulaHeader}</th> : null}
        {valueCols.map((c) => (
          <th
            key={c.key}
            scope="col"
            className={cx(styles.th, styles.divided, c.align === 'right' && styles.num, dragCol === c.key && styles.colDragging)}
            onDragOver={canReorderCols ? (e) => {
              if (dragCol === null) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              const th = e.currentTarget;
              const r = th.getBoundingClientRect();
              const pos = e.clientX < r.left + r.width / 2 ? 'before' : 'after';
              const x = th.offsetLeft + (pos === 'after' ? th.offsetWidth : 0);
              const { top, h } = visibleSpan(th);
              setColOver((o) => (o && o.key === c.key && o.pos === pos && o.x === x ? o : { key: c.key, pos, x, top, h }));
            } : undefined}
            onDrop={canReorderCols ? (e) => { e.preventDefault(); if (dragCol !== null && colOver) dropCol(dragCol, colOver); endColDrag(); } : undefined}
          >
            {canReorderCols ? (
              <span className={cx(styles.thInner, c.align === 'right' && styles.thInnerEnd)}>
                <span
                  className={cx(styles.grip, styles.gripCol)}
                  role="button"
                  tabIndex={0}
                  draggable
                  data-dg-handle={`col:${c.key}`}
                  aria-label={`Move column ${c.header}. Use the left and right arrow keys.`}
                  onDragStart={(e) => { startDrag(e, e.currentTarget.closest('th'), c.key); setDragCol(c.key); }}
                  onDragEnd={endColDrag}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); nudgeCol(c.key, e.key === 'ArrowLeft' ? -1 : 1); }
                  }}
                >
                  <GripVertical size={14} strokeWidth={1.5} />
                </span>
                {c.header}
              </span>
            ) : c.header}
          </th>
        ))}
      </tr>
    </thead>
  );

  let body: React.ReactNode = null;
  if (state === 'loading') {
    body = (
      <tbody aria-busy="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <tr key={i}>
            {reorderable ? <td className={cx(styles.td, styles.stickyDrag, styles.dragCell)} /> : null}
            {selectable ? <td className={cx(styles.td, styles.stickyCheck, styles.checkCell)} /> : null}
            <td className={cx(styles.td, styles.stickyLabel)}><Skeleton variant="text" width={150} height={12} /></td>
            {!isColumns ? <td className={cx(styles.td, styles.stickyFormula, styles.divided)}><Skeleton variant="text" width={56} height={12} /></td> : null}
            {valueCols.map((c) => (
              <td key={c.key} className={cx(styles.td, styles.divided, c.align === 'right' && styles.num)}><Skeleton variant="text" width={48} height={12} /></td>
            ))}
          </tr>
        ))}
      </tbody>
    );
  } else if (visible.length > 0) {
    body = (
      <tbody>
        {visible.map((group) => {
          const tone = group.tone;
          const gi = data.findIndex((g) => g.label === group.label);
          return (
            <React.Fragment key={group.label}>
              <tr
                onDragOver={canReorderRows ? (e) => {
                  if (dragRow === null || (!reorderAcrossGroups && groupIndexOf(dragRow) !== gi)) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  const tr = e.currentTarget;
                  const y = tr.offsetTop + tr.offsetHeight;
                  setRowOver((o) => (o && 'group' in o && o.group === gi && o.y === y ? o : { group: gi, y, ...visibleSpan(tr) }));
                } : undefined}
                onDrop={canReorderRows ? (e) => { e.preventDefault(); if (dragRow !== null) dropRow(dragRow, { group: gi }); endRowDrag(); } : undefined}
              >
                <th scope="colgroup" colSpan={colSpan} className={styles.groupCell}>
                  <span className={styles.group}>
                    <span className={cx(styles.dot, styles[`tone--${tone}`])} aria-hidden="true" />
                    {group.label}
                  </span>
                </th>
              </tr>
              {group.rows.map((row) => {
                const id = rowId(row);
                const on = selected.includes(id);
                const icon = row.type ? TYPE_ICON[row.type] : isColumns ? null : TYPE_ICON.number;
                return (
                  <tr
                    key={id}
                    data-hover-item=""
                    className={cx(
                      selectable && styles.rowClickable,
                      on && styles.selected,
                      dragRow === id && styles.dragging,
                    )}
                    aria-selected={selectable ? on : undefined}
                    onClick={selectable ? (e) => onRowClick(e, id) : undefined}
                    onDragOver={canReorderRows ? (e) => {
                      if (dragRow === null || (!reorderAcrossGroups && groupIndexOf(dragRow) !== gi)) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragRow === id) { setRowOver(null); return; }
                      const r = e.currentTarget.getBoundingClientRect();
                      const pos = e.clientY < r.top + r.height / 2 ? 'before' : 'after';
                      const tr = e.currentTarget;
                      const y = tr.offsetTop + (pos === 'after' ? tr.offsetHeight : 0);
                      setRowOver((o) => (o && 'id' in o && o.id === id && o.pos === pos && o.y === y ? o : { id, pos, y, ...visibleSpan(tr) }));
                    } : undefined}
                    onDrop={canReorderRows ? (e) => { e.preventDefault(); if (dragRow !== null && rowOver) dropRow(dragRow, rowOver); endRowDrag(); } : undefined}
                  >
                    {reorderable ? (
                      <td className={cx(styles.td, styles.stickyDrag, styles.dragCell)}>
                        <span
                          className={styles.grip}
                          role="button"
                          tabIndex={canReorderRows ? 0 : -1}
                          draggable={canReorderRows}
                          aria-disabled={!canReorderRows || undefined}
                          title={needle ? 'Clear the search to reorder' : undefined}
                          data-dg-handle={`row:${id}`}
                          aria-label={`Move ${row.label}. Use the up and down arrow keys.`}
                          onDragStart={canReorderRows ? (e) => { startDrag(e, e.currentTarget.closest('tr'), id); setDragRow(id); } : undefined}
                          onDragEnd={endRowDrag}
                          onKeyDown={canReorderRows ? (e) => {
                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudgeRow(id, e.key === 'ArrowUp' ? -1 : 1); }
                          } : undefined}
                        >
                          <GripVertical size={14} strokeWidth={1.5} />
                        </span>
                      </td>
                    ) : null}
                    {selectable ? (
                      <td className={cx(styles.td, styles.stickyCheck, styles.checkCell)}>
                        <Checkbox aria-label={`Select ${row.label}`} checked={on} onChange={() => toggle(id)} />
                      </td>
                    ) : null}
                    <th scope="row" className={cx(styles.td, styles.stickyLabel, styles.rowHeader)}>
                      <span className={styles.label}>
                        {icon ? <span className={styles.typeIcon} aria-hidden="true">{icon}</span> : null}
                        <span className={styles.labelText}>
                          <span className={styles.labelMain}>{row.label}</span>
                          {row.description ? <span className={styles.labelSub}>{row.description}</span> : null}
                        </span>
                      </span>
                    </th>
                    {!isColumns ? (
                      <td className={cx(styles.td, styles.stickyFormula, styles.divided, styles.formula)}>{row.formula}</td>
                    ) : null}
                    {isColumns
                      ? valueCols.map((c) => (
                        <td key={c.key} className={cx(styles.td, styles.divided, c.align === 'right' && styles.num)}>
                          {row.cells?.[c.key] ?? null}
                        </td>
                      ))
                      : valueCols.map((c) => (
                        <td key={c.key} className={cx(styles.td, styles.num, styles.divided, styles.value, styles[`tone--${tone}`])}>
                          {row.values?.[periods.indexOf(c.key)] ?? null}
                        </td>
                      ))}
                  </tr>
                );
              })}
            </React.Fragment>
          );
        })}
      </tbody>
    );
  }

  return (
    <div ref={rootRef} className={cx(styles.block, className)} style={style}>
      <div className={styles.titleBar}>
        <h3 className={styles.title}>{title}</h3>
      </div>
      <div className={styles.searchBar}>
        <label htmlFor={searchId} className={styles.searchLabel}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <span className={styles.srOnly}>{searchPlaceholder}</span>
        </label>
        <input
          id={searchId}
          className={styles.searchInput}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          disabled={state === 'loading'}
          autoComplete="off"
        />
        {periodStepper && !isColumns ? (
          <div className={styles.stepper} role="group" aria-label="Period columns">
            <IconButton
              icon={Minus}
              variant="ghost"
              size="sm"
              aria-label="Show one period fewer"
              disabled={periodCount <= 1}
              onClick={() => setPeriodCount((n) => Math.max(1, n - 1))}
            />
            <span className={styles.stepperValue} aria-live="polite">{shownPeriods.length} of {periods.length}</span>
            <IconButton
              icon={Plus}
              variant="ghost"
              size="sm"
              aria-label="Show one period more"
              disabled={periodCount >= periods.length}
              onClick={() => setPeriodCount((n) => Math.min(periods.length, n + 1))}
            />
          </div>
        ) : null}
        {scenario !== null ? (
          <Button variant="ghost" size="sm" rightIcon={<ChevronDown size={16} />} onClick={onScenarioClick}>
            {scenario}
          </Button>
        ) : null}
      </div>
      <div className={styles.srOnly} role="status" aria-live="polite">{announcement}</div>
      <div ref={hover.ref} {...hover.groupProps} className={styles.scroller} tabIndex={0} role="region" aria-label={`${title} table`}>
        <table className={styles.table} style={{ minWidth: tableMinWidth }}>
          <colgroup>
            {reorderable ? <col style={{ width: DRAG_W }} /> : null}
            {selectable ? <col style={{ width: CHECK_W }} /> : null}
            <col style={{ width: LABEL_W }} />
            {!isColumns ? <col style={{ width: FORMULA_W }} /> : null}
            {isColumns ? valueCols.map((c) => <col key={c.key} style={{ width: c.width }} />) : <col span={valueCols.length} />}
          </colgroup>
          {header}
          {body}
        </table>
        {state !== 'loading' && visible.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState type="no-results" />
          </div>
        ) : null}
        {hover.highlight}
        {/* The drop beam: it grows from its middle to both ends when a drag first finds a gap, then glides from gap
            to gap, and at each new gap a flash and two sparks run out from the middle again (keyed by the gap). */}
        {rowOver && dragRow !== null ? (
          <span className={cx(styles.beam, styles.beamRow)} style={{ translate: `${rowOver.left}px ${rowOver.y - 3}px`, width: rowOver.w }}>
            <span className={styles.beamBody}>
              <span key={`p${rowOver.y}`} className={styles.beamPulse} />
              <span key={`a${rowOver.y}`} className={cx(styles.beamSpark, styles.sparkToStart)} />
              <span key={`b${rowOver.y}`} className={cx(styles.beamSpark, styles.sparkToEnd)} />
            </span>
          </span>
        ) : null}
        {colOver && dragCol !== null && colOver.key !== dragCol ? (
          <span className={cx(styles.beam, styles.beamCol)} style={{ translate: `${colOver.x - 3}px ${colOver.top}px`, height: colOver.h }}>
            <span className={styles.beamBody}>
              <span key={`p${colOver.x}`} className={styles.beamPulse} />
              <span key={`a${colOver.x}`} className={cx(styles.beamSpark, styles.sparkToStart)} />
              <span key={`b${colOver.x}`} className={cx(styles.beamSpark, styles.sparkToEnd)} />
            </span>
          </span>
        ) : null}
      </div>
    </div>
  );
};

export default DataGridBlock;
