import type { Meta, StoryObj } from '@storybook/react';
import { Streamgraph, type StreamgraphDatum } from './Streamgraph';

const meta: Meta<typeof Streamgraph> = {
  title: 'Charts/Streamgraph',
  component: Streamgraph,
  parameters: { layout: 'centered' },
  decorators: [(S) => <div style={{ width: 560 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof Streamgraph>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
/** Weekly visits by source, January to June: smooth, overlapping swells. */
export const traffic: StreamgraphDatum[] = Array.from({ length: 26 }, (_, i) => {
  const day = new Date(2026, 0, 4 + i * 7);
  const label = `${MONTHS[day.getMonth()]} ${day.getDate()}`;
  const w = (a: number, f: number, p: number, base: number) => Math.max(8, Math.round(base + a * Math.sin(i / f + p) + (a / 2.2) * Math.sin(i / (f / 2.6) + p * 2)));
  return { label, search: w(46, 2.4, 0.4, 62), social: w(52, 2.1, 2.1, 70), direct: w(40, 2.9, 4.0, 52), referral: w(44, 1.8, 1.0, 58) };
});
const firstOfMonth = (m: string) => traffic.find((d) => d.label.startsWith(m))!.label;

export const series = [
  { key: 'search', label: 'Search' },
  { key: 'social', label: 'Social' },
  { key: 'direct', label: 'Direct' },
  { key: 'referral', label: 'Referral' },
];

export const Default: Story = {
  args: {
    data: traffic,
    series,
    ticks: ['Feb', 'Apr', 'Jun'].map(firstOfMonth),
    tickFormatter: (l: string) => l.split(' ')[0],
    formatValue: (v: number) => `${v} visits`,
  },
};

export const Categorical: Story = {
  args: { ...Default.args, palette: 'categorical' },
};

export const Loading: Story = { args: { ...Default.args, loading: true } };
