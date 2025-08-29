import { useMemo, useState } from 'react';
import type { Course } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { calculateCourseAverage, calculateNextGradeNeeded } from '@/lib/calculations';
import { Button } from './ui/button';
import { BookOpen, Calculator, Trash2 } from 'lucide-react';
import { AddGradeForm } from './add-grade-form';
import { GradeItem } from './grade-item';
import { Input } from './ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { predictNextGrade } from '@/ai/ai-grade-prediction';
import { useToast } from '@/hooks/use-toast';

interface CourseCardProps {
  course: Course;
  allCourses: Course[];
  targetGpa: number;
  onAddGrade: (courseId: string, grade: any) => void;
  onDeleteGrade: (courseId: string, gradeId: string) => void;
  onDeleteCourse: (courseId: string) => void;
}

export function CourseCard({ course, allCourses, targetGpa, onAddGrade, onDeleteGrade, onDeleteCourse }: CourseCardProps) {
  const courseAverage = useMemo(() => calculateCourseAverage(course.grades), [course.grades]);
  const [nextGradeWeight, setNextGradeWeight] = useState(1);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const { toast } = useToast();

  const handlePrediction = async () => {
    setIsPredicting(true);
    setPrediction(null);
    try {
      const result = await predictNextGrade({
        courseName: course.name,
        currentGpa: courseAverage,
        targetGpa: targetGpa,
        assignmentWeight: nextGradeWeight,
      });

      const needed = result.predictedGrade;

      if (needed === -1 || needed > 20) {
        setPrediction(`Objectif difficile à atteindre. Vous avez besoin de ${needed > 0 ? needed.toFixed(2) : '>20'}/20.`);
      } else if (needed < 0) {
        setPrediction(`Objectif déjà atteint ! Vous êtes sur la bonne voie.`);
      } else {
        setPrediction(`Vous devez obtenir au moins ${needed.toFixed(2)}/20.`);
      }
    } catch (error) {
        console.error(error)
      toast({
        title: "Erreur de prédiction",
        description: "Impossible de calculer la note nécessaire. Veuillez réessayer.",
        variant: "destructive",
      });
      setPrediction("Le calcul a échoué.");
    } finally {
        setIsPredicting(false);
    }
  };

  return (
    <Card className="flex flex-col shadow-md hover:shadow-xl transition-shadow duration-300 bg-card">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" /> {course.name}
                </CardTitle>
                <CardDescription>Coefficient: {course.coefficient}</CardDescription>
            </div>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 flex-shrink-0">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous sûr(e) ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action est irréversible. Cela supprimera définitivement le cours "{course.name}" et toutes ses notes.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDeleteCourse(course.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Supprimer
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Moyenne du cours</p>
          <p className="text-3xl font-bold">{courseAverage.toFixed(2)}<span className="text-lg text-muted-foreground">/20</span></p>
        </div>
        <Separator />
        <div className="space-y-2">
            <h4 className="text-sm font-medium">Notes</h4>
            {course.grades.length > 0 ? (
                <ul className="space-y-1 max-h-40 overflow-y-auto pr-2 -mr-2">
                {course.grades.map(grade => (
                    <GradeItem key={grade.id} grade={grade} onDelete={() => onDeleteGrade(course.id, grade.id)} />
                ))}
                </ul>
            ) : (
                <p className="text-xs text-muted-foreground text-center py-4">Aucune note ajoutée pour l'instant.</p>
            )}
        </div>
        <AddGradeForm onAddGrade={(grade) => onAddGrade(course.id, grade)} />
      </CardContent>
      <CardFooter className="bg-secondary/50 p-4 rounded-b-lg mt-auto">
        <div className="w-full space-y-2">
            <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-primary" />
                <h4 className="text-sm font-semibold">Projection de l'objectif</h4>
            </div>
            <div className="flex items-center gap-2">
                <Input
                type="number"
                placeholder="Poids de la prochaine note"
                className="h-9 bg-background"
                value={nextGradeWeight}
                onChange={(e) => setNextGradeWeight(parseFloat(e.target.value) || 1)}
                min="0.5"
                step="0.5"
                />
                <Button onClick={handlePrediction} className="h-9" disabled={isPredicting}>
                  {isPredicting ? 'Prédiction...' : 'Prédire'}
                </Button>
            </div>
            {prediction && <p className="text-xs text-primary font-medium p-2 bg-primary/10 rounded-md mt-2">{prediction}</p>}
        </div>
      </CardFooter>
    </Card>
  );
}
