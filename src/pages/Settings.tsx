import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Lock, LogOut, Mail } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background cyber-grid">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="font-display text-2xl font-bold text-primary neon-text-cyan tracking-wider mb-1">
          SETTINGS
        </h1>
        <p className="text-sm text-muted-foreground font-mono mb-8">
          Manage your account
        </p>

        {/* Profile Info */}
        <div className="border border-border rounded-lg p-6 bg-card mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-foreground tracking-wide">Profile</p>
              <p className="text-xs font-mono text-muted-foreground">Your account details</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-muted rounded-md px-3 py-2">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-mono text-foreground">{user?.email || "Not logged in"}</span>
          </div>
        </div>

        {/* Update Password */}
        <form onSubmit={handleUpdatePassword} className="border border-border rounded-lg p-6 bg-card mb-6 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-neon-purple/20 flex items-center justify-center">
              <Lock className="w-5 h-5 text-neon-purple" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-foreground tracking-wide">Change Password</p>
              <p className="text-xs font-mono text-muted-foreground">Update your password</p>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground">New Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="bg-background border-border font-mono"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-mono text-muted-foreground">Confirm Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="bg-background border-border font-mono"
            />
          </div>
          <Button type="submit" className="w-full font-mono" disabled={loading}>
            {loading ? "UPDATING..." : "UPDATE PASSWORD"}
          </Button>
        </form>

        {/* Logout */}
        <div className="border border-border rounded-lg p-6 bg-card">
          <Button
            variant="destructive"
            onClick={handleLogout}
            className="w-full font-mono gap-2"
          >
            <LogOut className="w-4 h-4" />
            LOGOUT
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
