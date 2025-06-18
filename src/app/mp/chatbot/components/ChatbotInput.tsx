"use client";
import {Tooltip} from "@mui/material";
import {GlobeIcon, Paperclip, Send, Trash2Icon} from "lucide-react";
import {memo, useCallback, useEffect, useRef, useState} from "react";
import {useChatbotStore} from "../../store/chatbotStore";
import {ChatbotMessageType} from "@/types";
import stateStore from "@/store/zuStore";
import {chatbotChat, createChatbotChat, visualizer} from "../../mpHandler/chatbotChatHandler";
import {dropUpOptions, oneChabotMessage} from "../../components/global/constants";
import DropUp from "../../components/Dropdown/dropUp";
import quizStore from "@/app/mp/store/quizStore";
import QuizModal from "../../components/Quiz/quiz";
import InlineQuiz from "../../components/Quiz/InlineQuiz";
import {socket} from "@/lib/socketClient";
import Cookies from "js-cookie";
import HighlightedInput from "../../components/global/HighlightedInput";

const ChatbotInputField = memo(() => {
  const store = stateStore();
  const {showQuiz, setQuiz, setShowQuiz, setQuizId} = quizStore();
  const {
    sessionID,
    thinking,
    remainingWords,
    allowedWords,
    agentName,
    inputMessage,
    newChat,
    mode,
    setSessionID,
    setNewChat,
    setMode,
    setInputMessage,
    setRemainingWords,
    setMessages,
    setThinking,
  } = useChatbotStore();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [internet, setInternet] = useState(false);
  const [atDropdown, setAtDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // Auto switch to quiz mode when quiz is shown
  useEffect(() => {
    if (showQuiz) {
      setMode("quiz");
    } else {
      setMode("chat");
    }
  }, [showQuiz, setMode]);

  // ------------------------
  // Focus the input field when the screen is first loaded
  // ------------------------

  useEffect(() => {
    setThinking(false);
    if (mode === "chat") {
      textareaRef.current?.focus();
    }
  }, [mode]);

  // ------------------------
  // Focus the input field whenever the chatbot receives a response
  // Commenting to increase the performance
  // ------------------------
  useEffect(() => {
    if (!thinking && mode === "chat") {
      textareaRef.current?.focus();
    }
  }, [thinking, mode]);

  // ------------------------
  // Setting dynamic height for the user input field
  // ------------------------
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const adjustHeight = () => {
      textarea.style.height = "auto";
      const maxHeight = 120; // Maximum height before scrolling (in pixels)

      if (textarea.scrollHeight > maxHeight) {
        textarea.style.height = `${maxHeight}px`;
        textarea.style.overflowY = "auto"; // Enable vertical scrolling
      } else {
        textarea.style.height = `${textarea.scrollHeight}px`;
        textarea.style.overflowY = "hidden"; // Hide scroll when not needed
      }
    };

    const handleResize = () => requestAnimationFrame(adjustHeight);
    handleResize();
  }, [inputMessage]);

  // -----------------------
  // Actual send message function starts here
  // -----------------------
  const handleSendMessage = async () => {
    // Don't allow sending messages in quiz mode
    if (mode === "quiz") return;

    // -----------------------
    // Trimming chat for sending messages to chatbot
    // -----------------------
    const trimmedMessage = inputMessage.trim();
    if (trimmedMessage === "") return;
    let newMessage: ChatbotMessageType; // Declare with type but don't initialize yet

    newMessage = {
      newChat: newChat,
      conversation_id: sessionID,
      role: store.user?.role,
      category: "chat",
      internet: internet,
      agentName: agentName,
      content: trimmedMessage,
    };

    // Check for command at the beginning of the message
    if (trimmedMessage.startsWith("@visualize") || trimmedMessage === "visualize")
      newMessage.category = "visualize";
    if (trimmedMessage.startsWith("@quiz") || trimmedMessage === "quiz")
      newMessage.category = "quiz";

    setMessages((prevMessages) => [...prevMessages, newMessage]);

    // -----------------------
    // pre-requisites starts here
    // -----------------------

    setThinking(true);
    setInputMessage("");
    setRemainingWords(allowedWords);
    // -----------------------
    // pre-requisites ends here
    // -----------------------

    try {
      const token = Cookies.get("serviceToken");
      if (newChat) {
        const session = await createChatbotChat();
        setNewChat(false);
        setSessionID(session.message);
        newMessage.conversation_id = session.message;
      }
      await new Promise<void>((resolve) => {
        socket.emit(
          "join_room",
          {
            user_id: token,
            chat_id: sessionID,
          },
          () => {
            resolve();
          },
        );
      });
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.type !== "thinking"), // Remove any existing thinking messages
        {
          newChat: newChat,
          conversation_id: sessionID,
          role: "PathAI",
          category: "chat",
          type: "thinking",
          content: "Thinking",
        },
      ]);
      const botResponse = await chatbotChat(newMessage);
      console.log("botresponse", botResponse);

      if(botResponse.category === "quiz" && typeof botResponse.content === "object" && "detail" in botResponse.content){
        console.log("running quiz handleer");
        setMessages((prevMessages) => [
          ...prevMessages.filter((msg) => msg.content !== "Thinking"),
          {
            newChat: newChat,
            conversation_id: sessionID,
            role: "PathAI",
            category: "chat",
            // @ts-ignore
            content: botResponse.content?.detail ?? "There was not enough content to generate a quiz. Please try again.",
          },
        ]);
      }

      if (
        botResponse.category === "quiz" &&
        typeof botResponse.content === "object" &&
        "quiz" in botResponse.content
      ) {
        setQuizId(botResponse.content.quiz_id); // Set the quiz ID in the store
        setQuiz(botResponse.content.quiz); // Access the quiz array from the content object
        setShowQuiz(); // Make the quiz visible - this will trigger mode switch
      }
    } catch (error) {
      console.error(`error: ${error}`);
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Thinking"),
        {
          newChat: newChat,
          conversation_id: sessionID,
          role: "PathAI",
          category: "chat",
          content: "Sorry, an error occurred. Please try again.",
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleInputMessage = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      // Don't allow input changes in quiz mode
      if (mode === "quiz") return;

      const value = e.target.value;
      setInputMessage(value);

      // Show dropdown only if @ is at the beginning or immediately after a space
      // and is the last character (user is typing a command)
      const lastAtPos = value.lastIndexOf("@");
      const isAtStart = lastAtPos === 0;
      const isAfterSpace = lastAtPos > 0 && value[lastAtPos - 1] === " ";
      const isAtEnd = lastAtPos === value.length - 1;

      if ((isAtStart || isAfterSpace) && isAtEnd) {
        setAtDropdown(true);
      } else {
        setAtDropdown(false);
      }

      setSelectedIndex(0);

      // -----------------------
      // Count words: Split by spaces and filter out empty entries
      // -----------------------
      const wordCount = value.trim().split(/\s+/).filter(Boolean).length;
      setRemainingWords(allowedWords - wordCount);
    },
    [allowedWords, mode],
  );

  // -----------------------
  // When the enter is pressed the message will be sent, else the cursor will be moved to the new line
  // -----------------------
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Don't handle key press in quiz mode
    if (mode === "quiz") return;

    if (e.key === "Enter" && !e.shiftKey) {
      if (atDropdown) {
        e.preventDefault();
        handleDropupOption(dropUpOptions[selectedIndex].title);
      } else if (remainingWords <= allowedWords && remainingWords >= 0) {
        e.preventDefault();
        handleSendMessage();
      }
    } else if (e.key === "ArrowDown" && atDropdown) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % dropUpOptions.length);
    } else if (e.key === "ArrowUp" && atDropdown) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + dropUpOptions.length) % dropUpOptions.length);
    } else if (e.key === "Escape" && atDropdown) {
      e.preventDefault();
      setAtDropdown(false);
    }
  };

  // -----------------------
  // Generating visualization
  // -----------------------
  const handleVisualizer = async () => {
    // Don't allow visualization in quiz mode
    if (mode === "quiz") return;

    try {
      const thinkingMessage: ChatbotMessageType = {
        newChat: newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "visualization",
        content: "Visualizing",
      };

      setMessages((prevMessages) => [...prevMessages, thinkingMessage]);
      setThinking(true);

      const visualizationResponse: ChatbotMessageType = await visualizer(sessionID);

      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Visualizing"),
        visualizationResponse,
      ]);
    } catch (error) {
      console.error(`Error visualizing: ${error}`);
      const errorMessage: ChatbotMessageType = oneChabotMessage({
        newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "visualize",
        content: "Sorry, an error occurred while trying to visualize. Please try again.",
      });
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.content !== "Visualizing"),
        errorMessage,
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleDropupOption = (option: string) => {
    setAtDropdown(false);

    // Get cursor position
    const cursorPos = textareaRef.current?.selectionStart || 0;
    const beforeCursor = inputMessage.substring(0, cursorPos);
    const afterCursor = inputMessage.substring(cursorPos);

    // Find the position of the @ that triggered the dropdown
    const lastAtPos = beforeCursor.lastIndexOf("@");
    if (lastAtPos !== -1) {
      // Replace the @ with the selected command
      const newValue = beforeCursor.substring(0, lastAtPos) + "@" + option + " " + afterCursor;
      setInputMessage(newValue);
    } else {
      // Fallback if no @ is found
      setInputMessage("@" + option + " " + afterCursor);
    }

    textareaRef.current?.focus();
  };

  const handleSetInternet = () => {
    // Don't allow internet toggle in quiz mode
    if (mode === "quiz") return;
    setInternet(!internet);
  };

  // Custom highlight patterns for the input
  const getHighlightPatterns = () => {
    // Only highlight commands at the beginning of the input
    if (inputMessage.startsWith("@")) {
      const commandMatch = inputMessage.match(/^(@[a-zA-Z]+)/);
      if (commandMatch && commandMatch[1]) {
        // Escape special regex characters in the command
        const escapedCommand = commandMatch[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return [
          {
            pattern: new RegExp(`^${escapedCommand}\\b`, "g"),
            className: "text-blue-500 font-semibold",
          },
        ];
      }
    }
    return [];
  };

  return (
    <>
      {/* Quiz Mode - Fixed positioning to avoid hiding behind input */}
      {mode === "quiz" && showQuiz && (
        <div className="fixed inset-0 bg-white z-40 flex items-center justify-center overflow-y-auto">
          <InlineQuiz sessionId={sessionID} />
        </div>
      )}

      {/* Chat Input */}
      <div
        className={`fixed bottom-0 left-0 right-0 max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto md:px-4 pb-2 lg:pb-6 ${mode === "quiz" ? "z-50" : ""}`}
      >
        <div className="flex flex-col relative border rounded-xl shadow-sm shadow-neutral-100 border-neutral-300 bg-white p-1 lg:p-2">
          <HighlightedInput
            textareaRef={textareaRef}
            value={inputMessage}
            onChange={handleInputMessage}
            onKeyDown={handleKeyPress}
            disabled={thinking || mode === "quiz"}
            className="bg-white min-h-10 w-full p-3 outline-none resize-none max-h-[60px]"
            placeholder={mode === "quiz" ? "Chat is disabled in quiz mode" : "Message PathAI"}
            highlightPatterns={getHighlightPatterns()}
          />
          <div
            className={`text-sm text-red-500 ${remainingWords < 0 ? "absolute" : "hidden"} bottom-2 right-14 sm:right-20`}
          >
            Token limit reached: {remainingWords}/{allowedWords}
          </div>
          <div className="flex justify-between items-center pt-2">
            <div className="left flex">
              <Tooltip title="Search the Internet" placement="top">
                <button
                  disabled={thinking || mode === "quiz"}
                  onClick={handleSetInternet}
                  className={` chatIconButton group ${internet ? "bg-neutral-700 hover:bg-neutral-700" : "hover:bg-slate-100"} ${
                    mode === "quiz" ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  aria-label="Search the internet"
                >
                  <GlobeIcon
                    className={`chatIcon ${internet ? "text-white" : "text-neutral-400"}`}
                  />
                </button>
              </Tooltip>
            </div>
            {/* <div className="left flex">
              <Tooltip title="Search the Internet" placement="top">
                <button
                  disabled={thinking || mode === "quiz"}
                  onClick={handleVisualizer}
                  className={` chatIconButton group ${internet ? "bg-neutral-700 hover:bg-neutral-700" : "hover:bg-slate-100"} ${mode === "quiz" ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  aria-label="Visualize"
                >
                  <Wand2 className={`chatIcon ${internet ? "text-white" : "text-neutral-400"}`} />
                </button>
              </Tooltip>
            </div> */}
            <div className="right">
              <Tooltip title="Send Message" placement="top">
                <button
                  disabled={thinking || mode === "quiz"}
                  onClick={handleSendMessage}
                  className={`chatIconButton group ${
                    mode === "quiz" ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  aria-label="Send message"
                >
                  <Send className="chatIcon text-neutral-700" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>

      {/* Keep the old modal for backward compatibility */}
      {showQuiz && mode === "chat" && <QuizModal sessionId={sessionID} />}
      {atDropdown && mode === "chat" && (
        <DropUp
          dropUpOptions={dropUpOptions}
          selectedIndex={selectedIndex}
          setSelectedIndex={setSelectedIndex}
          handleDropUpOption={handleDropupOption}
        />
      )}
    </>
  );
});

ChatbotInputField.displayName = "ChatbotInputField";

export default ChatbotInputField;
