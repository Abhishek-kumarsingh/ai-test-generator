import * as vscode from 'vscode';
import * as path from 'path';
import { getTestingConfig } from './config';
import { logger } from './logger';

async function ensureDirectoryExists(dirPath: string): Promise<boolean> {
    try {
        await vscode.workspace.fs.stat(vscode.Uri.file(dirPath));
        return true; // Directory exists
    } catch (error: any) {
        if (error instanceof vscode.FileSystemError && error.code === 'FileNotFound') {
            // Directory does not exist, try to create it
            try {
                await vscode.workspace.fs.createDirectory(vscode.Uri.file(dirPath));
                logger.log(`Created directory: ${dirPath}`);
                return true;
            } catch (createError: any) {
                logger.error(`Failed to create directory ${dirPath}:`, createError);
                vscode.window.showErrorMessage(`Failed to create test directory: ${createError.message}`);
                return false;
            }
        } else {
            // Other error (e.g., permissions)
            logger.error(`Failed to check directory ${dirPath}:`, error);
            vscode.window.showErrorMessage(`Failed to access test directory: ${error.message}`);
            return false;
        }
    }
}


async function determineTestFilePath(sourceFileUri: vscode.Uri): Promise<string | null> {
    const config = getTestingConfig();
    const sourcePath = sourceFileUri.fsPath;
    const sourceDir = path.dirname(sourcePath);
    const sourceFileName = path.basename(sourcePath);
    const sourceExt = path.extname(sourceFileName);
    // Ensure baseName is valid even if there's no extension
    const baseName = sourceFileName.substring(0, sourceFileName.length - sourceExt.length);

    // Prevent issues if pattern is broken or ext is missing
    if (!baseName || !sourceExt) {
        logger.error(`Could not determine base name or extension for: ${sourcePath}`);
        return null;
    }

    const testFileName = config.testFilePattern
        .replace('{fileName}', baseName)
        .replace('{ext}', sourceExt.substring(1)); // Remove leading dot from ext

    let testDirPath: string;
    let dirToEnsure: string | null = null;

    // Prefer specific test directory if configured
    if (config.testDirectory) {
        // Assume relative to source file's directory for now
        // TODO: Add option for project root relative directory?
        testDirPath = path.join(sourceDir, config.testDirectory);
        dirToEnsure = testDirPath;
    } else {
        // Place alongside source file
        testDirPath = sourceDir;
        // No separate directory needed unless sourceDir itself needs checking (unlikely)
    }

    if (dirToEnsure) {
        const dirExists = await ensureDirectoryExists(dirToEnsure);
        if (!dirExists) {
            // If directory creation failed, fallback to placing alongside source file?
            logger.warn(`Test directory ${dirToEnsure} could not be created/accessed. Falling back to source directory.`);
            testDirPath = sourceDir; // Fallback
        }
    }

    return path.join(testDirPath, testFileName);
}

export async function saveGeneratedTests(
    sourceFileUri: vscode.Uri,
    testCode: string,
    append: boolean = false
): Promise<string | null> {

    const testFilePath = await determineTestFilePath(sourceFileUri);
    if (!testFilePath) {
        vscode.window.showErrorMessage('Could not determine where to save the test file.');
        return null;
    }

    logger.log(`Attempting to save tests to: ${testFilePath}`);
    const testFileUri = vscode.Uri.file(testFilePath);
    let finalContent: Uint8Array;

    try {
        if (append) {
            let existingContent = '';
            try {
                const readData = await vscode.workspace.fs.readFile(testFileUri);
                existingContent = Buffer.from(readData).toString('utf-8');
            } catch (readError: any) {
                if (!(readError instanceof vscode.FileSystemError && readError.code === 'FileNotFound')) {
                    throw readError; // Rethrow unexpected errors
                }
                // File doesn't exist, proceed as if empty
            }

            if (existingContent.trim()) {
                existingContent += '\n\n// ---- Appended Test ----\n\n';
            }
            finalContent = Buffer.from(existingContent + testCode, 'utf-8');

        } else {
            finalContent = Buffer.from(testCode, 'utf-8');
        }

        await vscode.workspace.fs.writeFile(testFileUri, finalContent);

        logger.log(`Test file saved successfully: ${testFilePath}`);
        return testFilePath;

    } catch (error: any) {
        logger.error(`Failed to save test file ${testFilePath}:`, error);
        vscode.window.showErrorMessage(`Could not save test file: ${error.message}`);
        return null;
    }
}