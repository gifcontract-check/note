export interface Grade {
  id: string;
  name: string;
  score: number;
  weight: number;
}

export interface Course {
  id: string;
  name: string;
  coefficient: number;
  grades: Grade[];
}

export interface ExamEvent {
  id: string;
  title: string;
  date: Date;
  courseId: string | null;
}
