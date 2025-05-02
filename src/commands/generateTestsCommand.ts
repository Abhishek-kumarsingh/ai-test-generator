import * as vscode from 'vscode';
import { analyzeCode } from '../analysis/analyzer';
import { generateTestsWithAI } from '../ai/testGenerator';
import { saveGeneratedTests } from '../utils/filesystem';
import { logger } from '../utils/logger';
import { updateStatusBar } from '../ui/statusBar';

export async function handleGenerateTestsCommand(fileUri: vscode.Uri) {
    logger.log(`Generating tests for: ${fileUri.fsPath}`);
    updateStatusBar('loading~spin', 'AI: Analyzing...');

    try {
        const document = await vscode.workspace.openTextDocument(fileUri);
        const code = document.getText();
        const analysisResults = await analyzeCode(code, fileUri.fsPath);

        if (!analysisResults || analysisResults.length === 0) {
            vscode.window.showInformationMessage('No testable code structures found in this file.');
            updateStatusBar('testing-error-icon', 'AI: No structures found');
            return;
        }
        logger.log(`Analysis found ${analysisResults.length} potential test targets.`);
        updateStatusBar('loading~spin', 'AI: Generating via LLM...');

        // Simplified: Generate one test block for the first detected structure
        const generatedTestCode = await generateTestsWithAI(analysisResults[0].codeBlock, analysisResults[0].type, code);

        if (!generatedTestCode) {
            vscode.window.showErrorMessage('AI failed to generate test code.');
            updateStatusBar('testing-error-icon', 'AI: Generation failed');
            return;
        }
        logger.log('AI generated test code successfully.');
        updateStatusBar('loading~spin', 'AI: Saving tests...');

        const testFilePath = await saveGeneratedTests(fileUri, generatedTestCode);

        if (testFilePath) {
            vscode.window.showInformationMessage(`Tests generated and saved to: ${testFilePath}`);
            updateStatusBar('testing-passed-icon', 'AI: Tests Generated');
        } else {
            updateStatusBar('testing-error-icon', 'AI: Save failed');
        }

    } catch (error: any) {
        logger.error('Error generating tests:', error);
        vscode.window.showErrorMessage(`Failed to generate tests: ${error.message}`);
        updateStatusBar('testing-error-icon', 'AI: Error');
    }
}

export async function handleGenerateTestForSelectionCommand() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showInformationMessage('No active editor found.');
        return;
    }
    const selection = editor.selection;
    const selectedText = editor.document.getText(selection);

    if (!selectedText) {
        vscode.window.showInformationMessage('No text selected.');
        return;
    }
    logger.log(`Generating test for selection: ${selectedText.substring(0, 50)}...`);
    updateStatusBar('loading~spin', 'AI: Generating for selection...');

    try {
        const structureType = 'function'; // Basic assumption
        const generatedTestCode = await generateTestsWithAI(selectedText, structureType, editor.document.getText());

        if (!generatedTestCode) {
            vscode.window.showErrorMessage('AI failed to generate test code for selection.');
            updateStatusBar('testing-error-icon', 'AI: Generation failed');
            return;
        }
        logger.log('AI generated test code for selection successfully.');

        const testFilePath = await saveGeneratedTests(editor.document.uri, generatedTestCode, true);

        if (testFilePath) {
            vscode.window.showInformationMessage(`Test for selection generated and saved to: ${testFilePath}`);
            updateStatusBar('testing-passed-icon', 'AI: Test Generated');
        } else {
            updateStatusBar('testing-error-icon', 'AI: Save failed');
        }

    } catch (error: any) {
        logger.error('Error generating test for selection:', error);
        vscode.window.showErrorMessage(`Failed to generate test for selection: ${error.message}`);
        updateStatusBar('testing-error-icon', 'AI: Error');
    }
}