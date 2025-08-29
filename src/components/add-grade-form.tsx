"use client";

import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Plus } from 'lucide-react';
import { useToast } from "@/hooks/use-toast"


interface AddGradeFormProps {
  onAddGrade: (grade: { name: string; score: number; weight: number }) => void;
}

export function AddGradeForm({ onAddGrade }: AddGradeFormProps) {
  const [name, setName] = useState('');
  const [score, setScore] = useState<number | ''>('');
  const [weight, setWeight] = useState<number | ''>(1);
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (score === '' || +score < 0 || +score > 20) {
        toast({ title: "Score invalide", description: "Le score doit être compris entre 0 et 20.", variant: "destructive" });
        return;
    }
    if (weight === '' || +weight <= 0) {
        toast({ title: "Poids invalide", description: "Le poids doit être positif.", variant: "destructive" });
        return;
    }
    if (!name.trim()) {
        toast({ title: "Nom invalide", description: "Le nom de la note est requis.", variant: "destructive" });
        return;
    }

    onAddGrade({ name, score: +score, weight: +weight });
    setName('');
    setScore('');
    setWeight(1);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 pt-2 border-t">
       <h4 className="text-sm font-medium text-muted-foreground pt-2">Ajouter une nouvelle note</h4>
      <div className="flex gap-2">
        <Input
          placeholder="Nom de la note (ex: Examen 2)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9"
          required
        />
        <Button type="submit" size="icon" className="h-9 w-9 flex-shrink-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex gap-2">
        <Input
          type="number"
          placeholder="Note /20"
          value={score}
          onChange={(e) => setScore(e.target.value === '' ? '' : parseFloat(e.target.value))}
          className="h-9"
          min="0"
          max="20"
          step="0.25"
          required
        />
        <Input
          type="number"
          placeholder="Poids"
          value={weight}
          onChange={(e) => setWeight(e.target.value === '' ? '' : parseFloat(e.target.value))}
          className="h-9"
          min="0.5"
          step="0.5"
          required
        />
      </div>
    </form>
  );
}
