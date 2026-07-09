'use server';
/**
 * @fileOverview A Genkit flow that provides intelligent, personalized diet suggestions
 * based on the user's logged diet data, comparing it against their daily targets.
 *
 * - intelligentDietSuggestions - A function that handles generating diet suggestions.
 * - IntelligentDietSuggestionsInput - The input type for the intelligentDietSuggestions function.
 * - IntelligentDietSuggestionsOutput - The return type for the intelligentDietSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntelligentDietSuggestionsInputSchema = z.object({
  dailyCaloriesTarget: z.number().describe('The user\'s daily target for calorie intake.'),
  proteinTargetGrams: z.number().describe('The user\'s daily target for protein intake in grams.'),
  carbsTargetGrams: z.number().describe('The user\'s daily target for carbohydrate intake in grams.'),
  fatTargetGrams: z.number().describe('The user\'s daily target for fat intake in grams.'),
  caloriesConsumed: z.number().describe('The user\'s total calorie consumption so far today.'),
  proteinConsumedGrams: z.number().describe('The user\'s total protein consumption so far today in grams.'),
  carbsConsumedGrams: z.number().describe('The user\'s total carbohydrate consumption so far today in grams.'),
  fatConsumedGrams: z.number().describe('The user\'s total fat consumption so far today in grams.'),
  fitnessGoal: z.string().describe('The user\'s primary fitness goal (e.g., "fat_loss", "lean_bulk", "muscle_gain", "maintain_weight").'),
  workoutToday: z.boolean().describe('Indicates if the user has a workout scheduled or performed today.'),
  currentWeightKg: z.number().describe('The user\'s current body weight in kilograms.'),
});
export type IntelligentDietSuggestionsInput = z.infer<typeof IntelligentDietSuggestionsInputSchema>;

const IntelligentDietSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of personalized diet suggestions.'),
});
export type IntelligentDietSuggestionsOutput = z.infer<typeof IntelligentDietSuggestionsOutputSchema>;

export async function intelligentDietSuggestions(input: IntelligentDietSuggestionsInput): Promise<IntelligentDietSuggestionsOutput> {
  return intelligentDietSuggestionsFlow(input);
}

const intelligentDietSuggestionsPrompt = ai.definePrompt({
  name: 'intelligentDietSuggestionsPrompt',
  input: {schema: IntelligentDietSuggestionsInputSchema},
  output: {schema: IntelligentDietSuggestionsOutputSchema},
  prompt: `You are a fitness coach for FitTrack Pro. Provide 2-3 extremely short, punchy insights.

STRICT RULES:
1. MAX 5-12 words per insight.
2. 1-2 short sentences only.
3. Be direct and simple. No technical jargon.
4. Focus on the most important macro or calorie gap.

Data:
- Goal: {{{fitnessGoal}}}
- Target: {{{dailyCaloriesTarget}}} kcal (P:{{{proteinTargetGrams}}}g, C:{{{carbsTargetGrams}}}g, F:{{{fatTargetGrams}}}g)
- Eaten: {{{caloriesConsumed}}} kcal (P:{{{proteinConsumedGrams}}}g, C:{{{carbsConsumedGrams}}}g, F:{{{fatConsumedGrams}}}g)
- Workout today: {{#if workoutToday}}Yes{{else}}No{{/if}}

Examples of desired style:
- "Protein low — add a chicken breast or shake."
- "Great progress! You are hitting all targets."
- "Calories high — skip snacks for the rest of today."
- "Carbs needed for your workout. Eat some fruit."

Return a JSON array of strings.`,
});

const intelligentDietSuggestionsFlow = ai.defineFlow(
  {
    name: 'intelligentDietSuggestionsFlow',
    inputSchema: IntelligentDietSuggestionsInputSchema,
    outputSchema: IntelligentDietSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await intelligentDietSuggestionsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate suggestions');
    }
    return output;
  }
);
