"use client";
import Image from "next/image";
import { useState, useRef, useEffect, memo, useCallback } from "react";
import { Role } from "@/types";
import CustomMarkdown from "../../components/global/ReactMarkdown";
import { CopyButton, ShareButton, ThumbsDown, ThumbsUp } from "../../components/CopyButton";
import { ChevronDown, Loader2 } from "lucide-react";
import { socket } from "@/lib/socketClient";
import { useChatbotStore } from "../../store/chatbotStore";
import Cookies from "js-cookie";
import HighlightedMessage from "../../components/global/HighlightedMessage";
import ChatAlert from "../../components/global/ChatAlert";

const ChatbotMessages = memo(() => {
  const token = Cookies.get("serviceToken");
  const messages = useChatbotStore(useCallback((state) => state.messages, []));
  const sessionID = useChatbotStore(useCallback((state) => state.sessionID, []));
  const mode = useChatbotStore(useCallback((state) => state.mode, []));
  const setMessages = useChatbotStore(useCallback((state) => state.setMessages, []));
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const [thinkingMessage, setThinkingMessage] = useState<string | null>(null);
  const [thinkingMode, setThinkingMode] = useState<boolean>(false);
  const [isDropdown, setIsDropdown] = useState<boolean>(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
      setIsButtonVisible(!isNearBottom);
    }
  };

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll);
      handleScroll();
      return () => {
        scrollContainer.removeEventListener("scroll", handleScroll);
      };
    }
  }, []);

  useEffect(() => scrollToBottom(), [messages]);

  useEffect(() => {
    if (!socket.connected) socket.connect();

    const handleResponseChunk = (data: { type: string; role: Role; chunk: string }) => {
      setMessages((prev: any[]) => {
        if (data.type === "thinking_start") {
          return [
            ...prev,
            {
              type: "thinking",
              content: data.chunk || "Thinking...",
              role: "PathAI",
              conversation_id: sessionID,
              category: "chat",
            },
          ];
        }

        // When actual content starts coming, remove all thinking messages
        if (data.type === "content_start" || data.type === "content") {
          const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");

          const lastMessage = filteredPrev[filteredPrev.length - 1];
          const newMessage = {
            type: data.type,
            content: data.chunk,
            role: data.role,
            conversation_id: sessionID,
            category: "chat",
          };

          if (lastMessage?.role === "PathAI") {
            return filteredPrev.map((msg: any, index: any) =>
              index === filteredPrev.length - 1
                ? { ...msg, content: msg.content + newMessage.content }
                : msg,
            );
          }

          return [...filteredPrev, newMessage];
        }

        // For thinking content updates
        if (data.type === "thinking_content") {
          return prev.map((msg: any, i: number) =>
            msg.type === "thinking" && i === prev.length - 1 ? { ...msg, content: data.chunk } : msg,
          );
        }

        // Default case - filter out thinking messages and add new content
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        return [
          ...filteredPrev,
          {
            type: data.type,
            content: data.chunk,
            role: data.role,
            conversation_id: sessionID,
            category: "chat",
          },
        ];
      });
    };
    socket.emit("join_room", {
      user_id: token,
      chat_id: sessionID,
    });

    socket.on("reconnect", () => {
      socket.emit("join_room", { user_id: token, chat_id: sessionID });
    });

    socket.on("response_chunk", handleResponseChunk);

    return () => {
      socket.off("response_chunk", handleResponseChunk);
    };
  }, [sessionID]);

  // Hide messages during quiz mode - moved to end after all hooks
  if (mode === "quiz") {
    return null;
  }

  return (
    <>
      <div
        className="flex-1 py-8 lg:px-8 xl:pr-14 xl:pl-0 space-y-6 mx-auto mb-20 md:mb-32 w-full md:w-[39rem] lg:w-[50rem] scroll-container"
        ref={scrollContainerRef}
      >
        {messages.map((message: any, index: number) => {
          // Skip rendering if message has no content
          if (!message || typeof message.content === 'undefined') return null;

          // Render chat alerts (system notifications)
          if (message.type === "alert") {
            return (
              <div key={index}>
                <ChatAlert
                  type={message.alertType}
                  title={message.title}
                  message={message.content}
                  score={message.score}
                />
              </div>
            );
          }

          return (
            <div
              key={index}
              className={`flex ${message.role !== "PathAI" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`inline-block rounded-xl break-words overflow-x-scroll scroll-container p-1 ${message.role !== "PathAI"
                  ? "text-light-light-black max-w-2xl lg:max-w-xl"
                  : "text-light-light-black max-w-xs sm:max-w-xl lg:max-w-3xl"
                  }`}
              >
                {message.role !== "PathAI" ? (
                  <div className="grid items-center group gap-2 justify-end">
                    {/* User Message */}
                    <div className="whitespace-pre-wrap py-2 px-4 lg:p-4 rounded-2xl rounded-br-sm bg-[#E6EFFF] border border-text-blue/20 font-poppins">
                      <HighlightedMessage content={message.content} attachments={message.attachments} />
                    </div>

                    {/* Copy Button outside the chat bubble */}
                    <div className="flex justify-end group-hover:opacity-100 opacity-0 transition-opacity duration-300">
                      <CopyButton selection={message.content} />
                    </div>
                  </div>
                ) : (
                  <>
                    {message.type === "thinking" ? (
                      <div className="flex items-center space-x-2 p-4">
                        <Loader2 className="animate-spin dark:text-logo-primary text-text-blue" />
                        <span className="text-gray-500">{message.content}</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-1">
                          <Image src="/Logo/logo.svg" width={50} height={50} alt="MyPath AI" />
                          {/* <p className="text-lg font-poppins">PathAI</p> */}
                        </div>
                        <div className="grid gap-3 px-1 max-w-full group">
                          {message.content && (
                            <div className="chatbot">
                              <bdi className="leading-10 font-sans">
                                <CustomMarkdown content={message.content} />
                              </bdi>
                              <div className="flex items-center mt-1 gap-3">
                                <div className="icon">
                                  <CopyButton selection={message.content} />
                                </div>
                                <div className="icon">
                                  <ThumbsUp />
                                </div>
                                <div className="icon">
                                  <ThumbsDown />
                                </div>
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
                  </>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to Bottom Button */}
      {isButtonVisible && (
        <button
          className="fixed bottom-32 right-8 p-2 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors"
          onClick={scrollToBottom}
        >
          <ChevronDown className="w-5 h-5 text-gray-600" />
        </button>
      )}
    </>
  );
});

ChatbotMessages.displayName = "ChatbotMessages";

export default ChatbotMessages;
