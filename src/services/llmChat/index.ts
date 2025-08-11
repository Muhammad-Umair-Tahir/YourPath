import Cookies from "js-cookie";
import type { ChatbotMessageType } from "@/types";
import { llmClient } from "@/lib/apiClient";

export type ChatListItem = {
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
  const resp = await llmClient.GET<ChatListResponse | any>(`/api/v1/chats`, {
    // bypass caches and CDNs aggressively
    headers: { 'cache-control': 'no-cache' },
  });
  const data = resp.data as ChatListResponse | any;
  return (data?.chats || data || []) as ChatListItem[];
}

function transformConversationData(
  responseData: ChatHistoryResponse,
  sessionID: string | undefined,
): ChatbotMessageType[] {
  return (responseData?.conversations || []).flatMap((conversation) => {
    const messages: ChatbotMessageType[] = [];

    // 1) User message
    messages.push({
      conversation_id: sessionID,
      category: "chat",
      role: "user",
      type: "user_message",
      content: conversation.user_prompt,
    });

    const turnEvents = conversation.turn_events || [];

    // 2) AI streamed text segments
    const aiSegments = turnEvents
      .filter((event) => event.type === "pathai_segment")
      .map((event) => event.chunk || "")
      .join("\n\n");

    if (aiSegments) {
      messages.push({
        conversation_id: sessionID,
        category: "chat",
        role: "PathAI", // Ensure proper alignment in UI
        type: "ai_response",
        content: aiSegments,
      });
    }

    // 3) Quiz artifact restoration from history (if present)
    // The guide notes a `quiz_generated` event in history; we also check other possible keys.
    const quizEvent: any = turnEvents.find(
      (e: any) =>
        e?.type === "quiz_generated" ||
        e?.type === "quiz_artifact_generated" ||
        e?.type === "quiz_artifact",
    );

    if (quizEvent && (quizEvent.quiz_data || quizEvent.quiz?.length)) {
      // Normalize quiz data shape
      const quizData = quizEvent.quiz_data || { questions: quizEvent.quiz };
      const quizId = quizEvent.quiz_id || quizEvent.id || "unknown-quiz-id";

      messages.push({
        conversation_id: sessionID,
        category: "quiz",
        role: "PathAI",
        type: "quiz_artifact",
        content: quizEvent.intro_text || "I've prepared a quiz for you.",
        quiz_id: quizId,
        // Our UI expects `quiz_data` on the message object
        // even though it's not part of the strict union type for `content`.
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        quiz_data: quizData,
        // Provide a generic topic when not available
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        topic: quizEvent.topic || "Quiz",
      } as any);
    }

    return messages;
  });
}

export async function getChatHistory(chatId: string): Promise<{ title: string; messages: ChatbotMessageType[] }> {
  const resp = await llmClient.GET<ChatHistoryResponse>(`/api/v1/chats/${encodeURIComponent(chatId)}`);
  const data = resp.data as ChatHistoryResponse;
  const messages = transformConversationData(data, chatId);
  const title = data?.metadata?.title || chatId;
  return { title, messages };
}


