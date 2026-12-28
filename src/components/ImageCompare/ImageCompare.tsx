/**
 * ImageCompare
 *
 * Two images stacked, split by a draggable line: "before" on the left,
 * "after" on the right. Press anywhere on the image and drag, or grab the
 * handle; the split follows the pointer. The handle is a real slider
 * (role="slider"), so ← / → move it 1%, Shift+arrows 10%, Home / End jump
 * to the edges.
 *
 * The handle is a small pill with a chevron each way. Hovering it, or
 * focusing it, grows it a little and draws the focus ring; while you drag,
 * the chevron pointing the way you are moving lights up.
 */

import React from 'react';
import { IconChevronLeft } from '../../icons/outline/chevron-left';
import { IconChevronRight } from '../../icons/outline/chevron-right';
import styles from './ImageCompare.module.css';

export interface ImageCompareProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Left image: a URL or your own element (`<img>`, `<picture>`, a Next `<Image>`). */
  before: string | React.ReactNode;
  /** Right image. */
  after: string | React.ReactNode;
  /** Alt text for a `before` URL. */
  beforeAlt?: string;
  /** Alt text for an `after` URL. */
  afterAlt?: string;
  /** Optional captions drawn in the top corners, e.g. "Before" / "After". */
  beforeLabel?: React.ReactNode;
  afterLabel?: React.ReactNode;
  /** Controlled split, 0–100 (percent from the left). */
  position?: number;
  /** Initial split when uncontrolled. Default 50. */
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
  /** CSS aspect-ratio of the frame. Default `16 / 10`. */
  aspectRatio?: string;
  /** Accessible name of the handle. Default "Image comparison". */
  handleLabel?: string;
}

const clamp = (v: number) => Math.min(100, Math.max(0, v));

export const ImageCompare = React.forwardRef<HTMLDivElement, ImageCompareProps>(({
  before, after, beforeAlt = '', afterAlt = '', beforeLabel, afterLabel,
  position, defaultPosition = 50, onPositionChange, aspectRatio = '16 / 10',
  handleLabel = 'Image comparison', className, style, ...rest
}, ref) => {
  const [internal, setInternal] = React.useState(clamp(defaultPosition));
  const pos = position !== undefined ? clamp(position) : internal;
  const [drag, setDrag] = React.useState<null | -1 | 0 | 1>(null);
  const frame = React.useRef<HTMLDivElement | null>(null);
  const last = React.useRef(pos);

  const set = (v: number) => {
    const next = Math.round(clamp(v) * 10) / 10;
    if (position === undefined) setInternal(next);
    onPositionChange?.(next);
  };

  const fromPointer = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r || r.width === 0) return pos;
    return ((clientX - r.left) / r.width) * 100;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const v = fromPointer(e.clientX);
    last.current = v;
    setDrag(0);
    set(v);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag === null) return;
    const v = fromPointer(e.clientX);
    if (Math.abs(v - last.current) > 0.15) setDrag(v > last.current ? 1 : -1);
    last.current = v;
    set(v);
  };
  const end = () => setDrag(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    let v: number | null = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = pos - step;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = pos + step;
    if (e.key === 'Home') v = 0;
    if (e.key === 'End') v = 100;
    if (v === null) return;
    e.preventDefault();
    set(v);
  };

  const img = (src: string | React.ReactNode, alt: string) =>
    typeof src === 'string' ? <img src={src} alt={alt} draggable={false} className={styles.img} /> : src;

  const setRefs = (el: HTMLDivElement | null) => {
    frame.current = el;
    if (typeof ref === 'function') ref(el); else if (ref) ref.current = el;
  };

  return (
    <div
      ref={setRefs}
      className={[styles.frame, drag !== null ? styles['frame--dragging'] : '', className ?? ''].filter(Boolean).join(' ')}
      style={{ aspectRatio, ['--pos' as string]: `${pos}%`, ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      {...rest}
    >
      <div className={styles.layer}>{img(after, afterAlt)}</div>
      <div className={[styles.layer, styles.before].join(' ')}>{img(before, beforeAlt)}</div>
      {beforeLabel && <span className={[styles.caption, styles['caption--before']].join(' ')}>{beforeLabel}</span>}
      {afterLabel && <span className={[styles.caption, styles['caption--after']].join(' ')}>{afterLabel}</span>}

      <div className={styles.divider} aria-hidden="true" />
      <div
        role="slider"
        tabIndex={0}
        aria-label={handleLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% before`}
        className={styles.handle}
        onKeyDown={onKeyDown}
      >
        <IconChevronLeft size={14} className={drag === -1 ? styles['chev--on'] : styles.chev} />
        <IconChevronRight size={14} className={drag === 1 ? styles['chev--on'] : styles.chev} />
      </div>
    </div>
  );
});

ImageCompare.displayName = 'ImageCompare';
export default ImageCompare;
