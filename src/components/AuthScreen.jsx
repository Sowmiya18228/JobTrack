import React, { useState } from "react";
import { BriefcaseBusiness, Eye, EyeOff, LockKeyhole, Mail, UserRound, ArrowRight, Sparkles } from "lucide-react";
import "./AuthScreen.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Something went wrong. Please try again.");
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message || "Unable to connect to JobTrack. Check your backend server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-screen">
      <div className="auth-orb auth-orb-one" /><div className="auth-orb auth-orb-two" />
      <section className="auth-layout">
        <aside className="auth-showcase">
          <div className="auth-brand"><span className="auth-brand-icon"><BriefcaseBusiness size={21} /></span><span>JobTrack</span><span className="auth-brand-dot">.</span></div>
          <div className="auth-showcase-content">
            <span className="auth-eyebrow"><Sparkles size={14} /> YOUR CAREER, ORGANIZED</span>
            <h1>Make every application a <em>step forward.</em></h1>
            <p>One calm, clear space to manage applications, prepare for interviews and see your career progress.</p>
            <div className="auth-feature-list"><div><span>01</span><b>Track every opportunity</b></div><div><span>02</span><b>Stay ready for interviews</b></div><div><span>03</span><b>Understand your progress</b></div></div>
          </div>
          <div className="auth-showcase-footer">A little progress every day adds up.</div>
        </aside>
        <section className="auth-panel-wrap">
          <div className="auth-panel">
            <div className="auth-mobile-brand"><span className="auth-brand-icon"><BriefcaseBusiness size={20} /></span> JobTrack</div>
            <div className="auth-panel-heading"><span className="auth-panel-kicker">WELCOME {mode === "login" ? "BACK" : "ABOARD"}</span><h2>{mode === "login" ? "Sign in to JobTrack" : "Create your account"}</h2><p>{mode === "login" ? "Pick up where you left off." : "Start organizing your job search today."}</p></div>
            <div className="auth-mode-switch"><button className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button><button className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button></div>
            <form className="auth-form" onSubmit={submit}>
              {mode === "register" && <label>Your name<div className="auth-input-wrap"><UserRound size={17} /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" autoComplete="name" required minLength={2} maxLength={80} /></div></label>}
              <label>Email address<div className="auth-input-wrap"><Mail size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></div></label>
              <label>Password<div className="auth-input-wrap"><LockKeyhole size={17} /><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} maxLength={72} /><button type="button" className="auth-eye" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
              {error && <div className="auth-error" role="alert">{error}</div>}
              <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={17} /></button>
            </form>
            <p className="auth-privacy">Your job applications are private to your account.</p>
          </div>
          <div className="auth-copyright">© {new Date().getFullYear()} JobTrack. Built for your next opportunity.</div>
        </section>
      </section>
    </main>
  );
}
