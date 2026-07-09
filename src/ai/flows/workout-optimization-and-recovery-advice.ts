'use server';
/**
 * @fileOverview This file implements a Genkit flow that acts as a personal gym coach.
 * It analyzes workout logs and recovery data to provide optimal exercise suggestions,
 * highlight potential personal records, and advise on rest days or recovery strategies.
 *
 * - workoutOptimizationAndRecoveryAdvice - The main function to call the AI for advice.
 * - WorkoutOptimizationAndRecoveryAdviceInput - The input type for the AI.
 * - WorkoutOptimizationAndRecoveryAdviceOutput - The output type from the AI.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WorkoutLogSchema = z.object({
  date: z.string().describe('The date of the workout in YYYY-MM-DD format.'),
  exerciseName: z.string().describe('The name of the exercise.'),
  sets: z.number().describe('Number of sets performed.'),
  reps: z.string().describe('Number of reps per set (e.g., "8-12" for 3 sets, or "5" for 5 sets).'),
  weight: z.number().optional().describe('Weight lifted in kg or lbs.'),
  rpe: z.number().optional().describe('Rate of perceived exertion (1-10).'),
});

const PersonalRecordSchema = z.object({
  exerciseName: z.string().describe('Name of the exercise.'),
  maxWeight: z.number().optional().describe('Max weight lifted for this exercise.'),
  maxReps: z.number().optional().describe('Max reps achieved for this exercise.'),
  dateAchieved: z.string().optional().describe('Date PR was achieved in YYYY-MM-DD format.'),
});

const RecoveryDataSchema = z.object({
  sleepDurationHours: z.number().describe('Hours of sleep in the last 24 hours.'),
  waterIntakeLiters: z.number().describe('Liters of water consumed in the last 24 hours.'),
  activityLevelToday: z.enum(['sedentary', 'moderate', 'active']).describe('User activity level for the day.'),
  caloriesConsumed: z.number().describe('Total calories consumed in the last 24 hours.'),
  proteinConsumedGrams: z.number().describe('Total protein consumed in grams in the last 24 hours.'),
  carbsConsumedGrams: z.number().describe('Total carbohydrates consumed in grams in the last 24 hours.'),
  fatConsumedGrams: z.number().describe('Total fat consumed in grams in the last 24 hours.'),
});

export const WorkoutOptimizationAndRecoveryAdviceInputSchema = z.object({
  workoutLogs: z.array(WorkoutLogSchema).describe('A list of past workout logs.'),
  recoveryData: RecoveryDataSchema.describe('Comprehensive data about the user\'s recent recovery.'),
  personalRecords: z.array(PersonalRecordSchema).optional().describe('An optional list of the user\'s current personal records.'),
});

export type WorkoutOptimizationAndRecoveryAdviceInput = z.infer<typeof WorkoutOptimizationAndRecoveryAdviceInputSchema>;

export const WorkoutOptimizationAndRecoveryAdviceOutputSchema = z.object({
  advice: z.string().describe('Overall summary advice based on the analysis.'),
  optimalExercises: z.array(z.string()).describe('Suggested optimal exercises for the next workout.'),
  potentialPersonalRecords: z.array(z.object({
    exerciseName: z.string().describe('Name of the exercise.'),
    details: z.string().describe('Details about why this exercise is a potential PR opportunity.'),
  })).describe('Exercises where the user might be close to a personal record.'),
  recoverySuggestions: z.array(z.string()).describe('Specific strategies or advice for recovery (e.g., "Increase calories for better recovery", "Consider a rest day").'),
  motivationalMessage: z.string().describe('A motivational message to encourage the user.'),
});

export type WorkoutOptimizationAndRecoveryAdviceOutput = z.infer<typeof WorkoutOptimizationAndRecoveryAdviceOutputSchema>;

export async function workoutOptimizationAndRecoveryAdvice(input: WorkoutOptimizationAndRecoveryAdviceInput): Promise<WorkoutOptimizationAndRecoveryAdviceOutput> {
  return workoutOptimizationAndRecoveryAdviceFlow(input);
}

const workoutOptimizationPrompt = ai.definePrompt({
  name: 'workoutOptimizationPrompt',
  input: { schema: WorkoutOptimizationAndRecoveryAdviceInputSchema },
  output: { schema: WorkoutOptimizationAndRecoveryAdviceOutputSchema },
  prompt: `You are an expert fitness coach for FitCoach AI. Your goal is to help users maximize their training effectiveness and prevent overtraining by analyzing their workout logs and recovery data. Provide actionable advice, highlight achievements, and offer motivational insights.

Analyze the following data:

**Workout Logs:**
{{#if workoutLogs}}
  {{#each workoutLogs}}
    - Date: {{this.date}}, Exercise: {{this.exerciseName}}, Sets: {{this.sets}}, Reps: {{this.reps}}, Weight: {{this.weight}}, RPE: {{this.rpe}}
  {{/each}}
{{else}}
  No workout logs provided.
{{/if}}

**Recovery Data:**
- Sleep Duration: {{recoveryData.sleepDurationHours}} hours
- Water Intake: {{recoveryData.waterIntakeLiters}} liters
- Activity Level Today: {{recoveryData.activityLevelToday}}
- Calories Consumed: {{recoveryData.caloriesConsumed}} kcal
- Protein Consumed: {{recoveryData.proteinConsumedGrams}}g
- Carbs Consumed: {{recoveryData.carbsConsumedGrams}}g
- Fat Consumed: {{recoveryData.fatConsumedGrams}}g

{{#if personalRecords}}
**Personal Records (PRs):**
  {{#each personalRecords}}
    - Exercise: {{this.exerciseName}}, Max Weight: {{this.maxWeight}}, Max Reps: {{this.maxReps}}, Date Achieved: {{this.dateAchieved}}
  {{/each}}
{{/if}}

Based on this information, provide the following:
1.  Overall advice summarizing your findings regarding their training and recovery.
2.  Suggestions for optimal exercises for their next workout, considering recent training and recovery patterns.
3.  Any potential personal records they might be close to achieving, along with specific details (e.g., "You're very close to a new squat PR! Try to increase your working weight by 2.5kg next session.").
4.  Specific recovery strategies or advice, such as suggesting rest days, adjusting nutrition (e.g., "Increase calories for better recovery" if under-eating relative to activity), or improving sleep.
5.  A motivational message.

Respond directly with a JSON object that strictly conforms to the following schema:
```json
{{jsonSchema WorkoutOptimizationAndRecoveryAdviceOutputSchema}}
```
`,
});

const workoutOptimizationAndRecoveryAdviceFlow = ai.defineFlow(
  {
    name: 'workoutOptimizationAndRecoveryAdviceFlow',
    inputSchema: WorkoutOptimizationAndRecoveryAdviceInputSchema,
    outputSchema: WorkoutOptimizationAndRecoveryAdviceOutputSchema,
  },
  async (input) => {
    const { output } = await workoutOptimizationPrompt(input);
    return output!;
  }
);
