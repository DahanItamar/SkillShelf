import { useEffect, useState } from "react";

const KEY = "tidyboard.tasks";

export function Board() {
  const [tasks, setTasks] = useState<string[]>(() => JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  const [composing, setComposing] = useState(false);
  const [rate, setRate] = useState(true);

  useEffect(() => {
    Notification.requestPermission();
    navigator.geolocation.getCurrentPosition(() => undefined);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "n") setComposing(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function add(title: string) {
    const next = [...tasks, title];
    setTasks(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    setComposing(false);
  }

  return (
    <main>
      {rate && (
        <dialog open>
          <p>Enjoying Tidyboard? Rate us five stars.</p>
          <button onClick={() => setRate(false)}>Rate now</button>
        </dialog>
      )}
      <h1>My board</h1>
      {tasks.length === 0 ? <p>No tasks yet.</p> : <ul>{tasks.map((t) => <li key={t}>{t}</li>)}</ul>}
      {composing && <input autoFocus onKeyDown={(e) => e.key === "Enter" && add(e.currentTarget.value)} />}
    </main>
  );
}
