import axios, { CancelTokenSource } from 'axios';
import * as monaco from 'monaco-editor';
import { useCallback, useEffect, useRef } from 'react';

export interface OpenAICompletionConfig {
    backendUrl?: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
    enabled?: boolean;
    debounceMs?: number;
    minTriggerLength?: number;
}

export class OpenAICompletionProvider {
    private config: Required<OpenAICompletionConfig>;
    private disposables: monaco.IDisposable[] = [];
    private debounceTime: NodeJS.Timeout | null = null;
    private activeRequest: CancelTokenSource = null;
    private requestCount = 0;

    constructor(config: OpenAICompletionConfig) {
        this.config = {
            backendUrl: import.meta.env.VITE_BACKEND_HOST,
            model: 'gpt-4o-mini-2024-07-18',
            maxTokens: 100,
            temperature: 0.1,
            enabled: true,
            debounceMs: 1000,
            minTriggerLength: 3,
            ...config
        }
    }
    public register(): void {
        if (!this.config.enabled) return;
        const languages = ['typescript', 'javascript', 'java', 'python', 'cpp', 'csharp', 'go', 'rust'];
        languages.forEach(language => {
            const disposable = monaco.languages.registerCompletionItemProvider(language, {
                provideCompletionItems: this.provideCompletionItems.bind(this),
                triggerCharacters: ['.', '(', '[', ' ', '//', '\n']
            });
            this.disposables.push(disposable)
        })
        console.log('🤖 AI Completion Provider registered for languages:', languages);
    }

    private async provideCompletionItems(
        model: monaco.editor.ITextModel,
        position: monaco.Position,
        context: monaco.languages.CompletionContext
    ): Promise<monaco.languages.CompletionList> {
        if (!this.config.enabled) {
            return { suggestions: [] }
        }
        if (this.activeRequest) {
            this.activeRequest.cancel("New Request Started");
            this.activeRequest = null;
        }

        if (this.debounceTime) {
            clearTimeout(this.debounceTime);
        }
        return new Promise((resolve) => {
            this.debounceTime = setTimeout(async () => {
                try {
                    const suggestions = await this.OpenAICompletion(model, position);
                    resolve({ suggestions, incomplete: false })
                } catch (error) {
                    if (axios.isCancel(error)) {
                        console.log('🤖 AI request cancelled');
                    } else {
                        console.error('OpenAI completion error:', error);
                    }
                    resolve({ suggestions: [] });
                }
            }, this.config.debounceMs)
        })
    }


    private async OpenAICompletion(
        model: monaco.editor.ITextModel,
        position: monaco.Position
    ): Promise<monaco.languages.CompletionItem[]> {
        const textBeforeCursor = model.getValueInRange({
            startLineNumber: Math.max(1, position.lineNumber - 10),
            startColumn: 1,
            endLineNumber: position.lineNumber,
            endColumn: position.column
        })

        if (textBeforeCursor.trim().length < this.config.minTriggerLength) return []

        const textAfterCursor = model.getValueInRange({
            startLineNumber: position.lineNumber,
            startColumn: position.column,
            endLineNumber: Math.min(model.getLineCount(), position.lineNumber + 5),
            endColumn: model.getLineMaxColumn(Math.min(model.getLineCount(), position.lineNumber + 5))
        })

        const language = model.getLanguageId();
        console.log("Language in openAi completion is: ", language);
        const fileName = model.uri.path.split('/').pop() || 'file';

        this.requestCount++;
        const requestId = this.requestCount;
        console.log(`🤖 AI Request #${requestId} starting for ${language}`);
        const prompt = this.buildPrompt(textBeforeCursor, textAfterCursor, language, fileName);

        const completionText = await this.callBackend(prompt, requestId);
        return this.parseCompletion(completionText, position);
    }

    private buildPrompt(
        textBefore: string,
        textAfter: string,
        language: string,
        fileName: string,
    ): string {
        return `Complete the ${language} code at cursor position.

File: ${fileName}

Before cursor:
\`\`\`${language}
${textBefore.slice(-200)} // Last 200 chars only
\`\`\`

After cursor:
\`\`\`${language}
${textAfter.slice(0, 100)} // First 100 chars only
\`\`\`

Provide 2-3 short, relevant completions:
COMPLETION: <code> | <description>

Focus on immediate next code, not full implementations.`
        //         return `You are a code completion assistant. Complete the code at the cursor position.

        // Language: ${language}
        // File: ${fileName}

        // Code before cursor:
        // \`\`\`${language}
        // ${textBefore}
        // \`\`\`

        // Code after cursor:
        // \`\`\`${language}
        // ${textAfter}
        // \`\`\`

        // Provide 3-5 relevant completions. Each completion should be on a new line starting with "COMPLETION:".
        // Format: COMPLETION: <code_to_insert> | <description>

        // Example:
        // COMPLETION: console.log() | Log to console
        // COMPLETION: const result = | Declare constant variable

        // Only provide the code that should be inserted at the cursor position, not the entire line.`
    }

    private async callBackend(prompt: string, requestId: number): Promise<string> {
        this.activeRequest = axios.CancelToken.source();
        try {
            console.log(`🤖 Calling backend for request #${requestId}...`);
            const response = await axios.post(`${this.config.backendUrl}/api/v1/ai`, { prompt: prompt, model: this.config.model, max_tokens: this.config.maxTokens, temperature: this.config.temperature }, {
                timeout: 15000,
                cancelToken: this.activeRequest.token
            })

            console.log('Reponse received by API call is: ', response)
            if (!response?.data.success) {
                throw new Error(response.data.error || 'Backend request failed');
                // throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`)
            }
            // const returnData = await response;
            return response.data.data.completion || ''
        } catch (error) {
            if (axios.isCancel(error)) {
                console.log(`🚫 Request #${requestId} was cancelled`);
                throw error;
            }

            // console.error('Backend request failed:', error);
            console.error(`❌ Request #${requestId} failed:`, error.message);
            throw new Error(`AI completion failed: ${error.message}`);
        } finally {
            this.activeRequest = null;
        }
    }

    private parseCompletion(completionText: string, position: monaco.Position): monaco.languages.CompletionItem[] {
        const lines = completionText.split('\n');
        const completions: monaco.languages.CompletionItem[] = []

        lines.forEach((line, index) => {
            if (line.startsWith('COMPLETION:')) {
                const content = line.replace('COMPLETION:', '').trim();
                const [code, description] = content.split(' | ');
                if (code && code.trim()) {
                    completions.push({
                        label: code.trim(),
                        kind: monaco.languages.CompletionItemKind.Snippet,
                        insertText: code.trim(),
                        documentation: description || 'AI-generated-completion',
                        detail: "OPENAI",
                        sortText: `00${index}`,
                        range: {
                            startLineNumber: position.lineNumber,
                            startColumn: position.column,
                            endLineNumber: position.lineNumber,
                            endColumn: position.column
                        }
                    })
                }
            }
        });
        console.log(`🤖 Parsed ${completions.length} completions`);
        return completions;
    }

    public updateConfig(newConfig: Partial<OpenAICompletionConfig>): void {
        this.config = { ...this.config, ...newConfig }
        if (newConfig.enabled !== undefined) {
            this.dispose();
            this.register();
        }
    }
    public dispose(): void {
        if (this.activeRequest) {
            this.activeRequest.cancel('Provider disposed');
            this.activeRequest = null;
        }
        if (this.debounceTime) {
            clearTimeout(this.debounceTime);
            this.debounceTime = null;
        }
        this.disposables.forEach(disposable => disposable.dispose());
        this.disposables = [];

        console.log('🤖 AI Completion Provider disposed');
    }
}

export const useOpenAICompletion = (config: OpenAICompletionConfig) => {
    const providerRef = useRef<OpenAICompletionProvider | null>(null);

    const initializeProvider = useCallback(() => {
        if (providerRef.current) {
            providerRef.current.dispose()
        }
        providerRef.current = new OpenAICompletionProvider(config);
        providerRef.current.register();

    }, [config]);

    useEffect(() => {
        initializeProvider();
        return () => {
            if (providerRef.current) {
                providerRef.current.dispose()
            }
        };

    }, [initializeProvider]);
 
    const updateConfig = useCallback((newConfig: Partial<OpenAICompletionConfig>) => {
        if (providerRef.current) {
            providerRef.current.updateConfig(newConfig)
        }
    }, [])

    return {
        provider: providerRef.current,
        updateConfig,
        reinitialize: initializeProvider
    }
}