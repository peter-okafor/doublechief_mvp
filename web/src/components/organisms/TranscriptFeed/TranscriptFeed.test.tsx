import { render, screen } from '@testing-library/react';
import { TranscriptFeed } from './TranscriptFeed';

const entries = [
  { id: 1, speaker: 'Alice', content: 'Good morning!', timestamp: '00:00:05' },
  { id: 2, speaker: 'Bob', content: 'Hi everyone.', timestamp: '00:00:12' },
];

describe('TranscriptFeed', () => {
  it('renders all transcript entries', () => {
    render(<TranscriptFeed entries={entries} />);
    expect(screen.getByText('Good morning!')).toBeInTheDocument();
    expect(screen.getByText('Hi everyone.')).toBeInTheDocument();
  });

  it('renders empty state when no entries', () => {
    render(<TranscriptFeed entries={[]} />);
    expect(screen.getByText(/no transcript/i)).toBeInTheDocument();
  });

  it('renders LIVE indicator when isLive', () => {
    render(<TranscriptFeed entries={entries} isLive />);
    expect(screen.getByText(/live/i)).toBeInTheDocument();
  });
});
