import * as vscode from 'vscode';

const outputChannel = vscode.window.createOutputChannel("AI Test Generator");

export const logger = {
    log: (message: string, ...optionalParams: any[]) => {
        const timestamp = new Date().toISOString();
        outputChannel.appendLine(`[INFO ${timestamp}] ${message} ${optionalParams.map(p => JSON.stringify(p)).join(' ')}`);
        console.log(`[AITG INFO] ${message}`, ...optionalParams);
    },

    warn: (message: string, ...optionalParams: any[]) => {
        const timestamp = new Date().toISOString();
        outputChannel.appendLine(`[WARN ${timestamp}] ${message} ${optionalParams.map(p => JSON.stringify(p)).join(' ')}`);
        console.warn(`[AITG WARN] ${message}`, ...optionalParams);
    },

    error: (message: string, error?: any, ...optionalParams: any[]) => {
        const timestamp = new Date().toISOString();
        let errorMessage = '';
        if (error instanceof Error) {
            errorMessage = error.stack || error.message;
        } else if (error) {
            try { errorMessage = JSON.stringify(error); } catch { errorMessage = String(error); }
        }
        outputChannel.appendLine(`[ERROR ${timestamp}] ${message} ${errorMessage} ${optionalParams.map(p => JSON.stringify(p)).join(' ')}`);
        console.error(`[AITG ERROR] ${message}`, error, ...optionalParams);
    },

    debug: (message: string, ...optionalParams: any[]) => {
        // DEBUG logs only go to console, not output channel, to avoid clutter
        console.debug(`[AITG DEBUG] ${message}`, ...optionalParams);
    },

    show: (preserveFocus: boolean = false) => {
        outputChannel.show(preserveFocus);
    }
};