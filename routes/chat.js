const express = require('express');
const router = express.Router();
const { chat } = require('../services/gemini');

/**
 * POST /api/chat
 * Body: { message: "user's question", context: { name, currentWeek } }
 */
router.post('/chat', async (req, res) => {
  try {
    // Get data from request body
    const { message, context } = req.body;

    // Validate input
    if (!message || message.trim() === '') {
      return res.status(400).json({ 
        error: 'Message is required' 
      });
    }

    // Call Gemini service
    const response = await chat(message, context);

    // Send response back to app
    res.json({ 
      success: true,
      response: response 
    });

  } catch (error) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      details: error.message 
    });
  }
});

module.exports = router;
