import type { Course, Grade } from '@/types';

export const calculateCourseAverage = (grades: Grade[]): number => {
  if (grades.length === 0) {
    return 0;
  }
  const totalWeight = grades.reduce((sum, grade) => sum + grade.weight, 0);
  if (totalWeight === 0) {
    const unweightedSum = grades.reduce((sum, grade) => sum + grade.score, 0);
    return grades.length > 0 ? unweightedSum / grades.length : 0;
  }
  const weightedSum = grades.reduce((sum, grade) => sum + grade.score * grade.weight, 0);
  return weightedSum / totalWeight;
};

export const calculateOverallAverage = (courses: Course[]): number => {
  const coursesWithGrades = courses.filter(course => course.grades.length > 0 || course.coefficient > 0);
  if (coursesWithGrades.length === 0) {
    return 0;
  }

  const totalCoefficient = coursesWithGrades.reduce((sum, course) => sum + course.coefficient, 0);
  if (totalCoefficient === 0) {
    const sumOfAverages = coursesWithGrades.reduce((sum, course) => sum + calculateCourseAverage(course.grades), 0);
    return coursesWithGrades.length > 0 ? sumOfAverages / coursesWithGrades.length : 0;
  }
  
  const weightedSum = coursesWithGrades.reduce((sum, course) => {
    const courseAverage = calculateCourseAverage(course.grades);
    return sum + courseAverage * course.coefficient;
  }, 0);

  return weightedSum / totalCoefficient;
};

export const calculateNextGradeNeeded = (
  courses: Course[],
  targetCourseId: string,
  targetOverallGpa: number,
  nextGradeWeight: number
): number | null => {
  const targetCourse = courses.find(c => c.id === targetCourseId);
  if (!targetCourse || nextGradeWeight <= 0) {
    return null;
  }

  const otherCourses = courses.filter(c => c.id !== targetCourseId);
  const totalCoefficient = courses.reduce((sum, course) => sum + course.coefficient, 0);
  if (totalCoefficient === 0) return null;

  const weightedSumOfOtherCourses = otherCourses.reduce((sum, course) => {
    return sum + calculateCourseAverage(course.grades) * course.coefficient;
  }, 0);

  const targetCourseAverage =
    (targetOverallGpa * totalCoefficient - weightedSumOfOtherCourses) / targetCourse.coefficient;

  if (!isFinite(targetCourseAverage)) return null;

  const currentWeightedSum = targetCourse.grades.reduce((sum, grade) => sum + grade.score * grade.weight, 0);
  const currentTotalWeight = targetCourse.grades.reduce((sum, grade) => sum + grade.weight, 0);

  const nextGrade =
    (targetCourseAverage * (currentTotalWeight + nextGradeWeight) - currentWeightedSum) / nextGradeWeight;

  if (!isFinite(nextGrade)) return null;

  return nextGrade;
};
