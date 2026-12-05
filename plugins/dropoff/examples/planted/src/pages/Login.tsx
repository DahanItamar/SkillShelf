import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { readSession, writeSession } from "../session";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  if (readSession()) return <Navigate to="/app" replace />;

  async function finish(response: Response) {
    writeSession(await response.json());
    navigate("/app");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    await finish(await fetch("/api/login", { method: "POST", body: JSON.stringify({ email, password }) }));
  }

  return (
    <main>
      <h1>Log in</h1>
      <GoogleLogin onSuccess={async (credential) => finish(await fetch("/api/login/google", { method: "POST", body: JSON.stringify(credential) }))} />
      <form onSubmit={submit}>
        <label htmlFor="login-email">Email</label>
        <input id="login-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="current-password">Password</label>
        <input id="current-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Log in</button>
      </form>
    </main>
  );
}
