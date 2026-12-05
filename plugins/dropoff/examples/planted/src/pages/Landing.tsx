import { Link } from "react-router-dom";

export function Landing() {
  return (
    <main>
      <h1>Tidyboard</h1>
      <p>Boards for small teams.</p>
      <Link to="/signup">Get started</Link>
      <Link to="/login">Log in</Link>
    </main>
  );
}
