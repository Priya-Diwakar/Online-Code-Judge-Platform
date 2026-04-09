import { Link, useLocation, useNavigate } from "react-router-dom";
import { Code2, Terminal, Zap, LogIn, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const linkClass = (path: string) =>
    `px-4 py-2 rounded-md text-sm font-mono transition-all duration-200 ${
      location.pathname === path
        ? "bg-primary/10 text-primary neon-glow-cyan"
        : "text-muted-foreground hover:text-primary"
    }`;

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center neon-glow-cyan">
            <Code2 className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display text-lg font-bold text-primary neon-text-cyan tracking-wider">
            CODEX
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/problems" className={linkClass("/problems")}>
            <span className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              Problems
            </span>
          </Link>
          <Link to="/dashboard" className={linkClass("/dashboard")}>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              Dashboard
            </span>
          </Link>
          {user ? (
            <>
              <Link to="/settings" className={linkClass("/settings")}>
                <span className="flex items-center gap-1.5">
                  <Settings className="w-3.5 h-3.5" />
                  Settings
                </span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="font-mono text-muted-foreground hover:text-destructive">
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Logout
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="ghost" size="sm" className="font-mono text-muted-foreground hover:text-primary">
                <LogIn className="w-3.5 h-3.5 mr-1" />
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
