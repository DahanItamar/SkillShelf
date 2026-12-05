import { Navigate } from "react-router-dom";
import { readSession } from "./session";

export function Gate({ children }: { children: JSX.Element }) {
  const session = readSession();
  if (!session || session.expiresAt < Date.now()) return <Navigate to="/login" replace />;
  if (!session.emailVerified) return <Navigate to="/verify" replace />;
  if (!session.profileDone) return <Navigate to="/setup" replace />;
  return children;
}
