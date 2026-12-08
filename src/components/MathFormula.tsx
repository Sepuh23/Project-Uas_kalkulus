import React, { useMemo } from 'react';
import katex from 'katex';

const KATEX_CACHE_LIMIT = 400;
const katexHtmlCache = new Map<string, string>();

function renderKatexCached(latex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}:${latex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) return cached;

  let html: string;
  try {
    html = katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
    });
  } catch {
    html = latex;
  }

  if (katexHtmlCache.size >= KATEX_CACHE_LIMIT) {
    const oldestKey = katexHtmlCache.keys().next().value;
    if (oldestKey !== undefined) katexHtmlCache.delete(oldestKey);
  }
  katexHtmlCache.set(key, html);
  return html;
}

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * Renders a LaTeX expression synchronously via KaTeX with bounded memoization.
 */
export const MathFormula: React.FC<MathFormulaProps> = React.memo(
  ({ latex, display = false, className = '' }) => {
    const html = useMemo(
      () => renderKatexCached(latex, display),
      [latex, display]
    );

    if (display) {
      return (
        <div
          className={`overflow-x-auto py-1 ${className}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
);

MathFormula.displayName = 'MathFormula';

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Parses prose containing inline `$...$` or display `$$...$$` LaTeX segments
 * and renders crisp KaTeX inline alongside body text.
 */
export const RichMathText: React.FC<RichMathTextProps> = React.memo(
  ({ text, className = '' }) => {
    const parts = useMemo(() => {
      const tokens: Array<{
        type: 'text' | 'inline' | 'display';
        value: string;
      }> = [];
      const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          tokens.push({
            type: 'text',
            value: text.slice(lastIndex, match.index),
          });
        }
        const raw = match[0];
        if (raw.startsWith('$$')) {
          tokens.push({ type: 'display', value: raw.slice(2, -2).trim() });
        } else {
          tokens.push({ type: 'inline', value: raw.slice(1, -1).trim() });
        }
        lastIndex = regex.lastIndex;
      }

      if (lastIndex < text.length) {
        tokens.push({ type: 'text', value: text.slice(lastIndex) });
      }
      return tokens;
    }, [text]);

    return (
      <span className={className}>
        {parts.map((part, idx) => {
          if (part.type === 'text') {
            return <React.Fragment key={idx}>{part.value}</React.Fragment>;
          }
          return (
            <MathFormula
              key={idx}
              latex={part.value}
              display={part.type === 'display'}
            />
          );
        })}
      </span>
    );
  }
);

RichMathText.displayName = 'RichMathText';
