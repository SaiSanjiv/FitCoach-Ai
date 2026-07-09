'use server';
/**
 * @fileOverview A Genkit flow that generates a weekly fitness progress summary.
 *
 * - generateWeeklySummary - A function that analyzes weekly data and provides insights.
 * - WeeklySummaryInput - The input type for the flow.
 * - WeeklySummaryOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StrengthHighlightSchema = z.object({
  exercise: z.string(),
  bestWeight: z.number(),
});

const WeeklySummaryInputSchema = z.object({
  avgCalories: z.number(),
  proteinAdherence: z.number().describe('Percentage of target achieved (0-100+)'),
  carbsAdherence: z.number().describe('Percentage of target achieved (0-100+)'),
  fatAdherence: z.number().describe('Percentage of target achieved (0-100+)'),
  workoutsCount: z.number(),
  weightChange: z.number().describe('Weight change in kg over the week'),
  strengthHighlights: z.array(StrengthHighlightSchema),
  fitnessGoal: z.string(),
});
export type WeeklySummaryInput = z.infer<typeof WeeklySummaryInputSchema>;

const WeeklySummaryOutputSchema = z.object({
  insight: z.string().describe('A concise, motivational, and professional AI insight about the week.'),
  recommendation: z.string().describe('A specific actionable recommendation for the upcoming week.'),
});
export type WeeklySummaryOutput = z.infer<typeof WeeklySummaryOutputSchema>;

export async function generateWeeklySummary(input: WeeklySummaryInput): Promise<WeeklySummaryOutput> {
  return weeklySummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'weeklySummaryPrompt',
  input: { schema: WeeklySummaryInputSchema },
  output: { schema: WeeklySummaryOutputSchema },
  prompt: `You are FitCoach AI, an elite personal trainer. Analyze the user's progress for the past 7 days.

User Data:
- Goal: {{{fitnessGoal}}}
- Avg Daily Calories: {{{avgCalories}}} kcal
- Macro Adherence: Protein: {{{proteinAdherence}}}%, Carbs: {{{carbsAdherence}}}%, Fats: {{{fatAdherence}}}%
- Workouts Completed: {{{workoutsCount}}}
- Weight Change: {{{weightChange}}} kg
- Strength Highlights: 
{{#each strengthHighlights}}
  * {{{this.exercise}}}: {{{this.bestWeight}}}kg
{{/each}}

Task:
1. Provide a "insight" that summarizes the week's success (e.g., consistency, strength gains).
2. Provide a "recommendation" for next week (e.g., adjust calories, focus on a specific macro, or maintain consistency).

Keep responses professional, encouraging, and data-driven.`,
});

const weeklySummaryFlow = ai.defineFlow(
  {
    name: 'weeklySummaryFlow',
    inputSchema: WeeklySummaryInputSchema,
    outputSchema: WeeklySummaryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate weekly summary');
    }
    return output;
  }
);
