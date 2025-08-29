"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Course } from '@/types';

interface AddCourseDialogProps {
  children: React.ReactNode;
  onAddCourse: (course: Omit<Course, 'id' | 'grades'>) => void;
}

export function AddCourseDialog({ children, onAddCourse }: AddCourseDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [coefficient, setCoefficient] = useState(1);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Course name is required.');
      return;
    }
    if (coefficient <= 0) {
      setError('Coefficient must be positive.');
      return;
    }
    setError('');
    onAddCourse({ name, coefficient });
    setName('');
    setCoefficient(1);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Course</DialogTitle>
          <DialogDescription>
            Enter the details for your new course.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
              placeholder="e.g. History"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="coefficient" className="text-right">
              Coefficient
            </Label>
            <Input
              id="coefficient"
              type="number"
              value={coefficient}
              onChange={(e) => setCoefficient(parseFloat(e.target.value) || 1)}
              className="col-span-3"
              min="0.5"
              step="0.5"
            />
          </div>
          {error && <p className="text-sm font-medium text-destructive text-center col-span-4">{error}</p>}
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>Save course</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
