import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Code2, UserPlus, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

const Signup = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Check your email to confirm your account!");
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-background cyber-grid flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-md bg-primary/20 flex items-center justify-center neon-glow-cyan">
              <Code2 className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display text-2xl font-bold text-primary neon-text-cyan tracking-wider">
              CODEX
            </span>
          </Link>
          <p className="text-muted-foreground font-mono text-sm mt-2">Create your account</p>
        </div>

        <form onSubmit={handleSignup} className="border border-border rounded-lg p-6 bg-card space-y-4">
          <h2 className="font-display text-xl font-bold text-foreground tracking-wider text-center mb-2">SIGN UP</h2>

          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground">Email</label>
            <Input
              type="email"
              placeholder="agent@codex.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-background border-border font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background border-border font-mono pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground">Confirm Password</label>
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="bg-background border-border font-mono"
            />
          </div>

          <Button type="submit" className="w-full font-mono" disabled={loading}>
            <UserPlus className="w-4 h-4 mr-2" />
            {loading ? "CREATING ACCOUNT..." : "SIGN UP"}
          </Button>

          <p className="text-center text-sm font-mono text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
