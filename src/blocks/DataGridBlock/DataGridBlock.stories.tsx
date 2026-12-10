import type { Meta, StoryObj } from '@storybook/react';
import { DataGridBlock } from './DataGridBlock';

const meta = {
  title: 'Blocks/Application/Data Grid',
  component: DataGridBlock,
  tags: ['autodocs'],
  parameters: { layout: 'padded', docs: { description: { component: `A spreadsheet-style table for models and scenarios: a title bar, a search row with a scenario picker, a header row, colour-coded groups, and rows that show a formula beside one value per period. The label and formula columns stay put while the period columns scroll sideways; give the block a \`maxHeight\` and the header stays put while the rows scroll.

Type in the search row to filter the rows (try \`booked\`); a group with no matching row disappears, and when nothing matches the empty state shows. Values are strings, so format numbers before you pass them in.` } } },
} satisfies Meta<typeof DataGridBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { state: 'loading' } };
export const Empty: Story = { args: { state: 'empty' } };

/** `maxHeight` makes the rows scroll under a sticky header; the period columns scroll sideways under the sticky label and formula columns. */
export const Scrolling: Story = {
  args: { maxHeight: 360 },
  decorators: [(S) => <div style={{ maxWidth: 720 }}><S /></div>],
};

export const NoScenarioPicker: Story = { args: { scenario: null, title: 'Forecast' } };

export const DarkMode: Story = {
  decorators: [(S) => <div className="dark" style={{ padding: 20, background: 'var(--color-bg-canvas)' }}><S /></div>],
};
