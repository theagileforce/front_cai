import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SavedView } from '@/lib/views/mockViews';

interface ViewsSelectProps {
  views: SavedView[];
  selectedViewId: string;
  onSelectView: (id: string) => void;
}

export function ViewsSelect({ views, selectedViewId, onSelectView }: ViewsSelectProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-muted-foreground">Visão:</span>
      <Select value={selectedViewId} onValueChange={onSelectView}>
        <SelectTrigger className="w-[200px] h-9">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {views.map(v => (
            <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
