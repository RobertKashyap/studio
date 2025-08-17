'use server';

/**
 * @fileOverview An AI agent that summarizes a user's health details and provides personalized lifestyle recommendations.
 *
 * - generateMedicalProfile - A function that generates the medical profile and recommendations.
 * - MedicalProfileInput - The input type for the generateMedicalProfile function.
 * - MedicalProfileOutput - The return type for the generateMedicalProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MedicalProfileInputSchema = z.object({
  name: z.string().describe('The patient\'s full name.'),
  age: z.number().describe('The patient\'s age in years.'),
  gender: z.string().describe('The patient\'s gender.'),
  medicalHistory: z
    .string()
    .describe('A detailed history of the patient\'s medical conditions.'),
  currentMedications: z
    .string()
    .describe('A list of the patient\'s current medications.'),
  lifestyle: z
    .string()
    .describe('Details about the patient\'s lifestyle, including diet and exercise habits.'),
});
export type MedicalProfileInput = z.infer<typeof MedicalProfileInputSchema>;

const MedicalProfileOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the patient\'s medical profile.'),
  recommendations: z
    .string()
    .describe('Personalized lifestyle recommendations for the patient.'),
});
export type MedicalProfileOutput = z.infer<typeof MedicalProfileOutputSchema>;

const shouldRecommendLifestyleChanges = ai.defineTool({
  name: 'shouldRecommendLifestyleChanges',
  description: 'Determines whether lifestyle recommendations are appropriate based on the medical profile.',
  inputSchema: z.object({
    medicalHistory: z
      .string()
      .describe('A detailed history of the patient\'s medical conditions.'),
    lifestyle: z
      .string()
      .describe('Details about the patient\'s lifestyle, including diet and exercise habits.'),
  }),
  outputSchema: z.boolean(),
},
async (input) => {
  // Implement the logic to decide whether to recommend lifestyle changes
  // based on medical history and lifestyle.
  // For simplicity, let's assume we recommend changes if the lifestyle is not healthy.
  return !input.lifestyle.includes('healthy');
}
);


export async function generateMedicalProfile(
  input: MedicalProfileInput
): Promise<MedicalProfileOutput> {
  return generateMedicalProfileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'medicalProfilePrompt',
  input: {schema: MedicalProfileInputSchema},
  output: {schema: MedicalProfileOutputSchema},
  tools: [shouldRecommendLifestyleChanges],
  prompt: `You are an AI assistant specialized in summarizing medical information and providing basic lifestyle recommendations.

  Based on the following patient details, create a concise medical profile summary and offer personalized lifestyle recommendations.

  Patient Details:
  Name: {{{name}}}
  Age: {{{age}}}
  Gender: {{{gender}}}
  Medical History: {{{medicalHistory}}}
  Current Medications: {{{currentMedications}}}
  Lifestyle: {{{lifestyle}}}

  Instructions:
  1. Summarize the patient's medical history, current medications, and lifestyle into a brief medical profile.
  2. Use the shouldRecommendLifestyleChanges tool to determine if lifestyle recommendations are appropriate.
  3. If the tool indicates that recommendations are appropriate, provide 2-3 basic, actionable lifestyle recommendations tailored to the patient's needs.
  4.  If the tool indicates that recommendations are not appropriate, respond that the patient's lifestyle is already healthy.
  5. Do not provide medical advice, and always recommend consulting with a healthcare professional for further guidance.

  Output the summary and recommendations in the following format:
  Summary: [Medical profile summary]
  Recommendations: [Personalized lifestyle recommendations]`,  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const generateMedicalProfileFlow = ai.defineFlow(
  {
    name: 'generateMedicalProfileFlow',
    inputSchema: MedicalProfileInputSchema,
    outputSchema: MedicalProfileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
