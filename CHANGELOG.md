# Changelog

All notable changes to `@sakaniui/react` are documented here.

## Unreleased

### Added

- **`Streamgraph`: how a mix changes over time.** Stacked areas that flow around a centre line (Recharts `stackOffset="wiggle"`, smooth curves), for traffic by source or revenue by product. Pass `data` and `series` (bottom to top). `palette="mono"` (default) shades one colour, `--color-chart-2` unless you pass `color`; `palette="categorical"` uses chart-1 to chart-6. Pointing at a stream or its legend chip lifts it and dims the rest; a hairline follows the pointer and the tooltip lists every stream at that date, top first, the hovered one bright. `ticks`, `tickFormatter` and `formatValue` shape the labels; `loading` draws the skeleton.
- **`ImageCompare`: before and after with a draggable split.** Two images stacked, `before` on the left; press anywhere and drag, or grab the pill handle, which grows on hover and lights the chevron you are dragging towards. The handle is a slider (← / → 1%, Shift 10%, Home / End). `position` / `defaultPosition` / `onPositionChange`, optional `beforeLabel` / `afterLabel` captions, `aspectRatio` (default 16 / 10).
- **`RangeSlider`: two thumbs on one track.** `value` is `[low, high]`; `minGap` keeps the thumbs apart, `formatValue` writes the "$120 – $200" readout. Pass `histogram` (a count per bucket) and a bar chart sits on the track, the bars inside the range in the accent colour, as in a "Nightly rate" filter. Pressing the track moves the nearer thumb; each thumb is a slider for the keyboard. Same 18px thumbs as `Slider`.
- **`RadioCardGroup` and `RadioCard`: a radio choice in cards.** Each card has an `icon`, `title`, `description` and `meta` (a price), with the radio top right; the chosen card gets the accent border and a faint tint, and the dot lands with the same spring as `Radio`. `columns` (default 2, one column under 480px), `disabled` per card or for the group.
- **`RangeBrush`: choose a stretch of a timeline.** A window over a small area chart: drag a handle to resize it, the middle to slide it. Inside, the line is drawn in the accent colour; outside it fades. The first and last dates sit above it, `axisLabels` under it. `value` is `[startIndex, endIndex]` into `data`; `minSpan` sets the shortest window; the handles and the window take arrow keys.

## 0.26.0

### Added

- **`SplitButton`: a primary action with a menu beside it.** One pill, two segments: the main action (an optional `leftIcon` and a label, any button props such as `onClick`) and a chevron that opens a menu of related actions, for "Publish" with "Schedule…", "Save" with "Save as…". Pass `menu` as `MenuItem` children (and `MenuDivider`); choosing an item closes the menu. `variant` is `primary`, `secondary`, `outline` or `destructive`, and `size` is `sm`, `md` or `lg`, the same 32 / 36 / 44px heights as `Button`. Hover fills the segment under the pointer, the chevron segment stays filled and flips while the menu is open, and `disabled` dims the whole pill. The menu lines up with the right edge (`menuPlacement="bottom-start"` for the left), opens with the same 180ms entrance as `Popover`, and closes on Escape, an outside click, Tab or choosing an item. From the keyboard, ↓ on the chevron opens it on the first item, ↑ / ↓ move between items and Enter chooses. `menuLabel` names the chevron for screen readers (default "More options"); `open`, `defaultOpen` and `onOpenChange` control it. Matches the new Figma "Split Button" set on the Button page (Variant × Size × State).

## 0.25.2

### Fixed

- **The dragged row's shadow stays light in a light preview on a dark page.** The floating row you drag in `Table`, `DataTableBlock` and `DataGridBlock` took the dark-mode shadow whenever `<html>` was `.dark`, even inside a light-themed container (a `.force-light` preview), where it looked heavy. It now follows the row's own theme. Nothing to change in your code.

## 0.25.1

### Changed

- **The row or column you are dragging fades to 40%** in `Table` (and so `DataTableBlock`) and `DataGridBlock`. 0.25.0 faded it to 28%, which left the text too faint to read while you carry it. The drop beam is unchanged. Nothing to change in your code.
- **A cleaner row follows your cursor when you drag a row or column.** `Table` (and `DataTableBlock`) and `DataGridBlock` used the browser's own drag picture, which the operating system wraps in a heavy grey shadow that CSS can't reach. They now hide that picture and draw the row themselves, in the page: a copy of the row (or the column header) on the surface colour with a thin border, rounded corners and a quiet two-layer shadow that fades in as you pick it up, held where you grabbed it and following the cursor. It has a darker shadow in dark mode, shows only the part you can see on a grid wider than the screen, and doesn't animate under reduced motion. Nothing to change in your code.

## 0.25.0

### Added

- **`DataGridBlock`: a spreadsheet-style table for models and scenarios.** A title bar, a search row with a scenario picker, a header row, colour-coded groups (a dot and a label), and rows that show a formula beside one value per period, with a small `#`, `%` or `$` icon before each label. The label and formula columns stay put while the period columns scroll sideways, and with a `maxHeight` the header stays put while the rows scroll. Typing in the search row filters the rows; a group with no matching row disappears and a search with no match shows the empty state. Pass `groups` (`{ label, tone?, rows: { label, type?, formula, values[] }[] }`) and `periods`; values are strings, so format them first. `tone` (`green`, `orange`, `purple`, `blue`, `teal`, `gold`) colours a group's dot and values and defaults to green, orange, purple, blue in turn. `state` shows `loading` or `empty`. Matches the new Figma "Data Grid" page (Default, Loading, Empty, and dark).
- **`DataGridBlock` cells beyond numbers.** Pass `columns` (`{ key, header, width?, align? }`) and give each row `cells` keyed by column to fill the grid with anything: a `Badge`, an `Avatar`, a `Button`, or the new `DataGridSparkline` (a small line for a trend cell). Rows take an optional `description` under the label, and `formula` and `values` accept any node too. `selectable` adds a checkbox column with select-all that goes indeterminate when only some rows are on (`defaultSelected`, `onSelectionChange`). `periodStepper` adds a − / + control to the search row that shows fewer or more period columns (`defaultVisiblePeriods`). Rows use the same gliding hover highlight as `Table` and the menus (one wash that slides from row to row, drawn over the sticky columns too), and with `selectable` a click anywhere on a row toggles its checkbox (buttons, links and inputs inside a cell keep their own click, and dragging to select text does not toggle). Matches the Figma "Data Grid Cell" set (Header, Text, Text + description, Number, Checkbox, Badge, Tag, Avatar, Avatar + description, Chart, Button, Skeleton) and the "Q3 launch plan" example.
- **The drop beam on every table that reorders.** The beam that shows where a dragged row will land (see `DataGridBlock` drag and drop below) is now one shared piece, `DropBeam`, so `Table` (and `DataTableBlock`, which uses it) and `DataGridBlock` all feel the same. In `Table` it replaces the accent-coloured line along the top of the row you are over: a light-grey 1px beam that grows from its middle, with a flash and two sparks, glides from gap to gap and fades out before the table's border. It sits under the row when you drag down and above it when you drag up, the same place the row lands. The row you are holding now fades to 28% (it was 50%) so the beam stays the thing you see. Nothing to change in your code.
- **`DataGridBlock` drag and drop.** `reorderable` adds a drag handle to every row (it shows on hover and on focus): drag a row to move it inside its group or into another group, with a beam of light showing where it will land: a light-grey 1px core with a faint halo, brightest in the middle and feathered to nothing at both ends, inside the part of the grid you can see so it fades out before the border. When a drag first finds a gap the beam grows from its middle to both ends, like an old TV switching on, while two sparks ride out to the ends and a flash blooms in the middle; held there, it breathes softly; moving to another gap glides it across and runs the flash and sparks again. Under reduced motion it simply appears and the row you are holding faded right down so the beam stays the thing you see. Dropping on a group's header puts the row at the top of that group, so an emptied group can be filled again; `reorderAcrossGroups={false}` keeps rows in their own group. `onReorder(groups)` gets the new order, and the block keeps it too (a new `groups` array starts again). The handle is also the keyboard path: Tab to it and press ↑ / ↓ to move the row one place (into the next group at the edge), and focus stays on it. A search turns reordering off, because the visible rows are not the whole list. `reorderableColumns` does the same for the value columns, periods or `columns`: a handle in each header, drag it sideways to the same beam, standing upright or press ← / →; the label and formula columns stay put, and `onColumnsReorder(keys)` gets the order (the values follow their headers, and the period stepper shows the first N in the new order). Every move is announced to screen readers. Matches the Figma Data Grid Cell "Drag handle" and "Header drag" cells, the "Drag handle" switch on the header and row, and the two reorder examples.

## 0.24.1

### Fixed

- **The auth blocks now match the Figma Authentication screens.** Measured card by card against the Figma pages (Login, Sign up, Forgot / Reset password, Email verification, 2FA) and rendered at the same 400px:
  - **The primary button is Figma's `lg`** (44px, 16px label), not the 36px `md`: Log in, Create account, Send reset link, Update password, Verify email, Verify, and the buttons on the sent, expired and success views. "Back to log in" on an expired reset link is a ghost button, as drawn, not a link.
  - **Spacing follows Figma's groups.** Header, form and actions sit 20px apart (the fields inside a form, and the button with the divider and footer inside the actions, 16px); Email verification and 2FA keep 16px throughout. Cards are a fixed 400px that give way to a narrower parent (they used to collapse to the width of their content inside a shrink-to-fit wrapper, so the docs showed them at 342 to 394px).
  - **Links are 16/24 and `brand/fg`**, including the "Sign up" / "Log in" / "Resend" links beside 14px text.
  - **The submit button is no longer greyed out until the form is complete.** Figma's Default state shows the enabled black button. Pressing it on an incomplete form takes you to the first empty field (Email verification and 2FA already showed "Please enter the full 6-digit code").
  - The OTP boxes are 42px tall (Figma's 40px field plus its 1px stroke), the sent / expired / success icon tile has its 1px stroke, and the skeleton rows of Email verification and 2FA are 24px apart.
- **`Checkbox`: the label is `fg/default` and the box radius is `radius/xs` (4px)**, as in Figma (the label was muted and the box 6px). **`Link` is `brand/fg`** (the darker orange that holds contrast on white), as in Figma, not `brand/default`. Both show everywhere the components are used.

## 0.24.0

### Added

- **Two new background steps between `bg-subtle` and `bg-muted`: `--color-bg-soft` and `--color-bg-mild`.** `subtle` is faint on a white or canvas page and `muted` is heavy enough to look grey, so a selected row (a sidebar item, a menu entry, a list row) had no clean fill of its own. `soft` is the quiet one (`#F0EFEC` light, `#282727` dark) and `mild` the firmer one (`#ECEAE7` light, `#312F2F` dark), spaced evenly between the two in OKLab so the warm tint holds and they read as the same ramp. They sit on four new core primitives (`--color-neutral-125`, `-175`, `-725`, `-775`) and switch with `.dark` like every other background token. Nothing existing changes: no component uses them yet.

## 0.23.0

### Added

- **`ShareBlock`: a Share panel for a document, note or board.** The access row switches between "Anyone with the link" and "Invited people only"; only the second shows the invite field and the people who have access. The invite field turns e-mail addresses into people as you type: a comma, Enter or paste commits one (an address in your `directory` becomes a name and a photo, any other stays an address with an initial), a bad address is refused in words ("Enter a valid email address, like name@company.com"), Backspace takes the last one back. **Invite** goes to `onInvite` (return a promise to hold "Sending" until it settles; a rejection keeps the people in the field), confirms with a banner, then lists them under "People with access" with a Remove button; the avatars in the header follow. **Copy link** copies the link and says "Copied" for a moment. Every part opens and closes by height. Pass `link` and `owner`; leave access and people to the block (`defaultAccess`, `defaultPeople`) or control them (`access` / `onAccessChange`, `people` / `onPeopleChange`). A fixed 420px card, for where a dialog or popover would go.

## 0.22.0

### Added

- **Move a Kanban card to any stage with a click, not just a drag.** Hover or focus a card in `KanbanBoardBlock` and a small "Move to" button (⇄) sits at the top right of the card, beside the priority flag: always there and quiet, so nothing shifts on hover, the avatars stay put, and it works the same on touch. It opens a short list of the stages, each with its colour: the card's own stage has a check, and the next stage is highlighted to start with, so a click (or Enter) moves the card on and any other stage is one click away. ↑ ↓ or a number key pick, Esc closes. Pick a stage and the card slides across into that column at its own height, settles, then glides up to the top while the cards around it make room: layout animation on a soft-start, soft-end path, so it never jumps, and further columns take a little longer. The new column's colour rings the card as it lands and both counts tick. Alt + → / Alt + ← on a focused card move it one stage without the menu, and focus stays on the card. Each move is announced to screen readers; under `prefers-reduced-motion` the card moves without the slide. A column emptied by a move shows its drop zone.
- **Select several Kanban cards and move them together.** The checkbox on each card now selects it (Cmd / Ctrl / Shift-click a card does too, and once some are picked a plain click adds or removes one); selected cards take the accent border and a dark bar rises at the bottom of the board: "3 selected", **Move to** and ×. Esc clears.
  - **Move to** (in the bar, or the ⇄ on any selected card) sends the whole selection to a stage in a wave: each card lifts, arcs across to the new column and settles at the top, a beat after the one before, then rings in the new column's colour.
  - **Dragging** a selected card carries the selection: the other cards fly in from wherever they are and gather under it as a fanned deck with a count, while the columns they left close up; the drop slot is as tall as the cards will be. Drop it and the deck deals out into the column card by card, the grabbed one first.
  - Every move is announced ("3 cards moved to Done"), reported through `onTaskMove` card by card, and instant under `prefers-reduced-motion`.
- **`BoardCard` takes `stages`, `stage`, `onMoveTo` and `moveDisabled`, `moveSubject`** (and the `BoardCardStage` type: `{ id, label, color? }`). They add the "Move to" button (top right of the card) and its menu (Figma: Board Card State=Move, the Stage Menu Trigger set and the Stage Menu). The menu portals to `<body>`, so a scrolling board cannot clip it, and keeps the theme of the card it opened from. The card only reports the choice: you move it.
- **`KanbanBoardBlock` has `onTaskMove({ id, title, from, to })`**, called for every move by drag or by menu, so you can save it.

## 0.21.0

### Changed

- **The calendar views are redrawn: calmer, tighter, one card each.** `MonthCalendar`, `WeekCalendar` and `DayPanel` are now a real card (surface, a 1px `border-default` edge, `radius-xl`) with their header inside it, padded, instead of a header floating above a bordered frame. Nothing to change in your code: the props are the same. What you will see:
  - **Month:** quieter grid lines, days outside the month on the canvas colour instead of a grey fill, today as a warm tint with a dark date pill, and a selected day shown by a thin ring instead of a blue wash. Chips and bars are 20px; a day's chips drop below an all-day bar only on the days that bar covers (they used to drop for the whole week).
  - **Week:** 52px hours (was 48), a lighter all-day strip, the today column on the canvas colour, timed events as a tint with a 3px edge in their colour, compact times ("10 to 11:30 AM"), and the current-time line in the brand colour.
  - **Day panel:** free time is a quiet dashed line with its length ("30m free") instead of a dashed box per gap; with `onBlockFocus` the line offers "Block focus time" when you hover or focus it. The "New event" button is a ghost `Button`.
  - **Header buttons** are the library's own `Button` (outline) and `IconButton` (ghost), so they follow your button theming.
  - **Blocks:** `WeekCalendarBlock` and `MonthCalendarBlock` use a 24px padding, a `border-default` edge and a tighter inner card; the event card and the "N more" list use the same spacing and radii.
- `CalendarEvent` blocks show the time as a range with the period said once ("2 to 3 PM"). The `WeekCalendar` `hourHeight` default is 52.

## 0.20.0

### Added

- **Calendar views: `MonthCalendar`, `WeekCalendar`, `DayPanel` and `CalendarEvent`.** `Calendar` is a date picker; these show events. `MonthCalendar` is a month grid with chips, bars that run across days (all-day and multi-day events), "N more" and a lit day. `WeekCalendar` is a time grid (7 days or a 5-day work week): events as tall as they are long, overlapping ones side by side, an all-day lane, and a line for now. Both take plain `events` (`{ id, title, start, end, allDay?, color?, location?, meta? }`), report changes through callbacks (`onEventClick`, `onEventMove`, `onSlotClick`, `onMoreClick`) and own no data. Drag an event to another day (month) or day and time (week, snapping to `snapMinutes`, default 15); Alt + arrows moves a focused event, so it works without a mouse. `DayPanel` is one day beside either view: how many events, hours booked and free, a strip of the working day, all-day events, the schedule in order, and each free gap of 30 minutes or more as a "Block focus time" button. Event colours come from the chart tokens. Two blocks show them on their own, **Week Calendar** and **Month Calendar** (Blocks / Application / Calendar): a header with the month, a line about what is in view, previous / Today / next and New event (and a Week / Work week switch on the week), the grid in a rounded frame below it, and a card that opens on an event with when, where, which calendar, Delete and Done. On the month, "N more" opens that day's events as a short list. Nothing existing changes.

## 0.19.1

### Fixed

- **`RegionMap`'s hover card stays under the pointer inside a scaled container.** The card was placed from the pointer's screen position, so in a preview shrunk with `transform: scale()` (an expanded docs preview, a scale-to-fit frame) it landed off by the scale factor. It now divides by the scale. Nothing changes when the map is not scaled.

## 0.19.0

### Added

- **`RegionMap`, `RegionMapLegend` and `RegionMapBlock`.** A choropleth for "how does this vary by place": regions shaded by a value, a hover card with the rank, and click-to-zoom into one region (the view eases to it; Escape or a second click goes back out; reduced motion jumps). Plain SVG, no map library, no new dependency. The shapes are data (`regions` + `viewBox`), so it is not tied to one country: outlines ship per country, each importable on its own so an app only carries the ones it uses: `@sakaniui/react/regions/us` (the 50 states and DC), `/uk` (the 12 statistical regions), `/es` (the 17 autonomous communities and Ceuta and Melilla, with the Canary Islands as an inset), `/de` (the 16 Länder), `/ca` (13 provinces and territories) and `/au` (6 states and 2 territories), 6 to 45 KB each, from Natural Earth and US Census boundaries (public domain), and any SVG paths work. `scale` takes `breaks` (4 breaks make 5 bins) and `diverging` for growth-style data (orange below zero, blue above). Keyboard: one tab stop, arrows move between regions, Enter or Space selects. `RegionMapBlock` is the full "Revenue by state" card (Blocks / Application / Region Map): a metric switch, a find-a-state search, the headline figure, the map and legend, and a ranked list (highest or lowest, or all) that becomes, once a region is zoomed, its first two metrics as compact cards (name and rank on top, the figure, then a green, red or grey pill: "+16.6 pts", "39% below", "On average"), the rest of the metrics as one line of help text under them ("Penetration 10.3%, 25th of 51, in line with the average") and the regions next to it in the ranking. The map, legend and list are linked: pointing at a region outlines it everywhere and marks its band on the legend; pointing at a legend band (or clicking it to hold it) fades every region outside it. `RegionMap` gains `onHoverChange`, `hovered` and `dimExcept`; `RegionMapLegend` gains `activeBin`, `lockedBin`, `markBin`, `onBinHover`, `onBinClick` and `noData`. The list plays a load animation: each bar grows from the left while its figure counts up from zero, row by row (on first load, when the metric changes, and when you come back from a zoom). `animate={false}` turns it off, and reduced motion skips it. The map colours are seven new tokens, `--color-map-bin-0` to `--color-map-bin-4` (the chart blue stepping from 25% to 100% over `--color-bg-muted`) and `--color-map-neg-0`, `--color-map-neg-1` (the chart orange, for values below zero), declared in light and dark and mirrored in Figma as Semantic `map/*`. Nothing existing changes.

### Fixed

- **`Combobox` shows a pointer cursor, not a text cursor.** The field is a button that opens a list, but a stray `cursor: text` made it look like a box you could type into. It now shows the pointer, and the value is no longer selectable text. No prop or layout changes.

## 0.18.3

### Fixed

- **`get_tokens` (MCP) shows the dark value.** The manifest kept only the first (light) definition of each token, so an agent asking for `--color-fg-muted` saw `neutral-500` and had no way to know that dark mode swaps it with `--color-fg-subtle`. The manifest now carries the `.dark` overrides (`tokens.dark`), and `get_tokens` lists `{ light, dark }` for every token that differs in dark, each resolved to its colour (for example `var(--color-neutral-500) (#78716A)`). 56 tokens show both values; the rest are one string as before. The existing `tokens.groups` of the manifest is unchanged, and the build verifies that every dark token is a listed token. AGENTS.md says not to assume a token keeps its light value in dark.

## 0.18.2

### Fixed

- **Map Globe follows a theme class on any ancestor.** The globe read its colours again only when the class on `<html>` changed, so inside a wrapper that flips `dark` (a docs preview, a themed card, a `<div className="dark">`) it kept its light-mode colours: near-black dots on a dark surface, which read as an empty map. It now watches every ancestor's class too. `useThemeTick` takes an optional ref for the same reason (the charts still watch `<html>` only).
- **Live Map: no hydration warning on the clock.** The clock's seconds differ between the server's render and the browser's first render, which React reported as a hydration error and answered by rebuilding the block. The clock text is now allowed to differ.

## 0.18.1

### Fixed

- **Table: a selected row stays selected when you drag it.** The selection is a list of row positions, and a reorder left it where it was, so the tick stayed on the old slot and the row you moved lost it. A drag now moves the selection with the rows, in both the uncontrolled and the controlled (`selectedRows`) table; `onSelectionChange` fires with the new positions just before `onReorder`. Nothing to change in your code.

## 0.18.0

### Map Globe: markers that carry data, a globe that follows

All additions are optional; a globe that uses none of them draws and behaves as before.

- **`MapGlobeMarker.size`** (`"sm"` | `"md"` | `"lg"`, default `"sm"`): the dot, its ring and its halo scale 1x, 1.6x and 2.3x, so a marker can show a value (Figma Map Globe Marker, Size).
- **`MapGlobeMarker.rank`**: a numbered chip beside the marker that matches the rank in a list next to the globe (Rank=Number).
- **`MapGlobeMarker.status="watch"`**: a dashed amber ring (`--color-warning-solid`), so a warning is never carried by colour alone (Status=Watch).
- **`center` is reactive.** When it changes after mount the globe turns to face the new place, the short way round, over about 0.9s, then pauses its spin for a moment; dragging cancels it. Under reduced motion it jumps.
- **`zoom`** (default `1`, `0.7` to `2.2`): scales the sphere, easing between values.
- **`renderMarkerCard(index, marker)`**: your own card, kept on the hovered marker (or the selected one) as the globe turns, above it or below when there is no room, and hidden while the marker is on the far side. It never takes the pointer. Replaces the small text label.
- **Arrow keys** move between the markers' keyboard buttons.
- New type export `MapGlobeMarkerSize`.
- **`cardPlacement`** (`"above"` | `"side"`, default `"above"`): `renderMarkerCard` can sit beside the marker, on the side with room, instead of above it.
- **`MapControlButton` takes `pressed`** (a toggle that is on: a bg/muted fill and `aria-pressed`) and `title`. Figma's Map Control Button set has a matching `Pressed` state.
- **`markerScale`**: how big the markers are drawn (dots, rings, halos and rank chips together). It follows the globe's size by default; pass `1` to keep the design size on a small globe, so the rank numbers stay readable on a phone.
- A marker pinned with `hovered` now shows its `renderMarkerCard` too. Markers stay solid until the very edge of the disc instead of fading a little early, and the rank chip is Geist Regular 10px as in Figma.

### New component: `Flag`

A country flag from the Figma "Flags" set: `<Flag country="JP" />`, by ISO 3166-1 alpha-2 code, a 16 x 16 box (Figma uses 16 beside text and 32 beside a heading; pass `size`). Decorative unless you pass `label`: put the country's name in text beside it. The flags the library uses are imported (GB, SG, JP, IN, AU); a country whose artwork is not imported yet draws a neutral placeholder of the same shape, so a row of flags never shifts. Each further flag is added by dropping its exported SVG markup into `src/components/Flag/flags.ts`.

### New block: Live Map (`LiveMapBlock`)

A live payments map from the Figma "Live Map" set (Device x State). A dotted globe whose dots are sized by the metric and ranked, a ranked list of cities that turns into a city's detail when you pick one, region filters, a Revenue / Payments / Approval rate switch, a hover card (with the city's `Flag`), a legend, zoom buttons, and a playback row (Replay today, Pause, the volume by hour, a UTC clock). A rotate button in the map controls stops and restarts the globe's slow spin. Under 720px of its own width it is the phone layout, with the list as a bottom sheet. States: `default`, `loading` (skeletons), `empty` (no payments yet today). It is a composition example: the data is plain props (`cities`, `regions`, `hourly`, `totals`, `insight`) with the Figma block's figures as the default, and it is built from Map Globe, Flag, Segmented control, Filter chip, Tabs, Badge, Button, Icon button and Location dot. Each city's `country` is its two-letter code, which shows as its flag in the list, the hover card, the city detail and the phone rows.

```tsx
import { LiveMapBlock } from '@sakaniui/react/blocks';
<LiveMapBlock cities={cities} onViewCity={(city) => router.push(`/payments?city=${city.id}`)} />
```

### Fixed

- **`Button` is the same height with an icon as without one.** A 16px (or 18px) icon was taller than the label's 14px line, so every `sm` button with an icon was 34px tall (Figma: 32) and `md` 38px (Figma: 36). The icon now overflows its box evenly and the button keeps its size.
- **`FilterChip` is 26px tall**, as in Figma (4px + an 18px line + 4px, with the 1px stroke inside). It was 28px, and 2 to 4px wider.
- **The active `SidebarItem` has no hover state.** It is where you are, not something to point at, so the pointer no longer changes it. The "Active - Indicator" item keeps shadow/xs under the pointer (it used to strengthen to shadow/sm), the "Active - Default" item keeps its bg/subtle tint (it used to lighten toward bg/canvas, expanded only), and the Sidebar's gliding hover highlight skips the active item (`data-hover-item="off"`, also on the active `SidebarSubItem`). Every other item still reacts as before. The Figma Sidebar Item set no longer has the three "Active Hover" variants either. Nothing to change in your code; blocks that use `SidebarItem` (the CRM dashboard, the chat and AI chat blocks) follow automatically.

## 0.17.3

- **Marketing and commerce blocks keep their Figma padding at every width above a phone.** In 0.16.0 their side padding followed the *viewport* (`clamp(16px, 4vw, 48px)`), so a block shown at its full Figma width in a window under about 1200px had less padding than the design (40px at 1000px). The padding is now Figma's (48px; 64px above and below the centred hero) at any width, and tightens to 16px only on a phone-sized viewport (640px and under). Applies to `HeroBlock`, `FeatureGridBlock`, `LogoCloudBlock`, `CtaBannerBlock`, `PricingTableBlock`, `TestimonialBlock`, `FaqBlock`, `BlogListingBlock`, `CareersBlock`, `TeamSectionBlock`, `ProductDetailBlock`, `ProductGridBlock`, `CheckoutFlowBlock` and `DataTableBlock`.
- **`Button` size `sm` is 32px tall**, as in Figma (14px text and a 6px icon gap). It was 27px with 13px text. Every small button grows 5px.
- **`Button` size `md`'s icon gap is 8px**, as in Figma (it was 6px).

## 0.17.2

Marketing blocks now match Figma to the pixel. Each of these was measured against its Figma frame (padding, gaps, sizes, type) and corrected:

- **`Button` size `lg` is 44px tall**, as in Figma (a 10px pad, a 24px line, 10px). It was 42px. Every large button grows 2px.
- **`Badge` is 20px tall** (12/16 text with 2px above and below). It was 16px.
- **`HeroBlock`:** the image no longer overflows its frame by 2px (the 1px border sat outside the 100% width: it is 1184 x 560 now, and 560 x 400 in the split layout), the page is 1280 x 976 as in Figma, and the second button is the Outline variant, not Secondary.
- **`CtaBannerBlock` and `InlineCtaBlock`:** the stroke sits inside the frame, as Figma strokes do, so the banner is 264px and the inline CTA 76px (it was 78); the inline CTA's icon is 40 x 40 (it was 42 x 42).
- **`LogoCloudBlock`:** the label has no letter-spacing (153px wide in Figma).
- Checked and already matching: `FeatureGridBlock` (every column count) and `SectionFooterBlock`.

## 0.17.1

- **Fixed: the marketing and e-commerce blocks collapsed inside a shrink-to-fit parent.** In 0.16.0 the blocks that follow their
  container (`HeroBlock`, `FeatureGridBlock`, `LogoCloudBlock`, `CtaBannerBlock`, `PricingTableBlock`, `TestimonialBlock`,
  `FaqBlock`, `BlogListingBlock`, `CareersBlock`, `TeamSectionBlock`, `ProductDetailBlock`, `ProductGridBlock`,
  `CheckoutFlowBlock`) had their width changed from the Figma frame width to `100%` up to it. That is right in a page, but where the
  parent sizes itself to its content (a docs preview that scales a block to fit, a flex child, a centred story) a percentage
  width with container sizing resolves to nothing: the hero became a one-word-wide column and the section previews were
  mis-aligned and unlike Figma. The root is the Figma width again (`width: <frame width>`), capped by its container
  (`max-width: 100%`), so it keeps its design size where it can and still narrows on a phone.

## 0.17.0

### Charts: loading states, and a richer look you opt into

- **Every chart takes `loading`.** It draws the chart's own silhouette instead (a radar web, a funnel band, bars, a line,
  a ring, a heatmap grid) in the surface's subtle fill, breathing in a soft stagger, with a light gliding through the
  funnel and sweeping round the radar and the rings. It keeps the chart's height, so nothing below moves when the data
  arrives, and it is announced as a busy status.
- **`appearance="rich"` on every chart** (the default stays the Figma look, unchanged):
  - Entrances, once, when the chart appears or its loading ends: bars grow out of their baseline in a stagger, lines and
    areas draw in, the radar grows out of the centre (and morphs when the data changes), pies, donuts and radials turn
    into place, heatmap cells arrive as a wave, the funnel wipes in. Hovering never replays them. Off for
    `prefers-reduced-motion`.
  - Hover: the hovered bar, slice or cell lifts with a soft shadow (the other bars no longer dim or flicker as the pointer crosses between bars); line and area points get a halo; the cursor line is
    dashed; bars get a faint column behind them. Lines, area edges and radar shapes glow faintly in their own colour.
  - A frosted tooltip card with a hairline edge.
  - `RadarChart`: hover a spoke for a crosshair, a dot on each series and a card with the values and the gap between two
    series ("Berlin 46 −20"); `interactive={false}` turns it off.
  - `FunnelChart`: a header with each stage's value and share of the start, a drop-off chip at every step, and `flow`:
    dots streaming through the band, thinning where the funnel does (the share that carries on past a step is the
    data's), running only while on screen. `formatValue` sets how values are written (compact by default).
- `ChartAppearance` is exported. `AreaChart`'s gradients are per chart, so two area charts on one page no longer share
  (and repaint) each other's fills.

## 0.16.0

- **`WorkingIndicator` (and `ChainOfThought`'s working line) shows the `ChatOrb` instead of the sparkle.** While the agent works, the
  orb's eyes read each new line of thought: they turn to the newest step, sweep along its text left to right, and rest, then do the
  same for the next one. `WorkingIndicator` takes `lookAt` (an element) to do this on its own; `ChainOfThought` sets it for you.
- **`ChatOrb` takes `lookAt`**: an element for the eyes to read instead of following the pointer (pass `null` to go back to it). The
  orb also has a hairline edge in the text colour now, so a white ball keeps an edge on a light surface.

### Phones, touch and slow connections

A pass over every component and block at 320, 390, 768 and 1280px, with touch emulated and on a throttled 3G connection.
Desktop layouts are unchanged.

- **Hover no longer sticks after a tap.** On a touch screen a tap left the hover look behind (a grey button, a lifted card) until you
  tapped somewhere else. Hover styles now apply only where the device can hover (`@media (hover: hover)`), across 59 stylesheets;
  `:active` still gives press feedback. The flowing hover highlight (`HoverGroup`, menus, lists, Command Menu) ignores touch too.
  Hover rules that reveal something hidden (a tooltip, a table's drag handle) are unchanged, so a tap still reveals them.
- **No zoom when you tap into a field on iPhone.** iOS Safari zooms the page into any field under 16px and doesn't zoom back. On a
  touch screen the text in `Input`, `Textarea`, `SidebarSearch`, `ChatComposer`, `CodeSnippet` (editable), `QuantitySelector`,
  `Calendar`'s month and year, and the auth blocks' fields and code boxes is 16px. Mouse layouts keep their 13-14px.
- **Bigger touch targets, same drawing.** Small controls get an invisible 32px hit area on a touch screen: the `TopBar` icons, password
  and balance toggles, `FilterChip` and `Tags` remove, `SidebarPromo` dismiss, `AttachmentChip` remove, and `Map`'s popup close and dot
  markers.
- **A tap anywhere on a field focuses it.** `Input`'s frame (and the auth blocks' password frames) is taller than the text line inside; a
  tap on its padding or icon used to do nothing.
- **Blocks fit a phone.** Blocks that held their Figma width (1040-1784px) now fill their container up to it and reflow below it: the
  marketing blocks (Hero, Pricing, Team, Testimonial, Logo Cloud, Feature Grid, Blog Listing, Careers, CTA Banner, FAQ), Product Detail,
  Product Grid, Checkout Flow, Shopping Cart, Order Confirmation, the Billing cards, Data Table (toolbar) and Section Footer. They follow
  their own width (container queries), so they also adapt in a side panel or a docs preview.
- **AI Chat and AI Welcome on a phone:** below 720px the sidebar becomes a drawer opened from a menu button; the composer options no
  longer wrap and the recent-work cards scroll sideways.
- **Components at 320px:** `Toast`, `Stepper`, `Pagination`, `SegmentedControl`, `HeatmapChart`, `CheckoutSteps`, `ProductGallery`
  thumbnails, `MobileNavigationMenu`, `FirstPageHeading`, `SubFeature`, `Checkbox` labels (they wrap now) and `Skeleton` no longer
  overflow a small phone.
- **Liquid glass:**
  - `LiquidBackdrop` takes `placeholder`, painted under the photo until it loads. The default is a muted mid-tone, so light labels stay
    readable while a photo crawls in over 3G instead of vanishing on a blank page. `LiquidDashboardBlock` passes it on as
    `backgroundPlaceholder` (its story uses a 1 KB blurred copy of the photo).
  - `LiquidDashboardBlock` no longer jumps on load: its sidebar collapsed to the rail with its width transition on first paint. Its top bar
    keeps the title clear of the icons beside the rail on a phone.
  - The Liquid Glass showcase and playground stories fit phones and tablets.
- **Icons and emoji ship one module each.** `@sakaniui/react/icons` and `@sakaniui/react/emoji` were each one large module (1.9 MB and
  8.9 MB). Rollup and esbuild kept only what an app imported, but Next.js didn't, and shipped both whole, about 1.4 MB gzipped per page,
  seven seconds on 3G. Same import paths; CommonJS unchanged.

## 0.15.0

- **New: the AI conversation parts**, built from the new *AI Components* and *AI Blocks* pages in Figma. Presentational, with no AI SDK:
  you pass text and state, and they draw it.
  - **`AiMessage`**: one turn. `role="assistant"` is full-width text beside an ember-ringed avatar, with copy, regenerate and feedback
    actions once done (`streaming` hides them and ends the text with a slate caret); `role="user"` is a right-aligned bubble.
  - **`ChatOrb`**: the AI's face, now the assistant avatar in `AiMessage` in place of the ember-ringed sparkles. A soft white sphere with
    two black eyes that turn toward the pointer anywhere on the page (easing, never snapping) and blink every 3 to 6 seconds. `glance`
    (AiMessage sets it when the first text arrives) turns the eyes toward the response for 1.4s before they look straight; the eyes squint
    while the pointer is over the orb (`squintOnHover`). `thinking`
    makes the eyes sweep side to side, looking a little up, instead of following the pointer (AiMessage sets it while it streams with no text
    yet). `size`, `look`, `blink`, `label`; decorative by default; still under reduced motion.
  - **`ReasoningTrace`**: the thinking panel. `status="streaming"` turns a ray spinner, shimmers "Thinking" and counts whole seconds;
    the reasoning streams in quietly (13/20, muted), each new word fading up out of a soft blur, inside a five-line window that glides
    up as text arrives with the oldest line fading out at the top. Pass whole paragraphs or a paragraph growing word by word; only new
    words animate. `status="done"` reads "Thought for 6s", shows a one-line `summary` when closed and folds open to the full reasoning.
  - **`ToolCall`**: the row an agent leaves when it calls a tool: a running ray spinner, a check or a cross, the call in code, its duration,
    and Input and Output panels when open.
  - **`ThinkingLoader`**: the status pill of an AI that is working: a ray spinner and a shimmering label ("Thinking", "Searching the web",
    "Writing response"). Change `label` and the text crossfades while the pill grows or shrinks to fit.
  - **`SuggestionChip`**: a suggested prompt, `variant="starter"` (a card with a hint, for the empty screen) or `"follow-up"` (a pill under a reply).
  - **`PromptComposer`**: the prompt box. It grows with the text up to `maxRows`, Enter sends, send becomes Stop while
    `status="streaming"`, the ember light of `Textarea variant="ai"` sweeps the border while idle (`glow`) and a soft 20% ember border draws in on focus. The model picker is not inside it: put it in `actions` or in a row under the box.
  - **`AttachmentChip`**: a file, an image, an upload in progress (an ember ring and progress line) or an error.
- **New blocks: `AiChatBlock` and `AiWelcomeBlock`**, composition examples built from the Sidebar parts plus the components above. The chat
  block is live: send a message and it plays a reply (thinking, a tool call, then text arriving) so the streaming states show.
- **New tokens: `--ai-ember-0` to `--ai-ember-6` and `--ai-ember-gradient`**: the gradient of everything AI, the ember of `Textarea variant="ai"`
  (indigo, violet, magenta, red, orange, amber, pale gold). Used by the attachment progress, the thinking spinner and the welcome cards.

## 0.14.2

- **New: `reducedTransparency="ignore"` on `LiquidGlass`.** By default liquid glass turns into a plain opaque surface under
  `prefers-reduced-transparency` (macOS "Reduce transparency", Windows "Transparency effects" off, which Windows also does on its own in
  battery saver), and that is still the default, so a surface that holds your content stays readable. Pass `"ignore"` on a purely decorative
  showcase, such as a demo of the glass over a photo, that means nothing as a plain surface: it keeps the tint, the blur, the refraction and
  the rim light. Do not use it on anything that carries the user's content.

## 0.14.1

- **Fixed: a bare `LiquidGlass` lens became a solid disc under `prefers-reduced-transparency`.** With "Reduce transparency" on
  (macOS Accessibility, Windows "Transparency effects" off), glass surfaces turn into plain opaque surfaces so text stays readable. A
  `LiquidGlass` with no children and `tint="none"` has no text to protect, a pure refraction lens, and it was turning into a solid white
  or black blob over the page. It now stays see-through and gets a thin `--color-border-strong` outline. Glass that holds content is
  unchanged: it still goes opaque.

## 0.14.0

- **New: `variant="ai"` on `Input` and `Textarea`**, the prompt box of an AI product, built from the new *Input AI* and *Textarea AI* sets in
  Figma. Pass `variant="ai"` and the field becomes the "Ask anything" box: a larger 16px field, room for action buttons, and a light that
  sweeps round its border.
  - **Input:** a pill (44 / 56 / 64px for `sm` / `md` / `lg`) with `leading` and `trailing` slots for action buttons, such as an attach
    button, a mic and a send button. Unlike `leadingIcon`, these slots take interactive content.
  - **Textarea:** a 16px-radius box with the field on top and an actions row underneath (`leading` on the left, `trailing` on the
    right). The field grows with what you type, up to `maxRows` lines (8 by default), then scrolls. Focus swaps the border for a static
    1.5px ember gradient, left to right (not for `error` or `disabled`, which keep their own borders).
  - **`glow`:** `"once"` (default, changed in 0.15.0; it was `"pulse"`) sweeps one lap shortly after the field appears and then stays still, focused or
    not; `"pulse"` sweeps every 2.5s while idle and once each time the field takes focus; `"focus"` sweeps only on focus; `"off"` draws none. The light is a thin line in an ember gradient (indigo, violet, magenta, red, brand orange,
    amber, pale gold: a cool tail and a hot head) with a faint haze, one lap in about 1.3s, clockwise from the top-left. It follows the
    border's own path at an even speed (CSS `offset-path`), so it works on any box, wide or square. It is hidden under
    `prefers-reduced-motion` and where `offset-path: inset()` is not supported.
  - Light, dark and glass surfaces come from the tokens, with nothing extra to set. The text is `body/md` (16px, weight 500).
  - New tokens: `--color-blue-700` and `--color-violet-500`, the two Figma primitives the ember gradient needs.

## 0.13.0

- **New: `CommandMenu`**, a ⌘K search and command palette, built from the new *↳ Command Menu* page in Figma. A search field,
  scope tabs with counts, grouped results with the matched letters in the strong weight, a footer of key hints, and the
  states a real search needs. Also **`CommandMenuTrigger`** (the ⌘K pill for a top bar) and **`CommandMenuAnswer`** (an
  answer card with sources, for the Ask AI state).
  - You pass `groups` of `items` (`label`, `description`, `type`, `icon`, `avatar`, `meta`, `shortcut`, `keywords`, `tags`) and
    handle `onSelect`. It filters as you type unless you pass `filter={false}` (server results); `state="loading"` shows
    skeleton rows and `state="error"` an error with `onRetry`.
  - Keyboard: ⌘K / Ctrl K opens and closes it; ↑ ↓ Home End move one gliding highlight; ↵ chooses; ⌘↵ asks AI (with
    `onAskAI`); Tab and Shift Tab switch scope; ⌫ in an empty field removes the last filter token; typing `team:design`
    and a space makes a token (`filterKeys`); esc clears the query, then closes. Focus returns to where it was.
  - No results is never a dead end: `emptyTitle`, `suggestions` ("Did you mean…", "Remove the filter") and `fallbackGroups`
    ("Try instead"). `answer` takes an answer card or a Chain of Thought; `renderPreview` adds a detail pane beside the list.
  - The No results illustration is alive: the ghost rows flow up without stopping, the top one fading out under a mask while
    the next fades in at the bottom, and a magnifying lens circles slowly over them, showing the rows magnified and clearer
    under the glass (CSS only, the lens uses two registered `@property` lengths). The lens pops in and the title and chips
    rise in. `prefers-reduced-motion` shows the still stack with the lens at rest, as in Figma.
  - The list opens scrolled to the top when its first row is active, so the empty message is never cut off in a short window.
  - The panel no longer resizes as you search. The list area has a fixed height (444px, the Figma No results body) and scrolls
    inside it, so typing, clearing and switching scope never grow or shrink the panel (it still gives way on a short window;
    `variant="simple"` stays as tall as its rows). With `renderPreview` the detail pane is always part of the layout, so
    the width stays 880px whichever row is active; the pane follows the active row after a 140ms rest (so sweeping the
    pointer or holding an arrow key does not flicker through every row), cross-fades, and shows `previewEmpty` when a row
    has nothing to preview.
  - The row highlight no longer lingers as a grey bar over the No results illustration (or the error and loading states) after
    the results disappear; it fades out and comes back with the next result. The preview pane's empty message is centred.
  - The Preview story's detail pane follows the adjusted Figma Command Preview: who (40px avatar, 16/22 name), the Online and
    location badges, a divider, three icon details, a Recent section with times, and two full-width actions pinned to the
    bottom. The answer card, detail pane and footer take Figma's surface/bg-chrome (bg/canvas in Solid; Glass and Liquid keep
    their own), where they were transparent.
  - The detail pane swaps its content in place when the active row changes (no fade or movement), after a 100ms rest on the
    row so sweeping the pointer or holding an arrow key does not flicker through every row.
  - **Ask AI waits to be asked, thinks, then writes the answer.** In the Ask AI scope an empty field shows suggested questions and
    no answer; the answer slot only fills when a question is submitted (↵ on what you typed or on a suggestion, ⌘↵ anywhere).
    It then plays a live Chain of Thought (steps stream in, the working line shimmers, finishing sweeps the rail), which folds
    shut, and the answer card writes itself in word by word. `CommandMenuAnswer` takes `stream` (plain-string children) and
    `onStreamEnd`; its sources and follow-up arrive once the text is written. With an `answer` set, an empty list is no longer
    the "No results" state. The *Live Ask AI* and *Ask AI empty* stories show the whole flow, and Figma has `State=AI empty`
    and `State=AI thinking`.
  - **A soft light runs around the answer card while it is written.** On the card's 1px border, in the brand colour, from the first
    word until the response has fully arrived (the text, then the sources and the follow-up), then it fades out while still moving.
    Reduced motion shows none.
  - **The AI mark is the SakaniUI arc mark on its own**, a circle with no tile, painted in the text colour (white in dark mode,
    near-black in light), on the answer card and on the "Ask AI" rows, replacing the sparkles icon. `SakaniLogo` takes a `color`.
  - New `previewActions`: buttons pinned to the bottom of the detail pane that stay put while the content above (from
    `renderPreview`) changes from row to row. Pass a node, or a function that reads the previewed row.
  - The Preview layout is narrower: 880px (was 960), with a 300px detail pane (was 320). The Figma Preview state and its
    Command Preview part are resized to match.
  - A person's row matches the Figma Leading slot: the 24px Avatar centred in the 28px slot, and the 8px status dot at (18, 17)
    with an inside 1.5px ring (it sat 3px too far out and its ring rendered 1px).
  - The scope tabs (All, Pages, People…) share one pill that glides to the chosen tab (150ms, the same as the row highlight),
    for a click and for Tab / Shift Tab. It opens in place without sliding in, follows tabs that resize when counts appear, and
    stays still with `prefers-reduced-motion`.
  - The hover highlight now follows its row while something above it opens or closes (a Chain of Thought in the Ask AI answer),
    instead of lagging behind and leaving the row without its hover effect. It is placed every frame for the length of the
    transition, with the glide off (shared `useHoverHighlight`, so every flowing-highlight list gets it).
  - Suggestion chips take `emphasis` (a word set in the strong weight, like "invoice" in "Did you mean invoice?") and `iconPosition="end"`.
  - The error state takes `onRetry` ("Try again") and `onReport` (a quieter "Report" beside it), with `retryLabel` / `reportLabel`.
    Scope counts show only for a finished search, not the idle list, loading or an error.
  - `variant="simple"` is the plain version: the field, one group of rows and the key hints.
- **Changed: `Kbd`** now matches its Figma master: a flat 20px key cap (surface fill, 1px border, 4px radius, 12px text) with no bottom
  shadow. It was heavier before (subtle fill, 6px radius, a 1px bottom shadow). This applies everywhere `Kbd` is used.
  - Reads the Surface tokens, so it re-skins in Glass and Liquid areas; portals to the body like Modal and keeps the theme
    and surface of where it was opened. Accessible: a dialog with a combobox field, a listbox of options, a live
    region announcing the result count, and reduced motion. Text uses `fg/muted` (the Figma file used `fg/subtle` in a few
    places, which is 2.5:1 on white).
- **New spacing tokens `--space-28` and `--space-36`**
- **New spacing tokens `--space-28` and `--space-36`**, matching the Figma Spacing collection (`space/28`, `space/36`), so the
  28px and 36px gaps used in charts, app shells and page covers now come from the scale instead of raw numbers.
- Manifest: `ChainOfThought.status` no longer reports a default (there is none: no working line unless you pass it), and
  `WorkingIndicator.status` reports its real default, `"working"`.

## 0.12.0

- **New: `ChainOfThought`**, an AI agent's visible work, built from the new *↳ Chain of Thought* page in Figma.
  A header, steps joined by a tree rail, and a live "Working" line.
  - **`ChainOfThought`**: `title`, `icon`, `open` / `defaultOpen` / `onOpenChange` (the header toggles it, with
    an animated open and close), `status` (`"working"` or `"done"`) with `elapsed` (seconds) or `startedAt`
    (the time then counts up on its own), and `children`.
  - **`SourceLogo`** and **`sourceLogo(name)`**: the real logo of the site a step searched or read, in its brand
    colour, for the `icon` props of a step or a `SourceStack` chip (or `<SourceLogo name="reddit" />` on its own).
    Seventeen sites: Google, X, Reddit, GitHub, LinkedIn, YouTube, Hacker News, Wikipedia, Stack Overflow, Product
    Hunt, Medium, Notion, Substack, arXiv, Bluesky, Perplexity, DuckDuckGo. Black brands draw in the text colour so
    they stay visible in dark mode. Emoji work as step icons too (`icon={EmojiLightBulb}`). A pending step's icon is
    grey until it starts, and the spark that runs into the active step takes the logo's colour.
  - **`ChainOfThoughtStep`**: `status` pending, active (read in full) or done (muted), an `icon`, a `label`, an
    optional monospace `query`, a result `count`, and a `sources` row (add `onSourcesClick` to make it a button
    with a chevron). The rail stops at the last step by itself; screen readers get each step's status.
  - **`SourceStack`**: overlapping site-icon chips from `sources` ({ `label`, `icon` }); three to five read best.
  - **`WorkingIndicator`**: the working line on its own: a living sparkle (in the brand colour, a 1px line) and a shimmering "Working" with the
    elapsed time, or a check and "Worked for 11.2s". The sparkle's three stars move on their own: the big one turns
    a quarter each cycle and breathes while the two small ones twinkle in turn, filling in at their peak, in time with
    the shimmer. Both stop under reduced motion. The Live story has a Dark mode switch.
  - Presentational: you append steps as your agent produces them. Light and dark through the tokens.
  - **Motion**, from the Figma *Chain of Thought · motion* table, reads as ink running down the rail. An appended
    step opens its row while the previous rail flows down into it, turns the corner and the icon lands; the label
    is written in left to right, the query types itself, the count ticks up to its value and the source chips fan
    out. A spark keeps running into the active step and its icon beats as it lands. Results that land later open
    their row instead of jumping in. Finishing sends one sweep down the rail, lighting each icon in turn, and the
    check is drawn when it lands. Opening the panel lets the steps rise in turn. Only what arrives after the first
    render animates, and reduced motion makes all of it instant.
- Agent contract: the four components are in the manifest with a streaming-run recipe and the aliases *chain of
  thought*, *reasoning steps*, *agent steps*, *tool calls*, *sources*, *favicon stack* and more; the agent guide's
  "moments an AI product needs" now points at `ChainOfThought`.

## 0.11.2

- **Agent guide:** `AGENTS.md` gains a Map section (when to use `Map` or `MapGlobe`, latitude first, tile providers,
  `glide` for live feeds, `MapClusterLayer` for many places, dark mode, accessibility), served by the MCP
  server's `get_guide`.
- **MCP server:** `@sakaniui/mcp` 0.11.2 carries the 0.11 reference, so Map and its parts are found even in a
  project that has no `@sakaniui/react` installed (a project that has it was already answered from its own copy).
- **Fixed: `since` for `MapControlButton` and `MapControls`** was 0.11.1; they shipped in 0.11.0. The release
  history can now name the commit a version was actually published from (`scripts/manifest/releases.json`).
- No component or API changes.

## 0.11.1

- **Fixed: `Map` markers on the server.** Rendered before the map is measured, markers and popups were placed
  against a 0x0 map and then jumped, and Next.js logged a hydration warning. They now appear once the map has a
  size. No API changes.
- **Fixed: `--map-tile-filter` can be set from outside.** It was declared on the map itself, so a value set on a
  wrapper was ignored, and a panel that forces the light tokens inside a dark page still got dark tiles. It now
  falls back to the built-in light or dark filter, so setting `--map-tile-filter` on the map or on any ancestor wins.
- **Fixed: `tileUrlDark` now reacts to a `.dark` class added or removed on any ancestor**, not only on `<html>`.

## 0.11.0

- **New: `Map`**, an interactive tile map built from the new *↳ Map* page in Figma, with no map library.
  Tiles are plain images on a Web Mercator grid (OpenStreetMap by default; pass `tileUrl` and `attribution` for
  your own provider). Drag to pan with inertia, scroll or pinch to zoom at the pointer, double-click to zoom in;
  with focus, arrows pan and + / - zoom. Props: `center`, `zoom`, `minZoom`, `maxZoom` (changing `center` or `zoom`
  flies the map there), `onViewChange`, `controls`, `locate` with `onLocate` / `onLocateError`, `height`, `tileUrl`,
  `attribution`. Dark mode inverts and mutes the tiles through `--map-tile-filter`, which you can override.
  - **`MapMarker`**: `pin`, `dot` or `cluster` (with `count`), `selected`, `label`, `onClick`.
  - **`MapPopup`**: a card that opens above a place, with `title`, `description`, `onClose` and `offset`.
  - **Live data:** `glide` (ms) on `MapMarker` and `MapPopup` slides them to each new `position` instead of
    jumping, for markers fed by a WebSocket, server-sent events or polling. It interpolates the place, so it stays
    correct while the map is panned or zoomed, and reduced motion turns it off.
  - **`MapClusterLayer`**: pass `points` and a `renderPoint`; nearby places group into counted cluster markers
    that zoom to their places on click, and only what is in view is rendered (a zoom step takes about 5 ms with
    10,000 places). `radius`, `clusterMaxZoom` and `onClusterClick` tune it.
  - **Dark mode** like the Figma *Dark* example: the map follows a `.dark` class on `<html>` or any ancestor, or
    pass `theme="dark"` to make just that map dark on a light page (tiles, markers, controls and popups all switch).
    The default tiles are darkened to flat near-black land with blue water and roads darker than the land;
    `tileUrlDark` swaps in a provider's own dark tiles instead.
  - **Every Figma variant and state:** `MapMarker` Pin / Dot / Cluster × Default / Hover / Selected (hover works on
    every marker, and the hovered or selected one rises above its neighbours); new `MapControlButton` and
    `MapControls` (Default / Hover / Disabled, with or without the locate button); `MapPopup` gains `pointer`
    (Figma *Show pointer*). `hovered` pins the hover look on markers and control buttons for docs and visual tests.
  - `useMapContext()` gives custom overlays `project`, `zoom`, `flyTo` and `fitBounds`.
- **New: `MapGlobe`**, a 3D dotted globe (the Figma *Map Globe*), with hover too: markers have Default, Hover
  (soft halo), Selected (larger halo) and Active (pulse) states; hovering one stops the spin and shows its `label`
  in a small card; `onMarkerClick` / `onMarkerHover` report the marker, and labelled markers are reachable with Tab.
  `theme="dark"` makes a globe on a dark surface draw light dots. `variant` "land" dots the continents and "ocean"
  dots the sea; it spins, can be dragged with inertia, and pauses offscreen and under reduced motion. `markers`
  (with `active` pulses) and `arcs` are plain props, so a feed can drive them. It is a canvas with an orthographic
  projection and an 11 KB land mask (Natural Earth, public domain, notice in `THIRD_PARTY_NOTICES.md`), so it adds
  no dependency.
- Agent contract: `Map`, `MapMarker`, `MapPopup`, `MapClusterLayer` and `MapGlobe` are in the manifest with the
  aliases *google maps*, *leaflet*, *mapbox*, *globe*, *marker clustering* and more, plus recipes for a live feed
  and for clustering.

## 0.10.2

- **New logo.** The SakaniUI arc mark replaces the orange "S" tile everywhere the library shows its own brand:
  `PlaceholderLogo`'s default mark (now drawn inline in fg/default, so it re-themes), the demo blocks' sidebar
  logos, and the Storybook tab icon. `SidebarHeader` drops its accent tile when the logo is the SakaniUI mark.
  No API changes.

## 0.10.1

- **New: an agent skill.** `skills/sakaniui/SKILL.md` ships in the package. It triggers when someone asks an
  agent for UI in a project that uses `@sakaniui/react` and points it at the MCP server, `manifest.json` and
  `AGENTS.md` instead of repeating them, so it cannot go stale. Install it with
  `cp -r node_modules/@sakaniui/react/skills/sakaniui .claude/skills/` (or `~/.claude/skills/` for every project).
- No component or API changes.

## 0.10.0

- **New: `@sakaniui/react/emoji`**, 1,594 full-colour emoji (Fluent Emoji, Flat style, by Microsoft, MIT), built
  from the new *↳ Emoji* page in Figma. One component per emoji, tree-shaken on its own:
  `<EmojiRocket />`, `<EmojiPartyPopper size={32} />`.
  - 311 people and hand emoji take a skin tone: `<EmojiWavingHand tone="medium-dark" />`
    (`light`, `medium-light`, `medium`, `medium-dark`, `dark`).
  - Props: `size` (default 24, `'1em'` follows the text), `tone`, `title` (without it the emoji is decorative).
  - `emojiCatalog`, `emojiCategories` and `emojiNames` list every emoji with its label, Unicode character and
    category, for pickers and search; `createEmoji` builds one from your own artwork.
  - The docs *Icons* page is now *Icons & emoji*, with a searchable emoji gallery (category, skin tone, copy
    JSX or the character).
- Agent contract: the MCP server has a new `search_emoji` tool, `check_code` validates imports from
  `@sakaniui/react/emoji`, and `emoji-index.json` ships next to `icon-index.json`.
- Licence notice for Fluent Emoji added to `THIRD_PARTY_NOTICES.md`.

## 0.9.0

- **New: `Toaster` and `toast()`**, a managed toast stack (Sonner-style) built from the new *↳ Sonner* page in Figma.
  Mount one `<Toaster />`, then call `toast()`, `toast.success()`, `.info()`, `.warning()`, `.error()`,
  `.loading()`, `.promise()` and `.dismiss()` from anywhere.
  - New toasts rise in from the edge; older ones pile up behind the newest (lifted 14px, shrunk 5% per level,
    content hidden, three visible). Hover or focus spreads the pile into a list and pauses the 4s timers;
    leaving folds it back. Swipe a toast towards its edge to dismiss it (past 45px, or a quick flick, it flies
    out in 200ms; otherwise it springs back in 400ms). Motion is 400ms `ease`.
  - Options per toast: `description`, `icon`, `action`, `cancel`, `closeButton`, `duration`, `dismissible`,
    `richColors`, `id` (update in place), `onDismiss`, `onAutoClose`. On `Toaster`: `position` (six),
    `richColors`, `closeButton`, `expand`, `visibleToasts`, `duration`, `gap`, `offset`, `mobileOffset`,
    `hotkey` (alt+T focuses the stack; Escape folds it).
  - Light, dark and glass surfaces through the existing tokens; reduced motion keeps the fades only; errors
    are announced assertively.
  - The existing `Toast` is unchanged: it stays the static, presentational card.
- Agent contract: `Toaster` is in the manifest with recipes (show a toast, a promise toast) and the aliases
  *sonner*, *toast stack*, *toast provider*. (`toaster` now means this component, not `Toast`.)

## 0.8.13

A user reported the MCP server "didn't work". Reproduced: on a Node older than 16.9 the server connected
and listed its tools, then **every tool call failed** with `Object.hasOwn is not a function`.

- **Fixed: tool calls failing on older Node.** The server no longer uses `Object.hasOwn` (Node 16.9+) or the
  `node:` import prefix, so it works on Node 16 (tested on 16.20) as well as 18, 20, 22 and 26. Node older
  than 16 now stops with a plain message ("Node.js 14.18.0 is too old... needs Node.js 18 or later") instead
  of failing later. 18+ remains the supported range.
- **New: `npx -y @sakaniui/mcp --doctor`** prints a report (Node version, platform, whether `npx` is on the
  PATH, the reference data, the version found in your project) and exercises three real tools. Also
  `--version` and `--help`.
- **The build now guards against this**: it fails if the server uses an API newer than Node 16, and it runs a
  real tool call with `Object.hasOwn` removed from the runtime.
- **Troubleshooting** added to the README, the package README and sakaniui.com/docs/ai (PATH problems in
  desktop editors, Windows, proxies, stale `npx` caches).
- Correction: the 0.8.12 notes said "250+" aliases; the number is 249.

## 0.8.12

Found while testing 0.8.11 in Claude Code: after writing correct code, the agent offered to wrap the
delete button in "SakaniUI's Dialog/AlertDialog". Neither exists; the component is `Modal`. It named it
from memory without looking it up.

- **`aliases` in `manifest.json`**: the other names people use for a component, 250+ across 61 components
  (dialog, alert dialog -> `Modal`; snackbar -> `Toast`; navbar, app bar -> `TopBar`; date picker ->
  `Calendar`; loader -> `Spinner`; toggle -> `Switch`; autocomplete -> `Combobox`; dropzone ->
  `FileUpload`; pricing table -> `PricingTableBlock`; ...). Hand-written; the build checks every one
  points at a real component and never shadows a real name.
- **MCP:** `search_components` ranks by alias ("dialog" finds `Modal` first; a plain exact name such as
  "button" always wins). `get_component`, `check_usage` and `check_code` now say what the name is here:
  *"Dialog is not exported by @sakaniui/react. In SakaniUI that is `Modal` (Confirmation dialog)."*
- `AGENTS.md` lists the most common renamings.

## 0.8.11

Found by asking Claude Code, with the published 0.8.10 MCP server, to add a delete button to a table row:
every tool call was correct and `IconButton` was used properly, but it put the button in a new `Table`
column with `key: 'actions'`, which does not compile (`key` must be a field of the row type). The
contract only said `columns: TableColumn<T>[]`.

- **Object props now have a `shape`** in `manifest.json`: the fields of `TableColumn<T>`, `BreadcrumbItem`,
  `PricingPlan`, `SelectOption`, chart data and 58 more (63 props), read from the shipped type
  definitions, generics kept as declared (`key: keyof T & string`).
- **`recipes`**: code for patterns the types do not teach, compiled on every build. First one: a `Table`
  column that is not data (a delete button, a menu). The build also checks the opposite, that a column
  key which is not on the row type really does not compile.
- **MCP `check_code` checks inline object literals** against the shape: an unknown field (`title` for
  `label`, `pct` for `percent`, with a suggestion), a missing required field (with the item index), and,
  for a `Table`, a column `key` that is not a field of the `rows` written next to it. Spreads, identifiers
  and anything it cannot read are left alone (0 errors on 685 real elements in three apps).
- `AGENTS.md` explains the generic `Table` rule and the new `shape` and `recipes`.

## 0.8.10

Readiness release: everything below was found by testing the package the way a new user, an editor
and an AI agent would, and every fix is now covered by a check that fails the build.

**Installing the library**
- **Fixed: installing `@sakaniui/react` installed Next.js.** The `geist` and `@fontsource-variable/geist`
  font packages were runtime dependencies, though the library never loads them, and `geist` requires
  Next.js as a peer, so every app (Vite included) got Next.js 16. Both are now dev-only; the only runtime
  dependency is `recharts`. Load Geist yourself if you want it (`@fontsource-variable/geist`); otherwise
  the system font is used, as before.
- **Fixed: missing type definitions.** `dist/lib/` was left out of the generated `.d.ts` files, so
  `LiquidGlass`, `LiquidBackdrop`, `HoverGroup`, `useHoverHighlight`, `useLiquidGlass`, `getContrastColor`
  and `iconStrokeWidth` had no types: `<LiquidBackdrop />` compiled without its required `src`. The build
  now fails if any relative import in a shipped `.d.ts` does not resolve.
- **Fixed docs: `style.css` is required.** The README and the website's Installation page only imported
  `tokens.css`, which leaves components unstyled. Both now import both stylesheets.

**The MCP server**
- **New package `@sakaniui/mcp`** (about 190 kB, no dependencies): `npx -y @sakaniui/mcp` starts in
  about 2 s on a first run. Through `@sakaniui/react` it took ~30 s and ~675 MB, long enough for an editor
  to give up. The copy in `@sakaniui/react` still works.
- **`check_code`: no false positives** on 685 real elements across three apps (it reported 77). Aliased
  and default imports, code inside template strings, native attributes and the non-icon exports of
  `@sakaniui/react/icons` are handled; it still catches every deliberate mistake in the test set.
- **Versions per prop and per value.** Each prop added after its component has its own `since` (for
  example `Switch.variant`, 0.8.4), and values added later are listed in `valuesSince`. `since` now means
  "first release you could import it", taken from the package's public exports at every release (the
  social icons are 0.8.6, not 0.3.0). `check_code`, `check_usage` and `get_component` flag props and
  values the project's installed version does not have.
- **Invented props are errors.** A prop that is neither the component's own nor an HTML attribute (React's
  own attribute list now ships in `manifest.json` as `nativeAttributes`) fails `check_code` and
  `check_usage`, with the real prop list and a suggestion (`leftIcon` -> "did you mean leadingIcon?").
  Real HTML attributes (`placeholder`, `href`, `name`...) pass silently; `color` gets a note that it does
  not style the component.
- **Protocol:** negotiates a supported protocol version, answers `resources/list`, `prompts/list` and
  batches, exits when the editor disconnects (flushing replies first), and survives a closed pipe.
  `get_guide` accepts `query`. Tested on Node 18, 20, 22 and 26, with the official MCP SDK client and the
  MCP Inspector, and documented for Windows (`cmd /c npx ...`).
- Removed an unresolvable `$schema` link from `manifest.json`.

## 0.8.9

Stops assistants from inventing code. Found by testing the MCP server in Claude Code: it validated a
snippet correctly, then wrote its own example as `icon={<TrashIcon />}` -- an icon that does not exist,
passed as an element instead of a component.

- **Examples.** Every component and block in `manifest.json` has `example`: the import lines and the
  element with each required prop filled in with a value of the right shape (an array of `BreadcrumbItem`
  gets one real item). Prop types are read from the shipped `.d.ts`, and every example is type-checked
  against the built package; the build fails if one does not compile.
- **Icon index.** `@sakaniui/react/icon-index.json` lists all 5,184 icons (and their 1,054 filled
  variants) with Tabler's category and search tags. The build fails if it differs from the exports.
- **MCP: `search_icons`.** Finds real icon names by meaning ("delete" -> `IconTrash`); common UI intents
  rank the conventional icon first.
- **MCP: `check_code`.** Checks a whole snippet as text (it is never run): imports must exist and come
  from the right entry point, every SakaniUI element needs its required props, values must be allowed,
  and icon props must be real icon components passed as `icon={IconTrash}`. Errors carry line numbers
  and suggestions ("TrashIcon is not exported... Did you mean: IconTrash?").
- **MCP: `check_usage`** now validates icon props too, and `get_component` points at the example and
  at `search_icons`.
- Fixed a type error in `KanbanBoardBlock` (drag attributes when dragging is disabled) that was printed
  during every build.

## 0.8.8

Audit of the agent contract and MCP server (accuracy, security, versioning).

- **Manifest accuracy.** `FaqBlock.columns` is now `1 | 2` (numbers), not `"1" | "2"`; prop `values`
  keep their real type. All 231 design tokens are listed (the 49 `glass-*`, `surface-*` and `liquid-*`
  tokens were missing). `LiquidGlass`, `LiquidBackdrop` and `HoverGroup` are described, and hooks and
  helpers are listed under `utilities`. Defaults that are code (`createIcon(...)`, arrow functions) are
  no longer shown. The build now fails if a public component is exported but not described, so the
  manifest cannot silently fall behind.
- **Manifest content.** Design-tool (Figma) notes, source paths and a sample e-mail address are no longer
  shipped in the manifest.
- **Versioning.** Every component has `since`, the first release that contained it. `CHANGELOG.md` now
  ships in the package. The MCP server finds the project's own installed `@sakaniui/react` (working
  directory, or `--project <dir>`) and answers from that copy; when the project is older it flags
  components it does not have yet. New tools `check_compatibility` and `get_changelog`.
- **Summaries.** Component summaries were rewritten where the source notes were maintainer-only text
  (garbled or empty summaries, design-tool node ids); blocks get a name-and-group summary.
- **Verified on every build.** `npm run build:lib` now also runs `scripts/manifest/verify.mjs`, which fails
  the build (and so `npm publish`) if an entry is not a real export, a prop is not in the type
  definitions, a token disagrees with `tokens.css`, `since` is newer than the package, or anything that
  looks like a private reference (design-file link or node id, e-mail address, local path, key) or any
  write / network / exec code in the server appears.
- **Server hardening.** Every tool argument is type- and length-checked, tools are marked read-only, and
  the server reads only four fixed files from an install (package.json, manifest, AGENTS.md, CHANGELOG.md).

## 0.8.7

- **Machine-readable contract for AI agents and tooling.** The package now ships
  `@sakaniui/react/manifest.json`: every exported component and block (123 + 42) with its import
  path, summary, props, types, enum values, defaults, required props and a
  `requiresAccessibleName` flag, plus all 182 design tokens. It is generated from the TypeScript
  source on every `build:lib` (react-docgen-typescript), so it cannot drift from the code, and it only
  lists names that are really exported. AGENTS.md now points agents at it first.
- **MCP server.** `npx -y -p @sakaniui/react sakaniui-mcp` starts a local, dependency-free Model
  Context Protocol server over stdio that answers from the shipped manifest and AGENTS.md. Tools:
  `search_components`, `get_component`, `list_components`, `get_tokens`, `check_usage` (reports
  missing required props, values outside an enum and props that do not exist) and `get_guide`.
- `IconButton`'s `icon` prop description no longer says "Lucide icon component" (it takes Tabler or Lucide).

## 0.8.6

- **Social icons are now exported.** The glyphs the Figma ProfileCard and TeamCard use --
  `XIcon`, `GithubIcon` (ProfileCard) and `InstagramIcon`, `FacebookIcon`, `LinkedinIcon`
  (TeamCard) -- can be imported from `@sakaniui/react`, so an app's `socialLinks` can use the exact
  same icons as the design system instead of copying them. They draw in `currentColor`.

## 0.8.5

- **Sidebar: 8px corners.** To match the Figma file (where the sidebar components now use
  `radius/md`), `SidebarItem`, `SidebarSubItem`, `SidebarSearch` (field, command and collapsed),
  `SidebarHeader` (workspace card and brand button) and the `SidebarFooter` action button go from
  6px to 8px. Small icon buttons (the header toggle and footer menu) and the keyboard-shortcut
  badge keep their size, as in Figma.

## 0.8.4

- **Switch: new `stretch` variant.** `<Switch variant="stretch" />` adds a liquid motion: on every
  toggle the thumb stretches (16 -> about 22px) as it travels -- the edge it is heading toward moves
  first, the tail follows a beat later -- then relaxes into a circle. One smooth motion with no
  overshoot, it stays inside the track, a click mid-travel reverses from where the thumb visibly is,
  and it is off with reduced motion. `variant="default"` (the default) is the plain switch,
  unchanged. Figma: Switch gains a *Type* axis (Default | Stretch).

## 0.8.3

- **SakaniUI.** The design system is now called SakaniUI, and the GitHub repository moved to
  github.com/samzydd/Sakaniui (the old URL redirects). The package name, `@sakaniui/react`, is
  unchanged; this release updates the repository, homepage and issues links shown on npm.

## 0.8.2

- **Kanban Board: calmer motion.** The dragged card's tilt and its settle on drop are now
  near-critically damped (overshoot down from about 30% to 2%), and the cards that slide out of the
  way ease in without overshooting.

## 0.8.1

- **Kanban Board: smooth drag and drop.** The block's native HTML5 drag is replaced by pointer-based
  dragging (mouse, pen and touch). While you drag, the card lifts and swings from the grab point
  with its movement; a drop slot -- the card itself at 20% with a 12/4 dashed outline -- opens
  exactly where it will land and the other cards slide out of the way; on release the card glides
  into place. Drops land at the slot's position instead of the end of the column. Touch drags start
  with a press-and-hold, the board auto-scrolls at its edges, a card dropped outside every column
  springs back, and reduced motion turns off the swing and glide.
- The sample board has photo avatars and five or six cards per column. Figma: Board Column gains a
  *Drop target* variant, and the Kanban *Dragging* state shows the new slot.

## 0.8.0

- **Removed:** Glass Icons (`@sakaniui/react/glass-icons`). The glass versions couldn't stay faithful
  to every Tabler icon, so the set is gone from the package, the docs and the Figma file (with its
  `glass-icon/*` variables and `--glass-icon-*` tokens). Use the regular icons from
  `@sakaniui/react/icons` instead (`GlassHeart` -> `IconHeart`). Glass and liquid glass *surfaces*
  are unchanged.
- `lucide-react` is gone entirely, and so is its licence notice: every icon is Tabler (MIT).

## 0.7.0

- **Tabler Icons is now the icon set.** New entry point `@sakaniui/react/icons` with all 5,184 Tabler
  outline icons (`IconHome`, `IconCalendar` ...) and 1,054 filled ones (`IconHomeFilled` ...),
  generated from `@tabler/icons` and matching the Figma *↳ Icons (Tabler)* page. One component per
  icon, tree-shaken individually (one icon is about 1 kB). Props follow lucide-react (`size`,
  `color`, `strokeWidth`, `absoluteStrokeWidth`) plus `title`; default stroke 1.5, the Figma stroke.
- **Every component now renders Tabler icons.** The 125 Lucide icons used inside components and
  blocks were swapped for their Tabler equivalents, with the same mapping as the Figma file (house
  -> home, triangle-alert -> alert-triangle, panel-left -> layout-sidebar ...). `lucide-react` is no
  longer a dependency of the package.
- Icon props are typed `IconComponent` (exported from the main entry) instead of Lucide's
  `LucideIcon`; Lucide and Tabler React icons still fit, so existing apps keep working.
- **Removed:** `@sakaniui/react/sicons` (the rounded Lucide set from 0.6.x), replaced by
  `@sakaniui/react/icons`. Swap `SiconHeart` for `IconHeart`; names follow Tabler.
- `THIRD_PARTY_NOTICES.md` now carries Tabler's MIT licence (icons) as well as Lucide's ISC licence
  (Glass Icons, still Lucide-based).

## 0.6.1

- **Sicons: crisp chevrons and checks.** Icons with short, sharp corners (chevrons, checks, small
  arrows, list ticks) now use a 1px corner radius instead of 3.7 or 4; a 4px radius blunted their
  points into curves. The rule: if a 4px radius would use more than 30% of the shorter edge at the
  icon's tightest corner, the whole icon gets 1px (274 icons); every other icon keeps 4px. The
  Figma Sicons set uses the same rule (307 icons there, where Figma joins some lines differently).

## 0.6.0

- **Sicons: Sakani's own icon set, `@sakaniui/react/sicons`.** The same 1,626 icons as the Figma
  *Icons* component set: Lucide's shapes at a 1.5 stroke with softened corners (a 4px radius, 3.7px
  on icons whose short corners can't take 4). One component per icon (`SiconHeart`,
  `SiconCalendar`, ...), each tree-shaken on its own (one icon is under 1 kB).
  - Props follow lucide-react (`size`, `color`, `strokeWidth`, `absoluteStrokeWidth`), plus `title`,
    so swapping a Lucide icon is a find-and-replace. Colour is `currentColor`.
  - Figma first: the *Icons* set itself has the same rounded corners, so every icon instance in the
    file matches.
  - Corner rounding is baked into the path data at build time (`scripts/sicons/`), with the same
    rule the Figma set was built with. A few percent of icons can get the 3.7 radius in one and the
    4 in the other where Figma joins lines differently. Where two lines meet at a shared point (an
    arrow head on its shaft) the corner is left as is, as in Figma.
  - Naming: the icon set is now called Sicons everywhere (Figma page *↳ Sicons*, component set
    *Sicons*), credited as based on Lucide. The package now ships `THIRD_PARTY_NOTICES.md` with
    Lucide's ISC licence, which covers Sicons and Glass Icons.
  - Storybook: *Foundations -> Sicons* (overview, close-up, props, searchable gallery).
  - Not changed: the built-in components still render lucide-react icons; moving them onto Sicons is
    a separate step.

## 0.5.0

- **Glass icons: all 1,626 icons in the Sakani icon set, as monochrome frosted glass.** New entry
  point `@sakaniui/react/glass-icons`, one component per icon (`GlassHeart`, `GlassCalendar`, ...),
  each tree-shaken on its own. Each icon's main shape is one charcoal glass solid (top-to-bottom
  gradient, bright rim, soft shadow), a disc tucked behind its corner glows through the glass
  blurred, and inner lines sit on the glass in white (lines off the glass stay solid). Line-only
  icons (arrows, a checkmark) become a single thick glass stroke. Props: `size` (default 24, any CSS
  length), `surface`, `title`.
  - Charcoal on purpose: brand-neutral, so any team can use them. Colours are the new
    `--glass-icon-*` tokens on `:root` and `.dark` (accent, glass-top, glass-bottom, rim, detail,
    detail-off), so light and dark follow the nearest theme scope.
  - Figma first: the file has the matching *Glass Icons* component set (page *↳ Glass Icons*, 1,626
    24x24 `type=` variants mirroring *Icons*, layers scale with the instance), coloured by the
    `glass-icon/*` variables in the Semantic collection (Light/Dark).
  - Which parts are glass and which are lines is decided at build time
    (`scripts/glass-icons/decompose.mjs`), with the same rules the Figma set was built with.
  - The set: 1,603 icons from lucide-react's shape data, 23 from the Figma file (brand logos Lucide
    removed, plus icons Lucide merged into a sibling).
  - Pure SVG on a 24x24 grid (masks, gradients, blur), no backdrop-filter: sharp at any size and the
    same in every browser.
  - `<GlassIcon icon={AnyLucideIcon} />` covers Lucide icons added later (drawn as one glass stroke).
  - Storybook: *Foundations -> Glass Icons* (overview light/dark, sizes, searchable gallery).

## 0.4.11

- **ProductCard matches Figma to the pixel.** Measured against the Figma set (320 x 536), the code
  card was 546px tall and its text column 294px instead of 296px. Fixed: the title-to-description
  gap is 8px (it was the body's 12px), the swatches are the 28px Figma uses (circle 21, check 10)
  instead of 32px, the five stars are 91px wide (2.68px apart, not 4px), and the 1px border is taken
  out of the padding and the image height so the stroke sits "inside" the frame as in Figma. The
  standalone `ColorSwatch` is unchanged: it now sizes from `--swatch-size` (default 32px), which
  the card sets to 28px.

## 0.4.10

- **CRMDashboardBlock is responsive.** It was hard-wired to the viewport (`100vw` x `100vh`) with
  media queries, so inside a frame, a split view or a phone it overflowed and clipped. It now fills
  its container (`--crm-block-height` sets the height; default `100vh`) and its breakpoints are
  container queries. Tablet (<= 880px): the filter panel steps aside and the toolbar wraps. Phone
  (<= 640px): the icon rail becomes a slide-in navigation drawer opened from the top bar's menu
  button (Escape or the scrim closes it), the toolbar stacks, tabs scroll, and padding tightens. The
  table now stacks into cards based on its own width (<= 720px) instead of the window's, so it never
  crams eight columns into a narrow frame. No prop changes.
- **TeamCard matches Figma's text width.** The card's 1px border was added on top of Figma's 12px
  padding (Figma's stroke sits inside the frame), leaving a 378px text column instead of 380px. That
  was enough to wrap the *Card details* bio onto a third line, making the card 20px taller than
  Figma's. The border is now taken out of the padding, so the column is 380px and the bio wraps
  exactly as in Figma.
- **KanbanBoardBlock works on phones.** The toolbar was one non-wrapping row, so the search field,
  filter chips and buttons overlapped below ~700px. The block is now a size container: below 760px
  the toolbar stacks (search, filters, then the actions sharing the row), and the board scrolls edge to
  edge with columns snapping into place as you swipe. Wider layouts are unchanged.

## 0.4.9

- **ProgressItem titles line up with their numbers.** In the vertical layout a title with no
  description sat at the top of the 32px circle, 6px above its centre; it is now centred on the circle.
  A title with a description stays top-aligned so the pair reads as one block. The horizontal layout
  is left-aligned on purpose (the label starts at the circle's left edge) and that is now explicit in
  the CSS.

## 0.4.8

- **AI-readable design system.** The package now ships `AGENTS.md`: the *why* behind the system for
  AI agents and new teammates — setup that must be right, eight principles, what to do when nothing
  fits, when to use (and not use) each component and why it behaves as it does, glass/liquid usage rules,
  the behaviour you must supply yourself, and recipes for AI-product moments (uncertain answers, sources,
  declined requests, partial responses). The docs site serves an index at `/llms.txt` and the full
  text at `/llms-full.txt`.

## 0.4.7

- **SidebarPromo uses the real Button.** Its CTA was a hand-styled `<button>` too. It now renders
  `<Button variant="primary" size="sm">` stretched full width, so it gets the updated hover,
  press and focus effects. Liquid surfaces keep the outlined, see-through look. No prop changes.

## 0.4.6

- **EmptyState uses the real Button.** The action was a hand-styled `<button>` that missed the
  updated Button's hover, press and focus effects. It now renders `<Button variant="outline"
  size="sm">`, so it stays in step with every Button change. No prop changes.

## 0.4.5

- **BlogListingFeaturedCard is responsive.** The horizontal card (a fixed 400px image plus
  text) squeezed its text column to a sliver whenever its container was narrower than ~640px.
  It now measures its own container: side by side when there's room, stacked (image on top,
  full width) below 640px, with the footer wrapping below 360px. Nothing changes at the
  card's designed width (874px), and `BlogListingBlock` is unchanged. New story:
  *Marketing → Blog Listing Featured Card → Responsive*.

## 0.4.4

- **Stepper: the bar animates between steps.** Going forward, the connector fills from the
  step you leave toward the next one and that circle activates when the bar arrives (its ring
  ripples once and the previous circle's check draws in). Going back plays it in reverse,
  draining the bar. Jumping several steps hands the fill from bar to bar. Horizontal and
  vertical. No animation on first render; `prefers-reduced-motion` makes every change
  instant. New stories: *Composite / Stepper → Animated* and *Animated vertical*.

## 0.4.3

- **Faster sidebar toggle in the dashboard.** Collapsing or expanding the sidebar used
  to drop frames (a 367ms frame and 200ms+ tasks on expand): the main glass panel
  rebuilt its megapixel displacement map on every animation frame and the charts
  re-rendered with it. Lens maps are now built only along the edges, big lenses settle
  before re-measuring, and the dashboard content is memoized. Worst frame: 33ms, no
  long tasks. Output is pixel-identical.
- **Collapsed rail:** hovering anywhere on the rail turns the logo into the "open
  sidebar" button (it cross-fades), not only hovering the logo itself.

## 0.4.2

**Liquid glass speaks Figma: the same Glass properties, the same values, the same result.**

- **`LiquidGlass` now takes Figma's Glass effect properties directly**, in
  Figma's units: refraction, depth, dispersion, frost, light intensity and
  light angle. The tokens are the liquid/regular and liquid/clear effect
  styles as they are in Figma:
  `--liquid-refraction-regular|clear` (0.55 | 0.8), `--liquid-depth-*`
  (16 | 20), `--liquid-dispersion-*` (0.3 | 0.4), `--liquid-frost-*` (4 | 1),
  `--liquid-light-intensity-*` (0.7 | 0.8) and `--liquid-light-angle` (-45).
  Per element: `<LiquidGlass effect={{ refraction: 0.8, depth: 20, dispersion: 0.4, frost: 1 }}>`.
- **Measured, property by property.** Each Figma property was swept on its
  own over gradient, step and flat-grey backdrops, and the code reproduces
  every probe: the bend within 0.3px on average (all refraction, depth and
  dispersion values), the frost blur within 0.3px, the light within half a
  brightness level. How each property behaves:
  - Refraction × depth sets the bend; depth also sets how far in it reaches
    (0.8 × depth px). The steep fall near the rim folds the content just
    inside into the magnified band along the edges and round the corners.
  - Dispersion splits the color: red bends more, blue less.
  - Frost blurs the backdrop before it is bent.
  - Light is added on top: a 1px rim, strongest on edges that face the
    light (none on edges side-on to it), plus a shade inside the lit edges
    and a glow inside the far ones. It is drawn in the filter now, so it adds
    light like Figma instead of laying white over the backdrop.
- **Correction to 0.4.1:** Figma's lens never samples outside the element, and
  every edge bends the same way (with the light off). The 0.4.1 note about an
  approximate clear rim no longer applies.
- **Breaking (tokens published in 0.4.1):** `--liquid-bezel-*`,
  `--liquid-shift-*`, `--liquid-profile-*` and `--liquid-saturate-*` are gone
  (Figma has no such properties); `--liquid-depth` is now Figma's Depth, and the
  old inset-shadow token is `--liquid-edge-shade` (Safari/Firefox fallback
  only). `--liquid-light-angle` is Figma's angle in degrees (-45), not a CSS
  gradient angle.
- **New: `LiquidBackdrop`.** Wrap a liquid-glass UI in
  `<LiquidBackdrop src={photo}>` and every lens inside refracts the photo itself
  (an aligned copy, kept aligned while lenses glide, scroll or squish) instead of
  whatever the browser painted below it. Like Figma, glass stacked on glass now
  bends the sharp original: real refraction and color fringing on nested lenses,
  not a blur of the lens below. `veil` lays a color over the image for every lens
  (Figma's 5% overlay fill; a scrim in dark mode). `source={false}` on a lens
  bends the UI below instead (slider knobs, selection droplets).
- **Fast at full-screen sizes.** A live SVG filter over a full-screen lens is
  re-evaluated whenever anything near it repaints (the dashboard ran at ~15fps
  while hovering the sidebar). Inside a `LiquidBackdrop`, lenses bigger than
  300×300 now run the same filter once into a canvas and re-bake only when their
  size, position, theme or properties change: 60fps, pixel-identical. Small
  lenses that move stay live; `bake={false}` keeps a big moving lens live.
- **`LiquidDashboardBlock`** sits on a `LiquidBackdrop`: the promo card and the
  sidebar lenses refract the sharp photo like the Figma frame; the active lens
  springs and stretches as it glides; item labels are fg/default as in Figma.
- **`LiquidDashboardBlock` is responsive.** It reflows to the width of its panel
  (container queries): four stat cards become 2×2, then a column; the charts go
  from three across to two, then one; Recent orders and Recent activity stack.
  Below 900px the sidebar collapses to its rail by itself (until you toggle it).
  The collapsed rail is fixed: lenses hug the 32px buttons, items are centered,
  groups are separated by a hairline, and the lens lands exactly where the
  rail's width animation ends. Search closes on Esc and shows a focus ring.
  Collapsed tooltips are portaled to the page (the rail clipped them and the main
  panel covered them), and hovering a nav item changes nothing but the glass: the
  library's own icon darkening, which fired before the lens faded in, is off.
  The opened search field is a glass pill: its icon and text were white on a white
  box (the top bar is in on-photo mode), so they vanished.
- **Storybook:** *Foundations / Liquid Glass* is now a showcase (sidebar, tab bar
  with a sliding droplet, Now Playing card whose slider knobs turn into lenses,
  a lens you can drag over the photo), a dark version, and a Playground with
  Figma's six Glass properties as controls. The calibration and measurement
  tools moved to *Foundations / Liquid Glass / Lab*.

## 0.4.1

**Liquid glass matches the Figma file.**

- **`tint` prop on `LiquidGlass`** — `"regular" | "clear" | "subtle" | "none"`.
  `subtle` is Figma's `glass/bg-subtle` (5% ink; 8% white in dark), the fill of
  a full-bleed overlay over a photo. Defaults to the variant's own tint.
- **One lens per variant.** `--liquid-refraction`, `-shift`, `-bezel`, `-profile`,
  `-dispersion`, `-frost` and `-saturate` now have `-regular` and `-clear`
  versions (Figma's two `liquid/*` effect styles), fitted against Figma's own
  render. Set the unprefixed name on one element to override just that one.
- **Directional lens, rim and depth.** The bend, the rim light and the inner
  shading follow `--liquid-light-angle` (Figma's light, -45 degrees), so the lit
  edges differ from the far edges as in Figma. New `--liquid-shift-*`
  and `--liquid-profile-*` tokens.
- **Figma's shadows** for both variants (`--liquid-shadow-regular|clear`) and
  Figma's glass tint values (`.64 / .76 / .52`).
- **New `--surface-fg-muted` token** (solid, glass and liquid), and
  `data-on-photo`: light text for any subtree that sits straight on a photo.
- Liquid scope defaults: the `Menu` is frosted, the active `SidebarItem` is flat
  and `SidebarPromo` is transparent with an outlined button, so the dashboard
  block no longer needs overrides for them.
- Known difference: Figma's clear lens samples *outside* the element at its lit
  edges. CSS `backdrop-filter` cannot read outside its own box, so the clear
  variant's rim is an approximation.

## 0.4.0

**Glass and liquid glass.**

- **New theme axis: Surface (Solid · Glass · Liquid).** Components read
  `--surface-*` tokens; `data-surface="glass" | "liquid" | "solid"` on any
  ancestor re-themes everything inside it. Solid is pixel-identical to
  before (checked story by story). Menus, modals and selects carry the
  setting through their portals. `prefers-reduced-transparency` falls back
  to opaque surfaces.
- **New: `LiquidGlass` and `useLiquidGlass`.** Apple-style liquid glass: an
  SVG displacement filter bends the backdrop at the element's edge (with a
  per-channel color fringe), plus tint, rim light, depth and a pointer-
  following glare. Chromium renders the refraction; Safari and Firefox get
  a frosted fallback with the same rim. Tunable through `--liquid-*` tokens
  (tint, refraction, bezel, dispersion, frost, saturate, overlay and panel tints).
- **New block: `LiquidDashboardBlock`** (`@sakaniui/react/blocks`, Storybook
  *Blocks / Application / Liquid Glass Dashboard*). A full dashboard on a
  photo: one glass overlay, transparent chrome, solid data cards, an active
  sidebar lens that only moves on click and a softer hover lens.
- Interaction polish: Switch spring, Slider fling bounce, chip/tag fade-out,
  ListItem hover glide, ghost Button without shadow, Menu radius 8px,
  `Switch` `description` prop, `bg/canvas` hover fill on surface components.
- Fix: the swatch checkmark could render invisible on light swatches in
  server-rendered pages.

## 0.3.5

- Replaces the Sakani mark (`PlaceholderLogo`'s default fill) with the new
  logo, brand-orange background.
- Fix: `vite.lib.config.ts` has no `publicDir` override, so Vite's default
  behaviour was copying this repo's `public/` folder into the published
  package as a side effect — `dist/favicon.svg` shipped inside every install
  of `@sakaniui/react` for no reason connected to the library itself. Still
  ships (removing it isn't this release's job), but now carries the current
  brand mark rather than a leftover unrelated asset.

## 0.3.4

0.3.3 was never actually published — a publish got stuck mid-flight on the
registry (staged but never finalized) and had to be abandoned rather than
retried, so this carries everything that would have shipped as 0.3.3:

- **Fix: `Popover` and `Modal` had no entrance/exit animation at all.** They
  appeared and vanished on a single frame, unlike `Select` and `Combobox`,
  which already ease their panels in and out. Both now animate over 180ms on
  the same curve, kept mounted past `open` so the exit has something to play
  on, and fall back to a timeout if `animationend` never fires (a
  backgrounded tab, or anything suppressing animations) — without it, a
  dismissed popover, or worse a full-screen modal backdrop, could be left
  mounted and invisible over the page while still able to take focus.
- **Fix: charts read colour tokens from `document.documentElement`, ignoring
  any `.dark`/`.force-light` scope between it and the chart.** A chart
  rendered inside a themed container painted the *outer* theme's colours on
  the *inner* theme's background. Tokens now resolve from the chart's own
  element, and the reader re-renders when any ancestor's class changes, not
  just `<html>`'s.
- **Fix: server-rendered charts never picked up real tokens at all.**
  `useThemeTick` only bumped on theme *changes*; under SSR there is no
  `getComputedStyle`, so a server-rendered chart kept its hardcoded fallback
  colours forever once hydrated (React won't patch a hydration mismatch). It
  now also bumps once on mount. Several of those fallbacks were themselves
  stale values from an older palette and are corrected.
- **Fix: `Select`'s floating listbox and `Modal`'s backdrop ignored the
  `.dark`/`.force-light` scope of whatever they were opened from.** Both
  portal to `<body>` to position with `fixed`, which moves them out from
  under any themed container; they now carry that container's theme class
  onto the portaled element.
- `Table` gained a drag handle: a grip icon at the left edge of a
  `reorderable` row, hidden until hover, and the sole drag origin (dragging
  no longer starts from clicking anywhere in the row).
- `CRMDashboardBlock`, `KanbanBoardBlock` and `DataTableBlock` gained
  `fillPlaceholders`, which extends the table to fill a taller container with
  placeholder rows instead of leaving blank canvas below it.
- `Calendar` now exports its `DateRange` type.

## 0.3.2

- **Fix: `@sakaniui/react/tokens.css` was never actually published.** The `exports` map pointed it at `./src/styles/tokens.css`, but `files: ["dist"]` only ever publishes the `dist` folder — so that path never existed in the installed package, and `import '@sakaniui/react/tokens.css'` (exactly as documented in the README) failed to resolve for every consumer. Without it, every component would have rendered completely unstyled: the CSS ships only the `var(--color-fg-default)` *references*, not the `:root { --color-fg-default: ... }` *definitions*. Fixed by copying `tokens.css` into `dist/` as part of the build and pointing the export there instead.

## 0.3.1

- Fix: `Combobox`'s `loading` prop (the panel's loading state) was declared on `ComboboxOption` instead of `ComboboxProps`, so passing it to `<Combobox loading />` as documented was a type error and the prop was unreachable in a type-checked consumer. Moved to `ComboboxProps`, where the component was already reading it from at runtime.

## 0.3.0

The library has grown substantially since the last published release —
five new categories of primitives and dozens of new blocks, all matching
their Figma source 1:1 and shipping with full light/dark support.

**New component categories:**
- **E-commerce** — Cart Item, Checkout Steps, Color Swatch, Price Display, Product Card, Product Gallery, Quantity Selector, Size Selector, Star Rating, Stock Status, Wishlist Button
- **Marketing** — Blog Blockquote, Blog Feature Text, Blog Image, Blog Listing Card, Blog Listing Featured Card, Featured Icon, First Page Heading, Job Listing, List, Location Dot, Marquee, Metric, Mobile Navigation Menu, Placeholder Logo, Profile Card, Rich Text Heading, Rich Text Paragraph, Section Heading, Sub Feature, Team Card

**New blocks:**
- **Authentication** — Email Verification, Forgot Password, Login, Reset Password, Sign Up, Two-Factor Authentication
- **Billing** — Add Card Form, Billing Address, Billing History, Current Plan, Payment Method
- **E-commerce** — Checkout Flow, Order Confirmation, Product Detail, Product Grid, Shopping Cart
- **Marketing** — Blog Listing, Careers, CTA Banner, FAQ, Feature Grid, Hero, Logo Cloud, Pricing Table, Team Section, Testimonial
- **Application** — Account Overview, Activity Log, App Header, Data Table + Toolbar, File Upload Panel, Form Modal, Inline CTA, Multistep Modal, Notification Panel, Onboarding Progress, Profile Settings, Section Footer

**Other:**
- `StarRating` gained a full `orientation` axis (horizontal / horizontal-reverse / vertical), shared between the E-commerce Product Detail block and Marketing's own Star Rating usage.
- Every component and block's Storybook Docs page now renders a real, written explanation (previously blank) — what it does, what it maps to in Figma, and key implementation notes, sourced from each component's own doc comments.
- The Storybook landing page now introduces the Sakani Design System itself instead of Storybook's generic default onboarding content.
- README's component/block inventory brought up to date with the actual library (114+ components, 41 blocks).

## 0.2.0

- Blocks are now published from a separate subpath, `@sakaniui/react/blocks`, kept out of the main `@sakaniui/react` entry point so importing them is a deliberate choice.
- Added Funnel and Heatmap charts.
- The library now auto-builds (`prepare` script) on install.

## 0.1.0

- First published release of `@sakaniui/react`.
