# AI Test Generator VS Code Extension

This extension aims to help developers generate unit, API, and E2E tests for their full-stack applications using Artificial Intelligence, focusing on free, locally-run Large Language Models (LLMs) via Ollama.

**⚠️ Current Status: Skeleton / Proof of Concept ⚠️**

This is **not** a fully functional extension yet. It provides the basic structure, command registration, configuration handling, and placeholder logic for core features. The code analysis, AI prompt engineering, response handling, and test execution logic require significant implementation. **Expect generated tests (if any) to be basic, potentially incorrect, or incomplete at this stage.**

## Features (Planned)

*   **Code Analysis:** Detect Express routes, React components, API calls, and functions using AST parsing.
*   **AI Test Generation:** Use a configured LLM to generate Jest, Playwright, and Supertest code based on analyzed code.
*   **VS Code Integration:**
    *   Commands for generating tests (whole file, selection).
    *   Context menu integration.
    *   Test file auto-creation in configurable locations.
    *   Status bar updates for progress and results.
*   **Test Execution:** Run generated or existing tests directly from VS Code.
*   **(Future)** Real-time testing on save.
*   **(Future)** AI suggestions for fixes or uncovered edge cases.

## Features (Current Skeleton Functionality)

*   ✅ Extension loads and activates in VS Code.
*   ✅ Commands (`Generate Tests...`, `Run Tests...`) are available in the Command Palette and context menus.
*   ✅ Basic configuration settings can be read from VS Code settings.
*   ✅ Status bar item shows basic status messages (Ready, Loading, Error...).
*   ⚙️ **Placeholder** code analysis runs (using simple regex, needs AST implementation).
*   ⚙️ **Attempts** to build a prompt based on detected code (needs significant refinement).
*   ⚙️ **Attempts** to call the configured local LLM API (Ollama).
*   ⚙️ **Attempts** to clean the LLM response (basic markdown removal).
*   ⚙️ **Attempts** to save the (potentially raw) LLM output to a test file (`__tests__` or alongside source).
*   ⚙️ **Attempts** to run a test command (Jest/Playwright) based on basic file name matching.
*   📝 Logs information, warnings, and errors to the "AI Test Generator" Output channel.

## Prerequisites (REQUIRED for AI Features)

1.  **Install Ollama:** Follow the instructions at [https://ollama.ai/](https://ollama.ai/).
2.  **Pull a Model:** Download a code-generation-capable model via the Ollama CLI. Examples:
    *   `ollama pull codellama:7b-instruct` (Recommended starting point)
    *   `ollama pull mistral`
    *   `ollama pull phi`
    *   *Note:* Larger models (13b, 34b) may produce better results but require more system resources.
3.  **Ensure Ollama is Running:** The Ollama application or server process **must be active** *before* you try to generate tests. By default, it serves requests at `http://localhost:11434`.

## Development Setup (Running the Skeleton)

1.  Clone or download this project folder (`ai-test-generator-vscode`).
2.  Open the folder in VS Code.
3.  Open a terminal in VS Code (`Ctrl+` \` ``).
4.  Run `npm install` to install all dependencies.
5.  Run `npm run compile` to build the extension once (or use `npm run watch` for continuous building).
6.  Press `F5` to start the **Extension Development Host** (a new VS Code window). Your extension is now active in that *new* window.

## How to Use (Current Skeleton)

1.  **Start Ollama:** Make sure your Ollama server is running with the desired model pulled.
2.  **Configure the Extension:**
    *   In the **Extension Development Host** window (the one launched by F5), go to Settings (`Ctrl+,` or File > Preferences > Settings).
    *   Search for "AI Test Generator".
    *   **Verify/Set:**
        *   `Local Llm: Api Url`: Should usually be `http://localhost:11434/api/generate` (unless you configured Ollama differently).
        *   `Local Llm: Model`: Enter the **exact name** of the model you pulled and want to use (e.g., `codellama:7b-instruct`).
    *   *(Optional)* Adjust `Testing: Test Directory` (e.g., leave blank to generate alongside source) and `Testing: Test File Pattern`.
3.  **Open Sample Code:** In the Extension Development Host window, open a folder containing some simple JavaScript or TypeScript files (e.g., a basic Express route file, a simple function file, a basic React component file). Open one of the files in the editor.
4.  **Run Generation Command:**
    *   Open the Command Palette (`Ctrl+Shift+P`).
    *   Type `AI:` and select `AI: Generate Tests for Active File`.
    *   *Alternatively:* Right-click on the file in the Explorer and select `AI: Generate Tests for Active File`, or select some code in the editor, right-click, and select `AI: Generate Test for Selection`.
5.  **Observe:**
    *   **Status Bar:** Watch the status bar item in the bottom-left. It should show "Analyzing...", "Generating...", "Saving...", and finally "Tests Generated", "Error", or "Failed". Click it to open the Output channel.
    *   **Output Channel:** Check the "Output" panel (`Ctrl+Shift+U`) and select "AI Test Generator" from the dropdown. Look for logs about analysis, prompt building, API calls, and potential errors.
    *   **Generated File:** Check if a test file (e.g., `yourfile.test.js`) was created in the configured location (default: `__tests__/`). Open it - the content will be the direct (cleaned) output from the LLM, which might be good, bad, or incomplete.
    *   **Notifications:** Error messages might appear as standard VS Code notifications.
6.  **Run Test Command (Basic):**
    *   With the original source file still active (e.g., `yourfile.js`), open the Command Palette (`Ctrl+Shift+P`).
    *   Type `AI:` and select `AI: Run Tests in Active File`.
    *   **Observe:** Check the Output channel. The extension will *attempt* to find the corresponding test file and run it using `npx jest <testfile>` or `npx playwright test <testfile>`. This command might fail if Jest/Playwright isn't installed in the project you opened, or if the generated test has errors.

## Configuration Settings

Access via VS Code Settings UI (search "AI Test Generator") or by editing `settings.json`.

*   **`aiTestGenerator.localLlm.enabled`**: (Boolean, default: `true`)
    Enable/disable using a local LLM. Currently, only local LLM is supported.
*   **`aiTestGenerator.localLlm.apiUrl`**: (String, default: `http://localhost:11434/api/generate`)
    The API endpoint URL for your local Ollama server's generation endpoint.
*   **`aiTestGenerator.localLlm.model`**: (String, default: `codellama:7b-instruct`)
    The **exact name** of the model Ollama should use (must be pulled first).
*   **`aiTestGenerator.analysis.targetFrameworks`**: (Array, default: `["jest", "playwright", "supertest"]`)
    Influences the prompts sent to the AI, indicating preferred testing frameworks. Currently uses the first element primarily.
*   **`aiTestGenerator.testing.testFilePattern`**: (String, default: `{fileName}.test.{ext}`)
    Naming pattern for generated test files. Placeholders: `{fileName}` (name without ext), `{ext}` (original extension).
*   **`aiTestGenerator.testing.testDirectory`**: (String, default: `__tests__`)
    Directory where test files are generated, relative to the source file. Leave blank to generate tests alongside the source file.

## How It Works (High Level)

1.  **Trigger:** User invokes a command (`Generate Tests...`).
2.  **Analyze (`src/analysis`):** The extension reads the active file or selection. **(TODO: Implement robust AST parsing)**. Currently uses basic regex. It identifies potential structures (functions, routes, components).
3.  **Build Prompt (`src/ai/promptBuilder.ts`):** Based on the analyzed code and target frameworks, a specific prompt is constructed for the LLM.
4.  **Call LLM (`src/ai/providers/localLlmProvider.ts`):** An API request containing the prompt and model name is sent to the configured Ollama URL.
5.  **Clean Response (`src/ai/responseCleaner.ts`):** The raw text response from the LLM is processed to remove markdown fences and other unwanted text.
6.  **Save Test (`src/utils/filesystem.ts`):** The cleaned code is saved to a test file according to the configured pattern and directory.
7.  **Run Test (`src/testRunner/runner.ts`):** When the `Run Tests...` command is used, it finds the corresponding test file and executes it using `child_process` to run `npx jest` or `npx playwright`. **(TODO: Implement test output parsing for inline results)**.

## Troubleshooting

*   **Compilation Errors:** Run `npm install` and `npm run compile`. Fix any errors reported by `tsc`.
*   **Error: "Connection refused..." or "Failed to contact local LLM..."**: Ensure your Ollama server application is running and the `localLlm.apiUrl` setting is correct. Check firewalls if Ollama is on a different machine/container.
*   **Error: "Model '...' not found..."**: Make sure the model name in the extension settings exactly matches a model you have pulled using `ollama list`. Check for typos. The model might also fail during generation if the server runs out of resources.
*   **Error: "Connection to Ollama timed out..."**: The selected model is taking too long to respond. This can happen with large models on less powerful hardware. Try a smaller model (e.g., 7b) or check Ollama server logs.
*   **Generated tests are bad/incorrect/empty:** This is expected in the skeleton phase. It depends heavily on:
    *   The quality of the code analysis (currently placeholder).
    *   The effectiveness of the prompt (`src/ai/promptBuilder.ts` needs refinement).
    *   The capabilities of the chosen Ollama model.
    *   The complexity of the input code.
*   **Extension Not Activating:** Open the Developer Tools in the Extension Development Host (`Help > Toggle Developer Tools`) and check the Console tab for activation errors.

## Contributing

This is currently a foundational skeleton. Contributions are welcome! Please open an issue first to discuss proposed changes or features. Key areas for development include:
*   Implementing robust AST-based code analysis (`src/analysis/analyzer.ts` and `src/analysis/detectors/`).
*   Refining AI prompts (`src/ai/promptBuilder.ts`).
*   Improving LLM response parsing and validation.
*   Implementing test output parsing (`src/testRunner/outputParser.ts`) and diagnostics (`src/ui/diagnostics.ts`).
*   Adding support for more languages/frameworks.

## License

[MIT] (Or specify your chosen license)