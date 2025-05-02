import * as vscode from 'vscode';
import { logger } from '../utils/logger';
import { runTests } from '../testRunner/runner';
import { updateStatusBar } from '../ui/statusBar';
import * as path from 'path';
import { getTestingConfig } from '../utils/config';


// Helper to find potential test files (very basic)
async function findTestFile(sourceFileUri: vscode.Uri): Promise<string | null> {
    const config = getTestingConfig();
    const sourcePath = sourceFileUri.fsPath;
    const sourceDir = path.dirname(sourcePath);
    const sourceFileName = path.basename(sourcePath);
    const sourceExt = path.extname(sourceFileName);
    const baseName = sourceFileName.replace(sourceExt, '');

    const testFileName = config.testFilePattern
        .replace('{fileName}', baseName)
        .replace('{ext}', sourceExt.substring(1));

    const testDir = config.testDirectory ? path.join(sourceDir, config.testDirectory) : sourceDir;
    const potentialTestPath = path.join(testDir, testFileName);

    try {
        await vscode.workspace.fs.stat(vscode.Uri.file(potentialTestPath));
        return potentialTestPath; // File exists
    } catch {
        // Try looking alongside source if testDir was specified but file not found there
        if (config.testDirectory) {
            const alongsidePath = path.join(sourceDir, testFileName);
            try {
                await vscode.workspace.fs.stat(vscode.Uri.file(alongsidePath));
                return alongsidePath;
            } catch { /* ignore */ }
        }
        return null; // File doesn't exist
    }
}


export async function handleRunTestsCommand(sourceFileUri: vscode.Uri) {
    logger.log(`Attempting to run tests related to: ${sourceFileUri.fsPath}`);
    updateStatusBar('loading~spin', 'AI: Running tests...');

    try {
        const testFilePath = await findTestFile(sourceFileUri);

        if (!testFilePath) {
            vscode.window.showWarningMessage(`No corresponding test file found for ${path.basename(sourceFileUri.fsPath)}.`);
            updateStatusBar('testing-error-icon', 'AI: No test file');
            return;
        }

        logger.log(`Found potential test file: ${testFilePath}`);

        // TODO: Determine which test runner command to use more intelligently
        // Check package.json, framework detection etc.
        let testCommand = '';
        if (testFilePath.includes('playwright')) { // Very basic check
            testCommand = `npx playwright test "${testFilePath}"`;
        } else { // Assume Jest otherwise
            testCommand = `npx jest "${testFilePath}"`;
        }

        const workspaceFolder = vscode.workspace.getWorkspaceFolder(sourceFileUri);
        const cwd = workspaceFolder?.uri.fsPath;

        const result = await runTests(testCommand, cwd);

        if (result.success) {
            vscode.window.showInformationMessage(`Tests ran successfully.`);
            updateStatusBar('testing-passed-icon', 'AI: Tests Passed');
            logger.log(`Test execution successful for ${testFilePath}.`);
            logger.log('Output:\n' + result.output); // Log output on success too
        } else {
            vscode.window.showErrorMessage(`Tests failed. Check output channel.`);
            updateStatusBar('testing-error-icon', 'AI: Tests Failed');
            logger.warn(`Test execution failed for ${testFilePath}.`);
            logger.warn('Output:\n' + result.output); // Log output on failure
            logger.show(); // Show output channel on failure
        }

    } catch (error: any) {
        logger.error('Error running tests:', error);
        vscode.window.showErrorMessage(`Failed to run tests: ${error.message}`);
        updateStatusBar('testing-error-icon', 'AI: Test Run Error');
    }
}