import * as vscode from 'vscode';
import { handleGenerateTestsCommand, handleGenerateTestForSelectionCommand } from './generateTestsCommand';
import { handleRunTestsCommand } from './runTestsCommand';

export function registerCommands(context: vscode.ExtensionContext) {
    const generateTestsDisposable = vscode.commands.registerCommand(
        'aiTestGenerator.generateTestsForActiveFile',
        async (uri?: vscode.Uri) => {
            const targetUri = uri || vscode.window.activeTextEditor?.document.uri;
            if (targetUri) {
                await handleGenerateTestsCommand(targetUri);
            } else {
                vscode.window.showErrorMessage('No active file selected or found.');
            }
        }
    );

    const generateTestForSelectionDisposable = vscode.commands.registerCommand(
        'aiTestGenerator.generateTestForSelection',
        async () => {
            await handleGenerateTestForSelectionCommand();
        }
    );

    const runTestsDisposable = vscode.commands.registerCommand(
        'aiTestGenerator.runTestsInActiveFile',
        async () => {
            const targetUri = vscode.window.activeTextEditor?.document.uri;
            if (targetUri) {
                await handleRunTestsCommand(targetUri);
            } else {
                vscode.window.showErrorMessage('No active file to run tests for.');
            }
        }
    );

    context.subscriptions.push(
        generateTestsDisposable,
        generateTestForSelectionDisposable,
        runTestsDisposable
    );
}