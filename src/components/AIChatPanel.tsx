import { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, Bug, Zap, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatPanelProps {
  code: string;
  language: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;

const quickActions = [
  { label: "Explain", icon: Code2, action: "explain", prompt: "Explain my code step by step" },
  { label: "Optimize", icon: Zap, action: "optimize", prompt: "Suggest optimizations for my code" },
  { label: "Find Bug", icon: Bug, action: "debug", prompt: "Find bugs or issues in my code" },
];

async function streamChat({
  messages,
  code,
  language,
  action,
  onDelta,
  onDone,
  onError,
}: {
  messages: Message[];
  code: string;
  language: string;
  action?: string;
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (msg: string) => void;
}) {
  const resp = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages, code, language, action }),
  });

  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    onError(data.error || `Error ${resp.status}`);
    return;
  }

  if (!resp.body) {
    onError("No response body");
    return;
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let idx: number;
    while ((idx = buffer.indexOf("\n")) !== -1) {
      let line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      const json = line.slice(6).trim();
      if (json === "[DONE]") {
        onDone();
        return;
      }
      try {
        const parsed = JSON.parse(json);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch {
        buffer = line + "\n" + buffer;
        break;
      }
    }
  }
  onDone();
}

const AIChatPanel = ({ code, language }: AIChatPanelProps) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hey! I'm your AI coding assistant. Ask me to explain, optimize, or debug your code. I'll give hints, not full solutions — unless you ask! 🚀" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string, action?: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    let assistantSoFar = "";

    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && prev.length > 1 && prev[prev.length - 2]?.content === text) {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      await streamChat({
        messages: newMessages.filter((m) => m.role === "user" || m.role === "assistant"),
        code,
        language,
        action,
        onDelta: upsertAssistant,
        onDone: () => setIsLoading(false),
        onError: (msg) => {
          toast({ title: "AI Error", description: msg, variant: "destructive" });
          setIsLoading(false);
        },
      });
    } catch {
      toast({ title: "Connection Error", description: "Could not reach AI service", variant: "destructive" });
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string, prompt: string) => {
    sendMessage(prompt, action);
  };

  return (
    <div className="flex flex-col h-full bg-card border-l border-border">
      {/* Header */}
      <div className="p-3 border-b border-border flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-neon-purple/20 flex items-center justify-center">
          <Bot className="w-4 h-4 text-neon-purple" />
        </div>
        <span className="font-display text-xs font-bold text-neon-purple tracking-wider">AI ASSISTANT</span>
        <Sparkles className="w-3 h-3 text-neon-purple ml-auto animate-pulse" />
      </div>

      {/* Quick actions */}
      <div className="p-2 border-b border-border flex gap-1.5">
        {quickActions.map((qa) => (
          <button
            key={qa.label}
            onClick={() => handleQuickAction(qa.action, qa.prompt)}
            disabled={isLoading}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs font-mono bg-muted hover:bg-primary/10 hover:text-primary transition-all disabled:opacity-50"
          >
            <qa.icon className="w-3 h-3" />
            {qa.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`animate-slide-up ${msg.role === "user" ? "flex justify-end" : ""}`}>
            <div
              className={`max-w-[90%] rounded-lg px-3 py-2 text-xs font-mono leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "bg-muted text-foreground"
              }`}
            >
              <ReactMarkdown
                components={{
                  code: ({ children, className }) => {
                    const isBlock = className?.includes("language-");
                    return isBlock ? (
                      <pre className="bg-background rounded p-2 mt-1 mb-1 overflow-x-auto text-[11px]">
                        <code>{children}</code>
                      </pre>
                    ) : (
                      <code className="bg-background/50 px-1 rounded text-neon-cyan">{children}</code>
                    );
                  },
                  p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                }}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-1 px-3 py-2">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-purple animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-neon-purple animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-neon-purple animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-2 border-t border-border">
        <div className="flex gap-1.5">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
            placeholder="Ask AI for help..."
            className="flex-1 bg-muted rounded-md px-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary/50"
          />
          <Button
            size="sm"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/30 border border-neon-purple/30 px-2"
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AIChatPanel;
