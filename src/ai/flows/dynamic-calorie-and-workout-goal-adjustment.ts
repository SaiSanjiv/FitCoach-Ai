'use server';
/**
 * @fileOverview This file implements a Genkit flow for dynamically adjusting calorie and workout goals.
 *
 * - dynamicCalorieAndWorkoutGoalAdjustment - A function that handles the dynamic adjustment process.
 * - DynamicGoalAdjustmentInput - The input type for the dynamicCalorieAndWorkoutGoalAdjustment function.
 * - DynamicGoalAdjustmentOutput - The return type for the dynamicCalorieAndWorkoutGoalAdjustment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DynamicGoalAdjustmentInputSchema = z.object({
  userName: z.string().describe('The name of the user.'),
  currentWeightKg: z.number().describe('The user\'s current body weight in kilograms.').min(1),
  weeklyWeightChangeKg: z
    .number()
    .describe('The change in weight over the last week in kilograms (positive for gain, negative for loss).'),
  fitnessGoal: z
    .enum(['fat_loss', 'lean_bulk', 'muscle_gain', 'maintain_weight'])
    .describe('The user\'s primary fitness goal.'),
  currentDailyCaloriesTarget: z.number().describe('The user\'s current daily calorie target.').min(500),
  currentProteinTargetG: z.number().describe('The user\'s current daily protein target in grams.').min(0),
  currentCarbsTargetG: z.number().describe('The user\'s current daily carbohydrate target in grams.').min(0),
  currentFatTargetG: z.number().describe('The user\'s current daily fat target in grams.').min(0),
});
export type DynamicGoalAdjustmentInput = z.infer<typeof DynamicGoalAdjustmentInputSchema>;

const DynamicGoalAdjustmentOutputSchema = z.object({
  suggestedDailyCaloriesTarget: z.number().describe('The new recommended daily calorie target.'),
  suggestedProteinTargetG: z.number().describe('The new recommended daily protein target in grams.'),
  suggestedCarbsTargetG: z.number().describe('The new recommended daily carbohydrate target in grams.'),
  suggestedFatTargetG: z.number().describe('The new recommended daily fat target in grams.'),
  calorieAdjustmentRationale: z.string().describe('Explanation for the calorie and macro adjustment.'),
  motivationalMessage: z.string().describe('A personalized motivational message for the user.'),
});
export type DynamicGoalAdjustmentOutput = z.infer<typeof DynamicGoalAdjustmentOutputSchema>;

export async function dynamicCalorieAndWorkoutGoalAdjustment(
  input: DynamicGoalAdjustmentInput
): Promise<DynamicGoalAdjustmentOutput> {
  return dynamicGoalAdjustmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicGoalAdjustmentPrompt',
  input: { schema: DynamicGoalAdjustmentInputSchema },
  output: { schema: DynamicGoalAdjustmentOutputSchema },
  prompt: `You are FitCoach AI, an expert nutrition coach. Your goal is to provide intelligent, data-driven adjustments to a user's fitness plan based on weight trends.

Current Data:
- User: {{{userName}}}
- Current Weight: {{{currentWeightKg}}} kg
- Weekly Weight Change: {{{weeklyWeightChangeKg}}} kg
- Fitness Goal: {{{fitnessGoal}}}
- Current Target: {{{currentDailyCaloriesTarget}}} kcal (P: {{{currentProteinTargetG}}}g, C: {{{currentCarbsTargetG}}}g, F: {{{currentFatTargetG}}}g)

Adjustment Logic (STRICT SAFETY RULES):
1. MAX Adjustment: Never adjust by more than ±150 kcal.
2. Directional Logic:
   * Goal: fat_loss
     - If weight change >= 0 kg (stalled): Decrease by 100-150 kcal.
     - If weight change < -0.8 kg (too fast): Increase by 100 kcal.
     - Else: Maintain.
   * Goal: lean_bulk or muscle_gain
     - If weight change <= 0 kg (stalled): Increase by 100-150 kcal.
     - If weight change > 0.5 kg (too fast): Decrease by 100 kcal.
     - Else: Maintain.
   * Goal: maintain_weight
     - If weight change > 0.3 kg: Decrease by 100 kcal.
     - If weight change < -0.3 kg: Increase by 100 kcal.
     - Else: Maintain.

3. Macro Calculation (RE-BALANCING):
   * Protein: STABLE at 1.8g per kg of currentWeightKg.
   * Fats: 25% of NEW suggested calories.
   * Carbs: Remainder of suggested calories (4 kcal/g).
   * Ensure carbs are adjusted first as the primary lever.

Return a JSON object adhering to DynamicGoalAdjustmentOutputSchema.`,
});

const dynamicGoalAdjustmentFlow = ai.defineFlow(
  {
    name: 'dynamicGoalAdjustmentFlow',
    inputSchema: DynamicGoalAdjustmentInputSchema,
    outputSchema: DynamicGoalAdjustmentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
