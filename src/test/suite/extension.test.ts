import * as assert from 'assert';
import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs/promises'; // Use promises fs

// Helper function to delay execution
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// Define publisher name (replace if needed)
const publisherName = 'your-publisher-name';
const extensionId = `${publisherName}.ai-test-generator`;


suite('Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    let extension: vscode.Extension<any> | undefined;

    // Activate extension once before all tests
    suiteSetup(async () => {
        extension = vscode.extensions.getExtension(extensionId);
        assert.ok(extension, `Extension ${extensionId} not found.`);
        if (!extension.isActive) {
            await extension.activate();
            await delay(1000); // Give activation a moment
            assert.ok(extension.isActive, "Extension failed to activate in suiteSetup");
        }
        console.log(`Extension ${extensionId} activated for tests.`);
    });


    test('Extension should be present and active', () => {
        assert.ok(extension, `Extension ${extensionId} not found.`);
        assert.ok(extension.isActive, "Extension is not active after suiteSetup");
    });

    test('Should register core commands', async () => {
        const commands = await vscode.commands.getCommands(true);
        const expectedCommands = [
            'aiTestGenerator.generateTestsForActiveFile',
            'aiTestGenerator.generateTestForSelection',
            'aiTestGenerator.runTestsInActiveFile'
        ];
        for (const cmd of expectedCommands) {
            assert.ok(commands.includes(cmd), `Command '${cmd}' not registered`);
        }
    });

    // --- Test Command Execution (Example: Generate for Active File) ---
    // This requires a workspace with a sample file.
    // Add a simple js file to your project root for testing, e.g., `testFixture.js`
    // Content of testFixture.js: export function add(a, b) { return a + b; }

    /* // --- Uncomment and adapt once test workspace setup is stable ---
    test('Generate Tests command should attempt generation', async () => {
        // Ensure a workspace and file are open
        if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
            console.warn("Skipping command test: No workspace folder open.");
            // This test needs launchArgs in runTest.ts to point to a test workspace
            return; // Or assert.fail()
        }
        const workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;
        const testFilePath = path.join(workspaceFolder, 'testFixture.js'); // Path to your test file

        try {
             // Create the dummy file if it doesn't exist (optional)
             // await fs.writeFile(testFilePath, 'export function multiply(a, b) { return a * b; }');

             const doc = await vscode.workspace.openTextDocument(testFilePath);
             await vscode.window.showTextDocument(doc);
             await delay(500); // Allow editor to fully open

             // Stub or spy on vscode.window.showInformationMessage / showErrorMessage
             // let infoMessage: string | undefined;
             // const originalShowInfo = vscode.window.showInformationMessage;
             // vscode.window.showInformationMessage = (message: string, ...items: any[]) => { infoMessage = message; return Promise.resolve(undefined); };

             console.log(`Executing command for: ${testFilePath}`);
             await vscode.commands.executeCommand('aiTestGenerator.generateTestsForActiveFile', vscode.Uri.file(testFilePath));

             // Wait briefly for async operations
             await delay(5000); // Increase delay if Ollama is slow

             // Check if a test file was created (adjust path based on config)
              const expectedTestPath = path.join(workspaceFolder, '__tests__', 'testFixture.test.js');
              let testFileExists = false;
              try {
                  await fs.stat(expectedTestPath);
                  testFileExists = true;
                  // Clean up the generated file
                  // await fs.unlink(expectedTestPath);
              } catch (e) {
                   // File not found - expected if generation failed
              }

              assert.ok(testFileExists, `Test file ${expectedTestPath} was not created. Check Ollama connection and logs.`);
              // assert.ok(infoMessage?.includes('Tests generated'), `Expected info message about generation, got: ${infoMessage}`);

             // Restore stubs
             // vscode.window.showInformationMessage = originalShowInfo;


        } catch (err: any) {
             console.error("Error during command test:", err);
             assert.fail(`Command execution failed: ${err.message}`);
        } finally {
             // Close editor, cleanup stubs, etc.
              // await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
             // vscode.window.showInformationMessage = originalShowInfo; // Ensure restore
        }
    }).timeout(30000); // Increase timeout significantly for command test involving network/LLM
    */ // --- End Uncomment ---


    // Add more integration tests:
    // - Test generate for selection
    // - Test run tests command (might need more complex setup with actual tests)
    // - Test configuration reading influencing behavior
});