// categorize-ads.ts
'use server';
/**
 * @fileOverview This file defines a Genkit flow for categorizing ads based on their description.
 *
 * The flow uses a language model to analyze the ad description and suggest appropriate categories.
 *
 * @exports {
 *   categorizeAd: (input: CategorizeAdInput) => Promise<CategorizeAdOutput>;
 *   CategorizeAdInput: type representing the input to the categorizeAd function.
 *   CategorizeAdOutput: type representing the output of the categorizeAd function.
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const CategorizeAdInputSchema = z.object({
  description: z.string().describe('The description of the ad.'),
});
export type CategorizeAdInput = z.infer<typeof CategorizeAdInputSchema>;

const CategorizeAdOutputSchema = z.object({
  category: z.string().describe('The predicted category for the ad.'),
  confidence: z.number().describe('The confidence level of the categorization (0-1).'),
});
export type CategorizeAdOutput = z.infer<typeof CategorizeAdOutputSchema>;

export async function categorizeAd(input: CategorizeAdInput): Promise<CategorizeAdOutput> {
  return categorizeAdFlow(input);
}

const categorizeAdPrompt = ai.definePrompt({
  name: 'categorizeAdPrompt',
  input: {schema: CategorizeAdInputSchema},
  output: {schema: CategorizeAdOutputSchema},
  prompt: `Given the following ad description, suggest a category for the ad and a confidence level (0-1) for your suggestion.\n\nAd Description: {{{description}}}\n\nRespond in JSON format with the category and confidence.\n`,
});

const categorizeAdFlow = ai.defineFlow(
  {
    name: 'categorizeAdFlow',
    inputSchema: CategorizeAdInputSchema,
    outputSchema: CategorizeAdOutputSchema,
  },
  async input => {
    const {output} = await categorizeAdPrompt(input);
    return output!;
  }
);
