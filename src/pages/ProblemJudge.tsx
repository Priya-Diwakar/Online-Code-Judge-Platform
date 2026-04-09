import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { problems } from "@/data/problems";
import CodeEditor from "@/components/CodeEditor";
import AIChatPanel from "@/components/AIChatPanel";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Play, Upload, ChevronLeft, Clock, MessageSquare, X, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";

const RUN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/run-code`;

const languages = ["python", "java", "cpp"] as const;
const langLabels: Record<string, string> = { python: "Python", java: "Java", cpp: "C++" };
const diffColors: Record<string, string> = {
  Easy: "bg-neon-green/10 text-neon-green border-neon-green/30",
  Medium: "bg-neon-yellow/10 text-neon-yellow border-neon-yellow/30",
  Hard: "bg-neon-pink/10 text-neon-pink border-neon-pink/30",
};

interface TestResult {
  testCase: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  status: "passed" | "failed" | "error";
  errorMessage?: string;
}

interface JudgeResult {
  results: TestResult[];
  summary: { total: number; passed: number; failed: number; errors: number };
  feedback: string;
}

const statusIcon = (s: string) => {
  if (s === "passed") return <CheckCircle2 className="w-3.5 h-3.5 text-neon-green" />;
  if (s === "failed") return <XCircle className="w-3.5 h-3.5 text-neon-pink" />;
  return <AlertCircle className="w-3.5 h-3.5 text-neon-yellow" />;
};

const ProblemJudge = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const problem = problems.find((p) => p.id === Number(id));
  const [lang, setLang] = useState<string>("python");
  const [code, setCode] = useState("");
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [judgeResult, setJudgeResult] = useState<JudgeResult | null>(null);
  const [activeTab, setActiveTab] = useState<"result" | "output">("result");

  useEffect(() => {
    if (problem) setCode(problem.starterCode[lang] || "");
  }, [problem, lang]);

  useEffect(() => {
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!problem) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-mono">Problem not found</p>
      </div>
    );
  }

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const runCode = async (isSubmit: boolean) => {
    if (isSubmit) setSubmitting(true);
    else setRunning(true);
    setJudgeResult(null);
    setActiveTab("result");

    try {
      const resp = await fetch(RUN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          code,
          language: lang,
          testCases: problem.testCases,
          problemTitle: problem.title,
        }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        toast({ title: "Error", description: err.error || `Error ${resp.status}`, variant: "destructive" });
        return;
      }

      const data: JudgeResult = await resp.json();
      setJudgeResult(data);

      if (isSubmit) {
        if (data.summary.passed === data.summary.total) {
          toast({ title: "🎉 All tests passed!", description: `${data.summary.passed}/${data.summary.total} test cases passed.` });
        } else {
          toast({ title: "❌ Some tests failed", description: `${data.summary.passed}/${data.summary.total} passed.`, variant: "destructive" });
        }
      }
    } catch {
      toast({ title: "Connection Error", description: "Could not reach code execution service", variant: "destructive" });
    } finally {
      setRunning(false);
      setSubmitting(false);
    }
  };

  const allPassed = judgeResult?.summary.passed === judgeResult?.summary.total;

  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Problem description */}
        <div className="w-[360px] min-w-[300px] border-r border-border overflow-y-auto p-4 space-y-4">
          <Link to="/problems" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary font-mono transition-colors">
            <ChevronLeft className="w-3 h-3" /> Back
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-display text-sm font-bold text-primary tracking-wider">
                {problem.id}. {problem.title}
              </h2>
              <Badge variant="outline" className={diffColors[problem.difficulty]}>
                {problem.difficulty}
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground font-mono">{problem.category}</span>
          </div>
          <div className="text-xs font-mono text-foreground/80 leading-relaxed whitespace-pre-wrap">
            {problem.description}
          </div>
          {problem.examples.map((ex, i) => (
            <div key={i} className="bg-muted rounded-md p-3 space-y-1">
              <p className="text-xs font-mono font-bold text-primary">Example {i + 1}:</p>
              <p className="text-xs font-mono text-foreground/80">
                <span className="text-muted-foreground">Input:</span> {ex.input}
              </p>
              <p className="text-xs font-mono text-foreground/80">
                <span className="text-muted-foreground">Output:</span> {ex.output}
              </p>
              {ex.explanation && (
                <p className="text-xs font-mono text-muted-foreground">{ex.explanation}</p>
              )}
            </div>
          ))}
          <div>
            <p className="text-xs font-mono font-bold text-muted-foreground mb-1">Constraints:</p>
            <ul className="space-y-0.5">
              {problem.constraints.map((c, i) => (
                <li key={i} className="text-xs font-mono text-foreground/60">• {c}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Center: Code editor + output */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Toolbar */}
          <div className="border-b border-border px-3 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {languages.map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${
                    lang === l ? "bg-primary/15 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {langLabels[l]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatTime(timer)}
              </span>
              <Button size="sm" variant="outline" onClick={() => runCode(false)} disabled={running || submitting} className="text-xs font-mono gap-1 border-neon-green/30 text-neon-green hover:bg-neon-green/10">
                {running ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />} Run
              </Button>
              <Button size="sm" onClick={() => runCode(true)} disabled={running || submitting} className="text-xs font-mono gap-1 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30">
                {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />} Submit
              </Button>
              <button
                onClick={() => setShowChat(!showChat)}
                className={`p-1.5 rounded transition-all ${showChat ? "bg-neon-purple/20 text-neon-purple" : "text-muted-foreground hover:text-foreground"}`}
              >
                {showChat ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 min-h-0">
            <CodeEditor code={code} language={lang} onChange={setCode} />
          </div>

          {/* Output panel */}
          <div className="h-48 border-t border-border bg-card flex flex-col">
            {/* Tabs */}
            <div className="px-3 py-1.5 border-b border-border flex items-center gap-4">
              <button
                onClick={() => setActiveTab("result")}
                className={`text-xs font-mono transition-all ${activeTab === "result" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                RESULT
              </button>
              <button
                onClick={() => setActiveTab("output")}
                className={`text-xs font-mono transition-all ${activeTab === "output" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                OUTPUT
              </button>
              {judgeResult && (
                <div className="ml-auto flex items-center gap-2">
                  <span className={`text-xs font-mono font-bold ${allPassed ? "text-neon-green" : "text-neon-pink"}`}>
                    {judgeResult.summary.passed}/{judgeResult.summary.total} Passed
                  </span>
                </div>
              )}
              {(running || submitting) && (
                <div className="ml-auto flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" /> Evaluating...
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-3">
              {!judgeResult && !running && !submitting && (
                <p className="text-xs font-mono text-muted-foreground">Click &apos;Run&apos; to execute your code against test cases...</p>
              )}

              {activeTab === "result" && judgeResult && (
                <div className="space-y-2 animate-slide-up">
                  {/* Summary bar */}
                  {allPassed ? (
                    <div className="flex items-center gap-2 bg-neon-green/10 border border-neon-green/20 rounded-md px-3 py-2">
                      <CheckCircle2 className="w-4 h-4 text-neon-green" />
                      <span className="text-xs font-mono font-bold text-neon-green">All test cases passed! 🎉</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-neon-pink/10 border border-neon-pink/20 rounded-md px-3 py-2">
                      <XCircle className="w-4 h-4 text-neon-pink" />
                      <span className="text-xs font-mono font-bold text-neon-pink">
                        {judgeResult.summary.failed + judgeResult.summary.errors} test case(s) failed
                      </span>
                    </div>
                  )}

                  {/* Individual results */}
                  {judgeResult.results.map((r) => (
                    <div key={r.testCase} className="bg-muted rounded-md p-2.5 space-y-1">
                      <div className="flex items-center gap-2">
                        {statusIcon(r.status)}
                        <span className="text-xs font-mono font-bold text-foreground">Test Case {r.testCase}</span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          r.status === "passed" ? "bg-neon-green/10 text-neon-green" :
                          r.status === "failed" ? "bg-neon-pink/10 text-neon-pink" :
                          "bg-neon-yellow/10 text-neon-yellow"
                        }`}>
                          {r.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                        <div>
                          <span className="text-muted-foreground">Input:</span>
                          <pre className="text-foreground/80 mt-0.5 bg-background rounded px-1.5 py-1 overflow-x-auto">{r.input}</pre>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Expected:</span>
                          <pre className="text-foreground/80 mt-0.5 bg-background rounded px-1.5 py-1 overflow-x-auto">{r.expectedOutput}</pre>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Output:</span>
                          <pre className={`mt-0.5 rounded px-1.5 py-1 overflow-x-auto ${
                            r.status === "passed" ? "text-neon-green bg-neon-green/5" :
                            r.status === "failed" ? "text-neon-pink bg-neon-pink/5" :
                            "text-neon-yellow bg-neon-yellow/5"
                          }`}>{r.actualOutput}</pre>
                        </div>
                      </div>
                      {r.errorMessage && (
                        <p className="text-[11px] font-mono text-neon-yellow mt-1">⚠ {r.errorMessage}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "output" && judgeResult && (
                <div className="animate-slide-up">
                  <p className="text-xs font-mono text-foreground/80 whitespace-pre-wrap">{judgeResult.feedback}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: AI Chat */}
        {showChat && (
          <div className="w-[320px] min-w-[280px]">
            <AIChatPanel code={code} language={lang} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemJudge;
