import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "firebase/auth";
import { auth } from "../firebase";
import { 
  LogIn, 
  UserPlus, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Sparkles
} from "lucide-react";

export default function Auth({ onToast }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validateForm = () => {
    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onToast("Successfully logged in!", "success");
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        onToast("Account created successfully!", "success");
      }
    } catch (err) {
      console.error("Auth error:", err);
      let userFriendlyError = "Authentication failed. Please check your credentials.";
      
      switch (err.code) {
        case "auth/email-already-in-use":
          userFriendlyError = "This email is already in use.";
          break;
        case "auth/invalid-email":
          userFriendlyError = "Please enter a valid email address.";
          break;
        case "auth/weak-password":
          userFriendlyError = "Password is too weak. Choose at least 6 characters.";
          break;
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          userFriendlyError = "Invalid email or password. Please try again.";
          break;
        case "auth/too-many-requests":
          userFriendlyError = "Too many login attempts. Please try again later.";
          break;
        default:
          if (err.message) userFriendlyError = err.message;
      }
      
      setError(userFriendlyError);
      onToast(userFriendlyError, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-card auth-card">
        <div className="auth-header">
          <div className="logo-section" style={{ justifyContent: "center", marginBottom: "1rem" }}>
            <Sparkles className="logo-icon" size={32} />
            <span className="logo-text">TaskSphere</span>
          </div>
          <h2 className="auth-title-gradient">
            {isLogin ? "Welcome Back" : "Get Started"}
          </h2>
          <p className="auth-subtitle">
            {isLogin 
              ? "Login to manage your tasks effortlessly" 
              : "Create an account to secure your personal dashboard"}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div 
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                padding: "0.75rem 1rem",
                borderRadius: "var(--radius-md)",
                color: "#fca5a5",
                fontSize: "0.9rem"
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="input-group">
            <label className="input-label" htmlFor="email-input">Email Address</label>
            <div style={{ position: "relative" }}>
              <Mail 
                size={18} 
                style={{ 
                  position: "absolute", 
                  left: "1rem", 
                  top: "50%", 
                  transform: "translateY(-50%)", 
                  color: "var(--text-muted)" 
                }} 
              />
              <input
                id="email-input"
                className="text-input"
                style={{ paddingLeft: "2.5rem" }}
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password-input">Password</label>
            <div style={{ position: "relative" }}>
              <Lock 
                size={18} 
                style={{ 
                  position: "absolute", 
                  left: "1rem", 
                  top: "50%", 
                  transform: "translateY(-50%)", 
                  color: "var(--text-muted)" 
                }} 
              />
              <input
                id="password-input"
                className="text-input"
                style={{ paddingLeft: "2.5rem", paddingRight: "2.5rem" }}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-muted)",
                  padding: 0,
                  display: "flex",
                  alignItems: "center"
                }}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="input-group">
              <label className="input-label" htmlFor="confirm-password-input">Confirm Password</label>
              <div style={{ position: "relative" }}>
                <Lock 
                  size={18} 
                  style={{ 
                    position: "absolute", 
                    left: "1rem", 
                    top: "50%", 
                    transform: "translateY(-50%)", 
                    color: "var(--text-muted)" 
                  }} 
                />
                <input
                  id="confirm-password-input"
                  className="text-input"
                  style={{ paddingLeft: "2.5rem", paddingRight: "2.5rem" }}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>
          )}

          <button 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "0.5rem" }} 
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <span className="spinner"></span>
            ) : isLogin ? (
              <>
                <LogIn size={18} />
                <span>Log In</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button
            className="auth-link"
            style={{ background: "none", border: "none", font: "inherit", padding: 0 }}
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            disabled={loading}
          >
            {isLogin ? "Sign up now" : "Log in instead"}
          </button>
        </div>
      </div>
    </div>
  );
}
