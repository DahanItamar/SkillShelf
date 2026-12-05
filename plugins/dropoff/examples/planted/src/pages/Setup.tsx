import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { readSession, writeSession } from "../session";

export function Setup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [theme, setTheme] = useState("");

  async function finish() {
    await fetch("/api/profile", { method: "POST", body: JSON.stringify({ role, teamSize, theme }) });
    const session = readSession();
    if (session) writeSession({ ...session, profileDone: true });
    navigate("/app");
  }

  return (
    <main>
      <h1>Set up your workspace</h1>
      {step === 0 && (
        <select required value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Your role</option>
          <option value="owner">Owner</option>
          <option value="member">Member</option>
        </select>
      )}
      {step === 1 && (
        <select required value={teamSize} onChange={(e) => setTeamSize(e.target.value)}>
          <option value="">Team size</option>
          <option value="small">1 to 10</option>
          <option value="large">11 or more</option>
        </select>
      )}
      {step === 2 && (
        <select required value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="">Colour theme</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      )}
      <button disabled={[!role, !teamSize, !theme][step]} onClick={() => (step === 2 ? finish() : setStep(step + 1))}>{step === 2 ? "Finish" : "Next"}</button>
    </main>
  );
}
