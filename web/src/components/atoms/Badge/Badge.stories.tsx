import type { Meta, StoryObj } from '@storybook/react';
import { LiveBadge, StatusBadge, PriorityBadge } from './Badge';

const liveMeta: Meta<typeof LiveBadge> = {
  title: 'Atoms/Badge/LiveBadge',
  component: LiveBadge,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default liveMeta;
type LiveStory = StoryObj<typeof LiveBadge>;
export const Live: LiveStory = {};

// StatusBadge stories exported from separate file convention — inline here for simplicity
export const StatusLive: StoryObj<typeof StatusBadge> = {
  render: () => <StatusBadge status="LIVE" />,
};
export const StatusUpcoming: StoryObj<typeof StatusBadge> = {
  render: () => <StatusBadge status="UPCOMING" />,
};
export const StatusCompleted: StoryObj<typeof StatusBadge> = {
  render: () => <StatusBadge status="COMPLETED" />,
};
export const StatusCancelled: StoryObj<typeof StatusBadge> = {
  render: () => <StatusBadge status="CANCELLED" />,
};

export const PriorityHigh: StoryObj<typeof PriorityBadge> = {
  render: () => <PriorityBadge priority="HIGH" />,
};
export const PriorityMedium: StoryObj<typeof PriorityBadge> = {
  render: () => <PriorityBadge priority="MEDIUM" />,
};
export const PriorityLow: StoryObj<typeof PriorityBadge> = {
  render: () => <PriorityBadge priority="LOW" />,
};
