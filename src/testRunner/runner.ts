import * as vscode from 'vscode';
import * as cp from 'child_process';
import { logger } from '../utils/logger';

export interface TestRunResult {
    success: boolean;
    output: string;
}

export async function runTests(command: string, cwd?: string): Promise<TestRunResult> {
    logger.log(`Executing test command: "${command}" in cwd: ${cwd || 'workspace root'}`);

    return new Promise<TestRunResult>((resolve) => {
        let output = '';
        // Ensure cwd exists or default to undefined
        const effectiveCwd = cwd && typeof cwd === 'string' ? cwd : undefined;

        // Handle potential errors during process spawning
        let process: cp.ChildProcess;
        try {
            process = cp.exec(command, { cwd: effectiveCwd, timeout: 60000 }); // 60s timeout for test run
        } catch (spawnError: any) {
            logger.error('Failed to spawn test process:', spawnError);
            resolve({
                success: false,
                output: `Error spawning process: ${spawnError.message}`,
            });
            return;
        }


        process.stdout?.on('data', (data) => {
            const dataStr = data.toString();
            output += dataStr;
            // logger.log(`Test stdout: ${dataStr.trim()}`); // Can be very verbose
        });

        process.stderr?.on('data', (data) => {
            const dataStr = data.toString();
            output += dataStr; // Capture stderr in output
            // logger.warn(`Test stderr: ${dataStr.trim()}`); // Can be very verbose
        });

        process.on('close', (code) => {
            logger.log(`Test process exited with code ${code}`);
            resolve({
                success: code === 0,
                output: output.trim(), // Trim final output
            });
        });

        process.on('error', (err) => {
            // This usually catches errors like command not found
            logger.error('Error executing test process:', err);
            resolve({
                success: false,
                output: `${output}\nExecution Error: ${err.message}`,
            });
        });

        process.on('exit', (code, signal) => {
            if (code !== 0 && code !== null) {
                logger.warn(`Test process exited abnormally with code ${code}.`);
            }
            if (signal) {
                logger.warn(`Test process terminated by signal: ${signal}`);
                // Potentially resolve as failure if terminated by signal (e.g., timeout)
                // Currently handled by 'close' event or exec timeout.
            }
        });
    });
}