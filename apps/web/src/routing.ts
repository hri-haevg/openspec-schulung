/** Minimales Routing: "/" legt eine Session an, "/s/<id>" ist der Session-Raum. */
export function sessionIdFromPath(pathname: string): string | null {
  const match = /^\/s\/([A-Za-z0-9_-]+)\/?$/.exec(pathname);
  return match?.[1] ?? null;
}

export function sessionUrl(sessionId: string): string {
  return `${window.location.origin}/s/${sessionId}`;
}

const tokenKey = (sessionId: string) => `velocity-royale:token:${sessionId}`;

export function loadToken(sessionId: string): string | null {
  try {
    return localStorage.getItem(tokenKey(sessionId));
  } catch {
    return null;
  }
}

export function saveToken(sessionId: string, token: string): void {
  try {
    localStorage.setItem(tokenKey(sessionId), token);
  } catch {
    // Ohne Speicher gibt es keine Wiedererkennung nach dem Neuladen.
  }
}
