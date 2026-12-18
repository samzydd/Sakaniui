/**
 * SplitButton.stories.tsx
 *
 * Review surface for the Figma "Split Button" set (Button page).
 * Run Storybook: npm run storybook
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IconSend as Send } from '../../icons/outline/send';
import { IconClock as Clock } from '../../icons/outline/clock';
import { IconBell as Bell } from '../../icons/outline/bell';
import { IconFileText as FileText } from '../../icons/outline/file-text';
import { IconTrash as Trash } from '../../icons/outline/trash';
import { MenuDivider } from '../Menu';
import { MenuItem } from '../MenuItem';
import { SplitButton } from './SplitButton';

const meta = {
  title: 'Core/Split Button',
  component: SplitButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `One primary action with a chevron segment that opens a menu of related actions.
Maps to the Figma "Split Button" component set on the Button page.

Variant axis → variant (primary | secondary | outline | destructive)
Size axis → size (sm | md | lg), the same 32 / 36 / 44 heights as Button
State axis → CSS: hover fills the segment under the pointer, the chevron segment stays filled while the menu is open.

The main segment takes any button props (\`onClick\`, \`disabled\`, …). \`menu\` takes MenuItem children; choosing one closes the menu.`,
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'destructive'], table: { defaultValue: { summary: 'primary' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], table: { defaultValue: { summary: 'md' } } },
    menuPlacement: { control: 'inline-radio', options: ['bottom-end', 'bottom-start'], table: { defaultValue: { summary: 'bottom-end' } } },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
  args: { children: 'Publish', variant: 'primary', size: 'md', disabled: false, menuPlacement: 'bottom-end' },
} satisfies Meta<typeof SplitButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const publishMenu = (
  <>
    <MenuItem icon={<Clock size={16} />}>Schedule…</MenuItem>
    <MenuItem icon={<Bell size={16} />}>Publish and notify</MenuItem>
    <MenuItem icon={<FileText size={16} />}>Save as draft</MenuItem>
    <MenuDivider />
    <MenuItem icon={<Trash size={16} />} state="destructive">Discard changes</MenuItem>
  </>
);

/** The Figma frame: send icon, "Publish", chevron. Click the chevron. */
export const Primary: Story = {
  args: { leftIcon: <Send size={18} />, menu: publishMenu },
};

export const Secondary: Story = {
  args: { variant: 'secondary', leftIcon: <Send size={18} />, menu: publishMenu },
};

export const Outline: Story = {
  args: { variant: 'outline', leftIcon: <Send size={18} />, menu: publishMenu },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: 'Delete',
    leftIcon: <Trash size={18} />,
    menu: (
      <>
        <MenuItem>Delete and archive</MenuItem>
        <MenuItem state="destructive">Delete permanently</MenuItem>
      </>
    ),
  },
};

export const NoIcon: Story = {
  args: { children: 'Save', menu: <><MenuItem>Save as…</MenuItem><MenuItem>Save a copy</MenuItem></> },
};

export const Disabled: Story = {
  args: { leftIcon: <Send size={18} />, disabled: true, menu: publishMenu },
};

/** Menu open from the start: the chevron segment stays filled and the arrow flips. */
export const MenuOpen: Story = {
  args: { leftIcon: <Send size={18} />, defaultOpen: true, menu: publishMenu },
  decorators: [(Story) => <div style={{ paddingBottom: 260 }}><Story /></div>],
};

/** Menu lines up with the left edge instead of the right. */
export const MenuStart: Story = {
  args: { leftIcon: <Send size={18} />, menuPlacement: 'bottom-start', defaultOpen: true, menu: publishMenu },
  decorators: [(Story) => <div style={{ paddingBottom: 260 }}><Story /></div>],
};

/** Every variant at every size, menus closed: compare against the Figma set. */
export const AllVariantsAndSizes: Story = {
  args: { menu: publishMenu },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 20, alignItems: 'center' }}>
      {(['primary', 'secondary', 'outline', 'destructive'] as const).flatMap((variant) =>
        (['sm', 'md', 'lg'] as const).map((size) => (
          <SplitButton key={variant + size} {...args} variant={variant} size={size} leftIcon={<Send size={size === 'lg' ? 20 : 18} />}>
            Button
          </SplitButton>
        ))
      )}
    </div>
  ),
};

const ActionsDemo = (args: React.ComponentProps<typeof SplitButton>) => {
  const [log, setLog] = React.useState('Nothing yet');
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center', paddingBottom: 220 }}>
      <SplitButton
        {...args}
        onClick={() => setLog('Published')}
        menu={
          <>
            <MenuItem icon={<Bell size={16} />} onSelect={() => setLog('Published and notified')}>Publish and notify</MenuItem>
            <MenuItem icon={<Clock size={16} />} onSelect={() => setLog('Scheduled')}>Schedule…</MenuItem>
            <MenuItem state="disabled">Unpublish</MenuItem>
          </>
        }
      />
      <span style={{ fontSize: 13, color: 'var(--color-fg-muted)' }}>{log}</span>
    </div>
  );
};

/** The consumer's side: which action ran. */
export const WithActions: Story = {
  args: { leftIcon: <Send size={18} />, menu: null },
  render: (args) => <ActionsDemo {...args} />,
};
