import { Router } from 'express';
import { getAnimationConfig } from '../ai/animationService.js';

const router = Router();

/**
 * POST /parse
 * Body: { command: string }
 * Returns: animation config JSON from Groq
 */
router.post('/', async (req, res) => {
  const { command } = req.body;

  // ── Validation ────────────────────────────────────────────────
  if (!command || typeof command !== 'string') {
    return res.status(400).json({
      error: 'Missing required field: command (string)',
    });
  }

  const trimmed = command.trim();
  if (trimmed.length === 0) {
    return res.status(400).json({ error: 'Command cannot be empty.' });
  }
  if (trimmed.length > 500) {
    return res.status(400).json({ error: 'Command too long (max 500 characters).' });
  }

  // ── AI Processing ─────────────────────────────────────────────
  console.log(`\n📥 Command received: "${trimmed}"`);

  try {
    const config = await getAnimationConfig(trimmed);
    console.log(`✅ Config generated for: "${trimmed}"`);
    return res.status(200).json(config);
  } catch (err) {
    console.error(`❌ Error processing command: ${err.message}`);
    return res.status(500).json({
      error: 'Failed to generate animation config.',
      details: process.env.NODE_ENV !== 'production' ? err.message : undefined,
    });
  }
});

export default router;
