import { Link } from "react-router-dom";
import { Problem } from "@/data/problems";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

const difficultyColors: Record<string, string> = {
  Easy: "bg-neon-green/10 text-neon-green border-neon-green/30",
  Medium: "bg-neon-yellow/10 text-neon-yellow border-neon-yellow/30",
  Hard: "bg-neon-pink/10 text-neon-pink border-neon-pink/30",
};

const ProblemCard = ({ problem }: { problem: Problem }) => (
  <Link
    to={`/problem/${problem.id}`}
    className="group block border border-border rounded-lg p-4 bg-card hover:border-primary/50 transition-all duration-300 hover:neon-glow-cyan"
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-muted-foreground w-8">#{problem.id}</span>
        <div>
          <h3 className="font-mono text-sm font-medium text-foreground group-hover:text-primary transition-colors">
            {problem.title}
          </h3>
          <span className="text-xs text-muted-foreground">{problem.category}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className={difficultyColors[problem.difficulty]}>
          {problem.difficulty}
        </Badge>
        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </div>
  </Link>
);

export default ProblemCard;
