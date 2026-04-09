import { useState } from "react";
import { problems, Difficulty } from "@/data/problems";
import ProblemCard from "@/components/ProblemCard";
import Navbar from "@/components/Navbar";
import { Search } from "lucide-react";

const difficulties: (Difficulty | "All")[] = ["All", "Easy", "Medium", "Hard"];

const Problems = () => {
  const [filter, setFilter] = useState<Difficulty | "All">("All");
  const [search, setSearch] = useState("");

  const filtered = problems.filter((p) => {
    const matchDiff = filter === "All" || p.difficulty === filter;
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    return matchDiff && matchSearch;
  });

  return (
    <div className="min-h-screen bg-background cyber-grid">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="font-display text-2xl font-bold text-primary neon-text-cyan tracking-wider mb-1">
          PROBLEM_SET
        </h1>
        <p className="text-sm text-muted-foreground font-mono mb-6">
          Select a challenge and sharpen your skills
        </p>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems..."
              className="w-full bg-muted rounded-md pl-9 pr-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-1.5">
            {difficulties.map((d) => (
              <button
                key={d}
                onClick={() => setFilter(d)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all ${
                  filter === d
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Problem list */}
        <div className="space-y-2">
          {filtered.map((p) => (
            <ProblemCard key={p.id} problem={p} />
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground text-sm font-mono py-12">
              No problems found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Problems;
