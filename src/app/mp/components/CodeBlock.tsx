"use client";

import type React from "react";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy, Code, Terminal, FileCode, Download } from "lucide-react";
// import {useMainAppStore} from "../store/mainAppStore";

interface CodeBlockProps {
  language: string;
  value: string;
  showLineNumbers?: boolean;
  fileName?: string;
}

// Map of language names to display names and icons
const languageMap: Record<string, { label: string; icon: React.ReactNode }> = {
  javascript: {
    label: "JavaScript",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
  typescript: {
    label: "TypeScript",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
  jsx: {
    label: "JSX",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
  tsx: {
    label: "TSX",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
  html: {
    label: "HTML",
    icon: <Code className="h-3.5 w-3.5" />,
  },
  css: {
    label: "CSS",
    icon: <Code className="h-3.5 w-3.5" />,
  },
  json: {
    label: "JSON",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
  bash: {
    label: "Bash",
    icon: <Terminal className="h-3.5 w-3.5" />,
  },
  shell: {
    label: "Shell",
    icon: <Terminal className="h-3.5 w-3.5" />,
  },
  python: {
    label: "Python",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
  mermaid: {
    label: "Mermaid",
    icon: <FileCode className="h-3.5 w-3.5" />,
  },
};

const CodeBlock: React.FC<CodeBlockProps> = ({
  language,
  value,
  showLineNumbers = true,
  fileName,
}) => {
  const [copied, setCopied] = useState(false);
  const [mermaidError, setMermaidError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [renderedSvg, setRenderedSvg] = useState<string | null>(null);
  const mermaidContainerRef = useRef<HTMLDivElement>(null);
  // const {dark} = useMainAppStore();

  const isMermaid = language.toLowerCase() === 'mermaid';

  // Create a stable hash of the mermaid content to prevent unnecessary re-renders
  const mermaidHash = useMemo(() => {
    if (!isMermaid) return null;
    return btoa(value).replace(/[^a-zA-Z0-9]/g, '').substring(0, 10);
  }, [isMermaid, value]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy code: ", error);
    }
  };

  // Use a ref to track if we've already rendered this content
  const hasRenderedRef = useRef<string | null>(null);
  const isRenderingRef = useRef(false);

  // Memoized render function to prevent unnecessary re-renders
  const renderMermaid = useCallback(async () => {
    if (!isMermaid || !mermaidContainerRef.current) return;
    
    // Check if we've already rendered this exact content
    if (hasRenderedRef.current === value || isRenderingRef.current) {
      return;
    }

    try {
      isRenderingRef.current = true;
      setIsLoading(true);
      setMermaidError(null);

      // Dynamically import Mermaid
      const mermaid = (await import('mermaid')).default;

      // Initialize Mermaid
      mermaid.initialize({
        startOnLoad: false,
        theme: 'neutral',
        securityLevel: 'loose',
      });

      // Generate unique ID using the hash
      const id = `mermaid-diagram-${mermaidHash}`;

      // Render the diagram
      const { svg } = await mermaid.render(id, value);
      
      // Update the DOM immediately and mark as rendered
      if (mermaidContainerRef.current) {
        mermaidContainerRef.current.innerHTML = svg;
        
        // Optional styling
        const svgElement = mermaidContainerRef.current.querySelector('svg');
        if (svgElement) {
          svgElement.style.maxWidth = '60%';
          svgElement.style.height = 'auto';
          svgElement.style.borderRadius = '8px';
        }
        
        hasRenderedRef.current = value;
        setRenderedSvg(svg);
      }
      
      setIsLoading(false);

    } catch (error) {
      console.error('Failed to render Mermaid diagram:', error);
      setMermaidError('Failed to render diagram. Please check your syntax.');
      setIsLoading(false);
    } finally {
      isRenderingRef.current = false;
    }
  }, [isMermaid, value, mermaidHash]);

  // Single effect to handle all mermaid rendering
  useEffect(() => {
    if (isMermaid) {
      // If the value changed, reset everything
      if (hasRenderedRef.current !== value) {
        hasRenderedRef.current = null;
        setRenderedSvg(null);
        setMermaidError(null);
        setIsLoading(false);
        
        // Render the new content
        renderMermaid();
      }
    }
  }, [isMermaid, value, renderMermaid]);

  // Get language display info
  const languageInfo = languageMap[language.toLowerCase()] || {
    label: language.charAt(0).toUpperCase() + language.slice(1),
    icon: <Code className="h-3.5 w-3.5" />,
  };

  // If it's a Mermaid diagram, render it directly without code block styling
  if (isMermaid) {
    return (
      <div className="my-4 w-full">
        {mermaidError ? (
          <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm border border-red-200">
            {mermaidError}
            <pre className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-auto">
              {value}
            </pre>
          </div>
        ) : (
          <div className="flex flex-col">
            <div
              ref={mermaidContainerRef}
              className="flex justify-center items-center min-h-[50px] w-full mermaid-container"
              style={{ contain: 'layout style paint' }}
            >
              {isLoading && !hasRenderedRef.current && (
                <div className="animate-pulse text-gray-500 text-sm">Loading diagram...</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // For non-Mermaid code blocks, use the original styling
  return (
    <div className="group relative my-6 rounded-xl w-full max-w-xs sm:max-w-[550px] lg:max-w-3xl xl:max-w-[750px] border border-dark-button-blue shadow-md transition-all duration-300 hover:shadow-lg">
      {/* Header with filename and language */}
      <div className="flex items-center justify-between px-4 py-2 bg-dark-text-hover">
        {fileName ? (
          <div className="flex items-center space-x-2 text-sm text-white/80">
            <FileCode className="h-4 w-4" />
            <span className="font-medium">{fileName}</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 text-sm text-white/80">
            {languageInfo.icon}
            <span className="font-medium">{languageInfo.label}</span>
          </div>
        )}

        <div className="flex space-x-2">
          <button
            onClick={handleCopy}
            className={`
              flex items-center space-x-1.5 px-3 py-2 rounded-md text-xs font-medium
              transition-all duration-300 focus:outline-none
              ${copied ? "bg-green-100 text-green-700" : "text-white/80 border border-white/80 hover:bg-gray-200 hover:text-gray-700"}
            `}
            aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code content */}
      <div className="relative max-w-full overflow-x-auto [&>pre]:!max-w-[calc(100vw-1rem)] lg:[&>pre]:!max-w-[calc(100vw-20rem)]">
        <SyntaxHighlighter
          language={language}
          style={dracula}
          showLineNumbers={showLineNumbers}
          wrapLines={true}
          lineNumberStyle={{
            minWidth: "2.5em",
            paddingRight: "1em",
            color: "#6B7280",
            textAlign: "left",
            userSelect: "none",
          }}
          customStyle={{
            margin: 0,
            borderRadius: 0,
            padding: "1rem",
            fontSize: "0.9rem",
            maxWidth: "100%", // Add this
          }}
          codeTagProps={{
            className: "font-mono",
          }}
        >
          {value}
        </SyntaxHighlighter>
      </div>

      {/* Optional footer with additional info */}
      {value.length > 5 && (
        <div className="px-4 py-1.5 text-xs text-white/80 bg-dark-text-hover border-t border-dark-button-blue ">
          {value.split("\n").length} lines
        </div>
      )}
    </div>
  );
};

export default CodeBlock;