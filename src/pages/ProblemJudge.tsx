import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { problems } from "@/data/problems";
import CodeEditor from "@/components/CodeEditor";
import AIChatPanel from "@/components/AIChatPanel";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Upload, ChevronLeft, Clock, MessageSquare, X } from "lucide-react";

const languages = ["python", "java", "cpp"] as const;
const langLabels: Record<string, string> = { python: "Python", java: "Java", cpp: "C++" };
const diffColors: Record<string, string> = {
  Easy: "bg-neon-green/10 text-neon-green border-neon-green/30",
  Medium: "bg-neon-yellow/10 text-neon-yellow border-neon-yellow/30",
  Hard: "bg-neon-pink/10 text-neon-pink border-neon-pink/30",
};

const ProblemJudge = () => {
  const { id } = useParams();
  const problem = problems.find((p) => p.id === Number(id));
  const [lang, setLang] = useState<string>("python");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [showChat, setShowChat] = useState(true);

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

  const handleRun = () => {
    setRunning(true);
    setOutput("Running test cases...\n");
    setTimeout(() => {
      let result = "";
      problem.testCases.forEach((tc, i) => {
        result += `Test Case ${i + 1}: Input: ${tc.input}\n  Expected: ${tc.expectedOutput}\n  Status: ⏳ Pending (connect backend to execute)\n\n`;
      });
      setOutput(result);
      setRunning(false);
    }, 1000);
  };

  const handleSubmit = () => {
    setRunning(true);
    setOutput("Submitting solution...\n");
    setTimeout(() => {
      setOutput("✅ Submission recorded!\n\nNote: Connect Lovable Cloud to enable actual code execution and result storage.");
      setRunning(false);
    }, 1500);
  };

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
              <Button size="sm" variant="outline" onClick={handleRun} disabled={running} className="text-xs font-mono gap-1 border-neon-green/30 text-neon-green hover:bg-neon-green/10">
                <Play className="w-3 h-3" /> Run
              </Button>
              <Button size="sm" onClick={handleSubmit} disabled={running} className="text-xs font-mono gap-1 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30">
                <Upload className="w-3 h-3" /> Submit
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

          {/* Output */}
          <div className="h-36 border-t border-border bg-card">
            <div className="px-3 py-1.5 border-b border-border">
              <span className="text-xs font-mono text-muted-foreground">OUTPUT</span>
            </div>
            <pre className="p-3 text-xs font-mono text-foreground/80 overflow-auto h-[calc(100%-28px)]">
              {output || "Click 'Run' to execute your code..."}
            </pre>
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
