import { logger } from "../utils/logger";

/**
 * Cleans the raw response from the LLM to extract only the code block.
 * Handles markdown code fences and potentially other unwanted text.
 *
 * @param rawResponse The raw string response from the LLM.
 * @returns The cleaned code string, or null if no code block is found.
 */
export function cleanLLMResponse(rawResponse: string): string | null {
    if (!rawResponse || typeof rawResponse !== 'string' || rawResponse.trim() === '') {
        logger.warn('Raw LLM response is empty or not a string.');
        return null;
    }

    let cleanedCode = rawResponse.trim();

    // 1. Remove Markdown code fences (```typescript ... ``` or ```javascript ... ``` or just ``` ... ```)
    const codeBlockRegex = /```(?:typescript|javascript)?\s*([\s\S]*?)\s*```/;
    const match = cleanedCode.match(codeBlockRegex);

    if (match && match[1]) {
        // Found a fenced code block, extract its content
        cleanedCode = match[1].trim();
        logger.log('Extracted code from markdown fence.');
    } else {
        // No fence found, assume the entire response is code, but log a warning
        // unless it looks like pure code already (heuristic: starts with common keywords)
        if (!cleanedCode.match(/^(import|const|let|var|describe|it|test|function|class|\/\/| L\/\*)/)) {
            logger.warn('LLM response did not contain standard markdown code fences. Using raw response.');
        } else {
            logger.log('Response seems to be code without fences.');
        }
    }

    // 2. Remove common leading/trailing conversational text (if fences weren't present or failed)
    //    These are heuristics and might need adjustment.
    const commonPhrases = [
        "Here is the test code:",
        "Here's the generated test code:",
        "Okay, here is the Jest test:",
        "Certainly, here is the code:",
        "```typescript", // Handle cases where closing fence is missing
        "```javascript",
        "```",
        // Add more phrases as observed from model behavior
    ];
    for (const phrase of commonPhrases) {
        if (cleanedCode.startsWith(phrase)) {
            cleanedCode = cleanedCode.substring(phrase.length).trim();
            logger.log(`Removed leading phrase: "${phrase}"`);
        }
        // Could add trailing phrase removal too if needed
    }


    if (cleanedCode.length === 0) {
        logger.warn('Cleaned LLM response resulted in an empty string.');
        return null;
    }

    return cleanedCode;
}