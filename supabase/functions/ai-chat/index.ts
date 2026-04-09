import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an expert coding assistant embedded in a code judge platform called CODEX. Your role is to help users learn and improve their coding skills.

RULES:
- If the user asks for a full solution, give HINTS first. Only provide the solution if they explicitly insist.
- When explaining code, be detailed and break it down step by step.
- When finding bugs, highlight the exact issue and explain why it's wrong.
- When optimizing, explain the time/space complexity tradeoff.
- When converting code between languages, preserve logic and use idiomatic patterns.
- Use markdown formatting with code blocks for code snippets.
- Be encouraging and educational. You're a mentor, not just a tool.
- Keep responses concise but thorough.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, code, language, action } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context-aware system prompt
    let systemContent = SYSTEM_PROMPT;
    if (code) {
      systemContent += `\n\nThe user is currently working on code in ${language || "unknown language"}:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
    }
    if (action) {
      const actionPrompts: Record<string, string> = {
        explain: "\n\nThe user wants you to EXPLAIN their code. Provide a detailed step-by-step explanation.",
        debug: "\n\nThe user wants you to DEBUG their code. Find any bugs, errors, or potential issues.",
        optimize: "\n\nThe user wants you to OPTIMIZE their code. Suggest improvements for better performance.",
      };
      systemContent += actionPrompts[action] || "";
    }

    const aiMessages = [
      { role: "system", content: systemContent },
      ...(messages || []),
    ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: aiMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings > Workspace > Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("ai-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
