import { logger } from '../utils/logger';

export interface ParsedTestResult {
    passed: number;
    failed: number;
    total: number;
    errors: TestError[];
    // Add more fields like duration, skipped count, etc.
}

export interface TestError {
    filePath?: string; // Path to the test file where error occurred
    line?: number; // Line number within the test file
    message: string; // The error message from the test runner
    testName?: string; // Name of the specific test case (e.g., 'it should return 4')
}

/**
 * Parses the raw output string from a test runner (e.g., Jest, Playwright)
 * to extract structured results like pass/fail counts and error details.
 *
 * @param rawOutput The stdout/stderr string from the test runner process.
 * @param runnerType Optional hint about the runner ('jest', 'playwright', etc.) to guide parsing.
 * @returns A ParsedTestResult object, or null if parsing fails.
 */
export function parseTestOutput(rawOutput: string, runnerType?: string): ParsedTestResult | null {
    logger.log(`Parsing test output (type hint: ${runnerType || 'unknown'})`);

    // TODO: Implement parsing logic based on the expected output format.
    // This will likely involve regular expressions or specific parsing libraries if the runner supports JSON output.

    // --- Example: Very Basic Jest Regex Parsing (Highly Fragile!) ---
    let passed = 0;
    let failed = 0;
    let total = 0;
    const errors: TestError[] = [];

    const jestSummaryMatch = rawOutput.match(/Tests:\s*(?:(\d+)\s+failed,\s*)?(?:(\d+)\s+passed,)?\s*(\d+)\s+total/);
    if (jestSummaryMatch) {
        failed = parseInt(jestSummaryMatch[1] || '0', 10);
        passed = parseInt(jestSummaryMatch[2] || '0', 10);
        total = parseInt(jestSummaryMatch[3] || '0', 10);

        // TODO: Add regex to find specific error messages and locations (much harder)
        // Example: Look for lines starting with 'FAIL' followed by file path, then error message blocks.
        // const failBlockRegex = /FAIL\s+(.*?)\n([\s\S]*?)(?=\n\s*PASS|\n\s*FAIL|\nTest Suites:)/g;

    } else {
        logger.warn('Could not parse Jest summary line from output.');
        // Maybe try playwright format?
        return null; // Indicate parsing failure
    }
    // --- End Example ---

    if (total === 0 && rawOutput.length > 0) {
        logger.warn('Test output parsing resulted in zero total tests, but output exists. Parsing might be incorrect.');
    }

    return {
        passed,
        failed,
        total,
        errors,
    };
}