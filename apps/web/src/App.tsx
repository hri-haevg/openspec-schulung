import { CreateSession } from './components/CreateSession.tsx';
import { SessionRoom } from './components/SessionRoom.tsx';
import { sessionIdFromPath } from './routing.ts';

export function App() {
  const sessionId = sessionIdFromPath(window.location.pathname);
  return sessionId ? <SessionRoom sessionId={sessionId} /> : <CreateSession />;
}
