import * as https from 'https';
import { ILLMProvider } from './ILLMProvider';

/**
 * GroqProvider - Concrete Strategy for Groq API.
 * Groq uses an OpenAI-compatible API format.
 * Uses native https to avoid external SDK dependencies.
 */
export class GroqProvider implements ILLMProvider {
    private apiKey: string;
    private model: string;

    constructor(apiKey: string) {
        if (!apiKey) {
            throw new Error('GROQ_API_KEY is not defined in system settings.');
        }
        this.apiKey = apiKey;
        this.model = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
    }

    async generateContent(prompt: string, options?: { jsonMode?: boolean }): Promise<string> {
        const payload: any = {
            model: this.model,
            messages: [
                { role: 'user', content: prompt }
            ]
        };
        if (options?.jsonMode) {
            payload.response_format = { type: 'json_object' };
        }
        const data = JSON.stringify(payload);

        const requestOptions = {
            hostname: 'api.groq.com',
            path: '/openai/v1/chat/completions',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Length': Buffer.byteLength(data)
            }
        };

        return new Promise((resolve, reject) => {
            const req = https.request(requestOptions, (res) => {
                let responseData = '';
                res.on('data', (chunk) => { responseData += chunk; });
                res.on('end', () => {
                    if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                        try {
                            const parsed = JSON.parse(responseData);
                            const text = parsed.choices[0]?.message?.content || '';
                            resolve(text);
                        } catch (e) {
                            reject(new Error('Failed to parse Groq response'));
                        }
                    } else {
                        reject(new Error(`Groq API Error: ${res.statusCode} ${responseData}`));
                    }
                });
            });

            req.on('error', (e) => reject(e));
            req.write(data);
            req.end();
        });
    }
}
