"use client";

import { ArrowRight, Check, LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";

export function AuthForm({ next = "/" }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage("");
    try {
      const response = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), next }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not send sign-in link");
      setState("sent");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send sign-in link");
      setState("error");
    }
  }

  if (state === "sent") {
    return <div className="auth-success"><span><Check /></span><h2>Check your inbox.</h2><p>We sent a magic sign-in link to <strong>{email}</strong>. You can close this tab after opening it.</p></div>;
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label htmlFor="email">Admin email</label>
      <div><Mail size={18} /><input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></div>
      <button className="button button-lime" disabled={state === "loading"}>{state === "loading" ? <LoaderCircle className="spin" size={18} /> : null} Send magic link <ArrowRight size={18} /></button>
      {message ? <p className="field-error" role="alert">{message}</p> : null}
      <p>No password needed. Only active emails on the admin allowlist can receive a sign-in link.</p>
    </form>
  );
}
