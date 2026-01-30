export interface ProgrammingLanguage {
    value: string;
    label: string;
    icon?: string;
}

export const PROGRAMMING_LANGUAGES: ProgrammingLanguage[] = [
    // General Purpose Languages
    { value: 'javascript', label: 'JavaScript', icon: 'mdi-language-javascript' },
    { value: 'typescript', label: 'TypeScript', icon: 'mdi-language-typescript' },
    { value: 'python', label: 'Python', icon: 'mdi-language-python' },
    { value: 'java', label: 'Java', icon: 'mdi-language-java' },
    { value: 'csharp', label: 'C#', icon: 'mdi-language-csharp' },
    { value: 'php', label: 'PHP', icon: 'mdi-language-php' },
    { value: 'ruby', label: 'Ruby', icon: 'mdi-language-ruby' },
    { value: 'go', label: 'Go', icon: 'mdi-language-go' },
    { value: 'rust', label: 'Rust', icon: 'mdi-language-rust' },
    { value: 'swift', label: 'Swift', icon: 'mdi-language-swift' },
    { value: 'kotlin', label: 'Kotlin', icon: 'mdi-language-kotlin' },
    { value: 'scala', label: 'Scala' },
    { value: 'r', label: 'R', icon: 'mdi-language-r' },
    { value: 'perl', label: 'Perl' },
    { value: 'lua', label: 'Lua', icon: 'mdi-language-lua' },

    // C/C++ Family
    { value: 'c', label: 'C', icon: 'mdi-language-c' },
    { value: 'cpp', label: 'C++', icon: 'mdi-language-cpp' },
    { value: 'objectivec', label: 'Objective-C' },

    // Shell & Scripting
    { value: 'bash', label: 'Bash', icon: 'mdi-bash' },
    { value: 'shell', label: 'Shell', icon: 'mdi-console' },
    { value: 'powershell', label: 'PowerShell', icon: 'mdi-powershell' },

    // Database
    { value: 'sql', label: 'SQL', icon: 'mdi-database' },

    // Web Technologies
    { value: 'html', label: 'HTML', icon: 'mdi-language-html5' },
    { value: 'css', label: 'CSS', icon: 'mdi-language-css3' },
    { value: 'scss', label: 'SCSS' },
    { value: 'sass', label: 'Sass' },
    { value: 'less', label: 'Less' },

    // Data & Config
    { value: 'json', label: 'JSON' },
    { value: 'xml', label: 'XML' },
    { value: 'yaml', label: 'YAML' },
    { value: 'markdown', label: 'Markdown', icon: 'mdi-language-markdown' },

    // DevOps & Infrastructure
    { value: 'dockerfile', label: 'Dockerfile', icon: 'mdi-docker' },
    { value: 'terraform', label: 'Terraform' },
];

export const ITEM_TYPES = [
    { value: 'COMMAND', label: 'item.types.command', icon: 'mdi-console' },
    { value: 'VARIABLE', label: 'item.types.variable', icon: 'mdi-variable' },
    { value: 'SECRET', label: 'item.types.secret', icon: 'mdi-key-variant' },
    { value: 'CODE', label: 'item.types.code', icon: 'mdi-code-braces' },
];

export const SHELL_TYPES = [
    { value: 'sh', label: 'Sh / Bash', icon: 'mdi-bash' },
    { value: 'zsh', label: 'Zsh', icon: 'mdi-apple-safari' },
    { value: 'fish', label: 'Fish', icon: 'mdi-fish' },
    { value: 'powershell', label: 'PowerShell', icon: 'mdi-powershell' },
];
