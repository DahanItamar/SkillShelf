export async function createAccount(email: string, password: string) {
  return fetch("https://api.pantry.example.com/accounts", { method: "POST", body: JSON.stringify({ email, password }) });
}

export function signOut() {}
