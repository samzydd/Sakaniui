import type { Meta, StoryObj } from '@storybook/react';
import { RadioCardGroup, RadioCard } from './RadioCard';
import { IconBox } from '../../icons/outline/box';
import { IconTruck } from '../../icons/outline/truck';
import { IconBolt } from '../../icons/outline/bolt';
import { IconBuildingStore } from '../../icons/outline/building-store';

const meta: Meta<typeof RadioCardGroup> = {
  title: 'Forms/Radio Card',
  component: RadioCardGroup,
  parameters: { layout: 'centered' },
  decorators: [(S) => <div style={{ width: 440 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof RadioCardGroup>;

export const DeliveryMethod: Story = {
  render: () => (
    <RadioCardGroup label="Delivery method" defaultValue="express">
      <RadioCard value="standard" icon={<IconBox size={18} />} title="Standard" description="5–7 business days" meta="Free" />
      <RadioCard value="express" icon={<IconTruck size={18} />} title="Express" description="2 business days" meta="$12" />
      <RadioCard value="overnight" icon={<IconBolt size={18} />} title="Overnight" description="Tomorrow by 10 am" meta="$29" />
      <RadioCard value="pickup" icon={<IconBuildingStore size={18} />} title="Pickup" description="Unavailable nearby" meta="Free" disabled />
    </RadioCardGroup>
  ),
};

export const OneColumn: Story = {
  render: () => (
    <RadioCardGroup label="Plan" defaultValue="pro" columns={1}>
      <RadioCard value="starter" title="Starter" description="Up to 3 projects" meta="$0 / month" />
      <RadioCard value="pro" title="Pro" description="Unlimited projects, 10 GB storage" meta="$12 / month" />
      <RadioCard value="team" title="Team" description="Everything in Pro, plus shared workspaces" meta="$29 / month" />
    </RadioCardGroup>
  ),
};
