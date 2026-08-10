/**
 * NLP Processor Utility
 * Performs lightweight analysis on messages.
 */

const analyzeMessage = (text) => {
    const analysis = {
        sentiment: 'Neutral',
        isSafe: true,
        flags: []
    };

    const lowerText = text.toLowerCase();

    // 1. Simple Sentiment analysis
    const positiveWords = ['great', 'awesome', 'good', 'happy', 'pleasure', 'excellent', 'thanks'];
    const negativeWords = ['bad', 'poor', 'unhappy', 'slow', 'horrible', 'scam', 'terrible'];

    let posCount = positiveWords.filter(w => lowerText.includes(w)).length;
    let negCount = negativeWords.filter(w => lowerText.includes(w)).length;

    if (posCount > negCount) analysis.sentiment = 'Positive';
    if (negCount > posCount) analysis.sentiment = 'Negative';

    // 2. Safety Check (Anti-Steering / Off-platform contact)
    const safetyPatterns = [
        /[0-9]{10}/, // Phone number
        /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email
        /whatsapp/i,
        /telegram/i,
        /payment outside/i,
        /pay directly/i
    ];

    for (const pattern of safetyPatterns) {
        if (pattern.test(lowerText)) {
            analysis.isSafe = false;
            analysis.flags.push('Potential off-platform contact detected');
            break;
        }
    }

    return analysis;
};

module.exports = { analyzeMessage };
