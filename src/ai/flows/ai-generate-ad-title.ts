// ai-generate-ad-title.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating an ad title based on the ad description.
 *
 * The flow uses a language model to analyze the ad description and suggest a title for the ad.
 *
 * @exports {
 *   generateAdTitle: (input: GenerateAdTitleInput) => Promise<GenerateAdTitleOutput>;
 *   GenerateAdTitleInput: type representing the input to the generateAdTitle function.
 *   GenerateAdTitleOutput: type representing the output of the generateAdTitle function.
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAdTitleInputSchema = z.object({
  description: z.string().describe('The description of the ad.'),
});
export type GenerateAdTitleInput = z.infer<typeof GenerateAdTitleInputSchema>;

const GenerateAdTitleOutputSchema = z.object({
  title: z.string().describe('The generated title for the ad.'),
});
export type GenerateAdTitleOutput = z.infer<typeof GenerateAdTitleOutputSchema>;

export async function generateAdTitle(input: GenerateAdTitleInput): Promise<GenerateAdTitleOutput> {
  return generateAdTitleFlow(input);
}

const generateAdTitlePrompt = ai.definePrompt({
  name: 'generateAdTitlePrompt',
  input: {schema: GenerateAdTitleInputSchema},
  output: {schema: GenerateAdTitleOutputSchema},
  prompt: `Given the following ad description, suggest an engaging title for the ad.\n\nAd Description: {{{description}}}\n\nRespond in JSON format with the title.\n`,
});

const generateAdTitleFlow = ai.defineFlow(
  {
    name: 'generateAdTitleFlow',
    inputSchema: GenerateAdTitleInputSchema,
    outputSchema: GenerateAdTitleOutputSchema,
  },
  async input => {
    const {output} = await generateAdTitlePrompt(input);
    return output!;
  }
);
