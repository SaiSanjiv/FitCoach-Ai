'use server';
/**
 * @fileOverview A Genkit flow that estimates nutritional information for a food item description.
 *
 * - calculateFoodMacros - A function that estimates calories and macros for a given food name.
 * - CalculateFoodMacrosInput - The input type for the flow.
 * - CalculateFoodMacrosOutput - The return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CalculateFoodMacrosInputSchema = z.object({
  foodName: z.string().describe('The name or description of the food (e.g., "A large pepperoni pizza slice" or "200g of boiled rice").'),
});
export type CalculateFoodMacrosInput = z.infer<typeof CalculateFoodMacrosInputSchema>;

const CalculateFoodMacrosOutputSchema = z.object({
  calories: z.number().describe('Estimated total calories.'),
  protein: z.number().describe('Estimated protein in grams.'),
  carbs: z.number().describe('Estimated carbohydrates in grams.'),
  fat: z.number().describe('Estimated fat in grams.'),
  fiber: z.number().describe('Estimated fiber in grams.'),
  sugar: z.number().describe('Estimated sugar in grams.'),
  sodium: z.number().describe('Estimated sodium in milligrams.'),
  cholesterol: z.number().describe('Estimated cholesterol in milligrams.'),
  saturatedFat: z.number().describe('Estimated saturated fat in grams.'),
  rationale: z.string().describe('Short explanation of the estimation (e.g., based on standard serving sizes).'),
});
export type CalculateFoodMacrosOutput = z.infer<typeof CalculateFoodMacrosOutputSchema>;

export async function calculateFoodMacros(input: CalculateFoodMacrosInput): Promise<CalculateFoodMacrosOutput> {
  return calculateFoodMacrosFlow(input);
}

const prompt = ai.definePrompt({
  name: 'calculateFoodMacrosPrompt',
  input: { schema: CalculateFoodMacrosInputSchema },
  output: { schema: CalculateFoodMacrosOutputSchema },
  prompt: `You are a nutrition expert for FitTrack Pro. Your task is to estimate the nutritional content (calories, protein, carbs, fat, fiber, sugar, sodium, cholesterol, saturated fat) for a food item provided by the user.

Input: {{{foodName}}}

Guidelines:
1. If the user specifies a quantity (e.g., "100g", "2 cups"), use that for the calculation.
2. If no quantity is specified, assume a standard single serving size.
3. Provide realistic estimates based on common nutritional databases.
4. If the input is not a food item, return 0 for all values and explain in the rationale.

Return only a JSON object adhering to the schema.`,
});

const calculateFoodMacrosFlow = ai.defineFlow(
  {
    name: 'calculateFoodMacrosFlow',
    inputSchema: CalculateFoodMacrosInputSchema,
    outputSchema: CalculateFoodMacrosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to calculate macros');
    }
    return output;
  }
);
