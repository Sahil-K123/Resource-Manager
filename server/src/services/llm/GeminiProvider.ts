import * as https from 'https';
import { ILLMProvider } from './ILLMProvider';

/**
 * GeminiProvider - Concrete Strategy for Google Gemini API.
 * Uses native https to avoid external SDK dependencies.
 */
export class GeminiProvider implements ILLMProvider {
    private apiKey: string;
    private model: string;

    constructor(apiKey: string) {
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is not defined in system settings.');
        }
        this.apiKey = apiKey;
        this.model = process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite';
    }

    async generateContent(prompt: string, options?: { jsonMode?: boolean }): Promise<string> {
        const payload: any = {
            contents: [{ parts: [{ text: prompt }] }]
        };
        if (options?.jsonMode) {
            payload.generationConfig = {
                responseMimeType: 'application/json'
            };
        }
        const data = JSON.stringify(payload);

        const requestOptions = {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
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
                            const text = parsed.candidates[0]?.content?.parts[0]?.text || '';
                            resolve(text);
                        } catch (e) {
                            reject(new Error('Failed to parse Gemini response'));
                        }
                    } else {
                        reject(new Error(`Gemini API Error: ${res.statusCode} ${responseData}`));
                    }
                });
            });

            req.on('error', (e) => reject(e));
            req.write(data);
            req.end();
        });
    }
}
