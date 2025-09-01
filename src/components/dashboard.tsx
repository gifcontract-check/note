"use client";

import { useState, useMemo, useEffect } from 'react';
import type { Course, ExamEvent } from '@/types';
import { Header } from './header';
import { GpaOverview } from './gpa-overview';
import { CourseList } from './course-list';
import { AddCourseDialog } from './add-course-dialog';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { calculateOverallAverage } from '@/lib/calculations';
import { OverviewChart } from './overview-chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExamCalendar } from './exam-calendar';

const initialCourses: Course[] = [
  {
    id: '1',
    name: 'Mathématiques',
    coefficient: 4,
    grades: [
      { id: 'g1', name: 'Examen 1', score: 15, weight: 2 },
      { id: 'g2', name: 'Quiz', score: 12, weight: 1 },
      { id: 'g3', name: 'Devoir', score: 18, weight: 1 },
    ],
  },
  {
    id: '2',
    name: 'Physique',
    coefficient: 3,
    grades: [
      { id: 'g4', name: 'Rapport de labo', score: 17, weight: 1 },
      { id: 'g5', name: 'Examen 1', score: 11, weight: 2 },
    ],
  },
  {
    id: '3',
    name: 'Littérature',
    coefficient: 2,
    grades: [
       { id: 'g6', name: 'Essai', score: 14, weight: 2 },
    ]
  }
];

export function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [targetGpa, setTargetGpa] = useState(16);
  const [events, setEvents] = useState<ExamEvent[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const savedCourses = localStorage.getItem('note-navigator-courses');
    const savedTargetGpa = localStorage.getItem('note-navigator-targetGpa');
    const savedEvents = localStorage.getItem('note-navigator-events');
    if (savedCourses) {
      setCourses(JSON.parse(savedCourses));
    } else {
      setCourses(initialCourses);
    }
    if (savedTargetGpa) {
      setTargetGpa(JSON.parse(savedTargetGpa));
    }
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents).map((e: any) => ({...e, date: new Date(e.date)})));
    }
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('note-navigator-courses', JSON.stringify(courses));
      localStorage.setItem('note-navigator-targetGpa', JSON.stringify(targetGpa));
      localStorage.setItem('note-navigator-events', JSON.stringify(events));
    }
  }, [courses, targetGpa, events, isMounted]);

  const overallAverage = useMemo(() => calculateOverallAverage(courses), [courses]);

  const addCourse = (course: Omit<Course, 'id' | 'grades'>) => {
    const newCourse: Course = { ...course, id: new Date().toISOString(), grades: [] };
    setCourses([...courses, newCourse]);
  };

  const deleteCourse = (courseId: string) => {
    setCourses(courses.filter(c => c.id !== courseId));
  }

  const addGrade = (courseId: string, grade: Omit<Course['grades'][0], 'id'>) => {
    const newGrade = { ...grade, id: new Date().toISOString() };
    const updatedCourses = courses.map(c => c.id === courseId ? { ...c, grades: [...c.grades, newGrade] } : c);
    setCourses(updatedCourses);
  };

  const deleteGrade = (courseId: string, gradeId: string) => {
    const updatedCourses = courses.map(c => c.id === courseId ? { ...c, grades: c.grades.filter(g => g.id !== gradeId) } : c);
    setCourses(updatedCourses);
  };

  const addEvent = (event: Omit<ExamEvent, 'id'>) => {
    const newEvent = { ...event, id: new Date().toISOString() };
    setEvents([...events, newEvent]);
  };

  const deleteEvent = (eventId: string) => {
    setEvents(events.filter(e => e.id !== eventId));
  }

  if (!isMounted) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview">
          <div className="flex justify-center mb-6">
            <TabsList>
              <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
              <TabsTrigger value="calendar">Calendrier</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="overview">
            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <GpaOverview currentGpa={overallAverage} targetGpa={targetGpa} setTargetGpa={setTargetGpa} />
                </div>
                <div className="lg:col-span-2">
                    <OverviewChart courses={courses} />
                </div>
            </div>
            <div className="mt-12 flex justify-between items-center">
              <h2 className="text-2xl font-bold tracking-tight">Mes Cours</h2>
              <AddCourseDialog onAddCourse={addCourse}>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Ajouter un cours
                </Button>
              </AddCourseDialog>
            </div>
            <CourseList 
              courses={courses}
              targetGpa={targetGpa}
              onAddGrade={addGrade}
              onDeleteGrade={deleteGrade}
              onDeleteCourse={deleteCourse}
            />
          </TabsContent>
          <TabsContent value="calendar">
            <ExamCalendar events={events} courses={courses} onAddEvent={addEvent} onDeleteEvent={deleteEvent} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
