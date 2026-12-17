'use client';

import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Process LaTeX after initial render
    const container = containerRef.current;
    
    // Find all math expressions and render them
    const mathBlocks = container.querySelectorAll('.math-block, .math-inline');
    mathBlocks.forEach((el) => {
      const latex = el.getAttribute('data-latex');
      if (latex) {
        try {
          katex.render(latex, el as HTMLElement, {
            displayMode: el.classList.contains('math-block'),
            throwOnError: false,
          });
        } catch (e) {
          console.error('KaTeX error:', e);
        }
      }
    });
  }, [content]);

  // Parse markdown content
  const parseContent = (text: string): string => {
    let html = text;

    // Block math: $$...$$
    html = html.replace(/\$\$([\s\S]*?)\$\$/g, (_, latex) => {
      try {
        return `<div class="my-6 overflow-x-auto">${katex.renderToString(latex.trim(), { displayMode: true, throwOnError: false })}</div>`;
      } catch {
        return `<div class="math-block text-red-400" data-latex="${escapeHtml(latex.trim())}">[Math Error]</div>`;
      }
    });

    // Inline math: $...$
    html = html.replace(/\$([^\$\n]+?)\$/g, (_, latex) => {
      try {
        return katex.renderToString(latex.trim(), { displayMode: false, throwOnError: false });
      } catch {
        return `<span class="math-inline text-red-400" data-latex="${escapeHtml(latex.trim())}">[Math Error]</span>`;
      }
    });

    // Code blocks are set aside so later passes (paragraphs, lists, emphasis)
    // can't rewrite their contents, then restored at the end
    const codeBlocks: string[] = [];
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
      const language = lang || 'text';
      codeBlocks.push(`<pre class="!bg-graph-800 border border-graph-700/50 rounded-xl p-4 overflow-x-auto mb-6"><code class="language-${language} text-sm font-mono text-graph-200">${escapeHtml(code.trim())}</code></pre>`);
      return `%%CODEBLOCK${codeBlocks.length - 1}%%`;
    });

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-graph-700 text-graph-100 font-mono text-[0.9em] [overflow-wrap:anywhere]">$1</code>');

    // Headers
    html = html.replace(/^### (.+)$/gm, '<h3 class="font-display text-lg font-semibold text-graph-100 mt-9 mb-3">$1</h3>');
    html = html.replace(/^## (.+)$/gm, (_, title) => `<h2 id="${slugify(title)}" class="font-display text-2xl md:text-[1.75rem] font-bold tracking-tight text-graph-100 mt-14 mb-4 first:mt-0">${title}</h2>`);
    html = html.replace(/^# (.+)$/gm, '<h1 class="font-display text-3xl font-bold text-graph-100 mt-12 mb-6">$1</h1>');

    // Bold and italic
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-graph-100">$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');

    // Lists
    html = html.replace(/^(\d+)\. (.+)$/gm, '<li class="ml-5 mb-2.5 pl-1 leading-relaxed marker:text-graph-500 text-graph-300 list-decimal">$2</li>');
    html = html.replace(/^- (.+)$/gm, '<li class="ml-5 mb-2.5 pl-1 leading-relaxed marker:text-graph-500 text-graph-300 list-disc">$1</li>');

    // Wrap consecutive list items
    html = html.replace(/(<li class="ml-5 mb-2.5 pl-1 leading-relaxed marker:text-graph-500 text-graph-300 list-disc">[\s\S]*?<\/li>\n?)+/g, (match) => {
      return `<ul class="mt-4 mb-6">${match}</ul>`;
    });
    html = html.replace(/(<li class="ml-5 mb-2.5 pl-1 leading-relaxed marker:text-graph-500 text-graph-300 list-decimal">[\s\S]*?<\/li>\n?)+/g, (match) => {
      return `<ol class="mt-4 mb-6">${match}</ol>`;
    });

    // Tables
    html = html.replace(/\|(.+)\|\n\|[-| ]+\|\n((?:\|.+\|\n?)+)/g, (_, header, body) => {
      const headers = header.split('|').filter(Boolean).map((h: string) => 
        `<th class="border-b border-graph-500 py-2.5 pr-4 text-left text-[15px] text-graph-100 font-semibold">${h.trim()}</th>`
      ).join('');
      
      const rows = body.trim().split('\n').map((row: string) => {
        const cells = row.split('|').filter(Boolean).map((c: string) => 
          `<td class="border-b border-graph-600 py-2.5 pr-4 text-[15px] tabular-nums text-graph-300">${c.trim()}</td>`
        ).join('');
        return `<tr>${cells}</tr>`;
      }).join('');

      return `<div class="overflow-x-auto my-6"><table class="w-full text-left border-collapse"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
    });

    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent" target="_blank" rel="noopener noreferrer">$1</a>');

    // Paragraphs: plain lines, including those that open with inline markup
    html = html.replace(/^(?=\w|<(?:strong|em|code|a)\b)(.+)$/gm, '<p class="text-graph-300 leading-[1.75] mb-5">$1</p>');

    return html.replace(/%%CODEBLOCK(\d+)%%/g, (_, i) => codeBlocks[Number(i)]);
  };

  const slugify = (text: string): string =>
    text.toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');

  const escapeHtml = (text: string): string => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  return (
    <div 
      ref={containerRef}
      className="prose-custom"
      dangerouslySetInnerHTML={{ __html: parseContent(content) }}
    />
  );
}
