import * as vscode from 'vscode';
import { logger } from '../utils/logger'; // Import logger


let statusBarItem: vscode.StatusBarItem;

// Command to show the output channel
const STATUS_BAR_COMMAND_ID = 'aiTestGenerator.showOutput';

export function initializeStatusBar(context: vscode.ExtensionContext) {
    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    // Set command to run when status bar is clicked
    statusBarItem.command = STATUS_BAR_COMMAND_ID;

    // Register the command that the status bar item will invoke
    const showOutputCommand = vscode.commands.registerCommand(STATUS_BAR_COMMAND_ID, () => {
        logger.show(); // Use logger's show method
        logger.log("Status bar item clicked - showing output channel.");
    });

    context.subscriptions.push(statusBarItem, showOutputCommand); // Add command disposable
    updateStatusBar('robot', 'AI Tests Ready', 'Click to view AI Test Generator logs'); // Initial state with tooltip
    statusBarItem.show();
}

export function updateStatusBar(icon: string, text: string, tooltip?: string) {
    if (statusBarItem) {
        statusBarItem.text = `$(${icon}) ${text}`;
        // Set tooltip, default to the main text if not provided
        statusBarItem.tooltip = tooltip || `AI Test Generator: ${text}`;
        statusBarItem.show();
    }
}