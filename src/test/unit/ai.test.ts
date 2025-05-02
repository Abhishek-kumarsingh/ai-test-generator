import * as assert from 'assert';
import * as sinon from 'sinon'; // Use sinon for mocking/stubbing if needed
import { buildPrompt } from '../../ai/promptBuilder';
import { cleanLLMResponse } from '../../ai/responseCleaner';
// Mock the local LLM provider if testing testGenerator directly
// import * as localLlmProvider from '../../ai/providers/localLlmProvider';

suite('AI Module Unit Tests', () => {

    suite('Prompt Builder', () => {
        test('Should build a basic prompt for a function', () => {
            const code = 'function add(a, b) { return a + b; }';
            const prompt = buildPrompt(code, 'function', undefined, ['jest']);
            assert.ok(prompt, 'Prompt should not be null');
            assert.ok(prompt.includes('function add(a, b)'), 'Prompt should contain code block');
            assert.ok(prompt.includes('Jest test suite'), 'Prompt should mention Jest');
            assert.ok(prompt.includes('Provide ONLY the TypeScript/JavaScript test code block'), 'Prompt should have formatting instruction');
        });

        test('Should include framework hint (Playwright)', () => {
            const code = 'function MyComponent() { return <div>Hello</div>; }';
            const prompt = buildPrompt(code, 'react-component', undefined, ['playwright']);
            assert.ok(prompt, 'Prompt should not be null');
            assert.ok(prompt.includes('Playwright test suite'), 'Prompt should mention Playwright');
        });

        test('Should apply CodeLlama instruct format', () => {
            const code = 'function test() {}';
            const prompt = buildPrompt(code, 'function', undefined, ['jest'], 'local', 'codellama:7b-instruct');
            assert.ok(prompt, 'Prompt should not be null');
            assert.ok(prompt.startsWith('[INST]'), 'Prompt should start with [INST]');
            assert.ok(prompt.endsWith('[/INST]\n'), 'Prompt should end with [/INST]');
        });

        test('Should apply Phi format', () => {
            const code = 'function test() {}';
            const prompt = buildPrompt(code, 'function', undefined, ['jest'], 'local', 'phi:latest');
            assert.ok(prompt, 'Prompt should not be null');
            assert.ok(prompt.startsWith('<|user|>'), 'Prompt should start with <|user|>');
            assert.ok(prompt.endsWith('<|assistant|>\n'), 'Prompt should end with <|assistant|>');
        });


        test('Should return null if code block is empty', () => {
            const prompt = buildPrompt('', 'function');
            assert.strictEqual(prompt, null, 'Prompt should be null for empty code');
        });
        // TODO: Add tests for different structure types and contexts
    });

    suite('Response Cleaner', () => {
        test('Should remove markdown fences (typescript)', () => {
            const raw = '```typescript\nconst x = 1;\nconsole.log(x);\n```';
            const cleaned = cleanLLMResponse(raw);
            assert.strictEqual(cleaned, 'const x = 1;\nconsole.log(x);');
        });

        test('Should remove markdown fences (javascript)', () => {
            const raw = '```javascript\nconst y = 2;\n```';
            const cleaned = cleanLLMResponse(raw);
            assert.strictEqual(cleaned, 'const y = 2;');
        });

        test('Should remove markdown fences (no language tag)', () => {
            const raw = '```\nconst z = 3;\n```';
            const cleaned = cleanLLMResponse(raw);
            assert.strictEqual(cleaned, 'const z = 3;');
        });

        test('Should handle code without fences', () => {
            const raw = 'describe("test", () => {\n  it("should work", () => {});\n});';
            const cleaned = cleanLLMResponse(raw);
            assert.strictEqual(cleaned, raw); // Should remain unchanged if it looks like code
        });

        test('Should remove common leading text', () => {
            const raw = 'Okay, here is the Jest test:\n```typescript\ndescribe("my test", () => {});\n```';
            const cleaned = cleanLLMResponse(raw);
            assert.strictEqual(cleaned, 'describe("my test", () => {});');
        });

        test('Should return null for empty or whitespace response', () => {
            assert.strictEqual(cleanLLMResponse(''), null);
            assert.strictEqual(cleanLLMResponse('   \n  '), null);
            assert.strictEqual(cleanLLMResponse(null as any), null);
            assert.strictEqual(cleanLLMResponse(undefined as any), null);
        });

        test('Should return null if cleaning results in empty string', () => {
            const raw = '```\n   \n```'; // Only whitespace inside fences
            const cleaned = cleanLLMResponse(raw);
            assert.strictEqual(cleaned, null);
        });

        // TODO: Add tests for trailing text removal if implemented
    });


    // TODO: Add tests for testGenerator.ts (requires mocking providers)
    // Example using sinon stub:
    // test('generateTestsWithAI should call local LLM provider', async () => {
    //     const configStub = sinon.stub(configUtils, 'getAiModelConfig').returns({ ... });
    //     const callStub = sinon.stub(localLlmProvider, 'callLocalLlmApi').resolves('Generated Code');
    //     const result = await testGenerator.generateTestsWithAI(...);
    //     assert.ok(callStub.calledOnce);
    //     assert.strictEqual(result, 'Generated Code');
    //     configStub.restore();
    //     callStub.restore();
    // });
});