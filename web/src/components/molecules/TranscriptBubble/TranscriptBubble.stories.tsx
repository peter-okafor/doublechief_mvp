import type { Meta, StoryObj } from '@storybook/react';
import { TranscriptBubble } from './TranscriptBubble';

const meta: Meta<typeof TranscriptBubble> = {
  title: 'Molecules/TranscriptBubble',
  component: TranscriptBubble,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof TranscriptBubble>;

export const Alice: Story = {
  args: {
    entry: { id: 1, speaker: 'Alice', content: 'Good morning everyone! Let\'s get started.', timestamp: '00:00:05' },
  },
};

export const Bob: Story = {
  args: {
    entry: { id: 2, speaker: 'Bob', content: 'Thanks Alice. So I wanted to discuss the Q1 roadmap.', timestamp: '00:00:18' },
  },
};

export const LongContent: Story = {
  args: {
    entry: {
      id: 3,
      speaker: 'Charlie',
      content: 'I think we need to prioritize the integration with Salesforce first. The sales team has been requesting this for months and it\'s blocking several enterprise deals that we really need to close before end of quarter.',
      timestamp: '00:02:45',
    },
  },
};
