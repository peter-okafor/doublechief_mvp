import type { Meta, StoryObj } from '@storybook/react';
import { JoinNowModal } from './JoinNowModal';

const meta: Meta<typeof JoinNowModal> = {
  title: 'Molecules/JoinNowModal',
  component: JoinNowModal,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof JoinNowModal>;

export const Default: Story = {
  args: {
    onJoin: (data) => console.log('join', data),
    onClose: () => console.log('close'),
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    onJoin: () => {},
    onClose: () => {},
  },
};
