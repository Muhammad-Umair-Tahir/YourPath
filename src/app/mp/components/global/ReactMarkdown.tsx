"use client";
// ----------------------------
// Imports
// ----------------------------
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css"; // Import KaTeX styles
import Latex from "react-latex-next";
import CodeBlock from "../CodeBlock";

// ----------------------------
// Custom markdown code starts here
// ----------------------------
const CustomMarkdown = ({ content }: { content: string | undefined }) => {
  return (
    <div className="max-w-full overflow-hidden">
      <div className="overflow-hidden">
        <ReactMarkdown
          children={content}
          remarkPlugins={[remarkMath, remarkGfm]} // Enable LaTeX and GitHub-flavored markdown
          rehypePlugins={[rehypeKatex]} // REMOVED rehypeSanitize - it was breaking math rendering
          components={{
            code: ({ inline, className, children, ...props }: any) => {
              const match = /language-(\w+)/.exec(className || "");
              const language = match ? match[1] : "bash";
              if (language === "latex") {
                return (
                  <span className="inline-flex items-center group relative">
                    <Latex
                      className="font-mono text-xs sm:text-sm px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-gray-100 text-gray-800 border border-gray-200 shadow-sm transition-all duration-200 group-hover:shadow-md group-hover:border-gray-300 break-words"
                      {...props}
                    >
                      {`$${children}$`}
                    </Latex>
                  </span>
                );
              }
              return !inline && match ? (
                <CodeBlock
                  language={language}
                  value={String(children)}
                  key={`${language}-${btoa(String(children)).substring(0, 10)}`}
                />
              ) : (
                <span className="inline-flex items-center group relative">
                  <code
                    className="
                      font-mono text-xs sm:text-sm px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md
                      bg-gray-100 text-gray-800 border border-gray-200
                      shadow-sm
                      transition-all duration-200
                      group-hover:shadow-md group-hover:border-gray-300 
                      break-words
                    "
                    {...props}
                  >
                    <span className="opacity-90">{children}</span>
                  </code>

                  <span
                    className="
                      absolute left-0 top-0 h-full w-1 even:bg-blue-500 rounded-l-md opacity-0
                      group-hover:opacity-100 transition-opacity duration-200
                    "
                  ></span>
                </span>
              );
            },
            strong: ({ children }) => (
              <strong className="font-semibold text-base sm:text-[17px]">{children}</strong>
            ),
            h1: ({ children }) => (
              <h1 className="text-2xl sm:text-3xl font-bold my-3 sm:my-5">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-xl sm:text-2xl font-bold my-3 sm:my-5">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-lg sm:text-xl font-semibold my-3 sm:my-5">{children}</h3>
            ),
            p: ({ children }) => (
              <>
                <span className="text-base sm:text-[17px] leading-relaxed my-3 sm:my-5 break-words max-w-xs sm:max-w-lg lg:max-w-2xl text-dark-custom-dark-blue">
                  {children}
                </span>
                <hr className="my-4 sm:my-8 last:hidden h-[0.2px] border-light-light-white " />
              </>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-gray-300 pl-3 sm:pl-4 italic my-2">
                {children}
              </blockquote>
            ),
            ul: ({ children }) => <ul className="list-disc sm:pl-5 my-2 sm:my-3">{children}</ul>,
            ol: ({ children }) => (
              <ol className="list-decimal px-4 sm:pl-5 my-2 sm:my-3">{children}</ol>
            ),
            li: ({ children }) => (
              <li className="mb-1 sm:mb-2 text-dark-custom-dark-blue text-lg">{children}</li>
            ),
            a: ({ href, children }) => {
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
            },
            img: ({ src, alt }) => (
              <div className="my-3 sm:my-4">
                <img
                  src={src || "/placeholder.svg"}
                  alt={alt}
                  className="max-w-full h-auto rounded-md mx-auto"
                  loading="lazy"
                />
              </div>
            ),
            table: ({ children }) => (
              <div className="overflow-auto">
                <table className="w-full border-collapse my-4 text-left">{children}</table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border px-4 py-2 bg-slate-100 font-bold">{children}</th>
            ),
            td: ({ children }) => <td className="border px-4 py-2 text-base sm:text-[17px]">{children}</td>,
            em: ({ children }) => <em className="font-semibold text-base sm:text-[17px]">{children}</em>,
            sup: ({ children }) => <sup className="font-semibold text-base sm:text-[17px]">{children}</sup>,
            span: ({ children, ...props }) => (
              <span className="text-base sm:text-lg my-1 sm:my-2" {...props}>
                {children}
              </span>
            ),
          }}
        />
      </div>
    </div>
  );
};

export default CustomMarkdown;
