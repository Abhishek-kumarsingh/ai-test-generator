import * as path from 'path'; // Added for basename usage in analyzer

/**
 * Represents a detected code structure suitable for testing.
 */
export interface AnalysisResult {
    /** Type of structure (e.g., 'function', 'express-route', 'react-component', 'api-call', 'general-code') */
    type: string;
    /** Name of the structure (e.g., function name, component name, route path, filename) */
    name: string;
    /** The relevant code snippet */
    codeBlock: string;
    /** Full path to the source file */
    filePath: string;
    /** Starting line number in the source file */
    startLine: number;
    /** Ending line number in the source file */
    endLine: number;
}