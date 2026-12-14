import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import cpp from "react-syntax-highlighter/dist/esm/languages/prism/cpp";
import csharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";
import rust from "react-syntax-highlighter/dist/esm/languages/prism/rust";
import sql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import yaml from "react-syntax-highlighter/dist/esm/languages/prism/yaml";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import php from "react-syntax-highlighter/dist/esm/languages/prism/php";
import ruby from "react-syntax-highlighter/dist/esm/languages/prism/ruby";
import kotlin from "react-syntax-highlighter/dist/esm/languages/prism/kotlin";
import swift from "react-syntax-highlighter/dist/esm/languages/prism/swift";
import docker from "react-syntax-highlighter/dist/esm/languages/prism/docker";
import graphql from "react-syntax-highlighter/dist/esm/languages/prism/graphql";
import diff from "react-syntax-highlighter/dist/esm/languages/prism/diff";
import { Check, Copy } from "lucide-react";

const LANGUAGES = {
  javascript,
  jsx,
  typescript,
  tsx,
  python,
  java,
  cpp,
  csharp,
  go,
  rust,
  sql,
  bash,
  json,
  yaml,
  markup,
  css,
  php,
  ruby,
  kotlin,
  swift,
  docker,
  graphql,
  diff,
};

Object.entries(LANGUAGES).forEach(([name, grammar]) => {
  SyntaxHighlighter.registerLanguage(name, grammar);
});

const LANGUAGE_ALIASES = {
  js: "javascript",
  node: "javascript",
  ts: "typescript",
  py: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  html: "markup",
  xml: "markup",
  svg: "markup",
  cs: "csharp",
  "c#": "csharp",
  "c++": "cpp",
  golang: "go",
  rb: "ruby",
  kt: "kotlin",
  dockerfile: "docker",
  gql: "graphql",
  psql: "sql",
};

const normalizeLanguage = (language = "") =>
  LANGUAGE_ALIASES[language.toLowerCase()] || language.toLowerCase();

const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false);
  const resolvedLanguage = normalizeLanguage(language);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be blocked; fail silently.
    }
  };

  return (
    <div className="code-block">
      <div className="code-block__header">
        <span>{language || "code"}</span>
        <button type="button" onClick={handleCopy} className="code-block__copy">
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={resolvedLanguage || "text"}
        style={vscDarkPlus}
        PreTag="pre"
        customStyle={{
          margin: 0,
          background: "transparent",
          padding: "1rem 1.1rem",
          fontSize: "0.82rem",
        }}
        codeTagProps={{
          style: { fontFamily: "var(--font-mono)" },
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

const markdownComponents = {
  pre: ({ children }) => <>{children}</>,
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    const value = String(children).replace(/\n$/, "");

    if (match) {
      return <CodeBlock language={match[1]} value={value} />;
    }

    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-xl border border-slate-200">
      <table>{children}</table>
    </div>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  ),
};

const AIResponsePreview = ({ content, className = "" }) => {
  if (!content) return null;

  return (
    <div className={`markdown-body ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default AIResponsePreview;
