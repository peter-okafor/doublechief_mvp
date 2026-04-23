import { useState, FormEvent } from 'react';
import { Button } from '../../atoms/Button/Button';
import { Input } from '../../atoms/Input/Input';

interface JoinNowData {
  meetingUrl: string;
  title?: string;
}

interface JoinNowModalProps {
  onJoin: (data: JoinNowData) => void;
  onClose: () => void;
  loading?: boolean;
  serverError?: string;
}

export function JoinNowModal({ onJoin, onClose, loading, serverError }: JoinNowModalProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('URL is required');
      return;
    }
    setError('');
    onJoin({ meetingUrl: url.trim(), title: title.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        data-testid="modal-backdrop"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-surface border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-text-primary mb-1">Join a Meeting Now</h2>
        <p className="text-sm text-text-muted mb-5">
          Paste any Google Meet, Zoom, or Teams URL to start transcribing.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste meeting URL..."
              error={error}
              autoFocus
            />
            {error && <p className="text-xs text-error mt-1">{error}</p>}
          </div>

          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Meeting title (optional)"
          />

          {serverError && (
            <p className="text-xs text-error -mt-1">{serverError}</p>
          )}

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="ghost" className="flex-1 justify-center" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 justify-center" loading={loading}>
              Join Now
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
