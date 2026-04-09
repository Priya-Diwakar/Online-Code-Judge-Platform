import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Code2, Bot, Zap, Terminal, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Terminal, title: "Code Editor", desc: "Multi-language editor with syntax highlighting", color: "text-neon-cyan" },
  { icon: Bot, title: "AI Assistant", desc: "Get hints, explanations, and debug help in real-time", color: "text-neon-purple" },
  { icon: Zap, title: "Instant Judge", desc: "Run and test your code against multiple test cases", color: "text-neon-pink" },
];

const Index = () => (
  <div className="min-h-screen bg-background cyber-grid relative scanlines">
    <Navbar />
    <div className="max-w-4xl mx-auto px-4 pt-24 pb-16 text-center relative z-10">
      {/* Hero */}
      <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
        <Code2 className="w-3.5 h-3.5 text-primary" />
        <span className="text-xs font-mono text-primary">AI-Powered Code Judge</span>
      </div>
      <h1 className="font-display text-5xl md:text-6xl font-black text-foreground mb-4 tracking-tight leading-tight">
        <span className="text-primary neon-text-cyan">CODE</span>
        <span className="text-neon-purple neon-text-purple">X</span>
        <br />
        <span className="text-2xl md:text-3xl font-bold text-muted-foreground tracking-wider">
          JUDGE PLATFORM
        </span>
      </h1>
      <p className="text-sm text-muted-foreground font-mono max-w-md mx-auto mb-8 leading-relaxed">
        Solve coding challenges with an AI assistant by your side. 
        Get hints, debug your code, and level up your skills.
      </p>
      <div className="flex gap-3 justify-center">
        <Link to="/problems">
          <Button className="bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 font-mono gap-1.5 neon-glow-cyan">
            Start Coding <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="outline" className="font-mono border-border text-muted-foreground hover:text-foreground">
            Dashboard
          </Button>
        </Link>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-4 mt-20">
        {features.map((f) => (
          <div key={f.title} className="border border-border rounded-lg p-5 bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-all group">
            <f.icon className={`w-6 h-6 ${f.color} mb-3`} />
            <h3 className="font-display text-sm font-bold text-foreground mb-1 tracking-wide">{f.title}</h3>
            <p className="text-xs text-muted-foreground font-mono">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default Index;
