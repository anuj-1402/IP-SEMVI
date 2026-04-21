import { SYSTEM_PROMPT } from './systemPrompt.js';

/**
 * Builds the messages array for the Groq chat completion call.
 * @param {string} userCommand - Raw natural language input from user
 * @returns {Array<{role: string, content: string}>}
 */
export function buildPrompt(userCommand) {
  return [
    {
      role: 'system',
      content: SYSTEM_PROMPT,
    },
    {
      role: 'user',
      content: userCommand.trim(),
    },
  ];
}
