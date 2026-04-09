// Code evaluation edge function
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { code, language, testCases, problemTitle } = await req.json();

    if (!code || !testCases || !Array.isArray(testCases)) {
      return new Response(JSON.stringify({ error: "Missing code or testCases" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const testCasesList = testCases
      .map((tc: { input: string; expectedOutput: string }, i: number) =>
        `Test Case ${i + 1}:\n  Input: ${tc.input}\n  Expected Output: ${tc.expectedOutput}`
      )
      .join("\n\n");

    const prompt = `You are a code judge. Analyze the following ${language} code for the problem "${problemTitle}" and determine the output for each test case.

IMPORTANT: You must respond ONLY with valid JSON, no markdown, no explanation outside the JSON.

Code:
\`\`\`${language}
${code}
\`\`\`

Test Cases:
${testCasesList}

For each test case, mentally trace through the code with the given input and determine:
1. What the code would actually output
2. Whether it matches the expected output
3. If there's an error (syntax error, runtime error, infinite loop), report it

Respond with this exact JSON format:
{
  "results": [
    {
      "testCase": 1,
      "input": "the input",
      "expectedOutput": "expected",
      "actualOutput": "what the code produces",
      "status": "passed" | "failed" | "error",
      "errorMessage": "only if status is error"
    }
  ],
  "summary": {
    "total": number,
    "passed": number,
    "failed": number,
    "errors": number
  },
  "feedback": "Brief feedback about the solution"
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a precise code judge. Always respond with valid JSON only. No markdown formatting around the JSON." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds in Settings > Workspace > Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Parse the JSON from the AI response (strip markdown code fences if present)
    let parsed;
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse AI response:", content);
      parsed = {
        results: testCases.map((tc: { input: string; expectedOutput: string }, i: number) => ({
          testCase: i + 1,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: "Unable to evaluate",
          status: "error",
          errorMessage: "Could not parse evaluation result",
        })),
        summary: { total: testCases.length, passed: 0, failed: 0, errors: testCases.length },
        feedback: "There was an issue evaluating your code. Please try again.",
      };
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("run-code error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
