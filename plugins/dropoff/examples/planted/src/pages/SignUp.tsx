import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { writeSession } from "../session";

const STRONG = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$/;

export function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    confirmEmail: "",
    username: "",
    password: "",
    confirmPassword: "",
    phone: "",
    company: "",
    birthdate: "",
  });
  const [error, setError] = useState("");

  function change(field: string, value: string) {
    setForm({ ...form, [field]: value });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (form.email !== form.confirmEmail) return setError("Emails do not match");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match");
    if (!STRONG.test(form.password)) return setError("Password must be 8 to 16 characters with an uppercase letter, a number and a symbol");
    const response = await fetch("/api/signup", { method: "POST", body: JSON.stringify(form) });
    writeSession(await response.json());
    navigate("/verify");
  }

  return (
    <main>
      <h1>Create your account</h1>
      <form onSubmit={submit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="text" required value={form.email} onChange={(e) => change("email", e.target.value)} />
        <label htmlFor="confirm-email">Confirm email</label>
        <input id="confirm-email" type="text" required value={form.confirmEmail} onChange={(e) => change("confirmEmail", e.target.value)} />
        <label htmlFor="username">Username</label>
        <input id="username" type="text" required value={form.username} onChange={(e) => change("username", e.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required maxLength={16} value={form.password} onPaste={(e) => e.preventDefault()} onChange={(e) => change("password", e.target.value)} />
        <label htmlFor="confirm-password">Confirm password</label>
        <input id="confirm-password" type="password" required value={form.confirmPassword} onPaste={(e) => e.preventDefault()} onChange={(e) => change("confirmPassword", e.target.value)} />
        <label htmlFor="phone">Phone</label>
        <input id="phone" type="text" required value={form.phone} onChange={(e) => change("phone", e.target.value)} />
        <label htmlFor="company">Company</label>
        <input id="company" type="text" required value={form.company} onChange={(e) => change("company", e.target.value)} />
        <label htmlFor="birthdate">Date of birth</label>
        <input id="birthdate" type="date" required value={form.birthdate} onChange={(e) => change("birthdate", e.target.value)} />
        {error && <p role="alert">{error}</p>}
        <button type="submit">Create account</button>
      </form>
    </main>
  );
}
