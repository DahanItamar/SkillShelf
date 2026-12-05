import { useNavigate } from "react-router-dom";
import { readSession, writeSession } from "../session";

export function VerifyEmail() {
  const navigate = useNavigate();
  const session = readSession();

  async function resend() {
    await fetch("/api/verify/resend", { method: "POST" });
  }

  async function check() {
    const latest = await (await fetch("/api/session")).json();
    writeSession(latest);
    if (latest.emailVerified) navigate("/welcome");
  }

  return (
    <main>
      <h1>Check your inbox</h1>
      <p>We sent a link to {session?.email}. You cannot use Tidyboard until you open it.</p>
      <button onClick={resend}>Resend email</button>
      <button onClick={check}>I confirmed my email</button>
    </main>
  );
}
