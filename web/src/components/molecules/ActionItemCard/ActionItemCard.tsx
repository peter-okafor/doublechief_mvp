import { trashOutline } from 'ionicons/icons';
import { PriorityBadge } from '../../atoms/Badge/Badge';
import { IonIcon } from '../../atoms/IonIcon/IonIcon';

type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

interface ActionItem {
  id: number;
  title: string;
  priority: Priority;
  assignee?: string;
  completed: boolean;
  dueDate?: string;
}

interface ActionItemCardProps {
  item: ActionItem;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export function ActionItemCard({ item, onToggle, onDelete }: ActionItemCardProps) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-elevated transition-colors">
      <input
        type="checkbox"
        checked={item.completed}
        onChange={() => onToggle(item.id)}
        className="mt-0.5 w-4 h-4 rounded border-border bg-surface-elevated accent-primary cursor-pointer flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className={`text-sm text-text-primary ${item.completed ? 'line-through text-text-muted' : ''}`}>
          {item.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <PriorityBadge priority={item.priority} />
          {item.assignee && (
            <span className="text-xs text-text-muted">@{item.assignee}</span>
          )}
          {item.dueDate && (
            <span className="text-xs text-text-muted">Due {item.dueDate}</span>
          )}
        </div>
      </div>
      <button
        onClick={() => onDelete(item.id)}
        aria-label="Delete action item"
        className="text-text-muted hover:text-error transition-colors p-1 rounded"
      >
        <IonIcon icon={trashOutline} size={16} />
      </button>
    </div>
  );
}
