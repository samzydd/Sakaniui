/**
 * DropBeam: the line that shows where a dragged row or column will land.
 *
 * Shared by every table that reorders by drag and drop (Table and DataTableBlock through it, DataGridBlock),
 * so they all feel the same: a light-grey 1px beam, brightest in the middle and feathered to nothing at both
 * ends, that grows from its middle when a drag first finds a gap, with a flash and two sparks running out to the
 * ends. Held there it breathes softly; moving to another gap glides it across and replays the flash and sparks.
 * With reduced motion it just appears.
 *
 * Place it inside a positioned container that scrolls with the table (position: relative), after the rows. It is
 * absolutely placed in the container's scrolled content: `at` is the gap's y (rows) or x (columns), `start` and
 * `length` say where along the gap it runs. `measureBeamSpan` gives the visible stretch of a table with the beam
 * kept `BEAM_INSET` px clear of the edges so it fades out before the border.
 */

import React from 'react';
import styles from './DropBeam.module.css';

export interface DropBeamProps {
  /** `row` runs across the table between two rows; `column` stands upright between two columns. */
  orientation?: 'row' | 'column';
  /** The gap's y (row) or x (column) in the container's scrolled content. */
  at: number;
  /** Where the beam starts along its length, and how long it is. */
  start: number;
  length: number;
  /** Changes whenever the gap changes, so the flash and sparks play again. */
  gap: string | number;
}

/** Thickness of the beam's box; the 1px core sits in its middle. */
const BEAM_SIZE = 6;
/** How far the beam stays inside the visible edges of the table. */
export const BEAM_INSET = 20;

export const DropBeam: React.FC<DropBeamProps> = ({ orientation = 'row', at, start, length, gap }) => {
  const row = orientation === 'row';
  return (
    <span
      className={[styles.beam, row ? styles.beamRow : styles.beamCol].join(' ')}
      role="presentation"
      style={row
        ? { translate: `${start}px ${at - BEAM_SIZE / 2}px`, width: length }
        : { translate: `${at - BEAM_SIZE / 2}px ${start}px`, height: length }}
    >
      <span className={styles.beamBody}>
        <span key={`p${gap}`} className={styles.beamPulse} />
        <span key={`a${gap}`} className={[styles.beamSpark, styles.sparkToStart].join(' ')} />
        <span key={`b${gap}`} className={[styles.beamSpark, styles.sparkToEnd].join(' ')} />
      </span>
    </span>
  );
};

/**
 * The visible stretch of the table a cell sits in, in the scroller's content coordinates, kept `BEAM_INSET` clear of
 * the edges (rows run across it, columns up and down it). The scroller is the table's parent.
 */
export function measureBeamSpan(cell: HTMLElement) {
  const table = cell.closest('table') as HTMLElement;
  const sc = table.parentElement as HTMLElement;
  return {
    left: sc.scrollLeft + BEAM_INSET,
    width: Math.max(0, Math.min(sc.clientWidth, table.offsetWidth) - BEAM_INSET * 2),
    top: sc.scrollTop + 8,
    height: Math.max(0, Math.min(sc.clientHeight, table.offsetHeight) - 16),
  };
}
