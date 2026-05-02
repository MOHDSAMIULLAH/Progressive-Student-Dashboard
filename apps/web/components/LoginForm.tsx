"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import { login } from "../lib/api";
import { saveSession } from "../lib/auth";

const demoAccounts = [
  {
    label: "Student",
    email: "student@progress.local",
    icon: GraduationCap
  },
  {
    label: "Mentor",
    email: "mentor@progress.local",
    icon: ShieldCheck
  }
];

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("student@progress.local");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitLogin = async (nextEmail = email) => {
    setLoading(true);
    setError("");

    try {
      const result = await login(nextEmail, password);
      saveSession(result.token, result.user);
      router.replace(result.user.role === "mentor" ? "/mentor" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand-lockup">
          <div className="brand-mark">
            <GraduationCap size={24} aria-hidden />
          </div>
          <div>
            <p className="eyebrow">Progressive Student Dashboard</p>
            <h1>Sign in</h1>
          </div>
        </div>

        <form
          className="auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            void submitLogin();
          }}
        >
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" />
          </label>
          <label>
            Password
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="primary-button" disabled={loading} type="submit">
            <span>{loading ? "Signing in" : "Continue"}</span>
            <ArrowRight size={18} aria-hidden />
          </button>
        </form>

        <div className="demo-grid">
          {demoAccounts.map((account) => {
            const Icon = account.icon;
            return (
              <button
                className="ghost-button"
                key={account.email}
                onClick={() => {
                  setEmail(account.email);
                  void submitLogin(account.email);
                }}
                type="button"
              >
                <Icon size={18} aria-hidden />
                <span>{account.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
