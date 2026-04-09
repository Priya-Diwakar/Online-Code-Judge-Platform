import Editor from "@monaco-editor/react";

interface CodeEditorProps {
  code: string;
  language: string;
  onChange: (value: string) => void;
}

const langMap: Record<string, string> = {
  python: "python",
  java: "java",
  cpp: "cpp",
};

const CodeEditor = ({ code, language, onChange }: CodeEditorProps) => (
  <Editor
    height="100%"
    language={langMap[language] || "python"}
    value={code}
    onChange={(v) => onChange(v ?? "")}
    theme="vs-dark"
    options={{
      fontSize: 13,
      fontFamily: "'JetBrains Mono', monospace",
      minimap: { enabled: false },
      padding: { top: 16 },
      scrollBeyondLastLine: false,
      lineNumbers: "on",
      renderLineHighlight: "line",
      cursorBlinking: "smooth",
      smoothScrolling: true,
      wordWrap: "on",
      tabSize: 4,
    }}
  />
);

export default CodeEditor;
