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

  const handlePrediction = () => {
    const needed = calculateNextGradeNeeded(allCourses, course.id, targetGpa, nextGradeWeight);
    if (needed === null) {
      setPrediction("Could not calculate. Check coefficients.");
    } else if (needed > 20) {
      setPrediction(`You need a ${needed.toFixed(2)}/20. It seems impossible to reach your goal through this course.`);
    } else if (needed < 0) {
      setPrediction(`Goal already met! You need a ${needed.toFixed(2)}/20, so you're on track.`);
    } else {
      setPrediction(`You need to score at least ${needed.toFixed(2)}/20.`);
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
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the course "{course.name}" and all its grades.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDeleteCourse(course.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Course Average</p>
          <p className="text-3xl font-bold">{courseAverage.toFixed(2)}<span className="text-lg text-muted-foreground">/20</span></p>
        </div>
        <Separator />
        <div className="space-y-2">
            <h4 className="text-sm font-medium">Grades</h4>
            {course.grades.length > 0 ? (
                <ul className="space-y-1 max-h-40 overflow-y-auto pr-2 -mr-2">
                {course.grades.map(grade => (
                    <GradeItem key={grade.id} grade={grade} onDelete={() => onDeleteGrade(course.id, grade.id)} />
                ))}
                </ul>
            ) : (
                <p className="text-xs text-muted-foreground text-center py-4">No grades added yet.</p>
            )}
        </div>
        <AddGradeForm onAddGrade={(grade) => onAddGrade(course.id, grade)} />
      </CardContent>
      <CardFooter className="bg-secondary/50 p-4 rounded-b-lg mt-auto">
        <div className="w-full space-y-2">
            <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-primary" />
                <h4 className="text-sm font-semibold">Goal Projection</h4>
            </div>
            <div className="flex items-center gap-2">
                <Input
                type="number"
                placeholder="Next grade weight"
                className="h-9 bg-background"
                value={nextGradeWeight}
                onChange={(e) => setNextGradeWeight(parseFloat(e.target.value) || 1)}
                min="0.5"
                step="0.5"
                />
                <Button onClick={handlePrediction} className="h-9">Predict</Button>
            </div>
            {prediction && <p className="text-xs text-primary font-medium p-2 bg-primary/10 rounded-md mt-2">{prediction}</p>}
        </div>
      </CardFooter>
    </Card>
  );
}
