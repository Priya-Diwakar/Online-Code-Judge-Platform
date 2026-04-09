import Navbar from "@/components/Navbar";
import { Code2, Trophy, Flame, Target } from "lucide-react";

const stats = [
  { label: "Problems Solved", value: "0", icon: Target, color: "text-neon-cyan" },
  { label: "Submissions", value: "0", icon: Code2, color: "text-neon-purple" },
  { label: "Current Streak", value: "0 days", icon: Flame, color: "text-neon-pink" },
  { label: "Rank", value: "—", icon: Trophy, color: "text-neon-yellow" },
];

const Dashboard = () => (
  <div className="min-h-screen bg-background cyber-grid">
    <Navbar />
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="font-display text-2xl font-bold text-primary neon-text-cyan tracking-wider mb-1">
        DASHBOARD
      </h1>
      <p className="text-sm text-muted-foreground font-mono mb-8">
        Your coding stats and progress
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="border border-border rounded-lg p-4 bg-card hover:neon-glow-cyan transition-all">
            <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
            <p className="font-display text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs font-mono text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="border border-border rounded-lg p-6 bg-card text-center">
        <p className="text-sm font-mono text-muted-foreground">
          Connect Lovable Cloud to track your submissions and progress.
        </p>
      </div>
    </div>
  </div>
);

export default Dashboard;
