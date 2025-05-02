import * as vscode from 'vscode';
import { logger } from '../utils/logger';
import { TestError } from '../testRunner/outputParser'; // Assuming parser provides error details

let diagnosticCollection: vscode.DiagnosticCollection;

/**
 * Initializes the diagnostic collection for displaying test errors inline.
 */
export function initializeDiagnostics(context: vscode.ExtensionContext): void {
    diagnosticCollection = vscode.languages.createDiagnosticCollection('aiTestRunner');
    context.subscriptions.push(diagnosticCollection);
    logger.log('Diagnostics collection initialized.');
}

/**
 * Clears all diagnostics previously shown by this extension.
 */
export function clearDiagnostics(): void {
    if (diagnosticCollection) {
        diagnosticCollection.clear();
        logger.log('Cleared all diagnostics.');
    }
}

/**
 * Updates the diagnostics shown in the editor based on test results.
 *
 * @param errors An array of TestError objects from the test run.
 */
export function updateDiagnostics(errors: TestError[]): void {
    if (!diagnosticCollection) {
        logger.warn('Diagnostic collection not initialized. Cannot update diagnostics.');
        return;
    }

    clearDiagnostics(); // Clear previous errors first

    const diagnosticsMap = new Map<string, vscode.Diagnostic[]>();

    for (const error of errors) {
        if (!error.filePath || !error.line) {
            logger.warn('Skipping diagnostic for error without file path or line number:', error.message);
            continue; // Cannot create diagnostic without location
        }

        try {
            const uri = vscode.Uri.file(error.filePath);
            // Line numbers are usually 1-based in editors, but might be 0-based in some outputs
            const line = Math.max(0, error.line - 1); // Ensure non-negative line number

            // Create the diagnostic range (just the line for now)
            // TODO: Try to get column or range info if available from parser
            const range = new vscode.Range(line, 0, line, 100); // Highlight the line (adjust end column if needed)

            const diagnostic = new vscode.Diagnostic(
                range,
                `Test Failed: ${error.testName || ''}\n${error.message}`, // Combine test name and message
                vscode.DiagnosticSeverity.Error // Mark as Error
            );
            diagnostic.source = 'AI Test Runner'; // Identify the source

            // Group diagnostics by file URI
            const existing = diagnosticsMap.get(uri.toString()) || [];
            existing.push(diagnostic);
            diagnosticsMap.set(uri.toString(), existing);

        } catch (e) {
            logger.error(`Failed to create diagnostic for error in file ${error.filePath}:`, e);
        }
    }

    // Update the collection with the new diagnostics
    diagnosticsMap.forEach((diags, uriString) => {
        diagnosticCollection.set(vscode.Uri.parse(uriString), diags);
    });

    logger.log(`Updated diagnostics for ${diagnosticsMap.size} files.`);
}

// Example Usage (after parsing test results):
// import { parseTestOutput } from '../testRunner/outputParser';
// import { updateDiagnostics, clearDiagnostics } from './diagnostics';
// const parseResult = parseTestOutput(rawOutput);
// if (parseResult && parseResult.failed > 0) {
//    updateDiagnostics(parseResult.errors);
// } else {
//    clearDiagnostics();
// }