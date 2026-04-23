import type { Meta, StoryObj } from '@storybook/react';
import { ActionItemCard } from './ActionItemCard';

const meta: Meta<typeof ActionItemCard> = {
  title: 'Molecules/ActionItemCard',
  component: ActionItemCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ActionItemCard>;

export const HighPriority: Story = {
  args: {
    item: { id: 1, title: 'Fix critical login bug', priority: 'HIGH', assignee: 'Alice', completed: false },
    onToggle: (id) => console.log('toggle', id),
    onDelete: (id) => console.log('delete', id),
  },
};

export const MediumPriority: Story = {
  args: {
    item: { id: 2, title: 'Update API documentation', priority: 'MEDIUM', completed: false },
    onToggle: (id) => console.log('toggle', id),
    onDelete: (id) => console.log('delete', id),
  },
};

export const Completed: Story = {
  args: {
    item: { id: 3, title: 'Set up CI pipeline', priority: 'LOW', assignee: 'Bob', completed: true },
    onToggle: (id) => console.log('toggle', id),
    onDelete: (id) => console.log('delete', id),
  },
};
