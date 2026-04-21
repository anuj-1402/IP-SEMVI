import Groq from 'groq-sdk';

if (!process.env.GROQ_API_KEY) {
  console.error('❌  GROQ_API_KEY is not set in your .env file!');
  process.exit(1);
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});
