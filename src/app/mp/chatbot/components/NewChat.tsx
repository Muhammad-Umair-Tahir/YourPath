"use client";

import AgentButton from "../../components/Buttons/agentButton";
import {agents} from "../../components/global/constants";
import {useChatbotStore} from "../../store/chatbotStore";
import {randomSessionIdGenerator} from "@/util/helpers";
import {socket} from "@/lib/socketClient";
import {THINKING_MESSAGE} from "./ChatbotInputField/constants";
import {createMessage} from "./ChatbotInputField/utils";
import { useTranslations } from "next-intl";
import {useQueryClient} from "@tanstack/react-query";

const NewChat = () => {
  const {
    agentName,
    setAgentName,
    sessionID,
    newChat,
    setSessionID,
    setNewChat,
    setMessages,
    setRemainingWords,
    allowedWords,
  } = useChatbotStore();
  const t = useTranslations('mp/chat.newChat');
  const queryClient = useQueryClient();

  const sendSample = async (text: string) => {
    try {
      // Ensure a session
      let currentSessionId = sessionID;
      const wasNewChat = !currentSessionId || newChat;
      if (wasNewChat) {
        currentSessionId = randomSessionIdGenerator();
        setSessionID(currentSessionId);
        setNewChat(false);
      }

      const userMessage = createMessage({
        conversation_id: currentSessionId,
        category: text.startsWith("@quiz") || text === "quiz" ? "quiz" : "chat",
        role: "user",
        agentName: agentName,
        content: text,
      });

      // Update UI
      setMessages((prev: any[]) => [...prev, userMessage]);
      setRemainingWords(allowedWords);

      // Connect and join
      await socket.connect();
      await socket.emit("join_room", {chat_id: currentSessionId});

      // Add thinking message
      const thinkingMessage = createMessage({
        newChat: false,
        conversation_id: currentSessionId,
        type: "thinking",
        role: "YourPath",
        category: "chat",
        content: THINKING_MESSAGE,
      });
      setMessages((prev: any[]) => [
        ...prev.filter((m: any) => m.type !== "thinking"),
        thinkingMessage,
      ]);

      // Send message
      await socket.emit("user_message", userMessage);

      // If this was a brand-new chat, immediately update the sidebar
      if (wasNewChat && currentSessionId) {
        // Proactively refresh chat list quickly for immediacy
        queryClient.invalidateQueries({
          predicate: (q) => Array.isArray(q.queryKey) && q.queryKey[0] === "llm-chats",
        });

        // Optimistically add it to sidebar for immediate UI feedback
        const optimisticItem = {
          chat_id: currentSessionId,
          title: text?.trim().slice(0, 40) || "New Chat",
          last_updated: new Date().toISOString(),
        };

        const trySet = (key: any[]) => {
          queryClient.setQueryData<any[]>(key, (prev) => {
            if (!prev) return [optimisticItem];
            const exists = prev.some((c: any) => c?.chat_id === optimisticItem.chat_id);
            if (exists) return prev;
            return [optimisticItem, ...prev];
          });
        };
        trySet(["llm-chats", true]);
        trySet(["llm-chats", false]);

        // Fast refetch to reconcile cache ASAP
        queryClient.refetchQueries({
          predicate: (q) => Array.isArray(q.queryKey) && q.queryKey[0] === "llm-chats",
          type: "active",
        });
      }
    } catch (e) {
      console.error("Error sending sample message:", e);
    }
  };

  return (
    <div className=" mx-auto my-auto text-center w-full grid items-center justify-center text-black">
      <div className="intro">
        <div className="heading">
          <h1 className="text-3xl text-black font-semibold">{t("welcomeText")}</h1>
          <p className="text-black">{t("welcomeSubText")}</p>
        </div>
        <div className="agents">
          <ul className="grid grid-cols-2 sm:flex items-center justify-center m-4 gap-4">
            {agents.map((link, index) => (
              <li key={index} className="flex items-center justify-center gap-2">
                <AgentButton
                  title={link.title}
                  icon={<link.icon />}
                  desc={link.desc}
                  active={agentName === link.title}
                  onClick={() => {
                    if (agentName !== link.title) {
                      setAgentName(link.title);
                    } else {
                      setAgentName("");
                    }
                  }}
                />
              </li>
            ))}
          </ul>
        </div>

        {/* Sample prompts */}
        <div className="mt-6 space-y-3 mx-auto text-left">
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm md:text-base">
            {agents
              .find((a) => a.title === agentName) // find the selected agent
              ?.sampleMessages.map((sample, index) => (
                <li key={index}>
                  <button
                    className="w-full text-left px-4 py-4 rounded-none border-b-2 border-amber-700 hover:bg-amber-50 text-amber-900"
                    onClick={() => sendSample(sample.title)}
                  >
                    {sample.title}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NewChat;