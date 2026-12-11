import type React from 'react';

/** Breathing room around the preview so its faint shadow is part of the picture the browser takes. */
const PAD = 8;

/**
 * The picture that follows the cursor while a table row (or a column header) is dragged.
 *
 * The browser's own snapshot of a `<tr>` comes with whatever the platform wraps around it, and a shadow you cannot
 * tune. This builds the picture instead: a flat copy of the row on the surface colour with a thin border, rounded
 * corners and only a faint shadow, held where you grabbed it. Shared by `Table` and `DataGridBlock`.
 *
 * Call it from `onDragStart`, with the `<tr>` (or `<th>`) being dragged. It removes itself right after.
 */
export function setTableDragPreview(e: React.DragEvent, source: HTMLElement) {
  const table = source.closest('table');
  if (!table) { e.dataTransfer.setDragImage(source, 0, 0); return; }

  const rect = source.getBoundingClientRect();
  const isRow = source.tagName === 'TR';
  // A row can be wider than the screen (a grid that scrolls sideways): show the part you can see, from the left.
  const scroller = table.parentElement;
  const width = Math.min(rect.width, scroller ? scroller.clientWidth : rect.width);

  // A table of its own, so the copy lays out as it does in the real one: each cell keeps the width it has now.
  const copy = document.createElement('table');
  copy.className = table.className;
  copy.style.cssText = `width:${rect.width}px;min-width:0;table-layout:fixed;border-collapse:collapse;margin:0;`;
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
  card.style.cssText = [
    `width:${width}px`,
    'overflow:hidden',
    'border-radius:8px',
    'border:1px solid var(--color-border-subtle)',
    'background:var(--color-bg-surface)',
    'box-shadow:0 2px 8px rgba(16,15,12,0.06)',
  ].join(';');
  card.appendChild(copy);

  const wrap = document.createElement('div');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = `position:fixed;top:-10000px;left:0;width:${width + 2 + PAD * 2}px;padding:${PAD}px;pointer-events:none;`;
  // Dark or forced-light scopes are classes on an ancestor, so carry the nearest one across.
  const scope = source.closest('.dark, .force-light');
  if (scope) wrap.className = scope.classList.contains('dark') ? 'dark' : 'force-light';
  wrap.appendChild(card);
  document.body.appendChild(wrap);

  const grabX = Math.min(Math.max(e.clientX - rect.left, 0), width - 24);
  e.dataTransfer.setDragImage(wrap, grabX + PAD + 1, e.clientY - rect.top + PAD + 1);
  setTimeout(() => wrap.remove(), 0);
}
