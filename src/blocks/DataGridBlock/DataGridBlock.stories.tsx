import type { Meta, StoryObj } from '@storybook/react';
import { DataGridBlock, DataGridSparkline, type DataGridColumn, type DataGridGroup } from './DataGridBlock';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import owner from '../../assets/avatars/share-owner.jpg';
import chloe from '../../assets/avatars/share-chloe-wu.jpg';
import marco from '../../assets/avatars/share-marco-diaz.jpg';

const meta = {
  title: 'Blocks/Application/Data Grid',
  component: DataGridBlock,
  tags: ['autodocs'],
  parameters: { layout: 'padded', docs: { description: { component: `A grouped, spreadsheet-style table: a title bar, a search row, a header row, colour-coded groups and rows.

**Periods** (the default) shows a label, a formula and one value per period, for models, forecasts and scenarios; the label and formula columns stay put while the periods scroll, and \`periodStepper\` lets people show more or fewer periods. **Columns** (\`columns\` + each row's \`cells\`) is for anything else: a cell can hold any node, such as a \`Badge\`, an \`Avatar\`, a \`Button\` or a \`DataGridSparkline\`. \`selectable\` adds a checkbox column with select-all.

Type in the search row to filter the rows (try \`booked\`); a group with no matching row disappears.` } } },
} satisfies Meta<typeof DataGridBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { state: 'loading' } };
export const Empty: Story = { args: { state: 'empty' } };

/** A − / + control in the search row shows fewer or more period columns. */
export const PeriodStepper: Story = { args: { periodStepper: true, defaultVisiblePeriods: 4 } };

/** A checkbox column with select-all; the header box goes indeterminate when only some rows are on. */
export const Selectable: Story = { args: { selectable: true, defaultSelected: ['Meeting demo', 'ACV'] } };

/** `maxHeight` makes the rows scroll under a sticky header; the periods scroll sideways under the sticky columns. */
export const Scrolling: Story = {
  args: { maxHeight: 360, selectable: true },
  decorators: [(S) => <div style={{ maxWidth: 720 }}><S /></div>],
};

const PEOPLE = {
  amara: { name: 'Amara Okafor', email: 'amara@acme.com', src: owner },
  chloe: { name: 'Chloe Wu', email: 'chloe.wu@acme.com', src: chloe },
  marco: { name: 'Marco Diaz', email: 'marco.diaz@acme.com', src: marco },
};
const person = (p: { name: string; email: string; src: string }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
    <Avatar size="sm" src={p.src} alt="" />
    <span style={{ display: 'flex', flexDirection: 'column', lineHeight: '16px' }}>
      <span>{p.name}</span>
      <span style={{ fontSize: 12, color: 'var(--color-fg-muted)' }}>{p.email}</span>
    </span>
  </span>
);
const LAUNCH_COLUMNS: DataGridColumn[] = [
  { key: 'owner', header: 'Owner', width: 220 },
  { key: 'status', header: 'Status', width: 140 },
  { key: 'priority', header: 'Priority', width: 120 },
  { key: 'progress', header: 'Progress', width: 160, align: 'right' },
  { key: 'due', header: 'Due', width: 110 },
  { key: 'action', header: '', width: 100, align: 'right' },
];
const task = (
  label: string, description: string, who: keyof typeof PEOPLE,
  status: [React.ComponentProps<typeof Badge>['variant'], string], priority: string, trend: number[], due: string,
) => ({
  label,
  description,
  cells: {
    owner: person(PEOPLE[who]),
    status: <Badge variant={status[0]} emphasis="subtle">{status[1]}</Badge>,
    priority: <Badge variant="neutral" emphasis="subtle">{priority}</Badge>,
    progress: <DataGridSparkline data={trend} aria-label={`Progress: ${trend[trend.length - 1]}%`} />,
    due,
    action: <Button variant="secondary" size="sm">Open</Button>,
  },
});
const LAUNCH_GROUPS: DataGridGroup[] = [
  { label: 'Design', tone: 'green', rows: [
    task('Landing page', 'Final copy and visuals', 'amara', ['success', 'Done'], 'High', [10, 30, 25, 60, 70, 100], 'Jul 4'),
    task('Pricing table', 'Three plans, annual toggle', 'chloe', ['warning', 'In review'], 'Medium', [5, 20, 40, 35, 70, 80], 'Jul 11'),
    task('Onboarding flow', 'Welcome tour and checklist', 'amara', ['accent', 'In progress'], 'High', [0, 15, 30, 45, 60, 65], 'Jul 8'),
    task('Brand refresh', 'Logo, colour and type', 'chloe', ['success', 'Done'], 'Medium', [20, 45, 70, 85, 95, 100], 'Jun 27'),
    task('Icon set', 'Outline and filled, 24px', 'amara', ['warning', 'In review'], 'Low', [10, 25, 40, 55, 70, 85], 'Jul 15'),
  ] },
  { label: 'Engineering', tone: 'purple', rows: [
    task('Billing webhooks', 'Retries and alerts', 'marco', ['accent', 'In progress'], 'High', [0, 10, 15, 30, 45, 55], 'Jul 18'),
    task('Usage export', 'CSV and API', 'marco', ['neutral', 'Not started'], 'Low', [0, 0, 0, 5, 5, 10], 'Aug 1'),
    task('Single sign-on', 'SAML and Google', 'marco', ['accent', 'In progress'], 'High', [0, 5, 20, 35, 50, 60], 'Aug 8'),
    task('Audit log', 'Who changed what, when', 'marco', ['neutral', 'Not started'], 'Medium', [0, 0, 0, 0, 5, 5], 'Aug 15'),
    task('Rate limits', 'Per key, per minute', 'marco', ['warning', 'In review'], 'Medium', [15, 30, 45, 70, 80, 90], 'Jul 29'),
  ] },
  { label: 'Marketing', tone: 'orange', rows: [
    task('Launch email', 'Two-step sequence', 'chloe', ['danger', 'Blocked'], 'Medium', [20, 40, 40, 40, 38, 40], 'Jul 25'),
    task('Launch video', '60-second product tour', 'chloe', ['accent', 'In progress'], 'High', [5, 15, 30, 50, 55, 70], 'Jul 22'),
    task('Press kit', 'Logos, shots and a fact sheet', 'amara', ['success', 'Done'], 'Low', [30, 60, 80, 95, 100, 100], 'Jul 14'),
    task('Webinar', 'Live demo and Q&A', 'chloe', ['neutral', 'Not started'], 'Medium', [0, 0, 5, 5, 10, 10], 'Aug 5'),
  ] },
];

/** Not only numbers: `columns` + `cells` hold any node — an avatar, a badge, a sparkline, a button. */
export const LaunchPlan: Story = {
  args: {
    title: 'Q3 launch plan',
    labelHeader: 'Task',
    searchPlaceholder: 'Search tasks',
    scenario: 'All teams',
    selectable: true,
    columns: LAUNCH_COLUMNS,
    groups: LAUNCH_GROUPS,
  },
};

/** A drag handle on every row (it shows on hover; Tab to it and use ↑ / ↓ from the keyboard). Rows move inside a group
 * or into another one, and every move is announced to screen readers. Searching turns it off. */
export const ReorderRows: Story = { args: { reorderable: true } };

/** `reorderAcrossGroups={false}` keeps each row inside its own group. */
export const ReorderWithinGroups: Story = { args: { reorderable: true, reorderAcrossGroups: false } };

/** A handle on each value column header (← / → from the keyboard). The label and formula columns stay put. */
export const ReorderColumns: Story = { args: { reorderableColumns: true, periodStepper: true, defaultVisiblePeriods: 6 } };

/** Both at once, on the non-number example: tasks move between teams, columns move left and right. */
export const LaunchPlanReorder: Story = {
  args: {
    ...LaunchPlan.args,
    reorderable: true,
    reorderableColumns: true,
  },
};

export const DarkMode: Story = {
  args: { selectable: true, periodStepper: true },
  decorators: [(S) => <div className="dark" style={{ padding: 20, background: 'var(--color-bg-canvas)' }}><S /></div>],
};
