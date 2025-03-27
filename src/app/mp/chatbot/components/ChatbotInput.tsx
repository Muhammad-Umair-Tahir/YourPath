"use client";
import {Tooltip} from "@mui/material";
import {GlobeIcon, Send, Trash2Icon, WandSparkles} from "lucide-react";
import {useCallback, useEffect, useRef} from "react";
import {useChatbotStore} from "../../store/chatbotStore";
import {ChatbotMessageType} from "@/types";
import {socket} from "@/lib/socketClient";
import stateStore from "@/store/zuStore";
import {chatbotChat, clearChat, visualizer} from "../../mpHandler/chatbotChatHandler";
const ChatbotInputField = () => {
  const store = stateStore();
  const {
    thinking,
    remainingWords,
    allowedWords,
    inputMessage,
    setInputMessage,
    setRemainingWords,
    setMessages,
    setThinking,
  } = useChatbotStore();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // ------------------------
  // Setting dynamic height for the user input field
  // ------------------------
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const adjustHeight = () => {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    };

    const handleResize = () => requestAnimationFrame(adjustHeight);
    handleResize();
  }, [inputMessage]);

  // -----------------------
  // Actual send message function starts here
  // -----------------------
  const handleSendMessage = async () => {
    // -----------------------
    // Trimming chat for sending messages to chatbot
    // -----------------------
    const trimmedMessage = inputMessage.trim();
    if (trimmedMessage === "") return;

    const newMessage: ChatbotMessageType = {
      role: store.user?.role,
      content: trimmedMessage,
    };

    setMessages((prevMessages) => [...prevMessages, newMessage]);

    const thinkingMessage: ChatbotMessageType = {
      role: "PathAI",
      content: "Thinking",
    };

    // -----------------------
    // pre-requisites starts here
    // -----------------------
    setMessages((prevMessages) => [...prevMessages, thinkingMessage]);
    setThinking(true);
    setInputMessage("");
    setRemainingWords(3000);
    // -----------------------
    // pre-requisites ends here
    // -----------------------

    try {
      const botResponse = await chatbotChat(newMessage, store);
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Thinking"),
        botResponse,
      ]);
    } catch (error) {
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Thinking"),
        {role: "PathAI", content: "Sorry, an error occurred. Please try again."},
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleInputMessage = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputMessage(value);
    // -----------------------
    // Count words: Split by spaces and filter out empty entries
    // -----------------------
    const wordCount = value.trim().split(/\s+/).filter(Boolean).length;
    setRemainingWords(allowedWords - wordCount);
  }, []);
  // -----------------------
  // When the enter is pressed the message will be sent, else the cursor will be moved to the new line
  // -----------------------
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (remainingWords <= allowedWords && remainingWords >= 0) {
        e.preventDefault();
        handleSendMessage();
      }
      e.preventDefault();
    }
  };
  // -----------------------
  // Generating visualization
  // -----------------------
  const handleVisualizer = async () => {
    try {
      const thinkingMessage: ChatbotMessageType = {
        role: "PathAI",
        content: "Visualizing",
      };

      setMessages((prevMessages) => [...prevMessages, thinkingMessage]);
      setThinking(true);

      const visualizationResponse: ChatbotMessageType = await visualizer(store);

      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Visualizing"),
        visualizationResponse,
      ]);
    } catch (error) {
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Visualizing"),
        {
          role: "PathAI",
          content: "Sorry, an error occurred while trying to visualize. Please try again.",
        },
      ]);
    } finally {
      setThinking(false);
    }
  };
  const handleDeleteChat = async () => {
    await clearChat();
  };
  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 max-w-xl lg:max-w-3xl mx-auto md:px-4 pb-2 lg:pb-6">
        <div className="flex flex-col relative border rounded-xl border-dark-custom-blue-stroke dark:border-dark-custom-blue-stroke bg-white dark:bg-dark-custom-blue p-1 lg:p-2">
          <textarea
            disabled={thinking}
            ref={textareaRef}
            value={inputMessage}
            onChange={handleInputMessage}
            onKeyDown={handleKeyPress}
            className="w-full bg-white dark:bg-dark-custom-blue text-black dark:text-dark-primary-text p-3 outline-none resize-none overflow-y-scroll"
            placeholder="Message PathAI"
            rows={1}
            style={{minHeight: "2.5rem"}}
          />
          <div
            className={`text-sm text-red-500 ${remainingWords < 0 ? "absolute" : "hidden"} bottom-2 right-14 sm:right-20`}
          >
            Token limit reached: {remainingWords}/{allowedWords}
          </div>
          <div className="flex justify-between items-center pt-2">
            <div className="left flex">
              <Tooltip title="Visualize response" placement="top">
                <button
                  disabled={thinking}
                  onClick={handleVisualizer}
                  className="chatIconButton group"
                  aria-label="Visualize button"
                >
                  <WandSparkles className="chatIcon" />
                  <span className="chatSpan">Visualize</span>
                </button>
              </Tooltip>
              <Tooltip title="Internet Search" placement="top">
                <button
                  disabled={thinking}
                  onClick={handleVisualizer}
                  className="chatIconButton group"
                  aria-label="internet search"
                >
                  <GlobeIcon className="chatIcon" />
                  <span className="chatSpan">Search Internet</span>
                </button>
              </Tooltip>
              <Tooltip title="Clear Chat" placement="top">
                <button
                  disabled={thinking}
                  onClick={handleDeleteChat}
                  className="chatIconButton group"
                  aria-label="clear chat"
                >
                  <Trash2Icon className="chatIcon" />
                  <span className="chatSpan">Clear Chat</span>
                </button>
              </Tooltip>
            </div>
            <div className="right">
              <Tooltip title="Send Message" placement="top">
                <button
                  disabled={thinking}
                  onClick={handleSendMessage}
                  className="chatIconButton group"
                  aria-label="Send message"
                >
                  <Send className="chatIcon" />
                  <span className="chatSpan">Send</span>
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatbotInputField;
