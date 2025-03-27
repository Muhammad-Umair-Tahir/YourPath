"use client";
// ------------------------
// Imports
// ------------------------
import {useRef, useEffect, useState} from "react";
import {fetchChatHistory} from "../../mpHandler/chatbotChatHandler";
import {ChatbotMessageType} from "@/types";
import {HighlightPopover} from "@omsimos/react-highlight-popover";
import renderPopover from "./Popover";
import ChatbotMessages from "./Messages";
import stateStore from "@/store/zuStore";
import {socket} from "@/lib/socketClient";
import ChatbotInputField from "./ChatbotInput";
import {useChatbotStore} from "../../store/chatbotStore";
import {ChevronDown} from "lucide-react";

// ------------------------
// Chatbot chat code starts here
// ------------------------
const ChatBotChat = () => {
  const store = stateStore();
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {thinking, messages, setMessages, setThinking} = useChatbotStore();

  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  // useEffect(() => {
  //   if (!socket.connected) {
  //     // socket.connect();
  //   }

  //   socket.on("receiveMessage", (data) => {
  //     console.log(`Received message: ${JSON.stringify(data)}`);

  //     setMessages((prev) => {
  //       const lastMessage = prev[prev.length - 1];

  //       // Convert `message` to `text` to match frontend state structure
  //       const newMessage: ChatbotMessageType = {
  //         role: "PathAI",
  //         content: data.message,
  //       };

  //       // Remove thinking message and add new message
  //       return [...prev.filter((msg) => msg.content !== "Thinking"), newMessage];
  //     });
  //   });

  //   return () => {
  //     socket.off("message");
  //     socket.disconnect();
  //   };
  // }, []);
  // ------------------------
  // Handle scroll event to show/hide the button
  // ------------------------
  const handleScroll = () => {
    const scrollContainer = document.querySelector(".scroll-container");
    if (scrollContainer) {
      const isNearBottom =
        scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight <
        100;
      setIsButtonVisible(!isNearBottom);
    }
  };

  useEffect(() => {
    console.log(`working?`);
    const scrollContainer = document.querySelector(".scroll-container");
    scrollContainer?.addEventListener("scroll", handleScroll);
    return () => {
      scrollContainer?.removeEventListener("scroll", handleScroll);
    };
  }, []);
  // ------------------------
  // Scroll to bottom function
  // ------------------------
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
  };
  return (
    <>
      <div className="sm:mx-4 md:mx-20 lg:mx-28 md:w-[35rem] lg:w-[47rem] xl:w-[47rem] max-w-3xl xl:mx-auto pt-10 overflow-hidden">
        <div className="flex flex-col">
          {/* 
          // ------------------
          // Chatbot message display field
          // ------------------
          */}

          <HighlightPopover renderPopover={renderPopover}>
            <ChatbotMessages
              messages={messages}
              thinking={thinking}
              scrollToBottom={scrollToBottom}
              messagesEndRef={messagesEndRef}
            />
          </HighlightPopover>
          {/* 
          // -----------------------
          // Chatbot input field
          // -----------------------
          */}
          <ChatbotInputField />
        </div>
      </div>
      {/*
      // ------------------------ 
      // Scroll to Bottom Button 
      // ------------------------
      */}
      {isButtonVisible && (
        <button
          className="fixed bottom-[9rem] left-1/2 lg:left-[60%] xl:left-[58%] transform -translate-x-1/2 bg-dark-logo-primary text-white rounded-full p-2 shadow-lg hover:scale-110 transition-transform"
          onClick={scrollToBottom}
        >
          <ChevronDown />
        </button>
      )}
    </>
  );
};

export default ChatBotChat;
