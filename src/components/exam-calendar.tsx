"use client";

import { useState } from 'react';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { ExamEvent, Course } from '@/types';

interface ExamCalendarProps {
  events: ExamEvent[];
  courses: Course[];
  onAddEvent: (event: Omit<ExamEvent, 'id'>) => void;
  onDeleteEvent: (eventId: string) => void;
}

export function ExamCalendar({ events, courses, onAddEvent, onDeleteEvent }: ExamCalendarProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState<string | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleAddEvent = () => {
    if (title && date) {
      onAddEvent({ title, date, courseId });
      setTitle('');
      setCourseId(null);
      setPopoverOpen(false);
    }
  };

  const selectedDayEvents = date ? events.filter(event => format(event.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) : [];
  const courseMap = new Map(courses.map(c => [c.id, c]));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <Card className="md:col-span-2 shadow-lg">
        <CardHeader>
          <CardTitle>Calendrier des évaluations</CardTitle>
          <CardDescription>Visualisez vos prochains examens et devoirs.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border p-4"
            locale={fr}
            components={{
              DayContent: ({ date }) => {
                const dayEvents = events.filter(
                  (event) => format(event.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                );
                return (
                  <div className="relative h-full w-full">
                    <span className="relative z-10">{format(date, 'd')}</span>
                    {dayEvents.length > 0 && (
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex space-x-0.5">
                        {dayEvents.slice(0, 3).map((event, i) => (
                           <div key={i} className="h-1.5 w-1.5 rounded-full bg-primary" />
                        ))}
                      </div>
                    )}
                  </div>
                );
              },
            }}
          />
        </CardContent>
      </Card>
      
      <div className="space-y-6">
         <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Ajouter un événement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Titre de l'événement (ex: DS de Maths)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                  {date ? format(date, 'PPP', { locale: fr }) : <span>Choisir une date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => {
                    setDate(d);
                    setPopoverOpen(false);
                  }}
                  initialFocus
                  locale={fr}
                />
              </PopoverContent>
            </Popover>
            <Select onValueChange={(value) => setCourseId(value === 'none' ? null : value)} value={courseId || 'none'}>
              <SelectTrigger>
                <SelectValue placeholder="Associer à un cours (optionnel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Aucun cours</SelectItem>
                {courses.map(course => (
                  <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAddEvent} className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" />
              Ajouter
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
             <CardTitle>Événements du {date ? format(date, 'd MMMM', { locale: fr }) : 'jour'}</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDayEvents.length > 0 ? (
              <ul className="space-y-2">
                {selectedDayEvents.map(event => (
                  <li key={event.id} className="flex justify-between items-center text-sm p-2 bg-secondary rounded-md">
                    <div>
                      <p className="font-medium">{event.title}</p>
                      {event.courseId && courseMap.has(event.courseId) && (
                        <p className="text-xs text-muted-foreground">{courseMap.get(event.courseId)?.name}</p>
                      )}
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => onDeleteEvent(event.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground text-center">Aucun événement pour cette date.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
