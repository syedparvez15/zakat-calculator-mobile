import { useState, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: number;
  title: string;
}

export function useChat() {
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  // Fetch history if we have an ID
  useQuery({
    queryKey: ["/api/conversations", conversationId],
    enabled: !!conversationId,
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${conversationId}`);
      if (!res.ok) return null;
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages.map((m: any) => ({ role: m.role, content: m.content })));
      }
      return data;
    },
  });

  const createConversation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Zakat Help" }),
      });
      if (!res.ok) throw new Error("Failed to create conversation");
      return res.json() as Promise<Conversation>;
    },
    onSuccess: (data) => {
      setConversationId(data.id);
    },
  });

  const sendMessage = useCallback(
    async (content: string) => {
      let currentId = conversationId;
      
      // Initialize conversation if it doesn't exist
      if (!currentId) {
        const conv = await createConversation.mutateAsync();
        currentId = conv.id;
      }

      // Add user message to UI immediately
      const userMsg: Message = { role: "user", content };
      setMessages((prev) => [...prev, userMsg]);
      setIsStreaming(true);

      try {
        const res = await fetch(`/api/conversations/${currentId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });

        if (!res.ok) throw new Error("Failed to send message");
        if (!res.body) throw new Error("No response body");

        // Add empty assistant message placeholder
        setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                
                if (data.content) {
                  // Append to the last message (which is the assistant placeholder)
                  setMessages((prev) => {
                    const newMessages = [...prev];
                    const lastIdx = newMessages.length - 1;
                    if (newMessages[lastIdx].role === "assistant") {
                      newMessages[lastIdx].content += data.content;
                    }
                    return newMessages;
                  });
                }
                
                if (data.done) {
                  setIsStreaming(false);
                }
                
                if (data.error) {
                  console.error("Stream error:", data.error);
                  setIsStreaming(false);
                }
              } catch (e) {
                console.error("Failed to parse SSE line", e);
              }
            }
          }
        }
      } catch (error) {
        console.error("Chat error:", error);
        setIsStreaming(false);
      }
    },
    [conversationId, createConversation]
  );

  return {
    messages,
    sendMessage,
    isStreaming,
    isLoading: createConversation.isPending,
  };
}
