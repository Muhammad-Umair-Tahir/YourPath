"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X, MessageSquare, Clock, History, Plus, Router } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DeleteButton, MoreButton, ShareButton } from "../CopyButton";
import { useChatbotStore } from "../../store/chatbotStore";
import { useRouter } from "next/navigation";
import { clearChat } from "../../mpHandler/chatbotChatHandler";
import { getChats, handleNewChat } from "@/services/llmChat";
import { useTranslations } from "next-intl";
import Cookies from "js-cookie";
interface ChatItem {
  id: string;
  title: string;
  date: string;
  preview?: string;
  lastUpdated: string; // Added for sorting
}

const ChatHistoryModal = ({ setShowChatHistory }: { setShowChatHistory: (value: boolean) => void }) => {
  // Translations and RTL support
  const t = useTranslations("mp/chat.chatHistory");
  const common = useTranslations("common");
  const locale = Cookies.get("locale") || "en";
  const isRTL = locale === "ur" || locale === "pa";
  
  const [deleteChat, setDeleteChat] = useState<boolean>(false);
  const [deleteChatId, setDeleteChatId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { setSessionID, setFetchChat, setMessages } = useChatbotStore();
  const route = useRouter();

  useEffect(() => {
    const fetchOlderChats = async () => {
      try {
        setLoading(true);
        const list = await getChats();

        const transformedChats: ChatItem[] = (list || []).map((c: any) => {
          const lastUpdated: string = c.last_updated || new Date().toISOString();
          return {
            id: c.chat_id,
            title: c.title || c.chat_id,
            preview: undefined,
            lastUpdated,
            date: formatDate(lastUpdated),
          };
        });

        transformedChats.sort(
          (a: ChatItem, b: ChatItem) =>
            new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime(),
        );

        setChats(transformedChats);
      } catch (error) {
        console.error("Error fetching chats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOlderChats();
  }, []);

  const formatDate = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays <= 7) {
      if (diffInDays === 0) return t("today");
      if (diffInDays === 1) return t("yesterday");
      return t("daysAgo", { days: diffInDays });
    }

    // Format as YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const filteredChats = chats.filter((chat) => {
    const searchTerm = searchQuery.toLowerCase();
    return chat.title.toLowerCase().includes(searchTerm);
  });

  // Get selected chat details
  const selectedChatDetails = chats.find((chat) => chat.id === selectedChat);
  // Focus search input on mount
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowChatHistory(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setShowChatHistory]);

  // Handle escape key press
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowChatHistory(false);
      }
    };

    document.addEventListener("keydown", handleEscKey);
    return () => {
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [setShowChatHistory]);

  const handleSelectChat = (chatId: string) => {
    setSelectedChat(chatId);
    setSessionID(chatId);
    setFetchChat(true);
    setShowChatHistory(false);
    route.push(`/mp/chatbot?chat=${encodeURIComponent(chatId)}`);
  };

  const newChatHandler = async () => {
    await handleNewChat().then(
      (session) => {
        setSessionID(session);
        setMessages([])
        setShowChatHistory(false);
        route.push(`/mp/chatbot`);
      }
    )
  }

  const confirmClear = async (chat_id: string) => {
    setDeleteChatId(chat_id);
    setDeleteChat(true);
    await handleClearChat(chat_id);
  };

  // Clearing Chat function
  const handleClearChat = async (chat_id: any) => {
    try {
      const resp = await clearChat(chat_id);

      if (resp?.status === 200) {
        location.reload();
      }
    } catch (error) {
      console.error("Error clearing chat:", error);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/30 z-[999] flex items-center justify-center p-0 md:p-4 backdrop-blur-sm"
      >
        <motion.div
          ref={modalRef}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-white/90 rounded-none md:rounded-xl shadow-2xl w-full md:max-w-3xl h-full md:h-[60vh] flex overflow-hidden border-0 md:border border-gray-200"
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          {/* Left panel - Chat list */}
          <div className="w-full border-r border-gray-200 flex flex-col">
            {/* Search header */}
            <div className="p-4 pb-0 space-y-4 pt-6 md:pt-4">
              <div className="relative flex items-center flex-row border-b border-neutral-200">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={t("placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full py-2.5 ${isRTL ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} rounded-xl text-dark-custom-dark-blue bg-transparent focus:outline-none focus:ring-2 focus:ring-neutral-300 transition-all`}
                />
                <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5`} />
                <button
                  onClick={() => {
                    setShowChatHistory(false);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div onClick={newChatHandler} className={`text-gray-600 hover:bg-neutral-200 rounded-md ${isRTL ? 'pr-1' : 'pl-1'} cursor-pointer flex ${isRTL ? 'flex-row-reverse' : 'flex-row'} gap-2 items-center py-2 md:py-1 transition-all`}>
                <Plus className="h-4 w-4" />
                <p>{t("newChat")}</p>
              </div>
            </div>


            {/* Chat list content */}
            <div className="flex-1 md:mt-2 overflow-y-auto scroll-container">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : filteredChats.length > 0 ? (
                <ul className="mt-1">
                  {filteredChats.map((chat) => (
                    <div key={chat.id} className="group flex">
                      <li
                        onClick={() => handleSelectChat(chat.id)}
                        className={`cursor-pointer text-dark-custom-dark-blue w-full flex justify-between items-center px-4 py-4 md:py-3 hover:bg-gray-100 transition-colors ${selectedChat === chat.id ? `bg-blue-50 ${isRTL ? 'border-r-4' : 'border-l-4'} border-blue-500` : ""
                          }`}
                      >
                        <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                          <p
                            className={`text-sm truncate ${selectedChat === chat.id ? "font-medium text-blue-600" : ""}`}
                          >
                            {chat.title}
                          </p>
                          <p className="text-xs text-gray-500 truncate mt-1">{chat.preview}</p>
                          <p className="text-xs text-gray-400 mt-1">{chat.date}</p>
                        </div>
                      </li>
                      <span
                        className={`hidden group-hover:flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full`}
                      >
                        {/* <ShareButton /> */}
                        <button onClick={() => confirmClear(chat.id)}>
                          <DeleteButton />
                        </button>
                        {/* <MoreButton /> */}
                      </span>
                    </div>
                  ))}
                </ul>
              ) : (
                <div className={`flex flex-col items-center justify-center h-60 px-4 ${isRTL ? 'text-center' : 'text-center'}`}>
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-700 font-medium">
                    {searchQuery ? t("noChatsFound") : t("noChatsAvailable")}
                  </p>
                  <p className="text-sm text-gray-500 mt-1 max-w-xs">
                    {searchQuery
                      ? t("noChatsFoundMessage", { query: searchQuery })
                      : t("noChatsAvailableMessage")}
                  </p>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="mt-4 text-blue-500 hover:text-blue-600 text-sm font-medium"
                    >
                      {t("clearSearch")}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
      {deleteChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white dark:bg-dark-custom-blue p-6 rounded-lg shadow-lg w-full max-w-md mx-4" dir={isRTL ? 'rtl' : 'ltr'}>
            <h2 className={`text-xl font-bold mb-4 text-black dark:text-dark-primary-text ${isRTL ? 'text-right' : 'text-left'}`}>
              {t("confirmDeletion")}
            </h2>
            <p className={`mb-6 text-black dark:text-dark-primary-text ${isRTL ? 'text-right' : 'text-left'}`}>
              {t("deleteConfirmMessage")}
            </p>
            <div className={`flex ${isRTL ? 'justify-start flex-row-reverse' : 'justify-end'} space-x-4 ${isRTL ? 'space-x-reverse' : ''}`}>
              <button
                onClick={() => setDeleteChat(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
              >
                {common("cancel")}
              </button>
              <button
                onClick={handleClearChat}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ChatHistoryModal;
