"use client";
// ------------------------
// Imports
// ------------------------
import Image from "next/image";
import {useState, useRef, useEffect, memo} from "react";
import {ChatbotMessageType} from "@/types";
import CustomMarkdown from "../../components/global/ReactMarkdown";
import CopyButton from "../../components/CopyButton";

// ------------------------
// Messages are being displayed here
// ------------------------
const ChatbotMessages = memo(
  ({
    messages,
    thinking,
    scrollToBottom,
    messagesEndRef,
  }: {
    messages: ChatbotMessageType[];
    thinking: boolean;
    scrollToBottom: any;
    messagesEndRef: any;
  }) => {
    const [timer, setTimer] = useState<number>(0);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // ------------------------
    // Automatically scroll to the bottom when new messages arrive
    // ------------------------
    useEffect(scrollToBottom, [messages]);

    // ------------------------
    // Thinking timer
    // ------------------------
    useEffect(() => {
      let startTime: number;

      if (thinking) {
        startTime = Date.now();
        const interval = setInterval(() => {
          const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
          setTimer(elapsedSeconds);
        }, 1000);

        return () => clearInterval(interval);
      } else {
        setTimer(0);
      }
    }, [thinking]);
    return (
      <>
        <div
          className="flex-1 overflow-hidden py-8 space-y-6 scroll-container mx-auto mb-20 md:mb-32"
          ref={chatContainerRef}
        >
          {messages.map((message: any, index: number) => (
            <div
              key={index}
              className={`flex ${message.role !== "PathAI" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`inline-block rounded-xl break-words overflow-x-scroll scroll-container p-1 ${
                  message.role !== "PathAI"
                    ? "text-light-light-black max-w-2xl lg:max-w-xl pr-3"
                    : "text-light-light-black dark:text-dark-primary-text max-w-2xl lg:max-w-3xl pl-6"
                }`}
              >
                {message.role !== "PathAI" ? (
                  <div className="grid items-center gap-2 justify-end">
                    {/* User Message */}
                    <div className="whitespace-pre-wrap py-2 px-4 lg:p-4 rounded-xl bg-[#E6EFFF]">
                      <bdi>{message.content}</bdi>
                    </div>

                    {/* Copy Button outside the chat bubble */}
                    <div className="flex justify-end">
                      <CopyButton selection={message.content} />
                    </div>
                  </div>
                ) : message.content === "Thinking" && thinking ? (
                  // Thinking Spinner
                  <div className="flex items-center space-x-2">
                    <div className="loader animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                    <span className="text-gray-500 dark:text-gray-300">Thinking... {timer}s</span>
                  </div>
                ) : message.content === "Visualizing" && thinking ? (
                  // Visualization Spinner
                  <div className="flex items-center space-x-2">
                    <div className="loader animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                    <span className="text-gray-500 dark:text-gray-300">
                      Generating Visualization... {timer}s
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-1">
                      <Image
                        src="/Logo/logo.svg"
                        width={60}
                        height={60}
                        alt="MyPath AI"
                        className=""
                        priority={false}
                      />
                      <p className="text-lg font-sans">PathAI</p>
                    </div>

                    <div className={`grid gap-3 pr-8 pl-2 overflow-x-scroll max-w-full`}>
                      {/* Display both text content and visualization if available */}
                      {message.content && (
                        <div className="chatbot">
                          <bdi className="leading-10">
                            <CustomMarkdown content={message.content} />
                          </bdi>
                          <div className="icon">
                            <CopyButton selection={message.content} />
                          </div>
                        </div>
                      )}
                      {message.visualization && (
                        <div className="video mt-4">
                          <video
                            controls
                            className="w-full rounded-lg"
                            src={`/api/visualize/${message.visualization}`}
                          >
                            Your browser does not support the video tag.
                          </video>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </>
    );
  },
);

export default ChatbotMessages;
