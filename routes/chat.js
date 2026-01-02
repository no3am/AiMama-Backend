const express = require('express');
const router = express.Router();
const { chat } = require('../services/claude');

// Get chatLimiter from parent app (will be passed when mounting)
let chatLimiter;

// Set the limiter (called from server.js)
router.setChatLimiter = (limiter) => {
  chatLimiter = limiter;
};

/**
 * POST /api/chat
 * Body: { message: "user's question", context: { name, currentWeek } }
 */
router.post('/chat', (req, res, next) => {
  // Apply chat-specific rate limiting if available
  if (chatLimiter) {
    return chatLimiter(req, res, () => handleChat(req, res));
  }
  handleChat(req, res);
});

async function handleChat(req, res) {
  const startTime = Date.now();
  
  try {
    // Get data from request body
    const { message, context } = req.body;

    // Validate input
    if (!message || message.trim() === '') {
      console.warn('Chat request rejected: Empty message', {
        ip: req.ip,
        timestamp: new Date().toISOString(),
      });
      return res.status(400).json({ 
        error: 'Message is required' 
      });
    }

    // Log chat request
    console.log('Chat request received:', {
      messageLength: message.length,
      hasContext: !!context,
      week: context?.currentWeek,
      ip: req.ip,
      timestamp: new Date().toISOString(),
    });

    // Call Claude service
    const response = await chat(message, context);

    // Log successful response
    const duration = Date.now() - startTime;
    console.log('Chat request completed:', {
      duration: `${duration}ms`,
      responseLength: response.length,
      timestamp: new Date().toISOString(),
    });

    // Send response back to app
    res.json({ 
      success: true,
      response: response 
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    console.error('Chat endpoint error:', {
      error: error.message,
      stack: error.stack,
      duration: `${duration}ms`,
      ip: req.ip,
      timestamp: new Date().toISOString(),
    });
    
    res.status(500).json({ 
      error: 'Failed to process message',
      details: process.env.NODE_ENV === 'production' 
        ? 'Please try again later' 
        : error.message
    });
  }
}

module.exports = router;
