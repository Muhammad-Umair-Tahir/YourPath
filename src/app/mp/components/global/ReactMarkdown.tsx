"use client";
// ----------------------------
// Imports
// ----------------------------
import React, { memo, useMemo, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css"; // Import KaTeX styles
import CodeBlock from "../CodeBlock";

// ----------------------------
// Optimized constants and patterns (computed once)
// ----------------------------
const MATH_BLOCK_REGEX = /\$\$[\s\S]*?\$\$/g;
const INLINE_MATH_REGEX = /\$([^$\n]+)\$/g;
const LATEX_DISPLAY_MATH_REGEX = /\\\[([\s\S]*?)\\\]/g;
const LATEX_COMMAND_REGEX = /^(.*)\\([a-zA-Z_]+)(\{[^}]*\})*(.*)$/gm;
const MATH_PATTERN_REGEX = /\\[a-zA-Z_]+|[{}^_]|\b[a-zA-Z]\s*[=<>+\-*/]\s*[a-zA-Z0-9]|\b\d+[a-zA-Z]|\b[a-zA-Z]\d+/;
const LATEX_LIKE_CONTENT_REGEX = /\\[a-zA-Z]+|[{}^_]|[a-zA-Z]\s*[=<>]\s*[a-zA-Z]/;
const FRACTION_REGEX = /\\frac\{[^}]*\}\{[^}]*\}/g;

// Pre-compiled environment patterns
const ENVIRONMENTS = [
  'equation', 'align', 'alignat', 'gather', 'multline', 'flalign',
  'eqnarray', 'split', 'array', 'matrix', 'pmatrix', 'bmatrix',
  'vmatrix', 'Vmatrix', 'cases', 'dcases', 'rcases', 'drcases',
  'smallmatrix', 'subarray', 'aligned', 'gathered', 'alignedat'
];

const ENVIRONMENT_PATTERNS = ENVIRONMENTS.map(env =>
  new RegExp(`\\\\begin\\{${env}\\*?\\}([\\s\\S]*?)\\\\end\\{${env}\\*?\\}`, 'g')
);

// Combined math symbols regex for better performance
const MATH_SYMBOLS_REGEX = new RegExp([
  '\\\\(?:alpha|beta|gamma|delta|epsilon|zeta|eta|theta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|upsilon|phi|chi|psi|omega)',
  '\\\\(?:Alpha|Beta|Gamma|Delta|Epsilon|Zeta|Eta|Theta|Iota|Kappa|Lambda|Mu|Nu|Xi|Pi|Rho|Sigma|Tau|Upsilon|Phi|Chi|Psi|Omega)',
  '\\\\(?:sum|prod|int|oint|iint|iiint|lim|sup|inf|max|min)',
  '\\\\(?:sqrt|cbrt)\\{[^}]*\\}',
  '\\\\(?:sin|cos|tan|cot|sec|csc|sinh|cosh|tanh|coth)',
  '\\\\(?:log|ln|exp|det|dim|ker|deg|gcd)',
  '\\\\(?:partial|nabla|infty|pm|mp|times|div|cdot|ast)',
  '\\\\(?:leq|geq|neq|approx|equiv|sim|propto|parallel|perp)',
  '\\\\(?:in|ni|subset|supset|subseteq|supseteq|cap|cup|setminus)',
  '\\\\(?:forall|exists|nexists|therefore|because|implies|iff)'
].join('|'), 'g');

const DOCUMENT_COMMANDS = new Set([
  'documentclass', 'usepackage', 'begin', 'end', 'title',
  'author', 'date', 'maketitle', 'section', 'subsection', 'item'
]);

// Subscript/superscript patterns
const SUBSCRIPT_BRACE_REGEX = /([a-zA-Z0-9)])\s*_\s*\{([^}]+)\}/g;
const SUPERSCRIPT_BRACE_REGEX = /([a-zA-Z0-9)])\s*\^\s*\{([^}]+)\}/g;
const SUBSCRIPT_SIMPLE_REGEX = /([a-zA-Z0-9)])\s*_\s*([a-zA-Z0-9])/g;
const SUPERSCRIPT_SIMPLE_REGEX = /([a-zA-Z0-9)])\s*\^\s*([a-zA-Z0-9])/g;
const ISOLATED_SCRIPT_REGEX = /\b([a-zA-Z0-9]+[_^][a-zA-Z0-9{}]+)\b/g;

// Cleanup patterns
const EXCESSIVE_DOLLARS_REGEX = /\$+/g;
const EMPTY_MATH_REGEX = /\$\s*\$/g;
const EXCESSIVE_NEWLINES_REGEX = /\n\s*\n\s*\n+/g;

// ----------------------------
// Optimized LaTeX preprocessing function with memoization
// ----------------------------
const preprocessLatexContentCache = new Map<string, string>();

const preprocessLatexContent = (content: string | undefined): string => {
  if (!content) return "";

  // Check cache first
  if (preprocessLatexContentCache.has(content)) {
    return preprocessLatexContentCache.get(content)!;
  }

  let processed = content;
  const mathBlocks: string[] = [];
  const mathBlockPlaceholders: string[] = [];

  // Protect existing math blocks (single pass)
  processed = processed
    .replace(MATH_BLOCK_REGEX, (match) => {
      const placeholder = `__MATH_BLOCK_${mathBlocks.length}__`;
      mathBlocks.push(match);
      mathBlockPlaceholders.push(placeholder);
      return placeholder;
    })
    .replace(INLINE_MATH_REGEX, (match, content) => {
      if (LATEX_LIKE_CONTENT_REGEX.test(content)) {
        const placeholder = `__MATH_BLOCK_${mathBlocks.length}__`;
        mathBlocks.push(match);
        mathBlockPlaceholders.push(placeholder);
        return placeholder;
      }
      return match;
    });

  // Convert LaTeX display math delimiters
  processed = processed.replace(LATEX_DISPLAY_MATH_REGEX, '$$\n$1\n$$');

  // Handle LaTeX environments (optimized loop)
  for (const pattern of ENVIRONMENT_PATTERNS) {
    processed = processed.replace(pattern, (match) => `\n$$\n${match}\n$$\n`);
  }

  // Handle standalone LaTeX commands
  processed = processed.replace(LATEX_COMMAND_REGEX, (match, before, command, args, after) => {
    if (match.includes('$$') || DOCUMENT_COMMANDS.has(command)) {
      return match;
    }

    if (MATH_PATTERN_REGEX.test(match)) {
      return `$$${match.trim()}$$`;
    }

    return match;
  });

  // Handle fractions and math symbols (combined operations)
  processed = processed
    .replace(FRACTION_REGEX, (match) =>
      match.includes('$$') ? match : `$${match}$`
    )
    .replace(MATH_SYMBOLS_REGEX, (match) => {
      // Quick check for math mode (optimized)
      const index = processed.indexOf(match);
      const context = processed.substring(Math.max(0, index - 10), index + match.length + 10);
      return context.includes('$$') ? match : `$${match}$`;
    });

  // Handle subscripts and superscripts (batch operations)
  processed = processed
    .replace(SUBSCRIPT_BRACE_REGEX, '$1_{$2}')
    .replace(SUPERSCRIPT_BRACE_REGEX, '$1^{$2}')
    .replace(SUBSCRIPT_SIMPLE_REGEX, '$1_$2')
    .replace(SUPERSCRIPT_SIMPLE_REGEX, '$1^$2')
    .replace(ISOLATED_SCRIPT_REGEX, (match) =>
      match.includes('$') ? match : `$${match}$`
    );

  // Cleanup operations (batch)
  processed = processed
    .replace(EXCESSIVE_DOLLARS_REGEX, (match) => match.length > 2 ? '$$' : match)
    .replace(EMPTY_MATH_REGEX, '');

  // Restore protected math blocks (optimized)
  for (let i = 0; i < mathBlockPlaceholders.length; i++) {
    processed = processed.replace(mathBlockPlaceholders[i], mathBlocks[i]);
  }

  // Final cleanup
  processed = processed.replace(EXCESSIVE_NEWLINES_REGEX, '\n\n');

  // Cache the result (with size limit to prevent memory leaks)
  if (preprocessLatexContentCache.size < 100) {
    preprocessLatexContentCache.set(content, processed);
  } else if (preprocessLatexContentCache.size >= 100) {
    // Clear cache when it gets too large
    preprocessLatexContentCache.clear();
    preprocessLatexContentCache.set(content, processed);
  }

  return processed;
};

// ----------------------------
// Optimized component definitions (defined outside to prevent re-creation)
// ----------------------------
const REMARK_PLUGINS = [remarkMath, remarkGfm];
const REHYPE_PLUGINS = [rehypeKatex];

const CONTAINER_STYLE = { wordBreak: 'break-word' as const };

// Memoized component definitions
const StrongComponent = memo(({ children }: any) => (
  <strong className="font-semibold text-base sm:text-[17px]">{children}</strong>
));
StrongComponent.displayName = 'StrongComponent';

const H1Component = memo(({ children }: any) => (
  <h1 className="text-2xl sm:text-3xl font-bold my-3 sm:my-5">{children}</h1>
));
H1Component.displayName = 'H1Component';

const H2Component = memo(({ children }: any) => (
  <h2 className="text-xl sm:text-2xl font-bold my-3 sm:my-5">{children}</h2>
));
H2Component.displayName = 'H2Component';

const H3Component = memo(({ children }: any) => (
  <h3 className="text-lg sm:text-xl font-semibold my-3 sm:my-5">{children}</h3>
));
H3Component.displayName = 'H3Component';

const PComponent = memo(({ children }: any) => (
  <>
    <span className="text-base sm:text-[17px] leading-relaxed my-3 sm:my-5 break-words max-w-xs sm:max-w-lg lg:max-w-2xl text-dark-custom-dark-blue">
      {children}
    </span>
    <hr className="my-4 sm:my-8 last:hidden h-[0.2px] border-light-light-white " />
  </>
));
PComponent.displayName = 'PComponent';

const BlockquoteComponent = memo(({ children }: any) => (
  <blockquote className="border-l-4 border-gray-300 pl-3 sm:pl-4 italic my-2">
    {children}
  </blockquote>
));
BlockquoteComponent.displayName = 'BlockquoteComponent';

const UlComponent = memo(({ children }: any) => (
  <ul className="list-disc sm:pl-5 my-2 sm:my-3">{children}</ul>
));
UlComponent.displayName = 'UlComponent';

const OlComponent = memo(({ children }: any) => (
  <ol className="list-decimal px-4 sm:pl-5 my-2 sm:my-3">{children}</ol>
));
OlComponent.displayName = 'OlComponent';

const LiComponent = memo(({ children }: any) => (
  <li className="mb-1 sm:mb-2 text-dark-custom-dark-blue text-lg">{children}</li>
));
LiComponent.displayName = 'LiComponent';

const AComponent = memo(({ href, children }: any) => {
  const title = String(children) || href;
  return (
    <div className="my-2">
      <span className="text-sm sm:text-base font-medium text-gray-700">
        <span className="font-semibold">Link:</span>{" "}
        <a
          href={href}
          className="text-dark-logo-primary hover:text-blue-700 underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {title}
        </a>
      </span>
    </div>
  );
});
AComponent.displayName = 'AComponent';

const ImgComponent = memo(({ src, alt }: any) => (
  <div className="my-3 sm:my-4">
    <img
      src={src || "/placeholder.svg"}
      alt={alt}
      className="max-w-full h-auto rounded-md mx-auto"
      loading="lazy"
    />
  </div>
));
ImgComponent.displayName = 'ImgComponent';

const TableComponent = memo(({ children }: any) => (
  <div className="overflow-auto">
    <table className="w-full border-collapse my-4 text-left">{children}</table>
  </div>
));
TableComponent.displayName = 'TableComponent';

const ThComponent = memo(({ children }: any) => (
  <th className="border px-4 py-2 bg-slate-100 font-bold">{children}</th>
));
ThComponent.displayName = 'ThComponent';

const TdComponent = memo(({ children }: any) => (
  <td className="border px-4 py-2 text-base sm:text-[17px]">{children}</td>
));
TdComponent.displayName = 'TdComponent';

const EmComponent = memo(({ children }: any) => (
  <em className="font-semibold text-base sm:text-[17px]">{children}</em>
));
EmComponent.displayName = 'EmComponent';

const SupComponent = memo(({ children }: any) => (
  <sup className="font-semibold text-base sm:text-[17px]">{children}</sup>
));
SupComponent.displayName = 'SupComponent';

const SpanComponent = memo(({ children, ...props }: any) => (
  <span className="text-base sm:text-lg my-1 sm:my-2" {...props}>
    {children}
  </span>
));
SpanComponent.displayName = 'SpanComponent';

// ----------------------------
// Custom markdown code starts here
// ----------------------------
const CustomMarkdown = memo(({ content }: { content: string | undefined }) => {
  // Memoize processed content to avoid reprocessing on re-renders
  const processedContent = useMemo(() => preprocessLatexContent(content), [content]);

  // Memoize components object to prevent recreation
  const components = useMemo(() => ({
    code: ({ inline, className, children, ...props }: any) => {
      const match = /language-(\w+)/.exec(className || "");
      const language = match ? match[1] : "bash";

      // Handle LaTeX code blocks specially
      if (!inline && match && language === "latex") {
        const latexContent = String(children).trim();

        try {
          // Clean LaTeX document structure and convert to processable content
          let processedContent = latexContent
            // Remove LaTeX document structure
            .replace(/\\documentclass[^\n]*/g, '')
            .replace(/\\usepackage[^\n]*/g, '')
            .replace(/\\title\{[^}]*\}/g, '')
            .replace(/\\author\{[^}]*\}/g, '')
            .replace(/\\date\{[^}]*\}/g, '')
            .replace(/\\begin\{document\}/g, '')
            .replace(/\\end\{document\}/g, '')
            .replace(/\\maketitle/g, '')
            .replace(/^%.*$/gm, '') // Remove comments
            .replace(/\\newcommand[^\n]*/g, '')
            .replace(/\\renewcommand[^\n]*/g, '')
            .replace(/\\includegraphics[^\n]*/g, '')
            .replace(/\\label\{[^}]*\}/g, '')
            .replace(/\\ref\{[^}]*\}/g, '')
            .replace(/\\caption\{[^}]*\}/g, '')
            .replace(/\\centering/g, '')
            .replace(/\\begin\{figure\}[\s\S]*?\\end\{figure\}/g, '')

            // Convert sections to headers
            .replace(/\\section\*?\{([^}]+)\}/g, '\n## $1\n')
            .replace(/\\subsection\*?\{([^}]+)\}/g, '\n### $1\n')

            // Clean up whitespace
            .replace(/\n\s*\n\s*\n+/g, '\n\n')
            .trim();

          // Now apply our comprehensive preprocessing
          const finalContent = preprocessLatexContent(processedContent);

          return (
            <div className="my-6 max-w-full" style={CONTAINER_STYLE}>
              <ReactMarkdown
                remarkPlugins={REMARK_PLUGINS}
                rehypePlugins={REHYPE_PLUGINS}
              >
                {finalContent}
              </ReactMarkdown>
            </div>
          );
        } catch (error) {
          console.error('LaTeX processing error:', error);
          return (
            <div className="my-4 p-4 bg-red-50 rounded border border-red-200">
              <p className="text-red-600 text-sm mb-2">LaTeX Processing Error</p>
              <pre className="text-xs text-gray-600 whitespace-pre-wrap break-words">{latexContent}</pre>
            </div>
          );
        }
      }

      // Handle other code blocks
      return !inline && match ? (
        <CodeBlock
          language={language}
          value={String(children)}
          key={`${language}-${btoa(String(children)).substring(0, 10)}`}
        />
      ) : (
        <code
          className="
            font-mono text-xs sm:text-sm px-1.5 sm:px-1.5 py-0.5 sm:py-1 rounded-md
            bg-logo-primary/10 text-gray-800
            break-words
          "
          {...props}
        >
          <span className="opacity-90">{children}</span>
        </code>
      );
    },
    strong: StrongComponent,
    h1: H1Component,
    h2: H2Component,
    h3: H3Component,
    p: PComponent,
    blockquote: BlockquoteComponent,
    ul: UlComponent,
    ol: OlComponent,
    li: LiComponent,
    a: AComponent,
    img: ImgComponent,
    table: TableComponent,
    th: ThComponent,
    td: TdComponent,
    em: EmComponent,
    sup: SupComponent,
    span: SpanComponent,
  }), []);

  return (
    <div className="max-w-full" style={CONTAINER_STYLE}>
      <div className="max-w-full" style={CONTAINER_STYLE}>
        <ReactMarkdown
          children={processedContent}
          remarkPlugins={REMARK_PLUGINS} // Enable LaTeX and GitHub-flavored markdown
          rehypePlugins={REHYPE_PLUGINS} // REMOVED rehypeSanitize - it was breaking math rendering
          components={components}
        />
      </div>
    </div>
  );
});

CustomMarkdown.displayName = 'CustomMarkdown';

export default CustomMarkdown;
