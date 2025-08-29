"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Course } from '@/types';
import { calculateCourseAverage } from '@/lib/calculations';

interface OverviewChartProps {
    courses: Course[];
}

export function OverviewChart({ courses }: OverviewChartProps) {
    const chartData = courses.map(course => ({
        name: course.name.length > 15 ? course.name.substring(0, 12) + '...' : course.name,
        Average: parseFloat(calculateCourseAverage(course.grades).toFixed(2)),
    })).filter(c => c.Average > 0);

    return (
        <Card className="shadow-lg h-full">
            <CardHeader>
                <CardTitle>Course Performance</CardTitle>
                <CardDescription>A comparison of your average in each course.</CardDescription>
            </CardHeader>
            <CardContent>
                {chartData.length > 0 ? (
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} angle={-30} textAnchor="end" height={50} />
                                <YAxis domain={[0, 20]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        borderColor: 'hsl(var(--border))',
                                        borderRadius: 'var(--radius)'
                                    }}
                                    cursor={{ fill: 'hsl(var(--secondary))' }}
                                />
                                <Bar dataKey="Average" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        <p>Add grades to see your performance chart.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
