/**
 * ILLMProvider - Strategy Interface for LLM Providers.
 * Any new LLM provider must implement this interface.
 * This adheres to the Dependency Inversion Principle (SOLID).
 */
export interface ILLMProvider {
    /**
     * Sends a plain-text prompt to the LLM and returns the response as a string.
     * @param prompt - The prompt to send to the LLM.
     * @returns The plain-text response from the LLM.
     */
    generateContent(prompt: string, options?: { jsonMode?: boolean }): Promise<string>;
}
