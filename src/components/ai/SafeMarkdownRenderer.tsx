import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { sanitizeHttpUrl } from '../../services/runtimeConfig';

interface SafeMarkdownRendererProps {
  content: string;
  transparent?: boolean;
}

const CodeBlock: React.FC<{ language?: string; code: string; transparent?: boolean }> = ({
  language,
  code,
  transparent = false
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`my-2 rounded-lg overflow-hidden border ${
        transparent
          ? 'ai-assistant-glass-card border-white/20 backdrop-blur-sm'
          : 'border-gray-700 bg-gray-950'
      }`}
    >
      <div
        className={`flex items-center justify-between px-3 py-1.5 border-b text-[10px] ${
          transparent
            ? 'ai-assistant-glass-header border-white/15 text-gray-200'
            : 'bg-gray-900 border-gray-800 text-gray-400'
        }`}
      >
        <span className="font-mono uppercase">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          aria-label="Copy code block"
          className="inline-flex items-center gap-1 text-gray-300 hover:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1.5 py-0.5"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11px] leading-relaxed font-mono text-gray-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInlineMarkdown(text: string, transparent = false): React.ReactNode[] {
  const parts = text.split(/(\*\*.*?\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className={`px-1 py-0.5 rounded border font-mono text-[11px] ${
            transparent
              ? 'ai-assistant-glass-card border-white/20 text-blue-300'
              : 'bg-gray-900 border-gray-700 text-blue-300'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const rawHref = linkMatch[2].trim();
      const safeExternal = sanitizeHttpUrl(rawHref);
      const isInternal = rawHref.startsWith('/') && !rawHref.startsWith('//') && !rawHref.includes('\\');
      if (safeExternal) {
        return (
          <a
            key={i}
            href={safeExternal}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 underline hover:text-blue-300"
          >
            {label}
          </a>
        );
      }
      if (isInternal) {
        return (
          <a key={i} href={rawHref} className="text-blue-400 underline hover:text-blue-300">
            {label}
          </a>
        );
      }
      return label;
    }
    return part;
  });
}

export const SafeMarkdownRenderer: React.FC<SafeMarkdownRendererProps> = ({
  content,
  transparent = false
}) => {
  const segments = content.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < segments.length; i += 3) {
    const plainChunk = segments[i] ?? '';
    const lang = segments[i + 1];
    const code = segments[i + 2];

    if (plainChunk) {
      const lines = plainChunk.split('\n');
      lines.forEach((line, lineIdx) => {
        const key = `${i}-${lineIdx}`;
        if (line.startsWith('### ')) {
          elements.push(
            <h4 key={key} className="font-bold text-white text-xs mt-2 mb-1">
              {line.slice(4)}
            </h4>
          );
        } else if (line.startsWith('## ')) {
          elements.push(
            <h3 key={key} className="font-bold text-white text-sm mt-2 mb-1">
              {line.slice(3)}
            </h3>
          );
        } else if (line.startsWith('- ')) {
          elements.push(
            <li key={key} className={`ml-4 list-disc ${transparent ? 'text-gray-100' : 'text-gray-200'}`}>
              {renderInlineMarkdown(line.slice(2), transparent)}
            </li>
          );
        } else if (/^\d+\.\s/.test(line)) {
          elements.push(
            <li key={key} className={`ml-4 list-decimal ${transparent ? 'text-gray-100' : 'text-gray-200'}`}>
              {renderInlineMarkdown(line.replace(/^\d+\.\s/, ''), transparent)}
            </li>
          );
        } else if (line.trim() === '') {
          elements.push(<div key={key} className="h-1.5" />);
        } else {
          elements.push(
            <p key={key} className="leading-relaxed break-words">
              {renderInlineMarkdown(line, transparent)}
            </p>
          );
        }
      });
    }

    if (code !== undefined) {
      elements.push(
        <CodeBlock
          key={`code-${i}`}
          language={lang}
          code={code.trimEnd()}
          transparent={transparent}
        />
      );
    }
  }

  return <div className="space-y-1">{elements}</div>;
};