import axios from 'axios';
import { logger } from '../../utils/logger';

export async function callLocalLlmApi(
    apiUrl: string,
    model: string,
    prompt: string
): Promise<string | null> {
    logger.log(`Calling Local LLM API: ${apiUrl} with model: ${model}`);

    try {
        const requestData = {
            model: model,
            prompt: prompt,
            stream: false,
            options: {
                // num_predict: 512, // Limit token generation if needed
                // stop: ["\n```", "\n//", "\n<|end|>"], // Add stop sequences if model tends to ramble
            }
        };

        const response = await axios.post(apiUrl, requestData, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 90000 // Increased timeout to 90 seconds
        });

        if (response.data && typeof response.data.response === 'string') {
            // Ollama returns the generated text in the 'response' field for non-streaming
            return response.data.response;
        } else {
            logger.warn('Local LLM API response format unexpected:', response.data);
            throw new Error('API response did not contain expected text data.'); // Throw specific error
        }

    } catch (error: any) {
        logger.error(`Error calling local LLM API at ${apiUrl}:`, error.message);
        let userMessage = `Failed to contact local LLM: ${error.message}`;
        if (axios.isAxiosError(error)) {
            logger.error('Axios error details:', { status: error.response?.status, data: error.response?.data, code: error.code });
            if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
                userMessage = `Connection refused. Is Ollama running and accessible at ${apiUrl}?`;
            } else if (error.response?.status === 404) {
                // Ollama might return 404 if the model isn't found *during* generation sometimes
                userMessage = `Model '${model}' not found or failed during generation on Ollama server. Ensure the model is pulled and the server has enough resources.`;
            } else if (error.response?.data?.error) {
                // Check if Ollama itself sent back an error message
                userMessage = `Ollama server returned an error: ${error.response.data.error}`;
            } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
                userMessage = `Connection to Ollama timed out. The model might be taking too long to respond. Check Ollama server logs.`;
            }
        }
        throw new Error(userMessage); // Re-throw a user-friendly error
    }
}