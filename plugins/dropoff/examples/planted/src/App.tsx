import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Gate } from "./Gate";
import { Landing } from "./pages/Landing";
import { SignUp } from "./pages/SignUp";
import { Login } from "./pages/Login";
import { VerifyEmail } from "./pages/VerifyEmail";
import { Welcome } from "./pages/Welcome";
import { Setup } from "./pages/Setup";
import { Board } from "./pages/Board";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify" element={<VerifyEmail />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/app" element={<Gate><Board /></Gate>} />
      </Routes>
    </BrowserRouter>
  );
}
