import { useState } from 'react';
import { Button } from '../../atoms/Button/Button';

interface BotControlButtonProps {
  botActive: boolean;
  onStart: () => void;
  onStop: () => void;
  loading?: boolean;
}

export function BotControlButton({ botActive, onStart, onStop, loading }: BotControlButtonProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (botActive) {
    return (
      <div className="relative">
        <Button variant="danger" loading={loading} onClick={() => setConfirmOpen(true)}>
          Stop Bot
        </Button>

        {confirmOpen && (
          <div className="absolute right-0 top-full mt-2 z-50 bg-surface border border-border rounded-xl p-4 shadow-xl w-64">
            <p className="text-sm text-text-primary mb-3">
              Are you sure you want to stop the transcription bot?
            </p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                className="flex-1 justify-center text-sm"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                className="flex-1 justify-center text-sm"
                onClick={() => { onStop(); setConfirmOpen(false); }}
              >
                Stop
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Button loading={loading} onClick={onStart}>
      Start Transcription
    </Button>
  );
}
