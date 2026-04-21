import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Sends a natural language command to the backend and returns
 * the AI-generated animation config.
 * @param {string} command
 * @returns {Promise<object>} animation config
 */
export async function parseCommand(command) {
  const response = await axios.post(
    `${API_URL}/parse`,
    { command },
    { timeout: 20000 } // 20s for Groq response
  );
  return response.data;
}
