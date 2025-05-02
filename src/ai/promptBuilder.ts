import { logger } from '../utils/logger';

export function buildPrompt(
    codeBlock: string,
    structureType: string,
    fullContextCode?: string,
    targetFrameworks: string[] = ['jest'],
    aiProviderType: 'local' | 'openai' = 'local',
    modelName: string = 'codellama' // Pass model name for potential customization
): string | null {

    if (!codeBlock) {
        logger.warn('Cannot build prompt: codeBlock is empty.');
        return null;
    }

    const framework = targetFrameworks[0] || 'jest';
    let prompt = `You are an expert test generation assistant. Your goal is to write a concise and effective test for the given code snippet using the ${framework} framework.\n\n`;

    prompt += `Context:\n- The code snippet is a ${structureType}.\n`;
    if (structureType === 'express-route') {
        prompt += `- Assume testing is done using Jest and Supertest.\n`;
    } else if (structureType === 'react-component' && targetFrameworks.includes('playwright')) {
        prompt += `- Generate a Playwright test.\n`;
    } else if (structureType === 'react-component') {
        prompt += `- Assume testing is done using Jest and React Testing Library (RTL).\n`;
    } else {
        prompt += `- Generate a Jest unit test.\n`;
    }

    prompt += `\nCode Snippet to Test:\n\`\`\`typescript\n${codeBlock}\n\`\`\`\n\n`;

    // Add specific instructions based on type
    prompt += `Instructions:\n`;
    switch (structureType) {
        case 'function':
        case 'general-code':
            prompt += `- Write a Jest test suite (describe/it block).\n`;
            prompt += `- Cover the basic success case.\n`;
            prompt += `- Add tests for obvious edge cases (e.g., null/undefined inputs, empty arrays/strings) if applicable based on the snippet.\n`;
            prompt += `- Do NOT include placeholder comments like "// Add more tests here".\n`;
            break;
        case 'express-route':
            prompt += `- Write a Jest/Supertest test suite.\n`;
            prompt += `- Test the success status code (e.g., 200, 201) and basic response body structure/content.\n`;
            prompt += `- Test at least one common error scenario (e.g., 400 Bad Request, 404 Not Found).\n`;
            prompt += `- Assume the Express app instance is imported or available (e.g., \`const request = require('supertest')(app);\`).\n`;
            prompt += `- Do NOT mock database calls unless absolutely necessary from the snippet shown.\n`;
            break;
        case 'react-component':
            if (targetFrameworks.includes('playwright')) {
                prompt += `- Write a Playwright test suite (\`test.describe\`).\n`;
                prompt += `- Assume navigation to a relevant page (e.g., \`await page.goto('/');\`).\n`;
                prompt += `- Use Playwright locators (\`page.getByRole\`, \`page.getByLabel\`) to find elements.\n`;
                prompt += `- Simulate basic user interactions (click, fill) if the component is interactive (form, button).\n`;
                prompt += `- Use Playwright assertions (\`expect(locator).toBeVisible()\`) for verification.\n`;
            } else { // Jest + RTL
                prompt += `- Write a Jest/RTL test suite.\n`;
                prompt += `- Render the component using \`render()\`. \n`;
                prompt += `- Use RTL queries (\`screen.getByRole\`, \`screen.getByText\`) to find elements.\n`;
                prompt += `- If interactive, simulate events using \`@testing-library/user-event\`.\n`;
                prompt += `- Use Jest assertions (\`expect(...).toBeInTheDocument()\`, \`expect(...).toHaveValue()\`) for verification.\n`;
            }
            break;
        default:
            prompt += `Write appropriate Jest tests for the given code snippet.\n`;
    }

    // Crucial Output Formatting Instruction
    prompt += `\nIMPORTANT: Provide ONLY the TypeScript/JavaScript test code block. Do NOT include any explanations, introductory sentences, apologies, or markdown formatting (like \`\`\`typescript\` marks) outside the code itself. The output must be directly parsable as code.`;

    // Model-specific instruction format (Example for CodeLlama Instruct)
    if (aiProviderType === 'local' && modelName.toLowerCase().includes('codellama') && modelName.toLowerCase().includes('instruct')) {
        prompt = `[INST] ${prompt} [/INST]\n`;
        logger.log('Applying CodeLlama Instruct format to prompt.');
    } else if (aiProviderType === 'local' && modelName.toLowerCase().includes('phi')) {
        // Phi chat format example (adjust if needed)
        prompt = `<|user|>\n${prompt}<|end|>\n<|assistant|>\n`
        logger.log('Applying Phi chat format to prompt.');
    }
    // Add other model-specific formats here if needed

    // logger.debug(`Final Prompt:\n${prompt}`);
    return prompt;
}