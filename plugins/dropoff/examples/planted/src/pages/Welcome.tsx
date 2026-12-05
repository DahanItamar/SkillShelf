import { useState } from "react";
import { useNavigate } from "react-router-dom";

const slides = [
  "Welcome to Tidyboard",
  "Boards hold lists",
  "Lists hold cards",
  "Cards hold tasks",
  "Tasks have owners",
  "Owners get reminders",
];

export function Welcome() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const last = index === slides.length - 1;

  return (
    <main>
      <h1>{slides[index]}</h1>
      <button onClick={() => (last ? navigate("/setup") : setIndex(index + 1))}>{last ? "Done" : "Next"}</button>
    </main>
  );
}
