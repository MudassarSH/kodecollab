export function getFileExtension(fileName: string): string {
    const parts = fileName.split('.');
    return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
}

export function getMonacoLanguage(language: string): string {
    switch (language) {

        //Programming languages extensions
        case 'py': return 'python';
        case 'pyw': return 'python';
        case 'java': return 'java';
        case 'c': return 'c';
        case 'h': return 'cpp';
        case 'cpp': return 'cpp';
        case 'cxx': return 'cpp';
        case 'cc': return 'cpp';
        case 'c++': return 'cpp';
        case 'hpp': return 'cpp';
        case 'hh': return 'cpp';
        case 'cs': return 'csharp';
        case 'go': return 'go';
        case 'rb': return 'ruby';
        case 'php': return 'php';
        case 'pl': return 'perl';
        case 'pm': return 'perl';
        case 'r': return 'r';
        case 'swift': return 'swift';
        case 'kt': return 'kotlin';
        case 'kts': return 'kotlin';
        case 'scala': return 'scala';
        case 'rs': return 'rust';
        case 'dart': return 'dart';
        case 'lua': return 'lua';
        case 'erl': return 'erlang';
        case 'ex': return 'elixir';
        case 'exs': return 'elixir';
        case 'elm': return 'elm';
        case 'clj': return 'clojure';
        case 'cljs': return 'clojure';
        case 'groovy': return 'groovy';
        case 'jl': return 'julia';
        case 'vb': return 'vb';
        case 'vbs': return 'vb';
        case 'fs': return 'fsharp';
        case 'fsi': return 'fsharp';
        case 'fsx': return 'fsharp';
        case 'fsscript': return 'fsharp';
        case 'matlab': return 'matlab';
        case 'm': return 'objective-c'; // Could also be Matlab
        case 'objc': return 'objective-c';
        case 'ml': return 'ocaml';
        case 'mli': return 'ocaml';
        case 'sql': return 'sql';
        case 'psql': return 'pgsql';
        case 'asm': return 'asm';
        case 's': return 'asm';
        case 'pas': return 'pascal';
        case 'd': return 'd';
        case 'nim': return 'nim';
        case 'ada': return 'ada';
        case 'v': return 'verilog';
        case 'sv': return 'systemverilog';
        case 'vhd': return 'vhdl';
        case 'vhdl': return 'vhdl';
        case 'tcl': return 'tcl';
        case 'lisp': return 'lisp';
        case 'scm': return 'scheme';
        case 'rkt': return 'scheme';
        case 'pro': return 'prolog';
        case 'prolog': return 'prolog';
        case 'coffee': return 'coffeescript';
        case 'litcoffee': return 'coffeescript';
        case 'haskell': return 'haskell';
        case 'hs': return 'haskell';
        case 'purs': return 'purescript';

        //Javascript and framework extensions
        case 'js': return 'javascript';
        case 'jsx': return 'javascriptreact';
        case 'ts': return 'typescript';
        case 'tsx': return 'typescriptreact';
        case 'vue': return 'vue';
        case 'svelte': return 'svelte';
        case 'astro': return 'astro';
        case 'mjs': return 'javascript';
        case 'cjs': return 'cjs';
        case 'json': return 'json';
        case 'jsonc': return 'jsonc';

        //HTML and related extensions
        case 'html': return 'html';
        case 'htm': return 'html';
        case 'xhtml': return 'xml';
        case 'md': return 'markdown';
        case 'xml': return 'xml';
        case 'svg': return 'xml';
        case 'markdown': return 'markdown';
        case 'rst': return 'restructuredtext';

        //Bash and other scripting extensions
        case 'sh': return 'shell';
        case 'bash': return 'shell';
        case 'zsh': return 'shell';
        case 'ksh': return 'shell';
        case 'csh': return 'shell';
        case 'tcsh': return 'shell';
        case 'fish': return 'shell';
        case 'dash': return 'shell';
        case 'command': return 'shell';
        case 'bats': return 'shell';
        case 'ps1': return 'powershell';
        case 'psm1': return 'powershell';
        case 'bat': return 'bat';
        case 'cmd': return 'bat';


        //Docker and config
        case 'dockerfile': return 'dockerfile';
        case 'docker': return 'dockerfile';
        case 'env': return 'dotenv';
        case 'dotenv': return 'dotenv';
        case 'yml': return 'yaml';
        case 'yaml': return 'yaml';
        case 'toml': return 'toml';
        case 'ini': return 'ini';
        case 'cfg': return 'ini';
        case 'conf': return 'ini';
        case 'properties': return 'properties';
        case 'editorconfig': return 'editorconfig';
        case 'gitignore': return 'gitignore';
        case 'npmrc': return 'ini';
        case 'babelrc': return 'json';
        case 'eslintrc': return 'json';
        case 'prettierrc': return 'json';
        case 'stylelintrc': return 'json';


        //Stylesheet Extensions
        case 'css': return 'css';
        case 'scss': return 'scss';
        case 'sass': return 'scss';
        case 'less': return 'less';
        case 'styl': return 'stylus';
        case 'stylus': return 'stylus';
        case 'pcss': return 'css';
        case 'sss': return 'css';

        //Miscellaneous /Config
        case 'log': return 'log';
        case 'txt': return 'plaintext';
        case 'text': return 'plaintext';

        default:
            return 'plaintext';
    }
}