import { render, screen } from '@testing-library/react';
import { TranscriptBubble } from './TranscriptBubble';

const entry = {
  id: 1,
  speaker: 'Alice',
  content: 'Hello everyone!',
  timestamp: '00:01:30',
};

describe('TranscriptBubble', () => {
  it('renders speaker name', () => {
    render(<TranscriptBubble entry={entry} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('renders content', () => {
    render(<TranscriptBubble entry={entry} />);
    expect(screen.getByText('Hello everyone!')).toBeInTheDocument();
  });

  it('renders timestamp', () => {
    render(<TranscriptBubble entry={entry} />);
    expect(screen.getByText('00:01:30')).toBeInTheDocument();
  });
});
