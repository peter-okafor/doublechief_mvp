import type { Meta, StoryObj } from '@storybook/react';
import { MeetingCard } from './MeetingCard';

const meta: Meta<typeof MeetingCard> = {
  title: 'Molecules/MeetingCard',
  component: MeetingCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof MeetingCard>;

const base = {
  id: 1,
  title: 'Q1 Planning Session',
  platform: 'GOOGLE_MEET' as const,
  meetingUrl: 'https://meet.google.com/abc',
  startTime: new Date().toISOString(),
  transcriptCount: 128,
  actionItemCount: 5,
  onClick: (id: number) => console.log('clicked', id),
};

export const Upcoming: Story = {
  args: { meeting: { ...base, status: 'UPCOMING' }, onClick: base.onClick },
};

export const Live: Story = {
  args: { meeting: { ...base, status: 'LIVE' }, onClick: base.onClick },
};

export const Completed: Story = {
  args: { meeting: { ...base, status: 'COMPLETED' }, onClick: base.onClick },
};

export const ZoomMeeting: Story = {
  args: {
    meeting: { ...base, platform: 'ZOOM', status: 'UPCOMING', title: 'Design Review' },
    onClick: base.onClick,
  },
};
