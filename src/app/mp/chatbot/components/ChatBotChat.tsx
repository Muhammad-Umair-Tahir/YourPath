"use client";
// ------------------------
// Imports
// ------------------------
import {useRef, useEffect, useCallback, useState} from "react";
import {HighlightPopover} from "@omsimos/react-highlight-popover";
import renderPopover from "./Popover";
import ChatbotMessages from "./Messages";
import {useChatbotStore} from "../../store/chatbotStore";
import {oneChabotMessage} from "../../components/global/constants";
import {ChatbotMessageType} from "@/types";
import {fetchChatHistory} from "../../mpHandler/chatbotChatHandler";
import ChatbotInputField from "./ChatbotInput";
import NewChat from "./NewChat";
import {socket} from "@/lib/socketClient";
import toast from "react-hot-toast";
import Loader from "../../components/Loaders/Loader";
// Chatbot chat code starts here
// ------------------------
const ChatBotChat = () => {
  const {newChat, fetchChat, messages, sessionID, setMessages} = useChatbotStore();
  const [socketConnected, setSocketConnected] = useState(true);
  const [timer, setTimer] = useState<number>(0);
  const [title, setTitle] = useState<string>("");
  const [refresh, setRefresh] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  // ------------------------
  // Fetching chat  here
  // ------------------------
  const fetchChats = useCallback(async () => {
    try {
      setLoading(true);
      const message: ChatbotMessageType = oneChabotMessage({
        newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "chat",
        content: "Just Wait! Fetching your chats; if any...",
      }) as ChatbotMessageType;
      setMessages([message]);
      const resp = await fetchChatHistory(sessionID);

      const greetMessage: ChatbotMessageType = oneChabotMessage({
        newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "chat",
        content: "Hi there! Up for something new.",
      }) as ChatbotMessageType;
      if (resp.length <= 0) {
        setMessages([greetMessage]);
      } else {
        const initialMessage: ChatbotMessageType[] = [greetMessage];
        setTitle(resp[0].title);

        // ✅ Convert prompt strings into ChatbotMessageType objects
        const promptMessages = resp[0].prompts.map(
          (prompt: string) =>
            oneChabotMessage({
              newChat,
              conversation_id: sessionID,
              role: "user", // or "PathAI", based on your original role
              category: "chat",
              content: prompt,
            }) as ChatbotMessageType,
        );

        // ✅ Now set all messages properly
        setMessages([...initialMessage, ...promptMessages]);
      }
    } catch (error) {
      console.error(`Error fetching chat history: ${error}`);
      const message: ChatbotMessageType = oneChabotMessage({
        newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "chat",
        content:
          "The chatbot got chills🥶 while fetching your chats! Please try refreshing the page or Create a New Chat!",
      }) as ChatbotMessageType;
      setMessages([message]);
    } finally {
      setLoading(false);
    }
  }, [sessionID, newChat, setMessages]);
  useEffect(() => {
    if (!newChat && fetchChat) {
      // ------------------------
      // Function call here: Fetching chat history
      // ------------------------
      fetchChats();
    }
  }, [newChat, fetchChat, fetchChats]);

  useEffect(() => {
    try {
      setLoading(true);
      if (!socket.connected) {
        setSocketConnected(false);
        toast.custom(
          (t) => (
            <div
              className={`max-w-sm w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 p-4`}
            >
              <div className="flex-1 w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Can&apos;t connect to Chatbot at the moment.
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
                  Please check your connection and try again.
                </p>
              </div>
              <div className="ml-4 flex-shrink-0 flex flex-col justify-center">
                <button
                  className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                  onClick={() => {
                    toast.dismiss(t.id);
                    handleRefresh(); // Call your refresh logic
                  }}
                >
                  Try Again
                </button>
              </div>
            </div>
          ),
          {
            duration: 7000,
            position: "top-center",
          },
        );
      }
    } catch (error) {
    } finally {
      setLoading(false);
      if (socket.connected) setSocketConnected(true);
    }
  }, []);

  const handleRefresh = () => {
    setRefresh(true);
    location.reload();
  };
  // --- Timer Logic (same as before) ---
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (refresh && timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else if (timer <= 0) {
      setRefresh(false); // Enable refresh button when timer hits 0
      setTimer(0); // Ensure timer is 0
      if (interval) {
        clearInterval(interval);
      }
    }
    // Cleanup interval on component unmount or when conditions change
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [refresh, timer]); // Rerun effect when refresh or timer changes

  const chatContainerRef = useRef<HTMLDivElement>(null);
  return (
    <div className="sm:mx-4 md:mx-20 lg:mx-28 md:w-[35rem] lg:w-[47rem] xl:w-[47rem] max-w-3xl xl:mx-auto pt-10">
      {loading ? (
        <div className="flex items-center justify-center h-[90vh]">
          <Loader size={48} />
        </div>
      ) : (
        <>
          {title.length > 0 && (
            <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white/80 dark:bg-zinc-900/80 text-black dark:text-white px-6 py-2 rounded-xl text-lg z-50 backdrop-blur">
              {title}
            </div>
          )}

          <HighlightPopover renderPopover={renderPopover}>
            <div className="flex flex-col h-[95vh]" ref={chatContainerRef}>
              {!newChat && messages.length > 0 ? <ChatbotMessages /> : <NewChat />}
            </div>
          </HighlightPopover>

          {socketConnected && <ChatbotInputField />}
        </>
      )}
    </div>
  );
};

export default ChatBotChat;
