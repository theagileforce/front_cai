import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { HealthScoreCriterion } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

interface HealthScoreCriteriaTableProps {
  criteria: HealthScoreCriterion[];
}

const statusStyles: Record<HealthScoreCriterion['status'], string> = {
  Bom: 'border-border bg-secondary text-secondary-foreground',
  Neutro: 'border-border bg-muted text-foreground',
  Ruim: 'border-destructive/20 bg-destructive/10 text-destructive',
};

export function HealthScoreCriteriaTable({ criteria }: HealthScoreCriteriaTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Critério</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Valor</TableHead>
          <TableHead className="text-right">Peso</TableHead>
          <TableHead className="text-right">Impacto</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {criteria.map((item) => (
          <TableRow key={item.criterion}>
            <TableCell>
              <div>
                <div className="font-medium">{item.criterion}</div>
                <div className="text-xs text-muted-foreground">{item.description}</div>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline" className={statusStyles[item.status]}>
                {item.status}
              </Badge>
            </TableCell>
            <TableCell>{item.value}</TableCell>
            <TableCell className="text-right">{item.weight}%</TableCell>
            <TableCell className={cn('text-right font-medium', item.impact > 0 ? 'text-primary' : item.impact < 0 ? 'text-destructive' : 'text-muted-foreground')}>
              {item.impact > 0 ? '+' : ''}
              {item.impact}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
