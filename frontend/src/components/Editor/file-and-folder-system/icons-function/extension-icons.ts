import 'devicon/devicon.min.css';

export function getExtensionIcon(extension: string) {
    switch (extension) {
        case 'py': case 'pyw': return 'devicon-python-plain colored';
        case 'java': return 'devicon-java-plain colored';
        case 'rb': return 'devicon-ruby-plain colored';
        case 'php': return 'devicon-php-plain colored';
        case 'c': return 'devicon-c-plain colored';
        case 'h': return 'devicon-c-plain';
        case 'cpp': case 'cxx': case 'cc': case 'c++': case 'hpp': case 'hh': return 'devicon-cplusplus-plain colored';
        case 'cs': return 'devicon-csharp-plain colored';
        case 'go': return 'devicon-go-plain colored';
        case 'rs': return 'devicon-rust-plain colored';
        case 'swift': return 'devicon-swift-plain colored';
        case 'kt': case 'kts': return 'devicon-kotlin-plain colored';
        case 'scala': return 'devicon-scala-plain colored';
        case 'dart': return 'devicon-dart-plain colored';
        case 'lua': return 'devicon-lua-plain colored';
        case 'sh': case 'bash': return 'devicon-bash-plain colored';
        case 'ps1': case 'psm1': return 'devicon-powershell-plain colored';
        case 'r': return 'devicon-r-plain colored';
        case 'pl': case 'pm': return 'devicon-perl-plain colored';
        case 'ex': case 'exs': return 'devicon-elixir-plain colored';
        case 'elm': return 'devicon-elm-plain colored';
        case 'clj': case 'cljs': return 'devicon-clojure-plain colored';
        case 'jl': return 'devicon-julia-plain colored';
        case 'fs': case 'fsi': case 'fsx': case 'fsscript': return 'devicon-fsharp-plain colored';
        case 'sql': return 'devicon-mysql-plain colored';

        //Javascript and framework Icons
        case 'js': case "mjs": case "cjs": return 'devicon-javascript-plain colored';
        case 'ts': return 'devicon-typescript-plain colored';
        case 'tsx': case 'jsx': return 'devicon-react-original colored';
        case 'vue': return 'devicon-vuejs-plain colored';
        case 'svelte': return 'devicon-svelte-plain colored';
        case 'json': case 'jsonc': return 'devicon-json-plain';

        //MarkUp language icons
        case 'html': case 'htm': return 'devicon-html5-plain colored';
        case 'md': case 'markdown': return 'devicon-markdown-plain';
        case 'xml': case 'svg': case 'xhtml': return 'devicon-xml-plain';

        //Stylesheet icons
        case 'css': return 'devicon-css3-plain colored';
        case 'scss': case 'sass': return 'devicon-sass-plain colored';
        case 'less': return 'devicon-less-plain colored';


        //Docker and other config file
        case 'dockerfile': case 'docker': return 'devicon-docker-plain colored';
        case 'yml': case 'yaml': return 'devicon-yaml-plain';
        case 'toml': return 'devicon-toml-plain';
        case 'ini': case 'cfg': case 'conf': return 'devicon-linux-plain';
        case 'properties': return 'devicon-linux-plain';
        case 'gitignore': return 'devicon-git-plain colored';
        case 'txt': case 'text': return 'devicon-file-plain';

        default: return 'devicon-file-plain';
    }
}

