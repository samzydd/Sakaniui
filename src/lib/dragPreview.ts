import type React from 'react';
import styles from './dragPreview.module.css';

/**
 * The row that follows the cursor while a table row (or a column header) is dragged. Shared by `Table` and
 * `DataGridBlock`.
 *
 * The browser's own drag picture can't be styled: the operating system draws a heavy shadow around it that no CSS
 * reaches. So the browser gets an invisible picture, and this draws the row itself, in the page: a copy of the row
 * on the surface colour with a thin border, rounded corners and a quiet two-layer shadow (dragPreview.module.css),
 * held where you grabbed it and moved with the cursor on every `dragover`. It goes when the drag ends.
 *
 * Call it from `onDragStart`, with the `<tr>` (or `<th>`) being dragged.
 */
export function setTableDragPreview(e: React.DragEvent, source: HTMLElement) {
  const table = source.closest('table');
  if (!table) { e.dataTransfer.setDragImage(source, 0, 0); return; }

  const rect = source.getBoundingClientRect();
  const isRow = source.tagName === 'TR';

  // A row can be wider than its scroller (a grid that scrolls sideways): show only the part you can see, in place.
  const view = (table.parentElement ?? table).getBoundingClientRect();
  const left = Math.max(rect.left, view.left);
  const width = Math.max(Math.min(rect.right, view.right) - left, 48);

  // A table of its own, so the copy lays out as it does in the real one: each cell keeps the width it has now.
  const copy = document.createElement('table');
  copy.className = table.className;
  copy.style.cssText = `width:${rect.width}px;min-width:0;table-layout:fixed;border-collapse:collapse;margin:0 0 0 ${rect.left - left}px;`;
  const section = document.createElement(isRow ? 'tbody' : 'thead');
  const row = isRow ? (source.cloneNode(true) as HTMLElement) : document.createElement('tr');
  if (!isRow) row.appendChild(source.cloneNode(true));
  section.appendChild(row);
  copy.appendChild(section);
  const from = isRow ? Array.from(source.children) : [source];
  Array.from(row.children).forEach((cell, i) => {
    const w = (from[i] as HTMLElement | undefined)?.getBoundingClientRect().width;
    if (w) (cell as HTMLElement).style.cssText += `;width:${w}px;min-width:${w}px;max-width:${w}px;box-sizing:border-box;`;
  });

  const card = document.createElement('div');
  card.className = styles.card;
  card.style.width = `${width}px`;
  card.appendChild(copy);

  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  // Dark or forced-light scopes are classes on an ancestor, so carry the nearest one across.
  const scope = source.closest('.dark, .force-light');
  ghost.className = [styles.ghost, scope ? (scope.classList.contains('dark') ? 'dark' : 'force-light') : ''].filter(Boolean).join(' ');
  ghost.appendChild(card);

  // Held where you grabbed it, and it starts exactly over the row so it lifts off in place.
  const grabX = e.clientX - left;
  const grabY = e.clientY - rect.top;
  const place = (x: number, y: number) => { ghost.style.translate = `${Math.round(x - grabX)}px ${Math.round(y - grabY)}px`; };
  ghost.style.translate = `${Math.round(left)}px ${Math.round(rect.top)}px`;
  document.body.appendChild(ghost);

  // The browser's picture: one transparent pixel, so there's nothing for it to draw a shadow around.
  const blank = document.createElement('div');
  blank.style.cssText = 'position:fixed;top:-100px;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
  document.body.appendChild(blank);
  e.dataTransfer.setDragImage(blank, 0, 0);
  setTimeout(() => blank.remove(), 0);

  const off = new AbortController();
  const opts = { capture: true, signal: off.signal } as const;
  let moving = false;
  const end = () => { off.abort(); ghost.remove(); };
  document.addEventListener('dragover', (ev) => { moving = true; place(ev.clientX, ev.clientY); }, opts);
  document.addEventListener('drop', end, opts);
  document.addEventListener('dragend', end, opts);
  // If the source row unmounts mid-drag its dragend never reaches the document; the first mouse move after the drag
  // (mouse events are held back during one) cleans up instead.
  document.addEventListener('mousemove', () => { if (moving) end(); }, opts);
}
