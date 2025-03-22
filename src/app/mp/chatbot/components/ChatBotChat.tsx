"use client";
// ------------------------
// Imports
// ------------------------
import {useRef, useEffect} from "react";
import {fetchChatHistory, visualizer} from "../../mpHandler/chatbotChatHandler";
import {ChatbotMessageType} from "@/types";
import {HighlightPopover} from "@omsimos/react-highlight-popover";
import renderPopover from "./Popover";
import ChatbotMessages from "./Messages";
import stateStore from "@/store/zuStore";
import {socket} from "@/lib/socketClient";
import ChatbotInputField from "./ChatbotInput";
import {useChatbotStore} from "../../store/chatbotStore";

// ------------------------
// Chatbot chat code starts here
// ------------------------
const ChatBotChat = () => {
  const store = stateStore();
  const {thinking, messages, setMessages, setThinking} = useChatbotStore();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // ------------------------
  // Focus the input field when the screen is first loaded
  // ------------------------

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // ------------------------
  // Focus the input field whenever the chatbot receives a response
  // Commenting to increase the performance
  // ------------------------
  // useEffect(() => {
  //   if (!thinking) {
  //     textareaRef.current?.focus();
  //   }
  // }, [thinking]);

  // ------------------------
  // Fetching chat history here
  // ------------------------
  useEffect(() => {
    const fetchChats = async () => {
      try {
        setMessages([
          {
            role: "PathAI",
            content: "Just Wait! Fetching your chats; if any...",
          },
        ]);
        const resp = await fetchChatHistory();
        if (resp.length <= 0) {
          setMessages([
            {
              role: "PathAI",
              content: "Hi there! Up for something new.",
            },
          ]);
        } else {
          const initialMessage: ChatbotMessageType[] = [
            {
              role: "PathAI",
              content: "Hi there! Up for something new.",
            },
          ];
          setMessages([...initialMessage, ...resp]);
        }
      } catch (error) {
        setMessages([
          {
            role: "PathAI",
            content: `The chatbot got chills🥶 while fetching your chats! Please try refreshing the page!`,
          },
        ]);
      }
    };
    // ------------------------
    // Function call here: Fetching chat history
    // ------------------------
    fetchChats();
  }, []);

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
  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.on("receiveMessage", (data) => {
      console.log(`Received message: ${JSON.stringify(data)}`);

      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];

        // Convert `message` to `text` to match frontend state structure
        const newMessage: ChatbotMessageType = {
          role: "PathAI",
          content: data.message,
        };

        // Remove thinking message and add new message
        return [...prev.filter((msg) => msg.content !== "Thinking"), newMessage];
      });
    });

    return () => {
      socket.off("message");
      socket.disconnect();
    };
  }, []);
  return (
    <div className="flex justify-center min-h-screen mt-10 scroll-container">
      <div className="w-fit">
        <div className="flex flex-col h-screen relative" ref={chatContainerRef}>
          {/* 
          // ------------------
          // Chatbot message display field
          // ------------------
          */}

          <HighlightPopover renderPopover={renderPopover}>
            <ChatbotMessages messages={messages} thinking={thinking} />
          </HighlightPopover>
          {/* 
          // -----------------------
          // Chatbot input field
          // -----------------------
          */}
          <ChatbotInputField />
        </div>
      </div>
    </div>
  );
};

export default ChatBotChat;
