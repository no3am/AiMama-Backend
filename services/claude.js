// Import Anthropic SDK
const Anthropic = require('@anthropic-ai/sdk');

// Initialize Anthropic with your API key
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Send a message to Claude and get a response
 * @param {string|Array} userMessage - The user's question (string) or conversation history (array of messages)
 * @param {object} context - User profile and pregnancy data
 * @returns {Promise<string>} - AI response
 */
async function chat(userMessage, context = {}) {
  try {
    // Build the system prompt (AI's personality and instructions)
    const systemPrompt = `You are a supportive, knowledgeable pregnancy assistant for an app called AiMama.

Your role:
- Answer pregnancy-related questions with warmth and accuracy
- Provide evidence-based information
- Be encouraging and empathetic
- Use a conversational, friendly tone

Important rules:
- Always remind users to consult their healthcare provider for medical concerns
- Never provide specific medical diagnoses
- Be honest if you don't know something
- Keep responses concise but helpful (2-3 paragraphs max)

${context.currentWeek ? `The user is currently in week ${context.currentWeek} of pregnancy.` : ''}
${context.name ? `The user's name is ${context.name}.` : ''}`;

    // Handle conversation history
    let messagesToSend;
    if (Array.isArray(userMessage)) {
      // Conversation history provided - use last 10 messages to stay within token limits
      messagesToSend = userMessage.slice(-10);
    } else {
      // Single message provided (backward compatibility)
      messagesToSend = [{ role: 'user', content: userMessage }];
    }

    // Call Claude API
    const message = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022', // Fast, affordable, great quality
      max_tokens: 500,
      system: systemPrompt,
      messages: messagesToSend,
    });

    return message.content[0].text;

  } catch (error) {
    console.error('Claude API error:', {
      message: error.message,
      status: error.status,
      type: error.type,
      timestamp: new Date().toISOString(),
    });
    throw new Error('Failed to get AI response');
  }
}

// Export the chat function so other files can use it
module.exports = { chat };
