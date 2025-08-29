import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface GpaOverviewProps {
  currentGpa: number;
  targetGpa: number;
  setTargetGpa: (value: number) => void;
}

export function GpaOverview({ currentGpa, targetGpa, setTargetGpa }: GpaOverviewProps) {
  const progressValue = targetGpa > 0 ? (currentGpa / targetGpa) * 100 : 0;
  
  let gpaColorClass = 'text-red-500';
  if(currentGpa >= targetGpa) gpaColorClass = 'text-green-500';
  else if (currentGpa >= targetGpa - 2) gpaColorClass = 'text-yellow-500';

  return (
    <Card className="shadow-lg h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Moyenne Générale</span>
            <Target className="h-5 w-5 text-muted-foreground" />
        </CardTitle>
        <CardDescription>Votre situation académique actuelle.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-center text-center">
          <p className={`text-6xl font-bold transition-colors duration-300 ${gpaColorClass}`}>{currentGpa.toFixed(2)}</p>
          <span className="text-2xl text-muted-foreground">/ 20</span>
        </div>
        
        <Progress value={progressValue} className="h-3" />
        
        <div className="space-y-2">
            <Label htmlFor="target-gpa" className="text-sm font-medium">Moyenne Cible</Label>
            <Input 
              id="target-gpa"
              type="number" 
              value={targetGpa}
              onChange={(e) => setTargetGpa(parseFloat(e.target.value) || 0)}
              className="w-full h-9"
              min="0"
              max="20"
              step="0.5"
            />
          </div>
      </CardContent>
    </Card>
  );
}
