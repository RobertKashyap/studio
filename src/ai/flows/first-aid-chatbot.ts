'use server';

/**
 * @fileOverview Provides first aid guidance based on user input, including an emergency disclaimer when necessary.
 *
 * - `getFirstAidGuidance` - A function that takes a health concern and returns first aid guidance.
 * - `FirstAidInput` - The input type for the `getFirstAidGuidance` function.
 * - `FirstAidOutput` - The return type for the `getFirstAidGuidance` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FirstAidInputSchema = z.object({
  healthConcern: z
    .string()
    .describe('The user\u2019s health concern or description of the situation.'),
});
export type FirstAidInput = z.infer<typeof FirstAidInputSchema>;

const FirstAidOutputSchema = z.object({
  guidanceSteps: z.array(z.string()).describe('Step-by-step first aid guidance.'),
  emergencyDisclaimerNeeded: z
    .boolean()
    .describe('Whether an emergency disclaimer is needed based on the health concern.'),
  emergencyDisclaimer: z
    .string()
    .optional()
    .describe('An emergency disclaimer to display to the user.'),
});
export type FirstAidOutput = z.infer<typeof FirstAidOutputSchema>;

const emergencyTool = ai.defineTool({
  name: 'isEmergency',
  description: 'Determines if a health concern requires an emergency disclaimer.',
  inputSchema: z.object({
    healthConcern: z.string().describe('The user health concern.'),
  }),
  outputSchema: z.boolean(),
}, async (input) => {
  // In a real application, this would involve a more sophisticated check.
  // For simplicity, we'll just check if the concern contains certain keywords.
  const emergencyKeywords = ['chest pain', 'breathing difficulty', 'severe bleeding'];
  const isEmergency = emergencyKeywords.some(keyword =>
    input.healthConcern.toLowerCase().includes(keyword)
  );
  return isEmergency;
});

export async function getFirstAidGuidance(input: FirstAidInput): Promise<FirstAidOutput> {
  return firstAidChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'firstAidPrompt',
  input: {schema: FirstAidInputSchema},
  output: {schema: FirstAidOutputSchema},
  tools: [emergencyTool],
  prompt: `You are an AI-powered chatbot providing first aid guidance. A user will describe their health concern, and you will provide step-by-step instructions on how to administer first aid.

  Health Concern: {{{healthConcern}}}

  Based on the health concern provided, determine if an emergency disclaimer is necessary. If the user's health concern indicates a potential emergency (e.g., chest pain, difficulty breathing, severe bleeding), use the isEmergency tool to confirm if a disclaimer should be displayed.

  If the isEmergency tool returns true, include the following emergency disclaimer in the output:

  "This information is not a substitute for professional medical advice. If you are experiencing a medical emergency, please call emergency services immediately."

  Provide clear and concise guidance steps that are easy to follow.
  `, 
});

const firstAidChatbotFlow = ai.defineFlow(
  {
    name: 'firstAidChatbotFlow',
    inputSchema: FirstAidInputSchema,
    outputSchema: FirstAidOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
