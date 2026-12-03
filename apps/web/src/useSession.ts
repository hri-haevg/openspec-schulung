import type { ClientCommand, SessionSnapshot } from '@velocity-royale/domain';
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadToken, saveToken } from './routing.ts';

type ServerMessage =
  | { kind: 'joined'; sessionId: string; participantId: string; token: string }
  | { kind: 'snapshot'; snapshot: SessionSnapshot }
  | { kind: 'error'; code: string; message: string };

export type ConnectionState = 'connecting' | 'open' | 'closed' | 'gone';

/** Verbindet sich per WebSocket mit der Session und hält den jeweils neuesten Snapshot. */
export interface JoinRequest {
  name: string;
  observer: boolean;
}

export function useSession(sessionId: string, joinRequest: JoinRequest | null) {
  const [snapshot, setSnapshot] = useState<SessionSnapshot | null>(null);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [state, setState] = useState<ConnectionState>('connecting');
  const [needsName, setNeedsName] = useState(() => loadToken(sessionId) === null);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const token = loadToken(sessionId);
    if (!token && !joinRequest) return;

    let retry: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let attempt = 0;

    const open = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${protocol}://${window.location.host}/ws`);
      socketRef.current = ws;
      setState('connecting');
      ws.onopen = () => {
        attempt = 0;
        const current = loadToken(sessionId);
        ws.send(
          JSON.stringify({
            kind: 'join',
            sessionId,
            ...(current ? { token: current } : joinRequest),
          }),
        );
      };
      ws.onmessage = (event) => {
        const msg = JSON.parse(String(event.data)) as ServerMessage;
        if (msg.kind === 'joined') {
          saveToken(sessionId, msg.token);
          setNeedsName(false);
          setState('open');
        } else if (msg.kind === 'snapshot') {
          setSnapshot(msg.snapshot);
          setError(null);
        } else if (msg.code === 'SESSION_NOT_FOUND') {
          stopped = true;
          setState('gone');
        } else if (msg.code === 'NAME_TAKEN' || msg.code === 'NAME_INVALID') {
          stopped = true;
          setNeedsName(true);
          setError(msg);
        } else {
          setError(msg);
        }
      };
      ws.onclose = (event) => {
        if (event.code === 4404) stopped = true;
        if (stopped) {
          setState((s) => (s === 'gone' || event.code === 4404 ? 'gone' : 'closed'));
          return;
        }
        setState('closed');
        retry = setTimeout(open, Math.min(1000 * 2 ** attempt++, 10000));
      };
    };

    open();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socketRef.current?.close();
    };
  }, [sessionId, joinRequest]);

  const send = useCallback((command: ClientCommand) => {
    socketRef.current?.send(JSON.stringify({ kind: 'command', command }));
  }, []);

  return { snapshot, error, state, needsName, send };
}
