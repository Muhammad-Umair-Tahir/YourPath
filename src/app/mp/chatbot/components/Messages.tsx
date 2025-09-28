"use client";
import Image from "next/image";
import {useState, useRef, useEffect, memo, useCallback} from "react";
import CustomMarkdown from "../../components/global/ReactMarkdown";
import {CopyButton} from "../../components/CopyButton";
import {ChevronDown, FileIcon, X, ExternalLink, Eye, EyeClosed} from "lucide-react";
import {socket} from "@/lib/socketClient";
import {useChatbotStore} from "../../store/chatbotStore";
import Cookies from "js-cookie";
import HighlightedMessage from "../../components/global/HighlightedMessage";
import ChatAlert from "../../components/global/ChatAlert";
import quizStore from "../../store/quizStore";
import {useToast} from "../../components/Toast";
import {events} from "@/data/socket/constants";
// Video visualization components
import VideoStatusIndicator from "./VideoStatusIndicator";
import VideoPlayerComponent from "./VideoPlayerComponent";
import {Streamdown} from "streamdown";
import flashcardStore from "../../store/flashcardStore";
import axios from "axios";
import {Storybook} from "@/types";
import StorybookModal from "./StorybookModal";
import stateStore from "@/store/zuStore";

// FlashcardStack Component
const FlashcardStack = memo(({flashcards, title}: {flashcards: any[]; title: string}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  if (!flashcards || flashcards.length === 0) return null;

  return (
    <div className="mt-4 w-full">
      {/* Header */}
      <div className="mb-4">
        <h4 className="font-medium text-amber-800">Flashcards: {title}</h4>
        <p className="text-sm text-amber-700">{flashcards.length} cards</p>
      </div>

      {/* Card Stack Container */}
      <div className="relative h-64 w-full max-w-md mx-auto">
        {flashcards.map((flashcard, index) => {
          const offset = index - currentIndex;
          const isVisible = Math.abs(offset) <= 2;

          if (!isVisible) return null;

          return (
            <div
              key={index}
              className={`absolute inset-0 transition-all duration-300 ease-in-out cursor-pointer ${
                offset === 0 ? "z-30" : offset === 1 ? "z-20" : "z-10"
              }`}
              style={{
                transform: `translateX(${offset * 8}px) translateY(${Math.abs(offset) * 4}px) scale(${1 - Math.abs(offset) * 0.05})`,
              }}
              onClick={offset === 0 ? flipCard : undefined}
            >
              {/* Card with flip animation */}
              <div className="relative w-full h-full" style={{perspective: "1000px"}}>
                <div
                  className="relative w-full h-full transition-transform duration-500"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: isFlipped && offset === 0 ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Front of card */}
                  <div
                    className="absolute inset-0 w-full h-full"
                    style={{backfaceVisibility: "hidden"}}
                  >
                    <div className="w-full h-full bg-white rounded-xl shadow-lg border border-amber-100 p-6 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-lg font-medium text-gray-900">{flashcard.front}</div>
                      </div>
                    </div>
                  </div>

                  {/* Back of card */}
                  <div
                    className="absolute inset-0 w-full h-full"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div className="w-full h-full bg-white rounded-xl shadow-lg border border-amber-200 p-6 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-sm text-amber-700 mb-2">Answer</div>
                        <div className="text-lg font-medium text-gray-900">{flashcard.back}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          onClick={prevCard}
          disabled={currentIndex === 0}
          className={`p-2 rounded-full transition-all ${
            currentIndex === 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-gray-200 hover:bg-gray-300 text-gray-700"
          }`}
        >
          <ChevronDown className="w-4 h-4 rotate-90" />
        </button>

        <button
          onClick={flipCard}
          className="px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors shadow"
        >
          {isFlipped ? <EyeClosed className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>

        <button
          onClick={nextCard}
          disabled={currentIndex === flashcards.length - 1}
          className={`p-2 rounded-full transition-all ${
            currentIndex === flashcards.length - 1
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-gray-200 hover:bg-gray-300 text-gray-700"
          }`}
        >
          <ChevronDown className="w-4 h-4 -rotate-90" />
        </button>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center justify-center mt-4 gap-1">
        {flashcards.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentIndex ? "bg-logo-primary" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
});

FlashcardStack.displayName = "FlashcardStack";

const ChatbotMessages = memo(() => {
  const {setQuiz, setShowQuiz, setQuizId} = quizStore();
  const {setShowFlashcard, flashcards, setFlashcardTitle, setFlashcards} = flashcardStore();
  const token = Cookies.get("serviceToken");

  // RTL support
  const locale = Cookies.get("locale") || "en";
  const isRTL = locale === "ur" || locale === "pa";

  const agentName = useChatbotStore(useCallback((state) => state.agentName, []));
  const messages = useChatbotStore(useCallback((state) => state.messages, []));
  const sessionID = useChatbotStore(useCallback((state) => state.sessionID, []));
  const mode = useChatbotStore(useCallback((state) => state.mode, []));
  const setMode = useChatbotStore(useCallback((state) => state.setMode, []));
  const setMessages = useChatbotStore(useCallback((state) => state.setMessages, []));
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const [showThinking, setShowThinking] = useState(true);
  const [currentMessage, setCurrentMessage] = useState("AI is thinking...");
  const [thinkingMessageIndex, setThinkingMessageIndex] = useState(0);
  const {showToast, hideToast} = useToast();
  const [thinkingToastId, setThinkingToastId] = useState<string | null>(null);
  const [storybook, setStorybook] = useState<Storybook | null>(null);
  const [openStorybook, setOpenStorybook] = useState(false);
  const {setIsCollapsed} = stateStore();
  const [textbookTitle, setTextbookTitle] = useState<string>("");

  const thinkingMessages = [
    "Thinking...",
    "Analyzing your request...",
    "Processing information...",
    "Generating response...",
    "Almost ready...",
  ];

  const [selectedAttachment, setSelectedAttachment] = useState<{
    url: string;
    name: string;
    type: string;
  } | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
  }, []);

  const handleScroll = useCallback(() => {
    if (scrollContainerRef.current) {
      const {scrollTop, scrollHeight, clientHeight} = scrollContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
      setIsButtonVisible(!isNearBottom);
    }
  }, []);

  const openAttachmentPreview = useCallback(
    (attachment: {url: string; name: string; type: string}) => {
      setSelectedAttachment(attachment);
      setIsPreviewOpen(true);
    },
    [],
  );

  const closeAttachmentPreview = useCallback(() => {
    setIsPreviewOpen(false);
    setSelectedAttachment(null);
  }, []);

  const downloadAttachment = useCallback(() => {
    if (selectedAttachment) {
      const link = document.createElement("a");
      link.href = selectedAttachment.url;
      link.download = selectedAttachment.name;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [selectedAttachment]);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll);
      handleScroll();
      return () => scrollContainer.removeEventListener("scroll", handleScroll);
    }
  }, [handleScroll]);

  // Scroll to bottom whenever user message arrives
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role !== "YourPath") {
      scrollToBottom();
    }
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isPreviewOpen) {
        closeAttachmentPreview();
      }
    };

    if (isPreviewOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [isPreviewOpen, closeAttachmentPreview]);

  const handleResponseChunk = useCallback(
    (data: any) => {
      setMessages((prev: any[]) => {
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        const lastIndex = filteredPrev.length - 1;
        const lastMessage = filteredPrev[lastIndex];

        if (lastMessage?.role === "PathAI") {
          // append new chunk
          if (!lastMessage.content.includes(data.chunk)) {
            const updatedMessage = {
              ...lastMessage,
              content: lastMessage.content + (data.chunk || ""),
            };

            // replace only the last PathAI message
            return [...filteredPrev.slice(0, lastIndex), updatedMessage];
          }
          return filteredPrev;
        }

        // if no PathAI message yet, create new one
        return [
          ...filteredPrev,
          {
            content: data.chunk || "",
            role: "PathAI",
            conversation_id: sessionID,
            category: "chat",
          },
        ];
      });
    },
    [sessionID, setMessages],
  );

  const handleQuizArtifactGenerated = useCallback(
    (data: any) => {
      const {intro_text, quiz_id, topic, quiz_data} = data;

      setQuizId(quiz_id);
      setQuiz(quiz_data.questions);

      const quizMessage = {
        content: intro_text,
        role: "PathAI",
        agentName: agentName,
        conversation_id: sessionID,
        category: "quiz",
        type: "quiz_artifact",
        quiz_id: quiz_id,
        topic: topic,
        quiz_data: quiz_data,
      };

      setMessages((prev: any[]) => {
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        return [...filteredPrev, quizMessage];
      });
    },
    [sessionID, setMessages, setQuizId, setQuiz],
  );

  const handleFlashcardGenerated = useCallback(
    (data: any) => {
      const {intro_text, flashcard_data} = data;
      const {flashcards, title} = flashcard_data;

      setShowFlashcard(true);
      setFlashcards(flashcards);
      setFlashcardTitle(title);

      const flashcardMessage = {
        content: intro_text,
        role: "PathAI",
        conversation_id: sessionID,
        category: "flashcard",
        type: "flashcard_artifact",
        title: title,
        flashcards_data: flashcards,
      };

      setMessages((prev: any[]) => {
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        return [...filteredPrev, flashcardMessage];
      });
    },
    [sessionID, setMessages, setFlashcards, setFlashcardTitle, setShowFlashcard],
  );

  const handleThinkingStart = useCallback(() => {
    setThinkingMessageIndex(0);
    setCurrentMessage(thinkingMessages[0]);
    setShowThinking(true);

    if (!thinkingToastId) {
      const id = showToast({
        message: "PathAI is thinking...",
        status: "loading",
        duration: 0,
        position: "top-center",
        showClose: false,
      });
      setThinkingToastId(id);
    }

    const thinkingMessage = {
      content: thinkingMessages[0],
      role: "PathAI",
      conversation_id: sessionID,
      category: "chat",
      type: "thinking",
    };

    setMessages((prev: any[]) => {
      const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
      return [...filteredPrev, thinkingMessage];
    });
  }, [sessionID, setMessages, thinkingMessages, showToast, thinkingToastId]);

  const handleThinkingEnd = useCallback(() => {
    setShowThinking(false);

    if (thinkingToastId) {
      hideToast(thinkingToastId);
      setThinkingToastId(null);
    }

    setMessages((prev: any[]) => {
      const filtered = prev.filter((msg: any) => msg.type !== "thinking");
      return filtered;
    });
  }, [setMessages, hideToast, thinkingToastId]);

  // Add this new helper function at the top level of your component
  const addMessageKeys = (messages: any[]) => {
    return messages.map((message) => ({
      ...message,
      key: `${message.role}-${Date.now()}-${Math.random()}`,
    }));
  };

  // Replace the existing handleGenerationComplete function
  const handleGenerationComplete = useCallback(() => {
    setMessages((prev: any[]) => {
      // Add unique keys to force re-render of all messages
      const messagesWithKeys = addMessageKeys(prev);

      // Update the last AI message specifically
      const lastIndex = messagesWithKeys.length - 1;
      if (lastIndex >= 0 && messagesWithKeys[lastIndex].role === "PathAI") {
        messagesWithKeys[lastIndex] = {
          ...messagesWithKeys[lastIndex],
          forceRender: true, // Add a flag to force markdown update
        };
      }

      return messagesWithKeys;
    });
  }, [setMessages]);

  const handleStorybookResult = useCallback(
    async (data: any) => {
      console.log(data);

      const storybookMessage = {
        content: "Storybook rendered successfully.",
        role: "PathAI",
        agentName: agentName,
        conversation_id: sessionID,
        category: "storybook",
        type: "storybook_artifact",
        storybook_id: data.job_id,
      };

      setMessages((prev: any[]) => {
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        return [...filteredPrev, storybookMessage];
      });
    },
    [sessionID, setMessages, agentName],
  );

  const handleTextbookResult = useCallback(
    async (data: any) => {
      console.log("textbook: ", data);

      const textbookMessage = {
        content: "Textbook generated successfully.",
        role: "PathAI",
        agentName: agentName,
        conversation_id: sessionID,
        category: "textbook",
        type: "textbook_artifact",
        textbook_id: data.job_id,
      };

      setMessages((prev: any[]) => {
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        return [...filteredPrev, textbookMessage];
      });
    },
    [sessionID, setMessages, agentName],
  );

  const fetchStorybookContent = useCallback(async (storybookId: string) => {
    try {
      const res = await axios.get(`/api/storybooks/${storybookId}`);
      setStorybook(res.data.storybook);
      setOpenStorybook(true);
    } catch (error) {
      console.error("Error fetching storybook content:", error);
      showToast({
        message: "Error fetching storybook content. Please try again later.",
        status: "error",
        duration: 5000,
        position: "top-center",
        showClose: true,
      });
      return null;
    }
  }, []);

  const fetchTextbookContent = useCallback(async (id: string) => {
    try {
      const res = await axios.get(`/api/offline/${id}`);
      console.log("received download link: ", res.data);
      setTextbookTitle(res.data.filename);
      downloadFile(res.data.download_url);
    } catch (error) {
      console.error("Error fetching storybook content:", error);
      showToast({
        message: "Error fetching storybook content. Please try again later.",
        status: "error",
        duration: 5000,
        position: "top-center",
        showClose: true,
      });
      return null;
    }
  }, []);

   const downloadFile = (file: string) => {
    const a = document.createElement("a");
    a.href = file;
    a.download = "myfile.html";
    a.click();
  };


  function fixStreamingMarkdown(text: string) {
    const count = (text.match(/```/g) || []).length;
    if (count % 2 !== 0) return text + "\n```"; // temporary close code block
    return text;
  }
  const handleServerError = useCallback(
    (data: any) => {
      const messageText =
        typeof data === "string" ? data : data?.message || "An error occurred. Please try again.";
      const errorAlert = {
        conversation_id: sessionID,
        type: "alert",
        alertType: "error",
        category: "system",
        title: "Error",
        content: messageText,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any;

      console.log("Received error:", messageText);

      setMessages((prev: any[]) => {
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");
        return [...filteredPrev, errorAlert];
      });
    },
    [sessionID, setMessages],
  );

  /**
   * Handles real-time visualization status updates
   * Updates or creates status indicator messages for ongoing video generation
   */
  const handleVisualizationStatusUpdate = useCallback(
    (data: any) => {
      const {job_id, status, chat_id} = data;

      // Only process if this update is for the current chat
      if (chat_id !== sessionID) return;

      console.log("Visualization status update:", {job_id, status, chat_id});

      setMessages((prev: any[]) => {
        // Remove any existing thinking indicators
        const filteredPrev = prev.filter((msg: any) => msg.type !== "thinking");

        // Find existing status indicator for this job
        const existingIndex = filteredPrev.findIndex(
          (msg: any) => msg.job_id === job_id && msg.type === "video_status",
        );

        const statusMessage = {
          role: "PathAI",
          agentName: agentName,
          conversation_id: sessionID,
          category: "video",
          type: "video_status",
          job_id: job_id,
          video_status: status,
          content: `Video generation in progress...`, // This won't be displayed, just for completeness
        };

        if (existingIndex !== -1) {
          // Update existing status indicator
          const updated = [...filteredPrev];
          updated[existingIndex] = {...updated[existingIndex], video_status: status};
          return updated;
        } else {
          // Add new status indicator
          return [...filteredPrev, statusMessage];
        }
      });
    },
    [sessionID, setMessages, agentName],
  );

  /**
   * Handles final video artifact delivery
   * Replaces status indicator with final video player component
   */
  const handleVideoArtifactGenerated = useCallback(
    (data: any) => {
      const {role, message, job_id} = data;

      setMessages((prev: any[]) => {
        // Remove thinking indicators and status indicators for this job
        const filteredPrev = prev.filter(
          (msg: any) =>
            msg.type !== "thinking" && !(msg.job_id === job_id && msg.type === "video_status"),
        );

        // Create final video message
        const videoMessage = {
          role: "PathAI",
          agentName: agentName,
          conversation_id: sessionID,
          category: "video",
          type: "video_artifact",
          content: message || "Your video is ready!",
          job_id: job_id,
          video_status: "COMPLETE",
        };

        return [...filteredPrev, videoMessage];
      });
    },
    [sessionID, setMessages, agentName],
  );

  useEffect(() => {
    const handleReconnect = () => {
      socket.emit("join_room", {user_id: token, chat_id: sessionID});
    };

    socket.on(events.RECONNECT, handleReconnect);
    socket.on(events.YourPath_CHUNK, handleResponseChunk);
    socket.on(events.QUIZ_ARTIFACT_GENERATED, handleQuizArtifactGenerated);
    socket.on(events.FLASHCARD_ARTIFACT_GENERATED, handleFlashcardGenerated);
    socket.on(events.THINKING_START, handleThinkingStart);
    socket.on(events.THINKING_END, handleThinkingEnd);
    socket.on(events.GENERATION_COMPLETE, handleGenerationComplete);
    socket.on(events.ERROR, handleServerError);
    // Video visualization pipeline events
    socket.on(events.VISUALIZATION_STATUS_UPDATE, handleVisualizationStatusUpdate);
    socket.on(events.VIDEO_ARTIFACT_GENERATED, handleVideoArtifactGenerated);
    socket.on(events.STORYBOOK_RESULT, handleStorybookResult);
    socket.on(events.TEXTBOOK_ARTIFACT_GENERATED, handleTextbookResult);

    return () => {
      socket.off(events.RECONNECT, handleReconnect);
      socket.off(events.YourPath_CHUNK, handleResponseChunk);
      socket.off(events.QUIZ_ARTIFACT_GENERATED, handleQuizArtifactGenerated);
      socket.off(events.FLASHCARD_ARTIFACT_GENERATED, handleFlashcardGenerated);
      socket.off(events.THINKING_START, handleThinkingStart);
      socket.off(events.THINKING_END, handleThinkingEnd);
      socket.off(events.GENERATION_COMPLETE, handleGenerationComplete);
      socket.off(events.ERROR, handleServerError);
      // Clean up video visualization pipeline events
      socket.off(events.VISUALIZATION_STATUS_UPDATE, handleVisualizationStatusUpdate);
      socket.off(events.VIDEO_ARTIFACT_GENERATED, handleVideoArtifactGenerated);
      socket.off(events.STORYBOOK_RESULT, handleStorybookResult);
      socket.off(events.TEXTBOOK_ARTIFACT_GENERATED, handleTextbookResult);
    };
  }, [
    sessionID,
    token,
    handleResponseChunk,
    handleQuizArtifactGenerated,
    handleThinkingStart,
    handleThinkingEnd,
    handleGenerationComplete,
    handleServerError,
    handleVisualizationStatusUpdate,
    handleVideoArtifactGenerated,
    handleFlashcardGenerated,
    handleStorybookResult,
    handleTextbookResult,
  ]);

  if (mode === "quiz") return null;

  useEffect(() => {
    if (!showThinking) return;

    const interval = setInterval(() => {
      setThinkingMessageIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % thinkingMessages.length;
        setCurrentMessage(thinkingMessages[nextIndex]);
        return nextIndex;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [showThinking, thinkingMessages]);

  useEffect(() => {
    if (!showThinking) return;

    setMessages((prev: any[]) => {
      return prev.map((msg: any) =>
        msg.type === "thinking" ? {...msg, content: currentMessage} : msg,
      );
    });
  }, [currentMessage, showThinking, setMessages]);

  return (
    <>
      <div
        className="flex-1 py-8 lg:px-8 xl:px-4 space-y-6 mx-auto w-full md:w-[39rem] lg:w-[55rem] scroll-container"
        ref={scrollContainerRef}
        dir={isRTL ? "rtl" : "ltr"}
      >
        {messages.map((message: any, index: number) => {
          if (!message || typeof message.content === "undefined") return null;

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
              className={`flex ${(message.role !== "PathAI" && message.role !== 'YourPath') ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`inline-block rounded-xl break-words overflow-x-scroll scroll-container p-1 ${
                  (message.role !== "PathAI" && message.role !== 'YourPath')
                    ? "text-light-light-black max-w-2xl lg:max-w-xl"
                    : "text-light-light-black w-full"
                }`}
              >
                {(message.role !== "PathAI" && message.role !== 'YourPath') ? (
                  <>
                    <div className="flex flex-row justify-end gap-2 max-w-lg mb-2">
                      {message.attachments && message.attachments.length > 0 && (
                        <div className="flex flex-row gap-2 mt-3">
                          {message.attachments.map((attachment: any, i: number) =>
                            attachment.type.startsWith("image/") ? (
                                <div
                                key={i}
                                className="w-full h-full max-h-56 cursor-pointer hover:opacity-90 transition-opacity rounded-lg overflow-hidden"
                                onClick={() => openAttachmentPreview(attachment)}
                              >
                                <Image
                                  src={attachment.url}
                                  alt={attachment.name}
                                  width={1000}
                                  height={1000}
                                  className="w-full h-full max-h-56 object-cover rounded-lg"
                                />
                              </div>
                            ) : (
                              <div
                                key={i}
                                className="w-full h-20 p-3 flex flex-col gap-2 items-center justify-center rounded-lg bg-amber-50 border border-amber-100 cursor-pointer hover:bg-amber-100 transition-colors"
                                onClick={() => openAttachmentPreview(attachment)}
                              >
                                <FileIcon className="w-8 h-8 text-amber-600" />
                                <p className="text-xs text-amber-700">{attachment.name}</p>
                              </div>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                    {message.content?.trim() ? (
                      <div className="grid items-center group gap-2 justify-end">
                        <div
                          className={`whitespace-pre-wrap py-2 px-4 lg:p-4 rounded-2xl rounded-br-sm bg-white border border-amber-700 ${isRTL ? "text-right" : "text-left"}`}
                          dir={isRTL ? "rtl" : "ltr"}
                        >
                          <HighlightedMessage
                            content={message.content}
                            attachments={message.attachments}
                          />
                        </div>
                        <div className="flex justify-end group-hover:opacity-100 opacity-0 transition-opacity duration-300">
                          <CopyButton selection={message.content} />
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="flex items-start max-w-full">
                    {message.type === "thinking" ? (
                      <div className="flex items-start space-x-4 py-1.5">
                        <div className="flex-shrink-0">
                          <div className="relative"></div>
                        </div>
                        <div className="pt-2">
                          <div
                            className={`text-md animate-pulse text-shimmer-gray flex items-center ${isRTL ? "text-right" : "text-left"}`}
                            dir={isRTL ? "rtl" : "ltr"}
                          >
                            <span
                              key={thinkingMessageIndex}
                              className="animate-in fade-in duration-500"
                            >
                              {currentMessage}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : message.type === "quiz_artifact" ? (
                      <>
                        <div className="flex-shrink-0">
                          <div className="relative"></div>
                        </div>
                        <div className="flex-1 w-full">
                          <div className="group w-full">
                            {message.content && (
                              <div className="py-1.5">
                                <div
                                  className={`prose prose-sm max-w-none ${isRTL ? "text-right" : "text-left"}`}
                                  dir={isRTL ? "rtl" : "ltr"}
                                >
                                  <CustomMarkdown
                                    key={message.role !== "user" ? message.content : index}
                                    content={fixStreamingMarkdown(message.content)}
                                  />
                                </div>
                              </div>
                            )}
                            <div className="mt-4 w-full p-4 bg-amber-50 rounded-lg border border-amber-100">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium text-amber-800">
                                    Quiz: {message.topic}
                                  </h4>
                                  <p className="text-sm text-amber-700">
                                    {message.quiz_data?.questions?.length || 0} questions
                                  </p>
                                </div>
                                <button
                                  onClick={() => {
                                    setShowQuiz();
                                    setMode("quiz");
                                  }}
                                  className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors shadow"
                                >
                                  Start Quiz
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center mt-3 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <div className="flex items-center space-x-1 p-1">
                                <div className="p-1 rounded-full transition-colors">
                                  <CopyButton selection={message.content} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : message.type === "flashcard_artifact" ? (
                      <>
                        <div className="flex-shrink-0">
                          <div className="relative"></div>
                        </div>
                        <div className="flex-1 w-full">
                          <div className="group w-full">
                            {message.content && (
                              <div className="py-1.5">
                                <div
                                  className={`prose prose-sm max-w-none ${isRTL ? "text-right" : "text-left"}`}
                                  dir={isRTL ? "rtl" : "ltr"}
                                >
                                  <CustomMarkdown
                                    key={message.role !== "user" ? message.content : index}
                                    content={fixStreamingMarkdown(message.content)}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Flashcard Stack Component */}
                            <FlashcardStack
                              flashcards={message.flashcards_data || []}
                              title={message.title}
                            />

                            <div className="flex items-center mt-3 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <div className="flex items-center space-x-1 p-1">
                                <div className="p-1 rounded-full transition-colors">
                                  <CopyButton selection={message.content} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : message.type === "video_status" ? (
                      // Video generation status indicator
                      <>
                        <div className="flex-shrink-0">
                          <div className="relative"></div>
                        </div>
                        <div className="flex-1 w-full">
                          <div className="group w-full">
                            <div className="py-1.5">
                              <VideoStatusIndicator
                                jobId={message.job_id || "unknown"}
                                status={message.video_status || "SCRIPTING"}
                                topic={message.topic}
                              />
                            </div>
                          </div>
                        </div>
                      </>
                    ) : message.type === "video_artifact" ? (
                      // Final video player component
                      <>
                        <div className="flex-shrink-0">
                          <div className="relative"></div>
                        </div>
                        <div className="flex-1 w-full">
                          <div className="group w-full">
                            {message.content && (
                              <div className="py-1.5">
                                <div
                                  className={`prose prose-sm max-w-none ${isRTL ? "text-right" : "text-left"}`}
                                  dir={isRTL ? "rtl" : "ltr"}
                                >
                                  <CustomMarkdown
                                    key={message.role !== "user" ? message.content : index}
                                    content={fixStreamingMarkdown(message.content)}
                                  />
                                </div>
                              </div>
                            )}
                            <div className="mt-4 w-full">
                              <VideoPlayerComponent
                                jobId={message.job_id || "unknown"}
                                topic={message.topic || "Video"}
                                message={
                                  typeof message.content === "string" ? message.content : undefined
                                }
                              />
                            </div>
                            <div className="flex items-center mt-3 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <div className="flex items-center space-x-1 p-1">
                                <div className="p-1 rounded-full transition-colors">
                                  <CopyButton selection={message.content} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : message.type === "storybook_artifact" ? (
                      <div className="w-full p-4 bg-logo-primary/20 rounded-lg border border-text-blue/20">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-text-blue">Storybook Generated</h4>
                          </div>
                          <button
                            onClick={() => {
                              setIsCollapsed(true);
                              fetchStorybookContent(message.storybook_id);
                            }}
                            className="px-4 py-2 bg-text-blue text-white rounded-md hover:bg-text-blue transition-colors"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ) : message.type === "textbook_artifact" ? (
                      <div className="w-full p-4 bg-logo-primary/20 rounded-lg border border-text-blue/20">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-text-blue">Textbook Generated</h4>
                          </div>
                          <button
                            onClick={() => {
                              fetchTextbookContent(message.textbook_id);
                            }}
                            className="px-4 py-2 bg-text-blue text-white rounded-md hover:bg-text-blue transition-colors"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex-shrink-0">
                          <div className="relative"></div>
                        </div>
                        <div className="flex-1 min-w-0 max-w-3xl">
                          <div className="group">
                            {message.content && (
                              <div className="py-1.5">
                                <div
                                  className={`prose prose-sm max-w-none ${isRTL ? "text-right" : "text-left"}`}
                                  dir={isRTL ? "rtl" : "ltr"}
                                >
                                  {/* add message stream here */}
                                  <Streamdown children={message.content} />
                                  {/* <CustomMarkdown
                                    key={message.role !== "user" ? message.content : index}
                                    content={fixStreamingMarkdown(message.content)}
                                  /> */}
                                </div>
                              </div>
                            )}
                            {message.visualization && (
                              <div className="mt-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                                <video
                                  controls
                                  className="w-full rounded-lg"
                                  src={`/api/visualize/${message.visualization}`}
                                >
                                  Your browser does not support the video tag.
                                </video>
                              </div>
                            )}
                            <div className="flex items-center mt-3 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <div className="flex items-center space-x-1 p-1">
                                <div className="p-1  rounded-full transition-colors">
                                  <CopyButton selection={message.content} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {storybook && openStorybook && (
        <StorybookModal
          storybook={storybook}
          isOpen={openStorybook}
          onClose={() => setOpenStorybook(false)}
        />
      )}

      {isButtonVisible && (
          <button
          className="fixed bottom-40 border border-amber-200 mx-auto w-fit self-center -translate-x-1/2 p-2 bg-amber-600 rounded-full shadow-lg  transition-colors"
          onClick={scrollToBottom}
        >
          <ChevronDown className="w-5 h-5 text-white" />
        </button>
      )}

      {isPreviewOpen && selectedAttachment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={closeAttachmentPreview}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeAttachmentPreview}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="absolute top-4 left-4 z-10 flex gap-2">
              <button
                onClick={() => window.open(selectedAttachment.url, "_blank")}
                className="p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
                title="Open in new tab"
              >
                <ExternalLink className="w-5 h-5" />
              </button>
            </div>
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 bg-black/50 px-4 py-2 rounded-lg text-white text-sm">
              {selectedAttachment.name}
            </div>
            <div className="w-full h-full flex items-center justify-center">
              {selectedAttachment.type.startsWith("image/") ? (
                <Image
                  src={selectedAttachment.url}
                  alt={selectedAttachment.name}
                  width={1200}
                  height={800}
                  className="max-w-full max-h-full object-contain rounded-lg"
                  unoptimized
                />
              ) : selectedAttachment.type === "application/pdf" ? (
                <div className="w-full h-full bg-white rounded-lg overflow-hidden">
                  <iframe
                    src={selectedAttachment.url}
                    className="w-full h-full"
                    title={selectedAttachment.name}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-4 text-white">
                  <FileIcon className="w-24 h-24 text-white/70" />
                  <h3 className="text-xl font-semibold">{selectedAttachment.name}</h3>
                  <p className="text-white/70">Preview not available for this file type</p>
                  <button
                    onClick={downloadAttachment}
                    className="px-6 py-3 bg-amber-600 hover:bg-amber-700 rounded-lg text-white font-medium transition-colors shadow"
                  >
                    Download File
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});

ChatbotMessages.displayName = "ChatbotMessages";

export default ChatbotMessages;
