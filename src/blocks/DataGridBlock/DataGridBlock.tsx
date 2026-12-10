/**
 * DataGridBlock — Blocks / Application / Data Grid
 *
 * A spreadsheet-style table for models and scenarios (revenue plans, forecasts, assumptions):
 * a title bar, a search row with a scenario picker, a header row, colour-coded groups, and rows that
 * show a formula beside one value per period. Matches the Figma "Data Grid" page (Default, Loading,
 * Empty). The label and formula columns stay put while the period columns scroll sideways; the
 * header stays put while the rows scroll (give the block a `maxHeight`).
 *
 * Like the other blocks it is a composition example: copy the file and change the columns or the
 * cells. Values are strings, so format numbers before you pass them in.
 */

import React from 'react';
import { IconSearch as Search } from '../../icons/outline/search';
import { IconHash as Hash } from '../../icons/outline/hash';
import { IconPercentage as Percentage } from '../../icons/outline/percentage';
import { IconCurrencyDollar as Dollar } from '../../icons/outline/currency-dollar';
import { IconChevronDown as ChevronDown } from '../../icons/outline/chevron-down';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Skeleton } from '../../components/Skeleton';
import styles from './DataGridBlock.module.css';

export type DataGridBlockState = 'default' | 'loading' | 'empty';

/** Colour of a group's dot and of its values. Maps to the chart palette. */
export type DataGridTone = 'green' | 'orange' | 'purple' | 'blue' | 'teal' | 'gold';

/** What the value is, which picks the small icon before the label. */
export type DataGridValueType = 'number' | 'percent' | 'currency';

export interface DataGridRow {
  label: string;
  /** Number (#), percent (%) or currency ($). Defaults to number. */
  type?: DataGridValueType;
  /** The input or formula that produces the values, shown in the second column. */
  formula: string;
  /** One already-formatted value per period, in the order of `periods`. */
  values: string[];
}

export interface DataGridGroup {
  label: string;
  /** Defaults to the next colour in the sequence green, orange, purple, blue. */
  tone?: DataGridTone;
  rows: DataGridRow[];
}

export interface DataGridBlockProps {
  /** Title of the grid. */
  title?: string;
  /** Header of the first column. */
  labelHeader?: string;
  /** Header of the second column. */
  formulaHeader?: string;
  /** The period columns, for example `['Jan \'25', 'Feb \'25']`. */
  periods?: string[];
  groups?: DataGridGroup[];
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
 * Sample data — replace with your own
 * ------------------------------------------------------------------ */
const SAMPLE_PERIODS = ["Jan '25", "Feb '25", "Mar '25", "Apr '25", "May '25", "Jun '25"];

const SAMPLE_GROUPS: DataGridGroup[] = [
  {
    label: 'Inbound',
    rows: [
      { label: 'Inbound leads (initial)', formula: '100', values: ['100', '103', '106', '109', '113', '116'] },
      { label: 'Inbound lead growth', type: 'percent', formula: '3%', values: ['3%', '3%', '3%', '3%', '3%', '3%'] },
      { label: 'Inbound lead marketing booked', type: 'percent', formula: '5%', values: ['5%', '5%', '5%', '5%', '5%', '5%'] },
    ],
  },
  {
    label: 'Outbound',
    rows: [
      { label: 'Outbound messages sent', formula: '1000', values: ['1000', '1000', '1000', '1000', '1000', '1000'] },
      { label: 'Outbound lead marketing booked', type: 'percent', formula: '2%', values: ['2%', '2%', '2%', '2%', '2%', '2%'] },
    ],
  },
  {
    label: 'Sales assumptions',
    rows: [
      { label: 'Existing customers (initial)', formula: '5', values: ['5', '5', '5', '5', '5', '5'] },
      { label: 'Meeting demo', type: 'percent', formula: '50%', values: ['50%', '50%', '50%', '50%', '50%', '50%'] },
      { label: 'Demo closed won', type: 'percent', formula: '50%', values: ['50%', '50%', '50%', '50%', '50%', '50%'] },
      { label: 'ACV', type: 'currency', formula: '$15,000', values: ['$15,000', '$15,000', '$15,000', '$15,000', '$15,000', '$15,000'] },
      { label: 'Churn rate', type: 'percent', formula: '10%', values: ['10%', '10%', '10%', '10%', '10%', '10%'] },
    ],
  },
  {
    label: 'Sales funnel',
    rows: [
      { label: 'Total meetings held', formula: '45', values: ['45', '46', '48', '49', '51', '53'] },
    ],
  },
];

/** The three columns that do not scroll sideways are fixed; the period columns share the rest. */
const LABEL_W = 300;
const FORMULA_W = 140;
const PERIOD_W = 130;

export const DataGridBlock: React.FC<DataGridBlockProps> = ({
  title = 'SaaS Revenue',
  labelHeader = 'Inputs',
  formulaHeader = 'Formula',
  periods = SAMPLE_PERIODS,
  groups = SAMPLE_GROUPS,
  state = 'default',
  searchPlaceholder = 'Search variables',
  scenario = 'Select a scenario',
  onScenarioClick,
  maxHeight,
  className,
}) => {
  const [query, setQuery] = React.useState('');
  const searchId = React.useId();

  const needle = query.trim().toLowerCase();
  const visible = React.useMemo(() => {
    if (state === 'empty') return [];
    // The colour is settled before filtering, so a group keeps its colour while you search.
    const toned = groups.map((g, i) => ({ ...g, tone: g.tone ?? TONE_ORDER[i % TONE_ORDER.length] }));
    if (!needle) return toned;
    return toned
      .map((g) => ({ ...g, rows: g.rows.filter((r) => r.label.toLowerCase().includes(needle)) }))
      .filter((g) => g.rows.length > 0);
  }, [groups, needle, state]);

  const colSpan = 2 + periods.length;
  const tableMinWidth = LABEL_W + FORMULA_W + PERIOD_W * periods.length;
  const style = {
    '--dg-label-w': `${LABEL_W}px`,
    '--dg-formula-w': `${FORMULA_W}px`,
    '--dg-period-w': `${PERIOD_W}px`,
    maxHeight: maxHeight === undefined ? undefined : typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
  } as React.CSSProperties;

  const header = (
    <thead>
      <tr>
        <th scope="col" className={[styles.th, styles.stickyLabel].join(' ')}>{labelHeader}</th>
        <th scope="col" className={[styles.th, styles.stickyFormula, styles.divided].join(' ')}>{formulaHeader}</th>
        {periods.map((p) => (
          <th key={p} scope="col" className={[styles.th, styles.num, styles.divided].join(' ')}>{p}</th>
        ))}
      </tr>
    </thead>
  );

  let body: React.ReactNode;
  if (state === 'loading') {
    body = (
      <tbody aria-busy="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <tr key={i}>
            <td className={[styles.td, styles.stickyLabel].join(' ')}><Skeleton variant="text" width={150} height={12} /></td>
            <td className={[styles.td, styles.stickyFormula, styles.divided].join(' ')}><Skeleton variant="text" width={56} height={12} /></td>
            {periods.map((p) => (
              <td key={p} className={[styles.td, styles.num, styles.divided].join(' ')}><Skeleton variant="text" width={48} height={12} /></td>
            ))}
          </tr>
        ))}
      </tbody>
    );
  } else if (visible.length === 0) {
    body = null;
  } else {
    body = (
      <tbody>
        {visible.map((group) => {
          const tone = group.tone;
          return (
            <React.Fragment key={group.label}>
              <tr className={styles.groupRow}>
                <th scope="colgroup" colSpan={colSpan} className={styles.groupCell}>
                  <span className={styles.group}>
                    <span className={[styles.dot, styles[`tone--${tone}`]].join(' ')} aria-hidden="true" />
                    {group.label}
                  </span>
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className={[styles.td, styles.stickyLabel, styles.rowHeader].join(' ')}>
                    <span className={styles.label}>
                      <span className={styles.typeIcon} aria-hidden="true">{TYPE_ICON[row.type ?? 'number']}</span>
                      {row.label}
                    </span>
                  </th>
                  <td className={[styles.td, styles.stickyFormula, styles.divided, styles.formula].join(' ')}>{row.formula}</td>
                  {periods.map((p, pi) => (
                    <td key={p} className={[styles.td, styles.num, styles.divided, styles.value, styles[`tone--${tone}`]].join(' ')}>
                      {row.values[pi] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </React.Fragment>
          );
        })}
      </tbody>
    );
  }

  return (
    <div className={[styles.block, className ?? ''].filter(Boolean).join(' ')} style={style}>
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
        {scenario !== null ? (
          <Button variant="ghost" size="sm" rightIcon={<ChevronDown size={16} />} onClick={onScenarioClick}>
            {scenario}
          </Button>
        ) : null}
      </div>
      <div className={styles.scroller} tabIndex={0} role="region" aria-label={`${title} table`}>
        <table className={styles.table} style={{ minWidth: tableMinWidth }}>
          <colgroup>
            <col style={{ width: LABEL_W }} />
            <col style={{ width: FORMULA_W }} />
            <col span={periods.length} />
          </colgroup>
          {header}
          {body}
        </table>
        {state !== 'loading' && visible.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState type="no-results" />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default DataGridBlock;
