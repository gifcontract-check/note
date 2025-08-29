// This file calculates the predicted minimum grade needed on the next assignment to reach a target GPA.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * @fileOverview Predicts the minimum grade needed on the next assignment to reach a target GPA.
 *
 * - predictNextGrade - A function that handles the grade prediction process.
 * - PredictNextGradeInput - The input type for the predictNextGrade function.
 * - PredictNextGradeOutput - The return type for the predictNextGrade function.
 */

const PredictNextGradeInputSchema = z.object({
  courseName: z.string().describe('The name of the course.'),
  currentGpa: z.number().describe('The current GPA in the course.'),
  targetGpa: z.number().describe('The target GPA for the course.'),
  assignmentWeight: z.number().describe('The weight of the next assignment (0 to 1).'),
});
export type PredictNextGradeInput = z.infer<typeof PredictNextGradeInputSchema>;

const PredictNextGradeOutputSchema = z.object({
  predictedGrade: z
    .number()
    .describe(
      'The minimum grade needed on the next assignment to reach the target GPA (0 to 100).' + 
      'Return -1 if not possible to reach the target gpa with a grade <= 100'
    ),
});
export type PredictNextGradeOutput = z.infer<typeof PredictNextGradeOutputSchema>;

export async function predictNextGrade(input: PredictNextGradeInput): Promise<PredictNextGradeOutput> {
  return predictNextGradeFlow(input);
}

const predictNextGradePrompt = ai.definePrompt({
  name: 'predictNextGradePrompt',
  input: {
    schema: PredictNextGradeInputSchema,
  },
  output: {
    schema: PredictNextGradeOutputSchema,
  },
  prompt: `You are a helpful AI assistant that calculates the minimum grade needed on the next assignment to reach a target GPA.

  Course Name: {{{courseName}}}
  Current GPA: {{{currentGpa}}}
  Target GPA: {{{targetGpa}}}
  Assignment Weight: {{{assignmentWeight}}}

  Calculate the minimum grade (between 0 and 100) needed on the next assignment to reach the target GPA. Return -1 if not possible to reach the target gpa with a grade <= 100.  The assignment has a weight of {{{assignmentWeight}}}.

  Return the answer in the format: { "predictedGrade": grade }.
  Do not return anything else.`,
});

const predictNextGradeFlow = ai.defineFlow(
  {
    name: 'predictNextGradeFlow',
    inputSchema: PredictNextGradeInputSchema,
    outputSchema: PredictNextGradeOutputSchema,
  },
  async input => {
    const {output} = await predictNextGradePrompt(input);
    return output!;
  }
);
