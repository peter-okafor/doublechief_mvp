import { sparklesOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { ActionItemCard } from '../../molecules/ActionItemCard/ActionItemCard';
import { Button } from '../../atoms/Button/Button';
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

interface ActionItemsListProps {
  items: ActionItem[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onGenerate: () => void;
  generating?: boolean;
}

export function ActionItemsList({ items, onToggle, onDelete, onGenerate, generating }: ActionItemsListProps) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-sm font-semibold text-text-primary">
          Action Items {items.length > 0 && <span className="text-text-muted">({items.length})</span>}
        </span>
        <Button variant="ghost" loading={generating} onClick={onGenerate} className="text-xs px-3 py-1.5 flex items-center gap-1.5">
          <IonIcon icon={sparklesOutline} size={14} />
          Generate with AI
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <IonIcon icon={checkmarkCircleOutline} size={40} className="text-text-muted mb-3" />
          <p className="text-text-muted text-sm">No action items yet</p>
          <p className="text-text-muted text-xs mt-1">Use AI to generate from the transcript</p>
        </div>
      ) : (
        <div className="flex flex-col px-2 py-2">
          {items.map((item) => (
            <ActionItemCard key={item.id} item={item} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
