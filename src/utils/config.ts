import * as vscode from 'vscode';

let extensionContext: vscode.ExtensionContext | null = null;

export function initializeConfiguration(context: vscode.ExtensionContext) {
    extensionContext = context;
}

export function getAiModelConfig() {
    const config = vscode.workspace.getConfiguration('aiTestGenerator');
    return {
        localLlmEnabled: config.get<boolean>('localLlm.enabled', true),
        localLlmApiUrl: config.get<string>('localLlm.apiUrl', 'http://localhost:11434/api/generate').trim(), // Default and trim whitespace
        localLlmModel: config.get<string>('localLlm.model', 'codellama:7b-instruct').trim(), // Default and trim
        targetFrameworks: config.get<string[]>('analysis.targetFrameworks', ['jest', 'playwright', 'supertest']),
    };
}

export function getTestingConfig() {
    const config = vscode.workspace.getConfiguration('aiTestGenerator');
    return {
        testFilePattern: config.get<string>('testing.testFilePattern', '{fileName}.test.{ext}').trim() || '{fileName}.test.{ext}', // Ensure non-empty
        testDirectory: config.get<string>('testing.testDirectory', '__tests__').trim(), // Trim, allow empty string for alongside
    };
}

export function getSecretStorage(): vscode.SecretStorage | undefined {
    return extensionContext?.secrets;
}