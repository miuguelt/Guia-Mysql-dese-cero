import Editor from '@monaco-editor/react';

interface SQLEditorProps {
  query: string;
  onChange: (value: string | undefined) => void;
  onRun: () => void;
}

export function SQLEditor({ query, onChange, onRun }: SQLEditorProps) {
  return (
    <div className="flex flex-col h-full bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md overflow-hidden">
      <div className="flex justify-between items-center px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)]">
        <span className="text-sm font-medium text-[var(--color-text-muted)]">SQL Editor</span>
        <button
          onClick={onRun}
          className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
        >
          Ejecutar
        </button>
      </div>
      <div className="flex-1">
        <Editor
          height="100%"
          defaultLanguage="sql"
          theme="vs-dark"
          value={query}
          onChange={onChange}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            padding: { top: 16 },
            scrollBeyondLastLine: false,
          }}
        />
      </div>
    </div>
  );
}
