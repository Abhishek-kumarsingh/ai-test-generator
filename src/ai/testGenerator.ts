import * as vscode from 'vscode';
import { getAiModelConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { buildPrompt } from './promptBuilder';
import { callLocalLlmApi } from './providers/localLlmProvider';
import { cleanLLMResponse } from './responseCleaner';


export async function generateTestsWithAI(
    codeBlock: string,
    structureType: string,
    fullContextCode?: string
): Promise<string | null> {

    const config = getAiModelConfig();

    if (config.localLlmEnabled && config.localLlmApiUrl && config.localLlmModel) {
        logger.log(`Generating test using local LLM: ${config.localLlmModel} at ${config.localLlmApiUrl}`);
        const prompt = buildPrompt(codeBlock, structureType, fullContextCode, config.targetFrameworks, "local", config.localLlmModel);

        if (!prompt) {
            logger.error('Failed to build prompt for local LLM.');
            return null;
        }

        try {
            const rawGeneratedCode = await callLocalLlmApi(
                config.localLlmApiUrl,
                config.localLlmModel,
                prompt
            );

            if (rawGeneratedCode) {
                logger.log('Successfully received response from local LLM.');
                // Clean the response
                const cleanedCode = cleanLLMResponse(rawGeneratedCode);
                if (!cleanedCode) {
                    logger.warn('LLM response was empty after cleaning.');
                    vscode.window.showWarningMessage('AI returned an empty response.');
                    return null;
                }
                return cleanedCode;
            } else {
                logger.warn('Local LLM returned an empty or invalid response.');
                vscode.window.showWarningMessage('AI returned an empty response.');
                return null;
            }
        } catch (error: any) {
            logger.error('Error calling local LLM API:', error);
            // Error message now includes check details from provider
            vscode.window.showErrorMessage(`Failed to generate test via local LLM: ${error.message}`);
            return null;
        }
    } else {
        logger.warn('Local LLM is not enabled or configured in settings.');
        vscode.window.showWarningMessage('AI Test Generation requires a configured AI provider. Please check extension settings (Enable and configure Local LLM).');
        return null;
    }
}