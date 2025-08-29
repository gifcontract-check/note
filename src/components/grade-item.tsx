import type { Grade } from '@/types';
import { Button } from './ui/button';
import { X } from 'lucide-react';

interface GradeItemProps {
  grade: Grade;
  onDelete: () => void;
}

export function GradeItem({ grade, onDelete }: GradeItemProps) {
  return (
    <li className="flex justify-between items-center bg-secondary p-2 rounded-md text-sm hover:bg-secondary/80">
        <div>
            <span className="font-medium">{grade.name}</span>
            <span className="text-xs text-muted-foreground ml-2">(coeff. {grade.weight})</span>
        </div>
        <div className="flex items-center gap-2">
            <span className="font-bold text-primary">{grade.score.toFixed(2)}</span>
            <Button variant="ghost" size="icon" onClick={onDelete} className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                <X className="h-3 w-3" />
            </Button>
        </div>
    </li>
  );
}
