import * as vscode from 'vscode';
import { logger } from '../utils/logger';

// ... other functions ...

/**
 * Shows a progress notification.
 *
 * @param message The message to display during progress.
 * @param task A promise representing the long-running operation.
 * @returns A promise that resolves with the result of the task.
 */
export function showProgressNotification<T>(message: string, task: Promise<T>): Promise<T> { // Keep return type as Promise<T>
    logger.log(`Showing progress notification: "${message}"`);
    // ★★★ Add 'as Promise<T>' cast here ★★★
    return vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: `[AI Tests] ${message}`,
            cancellable: false,
        },
        async (progress) => {
            progress.report({ increment: undefined });
            try {
                const result = await task;
                logger.log(`Progress notification finished for: "${message}"`);
                return result;
            } catch (error) {
                logger.error(`Progress task failed for "${message}":`, error);
                throw error;
            }
        }
    ) as Promise<T>; // ★★★ Explicit cast here ★★★
}