import * as monaco from 'monaco-editor';

type PresenceData = {
    cursor?: { line: number, column: number },
    selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number },
    color?: string,
    username?: string;
    lastActive?: number;
}

interface PresenceCacheEntry {
    widgetId?: string;
    widgetDom?: HTMLElement;
}

const presenceWidgetCache: Map<string, PresenceCacheEntry> = new Map();

export function applyRemotePresence(
    editor: monaco.editor.IStandaloneCodeEditor,
    userId: string,
    presence: PresenceData,
    existingDecos: string[],

): string[] {
    const model = editor.getModel();
    if (!model) return;

    const color = presence.color || '#ff00aa';
    const shortId = userId.slice(-4);;

    document.documentElement.style.setProperty(`--cursor-color-${shortId}`, color)
    document.documentElement.style.setProperty(``, hexToRgba(color, 0.18));

    const decorations: monaco.editor.IModelDeltaDecoration[] = [];
    if (presence.cursor) {
        decorations.push({
            range: new monaco.Range(
                presence.cursor.line,
                presence.cursor.column,
                presence.cursor.line,
                presence.cursor.column,
            ),
            options: {
                className: 'remote-cursor',
                inlineClassName: ``,
                overviewRuler: { color: presence.color || '#ff00aa', position: monaco.editor.OverviewRulerLane.Full },
                // afterContentClassName: 'remote-cursor-after',
            }
        });

        const widgetKey = userId;
        let entry = presenceWidgetCache.get(widgetKey);
        if (!entry) {
            entry = {};
            presenceWidgetCache.set(widgetKey, entry);
        };

        if (!entry.widgetDom) {
            const dom = document.createElement('div');
            dom.className = 'remote-cursor-label';
            entry.widgetDom = dom;
        }


        entry.widgetDom!.style.setProperty('--remote-cursor-color', color);
        entry.widgetDom!.textContent = presence.username || 'User';

        const position = {
            lineNumber: presence.cursor.line,
            column: Math.max(1, presence.cursor.column)
        }

        const widget: monaco.editor.IContentWidget = {
            getId: () => `remote.cursor.color.${userId}`,
            getDomNode: () => entry!.widgetDom!,
            getPosition: () => ({
                position,
                preference: [
                    monaco.editor.ContentWidgetPositionPreference.ABOVE,
                    monaco.editor.ContentWidgetPositionPreference.BELOW,
                ]
            })
        };
        try {
            editor.addContentWidget(widget);
            entry.widgetId = widget.getId();
        } catch (error) {
            console.error(error)
        }

    } else {
        const entry = presenceWidgetCache.get(userId);
        if(entry.widgetDom){
            try {
                editor.removeContentWidget({
                    getId: () => `remote.cursor.color.${userId}`,
                    getDomNode: () => entry.widgetDom!,
                    getPosition: () => null
                })
            } catch (error) {
                console.error(error)
            }
        }
    }



    if (presence.selection) {
        decorations.push({
            range: new monaco.Range(
                presence.selection.startLine,
                presence.selection.startColumn,
                presence.selection.endLine,
                presence.selection.endColumn
            ),
            options: {
                className: 'remote-selection',
                inlineClassName: '',
            }
        })
    }

    return editor.deltaDecorations(existingDecos, decorations)
}

function hexToRgba(hex: string, alpha: number): string {
    let c = hex.replace('#', '');
    if (c.length === 3) {
        c = c.split('').map(ch => ch + ch).join('');
    }

    const num = parseInt(c, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = (num) & 255;

    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
