import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { RangeSlider, type RangeValue } from './RangeSlider';

const meta: Meta<typeof RangeSlider> = {
  title: 'Forms/Range Slider',
  component: RangeSlider,
  parameters: { layout: 'centered' },
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof RangeSlider>;

/** How many listings fall in each $10 bucket from $0 to $320: a tall middle and a second hump. */
export const nightlyRates = [2, 3, 5, 5, 9, 14, 20, 16, 18, 25, 28, 32, 24, 22, 18, 20, 15, 12, 8, 10, 16, 18, 20, 16, 14, 10, 11, 6, 5, 7, 3, 2];
const money = (v: number) => `$${v}`;

export const Histogram: Story = {
  render: () => {
    const [v, setV] = useState<RangeValue>([60, 240]);
    return <RangeSlider label="Nightly rate" min={0} max={320} step={1} value={v} onChange={setV} formatValue={money} histogram={nightlyRates} thumbLabels={['Minimum price', 'Maximum price']} />;
  },
};

export const Plain: Story = {
  args: { label: 'Guests', min: 1, max: 12, defaultValue: [2, 6], formatValue: (v: number) => `${v}` },
};

export const Disabled: Story = {
  args: { label: 'Nightly rate', min: 0, max: 320, defaultValue: [60, 240], formatValue: money, histogram: nightlyRates, disabled: true },
};
