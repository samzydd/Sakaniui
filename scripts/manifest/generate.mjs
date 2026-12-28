/**
 * Generates dist/manifest.json: the machine-readable contract of the library,
 * for AI agents, editors and tooling (served at https://www.sakaniui.com/manifest.json).
 *
 *   node scripts/manifest/generate.mjs      (runs after the library build)
 *
 * Everything is derived from the source, so it cannot drift from the code:
 *   - props, types, literal values, defaults and required-ness come from the TypeScript
 *     types (react-docgen-typescript, the same engine Storybook uses);
 *   - only names actually exported from dist/index.mjs and dist/blocks.mjs are listed, and the
 *     build FAILS if a public component is exported but missing here, so "not in the manifest"
 *     reliably means "does not exist";
 *   - every design token is read from src/styles/tokens.css (all themes and surfaces);
 *   - `since` is the first release that contained the component (from git history, cached in
 *     scripts/manifest/since.json for builds that have no history), so an agent can tell what
 *     the installed version does not have yet.
 *
 * What it deliberately leaves out: source paths (they are not in the installed package),
 * design-tool (Figma) notes, sample e-mail addresses, and defaults that are code expressions.
 * Props declared by React itself (className, onClick, aria-*, ...) are not repeated for every
 * component: `conventions.acceptsNativeProps` covers them.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withCustomConfig } from 'react-docgen-typescript';
import { buildExamples, describePropShapes, htmlAttributes, typecheckFiles } from './examples.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rel = (p) => path.relative(root, p).split(path.sep).join('/');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

/* ---- what the built package really exports ---- */
function exportedNames(file) {
  const src = fs.readFileSync(path.join(root, 'dist', file), 'utf8');
  const names = new Set();
  for (const m of src.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop().trim();
      if (name && name !== 'default') names.add(name);
    }
  }
  return names;
}
const mainExports = exportedNames('index.mjs');
const blockExports = exportedNames('blocks.mjs');

/* ---- source files ---- */
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = [...walk(path.join(root, 'src/components')), ...walk(path.join(root, 'src/blocks')), ...walk(path.join(root, 'src/lib'))]
  .filter((f) => f.endsWith('.tsx') && !/\.(stories|test)\.tsx$/.test(f));

const parser = withCustomConfig(path.join(root, 'tsconfig.app.json'), {
  savePropValueAsString: true,
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  // keep props declared in this repo; drop the hundreds React's own types add to every element
  propFilter: (p) => !p.parent || !/node_modules/.test(p.parent.fileName),
});
const docs = parser.parse(files);

/* ---- text helpers ---- */
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
// "1. First step", "e.g." and "i.e." are not the end of a sentence
const protectDots = (s) => s.replace(/(\b\d)\.(\s)/g, '$1\u2024$2').replace(/\b(e\.g|i\.e|vs|etc)\./gi, (m) => m.replace(/\./g, '\u2024'));
const restoreDots = (s) => s.replace(/\u2024/g, '.');

/**
 * The notes in the source mention the design tool a component was drawn in ("Maps to Figma BD
 * axis"). That is maintainer context, not part of the public contract, so any sentence that
 * names the design tool is dropped.
 */
function publicText(text) {
  const out = protectDots(clean(text)).split(/(?<=[.!?])\s+(?=[A-Z`"'(])/).filter((sentence) => !/figma|\bnode \d+[:-]\d+|\(node |\badded \d{4}-\d{2}-\d{2}/i.test(sentence));
  return restoreDots(clean(out.join(' '))).replace(/\s+([.,;:])/g, '$1');
}

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]+/g;

function headerSummary(file) {
  const src = fs.readFileSync(file, 'utf8');
  const m = /^\s*(?:\/\/[^\n]*\n)*\s*\/\*\*([\s\S]*?)\*\//.exec(src);
  if (!m) return '';
  const lines = m[1].split('\n').map((l) => l.replace(/^\s*\*\s?/, '').trimEnd());
  const paras = [];
  let cur = [];
  for (const l of lines) { if (!l.trim()) { if (cur.length) { paras.push(cur.join(' ')); cur = []; } } else cur.push(l.trim()); }
  if (cur.length) paras.push(cur.join(' '));
  // the first paragraph is usually just a title ("Button" or "Name — Blocks / Group / Name"); the sentence after it is the summary
  const isTitle = (p) => p.length < 90 && !/[.!?:]$/.test(p) && /^[A-Z][A-Za-z0-9]*(\s*\/\s*[A-Z][A-Za-z0-9]*)*(\s+(—|--|-)\s+.*)?$/.test(p);
  const body = paras.filter((p) => !isTitle(p));
  let first = clean(body[0] || paras[0] || '');
  if (isTitle(first)) first = '';
  first = publicText(first);
  // keep it to the first sentence or two: the notes that follow are for maintainers
  const sentences = protectDots(first).match(/[^.!?]+[.!?]+(?=\s|$)/g);
  if (sentences) { first = ''; for (const t of sentences) { if ((first + t).length > 220 && first) break; first += t; } first = restoreDots(first).trim(); }
  return first.length > 260 ? first.slice(0, 257).trimEnd() + '...' : first;
}

function storyCategory(file) {
  const dir = path.dirname(file);
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.stories.tsx')) continue;
    const m = /title:\s*['"`]([^'"`]+)['"`]/.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (m) return m[1];
  }
  return null;
}

/** Blocks are composition examples; their file headers are boilerplate, so the summary is derived from the name and group. */
function blockSummary(name, category) {
  const words = name.replace(/Block$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
  const group = category && category.includes('/') ? category.split('/')[1] : null;
  return `${words} block${group ? ` (${group})` : ''}: a composition example. Copy it into your project and edit it.`;
}

// props whose only job is to give an otherwise unnamed control (or image) its accessible name
const accessibleNameProp = (n) => /^aria-(label|labelledby)$/.test(n) || /^(alt|[a-z]*Alt)$/.test(n);

// Hand-written, checked against the code. For files whose header is only maintainer notes, or is shared by several components.
/**
 * Prop defaults the doc tool gets wrong. When one file holds several components that share a prop name, it applies
 * one component's default to all of them (ChainOfThought.tsx has four `status` props). `null` means "no default".
 * Keyed "Component.prop".
 */
const DEFAULT_OVERRIDE = {
  'ChainOfThought.status': null,
  'WorkingIndicator.status': 'working',
};

const SUMMARY_OVERRIDE = {
  RadioCardGroup: 'A radio choice laid out as cards, for options that each need an icon, a line of detail and a price ("Express · 2 business days · $12"). Wrap RadioCard children; `value` / `defaultValue` / `onValueChange`, `columns` (default 2), `label` as the group heading.',
  RadioCard: 'One card in a RadioCardGroup: `value`, `title`, optional `icon`, `description` and `meta` (a price), the radio top right. The chosen card gets the accent border; `disabled` fades it.',
  ChainOfThought: "An AI agent's visible work: a header, steps joined by a rail (ChainOfThoughtStep), and a live Working line. `open` / `defaultOpen` toggles it; `status` and `elapsed` or `startedAt` drive the working line.",
  ChainOfThoughtStep: 'One step of an agent run: an icon, a label, an optional monospace `query`, a `count` and a `sources` row. `status` is pending, active (read in full) or done (muted).',
  SourceStack: 'Overlapping site-icon chips for a step\'s sources: pass `sources` as { label, icon } (three to five read best).',
  CommandMenu: 'A ⌘K search and command palette: a field, scope tabs, grouped results (the matched letters in the strong weight), a footer of key hints, and loading, no-results and error states. Pass `groups` of `items` and handle `onSelect`; it filters as you type unless `filter={false}`. ⌘K opens it, ↑ ↓ move, ↵ chooses, ⌘↵ asks AI (with `onAskAI`), Tab switches scope, esc clears then closes. `variant="simple"` is just the field, one group and the key hints.',
  CommandMenuTrigger: 'The ⌘K pill that opens a CommandMenu, for a top bar or sidebar. A button: give it `onClick`.',
  CommandMenuAnswer: 'An answer card for the CommandMenu\'s Ask AI state: the answer text, its sources as chips, and a follow-up. Pass it as the menu\'s `answer`.',
  SourceLogo: 'The real logo of a site an agent searched or read, in its brand colour: `<SourceLogo name="reddit" />`, or `sourceLogo(\'reddit\')` for any `icon` prop (a step\'s, a SourceStack chip\'s). Black brands draw in the text colour so they stay visible in dark mode.',
  WorkingIndicator: 'The live status line under an agent\'s steps: a sparkle, "Working" and the elapsed time (`startedAt` ticks on its own), or a check and "Worked for 11s" when done.',
  Map: 'Interactive tile map with pan, zoom and controls. Place MapMarker and MapPopup children by [latitude, longitude]; `tileUrl` swaps the tile provider (OpenStreetMap by default).',
  MapControlButton: 'A 32px icon button for a map overlay (the zoom and locate buttons Map shows). Needs an icon and an aria-label; has hover and disabled states.',
  MapControls: 'The zoom group and optional locate button a Map shows top-right. Map renders it itself; use it to build a custom overlay.',
  MapClusterLayer: 'Draws thousands of places on a Map by grouping nearby ones into counted cluster markers (click to zoom in) and rendering only what is in view. `renderPoint` draws each single place.',
  MapGlobe: 'A 3D dotted globe that spins and can be dragged. `variant` "land" dots the continents, "ocean" dots the sea; pass `markers` and `arcs` to show places and routes. Follows light and dark.',
  ChatComposer: 'Message input for a chat thread: attach, text input, emoji and send, with default, typing, uploading and disabled states.',
  PriceDisplay: 'A product price. Pass `compareAtPrice` for a struck-through original price with the current price in the danger colour; `showBadge` adds the sale badge.',
  LiquidGlass: 'Apple-style liquid glass material (the Liquid surface mode): bends the backdrop at the edge with refraction, dispersion, rim light and depth. Use it inside a LiquidBackdrop when the image behind the UI is known.',
  LiquidBackdrop: 'The image behind the glass, shared by every LiquidGlass inside it. Pass `src`.',
  BlogBlockquote: 'A blog pull quote: a vertical rail beside the quote text. Passing `author` switches to the attributed card style.',
  BlogFeatureText: 'A pulled-out line of blog body copy beside a brand-coloured accent rule; `align` is "left" (vertical rule) or "top".',
  BlogListingCard: 'A blog post card with image, category, read time, title, excerpt and author. `layout` is "default" (image on top) or "horizontal" (square image on the left).',
  CartItem: 'A cart row: thumbnail, name and variant, quantity stepper, price and a remove button. Passing `compareAtPrice` shows the sale treatment.',
  Checkbox: 'Checkbox with optional label and description; supports checked, indeterminate and disabled states.',
  CheckoutSteps: 'A horizontal checkout breadcrumb of numbered steps (Cart, Shipping, Payment, Confirmation by default). `currentStep` marks earlier steps completed and later ones upcoming.',
  ColorSwatch: 'A round colour choice for product variants. `selected` marks the chosen one; `available={false}` marks it out of stock.',
  FeaturedIcon: 'A rounded icon chip to headline a feature or benefit, in sm, md or lg and subtle, solid, outline or light styles.',
  JobListing: 'A job opening with title, description, department, employment type and location, plus an apply button. `layout` is "row" or "card".',
  List: 'A list of text items with a leading marker; `style` is "check", "bullet" or "arrow".',
  LocationDot: 'A status dot and location label; `status` "active" is green (a real office), "remote" is gray.',
  Marquee: 'An infinitely scrolling horizontal row of items (logos or text) with adjustable `speed` and `gap`.',
  NotificationItem: 'A notification row with icon, title and timestamp; `read` toggles the unread style, with optional description, dismiss and action buttons.',
  PlaceholderLogo: 'A square slot for a company or brand mark in sm, md or lg; pass `logo` to replace the default mark.',
  ProductCard: 'An e-commerce product card: image with wishlist button and sale badge, rating, name, price, description, colour swatches and an add button. `compareAtPrice` shows the sale treatment.',
  ProductGallery: 'A main product image with selectable thumbnails; `thumbsPosition` is "bottom" or "left". Controlled or uncontrolled via `activeIndex` / `defaultActiveIndex`.',
  QuantitySelector: 'A decrement / value / increment stepper for quantity, bounded by `min` and `max`.',
  RichTextHeading: 'A heading for rich-text content; `level` is "h2" or "h3" and sets the real HTML tag.',
  RichTextParagraph: 'A muted body paragraph for rich-text content; it can contain inline links.',
  SidebarHeader: 'The top of a sidebar: brand, workspace switcher or brand with a collapse toggle; supports a collapsed state.',
  StarRating: 'Five stars with an optional numeric rating and review count (e.g. "4.9 (2,300 reviews)"); `showLabel` hides the text and `orientation` sets the layout.',
  SubFeature: 'A feature item with icon, title and description; `layout` is "vertical" or "horizontal" and `leftBorder` adds a rail.',
  Tags: 'A wrapped row of pill tags. Passing `onRemove` makes every tag removable.',
  Transactions: 'A list of transactions; shows an empty state when `transactions` is empty.',
  WishlistButton: 'A square heart toggle for saving a product; `saved` fills the heart.',
  ActivityFeedHighlight: 'Emphasised inline text (a name, a file, a page) inside an ActivityFeed item description.',
  AccordionItem: 'One collapsible item of an Accordion; `open` / `defaultOpen` control it.',
  StepperStep: 'One step of a Stepper; `state` is "completed", "current" or "upcoming".',
  BlogImage: 'A blog article image with an optional caption (shown when `caption` is set); `size` is "large" or "small".',
  BlogListingFeaturedCard: 'A featured blog post card with image, optional badge, title, excerpt, author and a call to action; `orientation` is "vertical" or "horizontal".',
  Breadcrumb: 'A navigation trail of one to six crumbs; `variant` is "text" (inline links) or "button".',
  FirstPageHeading: 'The heading that opens a page: title and description with optional badge, call-to-action buttons and avatars; `align` is "left" or "center".',
  FunnelChart: 'A funnel chart whose stages run left to right and narrow through curved transitions, in sizes sm to xl.',
  GithubIcon: 'GitHub brand mark drawn in currentColor, for social links.',
  XIcon: 'X (Twitter) brand mark drawn in currentColor, for social links.',
  HeatmapChart: 'A heatmap: a grid of coloured cells with optional row and column labels, in sizes sm to xl.',
  Metric: 'A value with a label; passing `trend` adds a trend chip.',
  MobileNavigationMenu: 'A mobile navigation menu: a toggle that opens a list of links and an optional call-to-action. Controlled with `open` or uncontrolled with `defaultOpen`.',
  ProfileCard: 'A person card with avatar, name and role, plus an optional bio and social links (the detailed layout follows the data you pass).',
  SectionHeading: 'A section heading with an optional eyebrow badge and subtitle; `align` is "left" or "center" and `titleAs` sets the heading tag.',
  SidebarSearch: 'A sidebar search; `type` is "field" or "command" (shows a keyboard-shortcut hint), and it supports a collapsed state.',
  SidebarSubItem: 'A nested navigation item under a SidebarItem, with active and disabled states.',
  SizeSelector: 'A round size option with `selected` and `available` states.',
  StockMarket: 'A stock row or card: logo, symbol, name, price and change, with an optional chart and period label.',
  StockStatus: 'A stock availability badge (success, warning or danger) derived from `quantity` and `lowStockThreshold`.',
  TeamCard: 'A team member card with photo, name, role, location and social links; passing `bio` switches to the detailed style.',
  Ticker: 'A scrolling row of symbol and change pairs with faded edges; pauses on hover and stops under prefers-reduced-motion.',
  TopBar: 'The application top bar, placed beside the Sidebar; `type` is "search", "minimal", "breadcrumb", "tabs" or "chat", and `density` is "sm" or "md".',
  MenuDivider: 'A divider that separates groups of items inside a Menu.',
  AreaChart: 'An area chart (Recharts) styled with Sakani chart tokens; `variant` is "default", "stacked", "step" or "linear".',
  BarChart: 'A bar chart (Recharts) styled with Sakani chart tokens; `variant` is "default", "horizontal", "stacked", "active", "multiple" or "negative".',
  DonutChart: 'A donut chart (Recharts) styled with Sakani chart tokens, with an optional centre value and caption.',
  LiquidDashboardBlock: 'A composition example: a full dashboard over a photograph, with the photo as a LiquidBackdrop so every liquid-glass lens refracts it.',
  ShareBlock: 'A Share panel for a document, note or board: who can open it (anyone with the link, or invited people only), an e-mail invite field that turns addresses into people, the people with access with Remove, and a Copy link row. Pass `link`, a `directory` of people you know, and `onInvite`.',
  SegmentedControl: 'An iOS-style toggle group (segmented control).',
  InstagramIcon: 'Instagram glyph drawn in currentColor, for the `socialLinks` of TeamCard.',
  FacebookIcon: 'Facebook glyph drawn in currentColor, for the `socialLinks` of TeamCard.',
  LinkedinIcon: 'LinkedIn glyph drawn in currentColor, for the `socialLinks` of TeamCard.',
};

/* ---- types: keep numbers and booleans as numbers and booleans ---- */
function literalOf(raw) {
  const v = String(raw).trim();
  if (/^"(?:[^"\\]|\\.)*"$/.test(v) || /^'(?:[^'\\]|\\.)*'$/.test(v)) return { ok: true, value: v.slice(1, -1) };
  if (/^-?\d+(\.\d+)?$/.test(v)) return { ok: true, value: Number(v) };
  if (v === 'true' || v === 'false') return { ok: true, value: v === 'true' };
  return { ok: false };
}

function typeOf(v) {
  if (v.type.name === 'enum' && Array.isArray(v.type.value)) {
    const lits = v.type.value.map((x) => literalOf(x.value));
    if (lits.length && lits.every((l) => l.ok)) {
      const values = lits.map((l) => l.value);
      return { type: values.map((x) => JSON.stringify(x)).join(' | '), values };
    }
    return { type: clean(v.type.raw || v.type.value.map((x) => x.value).join(' | ')) };
  }
  return { type: clean(v.type.name) };
}

function defaultOf(v) {
  if (!v.defaultValue || v.defaultValue.value === undefined) return undefined;
  const raw = String(v.defaultValue.value).trim();
  // code (arrow functions, createIcon(...), multi-line) is implementation, not a contract
  if (/=>|createIcon\(|\n|function\s*\(/.test(raw) || raw.length > 60) return undefined;
  const lit = literalOf(raw);
  const val = lit.ok ? lit.value : raw;
  return typeof val === 'string' ? val.replace(EMAIL, '<email>') : val;
}

/* ---- release history ---- */
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).trim();
const sinceCachePath = path.join(root, 'scripts/manifest/since.json');
let sinceCache = {};
try { sinceCache = JSON.parse(fs.readFileSync(sinceCachePath, 'utf8')); } catch { /* none yet */ }

let releases = null;
function computeSince(sourceFiles) {
  try {
    // the commit that introduced each version number in package.json, oldest first
    const hashes = git('log', '--reverse', '--format=%H', '-G"version"', '--', 'package.json').split('\n').filter(Boolean);
    const seenVersions = new Set();
    releases = [];
    for (const h of hashes) {
      let v;
      try { v = JSON.parse(git('show', `${h}:package.json`)).version; } catch { continue; }
      if (v && !seenVersions.has(v)) { seenVersions.add(v); releases.push({ v, h }); }
    }
    // A version is normally the commit that bumped package.json, but a release is sometimes published from a
    // later commit (more landed before `npm publish`). releases.json says which commit actually shipped.
    try {
      const shipped = JSON.parse(fs.readFileSync(path.join(root, 'scripts/manifest/releases.json'), 'utf8'));
      for (const r of releases) if (shipped[r.v]) r.h = shipped[r.v];
    } catch { /* no overrides */ }
    if (!releases.length) return null;
  } catch { return null; }
  const result = {};
  for (const f of sourceFiles) {
    try {
      const adds = git('log', '--follow', '--diff-filter=A', '--format=%H', '--', f).split('\n').filter(Boolean);
      const add = adds[adds.length - 1];
      if (!add) continue;
      const first = releases.find((r) => { try { git('merge-base', '--is-ancestor', add, r.h); return true; } catch { return false; } });
      result[f] = first ? first.v : pkg.version; // not in any earlier release: it ships with this one
    } catch { /* leave unset */ }
  }
  return result;
}

const parsed = docs.filter((d) => d.displayName && /^[A-Z]/.test(d.displayName));
const sourceFiles = [...new Set(parsed.map((d) => rel(d.filePath)))];
const fresh = computeSince(sourceFiles);
if (fresh) {
  sinceCache = { ...sinceCache, ...fresh };
  fs.writeFileSync(sinceCachePath, JSON.stringify(Object.fromEntries(Object.entries(sinceCache).sort()), null, 2) + '\n');
}

/* ---- per-prop (and per-value) release history ---- */
/**
 * The library's source tree at every release: one `git ls-tree` per release and one
 * `git cat-file --batch` for all distinct file versions (icons excluded). The working tree is the
 * current, unreleased version. Returns [{ v, files: Map<path, text> }] oldest first, or null.
 */
function releaseTrees() {
  if (!releases || !releases.length) return null;
  try {
    const isSource = (f) => /\.(ts|tsx)$/.test(f) && !/\.(stories|test)\.tsx?$/.test(f);
    const perRelease = releases.map((r) => {
      const map = new Map();
      for (const line of git('ls-tree', '-r', r.h, '--', 'src/index.ts', 'src/components', 'src/blocks', 'src/lib').split('\n')) {
        const m = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line);
        if (m && isSource(m[2])) map.set(m[2], m[1]);
      }
      return { v: r.v, map };
    });
    const blobs = [...new Set(perRelease.flatMap((r) => [...r.map.values()]))];
    const text = new Map();
    if (blobs.length) {
      const out = execFileSync('git', ['cat-file', '--batch'], { cwd: root, input: blobs.join('\n') + '\n', maxBuffer: 1 << 30 });
      let i = 0;
      while (i < out.length) {
        const nl = out.indexOf(10, i);
        const [sha, , size] = out.subarray(i, nl).toString().split(' ');
        const start = nl + 1;
        text.set(sha, out.subarray(start, start + Number(size)).toString('utf8'));
        i = start + Number(size) + 1;
      }
    }
    const trees = perRelease.map((r) => ({ v: r.v, files: new Map([...r.map].map(([f, sha]) => [f, text.get(sha)])) }));
    if (releases[releases.length - 1].v !== pkg.version) {
      const files = new Map();
      for (const dir of ['src/components', 'src/blocks', 'src/lib']) for (const f of walk(path.join(root, dir))) { const r = rel(f); if (isSource(r)) files.set(r, fs.readFileSync(f, 'utf8')); }
      files.set('src/index.ts', fs.readFileSync(path.join(root, 'src/index.ts'), 'utf8'));
      trees.push({ v: pkg.version, files });
    }
    return trees;
  } catch (e) { console.warn(`manifest: release history unavailable (${e.message.split('\n')[0]}); since is taken from the cache`); return null; }
}

/** Every name a module exports, following `export ... from` and `export *` chains. */
function exportsOf(files, file, memo = new Map()) {
  if (memo.has(file)) return memo.get(file);
  const names = new Set();
  memo.set(file, names); // set before recursing: cycles end here
  const text = files.get(file);
  if (!text) return names;
  const resolve = (spec) => {
    if (!spec.startsWith('.')) return null;
    const base = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec)).replace(/\.(js|jsx)$/, '');
    for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`]) if (files.has(c)) return c;
    return null;
  };
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of code.matchAll(/export\s+(type\s+)?\{([^}]*)\}\s*(?:from\s*['"]([^'"]+)['"])?/g)) {
    if (m[1]) continue; // type-only
    for (const part of m[2].split(',')) {
      const x = part.trim();
      if (!x || /^type\s/.test(x)) continue;
      const name = x.split(/\s+as\s+/).pop().trim();
      if (name && name !== 'default') names.add(name);
    }
  }
  for (const m of code.matchAll(/export\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from/g)) names.add(m[1]);
  for (const m of code.matchAll(/export\s+\*\s+from\s*['"]([^'"]+)['"]/g)) { const t = resolve(m[1]); if (t) for (const n of exportsOf(files, t, memo)) names.add(n); }
  for (const m of code.matchAll(/export\s+(?:declare\s+)?(?:const|let|var|function|class|enum)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  return names;
}

const trees = releaseTrees();
// public exports of each entry point at each release
const publicAt = trees && trees.map((t) => ({ v: t.v, main: exportsOf(t.files, 'src/index.ts'), blocks: exportsOf(t.files, 'src/blocks/index.ts') }));
/** The first release in which users could import `name` from its entry point. */
const importableSince = (name, isBlock) => {
  if (!publicAt) return null;
  const hit = publicAt.find((r) => (isBlock ? r.blocks : r.main).has(name));
  return hit ? hit.v : null;
};
// per-file history, for props
const snapshotsFor = (file) => trees && trees.map((t) => ({ v: t.v, text: t.files.get(file) ?? null }));

const escapeRe = (x) => x.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const semverCmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

/**
 * The first release (at or after the component's) whose source declares the prop, and likewise for
 * each literal value. When the file was not at this path when the component first shipped (it was
 * moved), the history is incomplete and nothing is recorded: a wrong "not available" would be
 * worse than none.
 */
function propHistory(snaps, componentSince, props) {
  if (!snaps || !componentSince) return {};
  const fromIdx = snaps.findIndex((s) => s.v === componentSince);
  if (fromIdx < 0 || !snaps[fromIdx].text) return {};
  const out = {};
  for (const p of props) {
    const decl = new RegExp(`(?:^|[\\s{;,(])['"]?${escapeRe(p.name)}['"]?\\??\\s*:`, 'm');
    const first = snaps.slice(fromIdx).find((s) => s.text && decl.test(s.text));
    if (!first) continue; // declared in another file (an extended interface): unknown, say nothing
    const entry = {};
    if (semverCmp(first.v, componentSince) > 0) entry.since = first.v;
    if (p.values) {
      const vs = {};
      for (const val of p.values) {
        if (typeof val !== 'string') continue;
        const lit = new RegExp(`['"]${escapeRe(val)}['"]`);
        const seenAt = snaps.slice(fromIdx).find((s) => s.text && lit.test(s.text));
        if (seenAt && semverCmp(seenAt.v, entry.since || componentSince) > 0) vs[val] = seenAt.v;
      }
      if (Object.keys(vs).length) entry.valuesSince = vs;
    }
    if (Object.keys(entry).length) out[p.name] = entry;
  }
  return out;
}

/* ---- components and blocks ---- */
const seen = new Set();
const components = [];
for (const d of parsed) {
  const name = d.displayName;
  const source = rel(d.filePath);
  const isBlock = source.startsWith('src/blocks/');
  const exportedFrom = isBlock ? (blockExports.has(name) ? '@sakaniui/react/blocks' : null) : (mainExports.has(name) ? '@sakaniui/react' : null);
  if (!exportedFrom || seen.has(name)) continue;
  seen.add(name);
  const props = Object.entries(d.props)
    .filter(([k]) => k !== 'ref' && k !== 'key')
    .map(([k, v]) => {
      const { type, values } = typeOf(v);
      const out = { name: k, type, required: !!v.required };
      if (values) out.values = values;
      let def = defaultOf(v);
      const key = `${name}.${k}`;
      if (key in DEFAULT_OVERRIDE) def = DEFAULT_OVERRIDE[key] ?? undefined;
      if (def !== undefined) out.default = def;
      const desc = publicText(v.description);
      if (desc && !/^Defaults? to [^.]*\.$/i.test(desc)) out.description = desc;
      return out;
    });
  const title = storyCategory(d.filePath);
  let category = title ? title.split('/').slice(0, -1).join('/') || title : source.startsWith('src/lib/') ? 'Utilities' : null;
  if (isBlock && !(category || '').startsWith('Blocks/')) category = 'Blocks'; // a story title that is not a group name
  const entry = {
    name,
    kind: isBlock ? 'block' : 'component',
    category,
    import: exportedFrom,
    summary: SUMMARY_OVERRIDE[name] || (isBlock ? blockSummary(name, category) : headerSummary(d.filePath)),
    props,
    contract: {
      requiredProps: props.filter((p) => p.required).map((p) => p.name),
      requiresAccessibleName: props.some((p) => p.required && accessibleNameProp(p.name)),
    },
  };
  // when users could first import it (falls back to the cached value when there is no git history)
  const since = importableSince(name, isBlock) || sinceCache[`export:${exportedFrom}:${name}`] || sinceCache[source];
  if (since) { entry.since = since; sinceCache[`export:${exportedFrom}:${name}`] = since; }
  const history = propHistory(snapshotsFor(source), entry.since, props);
  for (const p of props) if (history[p.name]) Object.assign(p, history[p.name]);
  components.push(entry);
}
components.sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'component' ? -1 : 1));

/* ---- aliases: the names people (and models) use for a component, mapped to the real one ----
 * "Dialog" is not a SakaniUI component, `Modal` is. Hand-written; the build checks every target exists
 * and that no alias shadows a real component name. Used by search_components and by the "did you mean"
 * of get_component, check_usage and check_code. */
const ALIASES = {
  Modal: ['dialog', 'alert dialog', 'alertdialog', 'confirm dialog', 'confirmation dialog', 'confirmation', 'modal window', 'popup dialog', 'lightbox'],
  Popover: ['popup', 'flyout', 'floating panel', 'popup panel'],
  Map: ['map view', 'interactive map', 'street map', 'location map', 'leaflet', 'mapbox', 'google map', 'google maps', 'slippy map', 'tile map'],
  MapMarker: ['map pin', 'pin', 'location pin', 'map marker pin', 'live marker', 'moving marker', 'vehicle marker'],
  MapPopup: ['map tooltip', 'info window', 'marker popup'],
  MapControlButton: ['map button', 'zoom button', 'map control'],
  MapControls: ['zoom controls', 'map zoom', 'zoom in out', 'locate button'],
  ChainOfThought: ['thought chain', 'reasoning steps', 'agent steps', 'agent activity', 'agent trace', 'thinking steps', 'tool calls', 'tool call log', 'activity trace', 'ai steps', 'research steps'],
  ChainOfThoughtStep: ['reasoning step', 'thought step', 'agent step', 'search step', 'task step'],
  SourceStack: ['sources', 'favicon stack', 'source chips', 'citations', 'citation chips', 'site icons'],
  CommandMenu: ['command palette', 'command bar', 'cmd k', 'cmdk', 'search modal', 'global search', 'spotlight', 'quick actions', 'omnibar', 'search palette', 'advanced search', 'quick switcher', 'command k'],
  CommandMenuTrigger: ['search button', 'cmd k trigger', 'search pill', 'search trigger', 'command trigger'],
  CommandMenuAnswer: ['ai answer', 'answer card', 'search answer'],
  SourceLogo: ['brand logo', 'site logo', 'favicon', 'website logo', 'social logo', 'colour logo'],
  WorkingIndicator: ['thinking indicator', 'working status', 'agent status', 'typing status', 'elapsed timer', 'shimmer label'],
  AiMessage: ['ai chat message', 'chat message', 'assistant message', 'user message', 'chatgpt message', 'llm reply', 'ai reply', 'message actions', 'copy regenerate feedback'],
  ReasoningTrace: ['thinking', 'thinking panel', 'reasoning', 'thought for', 'chain of thought summary', 'ai thinking', 'show thinking', 'reasoning panel'],
  ToolCall: ['tool use', 'function call', 'agent tool call', 'mcp tool call', 'tool result', 'tool input output', 'api call row'],
  SuggestionChip: ['suggested prompt', 'prompt suggestion', 'starter prompt', 'follow-up question', 'follow up chip', 'conversation starter', 'quick reply'],
  PromptComposer: ['prompt box', 'ai input', 'chat input', 'message composer', 'ask anything', 'ai prompt input', 'prompt input', 'send stop button', 'chatgpt input'],
  AttachmentChip: ['file chip', 'attached file', 'upload chip', 'file attachment', 'image attachment', 'upload progress chip'],
  AiChatBlock: ['ai chat', 'chatgpt layout', 'ai assistant screen', 'chat with ai', 'ai conversation page', 'copilot chat', 'llm chat ui'],
  AiWelcomeBlock: ['ai welcome', 'ai home', 'ai empty state', 'ask anything screen', 'ai landing screen', 'good afternoon greeting'],
  MapClusterLayer: ['marker clustering', 'cluster markers', 'supercluster', 'many markers', 'point clustering', 'heatmap markers'],
  Flag: ['country flag', 'flag icon', 'nation flag', 'flag emoji', 'country icon', 'region flag'],
  LiveMapBlock: ['live map', 'payments map', 'live payments globe', 'revenue by city', 'geo dashboard', 'world map dashboard', 'city leaderboard', 'real time map', 'map with ranked list', 'globe dashboard'],
  MapGlobe: ['globe', '3d globe', 'world globe', 'earth', 'dotted globe', 'spinning globe', 'world map', 'dot globe'],
  Menu: ['dropdown', 'dropdown menu', 'context menu', 'actions menu', 'kebab menu'],
  Toast: ['snackbar', 'toast notification', 'flash message', 'transient notification'],
  Toaster: ['sonner', 'toast stack', 'toast provider', 'toast container', 'toast queue', 'notification stack', 'stacked toasts', 'toast manager'],
  Alert: ['callout', 'notice', 'inline message', 'inline alert', 'status message', 'message box'],
  Announcement: ['banner', 'announcement bar', 'top banner', 'promo bar'],
  Tooltip: ['hovercard', 'hover card', 'hint on hover'],
  Spinner: ['loader', 'loading', 'loading spinner', 'activity indicator', 'busy indicator'],
  Skeleton: ['shimmer', 'loading skeleton', 'content placeholder', 'skeleton loader'],
  Progress: ['progress bar', 'progressbar', 'meter', 'loading bar'],
  Tabs: ['tab bar', 'tabbar', 'tab navigation', 'tabbed'],
  Select: ['select box', 'selectbox', 'dropdown select', 'picker', 'dropdown list'],
  Combobox: ['autocomplete', 'typeahead', 'searchable select', 'multi select', 'multiselect', 'tag input'],
  Switch: ['toggle', 'toggle switch', 'on off switch'],
  Radio: ['radio button', 'radio group', 'radio input'],
  Checkbox: ['tickbox'],
  Input: ['text field', 'textfield', 'text input', 'input field', 'form field'],
  Textarea: ['multiline input', 'multi line input', 'comment box'],
  Slider: ['range', 'range input'],
  RangeSlider: ['dual slider', 'two thumb slider', 'price range', 'min max slider', 'histogram slider', 'range filter'],
  RadioCardGroup: ['radio cards', 'choice cards', 'option cards', 'selectable cards', 'card radio group', 'tile picker'],
  ImageCompare: ['before after', 'before and after', 'before after slider', 'image comparison', 'compare slider', 'image slider'],
  Streamgraph: ['stream graph', 'streamchart', 'theme river', 'wiggle chart', 'flowing stacked area'],
  RangeBrush: ['brush', 'chart brush', 'timeline brush', 'date range selector', 'time range picker', 'range selector'],
  Table: ['datagrid', 'data grid', 'data table', 'grid', 'list view'],
  Badge: ['pill', 'status pill', 'status badge', 'lozenge'],
  Tags: ['tag list', 'chips', 'chip list', 'labels list'],
  Avatar: ['profile picture', 'user avatar', 'profile image'],
  Breadcrumb: ['breadcrumbs', 'bread crumbs', 'path trail'],
  Pagination: ['pager', 'paginator', 'page numbers'],
  Stepper: ['wizard', 'step indicator', 'steps', 'multi step'],
  Calendar: ['date picker', 'datepicker', 'date selector', 'calendar picker'],
  FileUpload: ['file picker', 'dropzone', 'drop zone', 'file input', 'uploader', 'upload area'],
  Accordion: ['collapse', 'collapsible', 'expandable', 'disclosure', 'expand collapse'],
  Divider: ['separator', 'horizontal rule', 'hr', 'rule'],
  Link: ['anchor', 'hyperlink', 'text link'],
  Kbd: ['keyboard shortcut', 'key cap', 'keycap', 'shortcut key'],
  Sidebar: ['side nav', 'sidenav', 'side navigation', 'left nav', 'navigation sidebar'],
  TopBar: ['navbar', 'nav bar', 'app bar', 'appbar', 'top navigation', 'top nav', 'header bar'],
  MobileNavigationMenu: ['mobile nav', 'mobile menu', 'hamburger menu', 'burger menu'],
  EmptyState: ['no data', 'blank state', 'zero state', 'empty view', 'no results'],
  StatCard: ['metric card', 'kpi', 'kpi card', 'stat tile', 'stats card'],
  IconButton: ['icon only button', 'icon-only button', 'icon btn', 'round button'],
  StarRating: ['rating', 'stars', 'review stars', 'star reviews'],
  ChatComposer: ['message input', 'chat input', 'message box', 'composer'],
  MessageBubble: ['chat bubble', 'chat message', 'message'],
  CodeSnippet: ['code block', 'code sample', 'code viewer'],
  PricingTableBlock: ['pricing', 'pricing table', 'pricing section', 'pricing plans', 'plans'],
  HeroBlock: ['hero', 'hero section', 'landing hero', 'header section'],
  FaqBlock: ['faq', 'faqs', 'questions and answers', 'frequently asked questions'],
  LoginBlock: ['login', 'login form', 'sign in', 'signin', 'sign in form'],
  SignUpBlock: ['signup', 'sign up', 'register', 'registration', 'create account'],
  TestimonialBlock: ['testimonial', 'testimonials', 'customer quotes'],
  CtaBannerBlock: ['cta', 'cta banner', 'call to action', 'call to action banner'],
  FeatureGridBlock: ['features', 'feature grid', 'features section'],
  TeamSectionBlock: ['team', 'team section', 'meet the team'],
  LogoCloudBlock: ['logo cloud', 'logo wall', 'customer logos', 'trusted by'],
  DataTableBlock: ['data table section', 'table section', 'records table'],
  KanbanBoardBlock: ['kanban', 'kanban board', 'task board', 'board view'],
  ShareBlock: ['share', 'share dialog', 'share modal', 'share panel', 'invite people', 'invite', 'sharing', 'permissions', 'access control', 'copy link'],
  ShoppingCartBlock: ['cart', 'shopping cart', 'basket'],
  CheckoutFlowBlock: ['checkout', 'checkout flow', 'checkout page'],
  ForgotPasswordBlock: ['forgot password', 'password reset request', 'lost password'],
  ResetPasswordBlock: ['reset password', 'new password', 'change password'],
  TwoFactorAuthBlock: ['2fa', 'two factor', 'two factor authentication', 'otp', 'mfa', 'verification code'],
  EmailVerificationBlock: ['verify email', 'email verification', 'confirm email'],
  ProfileSettingsBlock: ['profile settings', 'account settings', 'settings page'],
};
const listed0 = new Set(components.map((c) => c.name));
for (const name of Object.keys(ALIASES)) if (!listed0.has(name)) { console.error(`manifest: ALIASES names ${name}, which is not a component. Fix the spelling in scripts/manifest/generate.mjs.`); process.exit(1); }

/* ---- recipes: patterns the types alone do not teach, written by hand and compiled on every build ---- */
const RECIPES = {
  CommandMenu: [{
    title: 'A ⌘K search over your pages, people and actions',
    description: 'CommandMenu is controlled by you for what it shows and what happens: pass `groups` of `items`, handle `onSelect`, and give the menu `scopes` for the tabs. It opens on ⌘K by itself (`open` / `onOpenChange` to control it) and filters as you type. For results from a server pass `filter={false}`, set `state="loading"` while you wait, and render the groups you got back. Put a `CommandMenuTrigger` in your top bar. Give every item a `label`; add `shortcut` for key hints and `description` or `meta` for context.',
    code: `import React from 'react';
import { CommandMenu, CommandMenuTrigger } from '@sakaniui/react';
import { IconSettings, IconPlus } from '@sakaniui/react/icons';

const GROUPS = [
  {
    id: 'pages', label: 'Pages',
    items: [{ id: 'settings', type: 'page' as const, label: 'Settings', description: 'Workspace', icon: IconSettings }],
  },
  {
    id: 'actions', label: 'Actions',
    items: [{ id: 'new', type: 'action' as const, label: 'Create project', icon: IconPlus, shortcut: ['⌘', 'N'] }],
  },
];

export const Example = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <CommandMenuTrigger onClick={() => setOpen(true)} />
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        groups={GROUPS}
        scopes={[{ value: 'all', label: 'All' }, { value: 'pages', label: 'Pages' }, { value: 'actions', label: 'Actions' }]}
        onSelect={(item) => console.log(item.id)}
      />
    </>
  );
};`,
  }],
  ChainOfThought: [{
    title: 'Stream an agent run: steps arrive, the timer ticks, then it finishes',
    description: 'ChainOfThought is presentational. Keep the steps in state, append one as your agent starts it, mark the previous one `done`, and pass `status="working"` with `startedAt` so the time counts up on its own. When the run ends switch to `status="done"` with the final `elapsed` (seconds) and change the title. The rail stops at the last step by itself.',
    code: `import React from 'react';
import { ChainOfThought, ChainOfThoughtStep, SourceStack } from '@sakaniui/react';
import { IconBrandReddit } from '@sakaniui/react/icons';

type Step = { id: string; label: string; query?: string; count?: string };

export const Example = ({ steps, finished, startedAt, elapsed }: { steps: Step[]; finished: boolean; startedAt: number; elapsed?: number }) => (
  <ChainOfThought
    title={finished ? \`Ran \${steps.length} searches\` : 'Researching'}
    status={finished ? 'done' : 'working'}
    startedAt={startedAt}
    elapsed={elapsed}
  >
    {steps.map((s, i) => (
      <ChainOfThoughtStep
        key={s.id}
        status={!finished && i === steps.length - 1 ? 'active' : 'done'}
        icon={IconBrandReddit}
        label={s.label}
        query={s.query}
        count={s.count}
        sources={<SourceStack sources={[{ label: 'Reddit', icon: IconBrandReddit }]} />}
      />
    ))}
  </ChainOfThought>
);`,
  }],
  Map: [{
    title: 'A live feed: markers that slide to each new position',
    description: 'Keep the positions in state, update them when the feed (WebSocket, server-sent events, polling) delivers, and give each MapMarker `glide` of about the interval between updates so it slides instead of jumping. A MapPopup that points at a moving marker needs the same `glide`.',
    code: `import React from 'react';
import { Map, MapMarker, type LatLng } from '@sakaniui/react';

export const Example = () => {
  const [vehicles, setVehicles] = React.useState<{ id: string; position: LatLng }[]>([{ id: 'v1', position: [51.5, -0.09] }]);
  React.useEffect(() => {
    const socket = new WebSocket('wss://example.com/vehicles');
    socket.onmessage = (e) => setVehicles(JSON.parse(e.data));
    return () => socket.close();
  }, []);
  return (
    <Map center={[51.5, -0.09]} zoom={13} height={420}>
      {vehicles.map((v) => (
        <MapMarker key={v.id} variant="dot" position={v.position} glide={1900} label={v.id} />
      ))}
    </Map>
  );
};`,
  }, {
    title: 'Thousands of places: cluster them',
    description: 'Put the places in a MapClusterLayer instead of mapping them to MapMarkers yourself. Nearby places become a counted cluster that zooms in on click, and only what is in view is rendered. Key each marker returned from `renderPoint` by the point id.',
    code: `import { Map, MapMarker, MapClusterLayer, type LatLng } from '@sakaniui/react';

const points: { id: number; position: LatLng }[] = [
  { id: 1, position: [51.5, -0.12] },
  { id: 2, position: [53.48, -2.24] },
];

export const Example = () => (
  <Map center={[53, -1.8]} zoom={6} height={420}>
    <MapClusterLayer
      points={points}
      renderPoint={(p) => <MapMarker key={p.id} variant="dot" position={p.position} label={\`Place \${p.id}\`} />}
    />
  </Map>
);`,
  }],
  Table: [{
    title: 'A column that is not data (a delete button, a menu)',
    description: 'Every column `key` must be a field of the row type (`keyof T & string`), so a button column needs a key too. Give the row type an optional `never` field for it and render the control; do not invent a key that is not on the row type, it will not compile.',
    code: `import { Table, IconButton, type TableColumn } from '@sakaniui/react';
import { IconTrash } from '@sakaniui/react/icons';

type Row = { id: number; name: string; actions?: never };

const rows: Row[] = [{ id: 1, name: 'Olivia Carter' }];

const columns: TableColumn<Row>[] = [
  { key: 'name', header: 'Customer' },
  {
    key: 'actions',
    header: '',
    align: 'right',
    render: (row) => <IconButton icon={IconTrash} variant="destructive" size="sm" aria-label={\`Delete \${row.name}\`} />,
  },
];

export const Example = () => <Table columns={columns} rows={rows} />;`,
  }],
  ShareBlock: [{
    title: 'A share panel wired to your API: invite, remove and the access setting',
    description: 'Keep the access setting and the people in your own state (or load them from the server) and pass them in with `access` and `people`. `onInvite` gets the people to invite: return its promise and the button says Sending until it settles; throw and they stay in the field with an error. Pass `directory` so an address you know becomes a name and a photo. The block updates `people` (through `onPeopleChange`) after a successful invite or a Remove.',
    code: `import React from 'react';
import { ShareBlock, type ShareAccess, type SharePerson } from '@sakaniui/react/blocks';

export const Example = ({ link, team }: { link: string; team: SharePerson[] }) => {
  const [access, setAccess] = React.useState<ShareAccess>('invited');
  const [people, setPeople] = React.useState<SharePerson[]>([]);
  return (
    <ShareBlock
      subtitle="Enterprise roadmap"
      link={link}
      directory={team}
      access={access}
      onAccessChange={(next) => {
        setAccess(next);
        void fetch('/api/share/access', { method: 'POST', body: JSON.stringify({ access: next }) });
      }}
      people={people}
      onPeopleChange={setPeople}
      onInvite={async (invitees) => {
        const res = await fetch('/api/share/invite', { method: 'POST', body: JSON.stringify(invitees) });
        if (!res.ok) throw new Error('Invite failed');
      }}
      onRemove={(person) => void fetch('/api/share/remove', { method: 'POST', body: JSON.stringify(person) })}
    />
  );
};`,
  }],
  Toaster: [{
    title: 'Show a toast from anywhere',
    description: 'Mount one `<Toaster />` near the root of the app, then call `toast()` (or `toast.success`, `.info`, `.warning`, `.error`, `.loading`) from any handler or module. Do not render `<Toast>` yourself for this: `Toast` is the static, presentational card.',
    code: `import { Button, Toaster, toast } from '@sakaniui/react';

export const App = () => (
  <>
    <Button
      onClick={() =>
        toast.success('Event has been created', {
          description: 'Monday, January 3rd at 6:00pm',
          action: { label: 'Undo', onClick: () => toast('Undone') },
        })
      }
    >
      Create event
    </Button>
    <Toaster position="bottom-right" richColors />
  </>
);`,
  }, {
    title: 'One toast for an async task',
    description: '`toast.promise` shows a loading toast and turns the same toast into success or error when the promise settles. To update any toast by hand, pass the id that `toast()` returned as `id`.',
    code: `import { toast } from '@sakaniui/react';

declare function saveInvoice(): Promise<{ number: string }>;

export function onSave() {
  toast.promise(saveInvoice(), {
    loading: 'Saving invoice…',
    success: (invoice) => \`Invoice \${invoice.number} saved\`,
    error: 'Could not save the invoice',
  });

  const id = toast.loading('Uploading…');
  setTimeout(() => toast.success('Uploaded', { id }), 1000);
}`,
  }],
};
{
  const bad = typecheckFiles(root, Object.entries(RECIPES).flatMap(([name, list]) => list.map((r, i) => ({ name: `${name}-${i}`, code: r.code }))));
  if (bad.size) { console.error(`manifest: a recipe does not compile: ${[...bad].map(([n, e]) => `${n}: ${e}`).join('; ')}`); process.exit(1); }
}

/* ---- ready-to-paste examples, type-checked against the built package ---- */
const { examples, failed: noExample } = buildExamples(root, components);
for (const c of components) if (examples.has(c.name)) c.example = examples.get(c.name);
for (const c of components) if (RECIPES[c.name]) c.recipes = RECIPES[c.name];
for (const c of components) if (ALIASES[c.name]) c.aliases = ALIASES[c.name];

/* ---- the shape of every prop that takes this package's own object types ---- */
const shapes = describePropShapes(root, components);
for (const c of components) {
  for (const p of c.props) {
    const sh = shapes.get(`${c.name}.${p.name}`);
    if (!sh) continue;
    p.shape = { ...sh, fields: sh.fields.map((f) => { const d = f.description ? publicText(f.description) : ''; const { description, ...rest } = f; return d ? { ...rest, description: d } : rest; }) };
  }
}
if (noExample.length) console.warn(`manifest: no example for ${noExample.join(', ')} (it did not type-check)`);

fs.writeFileSync(sinceCachePath, JSON.stringify(Object.fromEntries(Object.entries(sinceCache).sort()), null, 2) + '\n');

/* ---- summary quality gate: a wrong or garbled summary is worse than none ---- */
const looksBroken = (t) => !t || t.length < 10 || !/^[A-Z`<]/.test(t) || !/[.)`">!?]$/.test(t) || (t.match(/\(/g) || []).length !== (t.match(/\)/g) || []).length || /:$/.test(t);
const needsSummary = components.filter((c) => looksBroken(c.summary));
if (needsSummary.length) {
  console.error(`manifest: ${needsSummary.length} summaries are missing or look broken. Add a hand-written one to SUMMARY_OVERRIDE in scripts/manifest/generate.mjs:`);
  for (const c of needsSummary) console.error(`  ${c.name}: ${JSON.stringify(c.summary)}`);
  process.exit(1);
}

/* ---- hooks, helpers and constants (names only; their signatures are in the type definitions) ---- */
const listed = new Set(components.map((c) => c.name));
const utilities = [...mainExports]
  .filter((n) => !listed.has(n) && !/^[A-Z][a-z]/.test(n)) // PascalCase names are components and must be described above
  .map((n) => {
    const u = { name: n, kind: /^use[A-Z]/.test(n) ? 'hook' : /^[A-Z][A-Z0-9_]+$/.test(n) ? 'constant' : 'helper', import: '@sakaniui/react' };
    const since = importableSince(n, false) || sinceCache[`export:@sakaniui/react:${n}`];
    if (since) { u.since = since; sinceCache[`export:@sakaniui/react:${n}`] = since; }
    return u;
  })
  .sort((a, b) => a.name.localeCompare(b.name));

fs.writeFileSync(sinceCachePath, JSON.stringify(Object.fromEntries(Object.entries(sinceCache).sort()), null, 2) + '\n');

/* ---- completeness: a public component that is exported but not described is a bug here ---- */
const known = new Set([...listed, ...utilities.map((u) => u.name)]);
const undocumented = [...mainExports, ...blockExports].filter((n) => !known.has(n));
if (undocumented.length) {
  console.error(`manifest: exported but not described: ${[...new Set(undocumented)].join(', ')}`);
  console.error("Add its file to the generator's source list, or make it a hook/helper/constant.");
  process.exit(1);
}

/* ---- tokens: every custom property the stylesheet defines, in any theme or surface ---- */
const css = fs.readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = {};
for (const m of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+);/gi)) {
  const group = m[1].split('-')[2];
  const bucket = (tokens[group] ||= {});
  if (!(m[1] in bucket)) bucket[m[1]] = clean(m[2]); // first definition (the light default) wins
}
const tokenCount = Object.values(tokens).reduce((a, g) => a + Object.keys(g).length, 0);

/* The dark values. `tokens` above is the light default; a token the `.dark` class changes has a second value, and an agent
 * that only sees the first one writes dark mode wrong (fg-muted and fg-subtle swap, border-focus, the brand tints ...).
 * Only plain `.dark` rules count: the glass and liquid surfaces are a separate axis and keep their own tokens. A token
 * whose dark declaration is the same as its light one (the ones re-declared only so var() resolves in place) is left out. */
const lightOf = Object.assign({}, ...Object.values(tokens));
const darkTokens = {};
for (const b of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!b[1].split(',').map((x) => x.trim()).includes('.dark')) continue;
  for (const m of b[2].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+);/gi)) {
    const v = clean(m[2]);
    if (m[1] in lightOf && v !== lightOf[m[1]]) darkTokens[m[1]] = v; else delete darkTokens[m[1]];
  }
}

/* ---- icons: every exported icon name, with Tabler's category and search tags ---- */
const count = (d) => fs.readdirSync(path.join(root, 'src/icons', d)).filter((f) => f.endsWith('.ts')).length;
function iconExports(dir) {
  const out = new Map();
  for (const f of fs.readdirSync(path.join(root, 'src/icons', dir))) {
    if (!f.endsWith('.ts')) continue;
    const m = /export const (Icon[A-Za-z0-9]+)\b/.exec(fs.readFileSync(path.join(root, 'src/icons', dir, f), 'utf8'));
    if (m) out.set(f.replace(/\.ts$/, ''), m[1]);
  }
  return out;
}
const outline = iconExports('outline');
const filled = iconExports('filled');
let tabler = {};
try { tabler = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/@tabler/icons/icons.json'), 'utf8')); } catch { /* names only */ }
const iconIndex = {
  name: pkg.name,
  version: pkg.version,
  import: '@sakaniui/react/icons',
  note: 'Pass an icon to a component prop as the component itself: icon={IconTrash}, not icon={<IconTrash />}. Filled variants end in "Filled".',
  icons: [...outline.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([slug, name]) => {
    const meta = tabler[slug] || {};
    const entry = { name };
    if (filled.has(slug)) entry.filled = filled.get(slug);
    if (meta.category) entry.category = meta.category;
    const tags = (meta.tags || []).map(String).filter((t) => t && t !== slug).slice(0, 12);
    if (tags.length) entry.tags = tags;
    return entry;
  }),
};
for (const [slug, name] of filled) if (!outline.has(slug)) iconIndex.icons.push({ name, category: (tabler[slug] || {}).category });
// the icons entry also exports a few non-icon names (iconNames, createIcon, ...): real, so imports of them are valid
const iconsEntryNames = exportedNames('icons.mjs');
iconIndex.other = [...iconsEntryNames].filter((n) => !/^Icon[A-Z0-9]/.test(n)).sort();
fs.writeFileSync(path.join(root, 'dist/icon-index.json'), JSON.stringify(iconIndex) + '\n');

/* ---- emoji: every exported emoji, with its label, character and category (from src/emoji/catalog.ts) ---- */
const pascalCase = (n) => n.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const emojiCatalog = [...fs.readFileSync(path.join(root, 'src/emoji/catalog.ts'), 'utf8').matchAll(/^  (\{"name".*\}),$/gm)].map((m) => JSON.parse(m[1]));
const emojiIndex = {
  name: pkg.name,
  version: pkg.version,
  import: '@sakaniui/react/emoji',
  note: 'Full-colour emoji, one component per emoji: <EmojiRocket />. Emoji with `tones: true` take tone="light" | "medium-light" | "medium" | "medium-dark" | "dark". They are not icon props: render them as elements.',
  emoji: emojiCatalog.map((e) => {
    const o = { name: 'Emoji' + pascalCase(e.name), label: e.label, char: e.char, category: e.category };
    if (e.tones) o.tones = true;
    return o;
  }),
};
emojiIndex.other = [...exportedNames('emoji.mjs')].filter((n) => !/^Emoji[A-Z0-9]/.test(n)).sort();
fs.writeFileSync(path.join(root, 'dist/emoji-index.json'), JSON.stringify(emojiIndex) + '\n');

const manifest = {
  schemaVersion: 6,
  name: pkg.name,
  version: pkg.version,
  description: 'Machine-readable contract of the SakaniUI React library, generated from its TypeScript source.',
  docs: 'https://www.sakaniui.com',
  guide: 'https://www.sakaniui.com/llms-full.txt',
  setup: {
    install: `npm install ${pkg.name}`,
    imports: ["import '@sakaniui/react/tokens.css';", "import '@sakaniui/react/style.css';"],
    peerDependencies: pkg.peerDependencies,
    note: 'Import the tokens and the stylesheet once, at the app entry. Chart components also need recharts.',
  },
  entryPoints: {
    '@sakaniui/react': 'Components, hooks and helpers.',
    '@sakaniui/react/blocks': 'Full sections assembled from components (composition examples).',
    '@sakaniui/react/icons': `Tabler icons: IconName and IconNameFilled, one module each (${count('outline')} outline, ${count('filled')} filled).`,
    '@sakaniui/react/emoji': `Fluent Emoji (full colour): EmojiName, one module each (${emojiCatalog.length} emoji, ${emojiCatalog.filter((e) => e.tones).length} with skin tones).`,
  },
  conventions: {
    version: `This manifest describes ${pkg.name}@${pkg.version}. Each component has \`since\`, the first release that contained it; a prop added later has its own \`since\`, and a value added later is listed in the prop's \`valuesSince\`. If the project has an older version installed, anything newer than that does not exist there.`,
    acceptsNativeProps: 'Components forward native HTML attributes (className, style, aria-*, event handlers) to their root element unless a prop says otherwise; only the props that are specific to SakaniUI are listed here.',
    accessibleName: 'When `contract.requiresAccessibleName` is true, a required prop (aria-label, aria-labelledby or an alt text) is the only thing that names the control or image. Do not omit it.',
    tokens: 'Use only the token names listed under `tokens`. Colour tokens follow the theme (the `.dark` class flips them; get_tokens lists the light and the dark value of each token that changes); do not hard-code colours.',
    icons: 'Icon props take the component itself (IconSettings), not an element (<IconSettings />). Only names in icon-index.json exist; search them (MCP: search_icons) instead of guessing. Emoji are separate (`@sakaniui/react/emoji`, emoji-index.json, MCP: search_emoji) and are rendered as elements, not passed to icon props.',
    examples: 'Each component has `example`: its imports and the element with every required prop filled in, type-checked against this build. Start from it.',
    shapes: 'A prop with a `shape` takes an object (collection "object") or an array of objects (collection "array") with exactly those fields; `required` fields must be present. In a generic shape (`typeParameters: ["T"]`) T is the type of your own data: `key: keyof T & string` means the key must be a field of your row type. `recipes` hold patterns the types alone do not teach.',
    literals: 'Prop `values` keep their real type: a number is a number (columns: 2), a string is a string ("md").',
  },
  // what a component's root element accepts besides its own props (plus aria-*, data-* and on* handlers)
  nativeAttributes: htmlAttributes(root),
  tokens: { count: tokenCount, groups: tokens, dark: darkTokens },
  counts: { components: components.filter((c) => c.kind === 'component').length, blocks: components.filter((c) => c.kind === 'block').length, utilities: utilities.length },
  components,
  utilities,
};

const out = path.join(root, 'dist/manifest.json');
fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n');
const kb = (fs.statSync(out).size / 1024).toFixed(0);
const noSince = components.filter((c) => !c.since).length;
console.log(`manifest: ${manifest.counts.components} components, ${manifest.counts.blocks} blocks, ${utilities.length} utilities, ${tokenCount} tokens, ${kb} kB -> dist/manifest.json${noSince ? ` (${noSince} without a 'since')` : ''}`);
