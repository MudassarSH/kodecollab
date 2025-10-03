import * as Y from 'yjs';
import * as monaco from 'monaco-editor';
import { base64ToUnit8Array, unit8ArrayToBase64 } from '../utils/base-functions';


export interface YjsMonacoProviderOption {
    model: monaco.editor.ITextModel;
    editor: monaco.editor.IStandaloneCodeEditor;
    filePath: string;
    sendUpdate: (filePath: string, updateBase64: string) => void;
    initialBase64Update?: string;
    applyDelay?: number;
    readOnly?: boolean | string;
    onDocContentChange?: (text: string, origin: 'local' | 'remote') => void;
    collab?: boolean;
}

export class YjsMonacoProvider {
    private doc = new Y.Doc();
    private yText = this.doc.getText('content');
    private model: monaco.editor.ITextModel;
    private editor: monaco.editor.IStandaloneCodeEditor;
    private filePath: string;
    private sendYUpdate: (filePath: string, updateBase64: string) => void;
    private disposers: monaco.IDisposable[] = [];
    private isApplyingRemote = false;
    private flushTimer?: number;
    private readOnly: boolean;
    private onDocContentChange?: (text: string, origin: 'local' | 'remote') => void;

    constructor(opts: YjsMonacoProviderOption) {
        this.filePath = opts.filePath;
        this.editor = opts.editor;
        this.model = opts.model;
        (this.model as any)._yCollab = true;
        if (!this.model) throw new Error("Editor has no model when initializing provider");
        this.sendYUpdate = opts.sendUpdate;
        this.onDocContentChange = opts.onDocContentChange;
        this.readOnly = !!opts.readOnly;
        const isCollab = !!opts.collab;
        console.log('[YJS] Construct provider', this.filePath, { hasInit: !!opts.initialBase64Update, collab: isCollab });

        if (opts.initialBase64Update) {
            try {
                const buf = base64ToUnit8Array(opts.initialBase64Update);
                Y.applyUpdate(this.doc, buf, 'initial');

                this.isApplyingRemote = true;
                this.model.setValue(this.yText.toString());
                this.isApplyingRemote = false;
            } catch (error) {
                console.warn("Failed to apply initial update, fallback to model content");
                if (!isCollab && this.yText.length === 0) this.yText.insert(0, this.model.getValue());

            }
        } else {
            if (!isCollab) this.yText.insert(0, this.model.getValue());
        }
        
        if (this.readOnly) {
            this.editor.updateOptions({ readOnly: true });
        }

        this.disposers.push(
            this.model.onDidChangeContent(e => {
                console.log('[YJS] onDidChangeContent fired; isApplyingRemote=', this.isApplyingRemote, 'opts.readOnly=', opts.readOnly);
                if (this.isApplyingRemote || this.readOnly) return;
                this.doc.transact(() => {
                    for (const change of e.changes) {
                        const startPosition = new monaco.Position(
                            change.range.startLineNumber,
                            change.range.startColumn
                        )

                        const endPosition = new monaco.Position(
                            change.range.endLineNumber,
                            change.range.endColumn
                        )


                        const startOffSet = this.model.getOffsetAt(startPosition)
                        const endOffSet = this.model.getOffsetAt(endPosition);
                        const deleteLen = endOffSet - startOffSet;
                        if (deleteLen > 0) this.yText.delete(startOffSet, deleteLen);
                        if (change.text.length > 0) this.yText.insert(startOffSet, change.text)

                    }
                }, 'monaco')
            })
        )

        this.yText.observe(event => {
            console.log('[CLI-B] yText.observe remote delta', event.delta, 'origin=', event.transaction.origin);
            if (event.transaction.origin === 'monaco') return;
            if (this.isApplyingRemote) return;

            if (!Array.isArray(event.delta)) {
                console.warn('[YJS] Unexpected delta format', event.delta);
                return;
            }

            const edits: monaco.editor.IIdentifiedSingleEditOperation[] = [];
            let index = 0;
            for (const d of event.delta) {
                if (d.retain) index += d.retain;
                if (d.delete) {
                    const start = this.model.getPositionAt(index);
                    const end = this.model.getPositionAt(index + d.delete);
                    edits.push({
                        range: new monaco.Range(
                            start.lineNumber, start.column,
                            end.lineNumber, end.column
                        ),
                        text: ''
                    })
                }
                if (d.insert) {
                    const text = typeof d.insert === 'string' ? d.insert : d.insert.toString()
                    const pos = this.model.getPositionAt(index);
                    edits.push({
                        range: new monaco.Range(
                            pos.lineNumber, pos.column,
                            pos.lineNumber, pos.column
                        ),
                        text: text
                    });
                    index += text.length
                }
            }

            if (edits.length) {
                (this.model as any)._yApplyingRemote = true;
                this.isApplyingRemote = true;
                this.model.pushEditOperations([], edits, () => null)
                this.isApplyingRemote = false;
                this.onDocContentChange?.(this.yText.toString(), 'remote')
            }
        });

        this.doc.on('update', (update: Uint8Array, origin) => {
            console.log('[YJS] doc.on(update) origin=', origin, 'bytes=', update.length);
            if (origin === 'remote') return;
            if (this.readOnly || this.isApplyingRemote) return;
            this.sendYUpdate(this.filePath, unit8ArrayToBase64(update));
            this.onDocContentChange?.(this.yText.toString(), 'local');
        });
    };

   
    applyRemoteUpdate(updateBase64: string) {
        const bytes = base64ToUnit8Array(updateBase64)
        Y.applyUpdate(this.doc, bytes, 'remote');
    }

    getStateVectorBase64(): string {
        return unit8ArrayToBase64(Y.encodeStateVector(this.doc))
    }

    setReadOnly(ro: boolean) {
        this.readOnly = ro;
        this.editor.updateOptions({ readOnly: ro })
    }

    destroy() {
        if (this.flushTimer) window.clearTimeout(this.flushTimer)
        this.disposers.forEach(d => d.dispose());
        this.doc.destroy()
    }
}

