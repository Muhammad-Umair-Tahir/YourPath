import Cookies from "js-cookie";
import type { ChatbotMessageType } from "@/types";
import { llmClient } from "@/lib/apiClient";

type ChatListItem = {
  chat_id: string;
  title: string;
  last_updated?: string;
};

type ChatListResponse = {
  chats: ChatListItem[];
};

type ConversationTurn = {
  user_prompt: string;
  role: string;
  turn_events: Array<{ type: string; chunk?: string }>;
};

type ChatHistoryResponse = {
  metadata: { title?: string };
  conversations: ConversationTurn[];
};

function getAuthHeaders(): HeadersInit {
  const token = Cookies.get("serviceToken");
  if (!token) throw new Error("Missing auth token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getChats(): Promise<ChatListItem[]> {
  const resp = await llmClient.GET<ChatListResponse | any>(`/api/v1/chats`);
  const data = resp.data as ChatListResponse | any;
  return (data?.chats || data || []) as ChatListItem[];
}

function transformConversationData(
  responseData: ChatHistoryResponse,
  sessionID: string | undefined,
): ChatbotMessageType[] {
  return (responseData?.conversations || []).flatMap((conversation) => {
    const userMessage: ChatbotMessageType = {
      conversation_id: sessionID,
      category: "chat",
      role: "user",
      type: "user_message",
      content: conversation.user_prompt,
    };

    const aiSegments = (conversation.turn_events || [])
      .filter((event) => event.type === "pathai_segment")
      .map((event) => event.chunk || "")
      .join("\n\n");

    const aiMessage: ChatbotMessageType = {
      conversation_id: sessionID,
      category: "chat",
      role: (conversation as any).role,
      type: "ai_response",
      content: aiSegments,
    };

    return aiSegments ? [userMessage, aiMessage] : [userMessage];
  });
}

export async function getChatHistory(chatId: string): Promise<{ title: string; messages: ChatbotMessageType[] }> {
  const resp = await llmClient.GET<ChatHistoryResponse>(`/api/v1/chats/${encodeURIComponent(chatId)}`);
  const data = resp.data as ChatHistoryResponse;
  const messages = transformConversationData(data, chatId);
  const title = data?.metadata?.title || chatId;
  return { title, messages };
}


