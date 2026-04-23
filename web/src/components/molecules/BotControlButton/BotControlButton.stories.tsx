import type { Meta, StoryObj } from '@storybook/react';
import { BotControlButton } from './BotControlButton';

const meta: Meta<typeof BotControlButton> = {
  title: 'Molecules/BotControlButton',
  component: BotControlButton,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof BotControlButton>;

export const Inactive: Story = {
  args: { botActive: false, onStart: () => console.log('start'), onStop: () => console.log('stop') },
};

export const Active: Story = {
  args: { botActive: true, onStart: () => console.log('start'), onStop: () => console.log('stop') },
};

export const Loading: Story = {
  args: { botActive: false, loading: true, onStart: () => {}, onStop: () => {} },
};
