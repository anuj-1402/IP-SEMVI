import { groq } from './groqClient.js';
import { buildPrompt } from './promptBuilder.js';
import { parseGroqResponse } from './responseParser.js';

/**
 * Sends a natural language command to Groq and returns
 * a fully sanitized animation configuration object.
 *
 * @param {string} command - User's natural language input
 * @returns {Promise<object>} Sanitized animation config
 */
export async function getAnimationConfig(command) {
  const messages = buildPrompt(command);

  let completion;
  try {
    completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,      // slight creativity for aesthetic choices
      max_tokens: 1024,
      response_format: { type: 'json_object' }, // force valid JSON output
    });
  } catch (err) {
    // Re-throw with cleaner message
    throw new Error(`Groq API error: ${err.message}`);
  }

  const rawContent = completion.choices?.[0]?.message?.content;
  if (!rawContent) {
    throw new Error('Groq returned an empty response.');
  }

  // Log token usage in dev
  if (process.env.NODE_ENV !== 'production') {
    const usage = completion.usage;
    console.log(`   🤖 Groq tokens — prompt: ${usage?.prompt_tokens}, completion: ${usage?.completion_tokens}`);
  }

  return parseGroqResponse(rawContent);
}
