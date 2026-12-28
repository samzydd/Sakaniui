import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ImageCompare } from './ImageCompare';
import photo from '../../assets/marketing/blog-image-balloons.jpg';

const meta: Meta<typeof ImageCompare> = {
  title: 'Media/Image Compare',
  component: ImageCompare,
  parameters: { layout: 'centered' },
  decorators: [(S) => <div style={{ width: 520 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof ImageCompare>;

/** The same photo, black and white on the left, as an editor's before / after. */
const gray = <img src={photo} alt="Original, black and white" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.05)' }} />;

export const Default: Story = {
  args: { before: gray, after: photo, afterAlt: 'Colour graded' },
};

export const WithCaptions: Story = {
  args: { ...Default.args, beforeLabel: 'Before', afterLabel: 'After', defaultPosition: 35 },
};

export const Controlled: Story = {
  render: () => {
    const [pos, setPos] = useState(60);
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <ImageCompare before={gray} after={photo} position={pos} onPositionChange={setPos} />
        <span style={{ font: '13px var(--font-sans)', color: 'var(--color-fg-muted)' }}>{Math.round(pos)}% before</span>
      </div>
    );
  },
};
