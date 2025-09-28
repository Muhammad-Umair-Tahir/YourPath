"use client";

import {useEffect, useState} from "react";
import {DailyCall} from "@daily-co/daily-js";
import {Conversation} from "@/components/cvi/components/conversation";
import {useCVICall} from "@/components/cvi/hooks/use-cvi-call";
import {useRouter} from "next/navigation";

interface ConversationData {
  conversation_url: string;
  conversation_id: string;
}

export default function CVIPage() {
  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [call, setCall] = useState<DailyCall | null>(null);
  const [conversationUrl, setConversationUrl] = useState("");
  const cviClient = useCVICall();
  const router = useRouter();

  const startConversation = async () => {
    const res = await fetch("/api/tavus/conversation", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        personaId: "persona_123",
        replicaId: "replica_456",
      }),
    });
    const data = await res.json();
    console.log("Conversation started:", data);
    setConversationUrl(data.conversation_url);
    setConversation(data);
  };

  useEffect(() => {
    startConversation();
  }, []);

  const deleteConversation = async (id: string) => {
    await fetch(`/api/tavus/conversation/${id}`, {
      method: "DELETE",
    });
    setConversation(null);
    setConversationUrl("");
  };

  const handleLeave = () => {
    if (call) {
      cviClient.leaveCall();
      setCall(null);
    }
    deleteConversation(conversation!.conversation_id);

    setConversation(null);
    setConversationUrl("");
    router.push("/mp/chatbot");
  };

  return (
    <div className="pt-5 px-3">
      {conversation && (
        <div>
          <Conversation conversationUrl={conversationUrl} onLeave={handleLeave} />
        </div>
      )}
    </div>
  );
}
