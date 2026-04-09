import { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, Bug, Zap, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatPanelProps {
  code: string;
  language: string;
}

const quickActions = [
  { label: "Explain", icon: Code2, prompt: "Explain my code step by step" },
  { label: "Optimize", icon: Zap, prompt: "Suggest optimizations for my code" },
  { label: "Find Bug", icon: Bug, prompt: "Find bugs or issues in my code" },
];

const AIChatPanel = ({ code, language }: AIChatPanelProps) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hey! I'm your AI coding assistant. Ask me to explain, optimize, or debug your code. I'll give hints, not full solutions — unless you ask! 🚀" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // Mock AI response - will be replaced with Lovable AI integration
    setTimeout(() => {
      const mockResponse = getMockResponse(text, code, language);
      setMessages((prev) => [...prev, { role: "assistant", content: mockResponse }]);
      setIsLoading(false);
    }, 1200);
  };

  const handleQuickAction = (prompt: string) => {
    sendMessage(`${prompt}\n\n\`\`\`${language}\n${code}\n\`\`\``);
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
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => handleQuickAction(action.prompt)}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs font-mono bg-muted hover:bg-primary/10 hover:text-primary transition-all"
          >
            <action.icon className="w-3 h-3" />
            {action.label}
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

function getMockResponse(text: string, code: string, language: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("explain")) {
    return `Here's a breakdown of your ${language} code:\n\n1. The function takes input parameters and processes them\n2. The core logic needs implementation in the comment section\n3. Currently returns a default/empty value\n\n**Hint:** Think about what data structure would help you solve this efficiently. A hash map could give you O(1) lookups! 💡`;
  }
  if (lower.includes("bug") || lower.includes("debug") || lower.includes("error")) {
    return `🔍 **Potential issues found:**\n\n1. The function body contains only a placeholder — the actual logic is missing\n2. Make sure to handle edge cases (empty input, single element)\n3. Check for off-by-one errors in your loops\n\n**Tip:** Add print statements to trace your variables step by step.`;
  }
  if (lower.includes("optimize")) {
    return `⚡ **Optimization suggestions:**\n\n1. Consider using a **hash map** for O(1) lookups instead of nested loops\n2. You can solve this in a single pass through the data\n3. Space-time tradeoff: use O(n) extra space to get O(n) time complexity\n\nThis would improve from O(n²) to O(n).`;
  }
  if (lower.includes("hint") || lower.includes("help")) {
    return `💡 **Hint:**\n\nThink about what you're looking for at each step. Can you use a data structure to remember what you've already seen?\n\nTry breaking the problem into smaller parts:\n1. What do you need to find?\n2. What information do you need to track?\n3. When can you stop searching?`;
  }
  return `Great question! Here's my take:\n\nYour code is on the right track. Focus on implementing the core algorithm in the placeholder section. Remember:\n\n- Start with a brute force approach\n- Then optimize for better time complexity\n- Don't forget edge cases!\n\nWant me to give you a specific hint? 🤔`;
}

export default AIChatPanel;
