import * as vscode from 'vscode';
import { registerCommands } from './commands';
import { initializeConfiguration } from './utils/config';
import { logger } from './utils/logger';
import { initializeStatusBar } from './ui/statusBar';

export function activate(context: vscode.ExtensionContext) {
    initializeConfiguration(context);
    initializeStatusBar(context);
    logger.log('AI Test Generator extension is now active!');
    registerCommands(context);
    vscode.window.showInformationMessage('AI Test Generator Ready!');
}

export function deactivate() {
    logger.log('AI Test Generator extension deactivated.');
}