export type Session = {
  token: string;
  email: string;
  emailVerified: boolean;
  profileDone: boolean;
  expiresAt: number;
};

const KEY = "tidyboard.session";

export function readSession(): Session | null {
  const raw = localStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export function writeSession(session: Session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}
