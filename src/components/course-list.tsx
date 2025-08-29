import type { Course } from '@/types';
import { CourseCard } from './course-card';

interface CourseListProps {
  courses: Course[];
  targetGpa: number;
  onAddGrade: (courseId: string, grade: any) => void;
  onDeleteGrade: (courseId: string, gradeId: string) => void;
  onDeleteCourse: (courseId: string) => void;
}

export function CourseList({ courses, targetGpa, onAddGrade, onDeleteGrade, onDeleteCourse }: CourseListProps) {
  if (courses.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg mt-4">
        <h3 className="text-lg font-medium text-muted-foreground">Aucun cours pour l'instant !</h3>
        <p className="text-sm text-muted-foreground">Cliquez sur "Ajouter un cours" pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 mt-4 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {courses.map(course => (
        <CourseCard
          key={course.id}
          course={course}
          allCourses={courses}
          targetGpa={targetGpa}
          onAddGrade={onAddGrade}
          onDeleteGrade={onDeleteGrade}
          onDeleteCourse={onDeleteCourse}
        />
      ))}
    </div>
  );
}
