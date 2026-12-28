import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { RangeBrush, type RangeBrushDatum, type RangeBrushValue } from './RangeBrush';

const meta: Meta<typeof RangeBrush> = {
  title: 'Charts/Range Brush',
  component: RangeBrush,
  parameters: { layout: 'centered' },
  decorators: [(S) => <div style={{ width: 420 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof RangeBrush>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
/** Daily bookings, January to June. */
export const daily: RangeBrushDatum[] = Array.from({ length: 181 }, (_, i) => {
  const d = new Date(2026, 0, 1 + i);
  const v = 50 + 22 * Math.sin(i / 17 + 0.6) + 12 * Math.sin(i / 7.5 + 1.4) + 8 * Math.sin(i / 3.9);
  return { label: `${MONTHS[d.getMonth()]} ${d.getDate()}`, value: Math.round(v) };
});
const at = (label: string) => daily.findIndex((d) => d.label === label);

export const Default: Story = {
  render: () => {
    const [v, setV] = useState<RangeBrushValue>([at('Feb 17'), at('Apr 25')]);
    return <RangeBrush data={daily} value={v} onChange={setV} axisLabels={MONTHS} />;
  },
};

export const Uncontrolled: Story = {
  args: { data: daily, axisLabels: MONTHS, minSpan: 7 },
};
