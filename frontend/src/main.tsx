import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css';
import 'devicon/devicon.min.css';
import 'tippy.js/dist/tippy.css';


import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import TSWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import JSONWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import CSSWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import HTMLWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';

self.MonacoEnvironment = {
  getWorker(_id, label) {
    if (label === 'typescript' || label === 'javascript') return new TSWorker();
    if (label === 'json') return new JSONWorker();
    if (label === 'css') return new CSSWorker();
    if (label === 'html') return new HTMLWorker();
    return new EditorWorker();
  }
};

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
    <App />
  // </StrictMode>,
)