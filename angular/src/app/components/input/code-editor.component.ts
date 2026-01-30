import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ElementRef, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as ace from 'ace-builds';

@Component({
    selector: 'app-code-editor',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="code-editor-container">
      <div #editor class="code-editor"></div>
    </div>
  `,
    styles: [`
    .code-editor-container {
      border: 1px solid rgb(229 231 235);
      border-radius: 0.5rem;
      overflow: hidden;
    }

    .dark .code-editor-container {
      border-color: rgb(55 65 81);
    }

    .code-editor {
      width: 100%;
      height: 400px;
      font-size: 14px;
    }
  `]
})
export class CodeEditorComponent implements OnInit, OnDestroy, OnChanges {
    @ViewChild('editor', { static: true }) editorElement!: ElementRef;
    @Input() value: string = '';
    @Input() language: string = 'javascript';
    @Input() theme: string = 'github';
    @Input() readonly: boolean = false;
    @Output() valueChange = new EventEmitter<string>();
    @Output() languageChange = new EventEmitter<string>();

    private editor: ace.Ace.Editor | null = null;
    private isInitialized = false;

    ngOnInit(): void {
        this.initEditor();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (!this.isInitialized) return;

        if (changes['language'] && !changes['language'].firstChange) {
            this.setLanguage(changes['language'].currentValue);
        }

        if (changes['value'] && !changes['value'].firstChange) {
            const currentValue = this.editor?.getValue() || '';
            if (currentValue !== changes['value'].currentValue) {
                this.editor?.setValue(changes['value'].currentValue || '', -1);
            }
        }

        if (changes['readonly']) {
            this.editor?.setReadOnly(changes['readonly'].currentValue);
        }
    }

    ngOnDestroy(): void {
        if (this.editor) {
            this.editor.destroy();
            this.editor = null;
        }
    }

    private initEditor(): void {
        // Configure Ace
        ace.config.set('basePath', 'https://cdn.jsdelivr.net/npm/ace-builds@1.36.5/src-noconflict');
        ace.config.set('modePath', 'https://cdn.jsdelivr.net/npm/ace-builds@1.36.5/src-noconflict');
        ace.config.set('themePath', 'https://cdn.jsdelivr.net/npm/ace-builds@1.36.5/src-noconflict');
        ace.config.set('workerPath', 'https://cdn.jsdelivr.net/npm/ace-builds@1.36.5/src-noconflict');

        // Initialize editor
        this.editor = ace.edit(this.editorElement.nativeElement);
        this.editor.setTheme(`ace/theme/${this.theme}`);
        this.editor.setValue(this.value || '', -1);
        this.editor.setReadOnly(this.readonly);

        // Set language mode
        this.setLanguage(this.language);

        // Configure editor options
        this.editor.setOptions({
            fontSize: '14px',
            showPrintMargin: false,
            highlightActiveLine: true,
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: false,
            enableSnippets: true,
            tabSize: 2,
            useSoftTabs: true,
        });

        // Listen to changes
        this.editor.on('change', () => {
            const value = this.editor?.getValue() || '';
            this.valueChange.emit(value);
        });

        this.isInitialized = true;
    }

    private setLanguage(language: string): void {
        if (!this.editor) return;

        const modeMap: { [key: string]: string } = {
            'javascript': 'javascript',
            'typescript': 'typescript',
            'python': 'python',
            'java': 'java',
            'csharp': 'csharp',
            'php': 'php',
            'ruby': 'ruby',
            'go': 'golang',
            'rust': 'rust',
            'swift': 'swift',
            'kotlin': 'kotlin',
            'scala': 'scala',
            'r': 'r',
            'perl': 'perl',
            'lua': 'lua',
            'bash': 'sh',
            'shell': 'sh',
            'powershell': 'powershell',
            'sql': 'sql',
            'html': 'html',
            'css': 'css',
            'scss': 'scss',
            'sass': 'sass',
            'less': 'less',
            'json': 'json',
            'xml': 'xml',
            'yaml': 'yaml',
            'markdown': 'markdown',
            'dockerfile': 'dockerfile',
            'terraform': 'terraform',
            'c': 'c_cpp',
            'cpp': 'c_cpp',
            'objectivec': 'objectivec',
        };

        const mode = modeMap[language.toLowerCase()] || 'text';
        this.editor.session.setMode(`ace/mode/${mode}`);
    }

    public getValue(): string {
        return this.editor?.getValue() || '';
    }

    public setValue(value: string): void {
        this.editor?.setValue(value, -1);
    }
}
