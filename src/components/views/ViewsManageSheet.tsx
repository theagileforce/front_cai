import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Pencil, Trash2, Plus, Shield } from 'lucide-react';
import { SavedView, deleteView } from '@/lib/views/mockViews';
import { toast } from 'sonner';

interface ViewsManageSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  views: SavedView[];
  onViewsChange: () => void;
  onCreateNew: () => void;
  onEditView: (view: SavedView) => void;
  onSelectView: (id: string) => void;
}

export function ViewsManageSheet({
  open, onOpenChange, views, onViewsChange, onCreateNew, onEditView, onSelectView,
}: ViewsManageSheetProps) {
  const [deleteTarget, setDeleteTarget] = useState<SavedView | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteView(deleteTarget.id);
    toast.success(`Visão "${deleteTarget.name}" excluída.`);
    onViewsChange();
    setDeleteTarget(null);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-[440px] sm:max-w-[440px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Configurar visões</SheetTitle>
            <SheetDescription>Gerencie suas visões salvas para alternar rapidamente entre análises.</SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-3">
            {views.map(view => (
              <Card key={view.id} className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-medium text-sm cursor-pointer hover:text-primary truncate"
                        onClick={() => { onSelectView(view.id); onOpenChange(false); }}
                      >
                        {view.name}
                      </span>
                      {view.isDefault && (
                        <Badge variant="secondary" className="text-[10px] shrink-0">
                          <Shield className="h-3 w-3 mr-0.5" /> Padrão
                        </Badge>
                      )}
                    </div>
                    {view.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{view.description}</p>
                    )}
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {view.filters.riskClasses.length > 0 && (
                        <Badge variant="outline" className="text-[10px]">Risco: {view.filters.riskClasses.join(', ')}</Badge>
                      )}
                      {view.filters.plans.length > 0 && (
                        <Badge variant="outline" className="text-[10px]">Plano: {view.filters.plans.join(', ')}</Badge>
                      )}
                      {view.filters.customerSegments.length > 0 && (
                        <Badge variant="outline" className="text-[10px]">Segmento: {view.filters.customerSegments.join(', ')}</Badge>
                      )}
                      {view.filters.csmIds.length > 0 && (
                        <Badge variant="outline" className="text-[10px]">CSM: {view.filters.csmIds.join(', ')}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEditView(view)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    {!view.isDefault && (
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget(view)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-6">
            <Button className="w-full gap-2" onClick={onCreateNew}>
              <Plus className="h-4 w-4" /> Criar nova visão
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir visão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a visão "{deleteTarget?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
